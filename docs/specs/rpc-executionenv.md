# Spec: the RPC wire — `ExecutionEnv` over AF_VSOCK

The one boundary every filesystem and shell operation crosses. Derived by reading
`pi/packages/agent/src/harness/types.ts` and `harness/env/nodejs.ts` line by line.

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
| `cwd` | client-held; the daemon is stateless (below) |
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

### `cwd` is not server state

`[V]` The guest daemon is **fully stateless**: every RPC carries an absolute path, and `exec` carries
its working directory in the request. No session affinity, no per-connection cwd, no `chdir`.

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
| **Session root** (`/workspace`) | `RESOLVE_IN_ROOT \| RESOLVE_NO_MAGICLINKS` |
| Read-only mounts where no absolute symlink should exist | `RESOLVE_BENEATH \| RESOLVE_NO_MAGICLINKS` — keep the stricter flag where it costs nothing |

`RESOLVE_NO_MAGICLINKS` is unchanged and non-negotiable: it is what blocks `/proc/self/fd/N` and
`/proc/<pid>/root` re-entry.

**`[U]` Decide this with a 5-minute experiment, not a document.** Under a mount namespace whose root is
a session workspace:

```bash
mkdir -p /workspace/node_modules/typescript/bin && touch /workspace/node_modules/typescript/bin/tsc
mkdir -p /workspace/node_modules/.bin
ln -s /workspace/node_modules/typescript/bin/tsc /workspace/node_modules/.bin/tsc
# then openat2() the link with RESOLVE_BENEATH, and again with RESOLVE_IN_ROOT
```

Expected: `EXDEV` for the first, success for the second. **If `RESOLVE_BENEATH` succeeds, this
adjudication is wrong and #5.6 stands as written.** Run it before P2.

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

`[V]` The reason is a measurement, not a threat model on paper: the daemon's listener is reachable from
tenant code inside the guest over **both** transports — `nc -z` from `Shell.exec` as uid 65534 in the rig,
and a guest-local `AF_VSOCK` connect to a `VMADDR_CID_ANY` listener (`TestVsockLoopbackReachability`,
REACHABLE as uid 65534). The endpoint resolves paths as root, above decision #17's uid drop.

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
5. **No non-Node `ExecutionEnv` implementation exists anywhere in pi.** `[V]` So there is no conformance
   test to build against. **Fork `nodejs-env.test.ts` into a shared conformance suite and run the Go
   daemon against it.** This is the single cheapest correctness investment in the project: it converts
   traps 1–4 from "things we hope we remembered" into a red test.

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
  the RPC layer structurally cannot serve. Marginal per-session cost is zero — it reuses the dependency
  layer mechanism in [lifecycle.md](lifecycle.md) §2.

**The lint that must exist:** pointing `loadSkills` at the sandbox env compiles and works, and is the
obvious default. It violates non-negotiable #1. This is the same trap shape as passing `ExecutionEnv`
as `SessionStorage` (decision #6) — a type that fits where it must not go.

### 4b. Shell output — a second hotspot, previously unnoticed

`[V]` `shell-output.ts:50-58`, `:83`, `:100-101` issue **one `appendFile` RPC per output chunk.**

A command producing 10 MB of output is roughly **160 serial RPCs ≈ 5–9 s of pure overhead**, on top of
the command's own runtime. `npm install`, a test suite, a build — the everyday cases.

**This is invisible in small-output testing**, which is why it survived. Fix with a client-side buffer
that flushes on size or a timer, not per chunk. Put a large-output case in the benchmark set so it
cannot regress silently.

---

## 5. Signal handling — Adjudication D

`[V]` `nodejs.ts:389` reports `exitCode: 0` for a signal-killed process. **A killed process currently
reports success.** An agent whose build was OOM-killed is told the build passed.

**Decision.** Return `ok({ exitCode: 128 + signal })` — the POSIX shell convention, so `137` means
SIGKILL/OOM and the model has seen that number a million times in training — **plus** an explicit
`TermReason` discriminant on the result so programmatic callers never have to parse the number.

Not an `err()`: the command *ran*; how it ended is the result, not a failure of the call. Making it an
error would force every call site to handle a non-error in the error path.

**This is a pure upstream bug fix.** Send it as such.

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

**`[U]` Real vsock unary RPC latency. This is unverified item #1 and it gates §4.**

Current numbers imply **33–54 ms per unary RPC**. Realistic AF_VSOCK round-trip is tens to low hundreds
of microseconds — so the implied figure is **100–500× off**. Either the earlier measurement included
setup cost it should not have, or something in the transport is pathological.

**Measure it (~1 h) before building the batching layer.** If real latency is ~100 µs, the 606-RPC skill
load is ~60 ms and several planned optimizations are not worth writing. If it is genuinely tens of
milliseconds, the transport is the problem and no amount of batching fixes it. **Every downstream
performance decision in this spec depends on which of those two is true.**
