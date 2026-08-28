# Spec: the RPC wire — `ExecutionEnv` over AF_VSOCK

The one boundary every filesystem and shell operation crosses. Derived by reading
`pi/packages/agent/src/harness/types.ts` and `harness/env/nodejs.ts` line by line.

**Status boundary.** AF_VSOCK is the accepted production target, not the current transport. The Docker
walking skeleton uses an inherited TCP listener to exercise the contract and a fresh per-Session **IP**
network namespace to keep tenant-created sockets away from host and peer endpoints. This does not establish
AF_VSOCK isolation; O10 remains open.

---

## 0. Surface — 17 methods + 1 property, of which **13 are on the wire**

`[R]` **Correction to an earlier note: the surface is 17 members, not 24.** 24 was the *file count* of
`packages/agent/src`, not the interface size. `ExecutionEnv extends FileSystem, Shell`
(`types.ts:340`); `FileSystem` is 16 members and `Shell` is 1 (`exec`).

`[R]` **Second correction — this section previously listed method names that do not exist.** It named
`stat`, `realPath`, `readLink`, `setPermissions`, `deleteFile`, `rename`, `copyFile` and
`createDirectory`, which are the POSIX names a reader *expects*, not pi's. Checked against
`types.ts`: the real names are `fileInfo`, `canonicalPath`, `remove`, `createDir`, `createTempDir`,
`createTempFile`, `readBinaryFile` — and **there is no `rename`, `copyFile`, `readLink` or
`setPermissions` at all**. That matters beyond pedantry: a tool that wants to move a file has to
`readBinaryFile` + `writeFile` + `remove`, three RPCs and no atomicity, and the absence of
`setPermissions` is the same gap as the missing `mode` on `FileInfo` (§durable-store §1).

**Five are client-only and must never generate a round trip:**

| Member | Why it stays on the client |
|---|---|
| `pathSeparator` (property) | a constant — `"/"` |
| `cwd` | held as an active client projection; the daemon is stateless and durable authority remains in the control plane (below) |
| `absolutePath` / `joinPath` | pure string manipulation, `path.posix` |
| `exists` | `[V]` `nodejs.ts` implements it via `fileInfo`; wrapping the `FileInfo` RPC and mapping `not_found` → `ok(false)` keeps it off the wire |
| `cleanup` | tears down the gRPC channel; no server-side counterpart |

**Thirteen wire methods:** `readTextFile` · `readTextLines` · `readBinaryFile` · `writeFile` ·
`appendFile` · `fileInfo` · `listDir` · `canonicalPath` · `createDir` · `remove` · `createTempDir` ·
`createTempFile` · `exec`.

`[V]` Implemented and verified: `skeleton/proto/agentenv.proto` carries exactly these 13 plus `Health`,
and `skeleton/runtime/src/conformance.ts` asserts the set over the real wire. The compile-time proof is
one line — `const env: ExecutionEnv = new VsockExecutionEnv(...)` — which fails the moment a signature
drifts.

### `cwd` is not daemon state

`[V]` The guest daemon is **operation-stateless within one Session-bound endpoint**: every RPC carries an
absolute path, and `exec` carries its working directory in the request. It keeps no per-connection cwd and
does no `chdir`. It still has mandatory Session affinity: the selected endpoint plus its current generation
must identify one Session, and requests must never round-robin across the 5,000 daemons.

`[U]` The fresh-v12 target does not make cwd ephemeral. While a Session is active, the Runtime client will
hold a projection of committed cwd and send it explicitly. Its durable source will be the bounded canonical
`cwd` field on the same-database `platform_session_execution` row. Only successful `finishTurn` checkpoint
publication or terminal publication by the current EXCLUSIVE `WORKSPACE_CAPTURE` Admin mutation may replace
it under `row_version` fencing. The Runtime's explicit `setSessionCwd` action changes only the current Turn's
validated in-memory context candidate; it resolves and verifies the directory on the exact current route and
forces a post-freeze Workspace capture when cwd changes. A shell child's `cd` is process-local and never
persists implicitly.
Resume will load the committed value; the verified daemon remains stateless between RPCs. No current-v11
implementation evidence is implied by this target paragraph.

`[R]` The pre-#45 rig represents that affinity as one branded `SessionRoute`, never as separately selected
endpoint/token/session values. Its legacy fields include `slotId`, `orgId`, `agentId`, `sessionId`,
`configRevision`, per-Session `generation`, opaque `routeId`, `sandboxInstanceId`, `transport`, and a random
activation token. An owner-only SQLite authority owns those local route/Turn leases. Decision #45's final-v12
route instead requires complete `C`; that writer/reader/opener composition is not implemented, so this legacy
shape provides zero final-target route, product-usability, or Stage 04 credit. A later production target also
replaces the single-host handoff with Postgres/control-plane authority. The wire still does not gain a caller-
supplied Session id.

This is worth stating as a rule rather than an implementation note. A stateful daemon would need
per-connection cleanup, would make concurrent RPCs on one connection order-dependent, and would create
a second place where "which directory am I in" can be wrong. The interface does not require it, so do
not build it.

---

## 0.5 The two sides of the wire — where pi ends and Go begins

**The integration point is the `ExecutionEnv` interface itself, and it needs zero pi changes.**

`[V]` `AgentHarnessOptions.env` (`types.ts:825`) is typed as the *interface*, and pi ships exactly one
implementation of it — `NodeExecutionEnv` (`harness/env/nodejs.ts`), the only host-touching file in
`packages/agent`. We write a **second** implementation of the same interface.

```
pi AgentHarness ·································································· TypeScript
  └─ env: ExecutionEnv              ← the interface, 17 members
       ├─ NodeExecutionEnv          pi ships it; unused in production
       └─ VsockExecutionEnv     ★   ours, also TypeScript
            └─ gRPC client ── UDS + CONNECT handshake ──┐
                                                        │   13 wire methods
━━━━━━━━━━━━━━━ trust boundary == language boundary ━━━━│━━━━━━━━━━━━━━━━━━━━━━━━━━━
                                                        ▼
            gRPC server = the guest daemon, PID 1 in the microVM ················ Go
              └─ unix.Openat2 / os / exec  →  the guest's real filesystem
```

**The contract between the two sides is a `.proto` file, not a shared library.** The Go side never
touches a pi type; it implements a protobuf service. Generated stubs on both sides, plus a hand-written
adapter on the TS side that maps protobuf messages onto pi's `FileInfo` / `FileKind` / `ExecutionError`.
**That adapter is where traps 1–4 in §3 get paid, and the conformance suite in §3(5) is what guards it.**

### Where each language runs

| Language | Components |
|---|---|
| **TypeScript** | the multiplexed runtime pool (pi), `VsockExecutionEnv`, the dialer, the Postgres `SessionStorage` |
| **Go** | the **guest daemon** (PID 1: 14 gRPC handlers, `openat2` resolution, process spawn, zombie reaping); the **sandbox-host** DaemonSet (holds `/dev/kvm`, runs the jailer, drives the Firecracker API — plain HTTP over a UDS); the **placement service**; and the E1 conformance corpus |

**The generative rule: the language boundary is the trust boundary.** TypeScript holds model credentials
and no kernel privilege. Go holds kernel privilege (in-guest, or `/dev/kvm`) and no credentials. They
share no code — only the `.proto`. This is the same split as non-negotiable #1, expressed in build
artifacts.

### Why the daemon is not also TypeScript

1. **`[V]` A Node daemon in-guest breaks the memory budget.** 244.3 MB fixed plus a whole Node install in
   the rootfs — and [sandbox-engine.md](sandbox-engine.md) §4.4 establishes that **duplicated *guest*
   page cache is the dominant memory cost** (a 500 MiB rootfs across 200 VMs is 100 GiB). Anything added
   to the base image is multiplied by the fleet. A static Go binary is 10–15 MB. *This reason alone is
   decisive.*
2. **Raw syscalls.** `openat2` with `RESOLVE_*` flags is unreachable from Node without a native addon.
   `[V]` In Go it is `unix.Openat2` (`golang.org/x/sys/unix/syscall_linux.go:129`) with
   `RESOLVE_IN_ROOT = 0x10` and `RESOLVE_NO_MAGICLINKS = 0x2`.
3. **PID 1 duties** — signal forwarding and zombie reaping.

**The cost of this boundary is §3's five semantic traps.** They exist *because* the two sides are
different languages: the Go daemon must reproduce JS `String.split(/\r\n|\n|\r/)` semantics not because
those semantics are good, but because pi's callers were written against them.

---

## 1. Path resolution — **this revises decision #5.6**

`[R]` **Adjudication C. `RESOLVE_BENEATH` is wrong for the session root. Use `RESOLVE_IN_ROOT`.**

**The failing mechanism.** `[V]` In `fs/namei.c`, `nd_jump_root()` returns `-EXDEV` **unconditionally**
under `LOOKUP_BENEATH` when it encounters an absolute symlink — the check fires *before* any test of
whether the target is a descendant of the root. So under `RESOLVE_BENEATH`:

```
/workspace/node_modules/.bin/tsc -> /workspace/node_modules/typescript/bin/tsc   ← EXDEV. Fails.
```

Absolute symlinks pointing **inside** the sandbox are ordinary and everywhere in a real rootfs —
`node_modules/.bin`, `/usr/bin` alternatives, pnpm's store links, Python venvs. `RESOLVE_BENEATH` breaks
them all. `RESOLVE_IN_ROOT` instead *reinterprets* absolute symlinks as relative to the resolution root,
which is exactly the semantics we want: the link resolves, and it cannot escape.

**Revised rule:**

| Scope | Flags |
|---|---|
| **Namespace resolution root** (`/`; the writable workspace is mounted at `/workspace`) | `RESOLVE_IN_ROOT \| RESOLVE_NO_MAGICLINKS` |
| Read-only mounts where no absolute symlink should exist | `RESOLVE_BENEATH \| RESOLVE_NO_MAGICLINKS` — keep the stricter flag where it costs nothing |

`RESOLVE_NO_MAGICLINKS` is unchanged and non-negotiable: it is what blocks `/proc/self/fd/N` and
`/proc/<pid>/root` re-entry.

**`[V]` The walking skeleton ran this adjudication in a real Linux mount namespace.** Under the
namespace root used by the daemon:

```bash
mkdir -p /workspace/node_modules/typescript/bin && touch /workspace/node_modules/typescript/bin/tsc
mkdir -p /workspace/node_modules/.bin
ln -s /workspace/node_modules/typescript/bin/tsc /workspace/node_modules/.bin/tsc
# then openat2() the link with RESOLVE_BENEATH, and again with RESOLVE_IN_ROOT
```

The result is `EXDEV` for `RESOLVE_BENEATH` and success for `RESOLVE_IN_ROOT`; `make gateb` keeps that
case executable. This validates the RPC resolver used by the current rig. **`[U]`** The complete
production rootfs, kernel, and all-core launch topology still have to pass E1 under Firecracker.

**Unchanged:** this is defence in depth, not the boundary. Decision #9's governing insight still holds —
`Shell.exec` bypasses the RPC layer entirely, so the mount namespace is the boundary and `openat2` is
what makes the *RPC path* not independently exploitable.

---

## 2. Error mapping

`[V]` `types.ts:256-258` — **operation methods must never throw.** Every failure is a returned
`FileError` / `ExecutionError` code. A thrown exception from the RPC client is an interface violation
that the harness will not catch.

**`EAGAIN` must be retried internally and never surfaced.** It is a transient kernel condition with no
meaning to a model. Surfacing it produces an agent that "retries" by rewriting its plan.

Map the transport's own failures (connection reset, timeout, daemon restart) onto the same code space —
the caller cannot distinguish "the file was missing" from "the wire broke" unless we say which is which,
and inventing a new error shape for transport failures means every call site grows a second error path.

`[V]` **`UNAUTHENTICATED` → `permission_denied`, deliberately not `unknown`.** Decision #24 puts a
per-session token on every method, so a call with no token is refused at the interceptor. `unknown` reads
as "retry" to both a model and a caller, and this never succeeds on a retry — it is a misconfigured pool
slot. `DEADLINE_EXCEEDED` stays `aborted`; everything else stays `unknown`.

---

## 2.5 Transport authentication — added by decision #24

**Every call carries `x-agentenv-token` metadata, including `Health`, and the streaming `Exec` needs its
own interceptor registration.**

`[V]` The reason is a measurement, not a threat model on paper. In the historical rig, `nc -z` from
`Shell.exec` as uid 65534 reached the daemon TCP listener. Separately, a guest-local `AF_VSOCK` connect to a
`VMADDR_CID_ANY` listener (`TestVsockLoopbackReachability`) succeeds as uid 65534. The endpoint resolves
paths as root, above the tenant uid drop. Decision #29 now blocks the **TCP/IP** case structurally with a
fresh Session network namespace, but that result makes no claim about AF_VSOCK and does not remove the need
for authenticated RPC.

Consequences for anything built on this spec:

- **A client without a token is not a degraded client, it is a refused one.** There is no unauthenticated
  read path, not even for health checks.
- **The token never travels as a flag or an environment variable.** It arrives in a 0600 root-owned file
  that the daemon requires to be exactly that, reads once, and unlinks before `pivot_root` — the same
  channel as the session projection, and for the same measured reason (`/proc/<pid>/cmdline` is
  world-readable, `environ` is not scrubbable after `execve`).
- `[U]` **It is depth, not a boundary** (non-negotiable #2). The endpoint still answers; O10 option (a) —
  the daemon dials out, no in-guest listener — is the version that satisfies #2, and it belongs to whoever
  implements `vsock://`. `listenOn` currently speaks `tcp://` and `unix://` only.

---

## 2.6 Session route generation and lifecycle fencing — added by decision #29

**The selected connection is the Session dispatch decision.** No request field can redirect a daemon to a
different namespace, so the Runtime must receive endpoint and authority as one atomic handle.

The pre-#45 rig has the following verified historical behavior and executable evidence. It remains mechanism
evidence for the exact bytes tested but provides zero final-target route, product-usability, or Stage 04
credit after Decision #45 changed the configuration and route parent interface:

- one `(agentId, sessionId)` maps to exactly one active slot; multiple Sessions of one Agent are allowed and
  have different writable sandboxes and activation tokens;
- a route binds slot, Agent, Session, legacy config revision, generation, sandbox instance, transport, and
  token; the final-v12 target instead requires complete `C` and is not implemented;
- current, peer, and synthetic stale-generation credentials exercise unary and streaming RPC paths;
- every daemon can be replaced on the same host port: an already-established old channel becomes
  `UNAUTHENTICATED`, the new route succeeds, and the route-current predicate used by Web admission rejects
  the old generation;
- `[V]` exact ownership labels discover removed/renamed slots and prevent deletion of unrelated same-name
  containers. A single-host fleet mutation lock is implemented, but a concurrent mutation-race negative
  control remains `[U]`;
- a Unix listener refuses an existing path and cleanup removes only the inode it bound, avoiding generic
  unlink-before-bind ABA.

**This is not the production lease.** `[U]` The control plane must issue an opaque route, allocate a
generation-unique UDS under the sandbox-host's authority, conditionally retire it, and carry the generation
lease through the entire turn. Transcript append, Workspace commit, and external side-effect recording need
generation CAS so work already in flight cannot commit after replacement. The current Web check is a point
admission guard; the executable rotation check calls the same predicate but does not run a browser/SSE/slow-
body integration test.

## 2.7 Health is a fail-closed attestation for the rig

`HealthResponse` reports `root`, `openat2_resolve_supported`, `kernel`, `isolated`, `network_isolated`, and
`tenant_exec_hardened`. The Web Runtime and fleet gates accept an isolated slot only when root is `/` and
all four booleans are true.

- `network_isolated` means tenant-created **IP** sockets are in a fresh Session namespace. Stage 1 bound the
  trusted TCP listener and passed its fd into stage 2; loopback is the only interface brought up. It says
  nothing about AF_VSOCK.
- `tenant_exec_hardened` means the daemon has a valid non-root tenant credential and routes tenant commands
  through the helper that sets `no_new_privs`, clears supplementary groups and every capability set, and
  sets real/effective/saved uid/gid. Writable mounts are separately `nosuid,nodev`.

These fields report kernel/process facts, not Session identity. They cannot distinguish two correctly
isolated daemons from one daemon rendered twice; the nonce matrix and route negative controls do that.

---

## 3. Five semantic traps, measured

These are behaviours of the reference `NodeExecutionEnv` that a fresh Go daemon will get wrong by
default. Each one is a silent divergence, not a crash.

1. **`readTextLines` splits on a bare `\r`.** `[V]` It follows JS `String.split(/\r\n|\n|\r/)`
   semantics. A Go implementation splitting on `\n` alone silently returns different line counts for
   any file with old-Mac line endings — including some generated files.
2. **`listDir` lstats every entry and silently drops what it cannot classify.** `[V]` FIFOs, sockets and
   device nodes **do not appear in the listing at all**. Not an error — an absence. Preserve the
   behaviour deliberately (it is the safe direction) but write it down, because "the file exists but
   `listDir` does not show it" is otherwise an unexplainable bug.
3. **`FileKind` has exactly three members** — file, directory, symlink. There is nowhere to report
   anything else, which is *why* (2) drops them.
4. **`joinPath` must be overridden with `path.posix.join`.** The runtime pool may run on any host, but
   the guest is always POSIX. Using the platform-default `path.join` makes every path wrong the day
   someone runs the runtime on Windows — a latent, hard-to-trace failure.
5. **No second implementation or shared conformance suite exists in upstream pi.** `[V]` This repo has
   now forked the contract into `skeleton/runtime/src/conformance.ts` and runs it against the Go daemon
   over the real wire. Keep that suite synchronized with upstream interface changes; upstreaming a
   provider-neutral suite remains desirable, but it is no longer an unexecuted gate for this rig.

---

## 4. Batching — the two hotspots

### 4a. Skills: 606 RPCs → **0**

`[V]` Skill discovery is 100% env-routed (`skills.ts:56,113,130,189,202,238,325,337`), with an RPC cost
of `6 + 6N`. At 100 skills that is 606 round trips.

**`[V]` Resolved (was O6): skills are multi-file and may ship executable scripts.** pi implements the
[Agent Skills standard](https://agentskills.io/specification), under which a skill is a *directory*
(`docs/skills.md:7,94`), and `skills.ts:39` tells the model *"References are relative to `<skillDir>`."*

Under the revised decision #5.4:

- **`loadSkills()` runs against a control-plane-backed `ExecutionEnv`, not the sandbox env.** `[V]`
  `skills.ts:50` takes `env` as a parameter, so this is a seam — **zero pi changes**. Skill discovery
  therefore costs **0 guest RPCs**, which is a better result than the batching this section was written
  to justify.
- **The skill tree is materialized as a shared read-only layer** for the benefit of `Shell.exec`, which
  the RPC layer structurally cannot serve. It costs 0 guest RPCs and does not duplicate the backing blob;
  its per-VM guest page cache is still a non-zero capacity cost. It reuses the dependency-layer mechanism
  in [lifecycle.md](lifecycle.md) §2; the memory gate is in [sandbox-engine.md](sandbox-engine.md) §4.4.

**The lint that must exist:** pointing `loadSkills` at the sandbox env compiles and works, and is the
obvious default. It violates non-negotiable #1. This is the same trap shape as passing `ExecutionEnv`
as `SessionStorage` (decision #6) — a type that fits where it must not go.

### 4b. Shell output — a second hotspot, previously unnoticed

`[V]` `shell-output.ts:50-58`, `:83`, `:100-101` issue **one `appendFile` RPC per output chunk.**

A historical 33–54 ms latency estimate made a 10 MB command look like **160 serial RPCs ≈ 5–9 s of pure
overhead**. The current TCP rig refutes that estimate: at roughly 140 µs per RPC, 160 serialized calls
project to about **22 ms of fixed RPC latency**. Actual 10 MB append throughput, chunk timing, and the
production AF_VSOCK path remain **`[U]`**; buffering is still a sensible call-count optimization, but
the old 5–9 s claim is not evidence for it.

**This is invisible in small-output testing**, which is why it survived. Fix with a client-side buffer
that flushes on size or a timer, not per chunk. Put a large-output case in the benchmark set so it
cannot regress silently.

---

## 5. Signal handling — Adjudication D

`[V]` Upstream pi's `nodejs.ts:389` reports `exitCode: 0` for a signal-killed process. The implementation
in this repo does not: the wire result carries an explicit `TermReason`, and the conformance suite proves
that `kill -9 $$` returns 137. Upstream pi still has the bug unless this behavior is adopted there.

**Decision.** Return `ok({ exitCode: 128 + signal })` — the POSIX shell convention, so `137` means
SIGKILL/OOM and the model has seen that number a million times in training — **plus** an explicit
`TermReason` discriminant on the result so programmatic callers never have to parse the number.

Not an `err()`: the command *ran*; how it ended is the result, not a failure of the call. Making it an
error would force every call site to handle a non-error in the error path.

**For upstream pi, this remains a pure bug fix.** Send it as such.

---

## 6. Interface extensions and the upstream PR queue

Ordered so the uncontroversial fixes land first and establish the relationship before anything
opinionated is proposed.

| # | Change | Kind |
|---|---|---|
| 1 | signal exit code (§5) | pure bug fix |
| 2 | `readTextLines` `\r` handling documented + tested | pure bug fix |
| 3 | `joinPath` → `path.posix.join` for non-host envs | pure bug fix |
| 4 | `exec` gains `stdin` (`[V]` `grep -c stdin types.ts` = 0, while `nodejs.ts:319-321` already consumes `child.stdin` for the payload) | additive |
| 5 | `readTextLines` gains `offset` | additive |
| 6 | `mode` bits on `FileInfo` (see [durable-store.md](durable-store.md) §1) | additive |
| 7 | persistent shell session (`createSession`/`write`/`read`/`interrupt`/`kill`) — without it `export`, `nvm use`, `source .venv/bin/activate` silently do not persist | design change; propose last |

`ExposePort(port) → url` is ours, not upstream's — it gates decision #7 phase 2, not the interface.

---

## 7. What must be measured before building any of this

**`[U]` Real production AF_VSOCK unary RPC latency. This is unverified item #1 and it gates §4.**

`[V]` The current TCP/OrbStack client stack no longer has a tens-of-milliseconds mystery: token-authenticated
`Health` measured about **135 µs p50** and `readTextFile` about **138 µs p50** over 3,000 serial calls. That
refutes the old 33–54 ms implication for this client/protobuf/gRPC shape and confirms that fixed per-call
overhead dominates the tiny filesystem work.

It does not measure Firecracker's userspace vsock muxer, production server silicon, vCPU wake-up/C-states,
or 1/10/100/500-VM contention. Run E2 before treating ~140 µs as a production number. Skill discovery is
now zero guest RPCs through `ControlPlaneEnv`; large streaming shell output and any remaining high-call-count
paths still need the production measurement before batching decisions are closed.
