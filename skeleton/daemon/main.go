//go:build linux

// Command daemon is the in-guest agent environment server: PID 1 in the microVM,
// serving pi's ExecutionEnv over gRPC.
//
// It holds kernel privilege and no credentials. The TypeScript side holds model
// credentials and no kernel privilege. They share no code, only agentenv.proto --
// see docs/specs/rpc-executionenv.md §0.5.
package main

import (
	"flag"
	"fmt"
	"log"
	"net"
	"os"
	"os/signal"
	"strings"
	"syscall"

	pb "github.com/simon/agent-platform/skeleton/daemon/gen/agentenvv1"
	"google.golang.org/grpc"
)

func main() {
	var (
		rootDir        = flag.String("root", "/workspace", "host directory serving as the resolution root")
		addr           = flag.String("addr", "/workspace", "addressed prefix the client sees for -root")
		listen         = flag.String("listen", "tcp://127.0.0.1:9090", "tcp://host:port or unix:///path/to.sock")
		maxRead        = flag.Int64("max-read", 64<<20, "maximum bytes returned by a single read")
		insecure       = flag.Bool("allow-missing-openat2", false, "DANGEROUS: boot even if the Gate B probe fails")
		doIsolate      = flag.Bool("isolate", false, "build a per-session mount namespace and pivot_root into it (needs CAP_SYS_ADMIN)")
		sessionDir     = flag.String("session-dir", "", "host directory to bind at /workspace when -isolate is set")
		configDir      = flag.String("config-dir", "", "host directory to bind READ-ONLY at /agent/config when -isolate is set: the Agent's rendered tool settings (CLI config files). Empty means no /agent/config.")
		dataDir        = flag.String("data-dir", "", "host directory to bind READ-ONLY at /agent/data when -isolate is set: the Agent's reference files. Empty means no /agent/data.")
		trustCA        = flag.String("trust-ca", "", "PEM file of an extra CA the tenant must trust (the platform egress proxy's), combined with the system roots at /agent/trust/ca-bundle.pem when -isolate is set. Empty means no bundle.")
		skillsDir      = flag.String("skills-dir", "", "host directory to bind READ-ONLY at /skills when -isolate is set. Stands in for the control plane's rendered skill layer (decision 5.4/O6); empty means the session gets no /skills at all.")
		scratch        = flag.String("scratch", "/run/agent-scratch", "writable, never-captured tmpfs path")
		tenantUID      = flag.Int("tenant-uid", 65534, "uid for tenant-authored code; 0 disables the drop (DANGEROUS)")
		tenantGID      = flag.Int("tenant-gid", 65534, "gid for tenant-authored code")
		sessionEnvFile = flag.String("session-env-file", "", "file of KEY=VALUE lines for tenant code, read once then unlinked; stands in for the control plane's rendered projection. NOT a flag value -- /proc/<pid>/cmdline is world-readable and the tenant can read it.")
		authTokenFile  = flag.String("auth-token-file", "", "0600 file holding the per-session RPC token, read once then unlinked. Required under -isolate: the endpoint is reachable from tenant code (O10), so an unauthenticated one hands the root file API to uid 65534.")
	)
	flag.Parse()

	// Gate B, checked before anything else can run.
	//
	// rpc-executionenv.md §4.2(2): refuse to boot on ENOSYS. This is not
	// defensive boilerplate -- filepath-securejoin and Go's stdlib treat ENOSYS as
	// the signal to SILENTLY fall back to component-walk resolution, the exact
	// race openat2 exists to eliminate. A daemon that shrugged here would hold a
	// containment guarantee it does not have. The flag exists only so the failure
	// mode itself can be tested.
	openat2OK := true
	if err := probeOpenat2(); err != nil {
		openat2OK = false
		msg := fmt.Sprintf("Gate B probe FAILED: %v (kernel %s)", err, kernelRelease())
		if !*insecure {
			log.Fatalf("%s\nrefusing to boot: path containment would silently degrade to userspace walking", msg)
		}
		log.Printf("WARNING %s -- continuing because -allow-missing-openat2 was set", msg)
	}

	// Resolved before the namespace is built: the namespace builder hands the
	// workspace to the tenant while it still holds privilege.
	cred := resolveTenantCredential(*tenantUID, *tenantGID)
	if cred == nil {
		log.Printf("WARNING: tenant code will run as uid 0 in-guest; decision #17 forbids this in production")
	}

	stage2 := os.Getenv(envStage2) != ""

	// Order is load-bearing: LISTEN BEFORE THE PIVOT.
	//
	// An fd survives pivot_root; a path does not. A Unix socket bound after the pivot
	// lives inside the session root, where the host cannot reach it. So stage 1 binds
	// and stage 2 inherits the fd.
	var (
		lis     net.Listener
		cleanup = func() {}
		err     error
	)
	if stage2 {
		lis, err = inheritedListener()
	} else {
		lis, cleanup, err = listenOn(*listen)
	}
	if err != nil {
		log.Fatalf("listen %s: %v", *listen, err)
	}
	defer cleanup()

	// Stage 1: hand off into a fresh mount namespace and supervise it. Nothing below
	// this point runs in stage 1 when -isolate is set.
	if *doIsolate && !stage2 {
		if *sessionDir == "" {
			log.Fatalf("-isolate requires -session-dir")
		}
		code, rerr := reexecInNewMountNS(lis)
		// os.Exit skips deferred calls, and cleanup() is what unlinks a Unix socket
		// path. Leaving it behind is the cross-session misrouting hazard listenOn
		// exists to avoid, so it runs explicitly here.
		cleanup()
		if rerr != nil {
			log.Fatalf("re-exec into a new mount namespace: %v", rerr)
		}
		os.Exit(code)
	}

	// Read before the pivot: the file lives in the old root, which stops existing.
	sessionEnv, err := readSessionEnv(*sessionEnvFile)
	if err != nil {
		log.Fatalf("read %s: %v", *sessionEnvFile, err)
	}
	trustBundle, err := readTrustBundle(*trustCA)
	if err != nil {
		log.Fatalf("read %s: %v", *trustCA, err)
	}
	authToken, err := readAuthToken(*authTokenFile)
	if err != nil {
		log.Fatalf("read %s: %v", *authTokenFile, err)
	}
	// Refuse the production shape without authentication rather than warning about it.
	// `[V]` The endpoint is reachable from tenant code over both transports (measured:
	// tcp in the rig, and a guest-local vsock connect in TestVsockLoopbackReachability),
	// and it resolves paths as root -- so an isolated daemon serving it unauthenticated
	// hands uid 65534 the root file API. A warning here would be a control that reports
	// as done and does nothing, which this project has already shipped once (#20).
	if *doIsolate && len(authToken) == 0 {
		log.Fatalf("-isolate requires -auth-token-file: the RPC endpoint is reachable from tenant code " +
			"inside the guest (O10), and unauthenticated it is a root file API for uid 65534")
	}

	tempDir := ""
	if *doIsolate {
		if err := buildSessionRoot(*sessionDir, *skillsDir, *configDir, *dataDir, *scratch, trustBundle, cred); err != nil {
			// Never degrade to running without the namespace. It is THE boundary
			// (non-negotiable #2); a daemon that fell back would serve tenant code
			// with full host visibility while every log line claimed isolation.
			log.Fatalf("build session root: %v (refusing to serve without a mount namespace)", err)
		}
		// Decision #18: with a namespace, the resolution root IS the namespace root,
		// which is what makes absolute symlinks written by build tools resolve.
		*rootDir, *addr = "/", "/"
		// Temp files go to the tmpfs, not to the root of the session. Under
		// -isolate the root is "/", and a createTempDir landing there would put
		// tenant scratch next to /etc and /usr.
		tempDir = "/tmp"
		skills := "none"
		if *skillsDir != "" {
			skills = "/skills (ro)"
		}
		log.Printf("isolated: / is the session root, workspace at /workspace, scratch at %s, skills=%s", *scratch, skills)
	}

	if err := os.MkdirAll(*rootDir, 0o755); err != nil {
		log.Fatalf("create root %s: %v", *rootDir, err)
	}
	r, err := openRoot(*rootDir, *addr)
	if err != nil {
		log.Fatalf("open root: %v", err)
	}

	r.setOwner(cred)

	// Hand the resolution root itself to the tenant when there is no namespace to do
	// it. `[R]` buildSessionRoot chowns /workspace, but only under -isolate -- so in
	// the flat configuration the root stayed root-owned 0755 while Exec still dropped
	// to the tenant uid, and `exec("touch /workspace/x")` failed with EACCES while
	// `writeFile("/workspace/x")` succeeded. Exactly the two-identity disagreement the
	// handover exists to prevent. The conformance suite missed it because every
	// exec-based write targets a subdirectory the daemon created, and therefore chowned,
	// first.
	if !*doIsolate && cred != nil {
		if err := os.Chown(*rootDir, int(cred.uid), int(cred.gid)); err != nil {
			log.Fatalf("chown root %s to the tenant: %v", *rootDir, err)
		}
	}

	gate := &authGate{token: authToken}
	srv := grpc.NewServer(
		grpc.MaxRecvMsgSize(128<<20),
		grpc.MaxSendMsgSize(128<<20),
		grpc.UnaryInterceptor(gate.unary()),
		grpc.StreamInterceptor(gate.stream()),
	)
	pb.RegisterAgentEnvServer(srv, &server{
		root:        r,
		openat2OK:   openat2OK,
		execEnv:     tenantEnv(sessionEnv),
		maxReadSize: *maxRead,
		tempDir:     tempDir,
		tenant:      cred,
		isolated:    *doIsolate,
	})

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-stop
		log.Println("shutting down")
		srv.GracefulStop()
	}()

	log.Printf("agentenv daemon: root=%s addressed=%s listen=%s kernel=%s openat2=%v authenticated=%v",
		*rootDir, *addr, *listen, kernelRelease(), openat2OK, len(authToken) > 0)
	if err := srv.Serve(lis); err != nil {
		log.Fatalf("serve: %v", err)
	}
}

// systemRoots is where Alpine's ca-certificates package puts the system trust store.
const systemRoots = "/etc/ssl/certs/ca-certificates.crt"

// readTrustBundle returns the system roots followed by the extra CA, or nil without one.
// Tools that take a bundle path (SSL_CERT_FILE, REQUESTS_CA_BUNDLE, CURL_CA_BUNDLE)
// REPLACE the default store with it, so the extra CA alone would break every other host.
func readTrustBundle(extra string) ([]byte, error) {
	if extra == "" {
		return nil, nil
	}
	ca, err := os.ReadFile(extra)
	if err != nil {
		return nil, err
	}
	if !strings.Contains(string(ca), "-----BEGIN CERTIFICATE-----") {
		return nil, fmt.Errorf("%s holds no PEM certificate", extra)
	}
	roots, err := os.ReadFile(systemRoots)
	if err != nil {
		return nil, fmt.Errorf("system roots: %w", err)
	}
	return append(append(roots, '\n'), ca...), nil
}

// listenOn accepts both transports deliberately.
//
// Production is a Unix socket, because Firecracker and Cloud Hypervisor both
// bridge host AF_UNIX to guest AF_VSOCK -- there is no literal host AF_VSOCK to
// dial (sandbox-engine.md §4.1). TCP exists so the MVP can run the daemon in a
// Linux container and dial it from the macOS host. Both sit behind the same
// client-side Dialer, which is the seam the CONNECT/OK handshake slots into later.
func listenOn(spec string) (net.Listener, func(), error) {
	switch {
	case strings.HasPrefix(spec, "unix://"):
		p := strings.TrimPrefix(spec, "unix://")
		// A stale socket path that gets reused is a cross-session misrouting
		// hazard (sandbox-engine.md §4.1), so unlink before bind rather than
		// after crash.
		_ = os.Remove(p)
		l, err := net.Listen("unix", p)
		return l, func() { _ = os.Remove(p) }, err
	case strings.HasPrefix(spec, "tcp://"):
		l, err := net.Listen("tcp", strings.TrimPrefix(spec, "tcp://"))
		return l, func() {}, err
	case strings.HasPrefix(spec, "vsock://"):
		// vsock://<port>: the guest side of Firecracker's AF_UNIX <-> AF_VSOCK bridge.
		l, err := listenVsock(strings.TrimPrefix(spec, "vsock://"))
		return l, func() {}, err
	default:
		return nil, func() {}, fmt.Errorf("unsupported listen spec %q (want tcp://, unix:// or vsock://)", spec)
	}
}
