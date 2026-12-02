# skeleton — the walking skeleton

[V] **Web preview status, 2026-09-29: unavailable on the current branch.**
The Stage1 pure-API cut intentionally deferred the concrete Registry providers;
the retained Web entry still depends on their removed exports. `web` and
`registry-web-preview` package scripts are also absent. A passing scoped
typecheck or frontend build does not mean the Web server starts. See the
[startup diagnosis](../docs/reviews/internal-alpha/web-startup-boundary-diagnosis-20260929.md)
for local/Omarchy reproductions and the material boundary; do not restore old
exports or bypass authorization as a quick fix. Web descriptions below retain
the historical Decision #55 contract, not current executable availability.

[V] Decision #73 now prioritizes a
[restart-safe personal model-only milestone](../docs/milestones/personal-model-only.md).
Its scope is accepted; its application implementation and browser qualification
are not complete. Do not use the old commands below as its startup procedure.

The thinnest thing that punches through the entire boundary: pi's `ExecutionEnv`
implemented over gRPC against a Go daemon holding a real Linux kernel.

**Status: the legacy ExecutionEnv/Docker validation skeleton runs; the accepted final-#45 product chain does
not.** 71/71 conformance assertions are green under the isolated configuration (58/58 flat),
all Gate B, UDS-ownership, tenant-hardening, and Session-isolation test groups pass,
119/119 path-policy checks, 81/81 legacy manifest-loader checks, and the historical product
registry/config/asset snapshot passed 57/57,
48/48 cross-session isolation cells over four Session sandboxes (including two Sessions of one Agent; alias
control finds 18 leaks/blind cells), gate 3 at 244–294 KB/session against a 5 MB gate. The dated 2026-08-06
owner-run snapshot was 64/64 for `turn-authority`, 10/10 for `web-authority-local`, 4/4 for
`web-authority-daemon`, 62/62 for `workspace-durability-local`, and 11/11 for
`workspace-durability-docker`; typecheck, the dedicated four-window SIGKILL fleet crash matrix and the full
`fleet-gate` also passed. A 2026-08-10 current-tree `turn-authority` rerun was 2/64 because 62 fixtures failed
before their authority assertions. These historical local/Docker suites cover product Session/actor assertions, real
two-process and unsafe-TOCTOU controls, bounded abort-wins and finish-first Web schedules, generation-owned
Workspace durability, exact-container quiescence, compute replacement and the named controller crash
windows. The historical Stage 03 close-out was 38/38 route/Turn authority, 49/49 local Workspace
durability, and 7/7 Docker durability; its final exact Fable 5/high review remains a historical PASS for
that implementation slice only. It is not a release checkpoint or a PASS for the expanded Stage 04 work.
Mandatory Fable 5/high reviews for the current #45 documentation bytes and the affected new/corrected slices,
plus the final integrated Fable review, remain pending. This evidence is still
local node:http/SSE + SQLite + Docker + faux-provider evidence; it does not prove production process reaping,
daemon-RPC cancellation, Firecracker containment or cross-host recovery.

**Evidence summary last reconciled against `docs/core-principles.md`: 2026-08-11.** The Registry corrective,
corrected v11 ordering-gate, composed schema-v12 structural, and scope-claim-recovery reviews remain historical
evidence for their exact bytes. Decision #45 supersedes their affected service/config/assertion/event/binding/
mutation/route/recovery interfaces, so they provide zero final-target composition or Stage 04 credit. Stage 04
remains `NOT PASS`: final-#45 DDL/writers/openers, durable explicit rotation application/controller/API/CLI
wiring, full v12 publication, and the final integrated Fable review remain open.

```bash
make console        # hands on the sandbox: you are the agent (no credentials needed)
make agent          # the whole stack: a live model driving pi's harness into the guest
                    #   needs CRS_API_KEY in your environment; nothing is stored here
make fleet-provision # explicit rig-only Agent/Session creation; idempotent and owner-only
make fleet-up       # consume provisioned facts; N sandboxes, one each, from demo/fleet.json
make web            # BLOCKED: historical preview command; package script is absent
WEB_BIND_IP=$(tailscale ip -4) make web
                    #   ask tailscale for its IPv4, then exact-bind that supplied address
make registry-web-preview # BLOCKED: historical preview gate; package script is absent

make gateb          # E1: Gate B in a real Linux kernel. Needs NO privilege.
make vsock          # is the guest's own vsock listener reachable from inside? (O10)
make isolation      # the mount namespace actually contains Shell.exec
make auth-required  # the isolated daemon refuses to serve without a session token
make tenant-required # the isolated daemon refuses a root tenant identity
make daemon-up      # build + start the daemon, isolated (-root / per decision #18)
make typecheck      # the compile-time proof that we satisfy pi's ExecutionEnv
make platform-registry # immutable Agent/config/assets + Web identity/authorization gates
make turn-authority # SQLite route/Turn authority + fenced SessionStorage/Harness gates
make web-authority  # real HTTP/SSE, in-flight sandbox RPC, renewal and process-shutdown gates
make workspace-durability # local bundle/authority/backup + real Docker quiescence/recovery gates
make conformance    # 71 assertions over the real wire
make policy         # the tool-layer path policy, incl. a real blocked tool call
make manifest       # file-based tools + skills, incl. quoting checked against the guest's sh
make mux            # gate 3: marginal memory per multiplexed session
make fleet-gate     # N sessions coexist and none can see another's bytes -- measured
                    #   also exact fleet-up ensure, rotate refusal, IP-network and lifecycle controls
make all            # composite automated gate target; excludes interactive console/agent/web and standalone latency
```

### The fleet, in one paragraph

A daemon is **one Session for the life of the process** — `-session-dir` never reaches the gRPC server,
and the daemon `pivot_root`s its own process into that Session root. The local Docker validation prototype therefore uses
N sandbox-bearing, HOT Session slots = N daemon containers (≈5.8 MiB each, one shared image) driven by ONE runtime
process. `data-a` and `data-b` deliberately belong to the same Agent and prove that Agent identity is not
the execution cardinality. Production distributes N sandbox-bearing, HOT Sessions across multiple Runtime processes and
sandbox hosts; the 5,000-slot peak is never a one-Node-process claim.
`demo/fleet.json` is the local Docker validation placement and explicit publication input. Stable `agentKey` and `sessionKey`
values are resolved only by `make fleet-provision`; that command captures source bytes, publishes immutable
Tool/Skill versions and Agent configuration, then writes an owner-only completed binding with Agent/Session
IDs, exact config version/digest and resolved bundle digest. `fleet-up` cannot create product objects or
silently choose a newer configuration. Runtime startup does not reread the Tool/Skill source directories:
it resolves the completed binding and verifies/materializes the exact read-only Skill projection mounted in
the sandbox. An owner-only SQLite authority is the source of current route generation and durable local-validation
Transcript state. Each Session gets its own random route capability, writable workspace, daemon, network
namespace, and **browser origin**. Panes are separated by the same-origin policy, not by an escaper.
This separation prevents mutable execution-state contamination; it is not a confidentiality boundary inside
one Agent. Cross-Session files or artifacts must move through an explicit, versioned, authorized and audited
Git, artifact-store or control-plane channel, never through a shared writable directory. Sandbox restoration
hydrates the current allowed configuration and Workspace; Runtime restores conversation context separately
from the control-plane Transcript, which is never mounted into the sandbox.

The historical `make web` path implemented a narrow **MARKERLESS LOCAL DEV PREVIEW** over the
Registry/Admin v12 local kernel plus Decision #55's bounded model-only sidecar. It creates fresh disposable
Registry and message databases and a synthetic identity on every run, prints a boot-scoped control-token
URL, and can exercise the real Agent → grant → Tool/Skill → configuration → Web conversation → Session
metadata chain plus messages for an eligible zero-Tool/zero-Skill Session. It requires `CRS_API_KEY` plus
`AGENT_MODEL_PROFILE_ID`, `CRS_BASE_URL`, `AGENT_MODEL`, and `AGENT_EFFORT` in the process environment. The
four profile values are non-secret deployment facts; no credential is stored in either preview database or
sent to the browser.
It needs no running Fleet. The default listener is the exact loopback address. To test from another Tailnet
machine:

```bash
WEB_BIND_IP="$(tailscale ip -4)" make web
```

`WEB_BIND_IP` accepts only an exact IPv4 literal in loopback or CGNAT `100.64.0.0/10`; wildcard, hostname,
ordinary LAN, and public binds fail closed. This range check does not prove that an address belongs to
Tailscale, which is why the command above obtains it from the local `tailscale` CLI and the operating system
must also confirm that it is assigned locally. Tailnet ACLs remain the ingress boundary, and the boot token
remains required by every API route. The preview uses HTTP only on that private path; it is not a public TLS
or production-login surface. The process automatically closes its listener when the synthetic identity
expires within 15 minutes; restart `make web` for another clean run. `Ctrl-C`/`SIGINT` and `SIGTERM` enter the
same bounded shutdown path. On success, the message service durably fences active Turns before canceling provider
work and before the Registry preview closes; a fence or cleanup failure is reported with exit code 1 rather than
being labelled a clean shutdown.

“创建完整样例链”是一个开发夹具，不是一个原子事务：它依次执行 16 次 durable v12 commit。若页面报告
`SCENARIO_PARTIAL_FAILURE` 或 `COMMIT_OUTCOME_UNKNOWN`，部分事实可能已存在，禁止盲目重试；请检查启动时
打印并保留的数据库，或重新启动一个全新的预览。任何 mutation 的网络中断或超时也可能发生在 durable
commit 之后，同样应先读取现有事实或重开干净预览。`REGISTRY_WEB_PREVIEW_STATE_ROOT` 可显式指定这些运行目录
的父目录。默认由操作系统选择一个新端口，避免复用浏览器中可能残留状态的旧 origin；如 Tailnet ACL
限定端口，可用 `WEB_PORT=8787` 显式固定。正常关闭，以及已创建数据库之后发生的启动失败，都会在
错误或启动日志中报告并保留权限收紧的数据库供检查；预览不会迁移、修复或覆盖它。

This preview implements only Decision #55's bounded, model-only message path: 8 KiB user text, at most
256 KiB assistant text, one active provider task per Session/four globally, and a 1 MiB disposable
Transcript limit that reserves the full assistant allowance before admitting the user message. Prepared
handles, stream subscribers, and per-subscriber SSE backlogs are also finite; there is no message queue.
It does **not** implement the product prompt/message/resume/tree path, Fleet route/Turn authority, Workspace,
OIDC/cookies, either final publication marker, migration, or repair. It never executes a Tool or reaches a
Sandbox. The paths printed at startup are retained evidence for that one disposable process, not a
persistent or production control plane. Historical Decision #55 automated evidence was green (not
revalidated on this checkout): message 55/55, frontend
25/25, integrated Web 17/17, Registry/Admin mainline 159/159, Registry aggregate 94/94, and production-runtime
15/15, plus typecheck, deterministic production build, and zero-vulnerability dependency audits, all with
zero skip/todo. The browser controller reported no connected browser instance, so the real same-origin visual
journey and a second-machine Tailnet journey remain unrecorded and full Decision #55 qualification is withheld.

The historical Fleet shell remains pre-#45 mechanism evidence: it is a tab strip over N iframes. Every pane is created at load and **none is ever destroyed**;
switching toggles a class, so a hidden Session pane keeps its document, its `EventSource` and its scroll position
and goes on streaming into a pane that is already rendered when you come back. Because the shell cannot
read a pane (different origin, no CORS header — the isolation doing its job), the "working" indicator on
an inactive tab comes from the shell's **own** server, which holds every slot: `/agents` carries `busy`,
an in-memory UX mirror rather than serialization authority. SQLite's one-RUNNING-mutation constraint
decides TURN/ADMIN exclusion. Liveness deliberately stays out of the shell — each pane
measures its own daemon per request.

`make fleet-isolation` measures containment rather than asserting it: every slot plants a random nonce,
then every slot is asked what it can see as the tenant, as root over the RPC path, and through
`/proc/<pid>/root`. The diagonal is the positive control. `make fleet-isolation-alias` points every slot
at one daemon and **must fail** — a matrix that has never gone red is not a gate.

The current Docker validation prototype also structurally isolates tenant-created **IP** sockets. Stage 1 binds the management
listener and passes its fd into a child with a fresh network namespace; only loopback is brought up. The
mount-only negative control reaches the parent listener, same-Session loopback and the inherited listener
are positive controls, and all 12 ordered peer probes return exact `ENETUNREACH`. This says nothing about
production AF_VSOCK: O10 is still open. Random per-Session-generation route tokens make a wrong or stale
route fail loudly; authentication is depth, not a boundary. Fleet Web persists provisional Transcript rows
under a TURN/ADMIN lease and publishes them only through the final SQLite transaction. Stage 03 replaces the
synthetic Workspace pointer with a real local generation-owned restore bundle and exact `READY` candidate;
the same final transaction publishes its pointer with Transcript state. Docker is paused/frozen across
capture and retirement, and the single-node backup couples a bounded SQLite snapshot to verified immutable
Workspace bytes. This proves a functional-preview mechanism, not Postgres, production object storage/CAS,
Firecracker lifecycle or an effect broker. See decisions #26, #29, #30 and #32.

Note that `make all` ends with `fleet-gate`, which starts and then **removes** the fleet — run
`make fleet-up` again before going back to the browser.

## Layout

```
proto/agentenv.proto     the ONLY thing the two sides share
daemon/                  Go: the guest daemon. Linux-only by design.
  resolve_linux.go         openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS) + dirfd-relative ops
  namespace_linux.go       re-exec into fresh mount/IP net ns, inherit listener, then pivot_root
  tenant_exec_linux.go     no_new_privs + empty capabilities + non-root tenant exec helper
  server.go                13 wire handlers
  gateb_linux_test.go      experiment E1, executed
  namespace_linux_test.go  the containment test Shell.exec actually has to pass
  execenv_linux.go         the allowlist -- os.Environ() must never reach tenant code
  auth_linux.go            per-Session RPC token: depth for historical TCP and guest-local vsock reachability (#24)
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
  src/web.ts               markerless Registry/Admin v12 developer-preview entry + signal ownership
  src/registry-web-*       exact-IP/token/Origin HTTP adapter and React 19 + assistant-ui preview UI
  src/fleet-server.ts + ui.html testable N-slot node:http + SSE server, zero new dependencies
  src/fleet.html           the shell page: tabs over N iframes, one ORIGIN per Session slot
  src/fleet.ts             placement/provision input + immutable binding + slot lifecycle
  src/rig-product-bootstrap.ts explicit local product publication/authorization composition
  src/resolved-agent-assets.ts bounded source capture + verified immutable Skill projection
  src/deployment-model-profile.ts trusted fixed model profile and audit digest
  src/platform/            SQLite Agent/Session registry, config/assets, identity and Web policy
  src/control-plane-authority.ts owner-only SQLite route/Turn transaction authority (#30)
  src/fenced-session-storage.ts pi storage adapter requiring an ambient TURN/ADMIN lease
  src/authority-session-backend.ts immutable Session-bound storage/authority bridge
  src/session-route-env.ts branded route-to-channel factory; unsafe assembly exists only for tests
  src/fleet-isolation.ts   the N x N nonce matrix, its positive and its negative control
  src/fleet-route-rotation.ts exact fleet-up ensure + fail-closed, zero-mutation rotate-refusal gate
  src/fleet-lifecycle-check.ts removed-slot and ownership negative controls
  src/*authority*.test.ts  multi-process, storage, Fleet, HTTP/SSE and real-Harness O12 gates
  src/fleet-server-shutdown*.ts real SIGTERM/SIGKILL lifecycle gates
  src/workspace-bundle.ts deterministic bounded Workspace bundle + all-or-nothing hydrate
  src/workspace-bundle-store.ts owner-only generation-owned immutable local bytes
  src/workspace-durability-service.ts capture/publish/restore/expiry/whole-object GC
  src/workspace-backup.ts maintenance-fenced SQLite + Workspace backup/offline restore
  src/docker-workspace-controller.ts exact-container pause/freeze and retirement barrier
  src/*workspace*.test.ts current local and Docker durability gates
  src/manifest-tools.ts    tools declared as JSON. DATA, never code -- decision #25.1
  src/control-plane-env.ts legacy standalone manifest-check adapter; not product Web authority
  src/manifest-check.ts    81 assertions, incl. 20 metacharacters through the guest's real sh
demo/                    trusted rig source consumed only by explicit provisioning
  fleet.json               stable rig keys/ports plus Tool/Skill publication sources and prompt
  kits/<kit>/tools/*.json  declarative manifests captured into immutable Registry versions
  kits/<kit>/skills/       captured into immutable versions; resolved projection mounts at /skills
                           three kits -- data / search / text. data-a and data-b deliberately
                           share the data Agent kit while retaining separate Session state;
                           search and text remain different Agent configurations.
  src/mux.ts               skeleton gate 3: marginal cost of a multiplexed session
  src/latency.ts           a first cut at E2's latency half
```

## What it proves

| | |
|---|---|
| **The seam works with zero pi changes** | `const env: ExecutionEnv = new VsockExecutionEnv(...)` typechecks. pi has 18 interface members; `tsc` fails the moment any signature drifts. |
| **Gate B holds** | Escapes, `..` traversal, tenant-planted absolute symlinks and the real `nd_jump_link` `/proc` magic links (`/proc/<pid>/{root,cwd,exe,fd/*}`) are all refused. **Ordinary `/proc` paths are not, and should not be** — under `-root /` that `/proc` is the session's own (decision #23). Legitimate `node_modules/.bin` and venv chains resolve. |
| **`Shell.exec` is contained** | `cat /host-only/secret.txt` and another session's workspace both fail *through `/bin/sh`*, which never touches the RPC layer. This is the property the skeleton did not have until the mount namespace landed. |
| **Tenant code is unprivileged** | `id -u` ≠ 0 in-guest; `NoNewPrivs=1`; inheritable/permitted/effective/bounding/ambient capabilities are all zero; supplementary groups are cleared; writable mounts are `nosuid,nodev`; a setuid canary stays tenant. Isolated boot rejects uid/gid 0. |
| **Adjudication C is right** | `RESOLVE_BENEATH` → `EXDEV` on an absolute symlink, measured. |
| **Adjudication D is implemented** | `kill -9 $$` reports **137**, not pi's current `0`. |
| **The traps are pinned** | Trap 1 (bare `\r` splitting) and trap 2 (FIFOs dropped from `listDir`) both have tests. |
| **Multiplexing pays** | Concurrent `AgentHarness` instances, each with its own channel and session, each completing a real turn: **244–294 KB marginal per session** across 5 runs against a 5 MB gate, measured with `--expose-gc` (~380 KB without it — the bench says so, and an earlier "388 KB" here was one such un-collected run). Publish the range: a single three-digit figure from one run of this bench is over-precise. Decision #1 holds. |
| **Agent configuration is an immutable execution fact** | `[R]` The pre-#45 validation adapter publishes idempotent Tool/Skill/config versions and binding v2 pins config version/digest plus resolved bundle digest. It proved source-deletion/tamper and immutable-projection mechanisms for those bytes only. Fresh v12 rejects that binding/config-revision interface; final binding-v4/C composition is absent and receives zero Session/Fleet/Web usability or Stage 04 credit. |
| **A real legacy validation turn runs end to end** | Through a faux provider, so no credentials: prompt → `write` tool → `bash` tool → response, with every filesystem operation crossing the wire. This does not make the accepted final-v12 product path usable. |
| **Concurrent Sessions do not share mutable execution state** | Four Session sandboxes, including two belonging to one Agent, × 3 probes = **48/48 cells clean**. The diagonal is a positive control and deliberate one-daemon aliasing produces 18 findings. All 12 peer-IP probes are `ENETUNREACH`; current/peer/stale route credentials have explicit local controls. A direct route-current predicate is predicate evidence only, not HTTP/SSE or slow-body admission evidence; durable explicit rotation remains unimplemented. |
| **Covered stale-Turn orderings cannot publish current state** | SQLite serializes cross-process admission; `FencedSessionStorage` keeps entries pending; in the covered SQLite orderings, final Transcript plus an exact functional-preview `READY` Workspace candidate pointer and synthetic outbox metadata publication is one transaction. A test-only unsafe separated-check/write adapter visibly publishes an old-generation entry under a new current route, while the real transaction rejects the same ordering. The dated pre-#45 Stage 04 snapshot had 10/10 local Web schedules, including a never-settling provider, bounded abort-wins, a finish-first commit barrier, terminal SSE/poison and cleanup observability, plus four named daemon schedules. This is historical mechanism/schedule evidence with zero final-target composition or Stage 04 credit. Production process reaping, object storage/CAS, effects/idempotency, durable explicit rotation and Postgres/cross-host gates remain open. |
| **Workspace survives covered compute replacement** | The functional-preview path captures a deterministic per-generation bundle while the exact Docker container is frozen, commits immutable local bytes before `READY`, publishes Transcript plus pointer atomically, removes old compute, and hydrates the same files into replacement compute. Expiry preserves Session/Transcript and whole-object GC retains tombstones. A maintenance-fenced backup restores SQLite plus every current/`READY` object into a clean root and rotates the deployment epoch. This is not Firecracker, production object storage, distributed backup or scale evidence. |
| **Fleet lifecycle fails closed in covered local Docker schedules** | Duplicate `(Agent, Session)` is rejected; deleting a slot retires its labeled container; an unrelated same-name container is preserved; UDS cleanup owns the inode it removes. The historical pre-#45 full fleet gate and dedicated crash matrix covered exact ensure, hard-loss recovery, cleanup ownership and four named SIGKILL windows. The corrected v11 ordering gates, isolated schema-v12 structure, and scope-claim recovery have exact historical Fable 5/high PASS results for their reviewed bytes, but provide zero final-#45 composition or Stage 04 credit. Final #45 DDL/composition, mandatory slice reviews, durable explicit rotation application wiring, full v12 publication, Firecracker, multi-host controller recovery and the final integrated Fable 5/high review remain open. |
| **The panes are separated by the browser, not by care** | Each Session console has its own origin and every data/mutation route needs a boot-scoped control token. Missing, forged, cross-scope and misplaced-query tokens are executable negative controls. The historical stored-XSS payload now renders as inert text; CSP and Origin remain depth. |

## What it deliberately is not

No production/HA control plane, no brokered egress or credential-projection mechanism, no production object-storage/CAS lifecycle, no complete
lazy/idle lifecycle controller, no resource quotas, no Firecracker, and no production custom-tenant-code
channel. The checked-in generation-owned filesystem store, SQLite backup and Docker quiescence path are
functional-preview evidence only. The transport is TCP or a plain UDS. Production RPC must be authenticated
and Session-fenced, but the final host/guest connection direction, guest listener versus dial-out shape and
AF_VSOCK tenant denial remain `[U]` under O10. `dialer.ts` exists as a seam rather than an inline
`grpc.Client`.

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
