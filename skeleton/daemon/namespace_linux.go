//go:build linux

package main

import (
	"errors"
	"fmt"
	"log"
	"net"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"

	"golang.org/x/sys/unix"
)

// Per-session mount namespace, pivot_rooted into the session root.
//
// THIS IS THE BOUNDARY. Everything else is depth.
//
// Non-negotiable #2: "A control is only a boundary if it is 'those bytes are not in
// this namespace' or 'the kernel guarantees resolution cannot escape'." `Shell.exec`
// runs `/bin/sh -c <arbitrary string>` and never touches the RPC layer, so no amount
// of path checking in server.go can contain it. What contains it is that the bytes
// are not reachable from this namespace.
//
// Decision #18 adds a second, non-security reason this must exist: RESOLVE_IN_ROOT
// reinterprets absolute symlinks against the resolution root, so a link reading
// `/workspace/node_modules/...` only resolves when the resolution root is the
// namespace root. Without pivot_root, `-root /workspace` breaks every absolute
// symlink a build tool writes. The mount namespace is what lets us run `-root /`.
//
// Consequence worth stating plainly: after this runs, openat2's job is no longer
// containment. It is magic-link refusal and TOCTOU-free resolution -- exactly the
// "defence in depth, not the boundary" role rpc-executionenv.md §1 assigned it.

// Environment variables carrying stage 1 -> stage 2 state. Internal; not flags,
// because they are not something an operator should set.
const (
	envStage2      = "AGENTENVD_NS_STAGE2"
	envStage1MntNS = "AGENTENVD_STAGE1_MNTNS"
	envStage1NetNS = "AGENTENVD_STAGE1_NETNS"
	listenerFD     = 3 // first entry of cmd.ExtraFiles
)

// sessionNamespaceFlags is shared with the negative-control tests. The network
// namespace is as load-bearing as the mount namespace for the TCP rig: tenant code must
// not create a fresh IP connection to the host control plane, another Session, or this
// daemon's TCP endpoint. Stage 1 binds the trusted listener first; its fd remains usable
// after the child enters both namespaces. This does not close production AF_VSOCK O10:
// kernels may expose global vsock across network namespaces.
func sessionNamespaceFlags() uintptr { return unix.CLONE_NEWNS | unix.CLONE_NEWNET }

// reexecInSessionNamespaces re-executes this daemon in fresh mount and network
// namespaces and returns the child's exit code. It does not return normally.
//
// WHY A RE-EXEC AND NOT unshare(CLONE_NEWNS)
//
// `[V]` Measured, not reasoned about. unshare(CLONE_NEWNS) allocates a new nsproxy
// for the CALLING TASK ONLY. Go's runtime is already multi-threaded, and os/exec
// forks from whichever OS thread the goroutine happens to be on -- so after an
// in-process unshare, the process straddles two mount namespaces and children land
// in one or the other by scheduling accident. Measured in a container: the unsharing
// thread moved, four sibling threads did not, and 4 of 6 forked shells were BLIND to
// the new namespace's mounts. `runtime.LockOSThread` does not fix it: it pins the
// calling goroutine, not the thread that later forks.
//
// A boundary that holds for the first two commands of a session and silently fails
// on the third is worse than no boundary, because it tests green.
//
// SysProcAttr.Unshareflags unshares in the child between fork and exec, before the
// new process has any threads. Same measurement with this shape: 5 threads, 1
// namespace, 0 of 30 children blind. This is what runc does, and why.
func reexecInSessionNamespaces(lis net.Listener) (int, error) {
	// Pdeathsig is delivered when the FORKING THREAD exits, not when the process does
	// (golang/go#27505). Go can retire an idle thread, which would SIGKILL a perfectly
	// healthy session at random. Pinning this goroutine to its thread for the whole
	// supervise-and-wait keeps the thread alive as long as the child.
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()

	f, err := listenerFile(lis)
	if err != nil {
		return 0, err
	}
	defer f.Close()

	selfNS, err := mountNSOf("self")
	if err != nil {
		return 0, err
	}
	selfNetNS, err := networkNSOf("self")
	if err != nil {
		return 0, err
	}

	cmd := exec.Command("/proc/self/exe", os.Args[1:]...)
	cmd.Env = stage2Environment(
		os.Environ(),
		selfNS,
		selfNetNS,
	)
	cmd.Stdout, cmd.Stderr, cmd.Stdin = os.Stdout, os.Stderr, os.Stdin
	cmd.ExtraFiles = []*os.File{f} // becomes fd 3 in the child
	cmd.SysProcAttr = &syscall.SysProcAttr{
		Unshareflags: sessionNamespaceFlags(),
		// The child is the session. If the supervisor dies, the session must not
		// outlive it holding a namespace nobody is watching.
		Pdeathsig: unix.SIGKILL,
	}
	if err := cmd.Start(); err != nil {
		return 0, err
	}

	// Forward termination to stage 2 so it can GracefulStop.
	//
	// `[R]` Without this, stage 1 is the process that receives SIGTERM (it owns PID 1
	// under `docker stop` and would own it in a guest), has no handler, and dies via
	// the Go runtime's signal path -- skipping its own socket cleanup and leaving
	// Pdeathsig to SIGKILL stage 2 in the middle of whatever RPC it was serving.
	// Stage 2 installs the graceful-shutdown handler; it has to actually receive the
	// signal for that to mean anything.
	sig := make(chan os.Signal, 2)
	signal.Notify(sig, unix.SIGINT, unix.SIGTERM)
	defer signal.Stop(sig)
	done := make(chan struct{})
	go func() {
		for {
			select {
			case s := <-sig:
				if cmd.Process != nil {
					_ = cmd.Process.Signal(s)
				}
			case <-done:
				return
			}
		}
	}()

	err = cmd.Wait()
	close(done)
	if err != nil {
		var ee *exec.ExitError
		if errors.As(err, &ee) {
			return ee.ExitCode(), nil
		}
		return 0, err
	}
	return 0, nil
}

// stage2Environment removes any externally inherited handoff markers before adding the
// values measured by stage 1. Duplicate environment keys have platform-dependent lookup
// semantics; leaving a spoofed first copy in place could make stage 2 validate the wrong
// namespace IDs.
func stage2Environment(environ []string, parentMntNS, parentNetNS string) []string {
	out := make([]string, 0, len(environ)+3)
	for _, kv := range environ {
		key, _, _ := strings.Cut(kv, "=")
		if key == envStage2 || key == envStage1MntNS || key == envStage1NetNS {
			continue
		}
		out = append(out, kv)
	}
	return append(out,
		envStage2+"=1",
		envStage1MntNS+"="+parentMntNS,
		envStage1NetNS+"="+parentNetNS,
	)
}

// validateStage2Handoff prevents an externally set marker from skipping the stage-1
// supervisor and falsely reporting isolation. The declared parent namespaces must match
// the daemon's live parent, and this process must already be in two different namespaces.
func validateStage2Handoff() error {
	if os.Getenv(envStage2) != "1" {
		return fmt.Errorf("%s must equal 1", envStage2)
	}
	parentTask := fmt.Sprintf("%d", os.Getppid())
	checks := []struct {
		name   string
		envKey string
		read   func(string) (string, error)
	}{
		{name: "mount", envKey: envStage1MntNS, read: mountNSOf},
		{name: "network", envKey: envStage1NetNS, read: networkNSOf},
	}
	for _, check := range checks {
		declared := os.Getenv(check.envKey)
		if declared == "" {
			return fmt.Errorf("stage 2 missing %s", check.envKey)
		}
		actualParent, err := check.read(parentTask)
		if err != nil {
			return fmt.Errorf("read parent %s namespace: %w", check.name, err)
		}
		if declared != actualParent {
			return fmt.Errorf("declared parent %s namespace %s != live parent %s", check.name, declared, actualParent)
		}
		own, err := check.read("self")
		if err != nil {
			return fmt.Errorf("read own %s namespace: %w", check.name, err)
		}
		if own == actualParent {
			return fmt.Errorf("stage 2 is still in its parent's %s namespace %s", check.name, own)
		}
	}
	return nil
}

// listenerFile extracts a dup'd fd from a listener so it can be inherited.
//
// The fd is what survives; the socket's PATH does not (a Unix socket bound before
// pivot_root is not addressable afterwards). Passing the fd is what lets stage 1
// bind in the old root and stage 2 serve from the new one.
func listenerFile(lis net.Listener) (*os.File, error) {
	type filer interface{ File() (*os.File, error) }
	f, ok := lis.(filer)
	if !ok {
		return nil, fmt.Errorf("listener of type %T cannot be passed to a child", lis)
	}
	return f.File()
}

func inheritedListener() (net.Listener, error) {
	f := os.NewFile(listenerFD, "inherited-listener")
	// net.FileListener dups, so the original must be closed or the daemon carries a
	// second listening-socket fd for its whole life -- visible in /proc/self/fd and
	// inherited by every shell Exec spawns.
	defer f.Close()
	lis, err := net.FileListener(f)
	if err != nil {
		return nil, fmt.Errorf("fd %d is not a listening socket: %w", listenerFD, err)
	}
	return lis, nil
}

func mountNSOf(task string) (string, error) {
	return os.Readlink("/proc/" + task + "/ns/mnt")
}

func networkNSOf(task string) (string, error) {
	return os.Readlink("/proc/" + task + "/ns/net")
}

// assertSoleMountNamespace refuses to build a session root unless the whole process
// lives in exactly one mount namespace, and that namespace is not the one stage 1
// was in.
//
// This is the regression test for the bug above, enforced at runtime rather than only
// in the test suite -- because the symptom of the bug is a PASS.
func assertSoleMountNamespace() error {
	entries, err := os.ReadDir("/proc/self/task")
	if err != nil {
		return fmt.Errorf("read /proc/self/task: %w", err)
	}
	seen := map[string][]string{}
	for _, e := range entries {
		ns, err := mountNSOf("self/task/" + e.Name())
		if err != nil {
			return fmt.Errorf("read mount namespace of tid %s: %w", e.Name(), err)
		}
		seen[ns] = append(seen[ns], e.Name())
	}
	if len(seen) != 1 {
		return fmt.Errorf("process straddles %d mount namespaces (%v) -- "+
			"an in-process unshare(CLONE_NEWNS) cannot contain a Go program", len(seen), seen)
	}
	var own string
	for ns := range seen {
		own = ns
	}
	if parent := os.Getenv(envStage1MntNS); parent != "" && parent == own {
		return fmt.Errorf("still in stage 1's mount namespace %s -- the unshare did not happen; "+
			"pivot_root here would tear down the host root", own)
	}
	return nil
}

// assertSoleNetworkNamespace is the runtime guard for the rig's IP forms of T1/T2. A
// Docker network, host firewall rule, Origin header, or RPC token is not that boundary:
// all have either been bypassed or are caller-controlled. The Session process must be in
// a fresh network namespace before it can spawn tenant code, and every Go thread must
// agree on it. AF_VSOCK has separate namespace semantics and remains an O10 gate.
func assertSoleNetworkNamespace() error {
	entries, err := os.ReadDir("/proc/self/task")
	if err != nil {
		return fmt.Errorf("read /proc/self/task: %w", err)
	}
	seen := map[string][]string{}
	for _, e := range entries {
		ns, err := networkNSOf("self/task/" + e.Name())
		if err != nil {
			return fmt.Errorf("read network namespace of tid %s: %w", e.Name(), err)
		}
		seen[ns] = append(seen[ns], e.Name())
	}
	if len(seen) != 1 {
		return fmt.Errorf("process straddles %d network namespaces (%v) -- "+
			"an in-process unshare(CLONE_NEWNET) cannot contain a Go program", len(seen), seen)
	}
	var own string
	for ns := range seen {
		own = ns
	}
	if parent := os.Getenv(envStage1NetNS); parent != "" && parent == own {
		return fmt.Errorf("still in stage 1's network namespace %s -- tenant connections could reach "+
			"the host control plane and peer Sessions", own)
	}
	return nil
}

// bringUpLoopback preserves ordinary same-Session workloads (test servers, local
// databases, stdio MCP bridges) without adding an external interface or route.
func bringUpLoopback() error {
	fd, err := unix.Socket(unix.AF_INET, unix.SOCK_DGRAM|unix.SOCK_CLOEXEC, 0)
	if err != nil {
		return fmt.Errorf("open loopback control socket: %w", err)
	}
	defer unix.Close(fd)
	ifr, err := unix.NewIfreq("lo")
	if err != nil {
		return fmt.Errorf("create loopback ifreq: %w", err)
	}
	if err := unix.IoctlIfreq(fd, unix.SIOCGIFFLAGS, ifr); err != nil {
		return fmt.Errorf("read loopback flags: %w", err)
	}
	ifr.SetUint16(ifr.Uint16() | unix.IFF_UP)
	if err := unix.IoctlIfreq(fd, unix.SIOCSIFFLAGS, ifr); err != nil {
		return fmt.Errorf("bring loopback up: %w", err)
	}
	return nil
}

// Directories bind-mounted read-only from the existing rootfs to give the session a
// usable toolchain.
//
// In production this list is empty: the guest's rootfs IS the base image, so the
// only work is remounting it read-only. The skeleton has to assemble a root out of
// the container it is running in, which is why this exists at all.
var baseDirsRO = []string{"/bin", "/sbin", "/usr", "/lib", "/lib64", "/etc"}

// remountReadOnlyRecursive makes a bind-mounted tree read-only, INCLUDING every mount
// nested inside it.
//
// `[R]` The obvious call -- `mount(MS_BIND|MS_REMOUNT|MS_RDONLY|MS_REC)` -- does not do
// this, and fails silently. The kernel dispatches `MS_REMOUNT` before `MS_BIND` in
// `path_mount`, landing in `do_reconfigure_mnt`, which reconfigures exactly ONE mount
// and ignores `MS_REC` entirely. The top of the tree is marked read-only, every
// replicated submount stays writable, and nothing returns an error.
//
// `[V]` Measured, and it was LIVE in this rig, not hypothetical: `/etc` is in
// `baseDirsRO`, and in the daemon container `/etc/resolv.conf`, `/etc/hosts` and
// `/etc/hostname` are docker bind mounts. After the old two-call sequence all three were
// writable inside the "read-only base image", and a write landed in
// `/var/lib/docker/containers/<id>/` on the docker host -- bytes outside the session
// root, mutated from inside it. The existing assertions missed it because they probe a
// file at the TOP of the mount, which really was read-only.
//
// `mount_setattr(2)` with `AT_RECURSIVE` is the operation that was actually wanted. It
// needs Linux 5.12+; ENOSYS is fatal here for the same reason `openat2`'s ENOSYS is
// fatal at boot (Gate B). Falling back to a per-mount walk of `/proc/self/mountinfo`
// would be the alternative, but a control that quietly does less than its name says is
// the exact failure mode this function exists to remove.
func remountReadOnlyRecursive(target string) error {
	attr := &unix.MountAttr{Attr_set: unix.MOUNT_ATTR_RDONLY | unix.MOUNT_ATTR_NOSUID | unix.MOUNT_ATTR_NODEV}
	err := unix.MountSetattr(unix.AT_FDCWD, target, unix.AT_RECURSIVE|unix.AT_SYMLINK_NOFOLLOW, attr)
	if errors.Is(err, unix.ENOSYS) {
		return fmt.Errorf("mount_setattr(AT_RECURSIVE) is unavailable on kernel %s: refusing to "+
			"continue, because the fallback (MS_REMOUNT|MS_REC) leaves nested mounts writable "+
			"while reporting success", kernelRelease())
	}
	return err
}

func hardenWritableMountRecursive(target string) error {
	attr := &unix.MountAttr{Attr_set: unix.MOUNT_ATTR_NOSUID | unix.MOUNT_ATTR_NODEV}
	return unix.MountSetattr(unix.AT_FDCWD, target, unix.AT_RECURSIVE|unix.AT_SYMLINK_NOFOLLOW, attr)
}

// buildSessionRoot assembles the session root in the CURRENT mount namespace and
// pivot_roots into it.
//
// It does NOT unshare. That is not an omission -- see the comment on
// reexecInSessionNamespaces: `unshare(CLONE_NEWNS)` from Go affects only the calling OS
// thread, so a Go process that unshares in-process forks some children into the new
// namespace and some into the old one, nondeterministically. The namespace must
// already exist when this runs.
//
// Must be called AFTER the listening socket is created -- an fd survives pivot_root,
// a path does not.
//
// After it returns, "/" is the session root, the workspace is at /workspace, and the
// skill layer -- if one was configured -- is read-only at /skills.
func buildSessionRoot(sessionDir, skillsDir, scratchDir string, owner *tenantCredential) error {
	if err := assertSoleMountNamespace(); err != nil {
		return err
	}
	if err := assertSoleNetworkNamespace(); err != nil {
		return err
	}
	if err := bringUpLoopback(); err != nil {
		return err
	}
	// Private propagation, so nothing we mount escapes to the parent namespace and
	// nothing mounted there later appears here. Go's Unshareflags already does this
	// for the child it creates; repeating it is idempotent and makes the requirement
	// local to the code that depends on it.
	if err := unix.Mount("", "/", "", unix.MS_REC|unix.MS_PRIVATE, ""); err != nil {
		return fmt.Errorf("make / private: %w", err)
	}

	// pivot_root requires the new root to be a mount point, so start from a tmpfs.
	const newRoot = "/run/sandbox-root"
	if err := os.MkdirAll(newRoot, 0o755); err != nil {
		return fmt.Errorf("mkdir %s: %w", newRoot, err)
	}
	if err := unix.Mount("tmpfs", newRoot, "tmpfs", 0, "mode=0755"); err != nil {
		return fmt.Errorf("mount tmpfs on %s: %w", newRoot, err)
	}

	for _, d := range baseDirsRO {
		fi, err := os.Lstat(d)
		if err != nil {
			continue // absent in this image
		}
		target := filepath.Join(newRoot, d)
		if fi.Mode()&os.ModeSymlink != 0 {
			// Merged-/usr layouts ship /bin as a symlink to usr/bin. Skipping it
			// would produce a root with no /bin/sh, and the failure would surface
			// as an unrelated "exec: no such file" from Exec rather than here.
			link, lerr := os.Readlink(d)
			if lerr != nil {
				return fmt.Errorf("readlink %s: %w", d, lerr)
			}
			if serr := os.Symlink(link, target); serr != nil && !os.IsExist(serr) {
				return fmt.Errorf("symlink %s -> %s: %w", target, link, serr)
			}
			continue
		}
		if !fi.IsDir() {
			continue
		}
		if err := os.MkdirAll(target, 0o755); err != nil {
			return fmt.Errorf("mkdir %s: %w", target, err)
		}
		if err := unix.Mount(d, target, "", unix.MS_BIND|unix.MS_REC, ""); err != nil {
			return fmt.Errorf("bind %s: %w", d, err)
		}
		if err := remountReadOnlyRecursive(target); err != nil {
			return fmt.Errorf("remount %s ro: %w", d, err)
		}
	}

	// The session workspace: the only captured writable mount (lifecycle.md §2).
	wsTarget := filepath.Join(newRoot, "workspace")
	if err := os.MkdirAll(sessionDir, 0o755); err != nil {
		return fmt.Errorf("mkdir session dir: %w", err)
	}
	if err := os.MkdirAll(wsTarget, 0o755); err != nil {
		return fmt.Errorf("mkdir %s: %w", wsTarget, err)
	}
	if err := unix.Mount(sessionDir, wsTarget, "", unix.MS_BIND, ""); err != nil {
		return fmt.Errorf("bind session dir: %w", err)
	}
	if err := hardenWritableMountRecursive(wsTarget); err != nil {
		return fmt.Errorf("mark workspace nosuid,nodev recursively: %w", err)
	}
	// The workspace root itself must belong to the tenant, or the very first
	// `mkdir build/` from tenant code fails on a directory the platform created.
	//
	// [U] Top level only. A HYDRATED workspace arrives from the CAS with whatever
	// ownership the restore path sets, and pi's FileInfo carries neither mode nor
	// uid (durable-store.md §1, upstream PR #6) -- so restoring ownership is the
	// restore path's problem, not something a chown here can paper over.
	if owner != nil {
		if err := os.Chown(wsTarget, int(owner.uid), int(owner.gid)); err != nil {
			return fmt.Errorf("chown workspace to tenant: %w", err)
		}
	}

	// The skill layer: read-only, MOUNTED rather than captured (decision 5.4/O6).
	//
	// Why the bytes have to be here at all, rather than the runtime reading the files
	// and pasting them into the prompt: a skill may ship `scripts/`, and those are
	// reached by `Shell.exec`, which never touches the RPC path (non-negotiable #2).
	// For the guest kernel to run one, it has to find a real file at a real path in
	// THIS namespace. A synthesized prompt cannot be executed.
	//
	// Why read-only: the control plane owns skill content (non-negotiable #1). A
	// tenant that could rewrite a skill script would be editing both its own
	// instructions and an executable the platform vouches for.
	//
	// Why this is not a `baseDirsRO` entry: that loop treats a missing directory as
	// "absent in this image" and continues (see the Lstat above). A typo'd -v
	// destination would then produce a session with no /skills, no error, and a model
	// told to read files that are not there. Here it is fatal, because main.go treats
	// every buildSessionRoot error as a refusal to serve.
	if skillsDir != "" {
		if fi, err := os.Stat(skillsDir); err != nil {
			return fmt.Errorf("stat skills dir %s: %w (it must exist before the pivot -- "+
				"after pivot_root the old root is detached and this path stops existing)", skillsDir, err)
		} else if !fi.IsDir() {
			return fmt.Errorf("skills dir %s is not a directory", skillsDir)
		}
		skTarget := filepath.Join(newRoot, "skills")
		if err := os.MkdirAll(skTarget, 0o755); err != nil {
			return fmt.Errorf("mkdir %s: %w", skTarget, err)
		}
		if err := unix.Mount(skillsDir, skTarget, "", unix.MS_BIND|unix.MS_REC, ""); err != nil {
			return fmt.Errorf("bind skills dir %s: %w", skillsDir, err)
		}
		if err := remountReadOnlyRecursive(skTarget); err != nil {
			return fmt.Errorf("remount skills ro: %w", err)
		}
	}

	// The never-captured writable path (lifecycle.md §2, decision #12). tmpfs, so it
	// dies with the VM. This is what makes "a sandbox never persists credentials"
	// enforceable against tenant code rather than a request to it: a token written
	// here structurally cannot reach the durable store.
	scratch := filepath.Join(newRoot, scratchDir)
	if err := os.MkdirAll(scratch, 0o1777); err != nil {
		return fmt.Errorf("mkdir scratch: %w", err)
	}
	if err := unix.Mount("tmpfs", scratch, "tmpfs", unix.MS_NOSUID|unix.MS_NODEV, "mode=1777"); err != nil {
		return fmt.Errorf("mount scratch tmpfs: %w", err)
	}

	for _, d := range []string{"proc", "tmp", "dev"} {
		if err := os.MkdirAll(filepath.Join(newRoot, d), 0o755); err != nil {
			return fmt.Errorf("mkdir /%s: %w", d, err)
		}
	}

	// pivot_root(new, put_old) with put_old inside new.
	oldRoot := filepath.Join(newRoot, ".oldroot")
	if err := os.MkdirAll(oldRoot, 0o700); err != nil {
		return fmt.Errorf("mkdir .oldroot: %w", err)
	}
	if err := unix.PivotRoot(newRoot, oldRoot); err != nil {
		return fmt.Errorf("pivot_root: %w", err)
	}
	if err := unix.Chdir("/"); err != nil {
		return fmt.Errorf("chdir /: %w", err)
	}

	// Detach the old root. THIS is the step that makes the host unreachable -- until
	// it runs, /.oldroot is a live window onto the entire host filesystem, and every
	// containment claim above is false.
	if err := unix.Unmount("/.oldroot", unix.MNT_DETACH); err != nil {
		return fmt.Errorf("detach old root: %w", err)
	}
	if err := os.Remove("/.oldroot"); err != nil {
		log.Printf("warning: could not rmdir /.oldroot: %v", err)
	}

	// /proc after the pivot, so it reflects this namespace. Mounted last because a
	// /proc from the old namespace would hand tenant code /proc/1/root as a way back
	// out -- the magic-link escape RESOLVE_NO_MAGICLINKS blocks on the RPC path but
	// which Shell.exec would reach directly.
	//
	// hidepid=2 (decision #24, reopening what #23 rejected): a process sees only the
	// /proc/<pid> directories of processes it OWNS, and other uids' entries are
	// INVISIBLE rather than merely unreadable. That converts "the daemon's environ is
	// mode 0400 root-owned" into "that path is not in this namespace", which is the form
	// non-negotiable #2 asks for, and it takes /proc/1/root off the table for
	// Shell.exec by absence rather than by permission.
	//
	// It was originally rejected BUNDLED with subset=pid, and the cost recorded for the
	// bundle belongs to subset=pid alone: that option removes /proc/cpuinfo,
	// /proc/meminfo and /proc/stat, which Node, the JVM, make -j and Python's
	// multiprocessing all read to size themselves. hidepid touches none of those. Written
	// as the numeric form because busybox-era mount helpers and older kernels predate the
	// "invisible" alias; the kernel accepts both.
	if err := unix.Mount("proc", "/proc", "proc", unix.MS_NOSUID|unix.MS_NODEV|unix.MS_NOEXEC, "hidepid=2"); err != nil {
		return fmt.Errorf("mount /proc: %w", err)
	}
	if err := unix.Mount("tmpfs", "/tmp", "tmpfs", unix.MS_NOSUID|unix.MS_NODEV, "mode=1777"); err != nil {
		return fmt.Errorf("mount /tmp: %w", err)
	}

	// A minimal /dev. Deliberately not a full devtmpfs: tenant code has no business
	// addressing block devices, and notably no business addressing the vsock device
	// node (residual risk #6 in sandbox-engine.md §8).
	for _, dev := range []struct {
		name string
		mode uint32
		dev  int
	}{
		{"null", 0o666, int(unix.Mkdev(1, 3))},
		{"zero", 0o666, int(unix.Mkdev(1, 5))},
		{"random", 0o666, int(unix.Mkdev(1, 8))},
		{"urandom", 0o666, int(unix.Mkdev(1, 9))},
	} {
		p := filepath.Join("/dev", dev.name)
		// Fatal, not a warning. `[R]` A warning here left the daemon serving a session
		// with no /dev/null, whose symptom is identical to the chmod failure two lines
		// below -- which aborts the boot. Opposite handling of the same user-visible
		// break, and the absent-node case is the worse one because nothing downstream
		// reports it.
		if err := unix.Mknod(p, unix.S_IFCHR|dev.mode, dev.dev); err != nil && !os.IsExist(err) {
			return fmt.Errorf("mknod %s: %w", p, err)
		}
		// `[V]` mknod's mode is masked by the umask, so 0666 lands as 0644 under the
		// default 022 -- and /dev/null becomes unwritable for the unprivileged tenant.
		// Measured: `2>/dev/null` failed with "can't create /dev/null: Permission
		// denied", which breaks a construct that appears in almost every shell command
		// an agent writes. Chmod is umask-proof; fiddling with the process umask is not
		// (it is per-process state a later mount or file creation would inherit).
		if err := unix.Chmod(p, dev.mode); err != nil {
			return fmt.Errorf("chmod %s: %w", p, err)
		}
	}

	return nil
}

// NOT DONE HERE, DELIBERATELY: scrubbing the stage-handoff variables out of the
// daemon's own environment.
//
// `[V]` It cannot work. `/proc/<pid>/environ` is a snapshot of the region the kernel
// populated at execve; os.Unsetenv mutates the process's own copy and leaves that
// region untouched. Measured in TestUnsetenvDoesNotScrubProcEnviron. An Unsetenv here
// would have been a control that reports as done and does nothing -- the same shape as
// the unshare bug in decision #20, and the same root cause falsified.md already
// records for pi-ai reading /proc/self/environ directly.
//
// The rule that follows is therefore about exec time, not run time: NOTHING SENSITIVE
// MAY EVER BE PLACED IN THE DAEMON'S ENVIRONMENT, because it cannot be taken out
// again. Per-session material arrives in the -session-env-file (0600, read once and
// unlinked -- NOT an argument, since /proc/<pid>/cmdline is world-readable) and reaches
// tenant code through tenantEnv's allowlist, never by inheritance.

// tenantCredential is the uid/gid tenant-authored code runs as.
//
// Decision #17: tenant code runs UNPRIVILEGED in-guest -- no CAP_SYS_ADMIN, no module
// loading, no raw access to the vsock device node. The precedent is CVE-2026-46695
// (CVSS 10.0), which was root-caused not to the hypervisor but to guest code holding
// CAP_SYS_ADMIN and simply remounting a read-only mount rw. Every read-only bind
// above is worthless against a tenant who can become root in the guest.
type tenantCredential struct {
	uid, gid uint32
}

func resolveTenantCredential(uid, gid int) *tenantCredential {
	const invalidID = uint64(^uint32(0))
	if uid <= 0 || gid <= 0 || uint64(uid) >= invalidID || uint64(gid) >= invalidID {
		return nil // explicitly disabled; the daemon logs this loudly
	}
	return &tenantCredential{uid: uint32(uid), gid: uint32(gid)}
}
