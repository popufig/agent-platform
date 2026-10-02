//go:build linux

// Command egressfwd is the guest half of a Session's brokered egress.
//
// The microVM has no network device. Tenant tools reach the outside only through an HTTP
// proxy at 127.0.0.1:3128 (projected as HTTPS_PROXY), and this program carries each such
// TCP connection, byte for byte, over AF_VSOCK to the host (CID 2), where the platform's
// per-Session proxy decides what may be reached (core-principles §4: egress is brokered
// by trusted platform components). Nothing here decides anything: a tenant that bypasses
// this forwarder and dials vsock itself meets the same host-side policy.
//
// It binds, then drops to the unprivileged tenant identity before accepting anything.
package main

import (
	"flag"
	"io"
	"log"
	"net"
	"os"
	"syscall"

	"golang.org/x/sys/unix"
)

func main() {
	listen := flag.String("listen", "127.0.0.1:3128", "guest TCP address for the proxy")
	port := flag.Uint("vsock-port", 3128, "host vsock port of the platform's egress proxy")
	uid := flag.Int("uid", 65534, "drop to this uid after binding")
	gid := flag.Int("gid", 65534, "drop to this gid after binding")
	flag.Parse()

	l, err := net.Listen("tcp", *listen)
	if err != nil {
		log.Fatalf("egressfwd: listen %s: %v", *listen, err)
	}
	if err := syscall.Setgroups(nil); err != nil {
		log.Fatalf("egressfwd: setgroups: %v", err)
	}
	if err := syscall.Setgid(*gid); err != nil {
		log.Fatalf("egressfwd: setgid: %v", err)
	}
	if err := syscall.Setuid(*uid); err != nil {
		log.Fatalf("egressfwd: setuid: %v", err)
	}
	log.Printf("egressfwd: %s -> vsock host:%d as uid %d", *listen, *port, *uid)

	for {
		c, err := l.Accept()
		if err != nil {
			log.Printf("egressfwd: accept: %v", err)
			continue
		}
		go forward(c, uint32(*port))
	}
}

func forward(c net.Conn, port uint32) {
	defer c.Close()
	fd, err := unix.Socket(unix.AF_VSOCK, unix.SOCK_STREAM|unix.SOCK_CLOEXEC, 0)
	if err != nil {
		return
	}
	if err := unix.Connect(fd, &unix.SockaddrVM{CID: unix.VMADDR_CID_HOST, Port: port}); err != nil {
		_ = unix.Close(fd)
		return
	}
	v := os.NewFile(uintptr(fd), "vsock")
	defer v.Close()
	done := make(chan struct{}, 2)
	go func() { _, _ = io.Copy(v, c); _ = unix.Shutdown(fd, unix.SHUT_WR); done <- struct{}{} }()
	go func() {
		_, _ = io.Copy(c, v)
		if tc, ok := c.(*net.TCPConn); ok {
			_ = tc.CloseWrite()
		}
		done <- struct{}{}
	}()
	<-done
	<-done
}
