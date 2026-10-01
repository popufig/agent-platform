//go:build linux

package main

// An AF_VSOCK listener for the in-guest daemon.
//
// Firecracker bridges a host AF_UNIX socket to guest AF_VSOCK: the host connects to the
// VM's vsock UDS, writes `CONNECT <port>\n`, reads `OK <n>\n`, and from then on the
// stream is a connection to whatever the guest accepted on that port
// (sandbox-engine.md §4.1). The daemon therefore listens on VMADDR_CID_ANY:<port>.
//
// The standard library cannot wrap a vsock fd (`net.FileListener` rejects the address
// family), so this is a minimal Listener. Both the listening and the accepted fds are
// non-blocking and registered with Go's poller through os.NewFile, which is what makes
// Close wake a blocked Accept and makes deadlines work for gRPC.
//
// This is a TRANSPORT, not a boundary: O10 measured that a guest-local process can reach
// a CID_ANY listener, which is why the RPC token stays mandatory under -isolate.

import (
	"errors"
	"fmt"
	"net"
	"os"
	"strconv"

	"golang.org/x/sys/unix"
)

type vsockAddr struct{ cid, port uint32 }

func (a vsockAddr) Network() string { return "vsock" }
func (a vsockAddr) String() string  { return fmt.Sprintf("vsock:%d:%d", a.cid, a.port) }

type vsockConn struct {
	*os.File
	local, remote vsockAddr
}

func (c *vsockConn) LocalAddr() net.Addr  { return c.local }
func (c *vsockConn) RemoteAddr() net.Addr { return c.remote }

type vsockListener struct {
	f    *os.File
	addr vsockAddr
}

func listenVsock(portSpec string) (net.Listener, error) {
	port, err := strconv.ParseUint(portSpec, 10, 32)
	if err != nil {
		return nil, fmt.Errorf("vsock port %q: %w", portSpec, err)
	}
	fd, err := unix.Socket(unix.AF_VSOCK, unix.SOCK_STREAM|unix.SOCK_CLOEXEC|unix.SOCK_NONBLOCK, 0)
	if err != nil {
		return nil, fmt.Errorf("socket(AF_VSOCK): %w", err)
	}
	if err := unix.Bind(fd, &unix.SockaddrVM{CID: unix.VMADDR_CID_ANY, Port: uint32(port)}); err != nil {
		_ = unix.Close(fd)
		return nil, fmt.Errorf("bind vsock port %d: %w", port, err)
	}
	if err := unix.Listen(fd, 128); err != nil {
		_ = unix.Close(fd)
		return nil, fmt.Errorf("listen vsock: %w", err)
	}
	return &vsockListener{
		f:    os.NewFile(uintptr(fd), "vsock-listener"),
		addr: vsockAddr{cid: unix.VMADDR_CID_ANY, port: uint32(port)},
	}, nil
}

func (l *vsockListener) Accept() (net.Conn, error) {
	rc, err := l.f.SyscallConn()
	if err != nil {
		return nil, err
	}
	var (
		nfd    int
		sa     unix.Sockaddr
		accErr error
	)
	if err := rc.Read(func(fd uintptr) bool {
		nfd, sa, accErr = unix.Accept4(int(fd), unix.SOCK_CLOEXEC|unix.SOCK_NONBLOCK)
		return !errors.Is(accErr, unix.EAGAIN)
	}); err != nil {
		return nil, err // the listener was closed
	}
	if accErr != nil {
		return nil, accErr
	}
	remote := vsockAddr{}
	if vm, ok := sa.(*unix.SockaddrVM); ok {
		remote = vsockAddr{cid: vm.CID, port: vm.Port}
	}
	return &vsockConn{File: os.NewFile(uintptr(nfd), "vsock-conn"), local: l.addr, remote: remote}, nil
}

func (l *vsockListener) Close() error   { return l.f.Close() }
func (l *vsockListener) Addr() net.Addr { return l.addr }

// File returns a dup of the listening fd so stage 1 can hand it to the re-exec'd stage 2
// (`listenerFile` in namespace_linux.go). The fd survives pivot_root; nothing else does.
func (l *vsockListener) File() (*os.File, error) {
	rc, err := l.f.SyscallConn()
	if err != nil {
		return nil, err
	}
	var (
		nfd    int
		dupErr error
	)
	if err := rc.Control(func(fd uintptr) {
		nfd, dupErr = unix.FcntlInt(fd, unix.F_DUPFD_CLOEXEC, 0)
	}); err != nil {
		return nil, err
	}
	if dupErr != nil {
		return nil, dupErr
	}
	return os.NewFile(uintptr(nfd), "vsock-listener"), nil
}

// vsockListenerFromFile adopts an inherited fd if, and only if, it is a listening
// AF_VSOCK socket. ok=false means "not vsock", so the caller can try the other families.
func vsockListenerFromFile(f *os.File) (lis net.Listener, ok bool, err error) {
	rc, err := f.SyscallConn()
	if err != nil {
		return nil, false, err
	}
	var (
		nfd   int
		sa    unix.Sockaddr
		inner error
	)
	if err := rc.Control(func(fd uintptr) {
		sa, inner = unix.Getsockname(int(fd))
		if inner != nil {
			return
		}
		if _, isVM := sa.(*unix.SockaddrVM); !isVM {
			return
		}
		if nfd, inner = unix.FcntlInt(fd, unix.F_DUPFD_CLOEXEC, 0); inner != nil {
			return
		}
		inner = unix.SetNonblock(nfd, true)
	}); err != nil {
		return nil, false, err
	}
	vm, isVM := sa.(*unix.SockaddrVM)
	if inner != nil {
		return nil, isVM, inner
	}
	if !isVM {
		return nil, false, nil
	}
	return &vsockListener{
		f:    os.NewFile(uintptr(nfd), "vsock-listener"),
		addr: vsockAddr{cid: vm.CID, port: vm.Port},
	}, true, nil
}
