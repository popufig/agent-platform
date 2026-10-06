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
// Internal endpoints (decision #86) are plain TCP: a database client does not speak HTTP
// CONNECT. For each line "<listen> <host:port>" of -endpoints, this program also listens on
// <listen> (a guest loopback alias that /etc/hosts maps the endpoint's name to) and opens
// every accepted connection with "CONNECT <host:port>" to the same host-side proxy, which
// decides exactly as it does for HTTPS. The line is a request, never a permission.
//
// It binds, then drops to the unprivileged tenant identity before accepting anything.
package main

import (
	"bytes"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"os"
	"strings"
	"syscall"

	"golang.org/x/sys/unix"
)

type endpoint struct {
	l      net.Listener
	target string
}

// readEndpoints parses "<listen> <target>" lines and binds each listener (before the
// privilege drop, so a port below 1024 still binds).
func readEndpoints(path string) ([]endpoint, error) {
	if path == "" {
		return nil, nil
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var out []endpoint
	for _, line := range strings.Split(string(b), "\n") {
		f := strings.Fields(line)
		if len(f) == 0 {
			continue
		}
		if len(f) != 2 || !strings.HasPrefix(f[0], "127.") {
			return nil, fmt.Errorf("malformed endpoint line %q", line)
		}
		l, err := net.Listen("tcp", f[0])
		if err != nil {
			return nil, fmt.Errorf("listen %s for %s: %w", f[0], f[1], err)
		}
		out = append(out, endpoint{l: l, target: f[1]})
	}
	return out, nil
}

func main() {
	listen := flag.String("listen", "127.0.0.1:3128", "guest TCP address for the proxy")
	port := flag.Uint("vsock-port", 3128, "host vsock port of the platform's egress proxy")
	uid := flag.Int("uid", 65534, "drop to this uid after binding")
	gid := flag.Int("gid", 65534, "drop to this gid after binding")
	endpointsFile := flag.String("endpoints", "", "file of \"<listen> <host:port>\" lines: plain-TCP internal endpoints")
	flag.Parse()

	l, err := net.Listen("tcp", *listen)
	if err != nil {
		log.Fatalf("egressfwd: listen %s: %v", *listen, err)
	}
	endpoints, err := readEndpoints(*endpointsFile)
	if err != nil {
		log.Fatalf("egressfwd: endpoints: %v", err)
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
	for _, e := range endpoints {
		log.Printf("egressfwd: %s -> CONNECT %s", e.l.Addr(), e.target)
		go func(e endpoint) {
			for {
				c, err := e.l.Accept()
				if err != nil {
					log.Printf("egressfwd: accept %s: %v", e.l.Addr(), err)
					continue
				}
				go forwardTo(c, uint32(*port), e.target)
			}
		}(e)
	}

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
	v, fd, err := dialHost(port)
	if err != nil {
		return
	}
	defer v.Close()
	pipe(c, v, fd)
}

// forwardTo asks the host proxy for `target` first; only a 200 makes it a tunnel. A
// refusal just closes the client: a raw TCP protocol has no way to carry the reason,
// which is in the host's audit log.
func forwardTo(c net.Conn, port uint32, target string) {
	defer c.Close()
	v, fd, err := dialHost(port)
	if err != nil {
		return
	}
	defer v.Close()
	if _, err := fmt.Fprintf(v, "CONNECT %s HTTP/1.1\r\nHost: %s\r\n\r\n", target, target); err != nil {
		return
	}
	// One byte per read up to the blank line, unbuffered: a server that speaks first (MySQL
	// greets the client) may already have bytes behind the head, and they belong to the client.
	var head []byte
	one := make([]byte, 1)
	for !bytes.HasSuffix(head, []byte("\r\n\r\n")) {
		if _, err := io.ReadFull(v, one); err != nil || len(head) > 4096 {
			return
		}
		head = append(head, one[0])
	}
	if !bytes.HasPrefix(head, []byte("HTTP/1.1 200")) {
		log.Printf("egressfwd: %s refused: %s", target, bytes.SplitN(head, []byte("\r\n"), 2)[0])
		return
	}
	pipe(c, v, fd)
}

func dialHost(port uint32) (*os.File, int, error) {
	fd, err := unix.Socket(unix.AF_VSOCK, unix.SOCK_STREAM|unix.SOCK_CLOEXEC, 0)
	if err != nil {
		return nil, 0, err
	}
	if err := unix.Connect(fd, &unix.SockaddrVM{CID: unix.VMADDR_CID_HOST, Port: port}); err != nil {
		_ = unix.Close(fd)
		return nil, 0, err
	}
	return os.NewFile(uintptr(fd), "vsock"), fd, nil
}

func pipe(c net.Conn, v *os.File, fd int) {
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
