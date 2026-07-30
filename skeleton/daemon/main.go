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
		rootDir  = flag.String("root", "/workspace", "host directory serving as the resolution root")
		addr     = flag.String("addr", "/workspace", "addressed prefix the client sees for -root")
		listen   = flag.String("listen", "tcp://127.0.0.1:9090", "tcp://host:port or unix:///path/to.sock")
		maxRead  = flag.Int64("max-read", 64<<20, "maximum bytes returned by a single read")
		insecure = flag.Bool("allow-missing-openat2", false, "DANGEROUS: boot even if the Gate B probe fails")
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

	if err := os.MkdirAll(*rootDir, 0o755); err != nil {
		log.Fatalf("create root %s: %v", *rootDir, err)
	}
	r, err := openRoot(*rootDir, *addr)
	if err != nil {
		log.Fatalf("open root: %v", err)
	}

	lis, cleanup, err := listenOn(*listen)
	if err != nil {
		log.Fatalf("listen %s: %v", *listen, err)
	}
	defer cleanup()

	srv := grpc.NewServer(
		grpc.MaxRecvMsgSize(128<<20),
		grpc.MaxSendMsgSize(128<<20),
	)
	pb.RegisterAgentEnvServer(srv, &server{
		root:        r,
		openat2OK:   openat2OK,
		execEnv:     os.Environ(),
		maxReadSize: *maxRead,
	})

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-stop
		log.Println("shutting down")
		srv.GracefulStop()
	}()

	log.Printf("agentenv daemon: root=%s addressed=%s listen=%s kernel=%s openat2=%v",
		*rootDir, *addr, *listen, kernelRelease(), openat2OK)
	if err := srv.Serve(lis); err != nil {
		log.Fatalf("serve: %v", err)
	}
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
	default:
		return nil, func() {}, fmt.Errorf("unsupported listen spec %q (want tcp:// or unix://)", spec)
	}
}
