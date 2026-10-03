# skeleton — the walking skeleton

The thinnest thing that punches through the entire boundary: pi's `ExecutionEnv`
implemented over gRPC against a Go daemon holding a real Linux kernel.

**Status: running.** 71/71 conformance assertions green under the isolated configuration (58/58 flat),
7/7 Gate B tests (17/17 for the whole `make gateb` target), 26/26 session-isolation checks,
119/119 path-policy checks, 81/81 manifest + control-plane checks, 27/27 cross-session isolation
cells over a 3-sandbox fleet (plus its aliased negative control), gate 3 at 244–294 KB/session
against a 5 MB gate.

## MVP: sandboxed agents in a browser

```bash
export CRS_API_KEY=...                   # read from the environment only, never stored
make up                                  # builds the sandbox image, starts the platform
WEB_BIND_IP=$(tailscale ip -4) make up   # the same, reachable from your other Tailnet devices
```

The sandbox engine follows the host: **Firecracker microVMs on Linux** (the target engine; needs
read/write `/dev/kvm`, no root, no Docker — `make up` installs the pinned VMM and kernel into
`~/.local/opt/firecracker` and rebuilds the rootfs), **Docker containers on macOS** (development only).
`SANDBOX_ENGINE=docker|firecracker` overrides. On Firecracker each Session is one 1-vCPU microVM
(`FC_MEM_MIB`, default 256) with its workspace as an ext4 image under `$AGENT_PLATFORM_STATE_DIR/sandboxes/`
and **no network device**.

Lifecycle: a session's sandbox stops after `IDLE_STOP_MINUTES` (default 30) without activity and starts
again (a few seconds) on the next message, file action or **Wake**; its files and conversation are kept and
the model keeps its context. A restarted platform brings every session back asleep. At most
`MAX_RUNNING_SANDBOXES` (default 20) run at once — the least recently used idle one makes room — and each
person may own `MAX_SESSIONS_PER_USER` (default 10) sessions. Each session needs one port of `SESSION_PORTS` (default
20000-20999), so that range is the platform's session capacity.

Long conversations: before and after every turn, if the context nears the model's window
(`AGENT_CONTEXT_WINDOW`, default 272000), older turns are summarized for the model and recent ones kept
verbatim; the pane and the transcript keep the full history.

Running it for a team (Linux): `deploy/install-service.sh` installs a systemd **user** service and a daily
backup timer; put settings in `~/.config/agent-platform/platform.env` (`CRS_API_KEY_COMMAND` prints the key
from wherever it already lives), then `systemctl --user enable --now agent-platform
agent-platform-backup.timer`. The service restarts on failure; a crash leaves VMs running and the restarted
platform stops them gracefully; logs are in `journalctl --user -u agent-platform` (the operator token is
never logged). Backups go to `~/agent-platform-backups/<UTC time>/` (control plane, transcripts and
reflink snapshots of every workspace, SHA-256 manifest, newest 14 kept, optional `BACKUP_RSYNC_DEST`).
Restore: stop the service, `deploy/restore.sh <backup> <empty dir>` (verifies every checksum first), point
`AGENT_PLATFORM_STATE_DIR` at it or move it into place, start.

Files: the pane's **Upload** button puts files into the folder being viewed (50 MiB each) and every file
has a download link; both are limited to `/workspace`.

Network (Firecracker): the VM still has no NIC. Tools reach HTTPS **only** through the platform's
per-Session proxy (`HTTPS_PROXY` is set), port 443 only, to the domains in the template's `egress` list
(the demo's data and search kits allow PyPI, npm and GitHub; the text kit has none). The host resolves
every name and refuses non-public answers; each decision is appended to
`sandboxes/<session>/egress.log`. If the host's resolver is a fake-IP proxy (clash fake-ip answers from
198.18.0.0/15), set `EGRESS_FAKE_IP_CIDR=198.18.0.0/15` when starting the platform.

**People.** On a Tailscale bind, everyone is identified by their Tailscale login (`tailscale whois` on
the connecting address) and must be invited: start the first time with `PLATFORM_ADMINS=you@example.com`,
then use **Users** to invite members or admins. Members see and drive only their own sessions and the
Agents whose access list names them (or `*`); admins manage Agents, people and every session. Each prompt
records who sent it in the transcript. The operator login URL (access token in
`$AGENT_PLATFORM_STATE_DIR/access-token`; printed only to a terminal, never to a log) is the operator's
break-glass admin and the only way in on a loopback bind. **Agents**
(top right) creates and edits Agents — name, kit (tools + skills from `demo/kits/`), model (from
`AGENT_MODELS`, comma-separated; `AGENT_MODEL` is always included), effort, network allowlist and
instructions; each save is a new version. Then pick an Agent and press **New session**. Each Session gets its own sandbox container, its own Docker
volume for `/workspace`, its own transcript file on the host and its own browser origin. Stop the server
with Ctrl-C and start it again: every Session comes back with its files and its conversation, and the
model still sees the earlier turns. The × on a tab deletes the Session, its workspace and its transcript.

| Where | What |
|---|---|
| `demo/templates.json` | seed Agents for an empty store (kit, prompt, optional model/effort/egress) |
| `$AGENT_PLATFORM_STATE_DIR/agents.json` | the Agents, every version kept; edited in the UI |
| `$AGENT_PLATFORM_STATE_DIR/users.json` | invited logins and roles; seeded once from `PLATFORM_ADMINS` |
| `$AGENT_PLATFORM_STATE_DIR` (default `~/.agent-platform-mvp`) | `sessions.json`, `transcripts/*.jsonl`, `access-token`, `token-seed` — all owner-only, never mounted into a sandbox |
| `sandboxes/<session>/workspace.ext4` (Firecracker) or Docker volume `agentenv-ws-<session>` | that Session's `/workspace` |
| `CRS_BASE_URL`, `AGENT_MODEL`, `AGENT_EFFORT`, `WEB_PORT` | model relay and defaults; shell on 8787, Sessions on 8788+ |

Known limits of this MVP: no jailer yet (VMMs run as the platform user, not in a per-VM chroot/uid);
egress is HTTPS-only and allowlisted per template (no plain HTTP, no other ports); on Docker the sandboxes are
**not** isolated from each other's network; plain HTTP inside the tailnet, so bind only to loopback or Tailscale (anything else is
refused); sessions belong to one person (no shared sessions yet).

```bash
make e2e            # real sandboxes + faux model: access, isolation, upload/download, egress, restart, delete
make fleet-isolation        # N x N nonce matrix against the RUNNING platform (>= 2 Sessions)
make fleet-isolation-alias  # its negative control: must FAIL
cd runtime && npm test      # state + transcript storage unit tests

make console        # hands on the sandbox: you are the agent (no credentials needed)
make agent          # a live model driving pi's harness into one guest, in a terminal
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
make all            # all of the automated gates above
```

### Sessions, in one paragraph

A daemon is **one session for the life of the process** — `-session-dir` never reaches the gRPC server,
and the daemon `pivot_root`s its own process into that session root. So N Sessions is N daemon
containers driven by ONE runtime process. The container is disposable; the Session's volume, record and
transcript are not, which is what makes restart and resume work. Each Session's pane is its own **browser
origin** — panes are separated by the same-origin policy, not by an escaper — and every POST must carry
the pane's own Origin, so one pane cannot drive another even though the login cookie is host-wide.
Daemon ports are always loopback-only, and each daemon's token is an HMAC of the Session id under a
per-install secret, so a sandbox cannot compute a neighbour's token. That is depth, not the boundary:
the network between sandboxes is still open (decision #26).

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
  src/web.ts               entry point: environment + real model provider -> startPlatform
  src/server.ts + ui.html  the platform: Session lifecycle, auth, one listener/ORIGIN per Session
  src/fleet.html           the shell page: tabs over N iframes, New session / delete
  src/agents.ts            AgentStore: versioned Agents, kits, validation, access lists
  src/users.ts             UserStore: invited logins and roles
  src/identity.ts          Tailscale whois peer identity; operator token
  src/templates.ts         seed Agents and the resolved AgentTemplate shape
  src/sandbox.ts           SandboxEngine: Firecracker microVM (Linux) / Docker (macOS); HMAC tokens
  src/egress.ts            per-Session HTTPS CONNECT proxy: allowlist, public-address check, audit
firecracker/             install.sh (pinned VMM + kernel), build-rootfs.sh (rootless), agent-init (PID 1)
  src/state.ts             Session registry, secrets, transcript paths (host, owner-only)
  src/transcript-fs.ts     the ONLY filesystem a transcript is written through (never the sandbox)
  src/platform.e2e.test.ts create / isolate / restart / delete over real Docker, faux model
  src/fleet-isolation.ts   the N x N nonce matrix, its positive and its negative control
  src/manifest-tools.ts    tools declared as JSON. DATA, never code -- decision #25.1
  src/control-plane-env.ts read-only host env that speaks GUEST paths; exec() always refuses
  src/manifest-check.ts    81 assertions, incl. 20 metacharacters through the guest's real sh
demo/                    what the control plane would render, as files you can edit
  templates.json           Agent templates: tool dir, skill dir, model, prompt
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
