# Multi-Tenant Agent Platform — Design v7

**Current capacity override (decision #28):** about 100 registered Agents, 1,000 Sessions per Agent
(~100,000 total), and up to 50 concurrently sandbox-bearing Sessions per Agent: a fleet-wide peak of 5,000
HOT sandboxes. Model-only Runtime concurrency is a separate `[U]` capacity axis. The 2,000-Agent / ~400
active calculations retained below are historical v7 inputs, not current fleet-sizing evidence; pricing,
density, and recovery gates must be rerun for the new target.

**Scope:** one platform, runtime outside the sandbox, one ephemeral sandbox per Session that currently
needs tenant-code or tool execution, Sessions concurrent across an Agent and turns serial within one
resolved Session.

**Status of evidence:** `[V]` verified in source at the cited file:line, or measured on this machine.
`[R]` = a claim an adversarial verifier **refuted**; the corrected form is what appears here.
`[A]` = assumption needing Boss's confirmation. `[U]` = unverified and gating a decision.

Supersedes v6 (whose §0 argued the opposite of this document — see Appendix B).

---

## 0. Verdict

**Boss's architecture survives audit. Build it.**

| Boss's position | Verdict |
|---|---|
| Agent runtime OUTSIDE the sandbox | ✅ Viable. pi's `packages/agent` is the right base and is unusually well-suited. |
| pi loads tools/skills FROM the sandbox | ✅ `[V]` Verified true. Skill discovery is 100% `ExecutionEnv`-routed. |
| One persistent sandbox per agent | ✅ With one refinement: split the noun (§1). |
| A full runtime per sandbox is "too heavy" | ⚠️ Right in magnitude, **wrong axis**. The heavy thing is your *other* premise (§4). |
| Sessions concurrent, session-internal serial | ✅ Directly supported by the harness's existing queues. |

**Two things change.**

1. **"沙箱已经启动" must become hot/warm/cold, not literal always-on.** `[V]` Always-on at 2000 agents
   pins ~250 GiB ≈ **$1,510/mo**, and that cost is *identical* under both runtime placements. Runtime
   placement is a **$92–515/mo** decision. You are optimizing the small axis by a factor of ~3.
2. **The real cost of runtime-outside is the tool set, not the sandbox.** `[V]` `coding-agent/src/core/tools/`
   is **4,072 LOC with zero `ExecutionEnv` references** — none of it is reusable, and reusing it is a
   cross-tenant disclosure bug. Budget **~4–4.5 engineer-months** for tool parity. That is the price of
   this architecture and it is worth paying, but it must be on the plan.

---

## 1. Split the word 「沙箱」 — twice

The word covered several different things at once, which is why Boss's model and FastClaw's looked
incompatible. Boss made the second cut himself: **沙箱文件 vs 沙箱实例**.

| Noun | Scope | Lifetime | Why |
|---|---|---|---|
| **Sandbox instance** (container, shell, PID ns, ports, installed packages) | **per session** | ephemeral — created on demand, idle-evicted | This is what makes 「单 session 串行」 true. Sharing a shell across concurrent sessions means one `cd` corrupts the other. **Never the source of truth.** |
| **Sandbox files** (「过程文件」) | **per session** | **durable, 30-day retention**, content-addressed in object storage | The source of truth. A session from days ago rehydrates a *fresh* instance from these. |
| **Configuration** (skills, CLI config) | **per agent** | versioned, admin-published | Read-only. `[R]` **Corrected:** the 5.4 revision (O6) makes skills multi-file and able to ship executable scripts, so they *are* materialized in the sandbox — as a **read-only layer mounted, not captured**, keyed on `hash(skill_set_version)` ([lifecycle.md](specs/lifecycle.md) §2). The original "synthesized by the RPC server and never materialized" holds only for a single-file `SKILL.md`, which O6 rejected. |
| **Transcript** | **per session**, searchable **per agent** | control-plane DB, audit retention (6 yr if regulated) | Outlives the files. After 30 days a session is still searchable and readable — it just rehydrates with an empty filesystem. |
| **Turn serialization** | **per resolved session id** | — | Boss's requirement, verbatim. |
| **Security boundary** (network policy, secrets, quota, image) | **per agent** | — | Multiple session-instances of one agent live in one tenancy envelope. |

`[R]` **What this deletes from earlier drafts.** With no shared mutable workspace between sessions,
these are all moot and must not be built: the `workspace/shared/` + `workspace/members/<actor_id>/`
two-tier tree; the per-agent sandbox exec lease; per-session git worktrees over a canonical repo; and
the entire class of "two sessions both run `npm install` / `git checkout` in one tree" races that an
earlier round spent a full audit on. **What sessions of one agent share is configuration (immutable)
and searchable history (read-only) — not files.**

The remaining shape is JupyterHub's: per-scope persistent state, per-session ephemeral compute.

`[R]` **Correction to what I told you last turn:** I said FastClaw already implements the per-agent
durable store. It does not. `internal/workspace/localfs.go:63-74` (`scopeDir`) keys the durable store on
the **full `(agent, project, session)` tuple**. FastClaw is session-scoped at *both* layers by default;
the only agent-shared durable tree is the coding-agent path via `registry.go:573-577`, which collapses
the session segment to `""`. So the three-noun split is **work to be done**, not something to inherit.

`[V]` Also: per-session cwd isolation exists on **zero** backends. `docker_executor.go:90/111/123/131`
passes the literal `"/workspace"` on every call, exactly like `e2b_executor.go:449` and
`boxlite_executor.go:429`. The `(projectID, sessionID)` workdir logic at `docker_executor.go:276` is
computed and then discarded.

---

## 2. Why pi `packages/agent` is the right runtime base

You were right and my previous conclusion was wrong. The verified property:

`[V]` Across all 24 non-test files (8,273 LOC) of `packages/agent/src`, **exactly one file touches the
host**: `harness/env/nodejs.ts` — and that file *is* `NodeExecutionEnv`, the swappable implementation.
Tracing the full static import graph from `index.ts`: **45 modules, zero node builtins, four npm deps**
(`pi-ai`, `ignore`, `typebox`, `yaml`).

`[V]` The split is deliberate, not accidental. `src/node.ts` exists solely to export `NodeExecutionEnv`
via the separate `./node` subpath; `src/index.ts` does not export it. **A runtime importing the root
entrypoint never loads a single node builtin.** `docs/agent-harness.md:485` documents the policy
("Keep Node-specific APIs isolated under `src/harness/env/nodejs.ts`") and lists "Remaining: None" —
this is a recently completed intentional refactor.

`[V]` Your specific claim about skills, confirmed line by line — `harness/skills.ts` imports only
`ignore`, `yaml` and `./types`, and all 8 filesystem touches go through `env.*`
(`:56, :113, :130, :189, :202, :238, :325, :337`). Path arithmetic deliberately avoids `node:path`
in favour of pure string helpers (`skills.ts:352-375`). Session storage is typed
`Pick<FileSystem, "readTextFile"|"readTextLines"|"writeFile"|"appendFile">` (`jsonl-storage.ts:6`) —
it *structurally cannot* touch anything else. Prompt templates have zero imports.

`[R]` **One precision correction, and it matters practically.** The right word is **host-free**, not
**chokepoint**. `agent-loop.ts` and `agent.ts` contain zero `env` references, and `AgentHarness` touches
`this.env` at one line out of 1037. Nothing is being *choked* — there is simply nothing there to escape.
That is exactly the property you need, but it means **the property does not automatically extend to the
tools you write.** Which is why §3 Fix 1 exists.

**"Zero built-in tools" is therefore an asset, not the liability I called it.** A blank slate is zero
built-in host-escape paths to audit.

---

## 3. What must be fixed before two tenants share one runtime process

`[V]` The good news, established by a verifier who went looking for the hermes-style singleton swamp:
`packages/agent` has **zero module-level mutable state, zero import-time side effects, zero process
handlers, zero dynamic imports**, and a required non-defaulted `env`. Multiplexing is architecturally sound.

Every remaining blocker is in `pi-ai`'s credential layer or in glue you have not written yet.

### P0 — hard blockers

**1. Enforce the boundary with `node --permission`, don't rely on convention.**
Your outside runtime needs zero `child_process` and near-zero filesystem, which makes Node's permission
model an exact fit. `[V]` A verifier **ran the spike**: with `--allow-child-process` absent, `spawn`
throws `ERR_ACCESS_DENIED` process-wide; out-of-jail fs reads throw; **net and TLS survive**.
`packages/agent/package.json` requires node ≥22.19.0 so the flag is available (still experimental on 22.x
— pin and test).
Two measured gotchas the researcher missed: **`worker_threads` is also denied** (needs `--allow-worker`),
and **`process.env` stays fully readable** — so this gives you *zero* protection against credential
exfiltration. That is P0 #3's job, not this one.

**2. The pi extension loader must never run in the shared runtime.**
`[V]` `packages/coding-agent/src/core/extensions/loader.ts:419` is a **jiti loader that executes
arbitrary TypeScript**, discovered at `cwd/.pi/extensions/` (`:694-695`) — i.e. *inside the workspace*,
which under your design is *inside the sandbox* — and `:48-60` hands that code the pi-ai `compat`
entrypoint, the OAuth module, and all providers.
**So "the sandbox holds skills and config" is false in pi's own product model: an agent's config
directory is executable code.** Either the shared runtime never runs the extension loader (extensions
become sandbox-side tools behind the RPC boundary), or you are back to process-per-tenant. Decide
explicitly. This ranks above everything else on this list.

**3. Credential isolation is a dependency-boundary problem, not a config problem.**
`[R]` The obvious fix (construct a per-tenant `ProviderEnv`) **does not work**: `provider-env.ts:45-52`
falls back to host `process.env` **per key, with `||`**. The correct control is a CI lint on the import
graph: **never import `@earendil-works/pi-ai/compat`, `/oauth`, or unvetted `/providers/*` into the
shared runtime.** Strictly stronger than freezing the registry, and one grep to enforce.
`[V]` Caveat for whoever writes that grep: **pi-ai deliberately obfuscates its node loads** via
`import(specifier)` and `"node:" + "fs"` to survive browser bundling. A naive `grep 'from "node:"'`
will never match. Lint the resolved import graph, not the source text.

**4. Ban interactive OAuth in the shared runtime.**
`[V]` `anthropic.ts:157` binds port 53692, `openai-codex.ts:369` binds 1455, `radius.ts:207` binds its
own — **fixed ports on the shared host**. Two tenants authenticating concurrently means `EADDRINUSE` at
best and **one tenant's authorization code delivered to another tenant's callback server** at worst.
Credentials enter only via the control plane's credential store.

**5. Wrap the fleet-wide cleanups.**
`[V]` `cleanupSessionResources()` (`ai/src/session-resources.ts:12`),
`closeOpenAICodexWebSocketSessions()` and `resetOpenAICodexWebSocketDebugStats()`
(`api/openai-codex-responses.ts:831,852`) all default to **fleet-wide** when the sessionId is omitted.
Make the sessionId mandatory at your wrapper.

**6. Install a surviving `unhandledRejection` handler.**
`[V]` `ai/src/env-api-keys.ts:14-24` fires three floating promises with no `.catch()` at import time.
Under Node ≥15 defaults, one unhandled rejection takes down **every** tenant in the process.

### P1 — for team agents specifically

**7. Per-agent turn queue: `[R]` ~20 lines, not a port.** The researcher claimed the harness throws
`"busy"` at a second concurrent user. It does not — `[V]` `AgentHarness` already ships three queues
(`agent-harness.ts:183` `steerQueue`, `:185` `followUpQueue`, `:187` `nextTurnQueue`) plus a
`settled{nextTurnCount}` signal, and a concurrent caller is routed to `nextTurn()`. You are wiring glue
onto an existing event, not porting FastClaw's manager.

**8. Decouple event fan-out.** `[V]` `emitAny`/`emitOwn` await subscribers **sequentially inline**
(`agent-harness.ts:220-238`). With several people watching one team agent, one slow client stalls
everyone's turn. Bounded per-subscriber queue, drop-oldest, never `await` a socket write in the loop.

**9. Bound `abort()`.** `[V]` It awaits `waitForIdle()` with no timeout (`:991` → `:1008`); a wedged hook
hangs it forever.

### P2 — scale hygiene

**10.** `[V]` `getPathToRoot` is O(n²) via `path.unshift()` (`jsonl-storage.ts:296-309`) — **measured
4.24 ms of synchronous event-loop block per iteration at 10k entries**, blocking *every* tenant.
Replace with push+reverse.
**11.** `[V]` Retained memory never shrinks after compaction: `entries` keeps everything (`:276`) while
compaction only filters at context-build (`session.ts:57-80`). Evict idle sessions, reopen on demand.
**12.** `[V]` `nodejs.ts:389` reports `exitCode: 0` for signal-killed processes — reproduced live:
`exec('echo hello; kill -9 $$')` returns ok/exitCode 0. In shared multi-tenant sandboxes the OOM killer
fires constantly and **the model will be told the command succeeded.** One-line fix, months of
unexplainable agent behaviour if left.

---

## 4. The cost model — you are optimizing the wrong axis

All measured on this machine or from primary pricing sources.

| Quantity | Measured |
|---|---|
| Node agent runtime, resident | `[V]` **244.3 MB** |
| Thin RPC shim, resident | `[V]` **4.2 MB** (58× ratio — your instinct was right) |
| Loaded harness RSS | `[R]` **74.9 MB**, not the 150 MB first estimated |
| Marginal cost per additional session in one process | `[V]` **0.98 MB** |
| Runtime cold start | `[V]` **440 ms** |
| Thin sandbox vs runtime-bearing sandbox | `[R]` **~1.55×** (135 MB vs ~210 MB), not 2.1× |

**The 41× win is multiplexing, not placement.** At 50 sessions per process the effective per-session
runtime cost drops from 244 MB to **5.9 MB**. `[V]` This is only available because `packages/agent` has
zero module state — it is the *actual* justification for runtime-outside.
**If you are not going to multiplex, runtime-outside is strictly worse than runtime-inside** (354.0 vs
345.8 GiB at 20% concurrency). Multiplexing is not an optimization here; it is the whole point.

**The decision that actually costs money, at 2000 agents:**

| Decision | Cost delta |
|---|---|
| Runtime inside vs outside | **$92 – $515/mo** |
| Always-on vs idle-evict | **$1,246 – $1,433/mo** |

`[V]` Your premise 「用户的某个会话进来的时候，对应的沙箱已经启动」 pins ~250 GiB ≈ **$1,510/mo**,
and it costs the same under either runtime placement. Runtime-outside *with* always-on sandboxes is
**7.1× worse at 5% concurrency** than runtime-*inside* with idle-eviction.

**Fix the lifecycle before relitigating placement.** Three tiers:

- **Hot** — in-flight sessions only (~100 of 2000 at 5% concurrency)
- **Warm** — snapshot on local NVMe, restore in tens of ms to ~1 s (~300 recently active)
- **Cold** — content-addressed delta in object storage, rebuild 2–30 s (~1600)

Plus predictive pre-warm for the top-N agents by recent activity. Users then *experience* "already
running" at p95 without paying for 2000 live sandboxes. Every provider on the market converged on this.

**Whole-fleet numbers at 2000 agents / ~400 peak concurrent executing sessions:**
self-hosted ≈ **$3.6k/mo** (4 × 32vCPU/128GiB + ~900 GB storage) vs E2B-metered ≈ **$47k/mo** at 90 s
idle TTL, **~$159k/mo** always-on. `[V]` Storage is a rounding error — $0.30–47/mo per 1000 agents after
dedup. Do not let storage drive the design.

`[V]` Sizing trap: **the container-count delta between per-agent and per-session sandboxes is only
+30–40% self-hosted (~$1.2k/mo)**, because idle containers are nearly free and RAM tracks active
processes. More sandboxes is not the expensive part. **Idle TTL is** — FastClaw's default is 10 min
(`internal/gateway/userspace.go:152-154`); 90 s is a 2.2× swing on the bill.

---

## 5. The RPC boundary

**Transport: gRPC (or Connect) over `AF_VSOCK`, inbound only. Never export the filesystem outward.**

The direction argument is the strong one and it survived refutation: an inbound RPC server means your
parser runs **inside** the sandbox — compromise it and the attacker gains the sandbox they already own.
Exporting the filesystem outward puts **host** code (host VFS, virtiofsd, or a FUSE daemon) in the
position of parsing guest-controlled paths and metadata, where one symlink-escape or TOCTOU bug is a
full sandbox→host escape. And a filesystem export cannot carry `exec` anyway, so you need the inbound
channel regardless. Exporting outward buys nothing and costs you the escape path.

One static-linked Go or Rust daemon in the guest (~10–15 MB RSS, ~50–200 µs RTT): 16 unary `FileSystem`
methods, one server-streaming `exec` with interleaved stdout/stderr frames plus a terminal exit code,
gRPC cancellation wired to all 16 `abortSignal` sites, and a connect-time handshake to resolve the
synchronous `cwd` property.

`[V]` **Avoid a Python in-sandbox agent server.** SWE-ReX measures **30.04 MiB × 1000 tenants = 30 GB of
RSS bought before any agent does any work.** A Go static binary is 10–20 MB.

### Implementation notes that will bite

- `[V]` **`cwd` is a mutable public field** (`types.ts:262`). Make the sandbox-side server authoritative;
  treat the client's `cwd` as a hint it re-validates. A runtime-side mutation must not move the jail.
- `[V]` **The interface has no confinement concept.** `absolutePath` explicitly resolves paths "without
  requiring [them] to exist" (`types.ts:264`).
  `[R]` **This used to read "confinement is 100% the RPC server's job", which is now false.** Decisions
  #18/#20/#22 moved confinement to the per-session mount namespace; the RPC server's `openat2` is depth
  (magic-link refusal and TOCTOU-free resolution), and under `-root /` it does not refuse `/etc/passwd` at
  all — correctly, because that is the session's own base image.
- `[V]` **Never throw.** `types.ts:256-258` — every RPC failure (timeout, disconnect, dead sandbox) must
  map to a `FileError`/`ExecutionError` code, not a rejected promise, or the non-throwing invariant the
  entire harness assumes breaks.
- `[V]` **POSIX only.** `skills.ts:352-375` hardcodes `/`. Do not ship a Windows sandbox.
- **Atomic writes:** every `writeFile` = write temp + `rename(2)` in the same fs. ~20 lines, kills torn
  reads unconditionally. Do this first — it is nearly free.

### Chattiness: real, fixable, and previously overstated

`[V]` Measured by instrumenting `NodeExecutionEnv`: **186 RPCs to load 30 skills.** 100 skills = 606
`FileSystem` calls = **20–33 s**. `[V]` The same 100 skills load in **82–91 ms** via a single batched
`find -exec cat`. **250× win, requiring no interface change.**

`[R]` Two corrections to the first-round analysis:
- The claimed "870× faster to grep inside the sandbox" is an artifact of comparing *one process spawn per
  file* against ripgrep. Batched, rg-inside beats pull-everything by **2–6×**, not 870×. Still the right
  choice, not a catastrophe if you get it wrong.
- The dominant RPC cost is **per-directory ignore-file probing** (93 probes), not symlink resolution — so
  a generic `Walk(root, filter)` does **not** fix it on its own. Batch the ignore-file reads specifically.

`[R]` **Ordering correction — this reverses the first-round advice.** Write tools against **`Shell.exec`
first**; grep, find, ls, ranged read and walk are all one-liners there. Add `FileSystem` methods only
where a shell round-trip is genuinely wrong. Of the five proposed interface extensions, only two are
forced by the interface rather than by API shape.

### The two interface gaps that are genuinely forced

- `[V]` **No stdin.** `grep -c stdin types.ts` = 0, and it is worse than it looks: `nodejs.ts:319-321`
  already consumes `child.stdin` for the command payload. Add `exec(…, {stdin?: string})`.
- `[V]` **No persistent shell session** — `exec` is one-shot, so `export` / `nvm use` /
  `source .venv/bin/activate` silently do not persist. Copy SWE-ReX's shape
  (`createSession`/`write`/`read`/`interrupt`/`kill`), don't copy its runtime.
- Also worth adding: `readTextLines(offset)` (kills the "transfer the whole file to read line 5000" tax),
  and `ExposePort(port) → url` (lifted from FastClaw's `PortExposer`) — which is what makes MCP survivable.

### MCP — decide now, before someone spawns it on the host

`[V]` **pi has zero MCP support anywhere in the monorepo.** `[V]` FastClaw spawns tenant-configured
**stdio MCP servers on the runtime host with `os.Environ()`** (`internal/mcp/stdio.go:36-45`).
`[R]` A verifier downgraded this from "live security hole" to *latent design hazard* — fair, since it is
not currently a sandbox escape — but under a 1000-tenant shared runtime it becomes arbitrary code
execution on your control plane with your credentials in the environment.

**Decision: the MCP client lives inside the sandbox.** The sandbox-side RPC server owns MCP server
lifecycles; the outside runtime sees MCP tools as ordinary `AgentTool`s whose `execute` is an RPC call.
Zero new interface surface, zero host process. Until `ExposePort` exists, **forbid stdio MCP entirely,
allow remote HTTP MCP only.** Letting MCP become the one subsystem that host-spawns voids everything else.

---

## 6. Team agent execution model

**RESOLVED.** N sessions concurrent per team agent, each session serial. **A session is shared —
multiple members interact with the agent inside one session.** Sessions are mutually isolated: no shared
mutable workspace. What crosses session boundaries is configuration (immutable) and searchable history
(read-only).

`[R]` The external evidence moved this way during the audit, against my own earlier recommendation. The
first-round case for per-actor sessions rested on Anthropic's "Claude Code in Slack"; that page now
carries a **retirement notice with a 2026-08-03 migration deadline**, and its replacement (Claude Tag)
ships shared org identity, a session shared by everyone in a thread, cross-actor steering as a feature,
and workspace-wide shared memory. `[V]` hermes likewise defaults `thread_sessions_per_user=False`
deliberately (`session.py:867, :986-987`).

**The consequence Boss has explicitly accepted: the confidentiality boundary is the AGENT.** Anything
any member says in any session of an agent is searchable by anyone who can reach that agent. Note the
same agent may be deployed into several channels with different membership — that does not create a
second platform boundary, because *who may see, invoke, and continue a session is the interaction
application's decision, not the platform's* (§7.5). `[R]` The earlier text inferred that different
people needed no special access handling. That conflated Agent-level confidentiality with application
reachability: the application must separately allowlist the external conversation and the actor/group/role
on every interaction. This decision makes §7.6's taint and exit gating **load-bearing** rather than
defence-in-depth: search becomes the implicit cross-session history channel, and it is agent-wide by
design.

### Layers

1. **Route on the resolved session id, never the routing key.** `[V]` This is hermes's `turn_lease.py`
   lesson: routing-key guards cannot see a many-to-one collision.
2. **Transcript lease per session id** — Redis, TTL 60 s, heartbeat 20 s, generation-scoped and
   identity-checked release. `[V]` Not an in-process map: both FastClaw's `taskqueue/queue.go:56` and
   hermes's `turn_lease.py:117-119` are process-local and will not survive your replica count.
   **Fail open with a loud ERROR** — a wedged session is worse than a rare unserialized turn.
3. ~~Sandbox exec lease per agent~~ — **not needed.** There is no shared tree to arbitrate.
4. ~~Git worktree per session over a canonical repo~~ — **not needed**, same reason. Each session's
   files are its own, durable for 30 days, hydrated into a fresh instance on resume.
5. **Attribution — establish it before anything is persisted.** The interaction application authenticates
   the actor and retains the verified source/assertion evidence; the Runtime's private dispatcher and
   one-shot pi origin seam then create one Session-scoped, ownerless Transcript Action with non-null
   author/origin, trace, `round_seq`, and canonical contributors. Each physical entry attempt separately
   binds that Action to the exact current publishing mutation. Do **not** add a caller-filled `actor_id` to
   `UserMessage`, carry `(turn_id, actor_id)` as provenance over RPC, derive author from mutation ownership,
   or text-prefix an actor name. Those inputs are attacker-controlled or conflate action identity with an
   execution attempt. This is the Decision #41 replacement for the older tuple in Decision #4.

### Residual risk that no sandbox design removes

**`[V]` The daemon's RPC endpoint runs as root and is reachable from tenant code — over *both* transports.**
Measured 2026-07-30: from `Shell.exec` as uid 65534, `nc -z 127.0.0.1 9090` connects; and a guest-local
`AF_VSOCK` connect reaches a `VMADDR_CID_ANY` listener as uid 65534 (`TestVsockLoopbackReachability`), so
production's `vsock` has the same property. The listener is the daemon's own control channel — it resolves
paths as root, above decision #17's uid drop. **Authenticated as of decision #24** (per-session token,
no method exempt, the isolated daemon refuses to boot without one), which is depth rather than a boundary:
the endpoint still *answers*. The remaining fix is **O10 option (a)** — the daemon dials out and there is no
in-guest listener to reach. Bounded meanwhile by the namespace (`RESOLVE_IN_ROOT`) and by `Exec` dropping to
the tenant uid unconditionally, so a client of this API gets root *file* access inside one session, not an
escape and not root code execution.

**Every session of a team agent wields the team agent's full credentials.** An injected session acts with
the same authority as any member. Containers do not help. Only scoped short-lived tokens, an egress
allowlist, and per-action approval help. **Scope the service identity to what is safe for the
least-trusted person who can prompt it.** Do not let the sandbox work create the impression this was
addressed.

---

## 7. Session isolation and searchable history

Session isolation is **not one mechanism — it is four independent channels, each separately gated.**
If any one leaks, the strength of the other three goes to zero.

### 7.1 Layer 1 — Transcripts live in the control plane, never in the sandbox

`[V]` pi injects the tool environment and the session store as **two parallel, unrelated fields**:
`harness/types.ts:825-826` declares `env: ExecutionEnv;` and `session: Session;` side by side, and
`agent-harness.ts:192-193` assigns them independently. **The harness never derives the session from
`env`.** Across the whole class, `this.env` appears exactly twice (`:192` assignment, `:335` passed to
the user's systemPrompt callback).

`[V]` There are **three** independent seams, in decreasing order of preference:

1. **`SessionStorage` is a pure abstract interface** — `types.ts:451-465`, ten methods, all id/entry
   semantics, **zero filesystem vocabulary**. `InMemorySessionStorage` (`session/memory-storage.ts:42-133`)
   already ships as a proof that no filesystem is required. **Write a Postgres/RPC `SessionStorage`,
   pass `new Session(storage)`, and the harness cannot tell.** This is the recommended route.
2. `JsonlSessionRepo`'s filesystem is a constructor parameter — `jsonl-repo.ts:43-46`
   `constructor(options: { fs: JsonlSessionRepoFileSystem; sessionsRoot: string })`.
3. `JsonlSessionStorage` is typed `Pick<FileSystem, "readTextFile"|"readTextLines"|"writeFile"|"appendFile">`
   (`jsonl-storage.ts:6`) — structurally it *cannot* reach `exec` or `listDir`.

`[V]` Decision #30 now exercises seam 1 in normal Fleet Web: `FencedSessionStorage` writes pending entries
through a Session-bound SQLite authority and exposes them publicly only after the final TURN/ADMIN
transaction. This is local rig evidence for the interface placement, not the production Postgres store.

`[V]` The harness reads only **one field** of session metadata — `agent-harness.ts:325` fetches it and
`:347` uses `sessionMetadata.id`. A control-plane store returning `{id, createdAt}` is sufficient.

`[V]` **Greenfield, not debt:** `new JsonlSessionRepo` appears in exactly three places repo-wide, all in
`test/harness/repo.test.ts:33,50,72`. There is zero production wiring to unpick.

⚠️ **`[V]` The type system will not protect you here.** `types.ts:340` is
`interface ExecutionEnv extends FileSystem, Shell {}`, so `new JsonlSessionRepo({ fs: sandboxEnv })`
**compiles silently.** One line, total cross-session leak, no compiler backstop. Enforce with a branded
/nominal `SessionFileSystem` type or a lint rule.

### 7.2 Why control-plane storage is not merely tidier — the forgery primitive

`[V]` `jsonl-storage.ts` validates almost nothing. `parseEntryLine:96-125` checks `type`, `id`,
`parentId`, `timestamp` (and `targetId` for leaves), then line `:124` is
`return entry as SessionTreeEntry` — an **unchecked cast**. A `MessageEntry`'s `role`, `content`,
`toolCalls`, `usage` are trusted verbatim. There is no signature, no MAC, no owner field.

`[V]` The worst primitive is a **forged compaction entry**. `session.ts:57-80`
(`defaultContextEntryTransform`) treats the latest compaction as authoritative and at `:70-75` drops
every pre-compaction entry until `entry.id === compaction.firstKeptEntryId` — **and if that id matches
nothing, the entire history is discarded**, leaving only the attacker's `summary`, which `:113-115`
emits verbatim into context.

**If the session store is control-plane-only and the sandbox can never write to it, this whole class of
attack does not exist.** That is the strongest argument in this document for the placement.

### 7.3 Layers 2–4

| Layer | Mechanism | Personal agent | Team agent |
|---|---|---|---|
| **2. Execution container** | `[R]` The old “only hard boundary” wording was wrong. Each concurrently sandbox-bearing, HOT Session gets structural compute containment (microVM + namespace + unprivileged tenant); model-only or inactive Sessions may have no instance. The **Agent** remains the platform confidentiality and authorization principal. Session containment does not create a second confidentiality boundary inside an Agent. | same rule | same rule |
| **3. Durable file store** | `[R]` The per-Agent shared store and two-tier tree were superseded by decision #3. Workspace is per Session in CAS; Sessions never share a writable directory. Cross-Session artifacts move only through an explicit, versioned, authorized and audited Git/artifact/control-plane path. | same rule | same rule |
| **4. Memory / skills / prompt templates** | These enter the system prompt **every turn**, with no retrieval step. `[V]` All read through `env` (`skills.ts:56,113,130,189,202,238,325,337`; `prompt-templates.ts:37,101,128,173,185`). | owner-writable | **Skills and templates: admin-only publish, version-pinned.** Memory: `memory/personal/<actor_id>/` self-write, `memory/shared/` admin-merge only. Member writes never auto-merge into shared. |

`[V]` hermes's counter-example is direct: `tools/memory_tool.py:55-57` `get_memory_dir()` is documented
as the "profile-scoped memories directory" returning `get_hermes_home()/"memories"` — on a multi-user
bot that is a shared read/write channel, and `memory_tool.py:196-199` reads it straight into the system
prompt snapshot.

### 7.4 Searchable history: forbid cross-*principal*, not cross-session

Boss requires cross-session search. Nothing here forbids it — what must be forbidden is crossing the
**principal** boundary.

**`[V]` Neither reference implementation has any scoping today.**

*hermes* — worse than previously reported, on four independent counts:
- `hermes_state.py:5443-5453` — `search_messages` has **no parameter that could carry an owner**.
- The SQL at `:5552` joins `sessions s`, but the SELECT list `:5539-5549` **never includes `s.user_id`**.
  The owner is one keyword away and is not taken.
- **Three** independent unscoped query paths, not one: FTS5 unicode61 (`:5538-5556`), trigram CJK
  (`:5610-5628`), LIKE fallback (`:5666-5677`). Patching only the first leaves Chinese queries wide open.
- **Two** cross-profile paths, not one: `session_search_tool.py:659-664` parses a profile prefix out of
  the session-id string and adopts it, then `:669-676` switches DB **and sets `current_session_id = None`**,
  disabling the only guard. `profile` is also a model-fillable schema property (`:885-893`).
- On by default (`toolsets.py:61` in `_HERMES_CORE_TOOLS`), and disabling it does not work — `[V]`
  `disabled_toolsets` only subtracts from the tool *definition* list (`model_tools.py:398-436`) while
  `Registry.dispatch` (`tools/registry.py:613-641`) executes any name handed to it.
- **`[V]` And it can never be retrofitted:** `sessions.user_id` is NULL for most rows —
  `run_agent.py:619` passes `user_id=None`, and the upsert's `COALESCE` backfill
  (`hermes_state.py:1976-1991`) covers model, session_key, chat_id, chat_type, thread_id, parent, cwd
  and profile_name — **everything except `user_id`**. Adding `AND user_id = ?` returns empty for all CLI
  sessions; `OR user_id IS NULL` fails open. **This is why non-null author attribution below is a hard
  constraint learned from evidence, not a preference.** Decision #41 refines the carrier: fresh v12 retains
  it once on the exact ownerless Transcript Action and makes every physical entry attempt resolve that parent;
  it does not duplicate `author_actor_id` on each entry or derive author from mutation ownership.

*FastClaw* — `[V]` `internal/store/fts.go:85-103` `Search(query, limit)` emits
`WHERE messages_fts MATCH ? ORDER BY rank LIMIT ?`. `agent_id` and `chat_id` are indexed, selected, and
printed to the model — and never filtered. Currently unwired (`loop.go:315` passes no searcher), i.e.
loaded but the trigger is not pulled.

`[R]` **Do not copy FastClaw's session key.** `database.go:1516-1524` states that on IM channels
`user_id` is the channel/bot **owner** and `chatter_user_id` is the real speaker — yet
`ListSessionMessages` (`database.go:2879-2884`) reads by `user_id`. That is precisely Boss's team-agent
shape (one shared service identity, many members); copying it hard-codes owner/participant confusion
into 2000 tenants. FastClaw even built `idx_session_messages_by_chatter` (`database.go:215`) and never
uses it on a read path.

What *is* worth copying is FastClaw's **explicit three-way classification**: private /
shared-by-design / delegated. `SearchAgentKnowledgeChunks` (`database.go:3214`, predicate `:3231-3234`)
uses owner-fallback deliberately, while `GetWorkspaceFileExact`
(`internal/agent/memory_store_adapter.go:48-52`) explicitly bypasses it so a new visitor sees an empty
profile rather than the owner's `USER.md`.

### 7.5 The enforcement mechanism, stated precisely

> **Cross-session search is a host-side `AgentTool` whose handler runs in the runtime process, outside
> the sandbox. The caller's identity comes from the runtime's authenticated session principal, never
> from a tool argument. A signed, short-TTL scope token carries it, and the search service builds the
> SQL predicate from the token's claims.**

```sql
-- the BOUNDARY. Derived from token claims, never caller-supplied, never overridable:
org_id = claims.org
AND agent_id = claims.agent

-- OPTIONAL narrowing hint the calling application may supply. May only shrink the
-- result set, never widen it. Not a security boundary:
[ AND container_id = ANY($caller_supplied) ]
```

**`[R]` Boss corrected an earlier draft here, and the correction is load-bearing: confidentiality and
session-continuation are two different problems with two different owners.**

| Problem | Owner | Boundary |
|---|---|---|
| **Isolation** — the hard confidentiality boundary | **the platform** | **the agent** |
| **Who may see, invoke and continue a given session** | **the interaction application** (Slack/Teams/web) | the app's own access model |

The platform's job for the second row is *not to interpret Slack or Teams membership*. Before routing,
the app must authenticate the actor and independently verify that the Agent is allowlisted for the
external conversation and that the actor is entitled there through a user/group/role rule. It repeats
those checks for every message and resume; installation, membership, visibility and mention are not
sufficient. The platform accepts that application-authorized actor assertion, records it for attribution,
and guarantees it never crosses the Agent boundary. An earlier draft tried to enforce channel visibility
inside the search predicate; that imports the app's model into the platform's authorization layer and is
wrong.

The one thing that follows is a **deployment guideline, not a mechanism**: *an agent's credential scope
must be safe for everyone the interaction application authorizes to reach it. If it cannot be, split it
into two agents.* Members of one agent sharing that agent's identity is not a hole — it is the definition
of agent-level isolation.

Rules that follow:

- **`agent_id` is enforced server-side and cannot be overridden; `container_id` is caller-supplied and
  can only narrow.** Implement these as two different code paths, not two terms in one WHERE clause —
  conflating them is exactly the shape of hermes's model-fillable `profile` argument.
- **No identity field in the tool schema.** No `user_id`, no `owner`, no `profile`
  (`session_search_tool.py:885-893` is the lesson).
- **One shared service identity is an authentication claim, not an authorization decision.** Keep the
  two separate; neither reference implementation does.
- **Non-null retained Transcript Action author/origin attribution**, exposed through an exact Action-to-entry
  join or future indexed projection—not a duplicated per-entry column or header JSON blob. `[V]` pi's
  `metadata?: Record<string, unknown>` (`jsonl-storage.ts:14`, validated only as "is an object" at
  `:79-84`) looks like the place to put an owner tag, but `jsonl-repo.ts:103-125` `list()` never reads
  it — putting it there manufactures the *appearance* of scoping.
- **Scope in the SQL predicate, never filter after fetch.** `[V]` hermes's `/sessions` over-fetches
  `limit*4` or 50 rows with no user predicate (`hermes_cli/session_listing.py:66-74`), filters row-by-row
  in Python (`gateway/slash_commands.py:4011-4018`), then truncates to 10. Secure, but legitimate users
  get starved out of their own results.
- **Index:** Postgres FTS + GIN, physically partitioned by `agent_id`. No vectors in v1. Partitioning
  makes a GDPR deletion a real `DELETE` on one small partition instead of a global ANN rebuild.
  **Index only `role IN ('user','assistant')`, excluded structurally at ingest** — hermes's `role_filter`
  is a model-settable schema property (`session_search_tool.py:876-884`) whose description actively
  teaches the model to pass `'user,assistant,tool'` and dredge up tool output.
- **`[V]` Never authorize a session by path.** `jsonl-repo.ts:93-101` `open()` accepts an arbitrary
  `metadata.path` and checks only `exists` — no `canonicalPath`, no prefix comparison, no `sessionsRoot`
  containment — and `fork()` (`:138`) inherits it. That is the concrete "branch pulls another session's
  content" primitive. Copy `InMemorySessionRepo` instead (`memory-repo.ts:19-25`: `open()` does
  `this.sessions.get(metadata.id)`), which **structurally cannot** point outside its own map.
- **Corpus allow-lists are not isolation.** Microsoft positions Restricted SharePoint Search explicitly
  as a temporary, non-security-boundary corpus suppressor, now being retired in favour of Restricted
  Content Discovery, with the stated real fix being the underlying ACLs. Predicates are the mechanism;
  allow-lists only buy time.
- **v1 does no cross-agent or cross-org search.** When that is needed it is a *different tool* plus an
  explicit admin grant — never a parameter on this one.

### 7.6 Retrieved content is an injection channel — gate the exit, in two layers

Under a team agent, search results are text authored by *other people* entering the model's context.
`[V]` Detectors are not a boundary (§4 of the guard research: 21.7% recall on protectai v2; all 8 defenses >50% ASR under adaptive
attack; 100% human red-team success). The control must be structural: taint the turn that retrieved, and
gate what it may then do.

- **Layer A — `[V]` pi ships a synchronous per-tool-call block hook.** `agent-harness.ts:415-423`
  forwards `{type: "tool_call", toolCallId, toolName, input}` to `beforeToolCall` and honours a returned
  `{block, reason}`. It acts within the turn in progress and gives the model a visible refusal reason.
  Note the payload carries **no taint state** (`:417-422`) — the runtime must hold that in a closure.
- **Layer B — the RPC dispatcher**, which is the actual trust boundary and must not assume a hook was
  registered.
- `[V]` **Do not use `setActiveTools` for taint gating.** `createTurnState()` snapshots `activeTools`
  once at `:327-329` and the loop uses that snapshot at `:362`; a mid-turn change is a no-op — failing
  at exactly the moment it is needed.
- `[V]` **`display:false` is not context exclusion.** `session.ts:102-112` forwards `display` to
  `createCustomMessage`, but `messages.ts:133-140` `case "custom"` converts the entry into a
  `role:"user"` LLM message **without checking `display`** — while the adjacent `case "bashExecution"`
  (`:124-127`) *does* honour `excludeFromContext`. The mechanism exists; custom messages just don't use it.

### 7.7 Every cross-session channel, and its gate

| # | Channel | R/W | Gate | Enforced by |
|---|---|---|---|---|
| 1 | Search service (the implicit shared-history read path) | R | SQL predicate from scope-token claims | control-plane search service |
| 2 | Session resume / fork | R/W | authorize a **session id**, never a path (`memory-repo.ts:19-25` shape) | control-plane SessionRepo |
| 3 | Explicit file / artifact exchange | R/W | `[R]` A per-Agent durable store is not a cross-Session meeting point. Each Workspace is per Session and another Session's bytes are absent. Sharing occurs only by publishing an explicit, versioned artifact through Git, an artifact store, or a control-plane service. | authorization + versioning + audit in the exchange service; per-Session mount namespace keeps Workspaces separate |
| 4 | Shared memory (enters system prompt every turn) | R/W | member writes land in `memory/personal/<actor_id>/`; admin merges to shared | `[R]` **control plane alone.** "Path resolution" was named as an enforcer here, which non-negotiable #2 forbids: `Shell.exec` writes to any path in the namespace, so a per-actor *directory convention* is addressing, not a boundary. What enforces the split is that the control plane decides which paths it merges into shared memory and which it mounts at all — a write to another actor's directory is possible and must be caught by attribution (§5), not prevented by the path. |
| 5 | Skills / prompt templates (enter system prompt every turn) | R/W | admin-only publish, version-pinned | control-plane publish flow |
| 6 | Tenant custom tool code (D4-b, runs in sandbox) | R/W | reaches only what is mounted in its own session namespace; never given the session store's address | mount namespace (#20) |
| 7 | Retrieved content flowing into another member's context | R→W | taint + two-layer exit gate (§7.6) | runtime |
| 8 | Compaction / summary entries | W | control-plane writes only; sandbox cannot write the session store | control plane |
| 9 | Retrieval audit log (`querying_actor`, `scope`, `returned_author_ids[]`) | W | append-only, to the control plane — **not** to the agent's file store | control plane |

### 7.8 Residual risks specific to this section

1. **Correctly-scoped RAG still leaks under injection.** The Slack AI incident (PromptArmor, 2024-08;
   vendor-confirmed and patched) is the canonical shape: a public-channel injection folded private-channel
   data into a rendered Markdown link. Scope reduction is the primary control — defaulting team search to
   *private* makes the intra-team attack surface zero — but where the pool genuinely is shared, only taint
   plus exit gating remains.
2. **`ExecutionEnv extends FileSystem` makes "don't pass the sandbox env to session storage" unenforceable
   by the compiler** (§7.1). One line, no backstop.
3. **`[V]` The harness tool layer performs no path containment**, and coding-agent's grep/read/bash accept
   model-supplied absolute paths with no check — so on a naive deployment **the model can grep every
   session today.** The rule must therefore be hard: the sandbox's addressable namespace and the session
   store must be **disjoint byte sets**, enforced by the mount namespace (#20).
   `[R]` **"There is no fallback to rely on" is still true as written, and decision #23 does not weaken
   it.** #23 adds a tool-layer path policy, but justified by lifecycle correctness (only `/workspace` is
   captured) and transcript hygiene — explicitly **not** as containment, and it cannot police `bash`. The
   disjoint-byte-sets rule is unchanged and remains the only thing load-bearing here.
4. **Everything originating from tenant-authored Session state is untrusted input** — tool results,
   retrieved history, and explicitly imported artifacts. One member cannot write another Session's
   Workspace; influence crosses Sessions only through a named channel whose version, authorization,
   provenance and audit record remain visible to the receiver.
5. **Session content has no cryptographic integrity** (§7.2). This risk disappears only if the sandbox can
   never write the session store.
6. **Migrating hermes history is mostly not attributable** — `user_id` is NULL on most rows and
   unrecoverable. Import as owner-only, or drop.

## 8. Effort and build order

`[V]` **Tool set: ~4–4.5 engineer-months for parity.** `coding-agent/src/core/tools/` is **4,072 LOC**
(bash 470, edit 437, edit-diff 560, grep 385, find 374, read 351, write 267, ls 225, + helpers) with
**zero `ExecutionEnv` hits**. `[V]` Reusing it directly is actively dangerous, not merely wrong:
`grep.ts:221` and `find.ts:255` spawn `rg`/`fd` against the **shared service's** filesystem — under
multi-tenancy that is a cross-tenant disclosure bug.

`[R]` The port estimate is optimistic and I am flagging it rather than repeating it: grep is not the sole
unseamed tool — `write` and `edit` both route through an unseamed host `realpath`, `read` through an
unseamed host `access` up to 3× per call, and **every path-taking tool routes through unseamed
`path-utils`.**

**Order:**

0. **Decide the extension loader** (§3 P0 #2). Everything else is contingent on it.
1. **Lifecycle: hot/warm/cold + idle-evict.** `[V]` This is the $1.4k/mo item and it dominates every
   other cost decision. Do it before relitigating anything else.
2. **RPC `ExecutionEnv` over vsock**, with batched skill loading from day one.
3. **P0 list** (§3) — none of it is optional once two tenants share a process.
4. **Tool set against `Shell.exec` first**, `FileSystem` only where a shell round-trip is wrong.
5. **Attribution plumbing** (§6.5) — before persisting anything, or you will be backfilling.
6. **Team agent leases + worktrees** (§6.2–6.4).

**Control plane:** `[V]` FastClaw is *not* directly adoptable — a verifier ran `go test -race` and
produced **8 data races** at exactly Boss's workload, including a `callerIsAdmin` privilege-escalation
pair; `agent.Manager` has no mutex at all (`manager.go:322-324` unguarded map read vs `:297`/`:310-318`
writes) which in Go is a **process-fatal** `concurrent map read and map write` that kills every tenant on
that process; the team path bypasses the queue entirely (`handlers_team_chat.go:194-198`); and docker
idle-eviction has an **unbounded directory-nesting bug** (`lifecycle.go:178-187`) that deepens by one
level per eviction cycle. Its **schema and read-path design** remain the reusable asset. Its Go code is
a reference, not a base — and if you do fork it, fix per-turn state by threading an immutable
`TurnContext` rather than adding a per-agent lock (which would delete the concurrency you require), with
`go test -race` on a two-chat concurrent test as the acceptance gate.

---

## 9. Sandbox engine — deliberately left open

`[R]` The research recommended flipping v6's gVisor-default to Firecracker; a verifier **refuted the
flip**. The density leg rested on an unsourced ~100 MiB gVisor constant that is **not on the cited page**,
and the "VFS-heavy workload" argument compares fractions where only absolutes matter — while thinness
actually *removes* the sandbox's single most VFS-heavy workload (Node module resolution).

**So this is unresolved, and I am not going to pretend otherwise.** What stands:
- `[V]` gVisor has the better published record: 5/14 kernel-LPE primitives reachable (best measured),
  0 escape CVEs (arXiv:2606.08433, 2026-05-24). Firecracker: CVE-2026-5747 (8.7), CVE-2026-1386.
- Firecracker is what E2B runs at exactly this shape, and it is the only option with mature full-VM
  snapshot/restore — which §4's warm tier depends on. `[V]` Firecracker restore p50 **3.2 ms**.
- Thinness does **not** relax the threat model. You require builds, tests, installs and arbitrary user
  CLIs inside; that dominates the engine choice regardless of where the runtime sits.

`[U]` **Run this as a two-week spike, not a decision from a document:** measure your actual workload's
syscall mix under runsc vs Firecracker, and measure warm-restore latency for both. The tiebreaker is
whether gVisor can deliver §4's warm tier at all.

---

## 10. Adversarial review — the 5 most likely ways this is still wrong

1. **The extension loader decision could invalidate multiplexing entirely.** If tenants genuinely need pi
   extensions and they cannot be moved behind the RPC boundary, you are back to process-per-tenant — and
   §4 showed that without multiplexing, runtime-outside is *strictly worse* than runtime-inside. The
   entire cost case rests on a decision nobody has made yet. **Resolve it first.**
2. **`node --permission` is experimental on the pinned Node line.** It is P0 #1's whole mechanism, it was
   verified on one machine in one configuration, and an upstream behaviour change or an incompatible
   dependency (gRPC, TLS, an OTel exporter) turns the hard guarantee back into a convention. Prove it on
   a spike with your real dependency tree before building on it, and have a fallback.
3. **`process.env` stays readable under `--permission`.** The mechanism that stops code execution does
   nothing about credential theft, and `pi-ai` reads `/proc/self/environ` directly
   (`dist/env-api-keys.js:38-39`) — so scrubbing `process.env` at runtime does not hide the startup
   environment either. Credentials must be passed per session and never live in the process environment.
   If that discipline slips anywhere, the shared runtime becomes a cross-tenant credential store.
4. **The 4–4.5 EM tool-set estimate is the softest number in this document**, and its own verifier called
   it optimistic. If it is 2× off, the tool set alone exceeds the entire remaining budget, and the
   comparison against "run an existing CLI inside the sandbox" changes qualitatively.
5. **Two of the six audits' verifiers did not complete** (session limit), so the cost model and the
   completeness critic are single-sourced. `[V]` The perf verifier that *did* run overturned two headline
   numbers (150 MB → 74.9 MB; 2.1× → 1.55×), which is the base rate you should assume for the unverified
   remainder. Treat §4's dollar figures as correct to an order of magnitude and no better.

---

## Appendix A — decisions still owned by Boss

- **D1 ✅ RESOLVED — self-host from day one.** The economics are not close at this scale: $3.6k/mo
  self-hosted vs ~$47k/mo metered = **~$521k/yr**, against a one-time 6–9 EM of extra platform work.
  Payback ~3–4 months. (Note: managed wins decisively at small scale; crossover is roughly 50–150 agents
  — *my arithmetic on the researched figures, not itself researched*.)
- **D2 ✅ RESOLVED.** Team agents: sessions concurrent, session-internal serial.
- **D3 Session granularity** — per-actor or per-thread (§6). Product decision; the market moved toward
  per-thread during this audit. Sharper form after §7: default the **search corpus** to private
  (own sessions only) with admin-markable `visibility='shared'`, regardless of which way D3 goes.
- **D4 ✅ RESOLVED — D4-b: tenant custom code runs inside the sandbox.** Note it is *contained by package
  boundary*, not by a hard mechanism: `[V]` the extension loader lives only in `packages/coding-agent`
  and is called only from `resource-loader.ts:502,522,542`; `packages/agent`'s four dependencies do not
  include it. Enforce with a CI lint on the **resolved** import graph, and block **both** discovery paths
  — `cwd/.pi/extensions/` and `agentDir/extensions/` (`loader.ts:695,699`).
- **D5 `[U]` NEW — the RPC `ExecutionEnv`'s mount topology and addressable namespace.** *This is now the
  highest-risk unwritten detail in the design.* No code in any of the three repos answers it. If the
  sandbox's addressable range includes the session store, then §7's storage placement and every
  query-layer control become irrelevant — the sandbox simply reads the bytes through a file tool.
  **Decide this before building any of §7.**
- **D6 `[U]` Can the runtime hold per-session taint state?** `[V]` `beforeToolCall`
  (`agent-harness.ts:415-423`) can block a single call, but its payload carries no taint
  (`:417-422`) — the runtime must hold it in a closure. If the runtime ends up per-call stateless, the
  RPC dispatcher becomes the only exit gate. Confirm before shipping §7.6.

## Appendix B — positions superseded, so they are not re-proposed

- **v6 §0 argued the runtime belongs *inside* the sandbox.** Wrong. It rested on "pi's CLI and harness are
  disjoint stacks, therefore pi is unusable" — the disjointness is `[V]` true, but the harness half is
  precisely what makes runtime-outside work. Corrected in §2.
- **"AgentHarness ships zero tools" as a weakness.** It is an asset: zero built-in host-escape paths.
- **"FastClaw already implements the per-agent durable store."** `[R]` It does not (§1).
- **v5's falsifications still stand** and should not be re-litigated: hermes managed scope is defeated by
  the agent writing `HERMES_MANAGED_DIR` into its own `.env` (`env_loader.py:313-314`, `override=True`,
  no key allowlist); `agent.disabled_toolsets` is schema-only (`registry.py:613-625` has no allowlist
  check); host-UID DAC separation is void on OrbStack; iptables preflight checks false-pass on macOS.
- **Per-person OS accounts** — rejected at 1000s of users.
- **Static docker-compose, one service per instance** — correct at tens of instances, does not survive
  this scale.
