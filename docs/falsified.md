# Falsified mechanisms

Things that were proposed, looked correct, and **were tested and found not to work**. Kept so they are
not re-proposed. Most were falsified by executing the attack, not by reasoning about it.

Every entry here cost real time to discover. Read this before proposing an isolation mechanism.

---

## Configuration cannot police an agent that can write configuration

**hermes managed scope is not agent-proof.** Writing `HERMES_MANAGED_DIR=<attacker dir>` — or just
`PYTEST_CURRENT_TEST=x` — into the agent's own `~/.hermes/.env` defeats it. `hermes_cli/env_loader.py:313-314`
loads that file with `override=True` and **no key allowlist**. Baking the variable into the image does
not help. It is also privilege escalation: the agent then owns the top config tier.

**`agent.disabled_toolsets` is schema-only.** `tools/registry.py:613-625` `dispatch` has no allowlist
check, so a model induced to emit a disabled tool name still executes it. Disabling a toolset only
subtracts from the tool *definition* list (`model_tools.py:398-436`).

**pi's own sandbox example fails open and reads policy from a writable path.**
`examples/extensions/sandbox/index.ts:79-130,281-284` loads its policy from `<cwd>/.pi/sandbox.json` —
inside the workspace the agent controls — and fails open.

> **The general rule these three share:** policy read from anywhere the agent can write is not policy.
> Every mechanism in this project must read authority from the control plane only.

---

## Isolation that evaporated on the actual hardware (macOS + OrbStack)

- **Cross-container network isolation is broken.** OrbStack injects `-A DOCKER-USER -j ACCEPT`; a
  cross-network leak was reproduced by real IP. Neither "publish no ports" nor `internal: true` helps.
  This is historical evidence against Docker-network configuration as a boundary; #29 therefore puts
  tenant-created sockets in a fresh Session `CLONE_NEWNET` namespace instead. Its positive/negative
  controls are independent of OrbStack's bridge and firewall rules.
- **iptables-based pre-flight checks FALSE-PASS on macOS** — there are no host iptables at all; the
  chains live inside the OrbStack VM. A check that cannot fail is worse than no check.
- **Host-UID DAC separation is void.** A `0600` file owned by uid 10000 was read from macOS as uid 501
  **without sudo**, via OrbStack's `~/OrbStack` mirror.

---

## Design positions that were reversed

**"The runtime belongs inside the sandbox" (design v6).** Rested on "pi's CLI and harness are disjoint
stacks, therefore pi is unusable." The disjointness is true; the conclusion was wrong — the harness half
is precisely what makes runtime-outside work. See decisions #1, #2.

**"AgentHarness shipping zero tools is a weakness."** It is an asset: zero built-in host-escape paths.

**"FastClaw already implements the per-agent durable store."** It does not.
`internal/workspace/localfs.go:63-74` (`scopeDir`) keys the durable store on the full
`(agent, project, session)` tuple. FastClaw is session-scoped at *both* layers by default.

**"Per-session cwd isolation exists on the docker backend."** It exists on **zero** backends.
`docker_executor.go:90/111/123/131` passes the literal `"/workspace"` on every call, exactly like
`e2b_executor.go:449` and `boxlite_executor.go:429`. The `(projectID, sessionID)` workdir logic at
`docker_executor.go:276` is computed and then discarded.

**"Enforce channel visibility in the search predicate."** Imports the interaction application's model
into the platform's authorization layer, and makes search and resume able to disagree. Reversed by
decision #5.

**"Per-person OS accounts."** Rejected at 1000s of users.

**"Static docker-compose, one service per instance."** Correct at tens of instances; does not survive
the scale change.

---

## FastClaw is a reference, not a base

`go test -race` produced **8 real data races** at exactly this project's workload:

- One mutable `tools.Registry` per agent (`loop.go:39`) is rewritten per turn with unsynchronized field
  assignments (`registry.go:404,566,586,614`). The comment at `loop.go:185-187` claims the gateway
  serializes per-agent turns — **it does not**; `routing.go:23-25` keys the queue per conversation.
  The racing fields include `callerIsAdmin`. **That is privilege escalation.**
- `agent.Manager` has **no mutex at all**: `manager.go:322-324` reads the map unguarded while `:297`
  and `:310-318` write it. In Go that is a process-fatal `concurrent map read and map write` — it kills
  every tenant sharing the process.
- The team path **bypasses the queue entirely**: `handlers_team_chat.go:194-198` spawns a goroutine per
  HTTP request. And `:197` passes `TeamID` into the `projectIDHint` slot, so every team session takes
  the maximum-sharing path.
- Docker idle-eviction has an **unbounded directory-nesting bug** (`lifecycle.go:178-187`) that deepens
  by one level per eviction cycle — storage exhaustion under continuous eviction.
- A **second** false invariant comment sits on the public `ExecutorPool` interface (`executor.go:33-40`).

The reusable asset is FastClaw's **schema and read-path design**, plus its explicit
private / shared-by-design / delegated classification (`database.go:3214,:3231-3234` vs
`memory_store_adapter.go:48-52`). If forking, fix per-turn state with an immutable `TurnContext` threaded
through the call chain — **not** a per-agent lock, which would delete the required concurrency — with
`go test -race` on a two-chat concurrent test as the acceptance gate.

---

## Cross-session search: neither reference implementation scopes anything

**hermes**, on four independent counts:

- `hermes_state.py:5443-5453` — `search_messages` has **no parameter that could carry an owner**. The
  SQL at `:5552` joins `sessions s` but the SELECT list `:5539-5549` never takes `s.user_id`.
- **Three** independent unscoped query paths: FTS5 (`:5538-5556`), trigram CJK (`:5610-5628`), LIKE
  fallback (`:5666-5677`). Patching the first leaves Chinese queries wide open.
- **Two** cross-profile paths: `session_search_tool.py:659-664` parses a profile prefix out of the
  session-id string and adopts it, then `:669-676` switches DB **and sets `current_session_id = None`**,
  disabling the only guard. `profile` is also a model-fillable schema property (`:885-893`).
- **It can never be retrofitted.** `sessions.user_id` is NULL for most rows (`run_agent.py:619` passes
  `user_id=None`) and the upsert's COALESCE backfill (`hermes_state.py:1976-1991`) covers model,
  session_key, chat_id, chat_type, thread_id, parent, cwd and profile_name — **everything except
  `user_id`**. Adding `AND user_id = ?` returns empty for all CLI sessions; `OR user_id IS NULL` fails
  open.

> **This is why non-null author attribution is a hard constraint learned from evidence, not a preference.
> Attribution added after launch cannot be backfilled. Decision #41 refines its carrier: fresh v12 retains
> it on the exact ownerless Transcript Action parent instead of duplicating `author_actor_id` on every
> physical entry.**

**FastClaw:** `internal/store/fts.go:85-103` `Search(query, limit)` emits
`WHERE messages_fts MATCH ? ORDER BY rank LIMIT ?`. `agent_id` and `chat_id` are indexed, selected, and
printed to the model — and never filtered. Currently unwired (`loop.go:315` passes no searcher), i.e.
loaded but the trigger is not pulled.

---

## Prompt-injection detection is not a boundary

Measured, independently, repeatedly:

- `protectai/deberta-v3-base-prompt-injection` v2: **21.7% recall** (~78% false negatives), 0.569 AUC
  (arXiv 2502.15427). A well-trained DeBERTa drops 97.8% → **53.3% precision** out-of-distribution —
  and production traffic *is* out-of-distribution.
- Adaptive attacks: **all eight** defenses tested exceeded 50% ASR (arXiv 2503.00061); a fine-tuned
  detector fell 61% → **1–10%** with an adversarial suffix appended.
- *The Attacker Moves Second* (OpenAI + Anthropic + GDM, 2025): 12 published defenses; a 500-person
  human red team reached **100%**.
- Character injection and emoji smuggling: **up to 100% evasion** against six production systems
  including Azure Prompt Shield and Meta Prompt Guard (arXiv 2504.11168).
- It fails both ways — guards drop to ~60% accuracy (near random) on benign text containing trigger-ish
  words (InjecGuard, arXiv 2410.22770).

**Therefore:** the audit spine is first and load-bearing; a detector is fourth and is telemetry — useful
for cheap triage over the audit log and for rate-limiting, never a gate that lets something dangerous
through when bypassed. Structural controls (taint + exit gating) do the work.

---

## Small traps that will cost a day each

- **`nodejs.ts:389` reports `exitCode: 0` for signal-killed processes.** Reproduced:
  `exec('echo hello; kill -9 $$')` returns ok / exitCode 0. In shared sandboxes the OOM killer fires
  constantly and **the model will be told the command succeeded.**
- **`display: false` is not context exclusion.** `session.ts:102-112` forwards `display` to
  `createCustomMessage`, but `messages.ts:133-140` `case "custom"` converts the entry to a `role:"user"`
  LLM message **without checking it** — while the adjacent `case "bashExecution"` (`:124-127`) *does*
  honour `excludeFromContext`.
- **`setActiveTools` cannot gate a tainted turn.** `createTurnState()` snapshots `activeTools` once
  (`agent-harness.ts:327-329`, used at `:362`); a mid-turn change is a no-op — failing exactly when
  it is needed.
- **`node --permission` leaves `process.env` fully readable**, and `worker_threads` is denied too
  (needs `--allow-worker`). It stops code execution; it does nothing about credential theft.
- **`pi-ai` reads `/proc/self/environ` directly** (`dist/env-api-keys.js:38-39`), so scrubbing
  `process.env` at runtime does not hide the startup environment. Credentials must be passed per
  session and never live in the process environment.
- **`pi-ai` obfuscates its node-builtin loads** via `import(specifier)` and `"node:" + "fs"` to survive
  browser bundling. A naive `grep 'from "node:"'` regression test will never match — lint the resolved
  import graph, not the source text.
- **OAuth binds fixed ports** — `anthropic.ts:157` → 53692, `openai-codex.ts:369` → 1455. Two tenants
  authenticating concurrently means `EADDRINUSE` at best and **one tenant's authorization code delivered
  to another tenant's callback server** at worst.
- **`cleanupSessionResources()` and friends default to fleet-wide** when the sessionId is omitted
  (`ai/src/session-resources.ts:12`, `api/openai-codex-responses.ts:831,852`).
- **`env-api-keys.ts:14-24` fires three floating promises with no `.catch()` at import time.** Under
  Node ≥15 defaults, one unhandled rejection takes down every tenant in the process.
- **`getPathToRoot` is O(n²)** via `path.unshift()` (`jsonl-storage.ts:296-309`) — measured **4.24 ms**
  of synchronous event-loop block per iteration at 10k entries, blocking *every* tenant.
- **Corpus allow-lists are not isolation.** Microsoft positions Restricted SharePoint Search explicitly
  as a temporary, non-security-boundary corpus suppressor, now being retired for Restricted Content
  Discovery, with the stated real fix being the underlying ACLs.

## Executed against the skeleton (2026-07-30)

- **`unshare(CLONE_NEWNS)` from a Go process does not isolate the process.** `[V]` Measured in a
  container on kernel 7.0.11: the calling thread moved to the new mount namespace and **four sibling
  threads did not**; of six shells forked afterwards, **four were blind to the namespace's mounts**.
  `unshare` allocates a new `nsproxy` for the *calling task only*, and Go is multi-threaded before
  `main()` runs, so `os/exec` forks into whichever namespace the current thread happens to hold.
  `runtime.LockOSThread()` does **not** fix it — it pins the calling goroutine, not the thread that
  later forks. **The failure mode is a PASS:** the first isolation run of the skeleton was fully green
  by scheduling luck, and the identical code failed on the next run. The fix is
  `SysProcAttr.Unshareflags` at exec time (measured: 5 threads, 1 namespace, 0/30 children blind),
  which is why runc re-execs. Guarded at runtime by `assertSoleMountNamespace()`.
- **`/proc/self/environ` is not a magic link, and `RESOLVE_NO_MAGICLINKS` never blocked it.** `[V]`
  `proc_self_get_link` returns a generated *string*, so the resolver treats `/proc/self` as an ordinary
  symlink. Under `-root /workspace` the path was refused because there was no `proc` under the root —
  **path containment, mislabelled as magic-link refusal** in the first conformance suite. The real
  `nd_jump_link` magic links are `/proc/<pid>/{root,cwd,exe,fd/*}`, and those are refused.
- **A per-session mount namespace alone does not close `/proc/<pid>/root`.** `[V]` Measured: with
  `CAP_SYS_ADMIN` in-guest, `cat /proc/1/root/<host-path>` **read the host canary through the
  namespace**. The non-root execution boundary blocks it; #29 now makes that transition fail closed with
  `no_new_privs`, empty capabilities/groups, real/effective/saved uid/gid, and `nosuid,nodev`, rather than
  relying on the old bare uid drop. The same conclusion follows from CVE-2026-46695 in the other direction.
- **Runtime scrubbing of a process's own environment is not a mitigation.** `[V]` `/proc/<pid>/environ` is
  the region the kernel populated at `execve`; `Unsetenv` edits the process's own copy and leaves that
  region untouched. Measured in `TestUnsetenvDoesNotScrubProcEnviron`. This is the same mechanism as the
  `pi-ai` entry above, generalised: the only working rule is never to place the value there. An attempt to
  scrub the daemon's stage-handoff variables was written and deleted for exactly this reason — it would
  have been a control that reports as done and does nothing.
- **A tool-layer path policy cannot police `/proc` (or anything else) against `bash`.** `[V]` A command
  string cannot be path-checked, so `bash` reaches `/proc` whatever the file tools are told. Recorded
  because O9's option (a) was originally justified as "rely on tool-layer path policy", and that
  justification does not hold — non-negotiable #2 in a new place. The policy is still worth having, for
  lifecycle correctness (only `/workspace` is captured), which is a different claim.
  `[R]` **The example first given for this — "`bash("cat /proc/self/environ")` reaches exactly what
  `read("/proc/self/environ")` would" — is false, and only became false because of the fix.** `read` goes
  over RPC, where `/proc/self` is the **daemon** (uid 0, its own environment); `bash`'s `/proc/self` is the
  **tenant shell** (uid 65534, the allowlisted `tenantEnv` plus the session projection). Same path string,
  different inode, and they differ in exactly the material worth protecting. The containment claim stands;
  the equivalence claim was a plausible sentence nobody executed.
- **`mknod`'s mode argument is masked by the umask.** `[V]` `0666` landed as `0644` under the default `022`,
  so `/dev/null` was unwritable by the unprivileged tenant and `2>/dev/null` failed with "Permission
  denied" — a construct in almost every shell command a model writes. Fixed with an explicit `Chmod`;
  changing the process umask instead would leave per-process state for every later file creation to inherit.
- **A policy registered via pi's `subscribe()` gates nothing.** `[V]` `subscribe` listeners are stored under
  the wildcard key and consulted only by `emitOwn`/`emitAny`, while `tool_call` is emitted through
  `emitHook`'s type-keyed lookup (`agent-harness.ts:220-257`) — and subscriber return values are discarded
  regardless. It would pass every unit test and block nothing. The gate that works is
  `harness.on("tool_call", ...)`, and multiple handlers there are **last-non-undefined-wins with no early
  exit**, so a non-blocking handler must return `undefined` and never `{}`.
- **Docker's default seccomp profile returns `EPERM` for `pivot_root` even with `--cap-add SYS_ADMIN`.**
  A rig fact, not a design fact: a Firecracker guest has no such filter. Recorded because the error is
  indistinguishable from a missing capability.

### Second pass: attacking the skeleton after it was green (2026-07-30)

Same day, adversarial review of the code that had just passed. Every item below was green in CI first.

- **The never-throw invariant was violated by argument evaluation order, and a comment hid it.** `[V]`
  `VsockExecutionEnv.call` implements types.ts:257-258 with a `try/catch`, but the twelve methods called
  `this.abs(p)` and `toBuffer(content)` **in the argument list** — evaluated before `call` runs, outside
  its catch. `path.posix.normalize(42)` and `Buffer.from(42)` both throw `TypeError`, and because the
  methods are `async` the throw surfaced as a *rejected promise* rather than a `Result`. The class comment
  credited the invariant to a `guard` helper **that does not exist in the file**, which is what made the
  hole hard to see: a named enforcer reads as a checked one. Lesson worth keeping — *a comment naming a
  mechanism is a claim, and it decays the same way code does.*
- **protobufjs coerces a non-string into a string field with `String(value)`.** `[V]` Measured:
  `fileInfo(["/workspace"])` **opened `/workspace` and reported success**, and an object with a custom
  `toString` chose the path that was opened. Not an authority escalation (the model could send that string
  directly, and containment is `openat2` under the session root regardless) but the path recorded in the
  `FileError` and the transcript was the *object*, so a mislabelled read looked like a clean one. Refused
  once at the choke point rather than in twelve methods.
- **A naming convention forgot its own name.** `[V]` The path policy matched `path`, `cwd`, `file` and a
  camelCase `*Path` suffix, and was documented as "cannot be forgotten by a tool added later". It missed
  `file_path` — the most-copied file-tool argument name in the ecosystem — while snake_case is this
  project's own wire idiom. A convention removes the *registration* step, not the *knowing-the-rule* step,
  and claiming otherwise produced exactly the silently unpoliced tool it was chosen to prevent.
- **The policy refused every relative path, with a reason that was false.** `[V]` `read("notes.txt")` was
  blocked as "outside the session workspace", but `VsockExecutionEnv.abs` joins relatives onto `cwd`, so
  the daemon would have opened `/workspace/notes.txt`. **A refusal with a wrong reason is worse than no
  refusal:** the model's next move is an absolute path or `bash`, and `bash` is unpoliced.
- **Of the two harness construction sites in the repo, one had no policy installed.** `[V]` `mux.ts` built
  a fully-working, fully-unpoliced harness that was indistinguishable at runtime from a policed one — while
  the decision recording the policy claimed one registration covered every tool.
- **`maxLines: 0` disabled the line budget instead of enforcing it.** `[V]` The client sent 0, the daemon
  documents 0 as "unlimited" and truncates only for a positive value, so asking for zero lines read the
  whole file. The gap was a `!== undefined` check standing in for a `> 0` check.
- **A symlink defeats the policy in the WRITE direction too, which voids its stated justification.** `[V]`
  The limitation was written for reads only. `/workspace/scratch-link -> /tmp` also passes the lexical
  check on a write, and the bytes land outside the captured mount — the exact silent data loss the policy
  is justified by. And the first attempt to demonstrate this **pointed the link at `/etc` and concluded the
  write was contained**: it was not contained by the policy, `/etc` is `MS_RDONLY`. A probe that fails for
  the wrong reason reads as a passing control.
- **A published measurement was garbage-collector noise.** `[V]` Gate 3's "388 KB/session" reached both
  READMEs from a bench run without `--expose-gc`; re-measured, the same configuration is **244 KB**
  collected and **380 KB** un-collected. The verdict (pass, >13× headroom) was the same either way, which
  is precisely why nobody looked.
- **The daemon's own RPC endpoint was reachable from tenant code in the pre-#29 TCP rig.** `[V]`
  `nc -z 127.0.0.1 9090` from `Shell.exec` as uid 65534 connected. It was unauthenticated and resolved
  paths as root. Decision #24 authenticated it; #29 now puts tenant-created IP sockets in a fresh Session
  network namespace and the parent/peer probes are blocked. The independent AF_VSOCK finding below remains,
  so the production structural fix stays open as **O10**.
- **"Production uses vsock, not tcp" is not a containment argument — measured, not argued.** `[V]`
  `TestVsockLoopbackReachability`: a listener bound on `VMADDR_CID_ANY` is reachable from a *separate*
  guest-local process via `VMADDR_CID_LOCAL` — **as root and as uid 65534** — on kernel 7.0.11. The
  `vsock_loopback` driver (5.6+) serves it. A guest-side vsock listener is therefore exactly as reachable
  from inside the guest as a TCP one, and any design that leans on the transport to keep tenant code away
  from the daemon's API is leaning on nothing. Recorded because the plausible-sounding version of this
  ("vsock only goes host↔guest") is what a reviewer will propose next.
- **Docker's default seccomp profile returns EPERM for `socket(AF_VSOCK)`.** `[V]` The measurement above
  needed `--security-opt seccomp=unconfined` — the same rig quirk as `pivot_root`. Worth keeping for the
  opposite reason to the pivot_root entry: here the rig accidentally demonstrates that O10's option (c),
  seccomp-denying `AF_VSOCK` for tenant children, is an effective and cheap control.
- **`hidepid=2` and `subset=pid` were rejected as a bundle, and the recorded cost belonged to one of them.**
  `[V]` Measured separately: `hidepid=2` turns the tenant's read of `/proc/1/environ` from **EACCES into
  ENOENT** and leaves `/proc/{cpuinfo,meminfo,stat}` untouched; `subset=pid` is what removes those files,
  and they are what Node, the JVM, `make -j` and Python's `multiprocessing` read to size themselves. The
  lesson is about the shape of the decision, not the flags: **two mechanisms evaluated as one package
  inherit each other's costs, and the cheap one gets thrown away with the expensive one.**

---

## Building the file-based tool and skill layer (decision #25)

- **"Build an argv vector, never a shell string" — the rule was right and unavailable.** `[V]` A design
  review handed down the standard advice for interpolating model-supplied values into a command. There is
  no argv on this wire: `ExecRequest` carries `command` as one string and the daemon runs
  `exec.CommandContext(ctx, "/bin/sh", "-c", req.GetCommand())` (`daemon/server.go:469`). Advice that
  cannot be followed is worse than no advice, because it reads as a control that is in place. The
  replacement — POSIX single-quoting, checked against the guest's real `sh` rather than against itself —
  is recorded in #25.2 along with the reason it is a correctness control and not a boundary.
- **"Reject the 17 Claude Code builtin tool names" would have banned three tools this repo already ships.**
  `[R]` The advice came from `toClaudeCodeName` rewriting any case-insensitively matching name on the
  Anthropic wire (`pi-ai/dist/api/anthropic-messages.js`). But `fromClaudeCodeName` maps the wire name back
  using the actual tool list, so a lone `read` round-trips intact — and `tools.ts` ships `read`, `write`
  and `bash`. The real hazard is narrower: pi-ai dedupes deferred tools by **lowercased** name, so `read`
  and `Read` collapse into one while pi's own `validateUniqueNames` passes both. Only the collision check
  survived.
- **A symlink above the skills directory made the loader return ZERO skills, silently.** `[V]` Caught by
  `manifest-check.ts`, not by inspection. `ControlPlaneEnv.canonicalPath` compared a `realpath`-resolved
  path against the *unresolved* configured root, so the root was judged to be outside itself — and
  `loadSkills` canonicalises the root first, so nothing loaded and nothing errored. The trigger is not
  exotic: `/var` is a symlink to `/private/var` on macOS, and the production shape (a version-pinned skill
  layer symlinked at a CAS blob) is exactly this. **Both sides of a containment comparison must be
  resolved, or neither.**
- **...and fixing that exposed a second layer of the same bug.** `[V]` With the root resolved,
  `loadSkills` *still* returned zero: `fileInfo` uses `lstat` — which is correct, `FileInfo.kind` promises
  not to follow symlinks — so a symlinked root reported `kind: "symlink"` and the walker skipped it. The
  resolution is a distinction worth keeping: **the root is configuration and is resolved once; paths
  inside the tree keep `lstat` semantics.** Two plausible-looking fixes (make `fileInfo` use `stat`; make
  the walker accept symlinks) would each have broken the interface contract instead.
- **A manifest with a `$ref` was rejected for the wrong reason, and the message was the whole interface.**
  `[R]` The deep `$ref`/`$defs` check ran *after* the per-property type check, and `{"$ref": "..."}` has no
  `type` — so the author was told `property path has type undefined`. Right outcome, useless diagnostic.
  Recorded because the failure is invisible to any test that asserts only "this was refused".

---

## Attacking the file-based tool/skill layer after it was green (decision #25)

Same shape as the earlier "attacking the skeleton after it was green" pass: everything below was found
by an adversarial review of code that had already passed 64 of its own assertions.

- **`MS_REMOUNT|MS_RDONLY|MS_REC` does not recurse. It fails silently, and it was LIVE in this rig.**
  `[V]` The kernel dispatches `MS_REMOUNT` before `MS_BIND` in `path_mount`, landing in
  `do_reconfigure_mnt`, which reconfigures exactly ONE mount and ignores `MS_REC`. Measured with the exact
  old flags: after `mount --rbind /src /dst` and `mount -o remount,bind,ro,rec /dst`, a write to
  `/dst/top.txt` is refused **and a write to `/dst/nested/file.txt` succeeds**. This was not hypothetical:
  `/etc` is in `baseDirsRO`, and `/etc/resolv.conf`, `/etc/hosts` and `/etc/hostname` are docker bind
  mounts in the daemon container — so three files inside the "read-only base image" were writable, and the
  write landed in `/var/lib/docker/containers/<id>/` on the docker host. **Bytes outside the session root,
  mutated from inside it.** Replaced by `mount_setattr(2)` with `AT_RECURSIVE` (Linux 5.12+), whose ENOSYS
  is fatal for the same reason `openat2`'s is.
  The lesson generalises past the flag: **every one of the read-only assertions probed a file at the TOP
  of the mount, and every one of them passed while the tree below was writable.** A containment assertion
  has to be placed where the containment could differ, not where it is easiest to write.
- **`setTools(tools)` without `activeToolNames` updates the tool map and leaves the ACTIVE list frozen.**
  `[V]` `agent-harness.js:801-805` keeps the previous `activeToolNames` when the argument is omitted, then
  validates that stale list against the NEW map — and what the model receives is `activeTools`, not
  `getTools()`. So the headline feature of the UI (add a manifest file, press Reload, the model has the
  tool) silently did nothing: `/state` listed the tool, the right rail showed it, the model was never
  offered it and could not have called it. Worse in the other direction: deleting a manifest made
  `setTools` throw `Unknown tool(s): X`, and because `activeToolNames` is assigned only after validation
  succeeds, **every subsequent reload threw too, for the life of the process**. Reproduced against the real
  harness, and both directions are now asserted in `manifest-check.ts`.
- **An HTML escaper that handles `& < >` is not an HTML escaper.** `[V]` The workspace panel interpolated
  a filename into `data-path="..."`. A file the SANDBOX names
  `a" style="animation:pulse 1s" onanimationstart="…"` closes the attribute and adds event handlers — no
  angle bracket needed — and the page already defines `@keyframes pulse`, so it fires on render with no
  interaction, on the `refreshFs()` that follows every tool call. The script would run in the page that
  drives the agent and holds the replayed transcript: **sandbox-authored bytes executing in the control
  plane**, non-negotiable #1 exactly inverted, delivered through the one channel the sandbox fully
  controls — the names of the files it creates. Fixed by escaping quotes, backed by a CSP, and the
  regression test EXECUTES the `esc` extracted from the shipped `ui.html` rather than eyeballing it.
- **`sh script.sh` does not test that a script is executable.** `[R]` The assertion named
  `skills_script_executes_as_tenant` ran `sh /skills/.../hello.sh`, which opens and reads the file. It
  needs neither the execute bit nor an exec-permitting mount. Measured: under `remount,bind,ro,noexec`
  with the script at mode 0644, `sh script` prints the canary at rc=0 while `./script` is refused at
  rc=126. So a future `noexec` on the skill layer would have shipped green under a check whose name
  claimed the opposite. The comment justifying the two canaries asserted the false version explicitly,
  which is the part worth keeping: **a wrong stated reason is more expensive than no reason, because it
  tells the next reader not to look.**
- **`rel.startsWith("..")` cannot tell a path segment from a filename.** A directory legitimately named
  `..cache` inside the root was reported as escaping the root. Only `rel === ".."` or a `".." + sep`
  prefix means "left the root".
- **`x in obj` walks the prototype chain, so `{{toString}}` validated.** The manifest validator accepted
  `required: ["constructor"]` and a `{{toString}}` placeholder, then produced a schema whose `required`
  names a property the model was never shown — the "rejected for every input, with an opaque message"
  tool the validator exists to prevent. `Object.hasOwn`, not `in`.

## Running N agents at once (decision #26)

- **"Give the daemon a session id at request time" is not a small change; it is impossible as written.**
  `[R]` The daemon `pivot_root`s its OWN process into the session root and asserts at boot that it lives
  in exactly one mount namespace. `-session-dir` never reaches the gRPC server. Per-request `setns` is
  not just absent — `namespace_linux.go:51-67` records why it cannot work: `unshare(CLONE_NEWNS)` in Go
  moves ONE OS THREAD, and 4 of 6 forked shells were blind to the new namespace's mounts. Anyone
  proposing a `session_id` field on the RPC is proposing a field the server cannot honour.
- **`mux.ts`'s N slots are not N sandboxes.** It shares one transport and one token across N slots on a
  faux provider. It is the right shape for gate 3 and the wrong shape for an isolation demo: it would
  render N workspace panels that are all the same guest, each header reporting `isolated true`. The two
  look identical from every API this protocol has.
- **`Health` cannot distinguish N sandboxes from one sandbox N times.** `[V]` It now returns root,
  openat2, kernel, mount-isolated, IP-network-isolated, and tenant-exec-hardened mechanism facts, but still
  no Session identity; correctly configured daemons from one image answer byte-identically. Adding a
  `session_label` was considered and rejected twice over: #24 records
  that every added method is tenant-reachable from the moment it exists, and more decisively a label is
  an assertion from CONFIGURATION, not a measurement. Containment is a nonce that exists in one namespace
  and not another, or it is not evidence.
- **"No slot saw a foreign nonce" passes vacuously if the probe sees nothing at all.** The first version
  of the matrix would have gone green against a daemon that refused every read. The diagonal is now the
  positive control: a slot blind to its OWN nonce fails the run. And the aliased negative control
  (`make fleet-isolation-alias`) exists because a green matrix with no demonstrated ability to go red is
  not a gate — `[V]` the current four-slot control reports 18 findings in exactly the BLIND/LEAK pattern
  the aliasing predicts (the earlier three-slot control reported 12).
- **One sandbox with a per-agent subdirectory compiles, is accepted by `installPathPolicy`, and leaks.**
  `[R]` `roots: ['/workspace/agent-a']` blocks `read {path: "../agent-b/x"}` and allows
  `bash {command: "cat ../agent-b/x"}`, because `PATH_WORDS` has no `command`. It would have shown
  `isolated true` for every agent. This is non-negotiable #2 in its most tempting form: the design that
  saves N containers is the one the rule was written about.
- **`script-src 'unsafe-inline'` was granted by the very policy whose comment said it was not.** `[R]`
  The comment claimed an injected attribute "cannot run (no 'unsafe-inline' for scripts)"; the header
  three lines below granted exactly that keyword — the one that permits inline handler attributes. The
  page had one line of defence, not two, and the comment is what stopped anyone from checking.
- **Escaping the workspace panel harder does not scale to N panes; deleting the sink does.** `esc()` was
  the right N=1 fix. With N sandboxes' filenames on one screen the panel is now built with
  `createElement`/`textContent`/`dataset`, because `dataset.path = v` cannot end a quote for any `v`.
  `[V]` Re-measured with the original executed payload planted as a real filename: no handler attribute,
  no style attribute, `document.title` unchanged.
- **Bind-mounting the token as a FILE degrades decision #24 silently.** `[R]` A single-file bind mount is
  busy from the container's side, so the daemon's post-read `os.Remove` fails EBUSY — and that failure is
  a `log.Printf` warning, not a fatal. The daemon boots, reports `authenticated=true`, and the token
  survives on the host, making "read once, then unlinked" false with nothing in the output saying so.
  Mount the directory.
- **`-p 9090:9090` binds 0.0.0.0.** `[V]` Measured as `0.0.0.0:9090->9090/tcp` on the running container:
  the daemon's ROOT file API was reachable from the LAN for as long as that line existed, while every
  reader assumed "local rig". The web server had already reasoned its way to `127.0.0.1`; the daemon had
  not.
- **`listen()` reports EADDRINUSE by emitting, not by throwing.** Without an `error` handler the process
  printed a full boot banner listing three healthy sandboxes and then died on an unhandled event several
  lines later. The banner was true; the process was already doomed when it printed.
- **“Bound to loopback” and “Origin checked” are not tenant authentication.** `[R]` The historical T1
  request came from a non-browser tenant client, which could omit `Origin`; loopback only excluded other
  machines, not a sandbox with a route to the host. In the pre-#45 local Web rig, data/mutation routes cross one boot-scoped
  control-token guard before route dispatch, while a fresh Session IP namespace removes the tenant's host
  route. The token and Origin check are depth; the missing route is the structural control.
- **A stable port plus a per-Session token is not proof of the current Session generation.** `[R]` A
  reusable address can accept an old channel after a sandbox replacement. The pre-#45 rig bound slot, Agent,
  Session, legacy config revision, generation, sandbox instance, transport, and token into one
  `SessionRoute`. `[V]` Replacing every daemon on the same ports made established old channels return
  `UNAUTHENTICATED`, while fresh routes worked and the route-current predicate used by Web admission rejected
  the stale generation. This is historical mechanism evidence for those exact bytes. Decision #45 requires
  every final route to carry complete `C`; that composition is unimplemented, and the old rig result provides
  zero final-target route, product-usability, or Stage 04 credit. The script does not start the HTTP/SSE
  server. Production still needs a full-turn lease and generation CAS; the rig check is not that control plane.
- **“Unlink the Unix socket before bind” is an ABA bug, not cleanup.** `[R]` A late old process can unlink
  the pathname now owned by a new generation, after which callers either fail or are redirected on reuse.
  The daemon now fails closed when the path exists and removes it only when `SameFile` proves the pathname
  still names the inode it bound. Production sandbox-host must allocate generation-unique directories and
  retire them conditionally.
- **Dropping uid/gid alone is not a complete tenant-exec transition.** `[R]` Setuid/file capabilities,
  supplementary groups, ambient/bounding capabilities, or a writable suid mount can reintroduce authority.
  The trusted exec helper now sets `no_new_privs`, clears all five capability views and supplementary
  groups, sets real/effective/saved uid/gid, and the writable mounts are recursively `nosuid,nodev`.
  `[V]` `/proc/self/status` and a setuid canary pin these properties; isolated boot rejects a root tenant.
- **A fresh IP network namespace does not prove AF_VSOCK isolation.** `[R]` #29 closes the rig's TCP/IP
  T1/T2 paths: mount-only negative controls connect, while Session children cannot connect to the parent
  listener and all 12 peer probes return exact `ENETUNREACH`. But the earlier guest-local vsock experiment
  remains valid: namespace claims must be made per address family. O10 stays open until the real Firecracker
  topology removes the in-guest listener or a tenant seccomp rule is proved end to end.
- **Reconciling only slot names in the current spec leaks removed sandboxes.** `[R]` After a slot rename or
  deletion it no longer appears in the loop used by either `up` or `down`, so its container, workspace, and
  old capability survive indefinitely. A stable fleet-owner label now discovers retired slots; an
  executable negative control proves removed-slot reconciliation and preservation of an unrelated same-name
  container. Mutation locking and partial-failure cleanup are implemented, but a concurrent race control is
  still outstanding.

---

## Adding full-Turn route authority (decision #30)

- **A second route check is still a TOCTOU check.** `[R]` Reading a slow HTTP body and checking the route
  again narrows one window; it cannot fence a model response, tool execution, pi failure report or final
  Transcript append that happens after the check. The normal Fleet Web path now acquires one database-backed
  TURN/ADMIN mutation and revalidates it at provider, tool and persistence boundaries. `slot.busy` remains a
  UI mirror; the unique RUNNING-mutation constraint decides serialization. A test-only negative adapter now
  checks and caches a valid mutation, activates a replacement, then writes without revalidation: it visibly
  publishes the old generation under the new current route. The real `finishMutation()` rejects the same
  ordering, and the test fails if the deliberately unsafe run ever stays clean.
- **Generation is monotonic per Session, not globally unique.** `[V]` The first SQLite migration correctly
  assigned both concurrent Sessions of `data-agent` generation `2`; the real Web smoke boot then rejected
  them as “the same sandbox rendered twice” because the old duplicate detector treated equal generation
  numbers as a global collision. That assertion was false. Transport, activation token, opaque route id and
  sandbox instance must be unique; generation only has ordering meaning together with the Session key. A
  fleet-authority regression test now pins `[1,1] → [2,2]` as the positive case.
- **Cleanup can erase the reason authority was lost.** `[R]` The first `abortMutation()` changed any
  non-committed mutation — including `STALE` and `EXPIRED` — to ordinary `ABORTED`. A worker cleaning itself
  up after supersession therefore destroyed the evidence that fenced it. Only a still-current `RUNNING`
  mutation may transition to user/system `ABORTED`; stale/expired terminal classifications are monotonic,
  and their staged rows retain the matching abort reason.
- **An ADMIN check on the wrong backend method — or on a caller-owned lease field — is no check.** `[R]`
  The authority exposed an ADMIN-only `setPendingLeaf`, but `FencedSessionStorage.setLeafId()` encoded
  navigation as a normal leaf entry and called `stageEntry`; the ADMIN-only method was never reached. The
  first repair trusted `lease.kind`, so copying a valid TURN lease and changing that public field to `ADMIN`
  still cleared the committed leaf. The authority now compares every lease claim with the mutation row and
  independently requires a database-recorded TURN append to advance its head to the new entry. Honest TURN,
  forged-kind and direct forged-leaf negatives plus an ADMIN positive control pin both paths.
- **pi reports a persistence failure by trying to persist another message.** `[V]` When a stale assistant
  append fails, `AgentHarness.emitRunFailure()` synthesizes a failure assistant message and runs the same
  Session append path again. Fencing only the expected final response would let the fallback escape. A real
  faux-provider test blocks mid-model, supersedes the route, then proves both assistant and fallback writes
  fail and committed Transcript remains empty; a fresh Harness on the next generation commits normally.
- **Bounded replay makes client-only poison state non-authoritative.** `[R]` `ui.html` cleared `poisoned` on
  every EventSource reconnect while the server keeps only a 2 MiB replay window. Once the old aborted frame
  aged out, reconnect could re-enable Send/Reload on a retired Harness. `/events` now always sends the current
  Slot authority snapshot after replay; poison is monotonic in the old Web process. A real rotation smoke run
  returned `POISONED` from both `/state` and the reconnect snapshot.
- **Cancelling the model is not aborting the Turn.** `[R]` The first `/abort` handler called only
  `AgentHarness.abort()`. Pi then resolved the prompt with an `aborted` assistant message, and the Web path
  proceeded to `finishMutation()`, publishing the cancelled Turn as `COMMITTED`. The endpoint now linearizes
  `abortMutation()` in SQLite before cancelling the Harness; the run path recognizes the resulting rejected
  failure-report write as expected cancellation and cannot call finish or emit success/idle. A real Harness
  test proves its cancellation output leaves zero committed Transcript rows. A checked-in blocked-provider
  HTTP gate sends duplicate `/abort` requests, observes the provider AbortSignal only after durable
  `ABORTED / OPERATOR_ABORT`, rejects a new prompt during unwind, then replaces the route before releasing
  the provider. The old Turn keeps zero committed rows and auditable aborted staging, emits one terminal
  event, and the old Slot poisons instead of broadcasting healthy or becoming reusable.
- **“Tolerate one `UNAVAILABLE`” is false if the error is already stored as terminal.** `[R]` The first
  renewal implementation promised a retry but saved the transient SQLite writer-lock error in
  `renewalFailure`; a model completing before the next tick then poisoned a still-valid Turn. The tolerated
  first `UNAVAILABLE` is now non-sticky, a successful renewal resets the counter, and `finishMutation()` is
  still the final database-time fence. A real writer-lock gate pins both recovery and fail-closed status.
- **Runtime wall-clock time cannot pronounce a database lease expired.** `[R]` Comparing `Date.now()` with
  an expiry minted by SQLite silently reintroduced client-clock authority. Runtime now classifies renewal
  transport failures only; the SQLite transaction owns expiry and final publication.
- **Cancelling the Harness before durable shutdown abort is not graceful shutdown.** `[R]` It left the
  mutation `RUNNING` until TTL and produced the wrong audit reason. SIGTERM now stops admission, durably
  records `ABORTED / RUNTIME_SHUTDOWN`, then cancels Harness and ExecutionEnv concurrently. A real SIGKILL
  negative control remains `RUNNING` until database-time expiry and is then reaped as `EXPIRED`, never
  impersonating graceful shutdown.
- **An abort event is not terminal if normal unwind frames can follow it.** `[R]` Pi cancellation can still
  emit `message_end`, run-end or failure frames after `turn_aborted`. Web now suppresses all ordinary Turn
  frames after durable abort/poison; checked-in SSE gates require no later commit, healthy idle or success.
- **Process-local health is not authority health.** `[R]` `/agents`, `/state` and `/events` could report a
  locally healthy Slot after an external replacement or while SQLite authority was unavailable. The shell
  now reconciles one authority snapshot per response, authority loss returns `503`, and async health/file
  responses recheck shutdown before returning data.

---

## Building the atomic publication foundation (decisions #37-#38)

- **TypeScript `private` and `protected` are not runtime capabilities.** `[V]` The first green kernel stored
  its Engine in ordinary properties generated from those modifiers. A fragment obtained `sql.engine`, moved
  the phase to COMMITTING, and durably committed a partial schema before the kernel failed. A retained
  façade also used that Engine to write after the final marker while the run returned `PUBLISHED`. All 49
  original tests passed because they attacked only the public `execute()` method. The first correction hid
  the Engine in ECMAScript `#` fields but put `protected executeScopedWrite()` on a shared read base; that
  method was still reflectable from the sealed read façade and could write after the final marker. The final
  structure separates read and mutation classes and keeps activation, marker consumption, and frozen cursor
  state in module-private Weak collections. Runtime-reflection and callback-shadow negatives now cover
  mutation, nested-savepoint, marker, and sealed-read surfaces as well as both retained-method attacks.
- **`commit(); throw` is not an unknown COMMIT.** `[V]` Once the native COMMIT call has returned and the
  transaction is gone, a later hook, duplicate call, or close failure is known-committed response loss. A
  unit-level unknown-outcome schedule was reproduced by letting native COMMIT complete and then throwing
  from the driver's `exec("COMMIT")` call before that call returned to the kernel. The state machine now
  records capability invocation, native dispatch, and successful return separately. This does not replace
  the still-pending production process-kill recovery gate.
- **Cleanup errors must not rewrite durable outcome.** `[V]` The first cleanup path let ROLLBACK or close
  replace the primary failure, let close replace `COMMIT_OUTCOME_UNKNOWN`, and returned an untyped raw close
  error after a known commit. Instance-level driver fault injection now proves the ordered error set for
  pre-COMMIT rollback/close failure, unknown-COMMIT plus close failure, and close-before/after-native failure
  after a known commit. Cleanup failure is subordinate evidence; the durable outcome classification stays
  primary, and success is returned only after close succeeds.
- **A configured connection is not a path option with a reassuring comment.** `[R]` The original kernel
  opened its own database, defaulted to creation, and began immediately, so its caller could not establish
  WAL, FULL, and connection-local constraint state on the connection that published. The replacement accepts
  only a one-shot handle for an existing, already configured file connection, validates it at adoption and
  again immediately before BEGIN, rejects extra attachments and wrong PRAGMAs, and closes on invalid-plan
  paths. This is trusted-module ownership, not fake affine typing: JavaScript cannot revoke a raw alias the
  adopter retained, so the concrete initializer must never capture that alias in its fixed plan.
- **Blocking only `CREATE TEMP` does not close the TEMP namespace.** `[V]` SQLite also accepts qualified
  forms such as `CREATE TABLE temp.shadow` and quoted equivalents. Such an object can shadow an unqualified
  final assertion and disappear when the connection closes. The kernel now proves the TEMP schema is empty
  and no auxiliary database is attached around every scoped SQL operation; the checks themselves are newly
  prepared and SQLite-readonly after the final marker.
- **A one-shot capability needs both reentrancy and dispatch state.** `[V]` Marking a marker writer as
  consumed only after `Statement.run()` leaves two windows: a binding getter can recursively execute the
  capability, and a successful native write followed by a failing namespace postcondition can be caught and
  retried. Module-private `in-flight` state rejects recursion. The capability remains unused through prepare
  and binding-copy failures, but is consumed immediately before native statement dispatch; a post-dispatch
  failure can no longer mint another write.
- **Capturing fragments is not freezing a publication plan.** `[V]` A callback could replace another plan
  callback after `BEGIN IMMEDIATE`, and a state object could return `EMPTY` on one `kind` read and `COMPLETE`
  on the next. The kernel now captures every callback with its original receiver, fragments, verification
  inventory, seed and fresh attribution before BEGIN, then normalizes classifier output from one `kind` read
  (and one `reason` read for `REJECT`). Regression getters and callback replacement schedules pin this
  fixed-input boundary.
- **Inspecting a callback result is still callback-controlled execution.** `[V]` Promise detection read the
  result's `then` property before deactivating the scoped SQL façade. A hostile getter could therefore write
  during validation after the nominal callback had returned. Every façade is now revoked in `finally`
  immediately after callback return; only then may the kernel inspect the return value or validate capability
  consumption. A direct hostile `then` getter proves that any attempted SQL observes the revoked state.
- **Adoption is a transaction over target identity, not a final WeakSet write—or Proxy-wrapper identity.**
  `[V]` Driver invariant checks invoke overrideable JavaScript methods. Registering a raw connection only
  after those checks allowed one method to re-enter adoption and mint a second handle. Reserving the wrapper
  in a WeakSet closed that schedule but not two transparent Proxy objects over the same Database target. The
  kernel now defines a module-private, non-configurable and non-writable marker with a fresh per-attempt value
  before the first driver call. Proxy invariants force that reservation onto the common target; re-entry and
  a second wrapper both fail without closing the first owner's connection.
- **A valid digest suffix does not make the prefix a valid container-image name.** `[V]` The first sandbox-
  profile codec required only an ending `@sha256:<64 lowercase hex>` and rejected a tag or second `@`. It
  still accepted whitespace, newlines, absolute paths, empty path components, `..`, and other names Docker
  cannot use. Because fresh v12 has exactly one retained profile and no repair/rotation path, such a seed
  could publish a permanently unusable database. The corrected codec freezes an explicit lowercase DNS
  registry, canonical optional port, Docker Distribution repository-component grammar, a 255-byte name
  bound, no raw IP/default registry/tag, and the exact SHA-256 suffix; every rejected shape is executable
  evidence.
- **A logical primary key should not retain a second hidden replacement identity.** `[R]` The first global
  publication catalog was a rowid table. An explicit conflicting rowid on a different component could make
  `INSERT OR REPLACE` attempt to delete that component, shifting protection onto recursive-trigger state.
  The catalog is now `STRICT, WITHOUT ROWID`: the immutable component key is also the physical key, and a
  direct `rowid` alias is an executable negative control.
- **SQLite `TEXT` affinity and `json_valid` do not prove well-formed UTF-8.** `[V]` A stored-byte bound,
  `typeof(value) = 'text'`, NUL rejection, and JSON1 syntax acceptance still admit malformed byte sequences;
  distinct invalid bytes can also decode to the same replacement character in JavaScript. Closed ASCII
  platform-id/digest checks reject those bytes, but opaque organization, issuer, subject, display, and JSON
  fields do not gain that protection automatically. Registry-v7 therefore names its DDL helpers after the
  property they prove, treats JSON1 as a syntax/size backstop only, and requires the future trusted writer to
  reject lone surrogates plus operational readers/exact-complete reopen to decode original BLOB bytes with a
  fatal UTF-8 decoder before identity, policy, or semantic use. No production marker is justified until that
  gate exists.
- **A child-to-parent foreign key cannot prove that an immutable parent has complete children.** `[V]` The
  first Registry-v7 asset core allowed a Tool/Skill parent with zero or mismatched children to commit with an
  empty `foreign_key_check`; the parent then sealed the namespace, leaving an irreparable partial asset. The
  corrected parent-birth trigger requires child-first construction and proves Tool row/byte equality or Skill
  count, contiguous ordinals, and total bytes before the immutable parent can exist. Negative controls cover
  parent-only, missing parent at COMMIT, wrong bytes, ordinal gaps, post-parent child insertion, and
  replacement through an alternate unique key.
- **A creation-assertion scope guard does not freeze the row after creation or define a valid birth.** `[V]`
  The first Registry-v7 Agent core checked only that an `AGENT_CREATE` assertion matched the inserted row.
  It still admitted Agents born archived, with a selected configuration or fabricated initial counters, and
  later allowed raw SQL to rewrite creation attribution or resurrect an archived Agent. A dedicated birth-
  shape trigger now requires `ACTIVE`, a null current configuration, counters `1/1`, and equal creation/update
  timestamps. A separate update-shape trigger freezes organization, Agent id, creating actor/assertion/trace/
  time and permits only unchanged status or `ACTIVE -> ARCHIVED`. Executable negatives cover every birth
  dimension, every frozen creation field, all six creation-assertion scope predicates, exact correlation to
  the referenced assertion in the presence of a matching decoy, replacement/UPSERT/deletion bypasses, and
  attempted resurrection; a positive control proves first configuration publication remains possible. Full
  mutable-field CAS and archive authorization are still later gates rather than properties inferred from
  these two triggers.
- **`json_each.id` is not a durable JSON source-order field.** `[R]` SQLite 3.51.3 and 3.53.4 happened to
  return ids in object traversal order for flat, nested, escaped, duplicate-key, and UTF-8 probes, but SQLite
  documents `id` as an internal housekeeping number whose computation may change. The Session-env trigger
  therefore never freezes authority semantics to that value. `[R]` Rebuilding with
  `json_group_object(... ORDER BY CAST(key AS BLOB))` was not a valid replacement: it proved a fixed point of
  SQLite's serializer, changed frozen `\u000a` into `\n`, and still round-tripped malformed UTF-8. Source key
  order, whitespace, escaping, and UTF-8 now belong to the trusted codec and exact-complete reopen; SQL keeps
  the structural object/count/key/value/NUL/duplicate checks only.
- **A JSON-safe fallback is not an object-shape proof.** `[R]` Mapping every malformed or non-object value to
  `{}` before calling JSON1 made `json_type(safe_value) = 'object'` true for arrays, scalars, and null. The
  rebuild comparison accidentally masked that tautology and also accidentally rejected decoded-NUL keys
  because SQLite truncated them during serialization. The corrected boundary uses a guaranteed-lazy `CASE`
  that returns exact 0/1 for object shape, a separate safe value only for bounded JSON1 traversal, and direct
  decoded-NUL checks on both key and value.
- **A nullable selector being different does not prove that a new parent was selected.** `[R]`
  `FAILED -> RESTORING` originally allowed a non-null reconciliation selector to become NULL: it was
  byte-different, and SQLite `MATCH SIMPLE` then skipped the deferred foreign key. Both FAILED-boundary edges
  must require the new selector non-null before the deferred parent proves it at COMMIT. Likewise nullable
  Transcript-head and Workspace-manifest selectors each need an exact same-Session proof comparison with `IS`;
  their composite foreign keys alone cannot distinguish a null child pointer from a proof containing a
  non-null parent pointer.
- **An exact retained proof does not make its selector monotonic.** `[R]` Both Transcript and Workspace
  selectors could move from a current proof back to an older, still-valid same-Session proof while every
  foreign key and `foreign_key_check` remained clean. The local Session update guard must reject version
  decrease independently for both selectors. Final proof-birth guards still own the stronger exact `OLD + 1`
  and publisher/current-owner correspondence; a nondecrease check is not a substitute for those proofs.
- **An immutable UPDATE guard plus a retained DELETE guard does not stop `INSERT OR REPLACE` when recursive
  triggers are off.** `[R]` On a sacrificial connection with `recursive_triggers = OFF`, SQLite can resolve a
  proof-table primary-key conflict by deleting the retained row without invoking its DELETE trigger and then
  inserting different bytes at that same logical version. The negative control deliberately gives both the
  old row and its different-byte replacement valid parents; otherwise a foreign-key error would mask the
  replacement failure. The UPDATE guard is never reached, and `foreign_key_check` remains empty. Mandatory
  `recursive_triggers = ON` is still a whole-database invariant, but it is too fragile as the sole defense for
  immutable proof history. Each proof table therefore has a `BEFORE INSERT` `no_replace` guard that rejects
  an already occupied exact primary-key tuple before conflict handling: `REPLACE`, `INSERT OR REPLACE`, and
  primary-key conflict-update UPSERT abort there. Direct UPDATE and `UPDATE OR REPLACE` of an existing proof
  row remain owned by the immutable guard, and direct DELETE of an existing row by the retained guard. This
  local fix does not establish proof birth, current-owner publication, Transcript visibility,
  Workspace-candidate `READY` state, or any usable writer.
- **Schema text does not turn unsafe SQLite connection state into authority enforcement.** `[V]`
  `foreign_keys = 0` disables the proof ledger's parent and child-declared `NO ACTION` enforcement;
  `ignore_check_constraints = 1` admits rows outside the frozen static shape; and
  `defer_foreign_keys = 1` can move a declared-immediate missing-parent failure from the statement boundary
  to COMMIT. Unsafe-PRAGMA tests intentionally demonstrate those admitted rows or deferred visibility; they
  are negative controls, not supported operating modes. The per-table `no_replace`, `immutable`, and
  `retained` triggers independently close their named top-level DML paths without recursive dispatch, but
  that does not relax Decision #36's required `foreign_keys = 1`, `recursive_triggers = 1`,
  `ignore_check_constraints = 0`, and `defer_foreign_keys = 0`, or protect arbitrary DDL.
- **A BINARY child column does not make an SQLite foreign key byte-exact.** `[V]` FK text equality uses the
  parent key column's declared collation. A proof ledger whose child columns all say `COLLATE BINARY` can
  still inherit case-folding identity from a NOCASE parent candidate. Local fixtures prove the required
  BINARY parent-key interface, not the final parents. Final parent DDL and the global schema assertion must
  reject every relevant non-BINARY primary/UNIQUE candidate; `foreign_key_check` over only friendly fixtures
  cannot establish that property.
- **DML retention guards are not DDL authorization, and an installed assertion cannot recover creation
  history.** `[V]` `BEFORE UPDATE`/`DELETE`/`INSERT` triggers do not stop raw `DROP TABLE`. The proof-ledger
  installer emits exact SQL bytes in a frozen order, but its later local assertion can prove only the exact
  application-owned name/type/target and normalized-SQL set—not historical creation order or insignificant
  whitespace bytes. The final initializer/global manifest, fixed-statement trusted roles, and absence of a
  tenant database surface are required to make destructive DDL unreachable and detectable.
- **Freezing an instance does not freeze inherited trust surfaces.** `[R]` The first canonical Session-
  context result froze each instance while leaving its class prototype writable and its constructor reusable.
  A holder could replace the inherited byte getters for every existing and future result, or invoke the
  exposed constructor to create an internally inconsistent instance. The corrected class freezes its
  prototype and requires a module-private construction capability; executable attacks pin both properties.
  This still does not make `instanceof` or structural shape an authority proof because an object can inherit
  the frozen prototype without running the constructor. Trusted writers must run the semantic codec, and
  database readers/reopen must parse the original BLOB bytes, rather than accepting a caller-provided result.
- **A plain `Uint8Array` prototype does not freeze its backing-store semantics.** `[R]` The raw Session-context
  reader initially admitted SharedArrayBuffer-backed and resizable-ArrayBuffer-backed views because their
  visible prototype was still exactly `Uint8Array.prototype`. Copy-first validation kept returned bytes and
  digest self-consistent, so this was not an integrity bypass, but it left an unnecessary concurrent/growable
  input class outside the frozen contract. Both SQLite drivers return fixed ordinary ArrayBuffer backing. The
  reader now rejects shared or resizable backing through a native ArrayBuffer brand check plus captured
  TypedArray/ArrayBuffer intrinsic getters, and tests prove caller-spoofed `buffer`/`resizable` getters are
  never evaluated. A `Buffer.allocUnsafe(Buffer.poolSize)` slice was also not evidence of a real Node pooled
  allocation: that request bypasses the small-allocation pool. The positive control now uses consecutive
  sub-threshold allocations and proves shared backing identity, pool-sized backing, advancing byte offset,
  and digest correctness from the bounded view.

---

## Mutation physical-layout mechanisms falsified during v12 design

- **A retained DELETE trigger plus `recursive_triggers = ON` is not complete mutation replacement
  closure.** `[V]` In a local, non-repository two-driver experiment, DELETE retention alone let all 72/72
  replacement attacks change history with recursive triggers off. Turning recursion on blocked the
  DELETE-family paths but still let 18 conflict-update UPSERTs rewrite history. The complete all-domain
  `BEFORE INSERT` no-replace, unconditional immutable/status UPDATE, and retained DELETE set instead blocked
  144/144 attacks with exact old bytes preserved across both pragma states. Every storage-id, global-id,
  Session-composite, one-RUNNING, and future UNIQUE conflict domain must participate in closure; connection
  state remains mandatory but is not the only defense.
- **A random semantic UUID should not also be the wide mutation table's physical b-tree locator.** `[V]` In
  220 local performance runs, the ordinary STRICT named-positive-rowid direction was more robust for the
  benchmark mutation shape's Session scans and terminal transitions. At artificial `+768 B` padding, the
  `STRICT, WITHOUT ROWID` alternative crossed a shape-sensitive payload cliff and used 92.754 MiB versus
  30.520 MiB at 20,000 rows. `[R]` This does not refute `WITHOUT ROWID` in general or prove the exact final
  mutation DDL: padding, final columns, parents, FKs, indexes, cold/concurrent load, and fleet capacity were
  not measured. It selects Decision #43's layout direction and requires an exact-final-DDL rerun.

  This change adds the repository-path report at
  `docs/reviews/internal-alpha/mutation-layout-benchmark-20260811.md`; its experiment script and raw results
  remain non-durable local artifacts, and the report is not final-shape evidence or version-controlled until
  this change is committed.

---

## Transcript-entry and pi-attribution mechanisms falsified during v12 design

- **A mutation owner is not an action author or action identity.** `[R]` A shared Turn can accept ingress and
  later steering from different actors, then append Agent-authored Runtime output, while one Admin navigation
  can produce both a `leaf` and a `branch_summary`. Deriving author, retry identity, or one logical action
  from the enclosing mutation therefore misattributes multi-actor work and cannot group a multi-entry action.
  Mutation identity proves Session write authority only. This evidence refutes mutation-derived attribution;
  it does not by itself verify any particular Action-table layout.
- **A proof head is not the semantic context leaf.** `[V]` The installed adapter derives the semantic leaf by
  replaying entries: every ordinary entry selects its own id, but a `leaf` event selects its nullable target.
  Consequently a positive publication containing `leaf(target = NULL)` has a non-null last physical event and
  a null semantic leaf; navigation can likewise point context to an older branch while later physical events
  remain the publication tip. Treating `committed_transcript_head` as both values was falsified. Proof/PSE
  head integrity must name the last physical entry event; context selection must be replay-derived.
- **`recursive_triggers = OFF` exposes independent INSERT- and UPDATE-side REPLACE holes.** `[V]` On SQLite
  3.51.3 and 3.53.4, `INSERT OR REPLACE` erased retained history when the replacement collided through a
  secondary UNIQUE or an explicit occupied rowid that the `BEFORE INSERT` no-replace guard did not check.
  Both engines also admitted the more important visibility attack: create E1 and E2 as PENDING rows owned by
  different mutations but sharing `mutation_sequence`; while proof V is absent, transition E1 to
  COMMITTED `(Session, V, mutation_sequence)`, then use `UPDATE OR REPLACE` to transition E2 into that same
  committed-order slot. SQLite deleted E1, kept E2, and allowed proof V/head E2 to be inserted and committed.
  A `proof V absent` predicate alone therefore does not seal the target order slot. The COMMITTED arm must
  first require `NOT EXISTS` another occupant of `(Session, V, mutation_sequence)`, excluding only the row
  being updated by `occupied.storage_row_id <> OLD.storage_row_id`, and the visibility trigger must govern
  every UPDATE rather than only `UPDATE OF` selected state columns. A separate SQLite 3.51.3 probe preserved
  the other frozen-field hole: changing E2's named `storage_row_id` from 2 to E1's occupied 1 with
  `UPDATE OR REPLACE` deleted E1 when rowid was absent from the immutable UPDATE guard. The insert guard
  cannot see either UPDATE-side path, and their implicit victim DELETE did not fire the retained DELETE
  trigger with recursion off. Complete local closure therefore also requires every INSERT conflict identity
  in no-replace and every frozen field, including the physical rowid, in the immutable guard. Mandatory
  `recursive_triggers = ON` remains a separate connection invariant, not the sole history defense.
- **SQLite `TEXT` plus `json_valid` is not a canonical UTF-8 boundary.** `[V]` Both probed SQLite engines
  accepted and preserved malformed UTF-8 bytes with TEXT affinity while JSON1 reported the value valid; at
  the JavaScript boundary distinct malformed byte sequences can decode to the same replacement character.
  Therefore JSON1 can be only a structural/size backstop for Transcript bodies. Authority bytes require a
  trusted fatal UTF-8 decode, canonical encode and byte-for-byte reopen check; declaring TEXT or adding
  `json_valid` does not establish any of those properties.
- **An immediate self-FK permits the one-row cycle it appears to prevent.** `[V]` SQLite 3.51.3 and 3.53.4
  both accepted a Transcript entry whose `parent_entry_id` equalled its own `entry_id`: the row satisfies its
  own immediate parent lookup. An explicit non-self constraint is required. Only the combination of that
  constraint, an immediate parent FK and immutable parent identity makes longer cycles unreachable by
  rejecting forward references and later rewrites; the FK alone is not a cycle proof.
- **`WITHOUT ROWID` was disproved only for the measured predecessor wide Transcript-entry shape.** `[V]` In guarded
  benchmarks on SQLite 3.51.3 and 3.53.4, with 4 KiB pages, WAL/FULL, the benchmark's wide retained-entry
  columns and indexes, and 1 KiB, 32 KiB and 1 MiB bodies, the wide composite-PRIMARY-KEY `WITHOUT ROWID`
  layout was slower for every measured insert, publication, ordered scan, benchmark-only author scan and
  random logical-id lookup. Slowdown was 1.23–12.29× depending on payload and operation. At 1 KiB, its live database was
  39.938 MiB versus 13.348 MiB; after VACUUM it remained 38.523 MiB versus 12.969 MiB, because the wide
  composite locator was copied into
  secondary indexes and this row shape crossed an index-btree overflow boundary. The predecessor used
  per-entry attribution and a different index set; it did not contain the final ownerless Action relationship,
  attempt ordinal, or all four accepted logical UNIQUE interfaces. These hot-cache,
  bounded-row results support the named-rowid direction but do not establish the exact final Action-aware
  layout, its row-shape-sensitive overflow cliff, cold/concurrent fleet capacity, or WAL cost. They also do
  not refute `WITHOUT ROWID` for narrow proof/catalog or unbenchmarked Action/event shapes; every materially
  different shape still needs its own evidence.
- **An outer ambient frame, pi phase, or message role cannot prove a Runtime `message_end` source.** `[R]`
  In installed `@earendil-works/pi-agent-core` 0.80.10, `handleAgentEvent(message_end)` calls
  `session.appendMessage(event.message)` before notifying outer subscribers. `SessionStorage` receives no
  unforgeable call-site provenance, and external code can construct the same `assistant` or `toolResult` role.
  AsyncLocalStorage around the whole `prompt()` proves only that the append occurred somewhere inside one
  ambient mutation, not which ingress, steering round, or internal emission produced it. Pi also flushes
  `agent_end`, sets its phase to `idle`, and only then awaits outer subscribers, so phase-based admission
  reopens while the authority run is still settling. Source attribution therefore needs an independently
  proved, unforgeable call-site/confinement seam and authority lifetime; `[U]` the proposed concrete seam
  remains implementation evidence to obtain, not a fact established by these source observations.
- **A shared SQLite transaction cannot make live async navigation rollback-safe.** `[R]` Installed pi
  `navigateTree()` awaits storage reads, a hook and optionally a model call, then mutates the live Session via
  `moveTo()` and emits `session_tree`. Holding one shared SQLite transaction open across those awaits neither
  makes the hook/model/subscriber effects transactional nor gives AsyncLocalStorage exclusive ownership of
  a reachable shared connection; unrelated async work can still use it, and a later rollback cannot retract
  an already emitted event or external effect. Running live navigation before the authority COMMIT is
  therefore falsified. Navigation preparation must not expose live Session state or notifications before a
  short authority transaction commits; `[U]` the exact isolation/commit-then-notify implementation still
  requires its own tests.

---

## Authority-parent mechanisms falsified while closing Decision #45

- **A locally complete action literal is not a complete Registry authority graph.** `[R]` The pre-Decision-
  #45 Registry-v7 core's 46/46 gate proved the exact then-current `SESSION_TREE_NAVIGATION` vocabulary and
  Session-binding guard, not a sealed service-principal namespace, single-use assertion consumption,
  configuration completeness, provider-event identity, navigation origin, binding membership, or their
  exact-complete reopen. Decision #45 changes those required parents and interfaces. The 46/46 result remains
  accurate historical evidence for the bytes tested, but supplies zero final-target Registry or Stage 04
  credit.
- **A canonical deployment-binding envelope and a normalized member relation cannot both be independent
  content authority.** `[R]` If a writer can persist member rows that are merely compatible with a retained
  binding BLOB, reopen has two competing answers for ordered membership. Decision #45 keeps the bounded
  canonical binding bytes as the sole content authority and makes member rows a child-first, binding-last,
  fully reconstructed and byte-compared projection. Removing persisted `config_revision` and adding the
  complete configuration key `C` changes binding payload, identity, digest domains, golden bytes, database
  parents, and route/rotate consumers. The pre-#45 binding-v3 18/18 result and its canonical/golden bytes are
  historical only and provide zero evidence for the final target; there is no compatibility reader or dual
  write.
- **A mutation-only assertion-consumption ledger does not enforce global one-use semantics.** `[R]` Steering
  events consume an actor assertion without creating their own mutation, while M2 needs a fresh assertion
  without rewriting the retained ingress origin. A mutation-only UNIQUE therefore leaves steering reuse
  outside the authority. Decision #45 selects one closed consumption relation whose exact XOR covers both
  mutation and steering consumers, with the reverse owner edge and unknown-COMMIT reopen classification.
  The relation, writers, revalidator, reopen path, replacement guards, and cross-driver final-DDL gates remain
  `[U]`.
- **Mutation-first FAILED recovery cannot prove the complete recovery graph at the mutation's birth.** `[R]`
  The accepted order is PSE/Scope CAS, recovery parent, route child, binding-last batch seal, startup, Admin
  mutation, Workspace restore, then COMMIT. The recovery birth guard must require its named Admin to be absent
  and the final graph must make every selector total; external effects remain forbidden before known COMMIT or
  exact-complete reopen. A disposable dual-driver probe exercised 17 recovery/FK transaction cases while
  designing this order. Its SQL and harness were not checked in and were not the final DDL, so the result is
  deliberately not labelled `[V]` and provides no implementation, route/rotate, O12, or Stage 04 credit.

---

## Mutation-root alternatives falsified while closing Decision #46

- **Profile id plus digest is not stronger attribution.** Two independently retained selectors can disagree;
  TURN therefore has only the deployment-sealed profile digest and ADMIN has neither field.
- **A short route tuple is not route authority.** Route id plus generation omits sandbox instance, route
  deployment epoch, Session equality and frozen `C`; the complete optional projection is all-null or all-present.
- **A digest alone—or the wrong event arm—is not first-ingress evidence.** TURN requires the exact provider
  tuple, raw 32-byte digest and same-Session `INGRESS + ACCEPTED` event/root closure; ADMIN requires all null.
- **A one-way `next_sequence` check is not an allocator.** Entry creation and the exact contiguous root advance
  must imply each other; either side without the other, gaps, reuse, caller choice and `MAX()` recovery fail.
- **M-first or late-attached purpose parents cannot establish authority at root birth.** The one compatible
  ADMIN purpose relation must be inserted first, be visible to M birth and close in both directions; no later
  repair is accepted. Decision #36's four-field `scope_claim_*` link remains independently required for
  claim-owned roots and is not replaced by the purpose XOR.

Decision #46 accepts these semantic rejections with no compatibility path. Their final DDL, guard inventory,
writers/readers/reopen and executable gates remain `[U]`; earlier test counts provide zero #46 final-target,
O12 or Stage 04 credit.

---

## Mutation-root physical alternatives falsified while closing Decision #47

- **A separate single-column model-profile table adds no verified fact and can become a second selector.**
  `[R]` A dedicated exact-one table could be made safe if it were the sole immutable parent, but it would
  duplicate the existing singleton's exact-one/retained machinery without preserving a profile resource or
  history. Keeping it alongside, or independently mutable from, the singleton would create two sources that
  can disagree. The selected minimum is therefore
  `platform_authority_state(singleton = 1).model_profile_digest`, referenced by TURN while ADMIN is null.
- **Seven ordinary-purpose tables duplicate one topology; a nullable polymorphic mega-parent erases typed
  topology.** `[R]` Seven exact tables could be made safe with complete XOR guards, but would multiply the
  no-replace, retained, reverse-closure and manifest surface without adding an authority distinction. A single
  mega-parent spanning ordinary, navigation, recovery and claim-owned arms instead makes unrelated topology
  optional. The selected minimum is one narrow relation for the closed seven ordinary purposes, while
  navigation, recovery and claim-owned paths retain their separate typed parents.
- **One seal cannot prove both an immutable Action plan and one exact physical attempt.** `[R]` The
  Action-scoped first-plan totality seal fixes the positive complete plan; a distinct per-(Session, Action,
  owner mutation) attempt totality seal proves that attempt's exact contiguous allocation. A zero-entry
  Action, bare sequence advance, partial plan, same-attempt retry reallocation, first-plan entry added after
  the first-plan seal, or attempt entry added after that exact attempt's seal leaves one side unproved.
- **Keeping `expected_*` route aliases would preserve two physical vocabularies for one root fact.** `[R]`
  TURN and ADMIN use `route_id`, `generation`, `sandbox_instance_id`, and `route_deployment_epoch`. Fresh v12
  does not migrate, alias, dual-read, dual-write or fall back to the superseded names.
- **Caller-selected lease timing—and treating Alpha timing as production evidence—moves policy across the
  trust boundary.** `[R]` The non-test Internal Alpha composition fixes mutation leases at 60,000 ms and
  Runtime renewal attempts at a 15,000 ms trusted scheduling cadence. Callers choose neither value; only
  deadline derivation, renewal eligibility, and expiry use authority-database time.
  Production-scale timing remains `[U]`; the Alpha cadence cannot be extrapolated into a production claim.

Decision #47 is **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PENDING** and accepts only these physical
directions. Every new primary or UNIQUE conflict domain must join Decision #45's global immutable, retained
and no-replace closure and exact global manifest, but the exact final manifest, DDL, trigger/index bytes,
codecs, writers/readers/reopen, initializer and implementation remain `[U]`. The timing policy's exact physical
carrier remains `[U]`. Earlier tests and reviews provide zero #47 final-target, O12 or Stage 04 credit; the
mandatory current-byte Fable 5/high review is pending and fresh v12 has no compatibility path.

---

## Ordinary Admin purpose alternatives falsified while closing Decision #48

- **A standalone purpose parent is not durable authority.** `[R]` Omitting the purpose-to-future-mutation edge
  permits a committed orphan; making that edge immediate makes the accepted parent-first insertion
  impossible. The exact same-Session FK is therefore `DEFERRABLE INITIALLY DEFERRED`: the purpose row is
  visible before M, and COMMIT rejects omission of M.
- **Mutation-first admission or late purpose attachment cannot prove authority at root birth.** `[R]` The
  `birth_exact` guard proves the future id is globally absent by `mutations.turn_id`, while the root's later
  bounded purpose check must see the already-present relation. The only accepted ordinary order is
  `PSE owner CAS -> ordinary relation -> M -> COMMIT`; an M-first writer or post-birth repair is not a fallback.
- **A nullable composite FK with SQLite `MATCH SIMPLE` does not prove tuple totality.** `[R]` One null member
  can disable composite-FK checking. The four route columns and the three target-C columns therefore each have
  an explicit all-null/all-present matrix before the immediate route/target parents are trusted. Target C may
  be present only for `CONFIG_RELOAD` or `ROUTE_REPLACE`; the other five ordinary purposes require it absent.
- **An extra UNIQUE or index is not a harmless local optimization.** `[R]` A new UNIQUE adds a replacement
  conflict domain that the exact no-replace guard does not enumerate; even a non-unique index changes the
  accepted object inventory. Decision #48 selects only the four-field primary key and exactly five local
  objects. Any added conflict domain or index requires a later explicit decision and revised guards/manifest.
- **A green five-object ordinary seam is not the global ADMIN purpose XOR.** `[R]` The table plus
  `birth_exact`, `no_replace`, `immutable`, and `retained` closes only one local parent carrier. It does not
  implement root-birth bounded `UNION ALL` exact-count/XOR, reverse totality, typed navigation/recovery/claim
  parents, purpose-specific finalizers, the canonical global manifest, marker, or operational composition.

Decision #48 is
**ACCEPTED / LOCAL FIVE-OBJECT SLICE IMPLEMENTED (58/58) / CURRENT-BYTE FABLE PENDING**. `[V]` The named
`ordinary-admin-mutation-purposes-v12-schema` gate passes 58/58 across Node `DatabaseSync` and
`better-sqlite3`, covering exact local manifest bytes, immediate/deferred parents, representative nullable-
tuple bypass attacks, all seven purposes, birth/order/COMMIT controls, replacement/history attacks under both
recursive-trigger settings, and schema/TEMP/attached-schema/database-list-shadow tamper. Publication
foundation 178/178, typecheck, and diff checks also pass. The earlier whole-slice internal review applies to
its predecessor bytes; the later database-list hardening was independently reviewed on the changed bytes
with P0/P1 zero without relabeling the predecessor verdict. This evidence belongs only to the exact
markerless five-object seam;
all earlier tests remain zero-credit history, and the result provides no root XOR/reverse-totality, typed-
parent, finalizer, global-manifest, marker, writer/reopen, initializer, product, O12, or Stage 04 credit.
Decision #46 remains pinpoint-blocked, Decision #47 remains Fable-pending, the broader integrated review
gate is unchanged, the mandatory current-byte Fable review remains pending, and fresh v12 has no
compatibility path.

---

## Service-principal namespace alternatives falsified while closing Decision #49

- **A primary key alone does not enforce the accepted single-spelling namespace.** `[R]` It rejects a second
  row only when that row repeats the same key; a different `service_principal_id` creates a second valid row.
  The insert guard must reject when **any** namespace row already exists, not merely on a primary-key match.
- **Update/delete protection does not close SQLite replacement forms.** `[R]` REPLACE may remove a conflicting
  row and install the candidate without a recursive DELETE trigger firing; `OR IGNORE` and conflict-update
  UPSERT also reach insertion conflict handling through different spellings. A `BEFORE INSERT` any-row guard
  rejects all of them before conflict resolution and preserves the old bytes under either recursive-trigger
  setting.
- **At-most-one is not exact-one, and a table-local guard cannot seal publication.** `[R]` A markerless empty
  table is a valid local fragment state. Exact-one requires the trusted initializer's seed and completed
  graph. Conversely, checking only for an existing namespace row would permit an empty database already
  carrying `registry:7` to insert a late repair seed. The same insert guard therefore also rejects the exact
  Registry marker, while the future initializer/reopen must classify marker-plus-empty as corruption rather
  than repair it.
- **SQLite TEXT affinity and byte/NUL checks are not well-formed-UTF-8 evidence.** `[R]` A deliberately cast
  malformed byte sequence can satisfy the SQL-only storage-class/length/NUL surface. Trusted seed validation
  before insert and a byte-preserving completed reopen must fatally reject invalid encoding before exact seed
  comparison; the markerless SQL fragment does not claim that codec.
- **A green four-object fragment is not the completed service namespace.** `[R]` The table plus
  `no_replace`, `immutable`, and `retained` proves at-most-one pre-marker history only. It does not insert a
  seed, give consumers their immediate parent, authenticate a service, write `registry:7`, install the
  canonical global manifest, or prove initializer/unknown-COMMIT/completed-reopen behavior.

Decision #49 is
**ACCEPTED / LOCAL FOUR-OBJECT SLICE IMPLEMENTED (46/46) / CURRENT-BYTE FABLE PENDING**. Its exact local
inventory is `platform_service_principals`, `platform_service_principals_no_replace`,
`platform_service_principals_immutable`, and `platform_service_principals_retained`, in that order. The
one-column `STRICT, WITHOUT ROWID` table has the sole BINARY TEXT primary-key conflict domain; the insert
guard rejects any existing row or exact `registry:7`. `[V]` The named gate passes 46/46 across Node
`DatabaseSync` and `better-sqlite3`, covering exact SQL/manifest and rollback, shape/domain controls,
malformed-UTF-8 boundary evidence, absent/non-Registry/exact-Registry markers, same/different-key,
multi-row/NULL and conflict/history attacks under both recursive-trigger settings, plus schema/TEMP/attached
tamper, including TEMP and main-FTS database-list shadows. Kernel-owner 110/110, publication foundation
178/178, fresh-root 43/43, ordinary-purpose 58/58,
typecheck, and diff checks pass as regressions. The earlier whole-slice internal adversarial verdict
`SHIP_DECISION_49_LOCAL — P0:0 P1:0 P2:0 P3:0` applies to its predecessor bytes. The later database-list
hardening was independently reviewed on the changed bytes with P0/P1 zero without relabeling that verdict;
mandatory current-byte Fable remains pending. This local pass supplies no exact-one seed, trusted UTF-8 codec/reopen,
consumer, global manifest, marker, initializer, Registry/product, O12, or Stage 04 credit, and fresh v12 has
no compatibility path.

---

## Service-principal seed-seam alternatives falsified while closing Decision #50

- **TypeScript branding or a look-alike object does not prove trusted seed capture.** `[R]` Structural casts,
  copied properties, and caller-created objects can reproduce a visible shape. The accepted token is an
  object identity whose owned exact bytes exist in a module-private `WeakMap`; absence from that map is
  `INVALID_INPUT`.
- **`String(value)` and boxed-string acceptance widen the trusted input boundary.** `[R]` Coercion can run
  proxy traps or user getters and a boxed `String` is not the accepted primitive. Capture accepts only a
  primitive string and performs no caller-controlled conversion.
- **`TextEncoder` alone is not a lossless scalar validator.** `[R]` An unpaired UTF-16 surrogate is replaced
  during encoding, silently changing the seed. Capture must reject lone surrogates before encoding and then
  enforce the 1..1,024-byte/no-NUL domain without trimming, normalization, case folding, or a prefix rule.
- **A normal text query or non-fatal decode is not a byte-preserving reopen.** `[R]` Driver text conversion
  can hide the retained bytes, non-fatal decoding can replace malformed sequences, and default BOM handling
  can erase a leading U+FEFF. Verification uses one unconditional raw-BLOB `queryAll`, fatal UTF-8 with
  `ignoreBOM: true`, exact re-encoding, domain revalidation, and expected-byte comparison.
- **Filtering by the expected seed or checking `COUNT(*)` first does not prove the exact retained graph.**
  `[R]` An expected-value `WHERE` collapses mismatch and wrong-cardinality states, while a preliminary count
  adds a second read and a second observation point. One unfiltered query returns every raw seed row; any
  cardinality other than one is `CORRUPT_STORED_SEED`, while one valid but different row is `SEED_MISMATCH`.
- **Mapping every thrown error to a seed code destroys the SQL boundary.** `[R]` Prepare, bind, constraint,
  and driver failures are not invalid input, stored corruption, or semantic mismatch. They pass through raw;
  only the three locally classified conditions use `INVALID_INPUT`, `CORRUPT_STORED_SEED`, or
  `SEED_MISMATCH`.
- **A successful insert followed by an optional or later assertion is not the fresh write seam.** `[R]` The
  helper must immediately run the same raw-BLOB exact assertion after the fixed insert and inside the same
  caller-owned transaction. If insert preparation/binding/execution fails, its raw error is thrown and no
  assertion query runs; if the insert succeeds but assertion finds a semantic defect, the exact typed code is
  returned. The immutable capture token remains reusable after either assertion use.
- **A green codec/read/write seam is not `initializeControlPlaneV12`.** `[R]` The accepted seam owns zero
  schema objects and no `BEGIN`/`COMMIT`/rollback, empty/partial/COMPLETE classifier, unknown-`COMMIT`
  disposition, Registry consumer, marker, global manifest, or product composition. The future initializer is
  its sole production owner and must still prove the complete publication graph.

Decision #50 is
**ACCEPTED / LOCAL ZERO-SCHEMA-OBJECT SEAM IMPLEMENTED (24/24) / CURRENT-BYTE FABLE PENDING**. It freezes primitive capture before
`BEGIN`, module-private exact bytes behind an immutable reusable runtime-proven opaque token, and a fresh
write helper whose one fixed plain parameterized `main.platform_service_principals` insert is immediately
followed in the same transaction by the same unconditional raw-BLOB exact-cardinality/fatal-codec/domain/
expected-byte assertion. Whitespace, line breaks, U+FEFF, and normalization-form distinctions are retained.
`[V]` The named gate passes 24/24; kernel owner 110/110, publication foundation 178/178, namespace 46/46,
ordinary purpose 58/58, fresh-v12 root 43/43, typecheck, and diff checks pass. Independent adversarial review
returned `SHIP_DECISION_50_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary and mandatory current-byte
Fable remains pending. The slice supplies no initializer, Registry, global publication, O12, Stage 04, or
product credit and creates no compatibility path.

---

## Configuration-C fragment alternatives falsified while closing Decision #51

- **Adding the three missing parent fields to the historical 76-object core is not a local replacement.**
  `[R]` That core freezes pre-Decision-#45 table and guard bytes. Co-installing, concatenating, or selectively
  overriding same-named objects creates two authorities or fails on object collision. The accepted ten-object
  fragment replaces the two historical config tables and guards and cannot share one manifest with them.
- **A side resolution-proof table does not make the canonical configuration parent complete.** `[R]` C must
  be directly FK-addressable and the parent itself must seal its exact child namespaces. The parent therefore
  stores `resolved_bundle_digest`, `tool_manifest_ref_count`, and `skill_ref_count`; there is no compatibility
  view or second proof authority.
- **Declared counts without a closed ordinal set do not prove complete references.** `[R]` A count alone
  admits gaps or shifted ordinals. Parent birth separately requires each actual kind count to equal its
  declaration and, for positive `n`, minimum ordinal zero and maximum `n - 1`; the child primary key then
  makes that exact set contiguous. Zero requires no rows.
- **A deferred child-to-parent FK does not prevent post-seal reference birth.** `[R]` It permits the intended
  child-first transaction but also accepts a new child when the parent already exists unless an explicit
  birth guard rejects that state. Child `no_replace` therefore checks parent existence in addition to both
  child conflict domains.
- **A child-side five-column FK declaration alone does not prove byte-exact asset identity.** `[R]` SQLite
  compares an FK using the parent key's collations. Decision #51 owns only the immediate child-side interface;
  byte exactness remains conditional on a final BINARY five-column asset-parent UNIQUE plus exact global-
  manifest closure. Local tests use unowned BINARY parent fixtures and earn zero asset-parent implementation,
  retention, or manifest credit.
- **Checking only a table's primary key is not no-replace closure.** `[R]` The child also has the per-kind
  asset-version UNIQUE; the parent also has creator-assertion and exact-C UNIQUE domains. Each domain is
  named by its `no_replace` guard before SQLite conflict handling, while UPDATE and DELETE are unconditionally
  rejected.
- **A deferred creator-assertion FK permits commit topology, not an absent creator at config birth.** `[R]`
  `creator_scope` requires the assertion already exist and exactly match organization, actor,
  `CONFIG_PUBLISH`, Agent, null Session, and trace; it also requires the Agent be `ACTIVE` with
  `next_config_version = NEW.config_version`. This is not a current-pointer mutation or audit event.
- **Treating schema-object order as consumer publication order invents a kernel decision.** `[R]` The
  ten-object inventory installs the child table before the parent table. “Child first” and “seed before
  consumers” constrain row birth. Decision #51 neither chooses nor revises the future kernel phase split.
- **Reusing the historical resolved-configuration v1 codec or its goldens would bless the wrong digest
  contract.** `[R]` The local SQL fragment checks only the bare digest domain; it does not derive semantic
  bytes. Decision #52's 19/19 pure-codec gate now implements the v2 codec and new goldens; trusted writer,
  fixed read, and completed control-plane reopen remain pending.
- **A green ten-object gate would not be a completed Registry or initializer.** `[R]` The local fragment
  cannot prove semantic digest reconstruction, Agent current pointer/audit, assertion consumption, remaining
  service consumers or Registry objects, canonical global manifest, marker, unknown-`COMMIT` classification,
  product composition, Stage 04, or O12.

Decision #51 is **ACCEPTED / LOCAL TEN-OBJECT SLICE IMPLEMENTED (55/55) / CURRENT-BYTE FABLE PENDING**.
`[V]` The named dual-driver gate passes 55/55 over exact object/SQL/physical/FK, creator/completeness,
conflict/history, and tamper boundaries; typecheck, diff checks, publication foundation 178/178, and
fresh-root 43/43 are green. The independent current-byte internal verdict is exact
`SHIP_DECISION_51_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary, and mandatory current-byte Fable
remains pending. This local evidence grants zero asset-parent, codec, global publication,
initializer, or product credit.

---

## Web-provenance, OIDC, policy, and configuration-codec alternatives falsified while closing Decision #52

- **A module-global provenance set is not composition-private authority.** `[V][R]` A disposable current-
  bytes probe accepted identity and interaction values minted by a second rogue boundary instance in the
  same realm. Public constructors plus one module-global `WeakSet` therefore prove only “issued somewhere by
  this module,” not “issued by this product composition.” Decision #52 replaces them with two independent
  factory-private issuer/acceptor pairs and deletes the global acceptors without an alias.
- **A visible brand, pair id, serialized token, or structural TypeScript type is forgeable provenance.**
  `[R]` Copying properties or replaying bytes can reproduce every visible shape. Authority is the value's
  membership in the exact pair's closure-private `WeakSet`; cross-process use requires authenticated RPC and
  receiver revalidation rather than serialization of object identity.
- **Accepting provenance after selector parsing, random-id generation, HMAC, or SQL is not fail-closed.**
  `[R]` Even a later denial can consume entropy, reveal selector behavior, execute reads, or leave writes.
  The matching acceptor runs first. Wrong-pair identity and interaction values must return
  `UNAUTHENTICATED` with zero SQL and zero DML.
- **Making `installation_id` temporarily optional creates two identity protocols.** `[R]` An optional field,
  fallback namespace, or dual payload makes old and final contexts simultaneously authoritative. The
  immediate capability migration retains the exact current payload; the installation-aware payload arrives
  atomically with retained installation/conversation parents and all consumers.
- **Treating reusable interaction scope as one-message evidence enables replay.** `[R]` Application,
  installation, and conversation membership says where an operation may occur, not which provider delivery
  authorized it. The future delivery capability must retain event identity, canonical request bytes, and
  raw digest under a server-minted one-use handle; identical intentional messages still need different
  handles.
- **An administrator group cannot bypass admission.** `[R]` Admission and administration answer different
  questions. The first administrator must match both configured OIDC GROUPs, and a service-principal row is
  attribution vocabulary rather than a way to bootstrap human authority.
- **Browser organization, installation, conversation, Agent, or Session values are selectors, not
  authority.** `[R]` The composition fixes organization/application, the database owns installation and
  conversation ids, and authorization derives actor/policy/Session scope server-side. A selector may narrow
  an already authorized result but cannot widen it.
- **Conversation entitlement is not administrator authorization.** `[R]` Interaction operations require
  both Agent allowlist membership and an exact action grant. Administrative reads/writes instead require
  exact organization- or Agent-scoped administrator grants; there is no generic `ADMIN` action and no
  conversation-entitlement shortcut.
- **A digest or count is not retained authorization/audit closure.** `[R]` Every accepted first-slice write
  mints one current actor assertion and must close it through one exact durable fact plus its action-specific
  actor audit in the same transaction. Reads mint no assertion. Denial has no product side effect.
- **`JSON.stringify`, semantic equivalence, or a hash of the prior digest is not configuration-v2
  canonicality.** `[R]` Property insertion order, escaping, BOM handling, Unicode replacement, and caller
  projections can change bytes while leaving a plausible object. Decision #52 fixes key order, scalar
  escaping, raw UTF-8, v2 domain framing, reference ordinals/ids/raw32 digests, and byte-exact stored reopen.
  The resolved digest hashes canonical configuration bytes plus ordered refs directly; it does not hash only
  `configuration_digest` or reuse a v1 domain.
- **A TypeScript canonical object or parsed stored JSON is not a genuine codec token.** `[R]` The codec uses
  closure-private provenance, owned frozen snapshots, fresh byte copies, and exact plain-data/fixed-byte-view
  inputs. Stored bytes must fatal-decode, exact re-encode, validate, regenerate, and compare byte-for-byte
  before hashing; semantically equivalent noncanonical bytes are corruption.
- **Accepting an asset direction does not freeze an asset schema.** `[R]` Decision #52 required parent-last
  content sealing, the BINARY five-column Decision-#51 interface, authenticated writer context, actor audit,
  and content idempotency, but by itself accepted no table/object count, columns, keys, guards, or Tool/Skill
  digest domain. Decision #53 now separately freezes the exact asset schema and codec bytes; Decision #54
  separately freezes its exact local identity-ingress schema and pure-crypto bytes.
- **A green capability or pure-codec slice is not the final Web/control-plane product.** `[R]` Decision #52's
  26/26 capability gate proves only the immediate Choice A provenance replacement over the existing payload;
  its 19/19 codec gate proves only Choice D's pure, zero-SQL canonicalization/framing/token/parser contract.
  Neither proves Choice B/C identity-policy/OIDC schema or writers, an installation-aware payload, a product
  route/UI, Decision #53's separately accepted asset implementation, a global manifest, marker, initializer,
  completed control-plane reopen, Stage 04, or O12.

Decision #52 is **ACCEPTED / LOCAL CAPABILITY + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE
PENDING**. `[V]` The capability and codec gates pass 26/26 and 19/19. Independent current-byte internal
verdicts are `SHIP_DECISION_52_CAPABILITY_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_52_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`; they are supplementary, and mandatory Fable review
remains pending. `platform-registry` 93/93, publication foundation 185/185, configuration-C 55/55,
typecheck, and diff checks pass as regressions. There is no compatibility path. Decision #53 is now
**ACCEPTED / LOCAL FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**:
its named gates pass 294/294 and 73/73, with exact independent verdicts
`SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. Decision #54 is now **ACCEPTED / LOCAL
FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA + PURE CRYPTO SLICES IMPLEMENTED / CURRENT-BYTE FABLE
PENDING**; Stage 04 and O12 remain `NOT PASS`.

## Agent-asset schema and codec alternatives falsified while closing Decision #53

- **A redundant Skill byte-size column is not extra safety.** `[R]` Storing `file_byte_size` beside the BLOB
  creates two retained authorities that can disagree. Decision #53 keeps only `length(file_content)` per row;
  the parent seal derives the direct total from those stored bytes.
- **A parent primary key plus SQLite conflict handling does not close immutable history.** `[R]` The asset
  parent has six declared conflict domains counting its primary key, while the Skill child has ordinal and
  path domains. Every domain must enter exact `no_replace` closure, and all three tables independently reject
  UPDATE and DELETE. Parent-first birth or a late child would permit an incomplete or rewritten asset, so
  children are born first and the parent seals exact count, byte total, and dense Skill ordinals last.
- **`json_valid`, `JSON.stringify`, an old `ToolManifest`, or permissive placeholder matching is not Tool-v2
  canonicality.** `[R]` Storage JSON validity does not prove well-formed retained UTF-8 or the accepted key,
  escape, number, scalar, order, and placeholder grammar. The digest must frame the exact canonical JSON
  under `agent-platform/tool-manifest/v2`, and T1–T5—not a semantic look-alike—define the reproducible bytes.
- **Per-field bounds do not bound aggregate canonical allocation.** `[R]` Many individually valid Tool enum
  values can amplify into an oversized canonical result. The accepted codec performs an exact escaped-byte
  preflight before aggregate/final output allocation, retaining at most one short numeric spelling scratch.
- **A driver-decoded Skill path, general YAML parser, or body trim destroys retained identity.** `[R]`
  Stored parsing receives raw `filePathBytes`, fatally round-trips them, and rejects U+FEFF/topology defects.
  `SKILL.md` uses the closed scalar frontmatter subset and strips only its envelope; raw EOL, comments,
  quoting, explicit-false spelling, and body whitespace remain digest inputs. S1–S7 define the exact v2
  framed bytes.
- **A frozen structural look-alike or a union acceptor is not codec provenance.** `[R]` One shared module owns
  two disjoint closure-private provenance maps and kind-specific acceptors. Tool never accepts Skill, Skill
  never accepts Tool, and a copied/proxied/reloaded/structurally equal object is not an asset token.
- **A pure stored parser is not a fixed SQL reader, writer, audit chain, or published control plane.** `[R]`
  Decision #53 accepts local schema bytes and pure Tool/Skill codecs only. SQL reader/query, trusted writer,
  content-idempotency transaction, actor-audit reverse totality, authorization, id/time minting, global
  manifest, marker, initializer, completed reopen, configuration integration, Runtime invocation, Admin
  API/UI, Stage 04, and O12 remain `[U]`, unimplemented, and zero credit.
- **Research recomputation is not checked-in implementation evidence.** `[R]` The hash-pinned confirmation
  packet and exact drafts made the SQL/vector choices independently reproducible, but their scratch checks do
  not establish production/test current bytes. Separate checked-in gates now do: the fourteen-object schema
  passes 294/294 and the pure codec passes 73/73, with independent current-byte verdicts
  `SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and
  `SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. Decision #53 is therefore **ACCEPTED / LOCAL
  FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**; these local results
  still grant no SQL reader/writer, audit/global publication, initializer, Runtime/UI, Stage 04, or O12 credit.

The superseded preparation packet is retained only as `[R]` history. Fresh final-v12 has no historical asset
table, v1 digest, migration, alias, dual reader/write, compatibility fallback, or repair path.

## Identity-ingress schema and crypto alternatives falsified while closing Decision #54

- **Raw provider subjects, browser tokens, CSRF values, or text digest aliases are not identity authority.**
  `[R]` Decision #54 stores only raw 32-byte HMAC-v2 verifier/lookup/token/CSRF digests. Provider lookup
  frames exact organization, issuer, and subject bytes; GROUP/ROLE spelling is retained BINARY text under a
  sealed parent. The one deployment root and its four derived keys never become stored columns or exports.
- **One public crypto helper or structural token is not a capability boundary.** `[R]` The pure module owns a
  one-use root capture and six factory-private capability/material surfaces. Wrong-factory, wrong-kind,
  copied, proxied, reloaded, accessor, and structural look-alikes reject before retained material is exposed;
  bounded text rejects before encoding/crypto, and owned mutable root/random/decoded/HMAC scratches clear on
  the frozen paths.
- **A globally unique CSRF digest or token-only lookup is not request authentication.** `[R]` CSRF has no
  global UNIQUE authority and is compared only after selecting the exact organization/application/
  installation session row. Later readers must also recheck session expiry/revocation, ACTIVE Actor status,
  byte-equal issuer, exact Origin, and authorization; the local schema and HMAC cannot replace those reads.
- **A markerless identity carrier and valid HMAC are not OIDC, publication, authorization, or product UI.**
  `[R]` The four-table/eighteen-object fragment and pure crypto own no SQL reader/writer, installation/Actor/
  session minting transaction, provider/login/callback/route/cookie, concrete secret adapter, initializer,
  completed reopen, global manifest, policy/grant/allowlist graph, Agent/config/asset Admin UI, CLI,
  Connections/tokens, Runtime integration, Stage 04, or O12. All remain `[U]`, unimplemented, and zero credit.
- **Research recomputation and accepted draft bytes are not checked-in implementation evidence.** `[R]`
  Separate checked-in gates now pass 32/32 for the schema, 27/27 for pure crypto, 21/21 for source ownership/
  replacement, and 199/199 for the publication foundation, with zero skip/todo. The integrated independent
  verdict is `SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0`; mandatory current-byte Fable
  remains pending. Decision #54 is therefore **ACCEPTED / LOCAL FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA +
  PURE CRYPTO SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**, not a completed Web/control-plane product.

The superseded preparation packet is retained only as `[R]` history. Fresh final-v12 has no historical
identity ingress, legacy digest/key domain, migration, alias, dual read/write, compatibility fallback, or
repair path.
