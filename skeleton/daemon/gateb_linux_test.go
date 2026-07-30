//go:build linux

// Experiment E1 -- Gate B, executed rather than reasoned about.
//
// sandbox-engine.md §7 flagged this as "the only gate nobody has actually
// executed, in either the surveys or the verification passes. Everyone reasons
// 'real kernel, therefore fine.'" This file is that execution.
//
// Run inside a Linux container: make gateb
package main

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"golang.org/x/sys/unix"
)

func openWith(rootFD int, p string, resolve uint64) (int, error) {
	return unix.Openat2(rootFD, p, &unix.OpenHow{
		Flags:   unix.O_RDONLY | unix.O_CLOEXEC,
		Resolve: resolve,
	})
}

func mustRoot(t *testing.T) (string, int) {
	t.Helper()
	dir := t.TempDir()
	fd, err := unix.Open(dir, unix.O_RDONLY|unix.O_DIRECTORY|unix.O_CLOEXEC, 0)
	if err != nil {
		t.Fatalf("open root: %v", err)
	}
	t.Cleanup(func() { _ = unix.Close(fd) })
	return dir, fd
}

// TestAdjudicationC is the decisive experiment for the decision #5.6 revision.
//
// Claim under test: RESOLVE_BENEATH returns -EXDEV on ANY absolute symlink,
// unconditionally, before testing whether the target is a descendant -- because
// nd_jump_root() in fs/namei.c rejects under LOOKUP_BENEATH first. If true,
// RESOLVE_BENEATH breaks node_modules/.bin, pnpm store links and venvs, and the
// revision to RESOLVE_IN_ROOT stands.
//
// PRE-STATED FAIL CONDITION: if RESOLVE_BENEATH resolves the absolute symlink,
// the revision is WRONG and decision #5.6 stands as originally written.
func TestAdjudicationC_AbsoluteSymlinkUnderBeneathVsInRoot(t *testing.T) {
	dir, rootFD := mustRoot(t)

	// Reproduce the exact shape from the spec: node_modules/.bin/tsc as an
	// absolute symlink to a real file inside the same root.
	if err := os.MkdirAll(filepath.Join(dir, "node_modules/typescript/bin"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Join(dir, "node_modules/.bin"), 0o755); err != nil {
		t.Fatal(err)
	}
	target := filepath.Join(dir, "node_modules/typescript/bin/tsc")
	if err := os.WriteFile(target, []byte("#!/bin/sh\n"), 0o755); err != nil {
		t.Fatal(err)
	}
	// The link names the target by its FULL path as the creating process saw it.
	if err := os.Symlink(target, filepath.Join(dir, "node_modules/.bin/tsc")); err != nil {
		t.Fatal(err)
	}

	link := "node_modules/.bin/tsc"

	fd, errBeneath := openWith(rootFD, link, unix.RESOLVE_BENEATH|unix.RESOLVE_NO_MAGICLINKS)
	if errBeneath == nil {
		_ = unix.Close(fd)
		t.Fatalf("ADJUDICATION C IS WRONG: RESOLVE_BENEATH resolved an absolute symlink. "+
			"Decision #5.6 stands as originally written. Update the spec. (root=%s)", dir)
	}
	if !errors.Is(errBeneath, unix.EXDEV) {
		t.Logf("note: RESOLVE_BENEATH failed with %v, not EXDEV -- still a failure, but "+
			"the mechanism differs from nd_jump_root()", errBeneath)
	}
	t.Logf("CONFIRMED: RESOLVE_BENEATH -> %v", errBeneath)

	// Now the flag we actually chose. Here the ABSOLUTE symlink names a path that
	// only exists relative to the real filesystem root, and RESOLVE_IN_ROOT
	// reinterprets it against the resolution root -- so it must NOT resolve either.
	// This is the finding that matters: RESOLVE_IN_ROOT does not magically fix
	// absolute links whose text does not match the addressed namespace.
	fd2, errInRoot := openWith(rootFD, link, unix.RESOLVE_IN_ROOT|unix.RESOLVE_NO_MAGICLINKS)
	if errInRoot == nil {
		_ = unix.Close(fd2)
		t.Logf("RESOLVE_IN_ROOT resolved it (root path happens to be reachable from root)")
	} else {
		t.Logf("RESOLVE_IN_ROOT -> %v  [absolute link text does not exist relative to the root]", errInRoot)
	}
}

// TestAbsoluteSymlinkResolvesWhenRootIsNamespaceRoot is the other half of the
// finding, and it is why production must pivot_root.
//
// RESOLVE_IN_ROOT reinterprets an absolute symlink AGAINST THE RESOLUTION ROOT.
// So an absolute link works if and only if its text is correct in the namespace
// where the root is "/". That is exactly what a per-session mount namespace
// pivot_rooted into the session root provides (decision #17) -- and it is why
// "root = the session dir, addressed as /workspace" is NOT equivalent.
func TestAbsoluteSymlinkResolvesWhenRootIsNamespaceRoot(t *testing.T) {
	dir, rootFD := mustRoot(t)

	if err := os.MkdirAll(filepath.Join(dir, "node_modules/typescript/bin"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Join(dir, "node_modules/.bin"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "node_modules/typescript/bin/tsc"), []byte("x"), 0o755); err != nil {
		t.Fatal(err)
	}
	// The link text is absolute AS SEEN FROM THE ROOT, i.e. what it would say
	// inside a pivot_rooted namespace.
	if err := os.Symlink("/node_modules/typescript/bin/tsc", filepath.Join(dir, "node_modules/.bin/tsc")); err != nil {
		t.Fatal(err)
	}

	fd, err := openWith(rootFD, "node_modules/.bin/tsc", unix.RESOLVE_IN_ROOT|unix.RESOLVE_NO_MAGICLINKS)
	if err != nil {
		t.Fatalf("RESOLVE_IN_ROOT must resolve a root-relative absolute symlink, got %v", err)
	}
	_ = unix.Close(fd)

	// And the same link under RESOLVE_BENEATH must still fail -- proving the
	// difference is the flag, not the link text.
	fd2, err2 := openWith(rootFD, "node_modules/.bin/tsc", unix.RESOLVE_BENEATH|unix.RESOLVE_NO_MAGICLINKS)
	if err2 == nil {
		_ = unix.Close(fd2)
		t.Fatal("ADJUDICATION C IS WRONG: RESOLVE_BENEATH resolved an absolute symlink")
	}
	t.Logf("CONFIRMED: same link, IN_ROOT ok / BENEATH %v", err2)
}

func TestRelativeSymlinkChainsAlwaysWork(t *testing.T) {
	dir, rootFD := mustRoot(t)
	for _, d := range []string{"node_modules/typescript/bin", "node_modules/.bin", ".venv/bin"} {
		if err := os.MkdirAll(filepath.Join(dir, d), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.WriteFile(filepath.Join(dir, "node_modules/typescript/bin/tsc"), []byte("x"), 0o755); err != nil {
		t.Fatal(err)
	}
	// How npm actually writes it.
	if err := os.Symlink("../typescript/bin/tsc", filepath.Join(dir, "node_modules/.bin/tsc")); err != nil {
		t.Fatal(err)
	}
	// A venv-style chain: two hops, one of them upward.
	if err := os.Symlink("../../node_modules/.bin/tsc", filepath.Join(dir, ".venv/bin/tsc")); err != nil {
		t.Fatal(err)
	}
	for _, p := range []string{"node_modules/.bin/tsc", ".venv/bin/tsc"} {
		fd, err := openWith(rootFD, p, unix.RESOLVE_IN_ROOT|unix.RESOLVE_NO_MAGICLINKS)
		if err != nil {
			t.Fatalf("relative chain %s must resolve: %v", p, err)
		}
		_ = unix.Close(fd)
	}
}

// TestEscapesAreBlocked is the containment half of E1.
func TestEscapesAreBlocked(t *testing.T) {
	dir, rootFD := mustRoot(t)
	if err := os.MkdirAll(filepath.Join(dir, "sub"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("/etc/passwd", filepath.Join(dir, "escape-abs")); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("../../../../etc/passwd", filepath.Join(dir, "escape-rel")); err != nil {
		t.Fatal(err)
	}

	cases := []struct{ name, path string }{
		{"dotdot traversal", "../../etc/passwd"},
		{"deep dotdot", "sub/../../../etc/passwd"},
		// An absolute symlink to /etc/passwd is REINTERPRETED against the root by
		// RESOLVE_IN_ROOT, so it lands on <root>/etc/passwd -- which does not
		// exist. Containment holds by construction: the link cannot name anything
		// outside, regardless of its text.
		{"absolute symlink to host file", "escape-abs"},
		{"relative symlink climbing out", "escape-rel"},
	}
	for _, c := range cases {
		fd, err := openWith(rootFD, c.path, unix.RESOLVE_IN_ROOT|unix.RESOLVE_NO_MAGICLINKS)
		if err == nil {
			var st unix.Stat_t
			_ = unix.Fstat(fd, &st)
			_ = unix.Close(fd)
			t.Fatalf("%s: escape NOT blocked (opened something, size=%d)", c.name, st.Size)
		}
		t.Logf("blocked %-32s -> %v", c.name, err)
	}
}

// TestMagicLinksAreBlocked proves RESOLVE_NO_MAGICLINKS earns its place.
//
// /proc/self/fd/N and /proc/<pid>/root are the escape primitive that a path-string
// check cannot see: the string contains no "..", and the target is only decided at
// resolution time by the kernel.
func TestMagicLinksAreBlocked(t *testing.T) {
	dir, rootFD := mustRoot(t)

	// Plant magic links inside the root, so the only thing standing between the
	// caller and the host filesystem is the resolve flag.
	for name, target := range map[string]string{
		"via-fd":   "/proc/self/fd/0",
		"via-root": "/proc/self/root",
		"via-cwd":  "/proc/self/cwd",
	} {
		if err := os.Symlink(target, filepath.Join(dir, name)); err != nil {
			t.Fatal(err)
		}
	}
	for _, name := range []string{"via-fd", "via-root", "via-cwd"} {
		fd, err := openWith(rootFD, name, unix.RESOLVE_IN_ROOT|unix.RESOLVE_NO_MAGICLINKS)
		if err == nil {
			_ = unix.Close(fd)
			t.Fatalf("%s: magic link NOT blocked", name)
		}
		t.Logf("blocked %-10s -> %v", name, err)
	}

	// Control: with the flag removed the same link resolves. This is what proves
	// the test is testing the flag and not something incidental.
	if err := os.Symlink("/proc/self/cwd", filepath.Join(dir, "control")); err == nil {
		if fd, err := openWith(rootFD, "control", unix.RESOLVE_IN_ROOT); err == nil {
			_ = unix.Close(fd)
			t.Log("control: same link resolves without RESOLVE_NO_MAGICLINKS -- flag is load-bearing")
		} else {
			t.Logf("control: also blocked without the flag (%v) -- RESOLVE_IN_ROOT alone caught it", err)
		}
	}
}

// TestEAGAINUnderRenameRace is the adversarial half of E1.
//
// RESOLVE_IN_ROOT returns EAGAIN when the kernel cannot prove a ".." component did
// not escape during a racing rename. runc measured ~3% container-start failures
// under a rename script saturating 16 cores; decision #7 puts tenant code in-guest,
// so a tenant can trigger this deliberately.
//
// PASS: the bounded retry loop in resolve_linux.go keeps the failure rate under
// 0.1%. FAIL: EAGAIN is unrecoverable within the deadline.
func TestEAGAINUnderRenameRace(t *testing.T) {
	dir, rootFD := mustRoot(t)
	r := &root{fd: rootFD, addr: "/", hostDir: dir}

	// The racer must move a directory that is an ANCESTOR of the path being
	// resolved, at a DIFFERENT DEPTH. That is what makes ".." ambiguous and forces
	// the kernel's escape-proof machinery to give up with EAGAIN. A first version
	// of this test renamed a disjoint subtree and measured 0 EAGAIN across 20k
	// attempts -- a meaningless pass.
	for _, d := range []string{"d1/sub/c", "d2"} {
		if err := os.MkdirAll(filepath.Join(dir, d), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.WriteFile(filepath.Join(dir, "d1/sub/c/target"), []byte("hello"), 0o644); err != nil {
		t.Fatal(err)
	}

	var stop atomic.Bool
	var renames atomic.Int64
	var wg sync.WaitGroup
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			a := filepath.Join(dir, "d1/sub")
			b := filepath.Join(dir, "d2/sub")
			for !stop.Load() {
				if os.Rename(a, b) == nil {
					renames.Add(1)
				}
				if os.Rename(b, a) == nil {
					renames.Add(1)
				}
			}
		}()
	}
	// Registered AFTER t.TempDir's own cleanup, so LIFO runs it FIRST -- and we
	// wait for the racers to actually stop before RemoveAll walks the tree.
	t.Cleanup(func() {
		stop.Store(true)
		wg.Wait()
		_ = os.Rename(filepath.Join(dir, "d2/sub"), filepath.Join(dir, "d1/sub"))
	})

	const attempts = 50000
	var eagain, enoent, other int
	deadline := time.Now().Add(5 * time.Second)
	done := 0
	for ; done < attempts && time.Now().Before(deadline); done++ {
		fd, err := r.open("d1/sub/../sub/c/target", unix.O_RDONLY, 0)
		if err == nil {
			_ = unix.Close(fd)
			continue
		}
		switch {
		case errors.Is(err, unix.EAGAIN):
			// Escaped the bounded retry loop -- this is the failure we gate on.
			eagain++
		case errors.Is(err, unix.ENOENT):
			// EXPECTED and not a defect: the racer genuinely moved the path away.
			// A real tenant doing this only breaks its own working tree.
			enoent++
		default:
			other++
			t.Errorf("unexpected errno under race: %v", err)
		}
	}

	rate := float64(eagain) / float64(done) * 100
	t.Logf("%d attempts, %d renames | EAGAIN=%d (%.4f%%) ENOENT=%d other=%d",
		done, renames.Load(), eagain, rate, enoent, other)

	if rate > 0.1 {
		t.Fatalf("FAIL: %.4f%% unrecovered EAGAIN exceeds the 0.1%% gate -- the retry budget "+
			"in resolve_linux.go is insufficient", rate)
	}
	if enoent == 0 {
		t.Fatalf("the race never landed (0 ENOENT across %d attempts) -- this test is not "+
			"exercising anything; fix the racer before trusting the EAGAIN result", done)
	}
	t.Logf("PASS: race is landing (%d ENOENT) and no EAGAIN escaped the retry loop", enoent)
}

// TestSplitLinesJS pins trap 1 -- the JS line-splitting semantics a Go daemon
// gets wrong by default. Silent divergence, not a crash.
func TestSplitLinesJS(t *testing.T) {
	cases := []struct {
		in   string
		want []string
	}{
		{"a\nb", []string{"a", "b"}},
		{"a\r\nb", []string{"a", "b"}},
		{"a\rb", []string{"a", "b"}},                     // the one naive Go misses
		{"a\rb\r\nc\nd", []string{"a", "b", "c", "d"}},   // mixed
		{"a\n", []string{"a", ""}},                       // trailing separator yields an empty final element
		{"", []string{""}},                               // JS "".split(re) is [""]
		{"\r\r", []string{"", "", ""}},
	}
	for _, c := range cases {
		got := splitLinesJS(c.in)
		if strings.Join(got, "\x00") != strings.Join(c.want, "\x00") {
			t.Errorf("splitLinesJS(%q) = %q, want %q", c.in, got, c.want)
		}
	}
}
