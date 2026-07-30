//go:build !linux

// The daemon runs in-guest and requires openat2 plus dirfd-relative *at() calls.
// It is Linux-only by design, not by omission. Build it in a container.
package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Fprintln(os.Stderr, "agentenv daemon is Linux-only (needs openat2). Run: make daemon-image")
	os.Exit(1)
}
