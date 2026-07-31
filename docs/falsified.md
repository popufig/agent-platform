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

> **This is why `author_actor_id NOT NULL` is a hard constraint learned from evidence, not a
> preference. Attribution added after launch cannot be backfilled.**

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
  namespace**. It is the unprivileged-uid drop (#17) that blocks it. So #17 is a boundary, not
  hardening — the same conclusion CVE-2026-46695 reached from the other direction.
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
- **The daemon's own RPC endpoint is reachable from tenant code in the rig.** `[V]` `nc -z 127.0.0.1 9090`
  from `Shell.exec` as uid 65534 connects. It is unauthenticated and resolves paths as root, i.e. above
  the uid drop that carries the rig. No gRPC-capable client exists in the guest image today, so this is
  reachability rather than a demonstrated exploit — but `Shell.exec` exists to run tenant-supplied
  binaries. Authenticated by decision #24; the structural fix stays open as **O10**.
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
- **`Health` cannot distinguish N sandboxes from one sandbox N times.** `[V]` It returns
  `{root, openat2ResolveSupported, kernel, isolated}` and nothing else, so daemons from one image answer
  byte-identically. Adding a `session_label` to it was considered and rejected twice over: #24 records
  that every added method is tenant-reachable from the moment it exists, and more decisively a label is
  an assertion from CONFIGURATION, not a measurement. Containment is a nonce that exists in one namespace
  and not another, or it is not evidence.
- **"No slot saw a foreign nonce" passes vacuously if the probe sees nothing at all.** The first version
  of the matrix would have gone green against a daemon that refused every read. The diagonal is now the
  positive control: a slot blind to its OWN nonce fails the run. And the aliased negative control
  (`make fleet-isolation-alias`) exists because a green matrix with no demonstrated ability to go red is
  not a gate — `[V]` it reports 12 findings in exactly the BLIND/LEAK pattern the aliasing predicts.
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
