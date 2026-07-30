//go:build linux

package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func envMap(kvs []string) map[string]string {
	m := map[string]string{}
	for _, kv := range kvs {
		if i := strings.IndexByte(kv, '='); i > 0 {
			m[kv[:i]] = kv[i+1:]
		}
	}
	return m
}

func TestTenantEnvIsAnAllowlist(t *testing.T) {
	t.Setenv("AWS_SECRET_ACCESS_KEY", "should-never-appear")
	t.Setenv("AGENTENVD_NS_STAGE2", "1")
	t.Setenv("PATH", "/custom/bin")

	env := tenantEnv(nil)
	m := envMap(env)

	if _, leaked := m["AWS_SECRET_ACCESS_KEY"]; leaked {
		t.Error("a non-allowlisted variable reached tenant code")
	}
	if _, leaked := m["AGENTENVD_NS_STAGE2"]; leaked {
		t.Error("the daemon's internal stage state reached tenant code")
	}
	if m["PATH"] != "/custom/bin" {
		t.Errorf("PATH = %q, want the inherited value", m["PATH"])
	}
	if m["HOME"] != "/workspace" {
		t.Errorf("HOME = %q, want /workspace -- tenant code has no business in the daemon's home", m["HOME"])
	}
	// One entry per key. Duplicates are how a precedence bug hides: glibc getenv
	// returns the first match, so two PATH entries make the winner positional.
	seen := map[string]int{}
	for _, kv := range env {
		seen[strings.SplitN(kv, "=", 2)[0]]++
	}
	for k, n := range seen {
		if n != 1 {
			t.Errorf("%s appears %d times; the child's getenv would pick by position", k, n)
		}
	}
}

func TestSessionProjectionWinsExplicitly(t *testing.T) {
	t.Setenv("PATH", "/inherited/bin")
	// `[R]` The old implementation sorted "KEY=VALUE" strings, and os/exec keeps the
	// LAST duplicate -- so the built-in won whenever the projected value sorted earlier,
	// silently discarding control-plane material. Both values here sort BEFORE the
	// built-ins they replace, which is precisely the case the old code got wrong.
	m := envMap(tenantEnv([]string{"HOME=/workspace/sub", "PATH=/projected/bin", "EXTRA=x"}))
	if m["HOME"] != "/workspace/sub" {
		t.Errorf("HOME = %q, want the projected value", m["HOME"])
	}
	if m["PATH"] != "/projected/bin" {
		t.Errorf("PATH = %q, want the projected value", m["PATH"])
	}
	if m["EXTRA"] != "x" {
		t.Errorf("EXTRA = %q", m["EXTRA"])
	}
}

func TestProjectionCannotBlankTheFallbacks(t *testing.T) {
	// "PATH=" is a valid projection line: readSessionEnv only rejects a missing "=".
	// An empty PATH or HOME fails in a way that reads as a broken tool.
	m := envMap(tenantEnv([]string{"PATH=", "HOME="}))
	if m["PATH"] != defaultExecPath {
		t.Errorf("PATH = %q, want the fallback %q", m["PATH"], defaultExecPath)
	}
	if m["HOME"] != "/workspace" {
		t.Errorf("HOME = %q, want /workspace", m["HOME"])
	}
}

func TestMergeEnvNeverReturnsNil(t *testing.T) {
	// os/exec treats a nil Cmd.Env as "inherit the parent's environment" and an empty
	// non-nil slice as "empty". A nil return here would silently undo the whole
	// allowlist, so pin it: the difference is one character and no test stood between.
	if got := mergeEnv(nil, nil); got == nil {
		t.Fatal("mergeEnv(nil, nil) returned nil -- os/exec would inherit the daemon's environment")
	}
	if got := mergeEnv(nil, map[string]string{"A": "b"}); got == nil || len(got) != 1 {
		t.Fatalf("mergeEnv(nil, overrides) = %v", got)
	}
	// And the real call site can never be nil either.
	if tenantEnv(nil) == nil {
		t.Fatal("tenantEnv(nil) returned nil")
	}
}

func TestReadSessionEnvUnlinksTheFile(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "session-env")
	body := "# a comment\nTOKEN=abc123\n\nOTHER=two words\n"
	if err := os.WriteFile(path, []byte(body), 0o600); err != nil {
		t.Fatal(err)
	}

	got, err := readSessionEnv(path)
	if err != nil {
		t.Fatal(err)
	}
	m := envMap(got)
	if m["TOKEN"] != "abc123" || m["OTHER"] != "two words" {
		t.Errorf("parsed %v", got)
	}
	if len(got) != 2 {
		t.Errorf("got %d entries, want 2 (comments and blanks dropped)", len(got))
	}

	// The whole point: the projection must not survive on disk, where a later
	// bind mount or a bug could expose it.
	if _, err := os.Stat(path); !os.IsNotExist(err) {
		t.Errorf("the file still exists after being read: %v", err)
	}
}

func TestReadSessionEnvRejectsMalformedAndStillUnlinks(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "session-env")
	if err := os.WriteFile(path, []byte("NOT_A_PAIR\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := readSessionEnv(path); err == nil {
		t.Error("a malformed line was accepted")
	}
	if _, err := os.Stat(path); !os.IsNotExist(err) {
		t.Error("a malformed file was left on disk")
	}
}

func TestNoSessionEnvFileIsNotAnError(t *testing.T) {
	got, err := readSessionEnv("")
	if err != nil || got != nil {
		t.Errorf("readSessionEnv(\"\") = %v, %v", got, err)
	}
}
