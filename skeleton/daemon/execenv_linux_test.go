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
	// The old implementation sorted "KEY=VALUE" strings and relied on getenv taking
	// the first match, so this case turned on "/e" < "/w" rather than on intent.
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
