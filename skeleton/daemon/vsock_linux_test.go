//go:build linux

// The measurement O10 is gated on: can a process inside the guest reach the guest's
// OWN AF_VSOCK listener?
//
// Why it decides a design question. In production the daemon listens on AF_VSOCK inside
// the microVM and the runtime reaches it through the VMM's host-side UDS bridge
// (sandbox-engine.md §4.1). Tenant code runs in that same guest. If a guest-local
// AF_VSOCK connect reaches a listener bound on VMADDR_CID_ANY, then the unauthenticated
// root RPC endpoint measured reachable over `tcp://` in the rig stays reachable in
// production, and "production uses a different transport" is not an answer.
//
// This is a measurement of the KERNEL, not of our code, so it does not fail the build.
// It prints a verdict, and the verdict is what O10 cites.
package main

import (
	"fmt"
	"os"
	"os/exec"
	"strconv"
	"syscall"
	"testing"

	"golang.org/x/sys/unix"
)

// VMADDR_CID_LOCAL, the loopback CID served by the vsock_loopback driver (Linux 5.6+).
// Declared here rather than taken from x/sys/unix so the test compiles against versions
// that predate the constant -- the number is ABI, not a library detail.
const vmaddrCIDLocal = 1

// The port is arbitrary; it only has to be free in whatever the test's CID space is.
const probePort = 60900

const envVsockChild = "AGENTENV_VSOCK_CHILD"

// vsockChildMain runs in a re-exec'd child, optionally as an unprivileged uid, and tries
// to connect. A child rather than a goroutine because the question is whether a
// SEPARATE, LESS PRIVILEGED process can reach the listener -- the same shape as tenant
// code reaching the daemon.
func vsockChildMain() {
	port, _ := strconv.Atoi(os.Getenv(envVsockChild))
	fd, err := unix.Socket(unix.AF_VSOCK, unix.SOCK_STREAM, 0)
	if err != nil {
		fmt.Printf("socket: %v\n", err)
		os.Exit(2)
	}
	defer unix.Close(fd)
	if err := unix.Connect(fd, &unix.SockaddrVM{CID: vmaddrCIDLocal, Port: uint32(port)}); err != nil {
		fmt.Printf("connect: %v\n", err)
		os.Exit(1)
	}
	fmt.Print("CONNECTED\n")
	os.Exit(0)
}

func TestVsockLoopbackReachability(t *testing.T) {
	// Step 1: is the address family even present? An absent family is a fact about the
	// rig, and it must be reported as "unmeasured", never as "unreachable".
	fd, err := unix.Socket(unix.AF_VSOCK, unix.SOCK_STREAM, 0)
	if err != nil {
		t.Logf("[unmeasured] AF_VSOCK is not available here: %v", err)
		t.Logf("[unmeasured] O10 stays open: this rig cannot answer whether a guest-local "+
			"vsock connect reaches the daemon's listener. Needs a Firecracker guest (or a host "+
			"with vsock_loopback loaded). Kernel %s.", kernelRelease())
		return
	}
	defer unix.Close(fd)

	// Step 2: bind exactly the way a daemon would -- CID_ANY, which is what a listener
	// that does not know its own CID must use.
	if err := unix.Bind(fd, &unix.SockaddrVM{CID: unix.VMADDR_CID_ANY, Port: probePort}); err != nil {
		t.Logf("[unmeasured] AF_VSOCK exists but bind(CID_ANY:%d) failed: %v", probePort, err)
		return
	}
	if err := unix.Listen(fd, 1); err != nil {
		t.Logf("[unmeasured] listen on the vsock socket failed: %v", err)
		return
	}
	t.Logf("[measured] a vsock listener bound on VMADDR_CID_ANY:%d in this kernel (%s)", probePort, kernelRelease())

	// Step 3: a separate process connects to the loopback CID. Run it both as root and,
	// if the credential resolves, as the unprivileged tenant -- because the question O10
	// asks is specifically about the tenant uid.
	run := func(name string, cred *tenantCredential) string {
		cmd := exec.Command("/proc/self/exe")
		cmd.Env = append(os.Environ(), envVsockChild+"="+strconv.Itoa(probePort))
		if cred != nil {
			cmd.SysProcAttr = &syscall.SysProcAttr{
				Credential: &syscall.Credential{Uid: cred.uid, Gid: cred.gid},
			}
		}
		out, err := cmd.CombinedOutput()
		verdict := "BLOCKED"
		if err == nil {
			verdict = "REACHABLE"
		}
		t.Logf("[measured] guest-local vsock connect as %s: %s (%s)", name, verdict, trimOut(out))
		return verdict
	}

	asRoot := run("root", nil)
	asTenant := asRoot
	if cred := resolveTenantCredential(65534, 65534); cred != nil {
		asTenant = run("tenant uid 65534", cred)
	} else {
		t.Log("[unmeasured] no tenant credential resolved; the tenant-uid arm did not run")
	}

	switch {
	case asTenant == "REACHABLE":
		t.Logf("VERDICT for O10: a guest-local process CAN reach a CID_ANY vsock listener. " +
			"Switching the transport to vsock does NOT close the endpoint -- options (a) " +
			"no in-guest listener, or (c) seccomp-deny AF_VSOCK for tenant children, are load-bearing.")
	case asRoot == "REACHABLE":
		t.Logf("VERDICT for O10: reachable as root, blocked for the tenant uid. Worth recording " +
			"WHICH mechanism blocked it before relying on it -- an EACCES from a permission " +
			"check is a different guarantee from an EHOSTUNREACH.")
	default:
		t.Logf("VERDICT for O10: a guest-local vsock connect does not reach a CID_ANY listener " +
			"in this kernel. That is evidence for the vsock transport being narrower than tcp, " +
			"but it is one kernel and one VMM -- it must be re-measured on the production engine.")
	}
}

func trimOut(b []byte) string {
	s := string(b)
	if len(s) > 120 {
		s = s[:120]
	}
	for len(s) > 0 && (s[len(s)-1] == '\n' || s[len(s)-1] == '\r') {
		s = s[:len(s)-1]
	}
	return s
}
