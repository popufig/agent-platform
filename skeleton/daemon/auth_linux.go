//go:build linux

package main

import (
	"context"
	"crypto/subtle"
	"fmt"
	"log"
	"os"
	"strings"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"
)

// Authentication on the daemon's own RPC endpoint (decision #24, closing part of O10).
//
// # WHY THIS EXISTS AT ALL, GIVEN NON-NEGOTIABLE #2
//
// `[V]` Measured: tenant code can reach this endpoint. `nc -z 127.0.0.1 9090` from
// `Shell.exec` as uid 65534 connects in the rig, and a guest-local `AF_VSOCK` connect
// reaches a `VMADDR_CID_ANY` listener in the same kernel (`TestVsockLoopbackReachability`)
// -- so the production transport does not close it either. The endpoint resolves paths as
// ROOT, i.e. above the uid drop (#17) that the containment argument rests on.
//
// A token is authentication, and #2 says authentication is not a boundary. That is the
// correct reading and it is why this is recorded as DEPTH, not as the answer: the answer
// is O10 option (a), no in-guest listener at all. What makes a token worth having in the
// meantime is that its secrecy is not a policy claim -- it rests on the same kernel
// mechanism as everything else here:
//
//   - the token arrives in a file the daemon requires to be mode 0600 root-owned, and
//     it is unlinked before `pivot_root`, so the path does not exist in the session
//     namespace at all (the mechanism already proven for the session projection);
//   - it never enters the daemon's environment or command line -- `/proc/<pid>/cmdline`
//     is `-r--r--r--` (measured, see readSessionEnv), which is what killed the earlier
//     `-session-env` flag;
//   - it is never in `tenantEnv`, so no tenant process inherits it.
//
// So the thing tenant code would need is a root-only file that no longer exists. That is
// a kernel-enforced statement about bytes, and it is what makes the token more than a
// password.
//
// # WHAT IT DOES NOT DO
//
// It does not stop tenant code from CONNECTING, only from being served. A connection
// budget or a listener that is not there are different problems; this closes "any process
// in the guest can drive the root file API", not "the port answers".
const authMetadataKey = "x-agentenv-token"

// authGate is nil when no token was configured. Nil is a legal state ONLY in the flat
// rig configuration; main refuses to serve isolated without a token.
type authGate struct{ token []byte }

func (a *authGate) check(ctx context.Context) error {
	if a == nil || len(a.token) == 0 {
		return nil
	}
	md, ok := metadata.FromIncomingContext(ctx)
	if !ok {
		return status.Error(codes.Unauthenticated, "no metadata on the call")
	}
	for _, v := range md.Get(authMetadataKey) {
		// Constant-time: the comparison is against a secret, and a byte-at-a-time
		// early exit is measurable across enough calls from inside the guest.
		if subtle.ConstantTimeCompare([]byte(v), a.token) == 1 {
			return nil
		}
	}
	// Deliberately uninformative. A caller that holds the token never sees this, and a
	// caller that does not gets no signal about length or shape.
	return status.Error(codes.Unauthenticated, "session token missing or invalid")
}

// unary and stream interceptors. Both, and with no method exempted -- including Health.
// An endpoint that answers ANY unauthenticated call is still an unauthenticated endpoint,
// and Health reports the kernel version and whether isolation is on, which is
// reconnaissance rather than nothing.
func (a *authGate) unary() grpc.UnaryServerInterceptor {
	return func(ctx context.Context, req any, _ *grpc.UnaryServerInfo, h grpc.UnaryHandler) (any, error) {
		if err := a.check(ctx); err != nil {
			return nil, err
		}
		return h(ctx, req)
	}
}

func (a *authGate) stream() grpc.StreamServerInterceptor {
	return func(srv any, ss grpc.ServerStream, _ *grpc.StreamServerInfo, h grpc.StreamHandler) error {
		if err := a.check(ss.Context()); err != nil {
			return err
		}
		return h(srv, ss)
	}
}

// readAuthToken loads the token and removes the file, refusing anything that would make
// the secrecy argument above false.
//
// The mode check is not ceremony. The whole argument for a token rests on "tenant code
// cannot read this file", and a file that is group- or world-readable fails that while
// looking identical in every log line.
func readAuthToken(path string) ([]byte, error) {
	if path == "" {
		return nil, nil
	}
	fi, err := os.Stat(path)
	if err != nil {
		return nil, err
	}
	if mode := fi.Mode().Perm(); mode&0o077 != 0 {
		return nil, fmt.Errorf("token file %s is mode %#o: it must not be readable by group or other, "+
			"or the token is not a secret", path, mode)
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	// Unlink even on a malformed token: leaving it behind is the worse outcome.
	defer func() {
		if rerr := os.Remove(path); rerr != nil {
			log.Printf("warning: could not remove %s after reading it: %v", path, rerr)
		}
	}()
	tok := strings.TrimRight(string(b), "\r\n")
	if len(tok) < 16 {
		return nil, fmt.Errorf("token in %s is %d bytes; refusing anything shorter than 16", path, len(tok))
	}
	return []byte(tok), nil
}
