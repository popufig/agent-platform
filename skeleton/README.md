# skeleton — the walking skeleton

The thinnest thing that punches through the entire boundary: pi's `ExecutionEnv`
implemented over gRPC against a Go daemon holding a real Linux kernel.

**Status: running. 48/48 conformance assertions green, 7/7 Gate B tests green, skeleton gate 3
passed at 235 KB/session against a 5 MB gate.**

```bash
make gateb        # E1: Gate B in a real Linux kernel. No Firecracker needed.
make daemon-up    # build + start the daemon in a container
make typecheck    # the compile-time proof that we satisfy pi's ExecutionEnv
make conformance  # 48 assertions over the real wire
make all          # all of the above
```

## Layout

```
proto/agentenv.proto     the ONLY thing the two sides share
daemon/                  Go: the guest daemon. Linux-only by design.
  resolve_linux.go         openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS) + dirfd-relative ops
  server.go                13 wire handlers
  gateb_linux_test.go      experiment E1, executed
runtime/                 TypeScript: the host side
  src/vsock-env.ts         VsockExecutionEnv implements ExecutionEnv -- zero pi changes
  src/dialer.ts            transport seam; the CONNECT/OK handshake slots in here
  src/conformance.ts       the guest-contract suite
  src/tools.ts             bash / read / write as AgentTools
  src/mux.ts               skeleton gate 3: marginal cost of a multiplexed session
  src/latency.ts           a first cut at E2's latency half
```

## What it proves

| | |
|---|---|
| **The seam works with zero pi changes** | `const env: ExecutionEnv = new VsockExecutionEnv(...)` typechecks. pi has 18 interface members; `tsc` fails the moment any signature drifts. |
| **Gate B holds** | Escapes, `..` traversal, tenant-planted absolute symlinks and `/proc` magic links are all refused. Legitimate `node_modules/.bin` and venv chains resolve. |
| **Adjudication C is right** | `RESOLVE_BENEATH` → `EXDEV` on an absolute symlink, measured. |
| **Adjudication D is implemented** | `kill -9 $$` reports **137**, not pi's current `0`. |
| **The traps are pinned** | Trap 1 (bare `\r` splitting) and trap 2 (FIFOs dropped from `listDir`) both have tests. |
| **Multiplexing pays** | 200 concurrent `AgentHarness` instances, each with its own channel and session, each completing a real turn: **342 KB marginal per session** against a 5 MB gate. Decision #1 holds. |
| **A real turn runs end to end** | Through a faux provider, so no credentials: prompt → `write` tool → `bash` tool → response, with every filesystem operation crossing the wire. |

## What it deliberately is not

No control plane, no egress proxy, no session storage, no lifecycle tiers, no
Firecracker, no custom tenant code. Those are known engineering. The transport is
TCP or a plain UDS; **production is a UDS plus the `CONNECT <port>\n` handshake**
(sandbox-engine.md §4.1), which is why `dialer.ts` exists as a seam rather than an
inline `grpc.Client`.

## Two findings that changed the design

**1. The resolution root must be the namespace root.** `[V]` `RESOLVE_IN_ROOT`
reinterprets an absolute symlink *against the resolution root*. So a link whose text
is `/workspace/node_modules/...` resolves to `<root>/workspace/node_modules/...` and
fails when the root is itself `/workspace`. Absolute symlinks work if and only if
their text is correct in a namespace where the root is `/` — which is exactly what
`pivot_root` gives. **This makes decision #17's per-session mount namespace a
functional requirement, not only defence in depth.** See
`daemon/gateb_linux_test.go:TestAbsoluteSymlinkResolvesWhenRootIsNamespaceRoot`.

**2. Per-RPC latency is ~140 µs, not tens of milliseconds.** `[V]` Measured p50 over
3000 serial calls. `Health` (no filesystem work) costs 143 µs and `readTextFile`
costs 138 µs — **the filesystem work is free; the entire cost is fixed per-call
overhead**, landing at the top of §4.5's 50–150 µs estimate for gRPC + protobuf +
the Node event loop. An unbatched 100-skill load is therefore ~83 ms, not 20–33 s.

`[U]` **Caveat, and it matters:** this is TCP across OrbStack's VM boundary on Apple
Silicon, not AF_VSOCK on production server silicon through Firecracker's userspace
muxer. It refutes the 33–54 ms implication *for the client-side stack* and pins a
number nobody had. It does not retire E2.
