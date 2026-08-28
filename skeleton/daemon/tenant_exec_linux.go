//go:build linux

package main

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"strconv"
	"strings"

	"golang.org/x/sys/unix"
)

const envTenantExecStage = "AGENTENVD_TENANT_EXEC_STAGE"

func tenantExecRequested() bool { return os.Getenv(envTenantExecStage) == "1" }

// tenantExecEnvironment adds the internal marker after removing caller-controlled
// copies. The marker carries no authority: an already-unprivileged caller can invoke the
// mode, but every operation below can only remove its privileges, never add them.
func tenantExecEnvironment(environ []string) []string {
	out := make([]string, 0, len(environ)+1)
	for _, kv := range environ {
		key, _, _ := strings.Cut(kv, "=")
		if key != envTenantExecStage {
			out = append(out, kv)
		}
	}
	return append(out, envTenantExecStage+"=1")
}

func tenantFinalEnvironment(environ []string) []string {
	out := make([]string, 0, len(environ))
	for _, kv := range environ {
		key, _, _ := strings.Cut(kv, "=")
		if key != envTenantExecStage {
			out = append(out, kv)
		}
	}
	return out
}

func newTenantCommand(
	ctx context.Context,
	helper string,
	cred *tenantCredential,
	command string,
) *exec.Cmd {
	if cred == nil {
		return exec.CommandContext(ctx, "/bin/sh", "-c", command)
	}
	return exec.CommandContext(
		ctx,
		helper,
		strconv.FormatUint(uint64(cred.uid), 10),
		strconv.FormatUint(uint64(cred.gid), 10),
		"/bin/sh",
		"-c",
		command,
	)
}

// runTenantExecStage is a tiny pre-exec privilege boundary. os/exec has no safe Go
// callback that runs after fork and before exec, so the daemon re-execs its own trusted
// binary, hardens this single-threaded child, then replaces it with the tenant shell.
func runTenantExecStage(args []string) error {
	if len(args) < 3 {
		return fmt.Errorf("tenant exec stage needs uid, gid and a program")
	}
	uid64, err := strconv.ParseUint(args[0], 10, 32)
	if err != nil || uid64 == 0 {
		return fmt.Errorf("invalid tenant uid %q", args[0])
	}
	gid64, err := strconv.ParseUint(args[1], 10, 32)
	if err != nil || gid64 == 0 {
		return fmt.Errorf("invalid tenant gid %q", args[1])
	}
	if os.Geteuid() != 0 {
		return fmt.Errorf("tenant exec stage must begin as root; got euid %d", os.Geteuid())
	}

	// Set first so it is inherited across every later exec. This alone makes setuid bits
	// and file capabilities unable to grant privilege.
	if err := unix.Prctl(unix.PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0); err != nil {
		return fmt.Errorf("PR_SET_NO_NEW_PRIVS: %w", err)
	}

	lastCap := 63
	if raw, rerr := os.ReadFile("/proc/sys/kernel/cap_last_cap"); rerr == nil {
		if parsed, perr := strconv.Atoi(strings.TrimSpace(string(raw))); perr == nil {
			lastCap = parsed
		}
	}
	for cap := 0; cap <= lastCap; cap++ {
		if err := unix.Prctl(unix.PR_CAPBSET_DROP, uintptr(cap), 0, 0, 0); err != nil {
			return fmt.Errorf("drop capability %d from bounding set: %w", cap, err)
		}
	}
	if err := unix.Prctl(unix.PR_CAP_AMBIENT, unix.PR_CAP_AMBIENT_CLEAR_ALL, 0, 0, 0); err != nil {
		return fmt.Errorf("clear ambient capabilities: %w", err)
	}
	if err := unix.Setgroups([]int{}); err != nil {
		return fmt.Errorf("clear supplementary groups: %w", err)
	}
	if err := unix.Setresgid(int(gid64), int(gid64), int(gid64)); err != nil {
		return fmt.Errorf("setresgid: %w", err)
	}
	if err := unix.Setresuid(int(uid64), int(uid64), int(uid64)); err != nil {
		return fmt.Errorf("setresuid: %w", err)
	}

	// setuid normally clears effective/permitted capabilities. Verify and force the
	// kernel representation to zero instead of relying on that implicit transition.
	header := unix.CapUserHeader{Version: unix.LINUX_CAPABILITY_VERSION_3}
	data := [2]unix.CapUserData{}
	if err := unix.Capset(&header, &data[0]); err != nil {
		return fmt.Errorf("clear capability sets: %w", err)
	}
	if os.Geteuid() != int(uid64) || os.Getegid() != int(gid64) {
		return fmt.Errorf("credential drop did not stick: euid=%d egid=%d", os.Geteuid(), os.Getegid())
	}

	program := args[2]
	argv := args[2:]
	return unix.Exec(program, argv, tenantFinalEnvironment(os.Environ()))
}

func tenantExecStageExit() {
	if err := runTenantExecStage(os.Args[1:]); err != nil {
		fmt.Fprintf(os.Stderr, "tenant exec hardening failed: %v\n", err)
		os.Exit(126)
	}
	panic("unix.Exec returned without an error")
}
