//go:build linux

package main

import (
	"net"
	"os"
	"path/filepath"
	"testing"
)

func TestUnixListenerFailsClosedAndCleanupOwnsInode(t *testing.T) {
	p := filepath.Join(t.TempDir(), "generation.sock")
	first, cleanupFirst, err := listenOn("unix://" + p)
	if err != nil {
		t.Fatal(err)
	}
	defer first.Close()

	if second, cleanupSecond, err := listenOn("unix://" + p); err == nil {
		cleanupSecond()
		_ = second.Close()
		t.Fatal("second generation rebound an already-owned Unix socket path")
	}
	conn, err := net.Dial("unix", p)
	if err != nil {
		t.Fatalf("failed bind must leave the first listener addressable: %v", err)
	}
	_ = conn.Close()

	// Simulate a control plane unlinking the retired path and publishing a new
	// generation. The old generation's deferred cleanup must not unlink the new inode.
	if err := os.Remove(p); err != nil {
		t.Fatal(err)
	}
	replacement, err := net.Listen("unix", p)
	if err != nil {
		t.Fatal(err)
	}
	defer replacement.Close()
	cleanupFirst()
	if _, err := os.Lstat(p); err != nil {
		t.Fatalf("old generation cleanup removed the replacement socket: %v", err)
	}
}
