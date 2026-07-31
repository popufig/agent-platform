# skeleton — the walking skeleton

The thinnest thing that punches through the entire boundary: pi's `ExecutionEnv`
implemented over gRPC against a Go daemon holding a real Linux kernel.

**Status: running.** 71/71 conformance assertions green under the isolated configuration (58/58 flat),
7/7 Gate B tests (17/17 for the whole `make gateb` target), 26/26 session-isolation checks,
119/119 path-policy checks, 81/81 manifest + control-plane checks, 27/27 cross-session isolation
cells over a 3-sandbox fleet (plus its aliased negative control), gate 3 at 244–294 KB/session
against a 5 MB gate.

```bash
make console        # hands on the sandbox: you are the agent (no credentials needed)
make agent          # the whole stack: a live model driving pi's harness into the guest
                    #   needs CRS_API_KEY in your environment; nothing is stored here
make fleet-up       # N sandboxes, one container each, from demo/fleet.json
make web            # all of them behind a browser, at http://127.0.0.1:8787
                    #   tools and skills are files, per agent; each pane is its own ORIGIN

make gateb          # E1: Gate B in a real Linux kernel. Needs NO privilege.
make vsock          # is the guest's own vsock listener reachable from inside? (O10)
make isolation      # the mount namespace actually contains Shell.exec
make auth-required  # the isolated daemon refuses to serve without a session token
make daemon-up      # build + start the daemon, isolated (-root / per decision #18)
make typecheck      # the compile-time proof that we satisfy pi's ExecutionEnv
make conformance    # 71 assertions over the real wire
make policy         # the tool-layer path policy, incl. a real blocked tool call
make manifest       # file-based tools + skills, incl. quoting checked against the guest's sh
make mux            # gate 3: marginal memory per multiplexed session
make fleet-gate     # N sessions coexist and none can see another's bytes -- measured
make all            # all of the above
```

### The fleet, in one paragraph

A daemon is **one session for the life of the process** — `-session-dir` never reaches the gRPC server,
and the daemon `pivot_root`s its own process into that session root. So N agents is N daemon containers
(≈5.8 MiB each, one shared image) driven by ONE runtime process, and none of it needed a line of Go.
`demo/fleet.json` is the single source of truth for both the containers and the runtime's slots. Each
agent gets its own tool directory, its own read-only `/skills` mount, its own model and system prompt,
and its own **browser origin** — panes are separated by the same-origin policy, not by an escaper.

The shell is a tab strip over N iframes. Every pane is created at load and **none is ever destroyed**;
switching toggles a class, so a hidden agent keeps its document, its `EventSource` and its scroll position
and goes on streaming into a pane that is already rendered when you come back. Because the shell cannot
read a pane (different origin, no CORS header — the isolation doing its job), the "working" indicator on
an inactive tab comes from the shell's **own** server, which holds every slot: `/agents` carries `busy`,
an in-memory boolean with no RPC behind it. Liveness deliberately stays out of the shell — each pane
measures its own daemon per request.

`make fleet-isolation` measures containment rather than asserting it: every slot plants a random nonce,
then every slot is asked what it can see as the tenant, as root over the RPC path, and through
`/proc/<pid>/root`. The diagonal is the positive control. `make fleet-isolation-alias` points every slot
at one daemon and **must fail** — a matrix that has never gone red is not a gate.

The one thing the fleet does **not** isolate is the network: the containers are mutually reachable, both
directions, measured on every run and printed as a report rather than a pass. Per-agent tokens make a
misrouted client fail loudly; authentication is depth, not a boundary. See decision #26.

Note that `make all` ends with `fleet-gate`, which starts and then **removes** the fleet — run
`make fleet-up` again before going back to the browser.

## Layout

```
proto/agentenv.proto     the ONLY thing the two sides share
daemon/                  Go: the guest daemon. Linux-only by design.
  resolve_linux.go         openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS) + dirfd-relative ops
  namespace_linux.go       THE boundary: re-exec into a fresh mount ns, then pivot_root
  server.go                13 wire handlers
  gateb_linux_test.go      experiment E1, executed
  namespace_linux_test.go  the containment test Shell.exec actually has to pass
  execenv_linux.go         the allowlist -- os.Environ() must never reach tenant code
  auth_linux.go            per-session RPC token: the endpoint is reachable from inside (#24)
  vsock_linux_test.go      the O10 measurement: guest-local vsock reaches a CID_ANY listener
runtime/                 TypeScript: the host side
  src/vsock-env.ts         VsockExecutionEnv implements ExecutionEnv -- zero pi changes
  src/dialer.ts            transport seam; the CONNECT/OK handshake slots in here
  src/conformance.ts       the guest-contract suite, incl. the RPC auth refusals (#24)
  src/tools.ts             bash / read / write as AgentTools
  src/path-policy.ts       lifecycle + transcript hygiene at pi's tool_call gate. NOT a boundary.
  src/policy-check.ts      119 assertions, incl. a real AgentHarness turn that gets blocked
  src/console.ts           the sandbox with a human where the model would be
  src/agent.ts             the sandbox with a real model where the model should be
  src/web.ts + ui.html     N slots in a browser: node:http + SSE, zero new dependencies
  src/fleet.html           the shell page: tabs over N iframes, one ORIGIN per agent
  src/fleet.ts             the spec + the docker orchestration; per-agent tokens, derived
  src/fleet-isolation.ts   the N x N nonce matrix, its positive and its negative control
  src/manifest-tools.ts    tools declared as JSON. DATA, never code -- decision #25.1
  src/control-plane-env.ts read-only host env that speaks GUEST paths; exec() always refuses
  src/manifest-check.ts    81 assertions, incl. 20 metacharacters through the guest's real sh
demo/                    what the control plane would render, as files you can edit
  fleet.json               the agents: ports, tool dir, skill dir, model, prompt, actorId
  kits/<kit>/tools/*.json  one manifest per tool; add one, press Reload, the model has it
  kits/<kit>/skills/       mounted read-only at /skills in that agent's session
                           three DISJOINT kits -- data / search / text. No tool and no
                           skill appears in two of them, so the panes are testably
                           different agents rather than three copies of one.
  src/mux.ts               skeleton gate 3: marginal cost of a multiplexed session
  src/latency.ts           a first cut at E2's latency half
```

## What it proves

| | |
|---|---|
| **The seam works with zero pi changes** | `const env: ExecutionEnv = new VsockExecutionEnv(...)` typechecks. pi has 18 interface members; `tsc` fails the moment any signature drifts. |
| **Gate B holds** | Escapes, `..` traversal, tenant-planted absolute symlinks and the real `nd_jump_link` `/proc` magic links (`/proc/<pid>/{root,cwd,exe,fd/*}`) are all refused. **Ordinary `/proc` paths are not, and should not be** — under `-root /` that `/proc` is the session's own (decision #23). Legitimate `node_modules/.bin` and venv chains resolve. |
| **`Shell.exec` is contained** | `cat /host-only/secret.txt` and another session's workspace both fail *through `/bin/sh`*, which never touches the RPC layer. This is the property the skeleton did not have until the mount namespace landed. |
| **Tenant code is unprivileged** | `id -u` ≠ 0 in-guest, and everything the daemon creates in the workspace is chowned to the tenant so that is usable rather than merely safe. |
| **Adjudication C is right** | `RESOLVE_BENEATH` → `EXDEV` on an absolute symlink, measured. |
| **Adjudication D is implemented** | `kill -9 $$` reports **137**, not pi's current `0`. |
| **The traps are pinned** | Trap 1 (bare `\r` splitting) and trap 2 (FIFOs dropped from `listDir`) both have tests. |
| **Multiplexing pays** | Concurrent `AgentHarness` instances, each with its own channel and session, each completing a real turn: **244–294 KB marginal per session** across 5 runs against a 5 MB gate, measured with `--expose-gc` (~380 KB without it — the bench says so, and an earlier "388 KB" here was one such un-collected run). Publish the range: a single three-digit figure from one run of this bench is over-precise. Decision #1 holds. |
| **A real turn runs end to end** | Through a faux provider, so no credentials: prompt → `write` tool → `bash` tool → response, with every filesystem operation crossing the wire. |
| **N agents coexist and cannot see each other** | 3 sandboxes, 3 probes, **27/27 cells clean** — and the probes are trusted only because the diagonal is a positive control and the aliased fleet is caught with 12 findings. Measured with a nonce, because `Health` answers byte-identically for N sandboxes and for one sandbox N times. |
| **The panes are separated by the browser, not by care** | Each agent's console is its own origin: `frames[i].document` throws for all three, and a cross-agent POST is refused 403. The stored-XSS payload that was once *executed* against this page, planted again as a real filename, now renders as inert text — no handler attribute, no style attribute, title unchanged. |

## What it deliberately is not

No control plane, no egress proxy, no session storage, no lifecycle tiers, no
Firecracker, no custom tenant code. Those are known engineering. The transport is
TCP or a plain UDS; **production is a UDS plus the `CONNECT <port>\n` handshake**
(sandbox-engine.md §4.1), which is why `dialer.ts` exists as a seam rather than an
inline `grpc.Client`.

## Four findings that changed the design

**-1. A process cannot scrub its own environment.** `[V]` `/proc/<pid>/environ` is the region the kernel
filled in at `execve`; `Unsetenv` edits the process's own copy and leaves that region alone (measured in
`TestUnsetenvDoesNotScrubProcEnviron`). So "clean it up at startup" is not available, and the only working
rule is to never put the value there. `execenv_linux.go` is that rule: an allowlist, because a denylist
puts the burden of proof on whoever adds the next variable. Previously `os.Environ()` went straight into
every tenant shell.


**0. `unshare(CLONE_NEWNS)` from Go does not isolate the process — and fails as a PASS.** `[V]` It moves
the **calling OS thread only**. Measured in a container: the unsharing thread moved, four siblings did
not, and **4 of 6 shells forked afterwards were blind to the namespace's mounts**. The first isolation
run of this skeleton was fully green by scheduling luck; the identical code failed on the next run.
`runtime.LockOSThread()` does not help — it pins the calling goroutine, not the thread that later forks.
The fix is `SysProcAttr.Unshareflags` at exec time (5 threads, 1 namespace, 0/30 blind), which is why
runc re-execs, and why `assertSoleMountNamespace()` now refuses to build a session root if the process
straddles namespaces. **A boundary that holds for the first two commands of a session is worse than no
boundary.**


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
