//go:build linux

package main

import (
	"fmt"
	"log"
	"os"
	"sort"
	"strings"
)

// The environment tenant-authored code runs with.
//
// WHY THIS IS AN ALLOWLIST AND NOT os.Environ()
//
// `[V]` Under `-root /` (decision #18) the RPC path can open `/proc/self/environ` and
// `/proc/<pid>/environ`. Measured, not assumed. One microVM per session means that is
// the session's OWN /proc, so it is not a cross-tenant leak -- but the model can
// address it and put the result in a transcript, and a transcript is durable
// (decision #11) and searchable agent-wide (decision #10).
//
// So the rule the project already wrote down for the OUTSIDE runtime -- "credentials
// must be passed per session and never live in the process environment"
// (falsified.md, on pi-ai reading /proc/self/environ directly) -- has to hold for the
// GUEST as well. It did not: `os.Environ()` handed every tenant shell the daemon's
// full environment, including this daemon's own internal stage-handoff variables.
//
// An allowlist is the only shape that stays correct as the deployment grows variables
// nobody audited. A denylist inverts the burden of proof onto whoever adds the next
// one.
var execEnvAllowlist = []string{
	"PATH", // without it busybox cannot find its own applets
	"LANG",
	"LC_ALL",
	"TERM",
	"TZ",
}

// Fallback for a guest image that ships no PATH. Deliberately not "" -- a shell with
// no PATH fails in a way that reads as a broken tool, not as a broken environment.
const defaultExecPath = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

// tenantEnv builds the base environment for Exec.
//
// `extra` is the control plane's per-session projection: rendered outside, passed in,
// never read from inside (non-negotiable #1).
//
// Precedence is EXPLICIT, via a map, and the projection wins.
//
// `[R]` The first version built a slice and sorted it, and the reason recorded here for
// replacing it was wrong in both mechanism and direction. Measured: os/exec DEDUPS
// Cmd.Env before execve and keeps the LAST occurrence (documented on Cmd.Env), so the
// child never sees a duplicate and glibc's getenv-takes-the-first never applies. With
// `sort.Strings` the last entry is the lexicographically greatest, so the BUILT-IN won
// whenever the projected value sorted earlier: a projected `PATH=/opt/toolchain/bin`
// against a daemon `PATH=/usr/bin` was silently discarded, while `PATH=/x/bin` silently
// worked. The real old bug was a value-dependent silent DROP of control-plane material,
// not an attacker-favouring precedence -- and anyone reasoning from the old comment
// ("getenv takes the first, so ordering is safe") would have drawn the wrong conclusion.
func tenantEnv(extra []string) []string {
	env := map[string]string{}
	for _, name := range execEnvAllowlist {
		if v, ok := os.LookupEnv(name); ok && v != "" {
			env[name] = v
		}
	}
	if env["PATH"] == "" {
		env["PATH"] = defaultExecPath
	}
	// HOME must exist or many tools write to "/" or fail outright. It is the
	// workspace, not the daemon's home: tenant code has no business in the daemon's.
	env["HOME"] = "/workspace"

	for _, kv := range extra {
		if i := strings.IndexByte(kv, '='); i > 0 {
			env[kv[:i]] = kv[i+1:]
		}
	}

	// Re-apply the two fallbacks AFTER the merge. `PATH=` is a syntactically valid
	// projection line (readSessionEnv only rejects a missing "="), and an empty PATH or
	// HOME fails in a way that reads as a broken tool rather than a broken projection.
	// A projection that wants a different value still wins; one that wants *no* value
	// does not get to produce that failure mode.
	if env["PATH"] == "" {
		env["PATH"] = defaultExecPath
	}
	if env["HOME"] == "" {
		env["HOME"] = "/workspace"
	}

	out := make([]string, 0, len(env))
	for k, v := range env {
		out = append(out, k+"="+v)
	}
	sort.Strings(out) // deterministic output; no longer load-bearing for precedence
	return out
}

// readSessionEnv loads the per-session projection from a file and removes it.
//
// # WHY A FILE AND NOT A FLAG
//
// `[V]` Measured: `/proc/<pid>/cmdline` is `-r--r--r--` while `/proc/<pid>/environ` is
// `-r--------`. So the daemon's command line is readable by the unprivileged tenant,
// and an earlier `-session-env KEY=VALUE` flag here was a world-readable channel for
// exactly the material the control plane renders per session. Reproduced: tenant code
// read the value out of `/proc/1/cmdline`.
//
// The file is 0600 root-owned, read before pivot_root, and unlinked immediately. After
// the pivot it is not in the session namespace at all -- so even the path stops
// existing rather than merely being unreadable.
func readSessionEnv(path string) ([]string, error) {
	if path == "" {
		return nil, nil
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	// Unlink even on a parse failure: leaving it behind is the worse outcome.
	defer func() {
		if rerr := os.Remove(path); rerr != nil {
			log.Printf("warning: could not remove %s after reading it: %v", path, rerr)
		}
	}()

	out := make([]string, 0, 8)
	for _, line := range strings.Split(string(b), "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if i := strings.IndexByte(line, '='); i <= 0 {
			return nil, fmt.Errorf("malformed line in %s: want KEY=VALUE", path)
		}
		out = append(out, line)
	}
	return out, nil
}
