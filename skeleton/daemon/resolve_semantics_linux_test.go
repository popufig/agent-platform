//go:build linux

// Regression tests for two defects found by attacking the daemon after it was green.
//
// Both are the same species: a code path that disagreed with its siblings, where the
// disagreement was invisible until an unusual input hit it.
package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"golang.org/x/sys/unix"
)

// mkdirAll used to chain each segment's dirfd into the next Openat2. Since
// RESOLVE_IN_ROOT treats the dirfd it is given as the resolution root, an absolute
// symlink at an INTERMEDIATE segment resolved against that segment rather than against
// the session root -- decision #18's bug, reintroduced per-segment.
//
// The visible symptom: writeFile fails with not_found on a path readTextFile and
// listDir resolve happily, because those pass the whole relative path with r.fd as the
// root. One code path must not have different symlink semantics from the others.
func TestMkdirAllResolvesAbsoluteSymlinksAgainstTheRootNotTheSegment(t *testing.T) {
	dir := t.TempDir()
	// A real target near the root, and an absolute symlink to it one level down --
	// exactly the shape a build tool writes.
	if err := os.MkdirAll(filepath.Join(dir, "target"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Join(dir, "a"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("/target", filepath.Join(dir, "a", "link")); err != nil {
		t.Fatal(err)
	}

	r, err := openRoot(dir, "/root")
	if err != nil {
		t.Fatal(err)
	}
	defer unix.Close(r.fd)

	if err := r.mkdirAll("a/link/sub/deeper", 0o755); err != nil {
		t.Fatalf("mkdirAll through an intermediate absolute symlink: %v", err)
	}

	// The directory must land under the symlink's TARGET, resolved against the root.
	if fi, err := os.Stat(filepath.Join(dir, "target", "sub", "deeper")); err != nil || !fi.IsDir() {
		t.Errorf("want <root>/target/sub/deeper to exist: %v", err)
	}
	// And must NOT have been created relative to the intermediate segment, which is
	// what the chained-dirfd version did.
	if _, err := os.Lstat(filepath.Join(dir, "a", "target")); err == nil {
		t.Error("created <root>/a/target -- the symlink resolved against the segment, not the root")
	}

	// The read path must agree, which is the whole point.
	if err := os.WriteFile(filepath.Join(dir, "target", "sub", "deeper", "f"), []byte("hi"), 0o644); err != nil {
		t.Fatal(err)
	}
	fd, err := r.open("a/link/sub/deeper/f", unix.O_RDONLY, 0)
	if err != nil {
		t.Fatalf("the read path disagrees with mkdirAll: %v", err)
	}
	_ = unix.Close(fd)
}

// readAll used to be io.ReadAll(io.LimitReader(f, maxReadSize)), which returns exactly
// maxReadSize bytes with a nil error -- handing the model a file that ends mid-line
// with no way to know. Unlike readTextLines' maxLines, -max-read is our limit, not a
// budget the caller asked for, so the honest answer is a refusal.
func TestOversizedReadIsRefusedNotTruncated(t *testing.T) {
	dir := t.TempDir()
	const limit = 64
	if err := os.WriteFile(filepath.Join(dir, "small"), []byte(strings.Repeat("a", limit)), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "big"), []byte(strings.Repeat("a", limit+1)), 0o644); err != nil {
		t.Fatal(err)
	}

	r, err := openRoot(dir, "/root")
	if err != nil {
		t.Fatal(err)
	}
	defer unix.Close(r.fd)
	s := &server{root: r, maxReadSize: limit}

	// Exactly at the limit is a complete read, not an error. Off-by-one here would
	// make the limit mean something different from what the flag says.
	b, err := s.readAll("small")
	if err != nil || len(b) != limit {
		t.Errorf("a file exactly at the limit: got %d bytes, err %v", len(b), err)
	}

	if _, err := s.readAll("big"); err == nil {
		t.Fatal("an oversized file was truncated silently instead of refused")
	} else if !strings.Contains(err.Error(), "single-read limit") {
		t.Errorf("unhelpful error for an oversized read: %v", err)
	}

	// And the error must be a value the client can branch on, not a transport failure.
	fe := fileErr(&overSizedError{limit: limit}, "/root/big")
	if fe.GetCode() != "invalid" {
		t.Errorf("oversized read mapped to FileErrorCode %q, want invalid", fe.GetCode())
	}
}
