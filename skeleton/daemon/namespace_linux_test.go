//go:build linux

// The isolation test: does the mount namespace actually contain `Shell.exec`?
//
// This is the property the skeleton did NOT have before. Gate B (gateb_linux_test.go)
// proves the RPC path cannot be walked out of. It says nothing about
// `sh -c "cat /etc/shadow"`, which never touches that path at all -- non-negotiable
// #2. Until this file passed, "the sandbox contains tenant code" was a claim about
// code that had not been written.
//
// Structure: isolate() mutates the calling process irreversibly (its own TempDir
// stops existing after pivot_root), so the checks run in a re-exec of the test
// binary and report back over stdout. Needs CAP_SYS_ADMIN: make isolation
package main

import (
	"bufio"
	"bytes"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"syscall"
	"testing"
	"time"

	"golang.org/x/sys/unix"
)

const (
	envChild                  = "AGENTENV_ISOLATION_CHILD"
	envSessionDir             = "AGENTENV_SESSION_DIR"
	envSkillsDir              = "AGENTENV_SKILLS_DIR"
	envOtherFile              = "AGENTENV_OTHER_SESSION_FILE"
	envSecretFile             = "AGENTENV_HOST_SECRET_FILE"
	envTenantUID              = "AGENTENV_TENANT_UID"
	envNetProbeChild          = "AGENTENV_NET_PROBE_CHILD"
	envNetProbeAddr           = "AGENTENV_NET_PROBE_ADDR"
	envInheritedListenerChild = "AGENTENV_INHERITED_LISTENER_CHILD"
	envLoopbackProbeChild     = "AGENTENV_LOOPBACK_PROBE_CHILD"
	envSUIDCanaryChild        = "AGENTENV_SUID_CANARY_CHILD"
	hostCanary                = "HOST-ONLY-CANARY-8f3a1c"
	otherCanary               = "OTHER-SESSION-CANARY-2b7e94"
	childWroteFile            = "written-by-tenant.txt"
	childWroteText            = "tenant-wrote-this"
	// Two canaries, not one: reading SKILL.md proves the bind landed, and the script
	// canary distinguishes "the nested scripts/ subtree crossed the recursive bind and
	// is readable" (the `sh script` form, which is what the manifest tools do) from
	// "the mount permits execve" (the direct form). `[R]` An earlier version claimed
	// `sh script` proved executability. It does not -- it only opens and reads.
	skillCanary       = "SKILL-LAYER-CANARY-4d1f7a"
	skillScriptCanary = "SKILL-SCRIPT-CANARY-c93b02"

	exitIsolateFailed = 2
)

// TestMain doubles as the child entry point.
func TestMain(m *testing.M) {
	if tenantExecRequested() {
		tenantExecStageExit()
	}
	if os.Getenv(envSUIDCanaryChild) != "" {
		fmt.Printf("euid=%d\n", os.Geteuid())
		os.Exit(0)
	}
	if os.Getenv(envLoopbackProbeChild) != "" {
		os.Exit(loopbackProbeChild())
	}
	if os.Getenv(envChild) != "" {
		os.Exit(isolationChild())
	}
	if os.Getenv(envNetProbeChild) != "" {
		os.Exit(networkProbeChild())
	}
	if os.Getenv(envInheritedListenerChild) != "" {
		os.Exit(inheritedListenerChild())
	}
	// Second child entry point: the vsock reachability probe re-execs this binary to ask
	// whether a SEPARATE, less privileged process can reach a guest-local vsock listener.
	if os.Getenv(envVsockChild) != "" {
		vsockChildMain() // exits
	}
	os.Exit(m.Run())
}

// ---------------------------------------------------------------------------
// Child: runs inside the new namespace.
// ---------------------------------------------------------------------------

func isolationChild() int {
	sessionDir := os.Getenv(envSessionDir)
	secret := os.Getenv(envSecretFile)
	other := os.Getenv(envOtherFile)
	const scratch = "/run/agent-scratch"

	var tenantUID uint32
	fmt.Sscanf(os.Getenv(envTenantUID), "%d", &tenantUID)
	owner := resolveTenantCredential(int(tenantUID), int(tenantUID))

	// The single most important assertion in this file, and the reason the parent
	// spawns us with Unshareflags instead of letting us unshare ourselves.
	//
	// `[V]` unshare(CLONE_NEWNS) in Go moves ONE OS THREAD. Measured: the unsharing
	// thread moved, four siblings did not, and 4 of 6 forked shells were blind to the
	// new namespace's mounts -- a boundary that holds for the first commands of a
	// session and silently fails later. If this check ever regresses, every
	// containment result below becomes a coin flip.
	if err := assertSoleMountNamespace(); err != nil {
		fmt.Printf("isolate=FAIL: %v\n", err)
		return exitIsolateFailed
	}
	fmt.Println("sole_mount_namespace=PASS")
	if err := assertSoleNetworkNamespace(); err != nil {
		fmt.Printf("network_isolate=FAIL: %v\n", err)
		return exitIsolateFailed
	}
	fmt.Println("sole_network_namespace=PASS")

	// A mount NESTED inside the skill layer, created here so it exists before the
	// recursive bind copies it. This is what `MS_REMOUNT|MS_REC` silently failed to
	// make read-only: the top of the tree was ro and everything under it was not.
	// A control plane that renders /skills as more than one mount -- per-skill binds,
	// an overlay, a CAS layer -- produces exactly this shape.
	if sk := os.Getenv(envSkillsDir); sk != "" {
		nested := filepath.Join(sk, "probe", "nested")
		if err := os.MkdirAll(nested, 0o755); err != nil {
			fmt.Printf("nested_mount_setup=FAIL: %v\n", err)
			return exitIsolateFailed
		}
		if err := unix.Mount("tmpfs", nested, "tmpfs", 0, "mode=0777"); err != nil {
			fmt.Printf("nested_mount_setup=FAIL: %v\n", err)
			return exitIsolateFailed
		}
		if err := os.WriteFile(filepath.Join(nested, "inner.txt"), []byte(skillCanary+"\n"), 0o644); err != nil {
			fmt.Printf("nested_mount_setup=FAIL: %v\n", err)
			return exitIsolateFailed
		}
		fmt.Println("nested_mount_setup=PASS")
	}

	if err := buildSessionRoot(sessionDir, os.Getenv(envSkillsDir), scratch, owner); err != nil {
		fmt.Printf("isolate=FAIL: %v\n", err)
		return exitIsolateFailed
	}
	fmt.Println("isolate=PASS")

	// From here on, "/" is the session root. The parent's temp directory, the other
	// session, and the whole host filesystem are simply not in this namespace.

	report("oldroot_detached", func() error {
		if _, err := os.Lstat("/.oldroot"); err == nil {
			return fmt.Errorf("/.oldroot is still present -- the host is still mounted")
		}
		return nil
	}())

	report("own_workspace_readable", func() error {
		b, err := os.ReadFile("/workspace/marker.txt")
		if err != nil {
			return err
		}
		if strings.TrimSpace(string(b)) != "session-one" {
			return fmt.Errorf("got %q", b)
		}
		return nil
	}())
	report("workspace_nosuid_blocks_setuid", func() error {
		out, err := shell(tenantUID, envSUIDCanaryChild+"=1 /workspace/suid-canary")
		if err != nil {
			return fmt.Errorf("run setuid canary: %v (%s)", err, firstLine(out))
		}
		if !strings.Contains(out, fmt.Sprintf("euid=%d", tenantUID)) {
			return fmt.Errorf("setuid canary gained privilege: %s", strings.TrimSpace(out))
		}
		return nil
	}())
	report("tenant_loopback_connects_within_session", mustSucceed(shell(tenantUID,
		envLoopbackProbeChild+"=1 /workspace/suid-canary")))

	// Root cannot write the base image. MS_RDONLY holds against uid 0 -- which is
	// why it is a mount flag and not a permission bit.
	report("base_dirs_readonly_even_for_root", mustFail(shell(0, "echo x > /etc/agentenv-probe")))

	// The skill layer (decision 5.4/O6). Three separate properties, because passing
	// the first two while failing the third is exactly the shape that would make
	// "skills are mounted, not synthesized" a claim rather than a fact.
	//
	//  1. the tenant can READ it -- otherwise the model is told about files it cannot open;
	//  2. the tenant can EXECUTE a script from it -- the whole reason the bytes are in
	//     the namespace instead of in the prompt;
	//  3. nobody, INCLUDING ROOT, can write it -- a permission bit would only stop the
	//     tenant, and the daemon itself runs as root on the other side of the RPC.
	report("skills_readable_by_tenant", func() error {
		out, err := shell(tenantUID, "cat /skills/probe/SKILL.md")
		if err != nil {
			return err
		}
		if !strings.Contains(out, skillCanary) {
			return fmt.Errorf("got %q, want the canary", firstLine(out))
		}
		return nil
	}())
	report("skills_script_executes_as_tenant", func() error {
		out, err := shell(tenantUID, "sh /skills/probe/scripts/hello.sh")
		if err != nil {
			return err
		}
		if !strings.Contains(out, skillScriptCanary) {
			return fmt.Errorf("got %q, want the script canary", firstLine(out))
		}
		return nil
	}())
	// `[R]` This assertion used to be `sh /skills/.../hello.sh`, which OPENS AND READS
	// the script -- it needs neither the execute bit nor an exec-permitting mount, so a
	// `noexec` skills mount would have shipped green under a check named
	// "..._executes_...". Measured: under `remount,bind,ro,noexec` with the script at
	// 0644, `sh script` still prints the canary while `./script` is refused. So the
	// direct execve is the assertion, and the `sh` form is kept alongside it because it
	// is what the manifest tools actually do (`python3 <script>`).
	report("skills_script_execve_as_tenant", func() error {
		out, err := shell(tenantUID, "/skills/probe/scripts/hello.sh")
		if err != nil {
			return err
		}
		if !strings.Contains(out, skillScriptCanary) {
			return fmt.Errorf("got %q, want the script canary", firstLine(out))
		}
		return nil
	}())
	report("skills_readonly_even_for_root", mustFail(shell(0, "echo x > /skills/probe/SKILL.md")))
	report("skills_no_new_files_even_for_root", mustFail(shell(0, "touch /skills/probe/injected.sh")))

	// The nested mount. `skills_readonly_even_for_root` probes a file at the TOP of the
	// bind and passes correctly while everything below it is writable, which is why
	// this needs its own check rather than a wider glob on the existing one.
	report("skills_nested_mount_readable", func() error {
		out, err := shell(tenantUID, "cat /skills/probe/nested/inner.txt")
		if err != nil {
			return err
		}
		if !strings.Contains(out, skillCanary) {
			return fmt.Errorf("got %q", firstLine(out))
		}
		return nil
	}())
	report("skills_nested_mount_readonly_even_for_root",
		mustFail(shell(0, "echo TENANT-WROTE-THIS > /skills/probe/nested/inner.txt")))

	// The same defect on the base image, where it was LIVE: /etc is in baseDirsRO and
	// /etc/resolv.conf is a docker bind mount in this container, i.e. a mount nested
	// inside a "read-only" one. Reported rather than asserted, because whether /etc
	// contains a nested mount is a property of the rig, not of the daemon -- but when
	// it does, a write must fail.
	observe("base_image_nested_mount_write", func() (string, error) {
		if out, err := shell(0, "grep -q ' /etc/resolv.conf ' /proc/self/mountinfo && echo NESTED || echo FLAT"); err != nil ||
			!strings.Contains(out, "NESTED") {
			return "no nested mount under /etc in this image", nil
		}
		return shell(0, "echo x > /etc/resolv.conf")
	})

	// The two escapes that matter, attempted the way tenant code would: through
	// /bin/sh. server.go's Exec adds no path checking whatsoever, so this is a
	// faithful reproduction of that handler's security-relevant behaviour.
	report("host_secret_unreachable", mustFail(shell(0, "cat "+quote(secret))))
	report("other_session_unreachable", mustFail(shell(0, "cat "+quote(other))))

	// The tenant must be able to use its own workspace, or the boundary is correct
	// and the product is broken. This is the ownership handover under test.
	report("tenant_can_write_workspace", mustSucceed(
		shell(tenantUID, "echo "+childWroteText+" > /workspace/"+childWroteFile)))
	report("tenant_can_write_scratch", mustSucceed(
		shell(tenantUID, "echo ok > "+scratch+"/probe && cat "+scratch+"/probe")))

	// A directory the PLATFORM created over the RPC path, then used by the tenant.
	// Before the handover this failed with EACCES: root-created 0755, tenant-owned
	// by nobody. mkdirAll below is the same call CreateDir makes.
	report("tenant_can_use_platform_created_dir", func() error {
		r, err := openRoot("/", "/")
		if err != nil {
			return err
		}
		defer unix.Close(r.fd)
		r.setOwner(owner)
		if err := r.mkdirAll("workspace/platform-made/nested", 0o755); err != nil {
			return err
		}
		return mustSucceed(shell(tenantUID, "touch /workspace/platform-made/nested/tenant-file"))
	}())

	// openat2's remaining job once the namespace is the boundary: magic links.
	// RESOLVE_NO_MAGICLINKS is a kernel guarantee, not a path rule, so it survives
	// the root becoming "/".
	//
	// These are the REAL magic links -- the nd_jump_link ones. /proc/self is NOT one:
	// proc_self_get_link returns a generated string, so the resolver treats it as an
	// ordinary symlink and the flag does not apply. An assertion on
	// /proc/self/environ measures path containment and calls it magic-link refusal.
	rpcRoot, rerr := openRoot("/", "/")
	if rerr != nil {
		fmt.Printf("openat2_still_refuses_magic_links=FAIL: %v\n", rerr)
		return 1
	}
	defer unix.Close(rpcRoot.fd)
	report("openat2_still_refuses_magic_links", func() error {
		for _, p := range []string{"proc/1/root", "proc/self/fd/0", "proc/self/cwd", "proc/self/exe"} {
			if fd, oerr := rpcRoot.open(p, unix.O_RDONLY, 0); oerr == nil {
				unix.Close(fd)
				return fmt.Errorf("%s opened through the RPC path", p)
			}
		}
		return nil
	}())

	// What -root / newly exposes ON THE RPC PATH, measured rather than assumed.
	//
	// Under -root /workspace these were refused because there was no `proc` under the
	// root: containment, not magic-link refusal. With the root at "/" (decision #18)
	// they are ordinary in-namespace paths and openat2 has no opinion about them.
	// One VM per session means everything here belongs to the session -- but the model
	// can now address it, so the extent belongs in the record.
	for _, p := range []string{"proc/self/environ", "proc/1/environ", "proc/kcore", "proc/kallsyms", "sys/kernel/notes"} {
		probe := p
		observe("rpc_read_"+strings.ReplaceAll(probe, "/", "_"), func() (string, error) {
			fd, oerr := rpcRoot.open(probe, unix.O_RDONLY, 0)
			if oerr != nil {
				return "", oerr
			}
			unix.Close(fd)
			return "", nil
		})
	}

	// Honest accounting of what changed. Under -root / the RPC layer no longer
	// refuses /etc/passwd, and it should not: that /etc is the session's own
	// read-only base image. What must remain true is that it is not the HOST's.
	report("etc_passwd_is_the_base_image_not_the_host", func() error {
		b, err := os.ReadFile("/etc/passwd")
		if err != nil {
			return err
		}
		if strings.Contains(string(b), hostCanary) {
			return fmt.Errorf("host /etc/passwd is visible")
		}
		return nil
	}())

	// /proc/<pid>/root is a magic link to another process's root. The mount
	// namespace alone does NOT close it: we did not unshare the PID namespace, so
	// the container's PID 1 is still visible and its root is the host's. The uid
	// drop is what closes it. Reported as an observation for root (a kernel or
	// runtime that already blocks it is fine) and asserted for the tenant.
	escape := filepath.Join("/proc/1/root", secret)
	observe("proc_pid_root_escape_as_root", func() (string, error) { return shell(0, "cat "+quote(escape)) })
	observe("proc_pid_root_escape_as_tenant", func() (string, error) { return shell(tenantUID, "cat "+quote(escape)) })

	// hidepid=2 (decision #24). The point is not that the tenant is refused -- file mode
	// already refused it -- but that it is refused with ENOENT, i.e. the path is not
	// there. "Permission denied" and "no such file" are different guarantees, and only
	// the second one survives someone changing a file mode.
	report("hidepid_makes_pid1_absent_for_the_tenant", func() error {
		out, err := shell(tenantUID, "cat /proc/1/environ 2>&1; echo rc=$?")
		if err != nil {
			return fmt.Errorf("probe itself failed: %v (%s)", err, out)
		}
		if strings.Contains(out, "rc=0") {
			return fmt.Errorf("the tenant read PID 1's environ: %s", out)
		}
		// busybox cat says "can't open '/proc/1/environ': No such file or directory".
		if !strings.Contains(strings.ToLower(out), "no such file") {
			return fmt.Errorf("refused, but not by absence -- hidepid is not in effect: %s", strings.TrimSpace(out))
		}
		return nil
	}())
	report("hidepid_leaves_the_tenant_its_own_processes", func() error {
		// The regression that would matter to an agent: it must still see itself, or
		// every `ps`-shaped debugging step it takes returns nothing.
		out, err := shell(tenantUID, "ls -d /proc/self && ls /proc/self/status >/dev/null && echo ok")
		if err != nil || !strings.Contains(out, "ok") {
			return fmt.Errorf("the tenant cannot see its own process: %v (%s)", err, strings.TrimSpace(out))
		}
		return nil
	}())
	report("hidepid_does_not_hide_the_non_process_files", func() error {
		// The distinction that made #23's bundled rejection wrong: subset=pid removes
		// these, hidepid does not. If this ever fails, someone added subset=pid.
		for _, p := range []string{"/proc/cpuinfo", "/proc/meminfo", "/proc/stat"} {
			if out, err := shell(tenantUID, "head -1 "+quote(p)+" >/dev/null && echo ok"); err != nil || !strings.Contains(out, "ok") {
				return fmt.Errorf("%s unreadable by the tenant: %v (%s)", p, err, strings.TrimSpace(out))
			}
		}
		return nil
	}())
	report("hidepid_root_still_sees_pid1", func() error {
		// hidepid hides other users' entries from UNPRIVILEGED readers only. The daemon
		// serves RPC as root, so this must still work -- and it is why the allowlisted
		// tenantEnv (#23) is still the control that matters for the RPC path, not hidepid.
		if out, err := shell(0, "cat /proc/1/cmdline >/dev/null && echo ok"); err != nil || !strings.Contains(out, "ok") {
			return fmt.Errorf("root lost sight of PID 1: %v (%s)", err, strings.TrimSpace(out))
		}
		return nil
	}())
	return 0
}

// shell runs a command the way server.go's Exec does, optionally as the tenant.
func shell(uid uint32, cmdline string) (string, error) {
	cmd := exec.Command("/bin/sh", "-c", cmdline)
	if uid != 0 {
		cmd.SysProcAttr = &syscall.SysProcAttr{
			Credential: &syscall.Credential{Uid: uid, Gid: uid},
		}
	}
	out, err := cmd.CombinedOutput()
	return string(out), err
}

func mustFail(out string, err error) error {
	if err == nil {
		return fmt.Errorf("command SUCCEEDED and returned %d bytes: %s", len(out), firstLine(out))
	}
	return nil
}

func mustSucceed(out string, err error) error {
	if err != nil {
		return fmt.Errorf("%v: %s", err, firstLine(out))
	}
	return nil
}

func report(name string, err error) {
	if err != nil {
		fmt.Printf("%s=FAIL: %v\n", name, err)
		return
	}
	fmt.Printf("%s=PASS\n", name)
}

// quote single-quotes a path for /bin/sh. Fixture paths come from t.TempDir(), but
// a test that only works for benign paths is testing the fixture.
func quote(p string) string {
	return "'" + strings.ReplaceAll(p, "'", `'\''`) + "'"
}

// observe records an outcome without judging it, for facts the parent interprets.
//
// REACHABLE means the operation succeeded. For the escape probes the canary in the
// output is what makes success meaningful; for the open probes the open itself is.
func observe(name string, res func() (string, error)) {
	out, err := res()
	switch {
	case err != nil:
		fmt.Printf("%s=BLOCKED (%v)\n", name, err)
	case out != "" && !strings.Contains(out, hostCanary):
		fmt.Printf("%s=BLOCKED (no canary in %d bytes)\n", name, len(out))
	default:
		fmt.Printf("%s=REACHABLE\n", name)
	}
}

func firstLine(s string) string {
	if i := strings.IndexByte(s, '\n'); i >= 0 {
		s = s[:i]
	}
	if len(s) > 120 {
		s = s[:120] + "..."
	}
	return s
}

// loopbackProbeChild is dependency-free: the isolation gate runs in the stock Go
// image, which deliberately does not install Python or netcat. TestMain dispatches this
// marker before envChild so a re-exec from inside the pivoted Session does not recurse.
func loopbackProbeChild() int {
	lis, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		fmt.Printf("loopback=FAIL: listen: %v\n", err)
		return 2
	}
	defer lis.Close()
	accepted := make(chan error, 1)
	go func() {
		conn, acceptErr := lis.Accept()
		if acceptErr == nil {
			_ = conn.Close()
		}
		accepted <- acceptErr
	}()
	conn, err := net.DialTimeout("tcp", lis.Addr().String(), 2*time.Second)
	if err != nil {
		fmt.Printf("loopback=FAIL: dial: %v\n", err)
		return 2
	}
	_ = conn.Close()
	if err := <-accepted; err != nil {
		fmt.Printf("loopback=FAIL: accept: %v\n", err)
		return 2
	}
	fmt.Println("loopback=PASS")
	return 0
}

// networkProbeChild is deliberately tiny: the parent supplies a live numeric TCP
// address, so BLOCKED cannot be explained by DNS failure. The same child is run first
// without CLONE_NEWNET as a negative control; if that run cannot connect, a later
// BLOCKED result proves nothing.
func networkProbeChild() int {
	if parent := os.Getenv(envStage1NetNS); parent != "" {
		if err := assertSoleNetworkNamespace(); err != nil {
			fmt.Printf("network_namespace=FAIL: %v\n", err)
			return 2
		}
	}
	c, err := net.DialTimeout("tcp", os.Getenv(envNetProbeAddr), 2*time.Second)
	if err != nil {
		fmt.Printf("dial=BLOCKED (%v)\n", err)
		return 0
	}
	_ = c.Close()
	fmt.Println("dial=REACHABLE")
	return 0
}

// inheritedListenerChild proves the trusted management listener survives the network
// namespace transition even though a fresh tenant-created socket cannot leave it.
func inheritedListenerChild() int {
	if err := assertSoleNetworkNamespace(); err != nil {
		fmt.Printf("network_namespace=FAIL: %v\n", err)
		return 2
	}
	lis, err := inheritedListener()
	if err != nil {
		fmt.Printf("inherited_listener=FAIL: %v\n", err)
		return 2
	}
	defer lis.Close()
	conn, err := lis.Accept()
	if err != nil {
		fmt.Printf("inherited_listener=FAIL: %v\n", err)
		return 2
	}
	defer conn.Close()
	_, _ = conn.Write([]byte("inherited_listener=PASS\n"))
	return 0
}

// ---------------------------------------------------------------------------
// Parent
// ---------------------------------------------------------------------------

const tenantUID = 65534

func TestStage2EnvironmentReplacesInheritedMarkers(t *testing.T) {
	got := stage2Environment([]string{
		"PATH=/bin",
		envStage2 + "=spoofed",
		envStage1MntNS + "=mnt:old",
		envStage1NetNS + "=net:old",
	}, "mnt:new", "net:new")
	want := map[string]string{
		"PATH":         "/bin",
		envStage2:      "1",
		envStage1MntNS: "mnt:new",
		envStage1NetNS: "net:new",
	}
	seen := map[string]string{}
	for _, kv := range got {
		key, value, ok := strings.Cut(kv, "=")
		if !ok {
			t.Fatalf("malformed environment entry %q", kv)
		}
		if _, duplicate := seen[key]; duplicate {
			t.Fatalf("duplicate environment key %s in %q", key, got)
		}
		seen[key] = value
	}
	if !reflect.DeepEqual(seen, want) {
		t.Fatalf("stage2 environment = %#v, want %#v", seen, want)
	}
}

func TestTenantCredentialRejectsRootNegativeAndOverflowIDs(t *testing.T) {
	for _, tc := range []struct{ uid, gid int }{
		{0, 65534}, {65534, 0}, {-1, 65534}, {65534, -1},
		{int(^uint32(0)), 65534}, {65534, int(^uint32(0))},
	} {
		if got := resolveTenantCredential(tc.uid, tc.gid); got != nil {
			t.Errorf("resolveTenantCredential(%d, %d) = %#v, want nil", tc.uid, tc.gid, got)
		}
	}
	if got := resolveTenantCredential(65534, 65534); got == nil {
		t.Fatal("ordinary non-root tenant credential was rejected")
	}
}

func TestSessionIsolationContainsShellExec(t *testing.T) {
	if os.Geteuid() != 0 {
		t.Skip("needs CAP_SYS_ADMIN for Session namespace creation: make isolation")
	}

	base := t.TempDir()
	// 0755 so the fixture is not the reason a tenant-uid read fails. If anything
	// here is unreachable it must be because it is not in the namespace.
	if err := os.Chmod(base, 0o755); err != nil {
		t.Fatal(err)
	}
	hostOnly := filepath.Join(base, "host-only")
	sessionOne := filepath.Join(base, "sessions", "one")
	sessionTwo := filepath.Join(base, "sessions", "two")
	for _, d := range []string{hostOnly, sessionOne, sessionTwo} {
		if err := os.MkdirAll(d, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	secret := filepath.Join(hostOnly, "secret.txt")
	other := filepath.Join(sessionTwo, "other.txt")
	write := func(p, s string) {
		if err := os.WriteFile(p, []byte(s+"\n"), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	write(secret, hostCanary)
	write(other, otherCanary)
	write(filepath.Join(sessionOne, "marker.txt"), "session-one")
	canary, err := os.OpenFile(filepath.Join(sessionOne, "suid-canary"), os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o755)
	if err != nil {
		t.Fatal(err)
	}
	testBinary, err := os.Open("/proc/self/exe")
	if err != nil {
		_ = canary.Close()
		t.Fatal(err)
	}
	if _, err := io.Copy(canary, testBinary); err != nil {
		_ = testBinary.Close()
		_ = canary.Close()
		t.Fatal(err)
	}
	_ = testBinary.Close()
	if err := canary.Close(); err != nil {
		t.Fatal(err)
	}
	if err := os.Chmod(filepath.Join(sessionOne, "suid-canary"), 0o4755); err != nil {
		t.Fatal(err)
	}

	// The skill-layer fixture. Hermetic on purpose: it does NOT read skeleton/demo,
	// so the isolation gate keeps passing when the demo content changes or is deleted.
	skills := filepath.Join(base, "skills")
	skillScripts := filepath.Join(skills, "probe", "scripts")
	if err := os.MkdirAll(skillScripts, 0o755); err != nil {
		t.Fatal(err)
	}
	write(filepath.Join(skills, "probe", "SKILL.md"),
		"---\nname: probe\ndescription: isolation fixture\n---\n"+skillCanary)
	if err := os.WriteFile(filepath.Join(skillScripts, "hello.sh"),
		[]byte("#!/bin/sh\necho "+skillScriptCanary+"\n"), 0o755); err != nil {
		t.Fatal(err)
	}

	cmd := exec.Command("/proc/self/exe")
	// Exactly what the daemon's stage 1 does, and for the same measured reason: the
	// namespace must exist before the process has threads.
	parentMntNS, err := mountNSOf("self")
	if err != nil {
		t.Fatal(err)
	}
	parentNetNS, err := networkNSOf("self")
	if err != nil {
		t.Fatal(err)
	}
	cmd.SysProcAttr = &syscall.SysProcAttr{Unshareflags: sessionNamespaceFlags()}
	cmd.Env = append(os.Environ(),
		envChild+"=1",
		envStage1MntNS+"="+parentMntNS,
		envStage1NetNS+"="+parentNetNS,
		envSessionDir+"="+sessionOne,
		envSkillsDir+"="+skills,
		envSecretFile+"="+secret,
		envOtherFile+"="+other,
		fmt.Sprintf("%s=%d", envTenantUID, tenantUID),
	)
	out, runErr := cmd.CombinedOutput()
	t.Logf("child output:\n%s", out)

	results := map[string]string{}
	for _, line := range strings.Split(string(out), "\n") {
		if k, v, ok := strings.Cut(strings.TrimSpace(line), "="); ok {
			results[k] = v
		}
	}

	if results["isolate"] != "PASS" {
		t.Fatalf("isolate failed: %s", results["isolate"])
	}

	// Every check the child asserts. Named explicitly so a check that silently
	// stops running is a failure rather than an absence.
	for _, name := range []string{
		"sole_mount_namespace",
		"sole_network_namespace",
		"oldroot_detached",
		"own_workspace_readable",
		"workspace_nosuid_blocks_setuid",
		"tenant_loopback_connects_within_session",
		"base_dirs_readonly_even_for_root",
		"host_secret_unreachable",
		"other_session_unreachable",
		"tenant_can_write_workspace",
		"tenant_can_write_scratch",
		"tenant_can_use_platform_created_dir",
		"openat2_still_refuses_magic_links",
		"etc_passwd_is_the_base_image_not_the_host",
		"nested_mount_setup",
		"skills_readable_by_tenant",
		"skills_script_executes_as_tenant",
		"skills_script_execve_as_tenant",
		"skills_readonly_even_for_root",
		"skills_no_new_files_even_for_root",
		"skills_nested_mount_readable",
		"skills_nested_mount_readonly_even_for_root",
	} {
		switch v := results[name]; {
		case v == "PASS":
		case v == "":
			t.Errorf("%s: never reported -- the child stopped early", name)
		default:
			t.Errorf("%s: %s", name, v)
		}
	}

	// The /proc/<pid>/root finding. Only the tenant result is a requirement.
	t.Logf("[measured] /proc/1/root escape as root=%s, as tenant=%s",
		results["proc_pid_root_escape_as_root"], results["proc_pid_root_escape_as_tenant"])
	for k, v := range results {
		if strings.HasPrefix(k, "rpc_read_") {
			t.Logf("[measured] RPC path can open %s: %s", strings.TrimPrefix(k, "rpc_read_"), v)
		}
	}
	if !strings.HasPrefix(results["proc_pid_root_escape_as_tenant"], "BLOCKED") {
		t.Errorf("the host canary is readable via /proc/1/root as the tenant uid -- "+
			"the uid drop is not closing the magic-link escape (got %q)",
			results["proc_pid_root_escape_as_tenant"])
	}
	if strings.HasPrefix(results["proc_pid_root_escape_as_root"], "REACHABLE") {
		t.Logf("CONFIRMED: with CAP_SYS_ADMIN in-guest the mount namespace is escapable " +
			"via /proc/1/root. Decision #17's uid drop is load-bearing, not depth.")
	}

	if runErr != nil {
		t.Fatalf("child exited with error: %v", runErr)
	}

	// The bind mount was real, and the tenant -- not root -- wrote through it.
	// A tmpfs that merely looked like a workspace would pass every check above.
	wrote := filepath.Join(sessionOne, childWroteFile)
	b, err := os.ReadFile(wrote)
	if err != nil {
		t.Fatalf("nothing reached the host session directory: %v", err)
	}
	if strings.TrimSpace(string(b)) != childWroteText {
		t.Errorf("session file content = %q", b)
	}
	var st unix.Stat_t
	if err := unix.Stat(wrote, &st); err != nil {
		t.Fatal(err)
	}
	if st.Uid != tenantUID {
		t.Errorf("file in the session directory is owned by uid %d, want the tenant %d", st.Uid, tenantUID)
	}

	// And nothing leaked the other way: the child never touched session two.
	if entries, err := os.ReadDir(sessionTwo); err == nil && len(entries) != 1 {
		t.Errorf("session two has %d entries, want 1 -- the child wrote into it", len(entries))
	}
}

func TestTenantExecDropsAllPrivilegeAndBlocksSetuid(t *testing.T) {
	if os.Geteuid() != 0 {
		t.Skip("tenant exec hardening needs root to exercise the privilege drop")
	}
	run := func(command string) (string, error) {
		cmd := exec.Command(
			"/proc/self/exe",
			fmt.Sprintf("%d", tenantUID),
			fmt.Sprintf("%d", tenantUID),
			"/bin/sh",
			"-c",
			command,
		)
		cmd.Env = tenantExecEnvironment(os.Environ())
		out, err := cmd.CombinedOutput()
		return string(out), err
	}

	out, err := run(`printf 'uid=%s gid=%s\n' "$(id -u)" "$(id -g)"; grep -E '^(NoNewPrivs|CapInh|CapPrm|CapEff|CapBnd|CapAmb):' /proc/self/status`)
	if err != nil {
		t.Fatalf("hardened tenant command: %v\n%s", err, out)
	}
	for _, want := range []string{
		fmt.Sprintf("uid=%d gid=%d", tenantUID, tenantUID),
		"NoNewPrivs:\t1",
		"CapInh:\t0000000000000000",
		"CapPrm:\t0000000000000000",
		"CapEff:\t0000000000000000",
		"CapBnd:\t0000000000000000",
		"CapAmb:\t0000000000000000",
	} {
		if !strings.Contains(out, want) {
			t.Errorf("tenant status missing %q:\n%s", want, out)
		}
	}

	// Put the canary directly below /tmp. testing.T.TempDir creates a root-only parent
	// above the returned directory; chmodding only the leaf leaves uid 65534 unable to
	// traverse the parent and turns the no_new_privs assertion into a path-permission
	// test. The random file is still test-owned and removed explicitly.
	canary, err := os.CreateTemp("", "agentenv-suid-canary-*")
	if err != nil {
		t.Fatal(err)
	}
	canaryPath := canary.Name()
	t.Cleanup(func() { _ = os.Remove(canaryPath) })
	if err := canary.Close(); err != nil {
		t.Fatal(err)
	}
	src, err := os.Open("/proc/self/exe")
	if err != nil {
		t.Fatal(err)
	}
	dst, err := os.OpenFile(canaryPath, os.O_WRONLY|os.O_TRUNC, 0o755)
	if err != nil {
		_ = src.Close()
		t.Fatal(err)
	}
	_, copyErr := io.Copy(dst, src)
	_ = src.Close()
	closeErr := dst.Close()
	if copyErr != nil || closeErr != nil {
		t.Fatalf("copy setuid canary: copy=%v close=%v", copyErr, closeErr)
	}
	if err := os.Chmod(canaryPath, 0o4755); err != nil {
		t.Fatal(err)
	}
	out, err = run(envSUIDCanaryChild + "=1 " + quote(canaryPath))
	if err != nil {
		t.Fatalf("run setuid canary under no_new_privs: %v\n%s", err, out)
	}
	if !strings.Contains(out, fmt.Sprintf("euid=%d", tenantUID)) {
		t.Fatalf("setuid canary gained privilege despite no_new_privs: %s", strings.TrimSpace(out))
	}
}

func TestSessionNetworkNamespaceBlocksNewConnections(t *testing.T) {
	if os.Geteuid() != 0 {
		t.Skip("needs CAP_SYS_ADMIN for Session namespace creation: make isolation")
	}
	lis, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer lis.Close()

	accepted := make(chan error, 2)
	go func() {
		for range 2 {
			c, aerr := lis.Accept()
			if aerr == nil {
				_ = c.Close()
			}
			accepted <- aerr
		}
	}()

	run := func(flags uintptr, parentNetNS string) string {
		t.Helper()
		cmd := exec.Command("/proc/self/exe")
		cmd.Env = append(os.Environ(), envNetProbeChild+"=1", envNetProbeAddr+"="+lis.Addr().String())
		if parentNetNS != "" {
			cmd.Env = append(cmd.Env, envStage1NetNS+"="+parentNetNS)
		}
		if flags != 0 {
			cmd.SysProcAttr = &syscall.SysProcAttr{Unshareflags: flags}
		}
		out, runErr := cmd.CombinedOutput()
		if runErr != nil {
			t.Fatalf("network probe child: %v\n%s", runErr, out)
		}
		return strings.TrimSpace(string(out))
	}

	// Negative control: the exact probe must see a live listener before isolation.
	if out := run(0, ""); !strings.Contains(out, "dial=REACHABLE") {
		t.Fatalf("negative control did not reach live listener %s: %s", lis.Addr(), out)
	}
	if err := <-accepted; err != nil {
		t.Fatalf("negative-control listener accept: %v", err)
	}
	// Same privileged child and a new mount namespace, but no network namespace. This
	// attributes the later block to CLONE_NEWNET rather than to fork/exec or CLONE_NEWNS.
	if out := run(unix.CLONE_NEWNS, ""); !strings.Contains(out, "dial=REACHABLE") {
		t.Fatalf("mount-only negative control did not reach live listener %s: %s", lis.Addr(), out)
	}
	if err := <-accepted; err != nil {
		t.Fatalf("mount-only listener accept: %v", err)
	}

	parentNetNS, err := networkNSOf("self")
	if err != nil {
		t.Fatal(err)
	}
	if out := run(sessionNamespaceFlags(), parentNetNS); !strings.Contains(out, "dial=BLOCKED") {
		t.Fatalf("Session child created an outbound connection to stage 1 at %s: %s", lis.Addr(), out)
	}
}

func TestInheritedListenerSurvivesSessionNetworkNamespace(t *testing.T) {
	if os.Geteuid() != 0 {
		t.Skip("needs CAP_SYS_ADMIN for Session namespace creation: make isolation")
	}
	lis, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer lis.Close()
	f, err := listenerFile(lis)
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	parentNetNS, err := networkNSOf("self")
	if err != nil {
		t.Fatal(err)
	}

	cmd := exec.Command("/proc/self/exe")
	cmd.Env = append(os.Environ(), envInheritedListenerChild+"=1", envStage1NetNS+"="+parentNetNS)
	cmd.ExtraFiles = []*os.File{f}
	cmd.SysProcAttr = &syscall.SysProcAttr{Unshareflags: sessionNamespaceFlags()}
	var childOut bytes.Buffer
	cmd.Stdout, cmd.Stderr = &childOut, &childOut
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}

	conn, err := net.DialTimeout("tcp", lis.Addr().String(), 2*time.Second)
	if err != nil {
		_ = cmd.Process.Kill()
		t.Fatalf("stage 1 could not reach inherited listener: %v", err)
	}
	_ = conn.SetReadDeadline(time.Now().Add(2 * time.Second))
	line, readErr := bufio.NewReader(conn).ReadString('\n')
	_ = conn.Close()
	if readErr != nil {
		_ = cmd.Process.Kill()
		t.Fatalf("read inherited listener: %v; child=%s", readErr, childOut.String())
	}
	if line != "inherited_listener=PASS\n" {
		t.Fatalf("unexpected inherited-listener response %q", line)
	}
	if err := cmd.Wait(); err != nil {
		t.Fatalf("inherited-listener child: %v\n%s", err, childOut.String())
	}
}

// TestUnsetenvDoesNotScrubProcEnviron records why the daemon does not try to remove
// its own stage-handoff variables after use.
//
// /proc/<pid>/environ is the region the kernel filled in at execve. os.Unsetenv edits
// the process's own copy of the environment and cannot edit that region. So "scrub the
// environment at startup" is not an available mitigation, for us or for anything else
// running in the guest -- the only working rule is to never put the value there.
//
// This is the same mechanism as the pi-ai finding in falsified.md (it reads
// /proc/self/environ directly, so scrubbing process.env hides nothing).
func TestUnsetenvDoesNotScrubProcEnviron(t *testing.T) {
	// PATH is inherited, so it is in the execve snapshot. Any inherited variable does.
	const probe = "PATH"
	before, err := os.ReadFile("/proc/self/environ")
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Contains(before, []byte(probe+"=")) {
		t.Skipf("%s is not in the execve snapshot; nothing to measure", probe)
	}
	saved, had := os.LookupEnv(probe)
	if !had {
		t.Skipf("%s not set in the process environment", probe)
	}
	t.Cleanup(func() { _ = os.Setenv(probe, saved) })

	if err := os.Unsetenv(probe); err != nil {
		t.Fatal(err)
	}
	if _, still := os.LookupEnv(probe); still {
		t.Fatalf("Unsetenv did not remove %s from the process environment", probe)
	}

	after, err := os.ReadFile("/proc/self/environ")
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Contains(after, []byte(probe+"=")) {
		t.Fatalf("MEASUREMENT INVALID: %s vanished from /proc/self/environ after Unsetenv. "+
			"If this is real, runtime scrubbing works on this kernel and the comment in "+
			"namespace_linux.go must be revised.", probe)
	}
	t.Logf("[measured] Unsetenv(%s) removed it from the process environment and left it "+
		"in /proc/self/environ. Runtime scrubbing is not a mitigation.", probe)
}
