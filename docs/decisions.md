# Decision log

One entry per decision that is settled. Each records **why**, so it is not re-litigated.
Reversals are kept, not deleted — a reversed decision with its evidence is the cheapest way to stop
someone re-proposing it. Falsified mechanisms live in [falsified.md](falsified.md).

Status: `ACCEPTED` · `SUPERSEDED by #n` · `OPEN`

---

## 1. The runtime runs outside the sandbox — ACCEPTED

**Context.** Two candidate shapes: the agent runtime inside each sandbox (isolation for free, ~244 MB
per live session), or outside in a shared multiplexed pool (cheaper, but every filesystem and shell
operation must cross an RPC boundary and the interception must be *complete*).

**Decision.** Outside, multiplexed.

**Why.** Measured: 244.3 MB fixed + **0.98 MB marginal** per additional session. At ~50 sessions per
process the effective per-session runtime cost is ~5.9 MB — a 41× win. This is only available because
`pi/packages/agent` has zero module-level mutable state.

**Consequence — this is load-bearing.** *If we do not multiplex, runtime-outside is strictly worse than
runtime-inside* (354.0 vs 345.8 GiB at 20% concurrency). Multiplexing is not an optimization, it is the
entire justification.

**Historical capacity note (superseded by #28).** The 354.0/345.8 GiB fleet totals used the earlier
population and concurrency model. The placement conclusion and marginal-cost measurements remain valid;
those totals are not current 5,000-active fleet sizing.

**`[V]` GATE 3 MEASURED AND PASSED (2026-07-30).** The 0.98 MB figure was measured before any of this
existed — no transport, no tools, no session store. Re-measured with N complete `AgentHarness`
instances, each holding its own `VsockExecutionEnv` (a live gRPC channel), `Session`, and the three-tool
set, after every one of them completed a real turn with tool calls crossing the wire:

| N | marginal/session | headroom vs the 5 MB gate | turns completed |
|---|---|---|---|
| 50 | 235 KB | 21.8× | 50/50 |
| 100 | 217 KB | 23.6× | 100/100 |
| 200 | 342 KB | 15.0× | 200/200 |

Roughly flat, and it does not trend toward the gate. Breakdown at N=50: **6 KB** constructed,
**19 KB** with the channel connected, **235 KB** after a full turn — so the transcript and per-turn
allocation dominate, not the transport. Bench: [`skeleton/runtime/src/mux.ts`](../skeleton/runtime/src/mux.ts).

`[V]` **The bench's numbers depend on `--expose-gc`, and a published figure once did not.** Without it,
`process.memoryUsage()` counts garbage the collector has not run yet: the same N=50 configuration reports
**380 KB/session** un-collected. The bench prints a warning when run without the flag; the table above is
the collected form. A "388 KB" figure that reached both READMEs came from an un-collected run — noise
reported as a measurement, and the gate verdict (pass, >13× headroom) was the same either way, which is
exactly why nobody looked.

`[V]` **And the collected number is itself a range, so publish it as one.** Five N=50 runs on 2026-07-30
with `--expose-gc`: **244, 246, 270, 277 KB** isolated and **294 KB** flat — roughly ±10% around 265 KB,
consistent with the 235/217/342 KB spread in the table. Any single figure quoted to three digits from one
run of this bench is over-precise; what the gate needs is the order of magnitude, and that is stable at
**17–23× headroom**.

**`[U]` What this does not measure:** a *long* session. Every measured session holds a 6-entry
transcript. Per-session growth over hundreds of turns is a different question, and it is the one that
decides whether a pool slot must be evicted on transcript size rather than idle time.

**`[V]` One fix was needed to get here.** `protoLoader.loadSync` in the `VsockExecutionEnv` constructor
cost **489 KB/session** — 7× the gRPC channel itself — because 50 sessions held 50 copies of the parsed
proto. Hoisting it to a module-scope memo took marginal cost from 817 KB to 101 KB. *Anything allocated
per session is load-bearing under this decision*, and a per-session parse of a static file is exactly the
kind of cost that stays invisible until the fleet is large.

**Note.** An earlier draft (v6) argued the opposite and was wrong. See #2.

---

## 2. Build on `pi/packages/agent`, not `pi/packages/coding-agent` — ACCEPTED

**Context.** pi contains two fully disjoint stacks. `grep -rn "ExecutionEnv" packages/coding-agent/src`
returns zero hits — the CLI never uses the harness.

**Decision.** Use `@earendil-works/pi-agent-core` (`packages/agent`) essentially as-is. Do not use
`packages/coding-agent`.

**Why.** Verified: across all 24 non-test files (8,273 LOC) of `packages/agent/src`, **exactly one file
touches the host** — `harness/env/nodejs.ts`, which *is* the `NodeExecutionEnv` implementation of the
`ExecutionEnv` interface. The static import graph from `index.ts` is 45 modules, zero node builtins,
four npm deps. `src/node.ts` exists only to export the host binding via a separate subpath, and
`index.ts` deliberately omits it. `docs/agent-harness.md:485` documents this as an intentional,
completed refactor.

By contrast `coding-agent`'s tools go straight to the host (`grep.ts:172,221` and `find.ts:214,255`
always spawn ripgrep/fd on the host; `tools-manager.ts:326` downloads binaries to `~/.pi/agent/bin`),
its `session-manager.ts:4-18` imports node `fs` directly, and its extension loader jiti-executes
arbitrary TypeScript (see #7).

**Consequence.** "AgentHarness ships zero tools" is an **asset** — a blank slate is zero built-in
host-escape paths. We write the tool set ourselves (~4–4.5 EM, the softest number in the plan).

**Precision.** The correct word is **host-free**, not *chokepoint*: `agent-loop.ts` and `agent.ts`
contain zero `env` references and the harness touches `this.env` once in 1037 lines. Nothing is being
choked — there is simply nothing there to escape. **The property therefore does not automatically
extend to the tools we write.**

---

## 3. Split 「沙箱」 into instance / files / config / transcript — ACCEPTED

**Decision.**

| Noun | Scope | Lifetime |
|---|---|---|
| Sandbox **instance** | per session | ephemeral, idle-evicted, **never the source of truth** |
| Sandbox **files**（过程文件） | per session | durable, content-addressed object store, **30-day retention** |
| **Configuration** (skills, CLI config) | per agent | versioned, admin-published, read-only |
| **Transcript** | per session, searchable per agent | control-plane DB, audit retention |

**Why.** The apparent conflict between "one sandbox per agent" and FastClaw's per-session pool
dissolved once the word was split: one noun was covering compute, storage, and config.

**Consequence — deletes a large amount of planned work.** With no shared mutable workspace between
sessions, none of these are needed: `workspace/shared/` + `workspace/members/<actor_id>/` two-tier
trees; a per-agent sandbox exec lease; per-session git worktrees over a canonical repo; and the whole
class of "two sessions both run `npm install` / `git checkout` in one tree" races.

**What sessions of one agent share is configuration (immutable) and searchable history (read-only) —
not files.**

---

## 4. Sessions are shared; a session is serial; sessions are concurrent — ACCEPTED

**Decision.** Multiple members interact with the agent **inside one session**. A single session is
serial internally. Sessions of one agent run concurrently. Their mutable execution state is mutually
isolated; this is not a second confidentiality boundary inside one Agent.

**Why.** Directly supported by the harness's existing `steerQueue` / `followUpQueue` / `nextTurnQueue`
(`agent-harness.ts:183-187`) — a concurrent caller is routed to `nextTurn()`, not rejected.
External evidence moved this way during the audit: Anthropic's "Claude Code in Slack" (per-actor)
carries a retirement notice with a 2026-08-03 deadline, and its replacement ships a session shared by
everyone in a thread with cross-actor steering as a feature. hermes likewise defaults
`thread_sessions_per_user=False` deliberately (`session.py:867, :986-987`).

**Consequence.** Attribution must be per-**action**, not per-turn: steering (`agent-harness.ts:672`)
means one turn can have more than one actor. Record
`(agent_instance_id, session_id, turn_id, round_seq, actor_id, contributing_actors[])`.

**Decision #41 revision (2026-08-10).** The tuple above is superseded as a physical carrier. Fresh v12
retains one Session-scoped, ownerless Transcript Action with its stable action id, closed kind, non-null
verified author/origin evidence, trace, `round_seq`, and canonical contributors. Separate physical attempts
bind that Action to the exact current publishing mutation and carry attempt/entry ordinals. A caller-filled
`actor_id` on `UserMessage`, mutation ownership, or a text prefix is not provenance and must not be copied
into either authority record.

---

## 5. The isolation boundary is the AGENT; visibility and invocation are the application's decision — ACCEPTED

**This one reverses an earlier draft and the distinction is load-bearing.**

| Problem | Owner | Boundary |
|---|---|---|
| **Isolation** — the hard confidentiality boundary | **the platform** | **the agent** |
| **Who may see, invoke, and continue a given session** | **the interaction application** | the app's own access model |

**Decision.** The platform enforces `agent_id`. It does **not** interpret Slack, Teams, or Web membership
as platform authorization. Before routing a message or resume request, the interaction application must
independently establish both that the agent is allowlisted for the external conversation and that the
authenticated actor is entitled for that agent in that conversation through a user, group, or role rule.
Conversation and actor identity come from provider-verified event metadata; entitlement comes from
server-side application policy. Caller-supplied identity fields cannot grant access, and an unavailable
or unverifiable policy fails closed. The application must re-evaluate both gates on every interaction.
The platform then accepts the authenticated, application-authorized actor assertion, records it for
attribution, and guarantees that the operation never crosses the agent boundary.

`[R]` The earlier wording, *"if the app shows you the session, you can talk in it,"* conflated visibility
with invocation permission. An agent being installed in a workspace, added to a channel, visible to a
channel member, or mentioned is not sufficient authorization. A denied message is not routed to the
agent: it does not create or continue a platform session, enter the agent transcript, reach the model, or
produce agent-driven side effects. The interaction application may audit the denial; whether the connector
also emits a fixed denial notice is application UX.

**Why.** An earlier draft tried to enforce channel visibility inside the search predicate. That imports
the application's model into the platform's authorization layer, and produces the absurd result that
search and resume can disagree. The per-conversation and per-actor allowlists do not revive that design:
the interaction application evaluates them before routing, while the platform's search predicate still
enforces only authenticated `org_id + agent_id` scope.

**Consequence.** The same agent may be deployed into several channels with different membership and
different actor allowlists. Those application rules control reachability; they do **not** create a second
platform confidentiality boundary. What follows is a **deployment guideline, not a mechanism:** *an
agent's credential scope must be safe for everyone the application authorizes to reach it; if it cannot
be, split it into two agents.* Authorized members sharing one agent's identity is not a hole — it is the
definition of agent-level isolation.

---

## 6. Transcripts live in the control plane, never in the sandbox — ACCEPTED

**Decision.** Implement `SessionStorage` against Postgres. Sandbox filesystems never hold transcript
bytes.

**Why it is possible with zero changes to pi.** `AgentHarnessOptions` declares `env: ExecutionEnv` and
`session: Session` as **independent fields** (`types.ts:825-826`), assigned separately
(`agent-harness.ts:192-193`); the harness never derives one from the other. `SessionStorage`
(`types.ts:451-465`) is a pure abstract interface — ten methods, **zero filesystem vocabulary** — and
`InMemorySessionStorage` (`memory-storage.ts:42-133`) already ships as proof. The harness reads exactly
one metadata field (`:325` fetch, `:347` `.id`).

**Why it matters more than tidiness.** `jsonl-storage.ts` validates almost nothing:
`parseEntryLine:96-125` ends in `return entry as SessionTreeEntry`, an unchecked cast; message payloads
are trusted verbatim. A **forged compaction entry** is the worst primitive —
`session.ts:70-75` discards every pre-compaction entry until `firstKeptEntryId` matches, and **if it
matches nothing the entire history is discarded**, leaving only the attacker's summary (`:113-115`,
emitted verbatim). If the sandbox can never write the session store, this class of attack does not
exist.

**Trap.** `types.ts:340` is `interface ExecutionEnv extends FileSystem, Shell {}`, so
`new JsonlSessionRepo({ fs: sandboxEnv })` **compiles silently**. One line, total cross-session leak,
no compiler backstop. Enforce with a branded `SessionFileSystem` type or a lint rule.

---

## 7. Tenant custom tool code runs inside the sandbox (D4-b) — ACCEPTED

**Decision.** Tenants may add custom tools as code. That code is packaged as an in-sandbox MCP server
or subprocess; the runtime sees it as an ordinary `AgentTool` whose `execute` is an RPC call.
Skills (pure text) are unrestricted — they cannot execute anything on their own.

**Why not in the runtime.** `packages/coding-agent/src/core/extensions/loader.ts:419` is a jiti loader
that executes arbitrary TypeScript discovered at `cwd/.pi/extensions/` (`:694-695`), and `:48-60` hands
that code the pi-ai `compat` entrypoint, the OAuth module, and all providers. In a shared 1000-tenant
runtime that is arbitrary code execution on the control plane with our credentials in the environment.

**Containment is by package boundary, not by mechanism.** The loader lives only in `packages/coding-agent`
and is called only from `resource-loader.ts:502,522,542`; `packages/agent`'s four dependencies do not
include it. **Enforce with a CI lint on the resolved import graph**, and block **both** discovery paths:
`cwd/.pi/extensions/` and `agentDir/extensions/` (`loader.ts:695,699`).

**Rollout.** Phase 1 ships skills only (zero risk, satisfies most of the requirement). Phase 2 adds
in-sandbox custom code, which needs `ExposePort` first. **Until then: no stdio MCP, remote HTTP MCP only.**
FastClaw's `internal/mcp/stdio.go:36-45` spawns tenant-configured stdio MCP servers on the runtime host
with `os.Environ()` — do not repeat it.

---

## 8. Self-hosted from day one (D1) — ACCEPTED

**Decision.** Kubernetes + `RuntimeClass`. No managed sandbox vendor.

**Why.** At 2000 agents: ~$3.6k/mo self-hosted vs ~$47k/mo metered ≈ **$521k/yr**, against a one-time
6–9 EM of extra platform work — payback ~3–4 months. Managed wins decisively at small scale (crossover
is roughly 50–150 agents), but the target is thousands.

**Historical capacity and cost note (superseded by #28).** Decision #28 supersedes the 2,000-Agent population assumption with
100 Agents, 100,000 durable Sessions, and 5,000 concurrently active sandboxes. The figures above remain
historical and the self-hosted shape remains accepted, but the business case must be re-priced before it
is used for current budgeting.

**`[R]` Engine sub-decision resolved — see #15. `[R]` The Kubernetes part is revised — see #16.**

---

## 9. Sandbox addressable namespace (D5) — ACCEPTED

**The governing insight:** `Shell.exec` bypasses any path check done in the RPC layer. Therefore
**path-string validation is anti-fat-finger, not a boundary. The only real "not addressable" is
"not present in the mount namespace."**

| | Decision |
|---|---|
| **5.1** | Mount namespace decides what exists (the boundary); an RPC allowlist adds depth and good errors (not a boundary) |
| **5.2** | The session store is **neither addressable nor network-reachable** from the sandbox |
| **5.3** | **No `/config` projection.** Authorization-bearing content never goes down |
| **5.4** | **REVISED — see below.** Skill *authority* is parsed host-side from control-plane state and never read from the guest. Skill *bytes* are materialized as a shared **read-only** layer, because the spec permits executable scripts and `Shell.exec` cannot be served synthetically |
| **5.5** | Superseded by #3 — no shared workspace exists to partition |
| **5.6** | **REVISED — see below.** Session root: `openat2(RESOLVE_IN_ROOT \| RESOLVE_NO_MAGICLINKS)`. Read-only mounts: `RESOLVE_BENEATH \| RESOLVE_NO_MAGICLINKS` |

**Self-check for any future addition to this list:** if the justification is "a path rule will block
it", it is wrong. The justification must be "those bytes are not in this namespace" or "the kernel
guarantees resolution cannot escape."

### 5.6 revision — `RESOLVE_BENEATH` breaks the session root

**Originally decided:** `RESOLVE_BENEATH | RESOLVE_NO_MAGICLINKS` everywhere.

**Why that is wrong.** `[V]` `nd_jump_root()` in `fs/namei.c` returns `-EXDEV` **unconditionally** under
`LOOKUP_BENEATH` when it meets an absolute symlink — before any test of whether the target is a
descendant. Absolute symlinks pointing *inside* the sandbox are everywhere in a real rootfs
(`node_modules/.bin`, pnpm store links, Python venvs, `/usr/bin` alternatives), so `RESOLVE_BENEATH`
breaks ordinary tool use. `RESOLVE_IN_ROOT` reinterprets absolute symlinks relative to the resolution
root: the link resolves, and it still cannot escape.

**Keep `RESOLVE_BENEATH` on read-only mounts** where no absolute symlink should exist — stricter at zero
cost.

`RESOLVE_NO_MAGICLINKS` is unchanged and non-negotiable (`/proc/self/fd/N`, `/proc/<pid>/root`).

### 5.4 revision — skills are multi-file with executable scripts, so they cannot be fully synthesized

**Originally decided:** the RPC server synthesizes skills from control-plane state; they are never
materialized, so `Shell.exec` can neither see nor tamper with them.

**What was checked (closes O6).** `[V]` pi implements the **[Agent Skills standard](https://agentskills.io/specification)**
(`packages/coding-agent/docs/skills.md:7`), and under that standard **a skill is a directory, not a
file** (`:94` — *"A skill is a directory with a `SKILL.md` file. Everything else is freeform."*):

```
my-skill/
├── SKILL.md          # frontmatter + instructions  → inlined into the system prompt
├── scripts/          # helper scripts              → EXECUTED
├── references/       # docs loaded on demand       → read
└── assets/           # templates                   → read
```

`[V]` `skills.ts:39` injects **`References are relative to <skillDir>.`** into the prompt block, so the
model is explicitly told to go read siblings. `[V]` `docs/skills.md:22` — *"Skills … may include
executable code the model invokes"*; `:127` documents `./scripts/process.sh <input>`; `:121` documents
a setup step that **writes into the skill directory** (`cd /path/to/skill && npm install`).

**Why synthesis fails, and it is decision #9's own insight cutting the other way.** Split the resources
by how the agent reaches them:

| Resource | Path to it | Synthesizable? |
|---|---|---|
| `SKILL.md` body | already inlined by `formatSkillInvocation` | **never needs to be a file at all** |
| `references/`, `assets/` | read tool → `ExecutionEnv.readTextFile` → RPC | **yes** — served from control-plane state, zero guest bytes |
| `scripts/` | **`Shell.exec`, in the guest** | **no.** `Shell.exec` bypasses the RPC layer. The guest kernel must find a real file at a real path. |

**Decision.**

1. **Materialize the skill tree as a shared, read-only layer** keyed on `hash(skill_set_version)` —
   the *same* mechanism as the dependency layer in [specs/lifecycle.md](specs/lifecycle.md) §2, so the
   marginal per-session cost is zero. Read-only preserves the anti-tamper property that mattered;
   visibility was never the concern (the model was going to read them anyway).
2. **`loadSkills()` runs against a control-plane-backed `ExecutionEnv`, never the sandbox env.**
   `[V]` `skills.ts:50` takes `env` as a parameter, so this is a seam, not a change — **zero pi
   modifications.** Pointing it at the sandbox env would violate non-negotiable #1 (*nothing outside the
   sandbox reads authority from inside it*), and it is the obvious default, so it needs a lint.
3. **The RPC-count claim survives**: skill loading is **0 guest RPCs** either way, because discovery now
   happens entirely against control-plane state. What changes is that skill bytes exist on guest disk.

**`allowed-tools` is the reason (2) is not optional.** `[V]` `docs/skills.md:148` — skill frontmatter
may carry `allowed-tools`, *"a space-delimited list of pre-approved tools"*. **That is
authorization-bearing content inside a file the guest can read.** Read-only mounting stops tampering,
but the rule must still be explicit: **the runtime parses frontmatter from the control plane, never
re-parses it from the guest mount.** Two copies, one authority.

**`disable-model-invocation` is a UX control, not a confidentiality control.** `[V]` `skills.ts:275` +
`docs/skills.md:149` — it only hides the skill from the system prompt. Once the tree is materialized the
model can `cat` it. **Do not use it to hide sensitive content.** Under this decision it is definitively
not a boundary.

**Nuance worth keeping:** pi accepts **both** shapes — the standard's `SKILL.md`-in-a-directory, and a
bare root-level `.md` file (`skills.ts:168`, `includeRootFiles` true only at the root; `pi/.pi/skills/add-llm-provider.md`
is one). `[V]` Once `SKILL.md` is found in a directory, `skills.ts:148` returns immediately and never
recurses into it — so a skill's own subdirectories are never scanned as nested skills. That is the
bundled-resources model, confirmed in code.

`[V]` **pi deliberately deviates from the standard in one place:** it warns but does not reject when
`name` ≠ parent directory name (`skills.ts:283`, `docs/skills.md:143,157`), for shared skill directories.

**`[V]` CONFIRMED BY EXECUTION (2026-07-30).** Run in a Linux container, kernel 7.0.11:
`RESOLVE_BENEATH` → **`EXDEV` ("invalid cross-device link")** on an absolute symlink;
`RESOLVE_IN_ROOT` resolves the same link. Relative `node_modules/.bin` and two-hop venv chains resolve
under both. Test: [`skeleton/daemon/gateb_linux_test.go`](../skeleton/daemon/gateb_linux_test.go).

**`[V]` And a second finding the revision did not anticipate — see #18.** `RESOLVE_IN_ROOT` reinterprets
an absolute symlink *against the resolution root*, so it does **not** rescue a link whose text does not
match the addressed namespace.

---

## 10. Search: `agent_id` is the boundary, `container_id` is a hint — ACCEPTED

```sql
-- BOUNDARY. From token claims. Never caller-supplied, never overridable:
org_id = claims.org AND agent_id = claims.agent

-- OPTIONAL narrowing the calling application may supply. May only shrink, never widen:
[ AND container_id = ANY($caller_supplied) ]
```

**Implement these as two different code paths, not two terms in one WHERE clause.** Conflating them is
the shape of hermes's model-fillable `profile` argument (`session_search_tool.py:885-893`).

**Also decided:** no identity field in the tool schema; `author_actor_id NOT NULL` as an indexed column
(for attribution and deletion, not scoping); scoping in the SQL predicate, never post-fetch filtering;
Postgres FTS + GIN partitioned by `agent_id`; index only `role IN ('user','assistant')`, excluded
structurally at ingest; **never authorize a session by path** — `jsonl-repo.ts:93-101` `open()` takes an
arbitrary `metadata.path` and checks only `exists`, and `fork()` (`:138`) inherits it; copy
`InMemorySessionRepo`'s shape (`memory-repo.ts:19-25`) which structurally cannot point outside its map.

**Decision #41 revision (2026-08-10).** The non-null author-attribution requirement remains, but the
per-entry `author_actor_id` carrier is superseded. Fresh v12 retains author/origin evidence once on the
ownerless Transcript Action and requires every physical entry attempt to resolve through its exact retained
Action parent. Search may index or join that non-null Action attribution; it must not reintroduce a nullable,
caller-filled, or post-hoc per-entry author field.

**Consequence.** Search is the **only** cross-session channel, and it is agent-wide by design. That
makes taint + exit gating **load-bearing**, not defence-in-depth.

---

## 11. Retention: files 30 days, transcript far longer — ACCEPTED

**Decision.** Process files are GC'd at 30 days. The transcript survives per audit policy.

**Consequence.** After expiry a session is still searchable, readable, and resumable — but rehydrates
with a **clean filesystem**.

**Open:** expiry UX (advance warning, user-pinnable sessions).

---

## 12. Capture is an ALLOWLIST, plus a writable never-captured scratch mount — ACCEPTED

**Context.** A first draft had capture enumerate the overlay upper layer and *exclude* known-bad paths.
That makes "what persists" a policy question, and policy does not survive `Shell.exec` (decision #9).

**Decision.**
- **`/workspace` is the only captured writable mount.**
- **`/run/agent-scratch` is a tmpfs: writable, never captured, dies with the VM instance.**

**Why it matters beyond tidiness.** This is what turns *"a sandbox never persists credentials"* from a
disclaimer the tenant is asked to accept into a property **enforceable against tenant code**. A tenant
tool that writes a token to scratch structurally cannot reach the durable store.

**Consequence.** The old caveat "the tenant accepts residual risk of credentials landing in the
workspace" is **deleted**, not weakened. Spec: [specs/lifecycle.md](specs/lifecycle.md) §2.

---

## 13. A VM snapshot is a cache, never the durable tier — ACCEPTED (closes O3)

**Decision.** The CAS delta is the source of truth. A Firecracker snapshot is a host-local cache that
may be discarded at any moment without loss. **A resumed session always gets the current base image**,
with a system event written into the transcript announcing the change, and `config_version` written into
the transcript **per turn**.

**Why — one reason is sufficient.** `[V]` Firecracker's own documentation: *"Snapshots must be resumed on
a software and hardware configuration which is identical to what they were generated on."* We cannot
freeze the Firecracker binary, host kernel and CPU model for 30 days across a fleet we are also
patching. **The first security patch invalidates every snapshot older than it — the 30-day guarantee and
the snapshot mechanism are mutually exclusive.** Entropy duplication (VMGenID) and stale FD/TCP/DNS/clock
state are additional, independent reasons.

**Current base image on resume** follows from decision #7: tenant-authored code runs inside the guest, so
booting a 29-day-unpatched guest is not acceptable.

**Falsification condition.** This flips if Firecracker ever guarantees restore across **binary version
drift and differing hardware** — not merely the documented single-kernel-hop compatibility note, which is
explicitly "not recommended for production". Full evidence: [specs/lifecycle.md](specs/lifecycle.md) §0.

---

## 14. Taint gating runs on `setActiveTools` from `afterToolCall` — ACCEPTED (closes O2)

**Decision.** Primary enforcement is `setActiveTools()` called from `afterToolCall`. `beforeToolCall` is
defence in depth only. Never build on `terminate`.

**Why.** `[V]` **Verified by execution** — a throwaway `tsx` driver run against `packages/agent` returned
7 PASS. `agent-loop.ts:606-613` enforces revocation from the **per-round context snapshot, before any
hook runs**, so the decision is made in code tenant input cannot reach. By contrast `emitHook` is
**last-non-undefined-wins with no early exit** (`agent-harness.ts:240-257`): every registered hook runs,
and the last one to return a defined value wins — so a second hook silently overrides the first's verdict,
and a hook that returns `{}` on its allow path clobbers another's `block`. `[R]` Recorded here as
"last-writer-wins" until 2026-07-30, which is wrong in a way that matters: it implies a hook returning
`undefined` also overwrites, and a policy written against that belief would have returned `{}` to mean
"allow" — the exact clobber. Nothing load-bearing may rest on `beforeToolCall` either way.

**Two consequences that must be built, not remembered.**
- `[V]` **Parallel siblings are not gated** (gap T2, reproduced) — taint-raising tools must be marked
  `executionMode: 'sequential'` to force the round boundary.
- `[V]` **The resume seeder must ignore persisted `active_tools_change`** — a session ending tainted
  persists `activeToolNames = []`, which on resume yields an agent with no tools and no error (trap B2).

Spec: [specs/resume-taint-attribution.md](specs/resume-taint-attribution.md) §2.

---

## 15. Engine: Firecracker in production, `apple/container` for the macOS dev loop — ACCEPTED (closes O1)

**Decision.** **Firecracker**, driven directly via its own API + jailer. Runner-up **Cloud Hypervisor**.
Local macOS dev loop: **`apple/container`** plus a small Swift broker. Full evidence and the gate table:
[specs/sandbox-engine.md](specs/sandbox-engine.md).

**The finding that decided it — `[V]` Gate B is not a VMM property, it is a real-kernel property.**
For any microVM running a genuine Linux kernel, `openat2()` is executed by the *guest's own*
`fs/namei.c`; there is no interception layer that could be unfaithful. So the flag question does not
discriminate among microVMs at all — **it discriminates between real kernels and everything else.**

**gVisor is DISQUALIFIED, and this is the painful one.** On weight, node requirements, k8s integration
and peer adoption it was the best fit in the field. `[V]` But syscall **437 is absent from both its
amd64 and arm64 tables (436 → 438)**; no `RESOLVE_*` constants and no `open_how` struct exist in the
codebase; it returns ENOSYS. It also has **no `AF_VSOCK` provider anywhere**. `[R]` And the ENOSYS is
worse than "loud failure": `cyphar/filepath-securejoin` and Go's stdlib treat ENOSYS as the signal to
**silently fall back to component-walk resolution** — the exact race `openat2` exists to eliminate.

**`[V]` Sysbox fails worse: silently.** `seccomp/openat2.go:146` **strips `RESOLVE_NO_MAGICLINKS` and
returns success**, emulating `RESOLVE_IN_ROOT` with lexical `filepath.Clean` in Go userspace plus a
TOCTOU window. Our daemon would hold a containment guarantee it does not have, on exactly the `/proc`
paths where magic links *are* the escape primitive.

**Why Firecracker over Cloud Hypervisor.** (a) FC's one real weakness was "Kata supports CH, not FC" —
and #16 deletes Kata from the design. (b) **It is the only engine in the field with a published weight
spec**; CH, crosvm, libkrun, Dragonball and StratoVirt publish nothing, and *at 2000 instances you
cannot plan a fleet from silence*. (c) **It ships the jailer** — decision #7 puts hostile tenant code
in-guest, and libkrun's answer is a README telling you to build host confinement yourself.
(d) Smallest device model (~83k LoC vs ~106k); `[V]` CH took two guest-triggerable block-path CVEs in
six months, one **reading arbitrary host files via a QCOW2 header forged from inside the guest**.

**Switch to Cloud Hypervisor if** experiment E3 shows guest RAM at 2000 instances blows the budget and
balloon + free-page-reporting cannot reclaim enough — **virtio-mem is CH's one remaining real lever, and
this is the most likely trigger.**

**Historical capacity note (superseded by #28).** Decision #28 supersedes the 2,000-instance input, not the engine selection. The
current E3 switch trigger is 5,000 concurrently active instances, as recorded in the sandbox-engine spec.

**Consequence — decision #13's demotion of snapshots is what made this choice possible.** With snapshots
reduced to a host-local cache, "mature snapshot/restore" stopped being FC's decisive advantage *and*
stopped being a reason to prefer CH's differential snapshots. The two decisions are coupled.

**`[V]` Independent validation:** Apple built the same architecture in `apple/containerization` —
`vminitd` as PID 1 in the guest exposing gRPC over vsock port 1024, with `Sources/CShim/openat2.c`
issuing raw `SYS_openat2` with `RESOLVE_IN_ROOT` inside a Linux 6.18.5 guest. Take the design; do not
take the dependency (Linux backend 27 days old, compile-only CI, Swift host, no CRI).

**`[R]` Production and the dev laptop run different engines, deliberately.** libkrun was the only
cross-platform candidate and its parity claim fails inspection: **different kernel binary per arch, and
the arm64 config has `CONFIG_SECURITY` unset — the entire LSM framework compiled out** — while x86_64 is
the inverse. Three-tier dev loop in [specs/sandbox-engine.md](specs/sandbox-engine.md) §6.

---

## 16. Sandboxes are not Kubernetes pods — ACCEPTED (revises #8)

**`[R]` This reverses part of decision #8.** #8 said "Kubernetes + RuntimeClass". That holds for the
platform; **it does not hold for the sandbox tier.**

**Why.** `[V]` Pod admission-to-running is **1–3 s**, which directly contradicts "lazily created on the
first tool call". Firecracker creates ~180 microVMs/s on a 36-core host — the control plane is two
orders of magnitude slower. **The decision does not depend on the churn rate; it depends on pod startup
latency, which is fatal at any rate.** Sustained create/delete churn also costs etcd writes and
cluster-wide watch fan-out.

**Replacement.** A long-lived **sandbox-host** DaemonSet (one per node) holds `/dev/kvm`, runs the
jailer, and drives the Firecracker API in-process; a **placement service** routes sessions to hosts and
owns the session → UDS-path mapping. Per-session churn never touches etcd or the kubelet.

**Consequences.**
- **RuntimeClass becomes vestigial for the sandbox tier.** Keep it only if we want the *host pods*
  themselves on a hardened runtime — a separate, optional decision.
- **The host pod joins the TCB**: it holds `/dev/kvm` and every session's UDS. Dedicated node pool,
  restricted RBAC, no co-tenancy.
- **Kata is dropped**, and with it its 2026 CVE surface — `[V]` 5 Critical + 2 High, concentrated in
  **Kata's own orchestration glue, not the hypervisors** (pod annotations ×3, virtiofsd ×2, a kata-agent
  ttRPC authorization bypass).
- **`[U]` Re-price #8's ~$3.6k/mo against bare metal**, since nested virt sits outside Firecracker's CI
  and published baselines — and because on a nested-virt cloud VM our microVMs are L2 and the exposed
  hypervisor is the provider's L0, which we cannot patch.

`[V]` Corroboration: **E2B** — the closest public analogue, one Firecracker microVM per agent sandbox,
Apache-2.0 data plane — chose Terraform + Nomad + Consul over Kubernetes for exactly this layer.

---

## 17. No virtio-fs, ever; tenant code runs unprivileged in-guest — ACCEPTED

**Decision.** Storage is **virtio-blk only**: a shared read-only EROFS/squashfs base plus a per-VM writable
overlay. This is an accepted production invariant, not current VMM evidence: Firecracker/storage integration
and an executable configuration guard remain `[U]`. And **tenant code runs unprivileged inside the guest**
— no `CAP_SYS_ADMIN`, no module loading, no raw access to the vsock device node. The walking skeleton now
verifies the non-root/no-capabilities portion, but not the production device topology.

**Why no virtio-fs.** It deletes an entire CVE class at a stroke — Kata's CVE-2026-47243 (guest-root →
host-root via `virtiofsd` + raw `FUSE_SYMLINK`), libkrun issue #329 (open 14 months, working PoC writing
to host `/tmp`), and every *"host code parses guest-controlled path"* bug. This is the same reasoning
that made the RPC transport inbound-only; make it an invariant in both places.

**Why unprivileged in-guest.** `[V]` CVE-2026-46695 (CVSS 10.0) against a libkrun consumer was
root-caused **not** to the hypervisor but to guest code holding `CAP_SYS_ADMIN` and simply remounting a
read-only virtio-fs rw. *Guest-side mount enforcement is worthless against a tenant who can become root
in the guest.* This requirement was unstated in the design before now.

**Also decided: build the per-session mount namespace + `pivot_root` from the start, not as a fallback.**
`[V]` `RESOLVE_IN_ROOT` is documented as per-open `chroot(2)` equivalence, and `chroot` has always
permitted descent into mounts beneath the new root — only `RESOLVE_NO_XDEV` blocks it, and that
disallows *all* bind mounts. So mount topology, not a flag, is the control. Per decision #9's own rule,
the boundary must be *"those bytes are not in this namespace"*: an empty namespace is what a total
failure of path resolution should land on.

---

## 18. The resolution root must BE the namespace root — ACCEPTED

**`[V]` Found by executing E1, not by design.** This is the sharpest consequence of the #5.6 revision
and it was not anticipated when that revision was written.

`RESOLVE_IN_ROOT` reinterprets an absolute symlink **against the resolution root**. So a link whose text
reads `/workspace/node_modules/typescript/bin/tsc`, resolved with a root fd of `/workspace`, lands on
`<root>/workspace/node_modules/...` — and fails with `ENOENT`. Measured both ways:

| Link text | Resolution root | Result |
|---|---|---|
| `/node_modules/typescript/bin/tsc` | the dir containing `node_modules` | **resolves** |
| `<abs path>/node_modules/typescript/bin/tsc` | that same dir | `ENOENT` |
| `../typescript/bin/tsc` (how npm actually writes it) | that same dir | **resolves** |

**Decision.** The guest's resolution root is `/` inside a per-session mount namespace `pivot_root`ed
into the session root. `-root / -addr /` in production.

**Consequence — this upgrades decision #17.** The per-session mount namespace was justified there as
*"build it now, not as a fallback"* for defence in depth. It is now also a **functional requirement**:
without `pivot_root`, any tool that writes an absolute symlink produces a link the RPC layer cannot
follow. Relative links (npm's actual behaviour) work either way, which is exactly why this would have
survived a shallow test and broken in production.

**Corollary for the daemon:** `-root <dir> -addr /workspace` is a *test* configuration. Keep it, because
it is the strict case and it exercises the addressing code, but never ship it.

---

## 19. `[V]` Per-RPC latency is ~140 µs — the 33–54 ms figure is refuted for the client stack

**Measured 2026-07-30**, p50 over 3000 serial unary calls through the real gRPC client and daemon:

| Call | p50 | p99 |
|---|---|---|
| `Health` (no filesystem work at all) | **143 µs** | 339 µs |
| `fileInfo` | 138 µs | 286 µs |
| `readTextFile` | 138 µs | 324 µs |
| `listDir` | 135 µs | 289 µs |

**The filesystem work is free. The entire cost is fixed per-call overhead** — gRPC framing + protobuf
marshalling + Node event-loop scheduling — landing at the top of the 50–150 µs range
[specs/sandbox-engine.md](specs/sandbox-engine.md) §4.5 estimated but nobody had measured.

`[V]` **Re-measured after decision #24 put a token on every call: `Health` p50 135 µs.** The metadata header
plus a constant-time compare per RPC is below this bench's run-to-run spread, so authentication is not on the
cost side of any batching decision.

**Consequence.** An unbatched 100-skill load projects to **~83 ms of serialized fixed RPC latency**, not
20–33 s. Combined with O6's resolution
(skills load against a control-plane env, 0 guest RPCs), the skills batching work is **doubly
unnecessary**. For `shell-output.ts`, 160 calls project to roughly **22 ms of fixed RPC latency**; actual
10 MB append throughput and chunk timing remain unmeasured. The old 5–9 s claim is refuted, while buffering
remains a non-urgent call-count improvement.

**`[U]` This does NOT retire E2.** The measurement is TCP across OrbStack's VM boundary on Apple
Silicon, not AF_VSOCK on production server silicon through Firecracker's userspace muxer — where the one
published number is 508 µs p50 on an unpinned Intel N100. What it retires is the *client-side* portion
of the 33–54 ms implication, and it pins a number that was pure guesswork.

---

## 20. `[V]` The mount namespace must exist before the daemon has threads — a re-exec, not an `unshare`

**This decision exists because the obvious implementation is silently broken.** See
[falsified.md](falsified.md): `unshare(CLONE_NEWNS)` in Go moves **one OS thread**, so a daemon that
unshares in-process forks tenant shells into the old namespace by scheduling accident. Measured: 4 of 6
shells blind to the namespace's mounts; the first skeleton run was green **by luck**.

**Shape.** Two stages in one binary.

| | Stage 1 (supervisor) | Stage 2 (session) |
|---|---|---|
| mount namespace | the host's | fresh, via `SysProcAttr.Unshareflags` |
| binds the listener | yes — an **fd** survives `pivot_root`, a path does not | inherits fd 3 |
| builds the session root | no | `buildSessionRoot()`: RO base binds → workspace bind → scratch tmpfs → `pivot_root` → `MNT_DETACH` the old root |
| serves RPCs | no | yes |

`Pdeathsig: SIGKILL` on the child: a session must not outlive the supervisor holding a namespace nobody
is watching.

**Enforced, not documented.** `assertSoleMountNamespace()` runs before any mount and refuses to proceed
if the process straddles namespaces, or if its namespace still equals stage 1's. Both conditions are the
signature of the bug above, and both would otherwise present as a passing test.

**Production note.** In a Firecracker guest the daemon is PID 1 on its own kernel and needs **no**
unshare at all — it owns the only mount namespace and merely mounts. The two-stage dance is what makes
the *same binary* correct in a container rig. It is not carried cost in production.

---

## 21. `[V]` Everything the daemon creates in the workspace is handed to the tenant uid

Decision #17 runs tenant code unprivileged while the daemon stays root (it needs `CAP_SYS_ADMIN` at
boot). Left alone, that splits the workspace between two identities: the agent writes a file over RPC as
root `0644`, and its own `npm install` then fails with `EACCES` on that same file. **The boundary would
be correct and the product unusable.**

So `root.owner` is set to the tenant credential and every *created* object is chowned to it:
`Fchown` after open for files (guarded by an `Fstat`, so it is idempotent and a file the tenant already
owns costs no chown), `Fchownat` after a **successful** `mkdirat` — only what we created, because
silently reassigning an existing directory is a way to take over a tree.

The workspace mount point itself is chowned in `buildSessionRoot`, or the tenant's first `mkdir build/`
fails on a directory the platform made.

`[U]` **Top level only.** A *hydrated* workspace arrives from the CAS with whatever ownership the restore
path sets — and pi's `FileInfo` carries neither mode nor uid ([specs/durable-store.md](specs/durable-store.md)
§1, upstream PR #6). Restoring ownership is the restore path's problem; a chown here cannot paper over it.

---

## 22. `[V]` Under `-root /` the RPC layer stops refusing `/etc/passwd` — and that is correct

Decision #18 made the resolution root equal the namespace root. The consequence, stated plainly because
it reads like a regression: `readTextFile("/etc/passwd")` now **succeeds**. It is the session's own
read-only base image. The boundary moved from "the RPC layer clamps the path" to "the host's bytes are
not in this namespace", which is what non-negotiable #2 has always demanded.

Measured under the isolated daemon, all green: the host canary and a second session's workspace are
unreachable **via `Shell.exec`** as well as via RPC; `id -u` is not 0; `/etc` is read-only by mount flag;
the real `nd_jump_link` magic links are still refused.

**`[V]` What this newly exposes on the RPC path, measured rather than assumed:** with the root at `/`,
`/proc/self/environ`, `/proc/<pid>/environ` and `/proc/kallsyms` are all openable (`/proc/kcore` and
`/sys` are absent — we mount neither). One microVM per session means all of it belongs to that session,
so this is not a cross-tenant leak. It *is* newly addressable **by the model**, which can put it in a
transcript. **Resolved by #23.**

---

## 23. `[V]` The RPC path may address `/proc` — accepted, and *not* because a path rule stops it

**Closes O9. Chosen by Boss: option (a).** No daemon-side procfs denylist.

`[R]` **"…no `subset=pid,hidepid=2`" — half of that was reversed by #24, and the reversal is the
interesting part.** The two options were evaluated as one package and rejected together, so the cost that
belonged to `subset=pid` (it removes `/proc/cpuinfo`, `/proc/meminfo`, `/proc/stat`, which Node, the JVM,
`make -j` and Python's `multiprocessing` read to size themselves) was silently charged to `hidepid=2` as
well. Measured separately, `hidepid=2` costs nothing here and is now adopted; `subset=pid` stays rejected
on its own reason. **A denylist of paths is still refused** — that part of this decision stands, and it is
the part non-negotiable #2 is about.

### The reasoning that survived review

O9's option (a) was "accept it, and rely on tool-layer path policy". **That justification is wrong and
must not be recorded as the reason,** because a tool-layer path policy cannot police `/proc` at all: a
command string cannot be path-checked, so `bash` reaches `/proc` whatever the file tools are told. That is
non-negotiable #2 again, in a new place.

`[R]` The first draft of that sentence read "`bash("cat /proc/self/environ")` reaches **exactly what**
`read("/proc/self/environ")` would". Measured, it does not, and the difference is worth keeping because it
is the difference the fix created:

| | `/proc/self` resolves to | contents |
|---|---|---|
| `read` over RPC | the **daemon**, uid 0 | the daemon's own environment |
| `bash` | the **tenant shell**, uid 65534 | the allowlisted `tenantEnv` + the session projection |

So `bash` reaches *a* `/proc`, not *the same* `/proc` entry — and the two differ in exactly the material
worth protecting. The containment claim ("a path rule cannot stop bash") stands; the equivalence claim
does not.

What makes the exposure acceptable is two things a path rule has nothing to do with:

1. **One microVM per session.** Everything in that `/proc` belongs to the session already.

   `[V]` **This premise is about the PID namespace, and it holds in production but not in the skeleton
   rig.** procfs is keyed on the mounting process's pid namespace, and the rig unshares `CLONE_NEWNS`
   only — so the `/proc` a rig session sees is the container's, and `/proc/1` is the container's init, not
   the session's. In production the session *is* the microVM and its `/proc` has no other tenant in it.
   The rig therefore over-reports what a session can see, which is the safe direction for a test rig but
   means **the rig cannot be cited as evidence for premise 1** — decision #17's uid drop is what carries
   the rig, and `proc_pid_root_escape_as_tenant=BLOCKED` in `TestSessionIsolationContainsShellExec` is
   the measurement that shows it.
2. **`[V]` The guest holds nothing worth reading — now enforced.** `[R]` Recorded first as "tenant code
   cannot read the daemon's environment **at all**", which is overstated in a way that hides which
   control is doing the work. Precisely:
   - **Via `Shell.exec`: cannot.** `/proc/<pid>/environ` is `-r--------` root-owned and the tenant is
     uid 65534. Measured (`policy-check.ts`, "tenant code cannot read PID 1's environ"). That is
     decision #17's uid drop, not a path rule.
   - **Via RPC: can.** The daemon serves as root, so `readTextFile("/proc/self/environ")` succeeds and
     the result can enter a transcript. Measured in the same suite.

   The second bullet is why the allowlist exists at all: the enforceable rule is about what goes *in*.

### The obligation this created, which was missing everywhere

The project had written down "credentials must be passed per session and never live in the process
environment" **only for the outside runtime** ([falsified.md](falsified.md), on `pi-ai` reading
`/proc/self/environ` directly). It was never stated for the guest. It is now:

> **Nothing sensitive may ever be placed in the guest daemon's environment.**

`[V]` **Not "scrub it at startup" — that is not an available mitigation.** `/proc/<pid>/environ` is the
region the kernel populated at `execve`; `Unsetenv` edits the process's own copy and leaves that region
untouched. Measured in `TestUnsetenvDoesNotScrubProcEnviron`. An attempt to scrub was written and deleted:
it would have been a control that reports as done and does nothing, which is the shape of decision #20's
bug and the same root cause as the `pi-ai` finding.

Implemented as an **allowlist**, not a denylist (`daemon/execenv_linux.go`): `PATH`, `LANG`, `LC_ALL`,
`TERM`, `TZ`, plus `HOME=/workspace`, plus the control plane's rendered per-session projection. `os.Environ()`
was previously passed straight through — which handed every tenant shell this daemon's internal
stage-handoff variables.

### The tool-layer path policy is still built — for a different, real reason

`runtime/src/path-policy.ts`, enforced at pi's `tool_call` gate. `[V]` That gate is the only pi hook that
can actually abort a call (`agent-loop.ts:635-641`; `reason` is the exact text the model sees and
`execute` is never reached). Two gotchas, both load-bearing: multiple `tool_call` handlers are
**last-non-undefined-wins with no early exit** (`agent-harness.ts:240-257`), so a non-blocking handler must
return `undefined` and never `{}`; and `subscribe()` listeners never receive `tool_call` at all, so a
policy registered that way gates nothing while looking wired up.

Its justification is **lifecycle correctness, not containment**: only `/workspace` is captured
(decision #12), so a write to `/etc` or `/tmp` through the write tool is discarded at the next hibernate —
silently, and much later. Refusing it at the moment it happens turns a mysterious data loss into an error
the model can act on in the same turn. Secondarily it narrows what the *file* tools can pull into a
durable, agent-wide-searchable transcript (#10, #11).

Policed **by argument name** rather than by a per-tool registry: a registry has to be updated by whoever
adds the next tool, and the failure mode of forgetting is a silently unpoliced tool. `command` is
deliberately absent — listing it would imply `bash` is policed when it structurally is not.

`[R]` **The first implementation matched `path`, `cwd`, `file` and a camelCase `*Path` suffix, and the
claim written here was that it "cannot be forgotten by a tool added later". Both were wrong.** It missed
`file_path` — the most-copied file-tool argument name there is — and snake_case is this project's own wire
idiom (`agentenv.proto`), so forgetting the *naming* rule reproduced exactly the silently unpoliced tool
the convention was chosen to prevent. Now: the name is split into words (camelCase normalised, `_`/`-`/`.`
separated) and the **final word** must be one of `path(s)`, `file(s)`, `filename(s)`, `dir(s)`,
`directory/directories`, `folder(s)`, `cwd`, or a `name(s)` qualified by one of those. Whole-word, so
`pathological` and `profile` stay unpoliced; and a bare `name` stays unpoliced deliberately, because
`tool_name` and `branch_names` are not paths and refusing them would be a worse failure than the gap.

**The honest claim is now "one registration covers every tool whose path arguments are conventionally
named".** Two further `[R]` corrections from the same review:
- **It only walked the top level**, so a path nested in an object or array was invisible. It recurses now
  (depth-capped, cycle-safe).
- **It refused every relative path, with the reason "outside the session workspace" — which was false.**
  `VsockExecutionEnv.abs` joins a relative path onto `cwd`, so `read("notes.txt")` opens
  `/workspace/notes.txt`. A refusal with a wrong reason is worse than none: the model's next move is
  `bash`, which is unpoliced. The policy now takes `cwd` as a **required** option and resolves against it.
- **Both harness construction sites must install it, and one did not.** `mux.ts` built a fully-working
  harness with no policy, indistinguishable at runtime from a policed one. There is one
  `installPathPolicy(harness, opts)` helper now, and `policy-check.ts` uses the same call it does.

`[V]` **The limitation, stated because the alternative is false confidence:** the check is lexical and
cannot see symlinks. `/workspace/link -> /etc` passes it, and since the resolution root is `/` the read
then succeeds. **"Every tool path was under `/workspace`" therefore does not imply that no
out-of-workspace content entered context.**

`[R]` **And it voids the lifecycle justification above, not only the transcript one.** The limitation was
first written for the read direction alone, which understated it: a write through
`/workspace/scratch-link -> /tmp` also passes the policy and also lands outside the captured mount, so it
is discarded at the next hibernate — the exact silent data loss the policy is justified by. Executed, not
argued (`policy-check.ts`). A first attempt to demonstrate this pointed the link at `/etc` and concluded
the write was contained; it was not contained by the policy, `/etc` is simply `MS_RDONLY`. The
demonstration has to target somewhere writable and uncaptured, which is what `/tmp` is.

All four halves are asserted in `policy-check.ts` so the limitation lives in the suite, not only in a
comment. Closing it needs a `canonicalPath` round-trip that is still TOCTOU-racy, still not a boundary,
and returns `not_found` for a path being created.

### Two bugs found while proving it

- `[V]` **`mknod`'s mode is masked by the umask**, so `/dev/null` came out `0644` and `2>/dev/null` failed
  for the tenant with "Permission denied" — a construct in almost every shell command a model writes.
  Fixed with an explicit `Chmod`, not by touching the process umask.
- `[V]` **`/proc/kcore` and `/sys` are absent**, so the measured RPC-addressable set is
  `/proc/self/environ`, `/proc/<pid>/environ`, `/proc/kallsyms` — narrower than O9 assumed.
- `[R]` **`VsockExecutionEnv` could reject, in violation of types.ts:257-258.** `this.abs(p)` and
  `toBuffer(content)` were evaluated in the *argument list* of the `call` choke point, i.e. outside the
  `try/catch` that implements the never-throw invariant, and both throw `TypeError` on a non-string.
  Since the methods are `async` the throw surfaced as a rejected promise. Tool arguments are
  `Record<string, any>` on the wire and TypeBox's `Value.Convert` does not narrow every shape, so this
  was reachable. The class comment made it harder to see by crediting a `guard` helper that does not
  exist in the file.
- `[V]` **protobufjs coerces a non-string into a string field with `String(value)`.** Measured:
  `fileInfo(["/workspace"])` opened `/workspace` and reported success, and an object with a custom
  `toString` chose the path that was opened. Not an authority escalation — the model could send that
  string directly, and containment is `openat2` under the session root either way — but the path recorded
  in the `FileError` and the transcript was then the *object*, so a mislabelled read looked like a clean
  one. Refused once in `call`, which every wire request passes through, rather than in twelve methods.
- `[V]` **`maxLines: 0` disabled the line budget instead of enforcing it** — the daemon documents 0 as
  "unlimited" and truncates only for a positive value, so the tool read the whole file. Schema now
  `Type.Integer({minimum: 1})`, with a `> 0` guard so the two agree.

---

## 24. `[V]` The daemon's own RPC endpoint: authenticated now, and it should not exist later

**Partially closes O10. Chosen by Boss: measure first, then the cheap transport-independent
control now and the structural one when the transport is built.**

> **Implementation update (#29):** the TCP reachability below is the pre-`CLONE_NEWNET` historical
> measurement. Current tenant-created IP sockets have no route to the inherited management listener or
> peer daemons; the independent guest-local AF_VSOCK finding remains and keeps O10 open. Tenant Exec has
> also moved from a bare `SysProcAttr.Credential` drop to the hardened re-exec described below.

### The finding this answers

`[V]` **Tenant code can reach the daemon's RPC endpoint.** Measured from `Shell.exec` as uid 65534:
`nc -z 127.0.0.1 9090` connects. That endpoint resolves paths as **root** — above decision #17's uid
drop, which is the control the containment argument rests on.

`[V]` **And the production transport does not close it.** `TestVsockLoopbackReachability` binds a listener
on `VMADDR_CID_ANY` and connects from a separate process via `VMADDR_CID_LOCAL`: **REACHABLE as root and
REACHABLE as uid 65534**, on kernel 7.0.11. So "production uses vsock, not tcp" was never an argument that
the endpoint is unreachable from inside the guest — it is a different transport with the same property.

**Severity at the time, stated precisely so it is neither dismissed nor inflated.** An RPC client does **not** escape
the session — `openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS)` against the pivoted root, and `/proc/1/root`
is refused as a magic link — and does **not** get root code execution: `Exec` sets `sp.Credential`
unconditionally in that revision, so even the daemon's own exec path dropped to the tenant. `[R]` #29
strengthened this because uid/gid alone was incomplete: current Exec re-execs a trusted helper that sets
`no_new_privs`, clears supplementary groups and every capability set, sets real/effective/saved uid/gid,
and runs on recursively `nosuid,nodev` writable mounts; isolated root-tenant configuration is refused.
What an authenticated caller gets
is **root-level file operations inside the session**. The real cost is drift: every method added to this API
is reachable by tenant code from the moment it is added, so the day someone adds a `setPermissions`, a
mount, or an `Exec` option that skips the credential, it becomes an escape. What stood between the two
before this decision was "no gRPC client exists in the guest image", which is an **image inventory, not a
boundary**.

### What was built: a per-session token (O10 option d)

`daemon/auth_linux.go` — unary **and** stream interceptors, no method exempted, constant-time compare.

**A token is authentication, and non-negotiable #2 says authentication is not a boundary. That reading is
correct, and this is recorded as DEPTH.** What makes it worth having anyway is that its secrecy is not a
policy claim — it rests on the same kernel mechanisms as everything else here:

- it arrives in a file the daemon **requires** to be mode 0600 root-owned (it refuses to boot otherwise),
  read once and unlinked **before** `pivot_root`, so the path is not in the session namespace at all;
- it is never in the daemon's environment or command line — `/proc/<pid>/cmdline` is `-r--r--r--`
  (measured, see `readSessionEnv`), which is what killed the earlier `-session-env` flag;
- it is never in `tenantEnv`, so no tenant process inherits it.

So what tenant code would need is a root-only file that no longer exists. All four negatives are asserted
against the running daemon in the conformance suite, together with the refusals themselves.

`[U]` **One obligation this creates on the OUTSIDE, and the single-daemon/conformance rig does not honour
it.** That rig's runtime reads the token from `AGENTENV_TOKEN` — which puts a credential in a process environment, the
exact thing [falsified.md](falsified.md) records as unsafe *for the runtime side*, because `pi-ai` reads
`/proc/self/environ` directly. That is acceptable for a rig whose token is a published constant and has no
threat model. `[V]` #30 now mints a random activation token and carries it inside the branded SessionRoute;
the raw rig credential crosses processes through an owner-only SQLite authority. Neither path is the
production contract. The production control plane must hand authority to the pool slot in-process,
alongside the transport address, and must never write it to disk or an environment on the outside.

**Three shapes deliberately chosen over the obvious ones:**

1. **`-isolate` without a token is a `log.Fatalf`, not a warning.** A warning would be a control that
   reports as done and does nothing — decision #20's bug shape. Locked by `make auth-required`.
2. **`Health` is not exempt.** It reports the kernel version and whether isolation is on; that is
   reconnaissance, not nothing. An endpoint that answers *any* unauthenticated call is still an
   unauthenticated endpoint.
3. **`UNAUTHENTICATED` maps to `permission_denied`, not `unknown`** (`vsock-env.ts`). `unknown` reads as
   "retry" to both a model and a caller, and this will never succeed on a retry — it is a misconfigured
   pool slot. On the `Exec` stream, where `ExecutionError` has no permission code, it maps to
   `shell_unavailable` for the same reason: true, and terminal.

`[V]` **The stream interceptor is a separate registration from the unary one**, and `Exec` is the one
method that runs code. Registering only the unary interceptor would leave it open while every unary test
passed, so the suite asserts the streaming refusal on its own.

### What is still open, and why the token is not the answer

**O10 remains open for option (a): no in-guest listener at all** — the daemon dials *out* at boot and
serves gRPC over that single connection, so the endpoint tenant code could talk to does not exist. That is
the version that satisfies #2. It is deferred rather than rejected because the `vsock://` transport is not
built yet (`listenOn` speaks `tcp://` and `unix://` only), and building the dial-out shape is a change to
that transport, not to this daemon's authentication. `[R]` An earlier draft of O10 named "a unix socket
whose path is outside the session root" as the clean fix. **That is wrong:** a unix socket cannot span the
VM boundary, and decision #1 puts the runtime outside the guest.

`[V]` **Option (c), seccomp-denying `AF_VSOCK` for tenant children, is demonstrated to work — by the rig
itself.** Docker's default seccomp profile returns **EPERM for `socket(AF_VSOCK)`**, which is why the
measurement above needed `--security-opt seccomp=unconfined`. So the mechanism is proven; what it costs in
Go is no longer a new re-exec architecture — #29 added the trusted tenant-exec stage — but the actual
tenant seccomp filter and its Firecracker end-to-end test are still not implemented.

### Adopted at the same time: `hidepid=2` (closes O11)

`[V]` One line on the session's own procfs mount (`namespace_linux.go`). It was rejected in #23 **bundled
with `subset=pid`**, and the cost recorded for the bundle belonged to `subset=pid` alone. Measured
separately, they are not the same trade:

| | what it removes | measured effect on the tenant |
|---|---|---|
| `hidepid=2` | other uids' `/proc/<pid>` **directories**, invisibly | `/proc/1/environ` → **ENOENT**, not EACCES |
| `subset=pid` | all **non-process** files (`cpuinfo`, `meminfo`, `stat`) | would break Node, the JVM, `make -j`, Python `multiprocessing` |

What it buys is a change of *mechanism*, which is the whole point: the daemon's environ and `/proc/1/root`
stop being **mode-protected** and start being **absent**. "Permission denied" survives only until someone
changes a mode; "no such file" is a statement about what is in the namespace. Asserted four ways
(`TestSessionIsolationContainsShellExec` and `policy-check.ts`): PID 1 absent for the tenant, the tenant
still sees **its own** process, `/proc/{cpuinfo,meminfo,stat}` still readable — so a later `subset=pid`
cannot slip in unnoticed — and root still sees everything, which is why the allowlisted `tenantEnv` (#23)
remains the control that matters on the RPC path.

`subset=pid` stays rejected, now for its own reason rather than by association.

---

## 25. Tools and skills are FILES on the control plane. A tool manifest is data; a skill is a read-only mount.

**Accepted.** The retained manifest/guest-mount invariants are exercised by `make daemon-up && make manifest`;
the current product path is `make fleet-provision && make fleet-up && make web` with the required trusted
deployment model profile.

> **Implementation update — superseded loading path, invariant retained.** The original sections 25.3-25.5
> describe the historical live-directory/`ControlPlaneEnv` rig. Decision #34 replaces that product path:
> explicit provisioning captures and publishes immutable Tool/Skill versions, Runtime resolves an exact
> config/bundle binding from the Registry, and Docker mounts its verified derived Skill projection. The
> retained invariants are that manifests are declarative data, Skill scripts execute only inside the sandbox,
> and the guest sees the same read-only bytes the Runtime describes. Source edits and browser Reload are not
> configuration publication.

This is the first thing in the skeleton that makes decision #7 (D4-b) concrete instead of stated, and it
is where the "skills are multi-file with executable scripts" half of the 5.4 revision stops being a plan.

### 25.1 A file-based tool is a MANIFEST, never a module

`skeleton/demo/kits/<kit>/tools/<name>.json` declares `name`/`label`/`description`, a flat JSON Schema, and exactly
one **binding** — `exec`, `read`, or `write` — naming one `ExecutionEnv` call. `manifest-tools.ts` turns
each into an `AgentTool` whose `execute` is that RPC. **No code is loaded: no `import()`, `require`,
`jiti`, `vm` or `new Function`, and the keys `module`/`import`/`require`/`entry`/`js`/`ts`/`code`/`handler`
are rejected by name so the answer to "why can't I point this at a .ts file" is a message rather than a
silence.**

The rule is not caution. The runtime process holds the model credentials, the transcript and the daemon's
root RPC token; the sandbox is what tenant-reachable code is contained by. A tool body executing in the
runtime would be on the wrong side of #7, of architecture P0 #2, and of invariant I4 simultaneously. The
expressive limit — a manifest can say "run this argv in the sandbox", never "run this function" — is the
decision, not a temporary shortcut.

### 25.2 `[R]` "Build an argv vector, never a shell string" is not available on this wire

The obvious safety rule cannot be followed: `agentenv.proto` carries `ExecRequest.command` as a single
string and the daemon runs `exec.CommandContext(ctx, "/bin/sh", "-c", req.GetCommand())`
(`daemon/server.go:469`). There is no argv field.

So each interpolated element is **POSIX single-quoted after substitution**. That transformation is total:
inside single quotes POSIX defines no escape sequences at all, so the only sequence that can end the word
is the one being escaped (`'` → `'\''`), and NUL is refused at the boundary because an `execve` argument
cannot contain one. `manifest-check.ts` sends 20 metacharacter strings through the **guest's real
`/bin/sh -c`** and requires them back byte-identical, then checks the classic injection by its effect —
nothing is created in the guest.

**What quoting is not:** it is not a containment control. When `bash` is in the tool set the model already
has a shell. It matters for correctness (a filename with a space works) and for the configuration where an
agent is given *narrow* tools and no `bash` — there, injection would be a real escalation. Adding `argv`
to the proto would be cleaner and is not needed for either property; recorded, not scheduled.

### 25.3 Skills are loaded by the runtime from the control plane AND mounted read-only in the guest

Both, and neither alone is sufficient:

- **Loaded outside.** `loadSkills(env, dirs)` reaches the filesystem only through its `env` — that
  parameter is the seam 5.4(2) relies on. `ControlPlaneEnv` is a read-only host-backed `ExecutionEnv`
  whose non-read members return `not_supported` and whose **`exec` refuses unconditionally**, so "the
  control plane cannot execute anything" is a property of the object rather than a comment. Passing the
  sandbox env instead compiles and works, which is why 5.4(2) already required a lint.
- **Mounted inside.** `-skills-dir` binds the layer at `/skills`, then makes it read-only
  (`namespace_linux.go`). A skill's `scripts/` are reached by `Shell.exec`, which never touches the RPC
  path (#2) — for the guest kernel to run one, the bytes must be in this namespace. Asserted seven ways in
  `TestSessionIsolationContainsShellExec`: the tenant can read it, `sh script` works, a direct **execve**
  works, **root** can neither write a file nor create one, and a mount NESTED inside the layer is both
  readable and unwritable.

  `[R]` **The read-only pass is `mount_setattr(2)` with `AT_RECURSIVE`, not
  `mount(MS_BIND|MS_REMOUNT|MS_RDONLY|MS_REC)`.** The latter does not recurse — the kernel dispatches
  `MS_REMOUNT` first and reconfigures exactly one mount, silently. That left every nested mount writable
  under a tree reported as read-only, and it was live on `baseDirsRO`: `/etc/resolv.conf` and friends are
  docker binds, and a write reached the docker host. This raises the daemon's kernel floor from 5.6
  (`openat2`) to **5.12**, and an ENOSYS here is fatal rather than a fallback, for the same reason Gate B
  refuses to boot: a control that quietly does less than its name says is worse than none.

`[V]` End-to-end, through the web UI: the model ran `read /skills/csv-summary/SKILL.md` successfully, then
a manifest tool whose binding is `python3 /skills/csv-summary/scripts/summarize.py`, then
`printf ... >> /skills/csv-summary/SKILL.md` and got **`Read-only file system`**.

### 25.4 The path translation, which removes a whole bug class structurally

`skill.filePath` goes verbatim into the system prompt as the skill's `<location>`, and the model then reads
that path **through the sandbox**. A skill loaded from `/Users/.../demo/skills/x/SKILL.md` would send the
model to a path that is not in its namespace, and every layer would report success.

So `ControlPlaneEnv` **speaks guest paths on its interface** and keeps the host directory private:
`canonicalPath("/skills")` returns `/skills`, `listDir` emits `/skills/...`. pi derives `filePath` from
those, so the loaded skills already carry the path the guest resolves. Nothing is rewritten afterwards, so
there is no second place to keep in sync.

The harness does **not** inject skills into the system prompt on its own — `formatSkillsForSystemPrompt`
is exported and never called by `agent-harness.js`. `web.ts` calls it from the **callback** form of
`systemPrompt`, which is re-invoked per turn; a static string would freeze the skill list at boot while
`setResources()` silently updated only `harness.skill()`.

### 25.5 What the UI is, and what it is not

`web.ts` + `ui.html`: `node:http` and Server-Sent Events, **zero new dependencies** — a web framework here
would enter the import graph the #7 lint has to keep clean. It streams `message_update` text deltas and
the `tool_execution_*` trio via one `subscribe()`; `on("tool_call")` stays reserved for the policy, since
`subscribe()` never receives it. Prompts are admitted by a server-side flag, **not** `harness.phase`,
which returns to `"idle"` at `agent_end` before `prompt()` resolves — a POST in that window would start a
second turn whose run promise the first run's disposer then clears.

The replay buffer is a UI convenience bounded in **bytes**, and it is explicitly not the transcript: the
transcript is the harness's `Session`, it lives outside the guest, and decision #6 is about that.

Two controls on the UI that are there because loopback is not one. `POST` is refused when an `Origin`
header is present and is not this server's — a page the operator already has open can otherwise drive the
agent with no token. And the page carries a CSP, because the workspace panel renders **filenames the
sandbox chose**: quote-escaping is the fix, the CSP is the second mechanism, and the regression test
executes the escaper extracted from the shipped `ui.html`.

`[R]` **`setTools(tools)` must be `setTools(tools, tools.map(t => t.name))`.** Omitting the second
argument keeps the previous active list and validates it against the new tool map, and the model is sent
the ACTIVE list — so a reload registered new tools and never offered them, and removing one wedged every
later reload. The feature looked correct from `/state`, from the right rail, and from every test that only
checked loading.

---

## 26. One daemon is one Session — ACCEPTED; original demo shape is historical

> **Implementation update:** the invariant “one sandbox-bearing, HOT Session slot = one daemon” remains accepted. The old
> specific rig cardinality, UI-pane, route/token, reachability, and cost numbers anywhere in this decision
> describe the rig at the time it was written and are superseded by #29. Only the invariant “one
> sandbox-bearing, HOT Session slot = one daemon” carries forward. The old details remain as history rather than being rewritten
> into evidence that did not exist yet.

### 26.1 One daemon is one session, permanently — and that is the whole design

`[V]` `-session-dir` is read in exactly two places, a fatal check (`daemon/main.go:93`) and one
`buildSessionRoot` call (`main.go:129`), and **never reaches the gRPC server** — which is built later, at
`main.go:174`. The daemon then `pivot_root`s its **own process** into the session root
(`namespace_linux.go:395`) and detaches the old one (`:405`), and `assertSoleMountNamespace` (`:175-201`)
refuses to build the root at all if the process straddles more than one mount namespace. `[V]` A repo-wide
grep for `setns`/`sessionID` over non-test Go returns **zero hits**, and `agentenv.proto` carries no session
field. Per-request namespace switching is not merely absent; `namespace_linux.go:51-67` records why it cannot
exist — `unshare(CLONE_NEWNS)` in Go moves one OS thread, and 4 of 6 forked shells were blind to the new
namespace's mounts.

So **which sandbox a request reaches is decided entirely by which daemon it is sent to.** The transport *is*
the identity. Three consequences, all forced:

1. One sandbox-bearing, HOT Session slot means one daemon process. In this historical rig, each demo Agent
   owned exactly one demo Session,
   so N demo Agents happens to mean N daemon containers: `[V]` **5.8 MiB RSS each**, from one shared
   80.8 MB image. `[R]` That equality is rig-only; under #28, 100 registered Agents may produce up to 5,000
   HOT Session daemons at peak.
2. The RPC surface needs no session id, and adding one would be pure cost — #24 already records that every
   method added to this API is tenant-reachable from the moment it exists.
3. **The whole multi-Agent rig feature is orchestration plus a slot registry. Zero Go changes.** Production
   additionally needs the control plane, placement, admission, fencing, and multi-process Runtime pool.

`[R]` The tempting alternative — N slots against ONE daemon, the shape `mux.ts` already builds — is a memory
benchmark, not an isolation demo. `mux.ts` shares one transport and one token across N slots on a faux
provider; it measures per-session allocation correctly and would render N workspace panels that are all the
same guest namespace, each header reporting `isolated true`.

### 26.2 `[R]` The per-agent-subdirectory design compiles, is accepted by the policy, and is wrong

"One sandbox, one subdirectory per agent, `roots: ['/workspace/agent-a']`" saves N containers and passes
`installPathPolicy` without complaint. It fails on non-negotiable #2, and the refutation was **executed**:
`path-policy.ts:109-115`'s `PATH_WORDS` contains no `command`, so `read {path: "../agent-b/x"}` is blocked
while `bash {command: "cat ../agent-b/x"}` is allowed. `roots` is therefore pinned to `/workspace` in
`buildSlot`, and the separation between agents is N namespaces or nothing.

The same trap has a UI-shaped twin, and this one is now measured too. `[V]` Agent `three`, given no manifest
tools and asked to read `/host-only/secret.txt`, hit **both** layers in one turn: `read` answered *"Refused:
… outside the session workspace"* (a path rule) and `bash cat` answered *"No such file or directory"* (the
namespace). The model then reported the distinction unprompted. Those two failures look alike in a
transcript and are not alike, and only the second is a boundary.

### 26.3 Historical demo: one port per Session pane, because the same-origin policy is a #2-shaped control

In that historical demo, each Session console was served on **its own port**, so each pane was its own browser origin; `WEB_PORT` served
only a shell of iframes, presented as **tabs**. The alternative — N panes in one document over one tagged SSE
stream — was rejected, and not on line count.

Two consequences of the tab shell worth writing down, because both were reached by removing something:

- **Every pane is created at load and none is ever destroyed.** Switching toggles a class. `[V]` Measured:
  3 panes in the DOM, 1 visible, all 3 iframes still loaded — so a hidden Session pane keeps its document, its
  `EventSource`, its `toolEls` map and its scroll position, and streams into a pane that is already rendered
  when you return. Re-creating the iframe on switch would reconnect, replay from the server's 2 MiB buffer,
  and silently drop anything older than the cap. As a side effect the pane is now full-width, which puts the
  right rail back on screen — under the earlier grid each pane was ~530px, tripping `ui.html`'s 900px
  breakpoint and pushing Tools/Skills/Workspace below the fold.
- **One pane is visible, so the tab strip is the only place a hidden agent can say it is working — and the
  shell cannot ask the pane.** Cross-origin, no `Access-Control-Allow-Origin`, which is the isolation working
  as designed. So `/agents` carries `busy` and the shell polls its OWN server. This is a deliberate exception
  to "the shell never polls": `busy` is an in-memory boolean with no RPC behind it. `live` stays out — that
  is one `health()` per agent per poll, and it is exactly how the stale-header bug of #25 would return
  multiplied by N.
- `[R]` **Keyboard shortcuts for tab switching were built and then deleted.** While the user is typing, focus
  is INSIDE a pane, and a cross-origin iframe does not forward `keydown` to its embedder — the shell hears
  nothing. Chrome also reserves `Cmd+1..9` for its own tabs and ignores `preventDefault`. A `⌘1` hint painted
  on the strip would have been a control whose advertised behaviour is false almost all of the time, which is
  the failure mode this file keeps returning to.

`falsified.md` records an **executed** stored-XSS against this exact page: a sandbox-chosen filename that
closes a `data-path` attribute and fires `onanimationstart` on render, with no click, on the `refreshFs()`
that follows every tool call. At N=1 that is one sandbox owning one page. Merged into one document it is one
sandbox owning N−1 peers' transcripts **and** their prompt boxes — and, because each pane is same-origin with
its own daemon, driving N−1 sandboxes it was never given. "Those bytes are not in this origin" is the form #2
accepts; an escaper is not. `[V]` Verified in a real browser: `frames[i].document` throws `DOMException` for
all three panes.

The origin split then pays a dividend the design did not set out to buy. `[V]` A cross-agent POST — origin
`:8789` to pane `:8790`'s `/prompt` — is refused **403** by the CSRF check that already existed for an
unrelated reason.

Depth behind the boundary, in order:

- `[R]` **The CSP nonce.** The old policy granted `script-src 'unsafe-inline'` while its own comment claimed
  an injected attribute "cannot run (no `'unsafe-inline'` for scripts)". `'unsafe-inline'` is precisely the
  keyword that permits inline handler attributes, so the described second line of defence did not exist. Now
  a per-response nonce authorizes the page's single inline script and handler attributes are blocked.
  `'unsafe-inline'` remains for **styles** only — a deliberate, stated asymmetry.
- **The workspace panel is built as DOM, not as a string.** `dataset.path = v` cannot end a quote no matter
  what `v` is, and `textContent` cannot open a tag. Escaping harder was the N=1 fix; with N panes the sink
  had to shrink. `[V]` Re-measured with the original payload planted as a real filename: `hasHandler: false`,
  `styleAttr: null`, `document.title` unchanged, the hostile string sitting inert in `dataset.path`.
- The rule for the next edit: `block(cls, who)` interpolates `${who}` into `innerHTML` unescaped and is safe
  only because its three call sites pass literals. **The agent label goes through `textContent`.**

### 26.4 Containment is measured, never asserted — and the negative control is the point

`[V]` `Health` returns exactly these fields:

`{root, openat2ResolveSupported, kernel, isolated, networkIsolated, tenantExecHardened}`

They do not prove slots do not alias, so N correctly configured daemons from one image answer
**byte-identically**. No RPC in this protocol can tell you whether N slots are N sandboxes or one sandbox N
times. `make fleet-isolation` therefore measures: every slot plants a random nonce in its own `/workspace`,
then every slot is asked what it can see — as the tenant (`exec`), as **root inside the daemon** (`rpc`, the
strong row), and through `/proc/<pid>/root` (the magic link that crosses a mount namespace directly).

Two controls make the result mean something:

- **The diagonal is the positive control.** A probe that silently returns nothing would pass "saw no foreign
  nonce" vacuously, so a slot blind to its **own** nonce fails the run as loudly as a leak does.
- **`make fleet-isolation-alias` is the negative control, and a clean run there is a FAILURE.** Every slot is
  pointed at one daemon; they then share a workspace, the last write wins, and the rest must be caught.
  `[V]` It reports 12 findings — `BLIND` and `LEAK` in the exact pattern the aliasing predicts.

`[V]` Green: 3 sessions × 3 probes × 9 cells = 27 cells, no slot saw another's bytes; `/host-only/secret.txt`
and `/sessions/two/other.txt` absent from all three.

### 26.5 `[V]` What the fleet does NOT isolate, stated where it cannot be missed

> **Historical pre-#29 measurement:** the peer-IP reachability paragraph below is retained as the falsified
> baseline. #29's fresh Session network namespace now makes all ordered peer probes return `ENETUNREACH`.

**The N containers are mutually reachable over the network, in both directions.** Measured every run and
printed by `fleet-isolation` as a *report*, not an assertion: `one -> two (…:9090): REACHABLE`, and so on for
all six ordered pairs. `falsified.md:32-37` already records that a per-agent docker network does **not** fix
this — OrbStack injects `-A DOCKER-USER -j ACCEPT` and a cross-network leak was reproduced by real IP. This
is O10 generalised from "the daemon's own endpoint" to "every other agent's endpoint".

Per-Session activation tokens are **depth, not a boundary** (#2). `[V]` #30 now mints a different random
token for every Session generation and hands it to the daemon through a transient file that is read and
unlinked. The owner-only SQLite handoff between rig processes has no production secrecy claim. `[R]` Mount
the **directory**, never the file — a single-file bind mount
is busy from the container's side, so `os.Remove` fails EBUSY, and that failure is a warning rather than a
fatal (`auth_linux.go:124-126`), which would quietly make #24's "read once, then unlinked" false. What the
per-Session-generation token buys is that a **misrouted slot fails loudly** instead of silently succeeding against the
wrong guest; `web.ts` additionally refuses to boot if any two slots share a transport or a token, because
nothing downstream could notice.

`[V]` Free hardening taken while in the Makefile: `-p 9090:9090` binds `0.0.0.0`, so the daemon's **root file
API** was on the LAN. Now `-p 127.0.0.1:9090:9090`, matching the reasoning `web.ts` already applied to itself.

### 26.6 Attribution, taken now because it is free now

Every slot spec requires an `actorId`. `[V]` #30 deliberately moved it out of stable Session metadata: Web
records actor, trace, purpose and ingress on each TURN/ADMIN mutation before returning success, and every
published Transcript/outbox row carries that action attribution. Production still needs authenticated
per-message actor assertions from each interaction application; the rig actor remains static fixture data.

**Decision #41 revision (2026-08-10).** The verified #30 observation above is limited to execution-attempt
authority recorded on the mutation. A Transcript row does not inherit the mutation actor, and the old
“published row carries that action attribution” wording is superseded. Fresh v12 binds every physical entry
attempt to both an ownerless retained Transcript Action and its exact current publishing mutation. The Action
owns author/origin evidence; the mutation owns execution authority. Runtime output is Agent-authored with
separate retained Runtime producer evidence. Outbox/effect provenance requires its own exact authority
contract rather than inheritance from this historical sentence.

### 26.7 Historical demo cost, and the gap that #5 should worry about

`[V]` Measured: daemon container **5.8 MiB** RSS idle each, one shared 80.8 MB image; runtime base ~125 MB;
gate 3's recorded marginal is **244–294 KB/session**. Three historical one-Session slots ≈ 18 MiB of containers plus well under
1 MB of runtime — non-negotiable #5 holds by a wide margin at rig scale.

**Implementation update.** Decision #34 closes the Fleet's per-slot source parsing ambiguity: one resolved
Agent bundle is loaded once and manifest records bind fresh Tool objects to each Session Env. The following
paragraph remains historical evidence for why this was required; `mux.ts` still does not measure full resolved
config/Skill/manifest load, so production Runtime-shard capacity remains `[U]`.

`[R]` **The old gate 3 did not measure the layer this UI added.** `mux.ts:74-91` builds each slot with no
`resources`, no `loadManifestTools` and no `ControlPlaneEnv`, so N × manifest-parse → N distinct
`parameters` objects → N schema compiles is invisible to the gate that exists to catch exactly that. Two
per-slot allocations are also uncapped-by-design until now: the replay buffer never evicts its **last**
frame while the gRPC ceiling is 128 MiB, so one `cat bigfile` could park ~128 MiB per slot — fixed by
truncating tool output at 64 KiB before it enters the buffer. The parse-once/bind-N split
(`parse once + bind per Session`) is now present in the Fleet path; a production-shaped mux mode and long-
Transcript/Skill/config capacity gate remain before anyone raises N materially.

---

## 27. The product population target is 100 Agents × 50 Sessions — SUPERSEDED by #28

**Context.** Earlier documents used about 2,000 registered Agents as the product-population target while
correctly sizing compute from active Sessions. Boss replaced that population target with an explicit
Agent-and-Session count.

**Decision.** Size the product registry and durable state for about 100 registered Agents, with about 50
resumable Sessions per Agent: roughly 5,000 Sessions in total. This is not a target of 5,000 concurrently
active sandboxes.

**Why.** Agent and Session population determines control-plane and durable-storage cardinality; sandbox
capacity is determined separately by the concurrently active subset. Keeping those quantities explicit
prevents a durable Session from being mistaken for always-on compute.

**Consequence.** The peak-active-Session target remained open. Earlier 2,000-instance cost and density
calculations remained historical evidence under their stated assumption rather than measurements of this
population target.

**Superseded.** Boss clarified that 5,000 is the concurrent-sandbox target, not the total Session count,
and raised the durable Session population to 1,000 per Agent. See #28.

---

## 28. Capacity target: 100 Agents × 1,000 Sessions; 50 HOT sandboxes each, 5,000 fleet-wide — ACCEPTED

**Context.** Decision #27 interpreted 5,000 as the total Session count. Boss clarified that 5,000 means
simultaneously active sandboxes, while each registered Agent must be sized for 1,000 durable Sessions.

**Decision.** Size the product registry and durable state for about 100 registered Agents, with 1,000
resumable Sessions per Agent: roughly 100,000 Sessions in total. Allow up to 50 concurrently sandbox-bearing
Sessions per Agent: a fleet-wide peak of 5,000 HOT sandboxes, distributed across Runtime processes and
sandbox hosts. A Session becomes sandbox-bearing only when tenant-code or tool execution needs compute;
model-only or control-plane work does not consume this sandbox quota.

**Why.** Agent and Session population determines control-plane and durable-storage cardinality, while the
sandbox-bearing peak determines Firecracker instances, sandbox-bound Runtime slots, fleet route records,
jailer chroots, host capacity, and recovery pressure. Model-only Runtime concurrency is a third capacity
axis. Keeping all three quantities explicit prevents one from being used as a substitute for another.

**Consequence.** Production density, memory, transport, fd/inode, churn, and recovery gates use 5,000
concurrent sandboxes. Earlier 2,000-instance cost and density calculations remain historical evidence under
their stated assumption; they must not be silently relabelled as measurements of the new capacity target.
The sandbox-engine experiments must be rerun or extrapolated explicitly at 5,000 before production sizing,
and the old cost model must be re-priced. Lifecycle transition rates, Workspace distributions, and the
100,000-manifest CAS/GC scale remain `[U]`; they cannot be inferred from the concurrency peak.

**`[U]` Control-plane and Transcript capacity gate.** Build a 100,000-Session dataset with measured
Transcript length/byte distributions, Agent membership, actor attribution, audit events, and resume
metadata. Under production-shaped concurrent turn appends, Session lookup/resume, Agent-scoped search,
authorization checks, and sandbox admission, measure Postgres rows/indexes/WAL, lock contention, query
latency, and resource headroom. The workload rates and PASS thresholds remain `[U]`; the CAS manifest gate
does not validate this independent source of truth.

**`[U]` Runtime capacity gate.** Gate 3 measured 50/100/200 short Sessions in one process; it proves the
multiplexing mechanism and marginal-cost order of magnitude, not a production shard size. With full
manifests/skills, long and short Transcripts, concurrent streaming/tool calls, bounded buffers, and real
channels, derive `max_sessions_per_runtime_process`; then validate 5,000 sandbox-bound Runtime slots across
multiple processes and sandbox hosts as the minimum sandbox-bound load. Dormant Sessions must hold no
harness, channel, route, daemon, or sandbox; Sessions doing model-only work may hold a bounded Runtime slot
without consuming a sandbox, and their fleet limit remains a separate `[U]` gate. Admission/backpressure at
the 51st sandbox activation for one Agent or the 5,001st fleet-wide sandbox activation, plus Runtime-only
admission and process/host-loss recovery, remain `[U]` rather than silently overloading one process or
letting one Agent consume another Agent's planned sandbox capacity.

---

## 29. Active Session slots get structural IP isolation and generation-bound rig routes — ACCEPTED

**Context.** The first fleet rig equated demo Agents with containers, derived one token from an Agent-like
slot id, and left tenant-created TCP sockets in the container network. `[V]` That shape reproduced T1
(tenant → host Web console → another slot) and made every peer daemon IP reachable. It also had no time
dimension: reusing a host port, UDS path, or static token could silently reconnect an old Runtime to a new
sandbox. Core principle 3 requires multiple concurrent Sessions of one Agent without writable-state sharing,
and principle 7 requires stale route reuse to fail closed.

**Decision — Session is the execution cardinality.** One fleet entry is an active **Session slot**, not an
Agent. `slotId` is rig orchestration identity; `agentId` is the long-lived security identity; the pair
`(agentId, sessionId)` may appear only once. Multiple slots of one Agent must share Agent-scoped label,
tools, skills, model, effort, and prompt, while keeping separate daemon, workspace, environment, route, and
token. The executable demo contains four slots, including `data-a` and `data-b` as concurrent Sessions of
the same `data-agent`.

**Decision — close the rig's IP paths structurally.** Stage 1 binds the trusted TCP management listener,
then re-execs stage 2 with `CLONE_NEWNS | CLONE_NEWNET` and passes the listener fd through `ExtraFiles`.
Stage 2 verifies every Go thread is in one fresh mount and network namespace, brings up loopback only, and
adds no external interface or route. Tenant commands run through a trusted single-threaded helper that sets
`PR_SET_NO_NEW_PRIVS`, drops the capability bounding/ambient/inheritable/permitted/effective sets, clears
supplementary groups, and sets non-root real/effective/saved uid/gid. Writable mounts are recursively
`nosuid,nodev`; isolated boot rejects root/invalid tenant identities.

**Decision — route is one atomic, time-scoped authority.** Normal Runtime code can construct an execution
channel only from a branded `SessionRoute` binding:

```
slotId · agentId · sessionId · configRevision · generation
· sandboxInstanceId · transport · activation token
```

> **Implementation update (#30):** the derived token, JSON route file and two point checks described by the
> original #29 implementation are superseded. The current rig uses random route/mutation credentials,
> per-Session monotonic generations, SQLite transaction authority, fenced SessionStorage and final
> publication CAS. Every Web data/mutation route remains independently gated by a boot-scoped control token;
> Origin, loopback, CSP and escaping remain depth.

**Decision — lifecycle mutations are owned and reconciled.** `up`/`down` for one spec path are serialized by
a mutation lock. Containers carry exact fleet-owner, slot, config, generation, and instance labels. A removed
or renamed slot is discovered by the stable fleet-owner label and retired; a partially failed replacement
removes the incoherent fleet instead of leaving unaddressed sandboxes. A same-name container without the
matching owner/slot labels is never removed. Unix listeners no longer unlink a path before bind: an existing
path fails closed, and cleanup removes only the inode the daemon itself bound.

**`[V]` Evidence (2026-08-03).**

- `make isolation`: mount-only/no-network negative controls reach the live parent listener; the fresh Session
  network namespace cannot. Same-Session loopback and the inherited management listener are positive controls.
  Mount containment, recursive read-only/nosuid mounts, non-root execution, zero capabilities, and
  `no_new_privs` all pass in a real Docker Linux kernel.
- `make fleet-gate`: four Session slots × three file/exec/proc probes × four targets = **48 clean cells**;
  the deliberate one-daemon alias produces **18** expected BLIND/LEAK findings. All **12** ordered peer-IP
  probes return exact kernel `ENETUNREACH`. Peer and stale-generation tokens are refused.
- Same-port replacement rotates generation, instance, and token. Already-established old gRPC channels are
  explicitly `UNAUTHENTICATED`; new channels succeed; the route-current predicate used by Web admission
  rejects the stale generation. The executable control does not start an actual HTTP/SSE/slow-body Web flow.
- `make fleet-lifecycle`: duplicate `(Agent, Session)` is rejected, a removed slot's old container is
  reconciled, and an unrelated same-name container survives the negative control.
- `make gateb`, `make auth-required`, and `make tenant-required` pass; UDS bind/cleanup ownership has a Linux
  test; TypeScript typecheck and the Web control-token negative suite pass.

**Boundary of this decision.** This closes the current rig's known **IP** forms of T1/T2. It does not prove
production AF_VSOCK containment: the standalone guest-local probe reaches a `CID_ANY` listener, while the
fresh-`CLONE_NEWNET` plus final Firecracker topology has not yet been adjudicated and O10 remains open. An
activation token is authentication depth, not a namespace boundary.
`[V]` #30 replaces the temp JSON route state with a local transaction authority and fences already-running
Turns at provider/tool/persistence boundaries. It remains a single-host SQLite rig, not a distributed
control plane. Decision #32's single-node functional preview now has real generation-owned Workspace
bundles and candidates; Firecracker/jailer, production object storage/CAS, brokered egress, resource quotas,
credential projection, Postgres and cross-host recovery remain unimplemented.

---

## 30. A local SQLite authority owns rig routes and full-Turn publication — ACCEPTED

**Context.** Decision #29 made stale channels and point-in-time Web admission fail closed, but its JSON
route file, publicly derived token and `InMemorySessionStorage` could not answer the harder question: what
happens when a route is replaced while a model or tool is already running? A second point check is still a
TOCTOU check, and pi's failure path can append another assistant message after the first persistence error.

**Decision — one local transaction authority.** The rig now stores route generations, TURN/ADMIN mutations,
pending/committed Transcript rows, a Workspace manifest pointer and synthetic effect outbox in an owner-only
SQLite WAL database outside the repository. Generation is monotonic **per Session**; `route_id`,
activation token, route secret and mutation secret are independent random opaque values. Equal generation
numbers on different Sessions are normal and convey no shared authority. Raw rig credentials cross the
`fleet-up`/Web process boundary only through this mode-0600 database; that is a local orchestration handoff,
not the production credential design.

`[R]` The original implementation used emergency supersession: it revoked the old batch before starting
replacement containers. Decision #35 replaces that path. A scope must now complete old-first drain and reach
`IDLE` before route preparation may allocate a batch or generation. PREPARED routes remain non-visible and a
complete new batch still becomes ACTIVE in one transaction.

Decision #34 tightens the preparation precondition: every requested route carries the exact completed Agent
config version and digest. The authority compares that expectation with the current published configuration in
the same writer transaction that may allocate only from an `IDLE` scope. Product/config validation precedes
the scope-state check, so `ROUTE_CONFIG_STALE` may take precedence over `SESSION_BUSY`; either result is
rollback-clean and never supersedes the old batch or silently adopts newer authority.

**Decision — a Turn owns provisional state, not public state.** After body and application authorization,
Web calls `beginMutation(TURN)` and durably records purpose, actor, trace and ingress before returning `202`.
A database uniqueness constraint, not `slot.busy`, excludes another TURN or ADMIN operation on that Session.
`FencedSessionStorage` binds the opaque lease through `AsyncLocalStorage`; provider and tool hooks revalidate
it; detached async work loses authority when the callback settles. Transcript entries remain visible only to
their own lease until `finishMutation` publishes Transcript head, Workspace pointer metadata and effect
outbox intents together. Tree navigation requires an ADMIN lease. `[V]` Stage 03 replaces the original
synthetic Workspace-pointer evidence with one real generation-owned local restore bundle and exact `READY`
candidate publication; the effect broker remains synthetic and production object storage remains unbuilt.

**Decision — stale Harnesses are disposable.** An expired or explicitly durably aborted Turn may finish
computing, but every append and final publication rechecks the current route generation in the authority
transaction. Its staged rows become auditable `ABORTED` rows. Under #35, replacement itself cannot make a
RUNNING Turn stale: it is refused until finish or explicit durable abort wins. Cleanup cannot overwrite
`STALE`/`EXPIRED` with ordinary `ABORTED`.
The Web Slot then moves monotonically to `POISONED`, aborts the Harness, closes its old execution channel,
never emits healthy `idle`, and cannot be rebound. SSE reconnects receive an explicit authority snapshot, so
bounded replay history cannot accidentally resurrect the UI.

**`[V]` Evidence (2026-08-04, Stage 02).** The then-current `make turn-authority` suite passed 35 tests,
including a real two-process
`beginMutation` race, an explicit unsafe separated-check/write negative control that must commit stale
state while the real transaction rejects the same ordering, TURN/ADMIN exclusion, same-Agent/different-Session positive control, database-time
expiry/renewal, leaf and Workspace-pointer CAS, pending visibility, forged lease-kind rejection,
detached-context revocation, durable operator abort plus peer replacement during Harness unwind, stale
failure-report rejection in a real blocked `AgentHarness`, atomic batch-activation rollback, and both
deterministic finish/replacement orderings. This count now also includes the product Session/config handoff,
crash-idempotent provisioning and source/cache-tamper gates adopted by #34. At that close-out,
`make web-authority` passed another 10 checked-in tests over real
HTTP/SSE, a real isolated daemon RPC and real Runtime child processes: slow-body admission, mid-model and
in-flight-tool supersession, terminal/truncated SSE replay, poisoned-Harness refusal with a fresh-Harness
positive control, transient SQLite renewal failure, duplicate HTTP operator aborts held across peer route
replacement during provider unwind, durable SIGTERM shutdown and SIGKILL lease-expiry recovery. After the
migration, same-port Fleet rotation, 48-cell isolation, the 18-finding alias negative control and lifecycle
ownership gates pass. The HTTP abort gate observes durable `ABORTED / OPERATOR_ABORT`, zero publication,
one terminal SSE event and permanent old-Slot poison after replacement; its unsafe local ExecutionEnv does
not add an RPC-containment claim.

**Boundary.** This accepts the local walking-skeleton mechanism, not production O12. Production
Workspace/object-store ordering, effect-broker/idempotency, full Runtime
restart, fleet/controller drain, ABA crash matrix, Postgres/cross-host, Firecracker route allocation and the
100,000-Session/5,000-HOT scale gates remain `[U]`. Stage 03 adds three authority tests plus 49 local and 7
Docker Workspace-durability tests; all owner-run gates and the exact final Fable 5/high review pass with no
unresolved P0/P1/P2, as recorded in the Stage 03 review record. O12 stays open.

---

## 31. The first usable milestone is a single-node Web internal Alpha — ACCEPTED

**Context.** The walking skeleton has strong local evidence for the Runtime/ExecutionEnv seam, Session
containment, and specific route/Turn races, but it has no product control plane, durable Workspace,
on-demand lifecycle, Firecracker fleet, resource quotas, or deployable user journey. Calling the current
Docker/SQLite rig an Alpha would collapse implementation evidence into a product claim.

**Decision.** The first usable milestone is the contract in
[milestones/internal-alpha.md](milestones/internal-alpha.md): one organization, Web-only interaction,
invited actors, a single-node control plane, durable Agent/Session/Transcript/Workspace state, lazy
sandbox lifecycle, bounded resources, and a complete restart/resume journey. SQLite is accepted for this
single-node milestone with fresh v7/v12 publication, backup, and tested restore; no v6/v11 migration or
compatibility path exists. Postgres remains the production target.

The Docker checkpoint is named **functional preview** and permits only trusted developers with synthetic or
disposable data through loopback, VPN, or an equivalently private ingress. The **Internal Alpha** checkpoint
requires Firecracker+jailer on a dedicated Linux/KVM node and closure of O10 through the real transport.
Docker evidence must never be relabelled as that boundary. A configuration or guest self-report is not engine
evidence; the host controller must verify the owned jailer/Firecracker mechanism and a real microVM probe.

The Alpha exposes no tenant general-purpose network, tenant-visible provider/platform credential,
privileged external side effect, Agent-to-Agent call, or non-Web connector. Those capabilities fail closed
until their independent broker, credential, attribution, and idempotency gates exist.

**Why.** A stage is usable only when a user promise survives restart and denial: authenticate, create or
resume a Session, run a real model/tool Turn, preserve Transcript and Workspace after disposable compute is
destroyed, and ensure an unauthorized request reaches none of those components. Firecracker, multi-host
Postgres, Slack, and production scale are separate axes; mixing them into one unnamed phase prevents any
honest Definition of Done.

**Consequence.** Every Alpha delivery slice receives a read-only Claude Code review with
`claude-fable-5`, effort `high`, after local verification. Review findings and resolutions are durable
evidence under `docs/reviews/internal-alpha/`.

---

## 32. Alpha Workspaces use one immutable generation-owned restore bundle per manifest generation — ACCEPTED

**Context.** [specs/lifecycle.md](specs/lifecycle.md) requires a one-object restore while
[specs/durable-store.md](specs/durable-store.md) globally mixes small blobs into restic-style packs. One
Session's blobs can then span several packs, and row-level mark/sweep cannot physically reclaim a mixed
immutable pack without a separate compaction protocol. Both gaps currently block an implementation.

**Decision.** The single-node Alpha stores one immutable Workspace restore bundle under a generation-unique
object key for each Session manifest generation:

```text
org/<org_id>/agent/<agent_id>/session/<session_id>/manifest-generation/<manifest_generation>/<sha256>
```

`manifest_generation` is a monotonically allocated per-Session candidate identity. In fresh v12,
`next_manifest_generation` lives in the allocator-only
`platform_workspace_generation_allocators` row, not the Session execution row. Candidate creation and
increment of that allocator are one authority transaction; a committed value is never reused, including
after a failed capture, and is never reconstructed with `MAX(manifest_generation)`. Allocator-only changes
do not bump the Session row version or select current Workspace state. This is distinct from the O12 route generation: one route generation may produce
several manifest generations, and the candidate separately records the route generation and expected prior
manifest under which it was captured. The candidate table has primary key
`(org_id, agent_id, session_id, manifest_generation)` and `UNIQUE(object_key)`, so one object key can never
belong to two rows, including two retries of the same capture.

The SHA-256 digest is integrity metadata, not a globally shared object identity. Two manifest generations
with identical bytes still own distinct objects. Bundle bytes and required file metadata become durable
before the candidate is `READY`; the fenced Turn/Admin transaction alone may advance the Session manifest
pointer. A stale candidate becomes `ORPHANED`. Alpha GC removes only the complete object owned by an
unreferenced candidate after a grace period.

Global small-file deduplication, FastCDC, mixed pack files, parallel multi-pack restore, and physical pack
compaction are deferred beyond Alpha. The exact archive compression is an implementation detail that must
remain deterministic and covered by round-trip/corruption tests.

Capture creates a bounded `BUILDING` candidate and its final generation-owned object key before the first
PUT. A retry under the still-current `BUILDING` claim may idempotently replace or verify only that row's key.
After the row becomes `ORPHANED`, a new capture allocates the next manifest generation and therefore a new
key; it never reopens or aliases the old row. The candidate row serializes `BUILDING`, `READY`, `ORPHANED`,
`DELETING`, and `DELETED` transitions. GC may claim only a non-current `ORPHANED` candidate after its grace
period and must recheck both that row and every reference to its object key before deletion. An object-store
existence probe is never durability evidence: `READY` requires a completed PUT plus digest and length
verification.

**Why.** The product invariant is durable per-Session recovery, not maximum cross-Session deduplication. A
whole restore bundle with generation ownership is the smallest mechanism that gives one-object hydrate,
structural tenant/generation isolation, safe whole-object reclamation, and a buildable crash-ordering gate
without pretending the unresolved pack-GC protocol exists.

**Consequence.** This is an Alpha mechanism, not a claim that production at 100,000 Sessions uses the same
packing policy. Production CAS shape and scale remain open and must be measured before that decision.

**`[V]` Functional-preview implementation (2026-08-04).** The checked-in Stage 03 slice implements the
deterministic restore bundle, generation-owned local immutable byte store, bounded candidate claims, exact
`READY` publication, capture/hydrate, expiry, whole-object GC, Docker quiescence/retirement, and a
maintenance-fenced single-node backup/offline-restore path. The implementation record is
[reviews/internal-alpha/stage-03-durable-state.md](reviews/internal-alpha/stage-03-durable-state.md). All
owner-run gates and the exact final Fable 5/high review pass. Neither release checkpoint,
Firecracker, Postgres, a production object store, nor production scale is implied.

---

## 33. Alpha bounds Web identity snapshots to 15 minutes and keeps the model profile deployment-owned — ACCEPTED

**Context.** Re-running a trusted identity verifier is not sufficient freshness evidence if the verifier can
re-emit an old provider claim. In particular, cached group and role membership could otherwise be refreshed
indefinitely after the provider snapshot was issued. Separately, allowing Agent configuration to carry a
provider, base URL, model credential, or mutable model-profile reference would move deployment authority into
tenant-controlled configuration and make a version/display revision alone an incomplete execution audit key.

**Decision.** Every trusted Web identity claim used by the Alpha carries provider-issued and provider-expiry
times. The provider lifetime must be positive and no greater than **15 minutes**; a longer claim is rejected
rather than silently clamped. Platform verification is anchored to the original provider issue time, so
re-verifying the same claim never extends its usable lifetime. Every derived authentication session and actor
assertion expires no later than the provider claim and the same 15-minute hard cap. Local actor revocation and
current interaction-policy revocation remain immediate because assertion consumption rechecks the current
control-plane rows; the 15-minute bound limits staleness in provider group or role snapshots when no earlier
provider revocation signal exists.

The Alpha uses one trusted, deployment-level model profile. Agent configuration schema v1 contains no model
provider, base URL, API key, provider credential, or model-profile reference. The Runtime loads the deployment
profile from the sealed deployment-owned source, refuses startup when it is missing or invalid, and records
only its non-secret immutable digest on every Turn together with the exact current configuration key `C`
selected by Decision #45. Decision #46 removes the predecessor profile-id alternative. Changing the profile
requires a separately fenced deployment transition; fresh v12 has no in-place profile rotation. The provider
credential stays outside the sandbox and outside tenant-visible configuration.

**Decision #47 physical revision.** Fresh v12 anchors that digest as the immutable byte-exact UNIQUE
`platform_authority_state(singleton = 1).model_profile_digest`. The initializer derives the digest and the
actual model client from the same validated canonical source; exact-complete reopen and Runtime startup
byte-compare that source-derived digest with the singleton. TURN roots have an immediate exact FK to it and
ADMIN roots keep it null. There is no separate profile selector, row, alias, or compatibility path.

**Why.** The identity bound is the smallest mechanism that makes a provider-issued authorization snapshot
expire even under repeated local verification. A deployment-owned model profile preserves the Alpha's fixed,
fail-closed surface while still giving each Turn an auditable answer to both questions: which
completeness-sealed configuration key `C` was current, and which trusted model deployment executed it.

**Consequence.** The concrete Web identity provider remains an Alpha deployment choice, but it must supply or
be adapted into these issue/expiry semantics. Supporting per-Agent model selection or mutable model profiles
is deferred; it requires a separate control-plane resource, authorization, publication, and audit contract
rather than extra fields in schema v1.

**Historical implementation evidence (2026-08-04).** `[R]` Fleet Web loaded the deployment profile from
exact trusted startup variables and refused missing, malformed or secret-bearing profile data. Its admitted
Turn rows recorded the predecessor profile-id/digest pair with the predecessor config-revision field;
Decisions #45–#47 supersede that physical target with complete `C`, digest-only profile attribution, and its
singleton parent, so
this result supplies no final-v12 writer/reopen credit.
The provider key remains a separate Runtime credential. The standalone historical `agent.ts` demo is not the
product Web composition root.

---

## 34. Alpha Runtime consumes an exact immutable Agent bundle, never provisioning source files — ACCEPTED

**Context.** The original rig let Runtime read Tool manifests, Skill files, and prompt text directly from
`demo/fleet.json` and its source directories. That made an operator filesystem edit an unaudited live
configuration change, let Runtime and the guest mount observe different bytes, and left route creation unable
to prove which Agent configuration it was executing. A simple asset ID alone is also insufficient: crash
retry can duplicate versions, a mutable "current" lookup can move between provisioning and route publication,
and multiple Sessions of one Agent can accidentally receive different projections.

**Decision.** Tool manifests and complete multi-file Skills are immutable, Agent-owned control-plane assets.
Publication validates exact declarative schemas, bounded paths/counts/bytes and Skill metadata before storage.
For one Agent and asset kind, publishing identical canonical bytes is idempotent by digest and returns the
existing immutable version without a second publication audit event. Agent configuration v1 pins ordered asset
version IDs; resolution verifies ownership, kind, digest, Tool/Skill name collisions and Skill `allowed-tools`
references, then seals the canonical configuration/reference set and derives complete
`C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)` over every resolved
asset identity and digest.

The local rig may read operator-owned source paths only during the explicit `fleet-provision` operation. It
captures every source tree into memory with finite limits and no-follow regular-file rules and completes
cross-asset semantic validation before opening a mutating product facade. It then publishes assets and
configuration idempotently and writes an owner-only, atomically replaced completed binding containing:

```text
document_version=2 + fleet_owner
slot_id + agent_key + session_key
agent_id + session_id
config_version + config_digest + resolved_bundle_digest
```

`[R]` This version-2 document is the verified Stage 02 local implementation record, not the completed-binding
target after decision #36. Decision #36 supersedes only this document shape with version 3, adding the exact
provisioned base-image identity plus the content id/full digest over the exact non-self-referential canonical
deployment payload. Version 2 remains
historical implementation evidence until that later gate passes; it is not accepted by the version-3 rotate
contract and receives no compatibility reader.

`[R]` Decision #45 supersedes that unpublished version-3 target too. Fresh v12 uses the exact BINARY
configuration key
`C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`, a completeness-sealed
Registry configuration parent, and a successor deployment-binding document/domain whose canonical member
field is `configuration_digest`, not the v3 `config_digest` spelling. The retained canonical binding bytes
are the sole binding-content authority; normalized member rows are a mandatory derived projection checked
against those bytes, never a second source. Version-2/version-3 binding bytes, ids, digests, cache files,
goldens, and their dependent request/result digest vectors are historical evidence only. Cutover is complete
reprovision under the successor domains, with no v3 reader, dual digest, alias, migration, or fallback.

The historical Stage-02 Runtime consumed that exact binding-v2 shape. Final-v12 Runtime must instead consume
the successor binding-v4/C projection after its writer, reader, and exact reopen are implemented. The
predecessor mechanism resolves pinned records through the read-only control-plane
facade, creates fresh manifest Tool objects bound to each Session's `ExecutionEnv`, and constructs Skill prompt
metadata only from immutable control-plane bytes. Sessions of one Agent share one read-only resolved Skill
projection but never share Tool closures or writable Workspace state. The host materializes the Skill files as
an owner-only derived cache with exact bytes, paths, modes and marker; Docker mounts that projection read-only,
and the guest marker is positively checked before the slot becomes usable. Missing, extra, symlinked,
wrong-mode or changed cache state fails closed. The cache is disposable and never becomes authority.

Route preparation carries complete C and compares it with the Agent's current completeness-sealed
configuration in the same writer transaction that may allocate only from an `IDLE` scope. It never
supersedes an active batch. A stale completed binding is rejected; Runtime does not silently adopt a newer
revision. `/reload` is disabled on the product Web
entry. A trusted ADMIN test seam may only reproject the already bound immutable bundle; publishing a new
configuration requires explicit reprovision/rebinding and a new route generation.

Skill `allowed-tools` is parsed and pinned as approval metadata. An explicit empty list is invalid and absence
means that the Skill preauthorizes no Tool. It cannot add a Tool that is absent from the Agent configuration,
and Alpha schema v1 has no approval/effect broker through which the field could grant a new capability.

The current Alpha bounds include 1 MiB configuration JSON, 128 manifest and 128 Skill references, 1 MiB per
Tool manifest, and per Skill: 1,024 files, 1 MiB per file, 16 MiB total, 2,048 directories, 1,024 bytes per
relative path and 32 path components. A fully resolved Agent configuration is further capped at 64 MiB,
4,096 Skill files and 8,192 Skill directories. These are admission limits, not production sizing evidence.

**Why.** The complete configuration key C—not a host path, mutable directory, display revision, or digest
alone—is the auditable execution fact. A
single completed binding and resolved-bundle digest is the smallest mechanism that closes source/runtime drift,
crash retry duplication and same-Agent Session projection ambiguity without turning the derived cache into a
second registry.

**Historical evidence.** `[R]` The dated Stage 02 `make platform-registry` run passed 54 tests and paired
with 35 authority tests; a later pre-#45 `make turn-authority` snapshot passed 41 after #35 and the then-current
Stage 04 action-order gates. Checked-in
positive and negative controls cover immutable/idempotent publication, cross-Agent asset ownership, exact
schema and size limits, lost-binding recovery without replacement versions, source deletion/change after
publication, pre-mutation symlink rejection, same-Agent projection sharing, per-Session Tool binding,
cache symlink/mode tamper, and stale-config route refusal without touching live authority. Those counts do
not exercise Decision #45's configuration seal/C, binding-v4 projection, revised parents, or exact reopen and
therefore provide zero final-target credit. The recorded 2026-08-10 current-tree authority rerun was 2/64,
with 62 setup failures before authority assertions.

`[R]` Those Stage 02 counts and binding-v2/v3 goldens predate Decision #45. They remain historical evidence
for source capture and immutable-asset semantics, but prove neither the revised Registry-v7 configuration
seal/C nor binding-v4 bytes, member projection, readers, reopen, or digest domains.

**Consequence.** Source files remain a convenient trusted authoring format, not runtime authority. The first
usable Web workflow still needs a real Agent administration surface instead of the rig bootstrap, and
production distribution/cache invalidation and scale remain open. No compatibility path for the old
source-at-runtime or binding-v1 shapes is provided.

---

## 35. Route replacement is old-first and never competes with a RUNNING mutation — ACCEPTED

**Context.** The original local rig let replacement revoke an ACTIVE batch while a model or tool was still
running, relying on generation fencing to make late publication stale. That preserved final authority but
made replacement an implicit force-abort mechanism, complicated Workspace capture, and created two competing
answers to the same Session transition. Stage 04 instead needs one deterministic order that preserves a
finish already linearized and makes any forced cancellation explicit and auditable.

**Decision.** Route preparation may allocate only while the scope is exactly `IDLE` with no current batch.
`PREPARING`, `ACTIVE`, and `DRAINING` all return `SESSION_BUSY` without allocating a batch, route, generation,
or Session marker. `beginScopeDrain` likewise returns `SESSION_BUSY` while any route in the scope owns a
`RUNNING` mutation.

The controller must choose one old-first path:

1. let the Turn finish; its already-linearized Transcript, Workspace pointer, and effect intents remain
   committed; or
2. commit an explicit attributed abort before cancellation reaches Runtime/provider/tool work.

Only after finish or abort may the controller drain remaining current routes, capture/remove exactly owned
compute as applicable, retire the old scope to `IDLE`, and prepare a new generation. A PREPARING batch is not
an implicit loser either; it must finish, or enter and complete the authority-first cleanup accepted by #36
through owner-attributed failure, explicit trusted abandonment, or database-time expiry, before another
preparation. There is no direct replacement-wins branch and no compatibility path for it.

**Why.** Generation CAS remains the final stale-publication fence, but it should not be the ordinary lifecycle
protocol. Old-first replacement gives one control-plane truth, preserves finish-first work, makes abort a
durable operator action, and keeps Workspace capture/cleanup ownership unambiguous.

**Historical evidence (2026-08-05).** `[R]` The dated 41-test local authority target included a two-process gate that
holds a RUNNING mutation while a peer attempts replacement and proves a byte-for-byte unchanged authority
snapshot; explicit abort then old-first drain permits a fresh generation. Separate gates cover PREPARING
refusal and expiry, finish-first preservation, scope-drain RUNNING refusal, and one-winner Session admission.
This is pre-#45 SQLite/single-node mechanism evidence with zero final-v12 composition credit, not Postgres,
cross-host controller, Firecracker, or scale evidence. The recorded 2026-08-10 current-tree authority rerun
was 2/64 because 62 fixtures failed before authority assertions.

**Consequence.** Replacement may wait and may require an operator-visible abort. That pause is intentional.
Crash-time recovery of a RUNNING mutation requires its own trusted, attributed recovery transaction; it must
not silently reintroduce replacement-wins semantics.

`[R]` Decision #36 later separates **accepting a durable rotate command** from **beginning route drain or
replacement work**. While a Turn is `RUNNING`, `beginFleetRotate` may atomically persist only the immutable
operation, its executor lease, a per-scope command claim, and admission closure for new Turns plus every
ordinary Admin mutation. It still may not create a drain, capture Workspace, retire a route, prepare a batch,
or make an external lifecycle call. `beginScopeDrain` and every such old-first action continue to return
`SESSION_BUSY` until every already admitted Turn/Admin mutation finishes or a separate explicit durable abort
commits. The byte-unchanged evidence above covers the historical direct replacement attempt; it is not
evidence for the later command-acceptance transaction.

`[R]` The first sandbox-bound tool of a route-less Turn is a same-owner exception, not replacement: that exact
Turn may create one retained `SESSION_LAZY` child and one complete ordinal-zero startup batch while still
owning the Session. A Fleet claim and lazy birth serialize first on
`platform_authority_state(singleton = 1)`: claim-first rejects birth without mutation; child-first rejects
claim acquisition with `SESSION_BUSY`. A Fleet command also rejects before claim birth when a structurally
referenced Session has a current or prepared route in a live non-target `SESSION_LAZY` scope. No waiting or
implicit cross-scope replacement branch is accepted. If lazy startup fails, the Turn terminal transaction
also records `RECOVERY_REQUIRED`; only a later independent trusted Admin claim may recover it. Existing Stage
04 evidence does not implement or validate this revision.

---

## 36. Durable route startup is `INTENDED → ALLOCATED → HEALTHY → ACTIVE`; `fleet up` is ensure — ACCEPTED

**Context.** The functional-preview controller historically crossed an unsafe durability gap: one
`docker run` call could allocate and start externally visible compute before the authority recorded a
`STARTED` receipt. A controller crash in that window could leave a running container that no durable record
was allowed to adopt or remove. Token-file disappearance proved only that the daemon consumed bootstrap input;
it did not prove an authenticated Health exchange, the expected hardening state, or an exact immutable
container/port binding. Re-running `fleet up` also meant replacement, so an ordinary ensure command could
silently rotate healthy authority.

**Decision — startup has four durable phases.** The controller and authority use this one-way protocol:

1. `INTENDED`: one exact non-callable route and its generation-owned bootstrap directory are recorded in the
   same PREPARING batch transaction. The intent includes the immutable route/session/config/transport
   identity plus the exact nullable `workspace_manifest_id` and nonnegative `workspace_revision` to restore.
   It also fixes the complete allowed Docker bind set: its generation-owned bootstrap/token source to
   `/rig-token` read-write, the controller-resolved Skills source to `/skills-src` read-only, and its
   generation-owned Workspace source to `/sessions/one` read-write.
   `RouteSpec` supplies only canonical controller-managed bootstrap/Workspace base roots, exact image/ports,
   and the canonical resolved-Skills source. The authority mints `route_id`, generation, and
   `sandbox_instance_id` together, then derives the generation-owned final sources, unique container name,
   canonical required platform labels and their digest, and Docker v10 transport
   `tcp://127.0.0.1:<host-port>`. The caller cannot choose those derived identities.
2. `ALLOCATED`: after Workspace restore, `docker create` allocates a stopped container. Before `docker start`,
   the authority records the immutable Docker id, generation-unique name, image digest, labels, mount sources,
   destinations, and modes for all three exact bind mounts with no additional bind mount, plus the only
   published management binding: exact `127.0.0.1:<host-port> -> 9090/tcp`. The allocation receipt explicitly
   attests `Running = false` and `Paused = false` and durably fixes `health_deadline_at_ms` no later than this
   transition, before start, as `min(batch expiry, allocation database time + bounded policy TTL)`.
3. `HEALTHY`: after `docker start`, the controller performs a bounded Health RPC authenticated with that
   exact route's activation secret, requires `root = /`, `openat2ResolveSupported = true`,
   `isolated = true`, `networkIsolated = true`, and `tenantExecHardened = true`, and re-inspects the exact
   immutable id, name, labels, image, three-mount set, and port binding. Only then may it persist a Health
   receipt, and only before the durable Health deadline.
4. `ACTIVE`: one authority transaction may activate the complete batch only when every route still owns its
   exact current `HEALTHY` receipt. The activation input is the complete canonical ordered member set; a
   missing, extra, duplicate, reordered, or stale member rolls back the whole transaction. No individual route
   becomes callable early, and there is no single-route publication API.

There is no compatibility path for the old `STARTED` receipt or the combined `docker run` ordering. The
bootstrap directory, activation-token file, and any residue are owned by the exact route generation, are
owner-only, never live in the Workspace, and are conditionally removed only for that owner. Docker v10 also
has no caller-supplied transport or sandbox-instance compatibility branch; Firecracker/vsock is a future
schema, not an alternate value accepted by this one.

**Decision — PREPARING recovery is authority-first.** A controller restart by itself does not abandon a live,
non-expired PREPARING batch. A second/operator `fleet up` returns typed `STARTUP_IN_PROGRESS` with the exact
batch identity and database-time expiry and changes no authority, Docker, restore, or filesystem state. Only
an explicit trusted attributed abandonment, a controller-reported failure, or database-time expiry may
select cleanup; none may resume a previous Health receipt. A cleanup claim may not commit while an exact
Workspace restore remains `RUNNING`. Trusted controller-crash recovery first persists a separate fully
attributed intent—its own operation id, service principal, trace, reason, exact scope/batch/route/session/
config/deployment/generation/sandbox identity, Workspace manifest/revision, restore operation id, expected
RUNNING state, accepted owner-failure/trusted-abandonment/database-expiry cause, and immutable input
digest—before finishing or aborting only that restore. This first intent
fences the old preparation/restore owner from further startup advancement but leaves the batch `PREPARED`,
route startups in their existing
`INTENDED`/`ALLOCATED`/`HEALTHY` phases, and route generations non-current `PREPARED`; it authorizes no Docker
or filesystem residue removal.

After every exact restore is durably `FINISHED` or `TRUSTED_ABORTED`, one later transaction persists the
complete prepared-startup cleanup intent and ordered child set, including those terminal receipts, the
complete three-bind set, and every known immutable container/bootstrap fact. Only that transaction moves the
batch `PREPARED → CLEANING` and route startups to `CLEANUP_REQUIRED`, while the scope remains `PREPARING` and
route generations remain non-current `PREPARED`. Only then may cleanup bind discovered physical resources,
remove exact owned compute and generation residue, and never delete the shared Skills projection. One final
transaction moves route startups `CLEANUP_REQUIRED → FAILED`, marks route generations `FAILED`, moves the
batch `CLEANING → ABORTED`, clears prepared pointers, and returns the scope to `IDLE`; a later startup always
uses a fresh generation and fresh Health proof.

Terminal cleanup does not make a delayed old controller harmless by assumption. Route/generation/name/label/
mount/port intent and FAILED tombstones remain discoverable and are never reused. If a zombie controller calls
`docker create` after cleanup completed, its later allocation receipt is refused and it may not start. A
trusted orphan reaper may discover the physical container by the retained canonical owner labels and name,
but must first append a separately attributed orphan-recovery record binding the exact FAILED route and full
observed container id/binding. Only then may it remove that exact id. The operation is idempotent for identical
input, conflicts on operation-id reuse with different input, refuses a non-terminal route or compute bound to
current authority, and never revives, adopts, or mutates the FAILED route/batch/scope tombstones.

PREPARED expiry follows this two-stage recovery when a restore is running rather than claiming cleanup or
jumping directly to `IDLE`. Reuse of either recovery operation id with different immutable inputs is a typed
`RECOVERY_OPERATION_CONFLICT`; an otherwise valid operation that names a no-longer-current route is a distinct
typed stale-route result. Callers must not collapse those cases into a generic conflict.

**Decision — lifecycle verbs do one thing.** `fleet up` means **ensure**:

- from `IDLE`, it performs the durable startup protocol;
- for an exact ACTIVE desired set, it first performs route-secret-authenticated bounded Health for every
  route, then exact post-Health Docker re-inspection; only that ordered proof may return a no-op preserving
  scope epoch, route generations, container ids, names, mount refs, ports, and credentials;
- for a live non-expired PREPARING batch, it returns `STARTUP_IN_PROGRESS` without abandoning it;
- for PREPARING with crash-left restore recovery required or in progress, it reports
  `STARTUP_IN_PROGRESS` and cannot claim prepared cleanup until every exact restore is durably terminal;
- for an already cleanup-required batch, or after an explicit trusted failure/abandonment/expiry transition,
  it completes authority-first cleanup and starts a fresh generation; and
- for an ACTIVE set that is unhealthy or differs from the requested immutable configuration, it fails
  closed without replacement and directs the operator to explicit `fleet rotate`.

`fleet rotate` is the only replacement verb and preserves decision #35's old-first finish-or-explicit-abort,
drain, capture, exact retirement, then fresh-start ordering. `fleet down` remains an idempotent exact-owner
retirement. No backward-compatibility alias preserves “a second `fleet up` rotates”.

**Decision — rotate has durable cross-response identity.** Every explicit replacement command is exactly
`fleet rotate --operation-id <UUID>`. The id must already be a canonical lowercase hyphenated UUID; braces,
URN form, uppercase, noncanonical aliases, omission, and implicit generation are rejected. Its validated text
is the immutable operation identity and is never normalized or reused for a different request.

Before the first lifecycle-authority mutation or external lifecycle effect, the authority persists that id with the full
canonical immutable rotate request: attributed service principal/actor and trace, reason, exact scope/epoch/
old-batch expectation, expected global deployment epoch, content-derived binding id, full binding digest,
immutable binding publication epoch, image/config/bundle/asset digests, and the complete ordered desired
fleet/port/root/Skills inputs and digest. The retained canonical rotate-request BLOB is bounded to
1..8,388,608 bytes, matching the canonical binding payload admission domain; no unbounded request is retained.
Version-4 request fields retain `sha256:`; its authority-internal request digest alone remains bare 64
lowercase hex.
Request bytes use recursively lexicographic JSON object keys, declared array order, and safe integers. Registry
opaque ids (`org_id`, Agent/Session ids, and asset-version ids) preserve their validated bytes and case exactly;
only canonical UUID text, schema-defined fleet keys, and hexadecimal digest text are lowercase. There is no
insignificant whitespace or trailing LF, and SHA-256 output is lowercase hexadecimal.
For every fixed-format schema-v12 ASCII UUID/key/digest, its originating retained row enforces the exact
UTF-8 byte count with `length(CAST(value AS BLOB))`, rejects `instr(value, char(0)) <> 0`, and then applies the
structural/lowercase-hex checks. A non-null child/reference scalar may inherit validity only through an exact
direct one-hop FK or exact-match trigger to that checked parent. Plain `length(value)` over `TEXT` is not an
originating exact-length authority check: SQLite stops at embedded U+0000, so a canonical-looking prefix plus
hidden suffix bytes must be rejected structurally.
The operation stores the binding id/digest/publication epoch as scalar columns with a composite FK to that
exact retained binding row; request bytes alone are not the referential constraint. It later persists the exact
non-secret terminal result and digest. An exact replay of a completed operation
returns that stored result without authority, Docker, Workspace, or filesystem mutation. A request-bearing
`beginFleetRotate` call that reuses the same id with any different immutable input returns typed
`ROTATE_OPERATION_CONFLICT`; a still-running exact replay returns
typed `ROTATE_IN_PROGRESS` and does not start a second executor.

There is no `fleet rotate` without `--operation-id`, compatibility spelling, server-generated fallback, or
second-`fleet up` alias. This operation identity governs command-response replay; the separate PREPARING and
orphan recovery ids retain their own narrower authority.

**Decision — an orphaned RUNNING rotate is recovered, not guessed terminal.** Creation of the rotate row also
commits a database-time bounded executor lease and epoch. Every rotate-owned authority mutation and every
durable child scope, drain, batch, startup, or cleanup reference is fenced by that current epoch and recorded
before its corresponding external call. Lease expiry is takeover eligibility only: it does not prove the old
process or one of its external effects stopped, and it never changes the rotate to `FAILED` by itself.

Only a trusted recovery actor may claim a new epoch, and only when authority database time has passed the
executor deadline or exclusive offline restore has explicitly marked the row `DEPLOYMENT_RESTORED`
recovery-eligible. That claim first commits a separate idempotent recovery record with its service principal,
trace, reason, exact rotate id/request digest, prior executor epoch, prior executor/claim-owner deployment
epochs, claimed deployment epoch, and immutable input digest. In that same transaction it increments the
rotate executor epoch, installs fresh executor and retained-claim owner leases, and moves only their current
owner deployment epochs to the current global deployment; immutable operation/claim/child creator epochs are
not rewritten. Only then may it make an external call. The claim fences every later authority write from the
old executor. Recovery takes the desired state only from the original stored rotate request, walks the exact
durable child authority, and completes or invokes the child's own trusted recovery protocol before
proceeding. A new current handle may advance an old retained `INTENDED` child without changing that child's
creator epoch or parent. It cannot resume an orphaned startup Health receipt, adopt unbound compute, or
declare failure while a drain, restore, startup, cleanup, or attributed external effect remains unreconciled.

Only after reconciliation proves either the exact requested fleet ACTIVE or a safe, fully accounted failure
state may one transaction freeze the exact `SUCCEEDED` or `FAILED` result and digest. A recovery crash is
handled by the same lease-and-new-epoch rule. An exact replay of the original operation still starts no second
executor: while recovery is incomplete it reports in progress, and after terminalization it returns the
stored result. Same-id different-request conflict semantics are unchanged.

**Decision — provisioning fixes the executable deployment; rotate only consumes it.** `fleet provision` is
the only operation allowed to resolve a mutable image reference or read Tool/Skill source trees. Before it
opens its mutating product facade, it resolves the configured image reference to exact Docker identity
`sha256:<64 lowercase hex>` and validates all captured Agent assets. It publishes immutable product and
configuration records in the shared `authority.sqlite`, then constructs schema-v12
`fleet_deployment_bindings` authority with `document_version = 4`. Decision #45 makes version 3 an
unpublished predecessor rather than a readable historical variant. The canonical payload contains fleet
owner/scope, every slot/Agent/Session and complete configuration key C, the configured image reference for
attribution, exact declared host ports, fixed guest management port `9090`, and the full image identity. Its
canonical member field is `configuration_digest`; the v3 `config_digest` spelling is invalid. It
deliberately omits both `binding_id` and `binding_digest`. For
`h = lowercase_hex(SHA-256(exact canonical payload bytes))`, the retained row and envelope store
`binding_id = "bdg_" + h` and `binding_digest = "sha256:" + h`; the exact canonical envelope keys are
`{binding_digest,binding_id,document_version,payload_base64}`. This eliminates self-reference and makes
retries content-addressed. Every v4 digest—binding, product-set, configuration, bundle, asset, and image—uses full
`sha256:<64 lowercase hex>` text. One strict shared converter is the only boundary to the existing bare
Registry and route digest columns.

The payload and envelope are closed schemas; the exact key set, types, patterns, array authority, byte/member
limits, and canonical order are normative in
[route-turn-authority.md §2.2.4](specs/route-turn-authority.md#224-fleet_rotate_operation). The payload's
canonical product-member array preserves declared fleet-slot order. Each member records current
organization/Agent/Session ids, config version, full `configuration_digest`, full
`resolved_bundle_digest`, host ports, and every
asset kind/declared ordinal/id/full digest; assets preserve manifest-reference order followed by Skill-
reference order. Its full `immutable_product_set_digest` hashes the exact array bytes alone; the outer binding
digest covers the aggregate field plus the rest of the payload. Publication, pure loading, and rotate
acceptance parse/re-encode the closed schema, recompute both domains, and compare every member—not only the
aggregate—to the current immutable Registry rows.

The owner-only immutable named v4 file is a cache/handoff, not authority. Provision fsyncs and atomically
no-replace installs it first. An exact deterministic-file retry reuses byte-identical content; any same-path
byte/type/owner/mode mismatch is a typed conflict. Before that first file write, trusted provision already
holds validated service-principal, trace, and bounded reason attribution. One writer transaction in the same authority database then
locks the singleton state, revalidates the already committed immutable product/config/asset rows, current
ACTIVE Agent/Session status, and each Agent's current config. An absent id inserts the row; same id with exact
bytes/payload-derived scalars is idempotent and retains its original creation epoch/time; any differing
payload-derived value is a typed id/collision conflict. The singleton active pointer is the all-null/all-non-null
triple `(binding_id, binding_digest, publication_epoch)`, and each immutable binding row receives a unique
positive `publication_epoch` from the singleton `next_binding_publication_epoch`; this audit field is outside
the content hash. An active pointer already at the target triple is a no-op. A retained exact row that is no
longer active cannot be reactivated and returns `DEPLOYMENT_BINDING_REACTIVATION_FORBIDDEN`; an explicit
rollback must publish a new payload/content id. For an absent id, the caller-observed pointer triple must still
match under the lock. The insert uses the exact next epoch, and its database trigger atomically publishes the
new triple and increments the counter; a mismatch rolls back with the typed stale-pointer result. The immutable
row stores the first creator principal/trace/reason, deployment epoch, publication epoch, and time outside the
content hash; exact retry never rewrites them. Row creation and pointer update therefore commit atomically as
the functional-preview publication audit, with no activation table. The monotonic trigger accepts only the
next epoch; because the same content primary key cannot be inserted again, the active pointer structurally
cannot traverse A→B→A within a live authority lineage. Offline restore is separately fenced by the global
deployment epoch. That DB commit is the
only publication point; earlier product rows/files are safe inactive orphans. A post-commit convenience-alias
update may fail without rolling back authority. Binding rows and named files are retained immutable. A moved
tag, rebuilt image, or changed bundle never changes one. Fresh binding publication rejects document versions
2 and 3 rather than upgrading them. The authority database rejects every route-authority component version
other than 12, including v11, with no reader or in-place migration. Decision #37
supersedes the earlier two-phase Registry-then-authority bootstrap: only the one fresh Registry-v7/v12
publication transaction may create this schema, and operator provisioning begins after it commits.

The fleet owner/scope remains derived from the canonical absolute spec path. Moving or restoring the same
spec at another absolute path fails owner validation and requires explicit reprovision. Production provision
uses only the trusted deployment `IMAGE` constant as the configured image reference; the spec, rotate request,
Runtime, and cache cannot override it. A resolver injection exists only as a test seam and is not wired into
the production composition root.

The full Docker identity remains in binding authority. Exactly one authority-owned route-preparation helper
validates `sha256:<64 lowercase hex>`, strips that prefix, and stores the existing bare 64-hex route digest;
only the Docker adapter adds the prefix for create/inspect. No caller or intermediate layer may convert or
re-resolve it.

**Decision — request construction is pure; lifecycle effects begin only after durable command authority.**
For an operation id absent from authority, the pre-request loader may boundedly, no-follow read and validate
only the caller-selected fleet spec; call the narrow control-plane
`readRotateRequestSnapshot(scope_id)` facade; and use a strict read-only opener to boundedly no-follow read only
the pointer-named immutable file. The loader receives no authority DB path, raw SQLite connection, SQL surface,
or migration/repair callback and never opens the database. The facade runs a fixed allowlist of `SELECT`s in
one transaction on a startup-owned live WAL connection (or a startup-owned internal query-only/authorizer
connection opened after writer initialization) and returns a deep-frozen DTO containing current global
deployment epoch, active-binding pointer triple, exact retained v4 binding row, named immutable product/
configuration/asset records, current Agent config/status, current Session status, and the read-only current
scope snapshot needed for the old-state expectation. `immutable=1` is forbidden because it may ignore
uncheckpointed WAL rows. SQLite WAL/SHM mechanics belong to startup; the facade makes no logical authority,
schema, product, cache, or lifecycle mutation. The file opener requires real-owner/no-
symlink `0700` directory, real-owner/no-symlink `0600` file, path/payload fleet owner, pointer, row, both
recomputed digests, exact payload/envelope bytes, full image identity, and every named product fact to agree.
It ignores any active alias and performs no repair. It may lexically derive canonical controller base-root strings, the deterministic resolved-Skills
projection path, and canonical digests. It may not read any other authority row, read Tool/Skill source trees,
acquire the filesystem mutation lock, stat, verify, create, or materialize the derived projection or roots,
call Docker, Workspace, Health/RPC, or sandbox services, or mutate authority, filesystem, or external state.
Because file validation follows the DB read transaction, `beginFleetRotate` revalidates the complete snapshot
under its writer lock before accepting the operation.

**Decision — every authority SQLite connection enables every structural constraint before use.** Initializer/schema,
writer, live-WAL facade, query-only/authorizer, online-backup, and staged offline-restore connections execute
`PRAGMA foreign_keys = ON`, `PRAGMA recursive_triggers = ON`, and
`PRAGMA ignore_check_constraints = OFF`, and `PRAGMA defer_foreign_keys = OFF` before any schema inspection,
authority read, or authority write, then read all four pragmas back and refuse unless they are `1`, `1`, `0`,
and `0` respectively. A read role subsequently sets
and verifies `query_only = 1`; a writer verifies `query_only = 0`. Compiler defaults and pool checkout state
are not authority. This is required because SQLite replacement syntax performs an implicit conflicting-row
DELETE, while retained DELETE triggers fire for that DELETE only with recursive triggers enabled. With the
default-off state, `INSERT OR REPLACE` can alter a retained row and leave `foreign_key_check` empty;
`UPDATE OR REPLACE` can likewise update one row while implicitly deleting another row that conflicts on a
unique key. `REPLACE INTO`, `INSERT OR REPLACE INTO`, and `UPDATE OR REPLACE` are therefore explicit negative
controls. The only UPSERT form is `ON CONFLICT ... DO UPDATE`, which must hit immutable UPDATE triggers;
SQLite has no `DO REPLACE` syntax.
`ignore_check_constraints = OFF` is a coequal connection invariant because canonical identifiers/digests,
state/nullability matrices, and ownership shapes depend on retained-table `CHECK`s. An enabled
`ignore_check_constraints` can persist invalid authority without a foreign-key violation; installers,
assertions, and pool checkout therefore reject it rather than treating `foreign_key_check` as sufficient.
`defer_foreign_keys = OFF` is equally mandatory: setting it ON can postpone a schema-declared immediate FK
until COMMIT and erase the statement-order evidence expected by mutation birth. Because the pragma can be
changed per transaction, every named authority mutation rechecks it after acquiring its writer transaction
and before its first authority statement; pool initialization alone is not evidence.

`beginFleetRotate` first serializes on a retained exact unique operation-id key and rechecks its operation.
The key's `operation_id` and the operation's same primary-key column form a cyclic pair of
`DEFERRABLE INITIALLY DEFERRED` foreign keys; both tables retain that column immutably. The key and complete
operation therefore commit together under raw SQLite constraints: rollback leaves neither and a committed key
never lacks its operation. An existing row takes only the deterministic request replay/conflict branch. For a new id, the
same writer transaction then locks the deployment binding/configuration and exact scope, requires deployment
epoch, binding id/digest/publication epoch, config/bundle/image digests, scope state, scope epoch, old batch, and absence of another live
scope claim to equal the request, allocates the
never-reused claim epoch, and commits the complete request, epoch-one database-time executor lease, durable
scope claim, and claim child reference atomically before returning the only execution handle. A stale
binding/scope expectation or competing claim returns a typed rollback-clean result and creates neither
operation nor claim. On creation, immutable operation/claim created-deployment epochs and mutable
executor/claim-owner deployment epochs all equal the locked current global deployment epoch.
Only after command acceptance may the controller revalidate or renew that handle, load the stored request,
and persist the exact preflight-filesystem intent plus its child reference. Only after that intent commits
may it acquire the local mutation lock, materialize and positively verify the stored projection and
controller roots, and inspect only `sha256:<stored digest>`. Missing/tampered projection or image may safely terminate before
drain with the old ACTIVE fleet unchanged. No generation-owned bootstrap/Workspace root, route, endpoint,
sandbox, container, restore, or Health work may start until old-first retirement leaves the scope `IDLE`.
The earlier prohibition on pre-request "filesystem calls" means lifecycle effects and derived-state access;
it does not prohibit the explicit safe input/control-plane reads required to construct the request.

**Decision — rotate closes admission but never aborts an admitted mutation.** The durable scope claim closes
new Turn and new ordinary/non-lifecycle Admin-mutation admission for every member Session without revoking,
shortening, or aborting an existing RUNNING mutation. Already admitted Turns/Admin mutations keep ordinary
renewal and may finish normally. Until all are terminal, drain creation returns `SESSION_BUSY` and rotate
stays `RUNNING`; only their separate authorized, durably attributed finish/abort/expiry protocols may end
them. Rotate, executor/recovery lease expiry, trusted recovery, and operator replacement intent never
synthesize an abort.

Scope-command acquisition, `beginTurn`, and ordinary `beginAdminMutation` serialize on the same locked scope
row before the Session row, preventing a new mutation from racing between busy observation and drain. Generic
Admin callers—including one that labels its purpose ROUTE_REPLACE/ROUTE_RETIRE—cannot bypass the closure.
Only a separately named internal lifecycle/recovery protocol with the exact current claim handle and a
linked child committed by an earlier transaction may enter under the claim; its lease durably carries the
four-field `(claim id, claim epoch, scope id, child ordinal)` link. A table `CHECK` requires those four fields
to be either all null for ordinary work or all non-null for claim-owned work, so a nullable composite FK
cannot be bypassed with a partial tuple. A claim-owned Admin `BEFORE INSERT` trigger requires the exact claim
still RUNNING under the current deployment with an unexpired database-time lease, and a separate update
trigger makes all four parent columns immutable;
ordinary pre-claim rows stay null and keep their normal finish path. Renew/stage/
finish for a previously admitted ordinary mutation do not treat the claim as revocation. The closure is not
Session `admission_state = DRAINING`, creates no generic Admin drain deadline, and disappears only when the
exact scope claim is released. Therefore a safe pre-drain terminal failure releases the claim and restores
both admissions to the unchanged old ACTIVE fleet without a second repair write.

**Decisions #46–#47 revision.** The following began as the predecessor claim-link fragment, not a complete
mutation-root projection. Its kind/status/phase and four-field claim-link semantics remain accepted. Decision
#46 requires the complete optional route/generation/sandbox/route-deployment tuple plus always-non-null source
C; Decision #47 freezes the unified root's physical route names as exactly `route_id`, `generation`,
`sandbox_instance_id`, and `route_deployment_epoch` for both kinds. The old mutation-root `expected_*` route
spellings are historical and have no fresh-v12 alias or compatibility path. Complete physical column order
and DDL remain `[U]`.

The schema-v12 unified `mutations` claim-link fragment keeps Admin-only fields null for Turn rows without
inventing values. Its discriminator is exactly
`kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN'))`; a null or third kind is never an authority row. A
`TURN` has an all-null or all-non-null complete `route_id`, `generation`, `sandbox_instance_id`, and
`route_deployment_epoch` tuple under Decision #46, while `expected_row_version`, `phase`, `scope_claim_id`,
`scope_claim_epoch`, `scope_claim_scope_id`, and `scope_claim_child_ordinal` are null; its physical `status` is exactly
`RUNNING | COMMITTING | COMMITTED | ABORTED_STALE | ABORTED_EXPIRED | ABORTED_CRASH | FAILED`. An `ADMIN`
has physical status exactly `RUNNING | COMMITTED | ABORTED | EXPIRED`, a nonnegative non-null
`expected_row_version`, an all-null or all-non-null complete route tuple, and phase exactly `EXCLUSIVE`; its
four claim-link fields are either all null for
ordinary work or all non-null for the separately named internal claim-owned path. A claim-owned row is always
`ADMIN + EXCLUSIVE`: it may be created only after all earlier ordinary Turn/Admin work is terminal—including
exclusion while a Turn is in the transactional `COMMITTING` state. A claim-owned row always has Decision
#46's complete non-null route/generation/sandbox/route-deployment projection and C; that projection
and expected row version must equal the Session route and authority `row_version` proven by the birth guard.

The `kind` through claim-link declaration is one contiguous token-exact fresh-v12 fragment, including
`purpose TEXT NOT NULL`. It admits no per-column `COLLATE NOCASE`, defaults, aliases, or inserted declarations;
authority labels use SQLite's BINARY semantics. Otherwise lowercase discriminator/status/phase/purpose text
could inherit NOCASE comparison and counterfeit the literal matrix.

Every birth-guard equality that crosses into a caller-owned Session, route, batch, drain, or existing-mutation
TEXT column explicitly applies BINARY comparison as well. Exact column types and a BINARY unique index alone
do not neutralize a separately declared NOCASE column; case-variant Session, route, child, state, or status
text must not satisfy lifecycle authority.
For each exact parent tuple used by these FKs, every non-partial UNIQUE candidate over the same column set in
any index order—not merely one chosen index—must therefore expose BINARY key collation. This rejects the dangerous shape "NOCASE primary
key plus an extra BINARY UNIQUE": SQLite evaluates the FK using the parent column's declared collation, while
the extra index could otherwise fool a structural assertion and let two BINARY child keys alias one Session.

The claim-owned row binds the underlying retained lifecycle child, not a recovery record. The mutations table
has a composite FK from
`(scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal)` to the exact same tuple
on `fleet_scope_lifecycle_child_ref`; that parent table therefore carries an exact matching `UNIQUE`. This FK
is immediate because the underlying child must already exist before the mutation `INSERT`; it is not another
claim/ref/child construction cycle. Immediate-FK enforcement alone does not prove a prior commit, so the named
API must end the claim/ref/child transaction before starting the mutation transaction. The birth
guard additionally proves that the named Session is a current member of that exact child: a `STARTUP_BATCH`
link resolves through its batch to a `PREPARED` route generation named by the Session's
`prepared_route_id`, while a `DRAIN` link resolves through its drain's batch to a `DRAINING` route generation
named by the Session's exact `current_route_id + current_generation`. A historical route row is insufficient.
The row's complete frozen route-snapshot projection, C, and `expected_row_version` must equal that exact route
and the Session's authority `row_version` in the same birth statement.
This prevents a RUNNING claim for scope A from being used as
raw-SQL authority over a Session in scope B and prevents a claim-only shape from manufacturing lifecycle
mutation authority without first committing its child.

The claim-owned purpose/child/state matrix is closed: `SCOPE_DRAIN`, `ROUTE_RETIRE`, and
`WORKSPACE_CAPTURE` require a `DRAIN` child whose drain and Session route are both `DRAINING`; `STARTUP` and
`RESTORE` require a `STARTUP_BATCH` child whose batch and Session route are both `PREPARED`; and `CLEANUP`
requires a `STARTUP_BATCH` child whose batch is `CLEANING` while the non-current Session route remains
`PREPARED`. `UP_ACTIVE_ENSURE` therefore cannot create a claim-owned mutation, and
`DOWN_ACTIVE_WAIT` must first commit its exact drain child. Terminal children cannot authorize new mutation
births.

This six-row table is the closed **common-child admission matrix**, not proof that every secondary operation
has reached its purpose-specific substate. The named lifecycle API must additionally bind its exact retained
retirement, Workspace, startup, restore, or cleanup record and validate that record's frozen state in the
same birth transaction. For example, a `DRAINING` route alone does not prove a Workspace capture is `FROZEN`,
and a `PREPARED` route alone does not prove restore/startup ordering. Those concrete joins belong to the
application slice and are a blocker before any of the six purposes is exposed.

The mutation id, Session identity, purpose, complete route-snapshot projection and C, expected row version,
and all four claim-parent fields are immutable; kind and the literal `EXCLUSIVE` phase are immutable; and once a
claim-owned mutation reaches `COMMITTED`, `ABORTED`, or `EXPIRED`, its status is immutable. In this predecessor
claim-link slice, these properties are enforced by its table `CHECK` plus exactly six named mutation-link
triggers: a claim-owned birth guard, identity/parent immutability, terminal-status immutability, phase immutability, and conditional
retention. The stronger child/session proof remains folded into the existing birth guard rather than adding a
seventh trigger. Those six objects are only this claim-link slice, not the complete mutation trigger inventory
selected by Decisions #43–#47. They are not entrusted to application callers. The Admin version also requires
SQLite integer storage-class identity, not merely a comparison that a TEXT value could satisfy. The caller-owned
`one_running_mutation_per_session ... WHERE status = 'RUNNING'` index remains unchanged; the birth guard
separately rejects an existing `COMMITTING` Turn.

Only claim-owned mutation rows receive structural retention in this slice. A conditional
`BEFORE DELETE` trigger keyed solely by non-null `OLD.scope_claim_id`, together with mandatory
`recursive_triggers = ON`, rejects direct deletion and the implicit conflicting-row delete performed by
`REPLACE INTO`, `INSERT OR REPLACE`, and `UPDATE OR REPLACE`. It deliberately does not make every ordinary
Turn/Admin mutation immortal: ordinary audit retention/archival/GC remains a separate policy and must be
frozen before any such deletion path is implemented. A separate claim-owned terminal-status trigger rejects
raw UPDATE, `UPDATE OR REPLACE`, and conflict-update UPSERT attempts to resurrect a terminal row as
`RUNNING` or rewrite it to another terminal state; otherwise the original birth-time claim, deployment,
lease, route, and row-version checks could be bypassed. The schema-v12 marker remains forbidden until one
fresh-database publication transaction installs and exact-asserts this final mutation fragment and all six
mutation-link triggers; both recovery tables and every frozen recovery/operation guard; every caller-owned
final-v12 table; and the fixed full-v12 composition. That transaction must then prove exact main/TEMP/attached
schema closure and an empty `foreign_key_check` before writing the marker and committing.

The fresh-v12 Session table must expose a real monotonic authority `row_version`, incremented by every
authority pointer/state change, and the final named mutation APIs must compare `expected_row_version` plus the
complete frozen route/C expectation on renewal, stage, and finish; the birth trigger performs the first exact
comparison structurally. The existing schema-v11
`platform_session_execution.revision` tracks Workspace publication and is not that general row version; it
must not be silently reused. The mutation-link trigger slice proves exact child, coarse lifecycle route state,
the Session's current/prepared route pointer, and the frozen expected snapshot at birth, but does not by itself constitute the later lifecycle
CAS protocol.

**Decision — rotate recovery is an explicit trusted single-node command.** The functional preview has no
background takeover and ordinary operation replay never takes ownership. Its sole rotate-recovery surface is the owner-host
command `fleet rotate-recover --operation-id <UUID> --recovery-operation-id <UUID> --reason <text>`, with both
ids already canonical lowercase UUID text and a bounded nonempty reason. It runs only as the deployment-owned
trusted controller principal; tenant, Web, and caller-supplied principals cannot select that identity. It
reads no desired fleet input. It may claim only after authority database time passes the current executor
lease, or after exclusive offline restore marks the operation recovery-eligible. The retained recovery row has
exact composite FKs to the immutable operation and ROTATE claim and captures attribution, trace, reason,
request, both expected owner epochs/deployment epochs/complete leases/restore-eligibility snapshot, and both
claimed successor epochs/deployment epochs/complete fresh leases. A `BEFORE INSERT` snapshot trigger validates
the full coupled state. Its `AFTER INSERT` performs exact CAS updates of the operation executor and claim owner
inside the same SQLite statement transaction; a zero-row result on either side aborts both, and reverse
transition guards reject any transfer without that newly inserted recovery row. Both owner-lease transfers
therefore commit before any effect. Identical recovery input
is idempotent, changed input is `RECOVERY_OPERATION_CONFLICT`, and a later recovery needs a fresh id. Ordinary
`fleet rotate --operation-id` remains inspect/replay only.

**Structural implementation boundary.** The next rotate schema slice must include the retained
`fleet_rotate_recovery` table, its five snapshot/initial-state/dual-owner-CAS/transition/retention triggers,
and both operation recovery reverse/eligibility guards. This closes raw-SQL recovery authority only; the
`fleet rotate-recover` command, authority application methods, inspection result, and controller
reconciliation remain a later slice. The shared
`fleet_scope_claim_recovery_owner_reverse_guard` references both `fleet_scope_claim_recovery` and
`fleet_rotate_recovery`, so it is installed only after both tables exist. Until both tables, that shared
guard, both operation guards, all five recovery triggers, final schema assertion, and
`PRAGMA foreign_key_check` succeed, the intermediate database is not publishable schema v12 and receives no
v12 migration marker.

**Decision — scope-claim recovery is a strict post-rotate nine-object slice.** Its owned surface is exactly
one `fleet_scope_claim_recovery` table plus, in fixed install order, eight triggers:
`fleet_scope_claim_recovery_snapshot_exact`, `fleet_scope_claim_recovery_initial_state`,
`fleet_scope_claim_recovery_resume_cas`, `fleet_scope_claim_recovery_release_cas`,
`fleet_scope_claim_recovery_transition`, `fleet_scope_claim_recovery_retained`,
`fleet_scope_claim_recovery_owner_reverse_guard`, and
`fleet_scope_claim_recovery_release_reverse_guard`. Because the owner reverse guard reads
`fleet_rotate_recovery`, the installer first proves the exact rotate structural slice, then creates the table
and all eight triggers. The full-v12 publisher performs both slices in that order in the same publication
transaction. An isolated savepoint-backed structural fixture may prove the nine-object slice, but cannot
write or imply the v12 marker.

**Decision — one durable scope command owner excludes up, down, and rotate.** A retained monotonic
`fleet_scope_command_claim` (or an equivalent retained route-scope history) has `scope_id`, a never-reused
claim epoch, `UP | DOWN | ROTATE` kind, command id/request digest, accepted scope state/epoch/batch and exact
claim-only mode, one non-null schema discriminator (`UP_FROM_IDLE | UP_ACTIVE_ENSURE |
DOWN_ACTIVE_DRAIN | DOWN_ACTIVE_WAIT | ROTATE_ACTIVE`), immutable created-deployment epoch, monotonic owner
epoch, mutable current owner-deployment epoch, `RUNNING | RELEASED` state, and a database-time owner lease,
with exactly one RUNNING claim per scope. One exhaustive table `CHECK` binds that discriminator to kind,
accepted state, accepted-batch nullability, mode, mandatory-initial-child fields, and optional rotate
operation id; no other matrix is schema-valid. The locked scope row allocates claim epochs monotonically and
never reuses them. Claim identity/request/accepted snapshot/shape/created epoch are immutable, rows are never
deleted, every inserted claim begins `RUNNING`, state then moves only `RUNNING → RELEASED`, and a second
`CHECK` binds each shape to its legal release reason while paired release fields then freeze. Database-time
lease deadlines are nonnegative, and a release timestamp cannot precede the immutable claim creation time.

All scope-command/rotate lease verifiers use one schema-v12 representation: opaque exact 32-byte SQLite
`BLOB`s, enforced by both `typeof(value) = 'blob'` and `length(value) = 32`. Current claim and operation
verifiers are non-null. Scope-claim recovery's expected verifier is non-null exact-32; its claimed verifier is
null only when no successor owner is claimed and is exact-32
otherwise. Rotate recovery's expected/claimed executor and claim verifiers are all non-null exact-32, while
each executor/claim pair remains distinct. Text, hexadecimal, base64, short, long, and coerced forms are not
alternate encodings and are schema-refused.

Claim-to-first-child ordering is exhaustive. UP from IDLE commits the claim, its linked PREPARING startup
batch, and complete initial INTENDED member set in one transaction; no committed UP+IDLE claim-only state is
valid. DOWN from ACTIVE with no admitted Turn/Admin mutation commits claim plus linked drain atomically. If
one is already admitted, DOWN may commit only a `WAITING_FOR_MUTATIONS` claim, close future admission, and
create the linked drain in one transaction after the blockers become terminal. Exact ACTIVE `fleet up`
ensure is the only other claim-only shape, `ACTIVE_ENSURE`, and may issue only bounded Health/Docker reads.
DOWN from IDLE and every stale/invalid/unsupported state returns before creating a RUNNING claim.

The frozen authority API is `beginFleetUp` / `beginFleetDown` plus `finishScopeCommandClaim`. A trusted fleet
controller mints a canonical lowercase UUID `command_id` before the first begin and preserves it for replay;
authority neither derives nor replaces it. Same kind/id with identical immutable request returns the existing
in-progress/terminal result, while changed input is `SCOPE_COMMAND_CONFLICT`. Only begin selects the locked
shape. `finishScopeCommandClaim` may normally release ACTIVE_ENSURE, or a still-no-effect DOWN_ACTIVE_WAIT, as
SUCCEEDED/FAILED under the exact current owner lease. A linked child and every ROTATE use only their terminal
protocols; batch/drain helpers are private.

One retained `fleet_scope_lifecycle_child_ref` is the common namespace for startup batches and drains. Its
primary key is `(claim id, claim epoch, child ordinal)` across both child kinds; nullable typed `batch_id` and
`drain_id`, an exhaustive shape/kind check, and cyclic `DEFERRABLE INITIALLY DEFERRED` FKs bind claim scope,
kind, shape, ordinal, child kind, and authority id in both directions to the exact batch/drain. UP/DOWN use
ordinal one. A ROTATE link also has an exact composite deferred FK to its `fleet_rotate_child_ref`, including
operation and the same scope/claim/kind/shape/ordinal/authority fields. Rotate child refs are retained, unique,
and an ordinary SQLite `BEFORE INSERT` trigger requires each new ordinal to exceed every existing ordinal for
that operation. Separate insert triggers require the exact parent claim to remain RUNNING for every common
ref and both the exact operation and claim to remain RUNNING/current for every rotate ref; terminal authority
cannot acquire late children through raw SQL. Thus DRAIN and STARTUP_BATCH cannot reuse an ordinal across tables; attach-existing, rewrite,
deletion, and reparenting are schema-refused.

Every rotate concrete child kind—`SCOPE_CLAIM`, `PREFLIGHT_FILESYSTEM`, `DRAIN`, `RETIREMENT`,
`WORKSPACE_CAPTURE`, `STARTUP_BATCH`, `STARTUP_ROUTE`, `WORKSPACE_RESTORE`, `RESTORE_RECOVERY`,
`PREPARED_CLEANUP`, and `STARTUP_ORPHAN_RECOVERY`—also carries from its first insert one all-non-null immutable
ownership tuple: operation/ordinal, exact scope claim id/epoch/scope/kind/shape, request digest, literal child
kind, self authority id, creator executor/deployment epochs, and child digest. These are eleven kind/table
shapes across ten physical tables: `workspace_operations` is tested once as exact CAPTURE and separately as
exact RESTORE; neither discriminator inherits evidence from the other. The ordinary branch of a shared child
table has every tuple column null; a table `CHECK` admits no mixed shape, and an update trigger forbids a later
null→owned attach or reparent. Each concrete row has a full deferred FK to its exact retained
`fleet_rotate_child_ref`. Creation inserts the concrete row first and the ref second in one transaction; the
ref's exhaustive `BEFORE INSERT` performs an exact per-kind `EXISTS`, while the child's deferred FK rejects a
concrete-only commit. Rotate-owned child rows and refs are retained. The exact table/id mapping is normative in
[route-turn-authority.md §2.2.4](specs/route-turn-authority.md#224-fleet_rotate_operation).
The claim table's own final DDL, rather than a later inferred mapping, contains all thirteen ownership columns,
the all-null/all-non-null mirror/self-id `CHECK`, and its complete deferred FK to `fleet_rotate_child_ref`.

Eight shared concrete tables are caller-owned final schema-v12 tables: `scope_drains`, `route_retirements`,
`workspace_operations`, `route_batches`, `prepared_route_startups`,
`prepared_restore_crash_recoveries`, `prepared_route_startup_cleanup_operations`, and
`startup_orphan_recovery`. The rotate slice never substitutes minimal table stubs for their final DDL. It
exact-asserts only the thirteen-column ownership fragment, exhaustive ownership `CHECK`, and complete deferred
FK on each final table, then installs one ownership-immutability and one conditional rotate-retention trigger
per table. `workspace_operations` has two independently bound owned branches: `CAPTURE` only with
`WORKSPACE_CAPTURE`, and `RESTORE` only with `WORKSPACE_RESTORE`; neither test stands in for the other.
The sixteen trigger names are exactly `<table>_rotate_ownership_immutable` and
`<table>_rotate_owned_retained` for those eight listed table names. The first is `BEFORE UPDATE OF` all thirteen
columns and compares every `NEW`/`OLD` pair with NULL-safe `IS NOT`; the second is `BEFORE DELETE` only when
`OLD.rotate_operation_id IS NOT NULL`. Exact schema assertion expands and compares that normative template;
aliases, `<>`, an omitted column, or unconditional retention do not satisfy it.
The generated ownership `CHECK` also forces byte identity for self-authority ids with BLOB comparison and
explicit BINARY semantics for text discriminators, rather than inheriting a caller-owned `NOCASE` collation.
Structural fragment matching uses SQLite-compatible LF-only `--` termination and encodes the boundary of
every bare word, numeric, punctuation, blob, literal, and quoted-identifier token; whitespace/comment removal
cannot fuse several expected tokens into one decoy identifier. Expected `CHECK` or deferred-FK text hidden in
a quoted column, literal, comment, or fused bare identifier is not schema evidence. Every fragment assertion
also rejects case-insensitive TEMP table/view shadowing of its protected names and TEMP triggers attached to
its protected main-schema tables before authority use.
Scope-command parent composite key assertions additionally require BINARY collation for every indexed key
column used by the lifecycle-child FKs.

The rotate-only preflight carries the complete thirteen-column deferred FK, is retained, and has a dedicated
ownership-immutability trigger. It must be inserted as `INTENDED`; direct birth as `VERIFIED` or `FAILED` is
trigger-refused before the only legal transitions `INTENDED → VERIFIED | FAILED`. The operation table repeats
the canonical lowercase UUID `CHECK` on its own `operation_id` rather than inheriting validation only through
the cyclic key row, and every `fleet_rotate_child_ref` has non-null database creation time. The existing
child-ref parent-running trigger additionally binds a `PREFLIGHT_FILESYSTEM` row's
`deployment_binding_digest` to the immutable exact digest on its parent operation; this strengthens one of the
five child-ref triggers and does not change the 48-object count.

The rotate structural slice owns exactly 48 schema objects: five tables, one concrete-child view, and 42
triggers, frozen as `key 2 + operation 9 + preflight 4 + child-ref 5 + recovery 5 + claim 1 + shared 16`.
The eight shared final tables and the retained claim table are caller-owned and are not counted among the five
owned tables; only this slice's guards on them contribute to the trigger count. The cross-recovery
`fleet_scope_claim_recovery_owner_reverse_guard` is owned by the scope-claim-recovery/full-v12 installer: it is
a publication prerequisite after both recovery tables exist, but is not a 43rd rotate-owned trigger.

The UP-from-IDLE and immediate-DOWN claim rows contain mandatory initial-child id/kind/ordinal fields whose
deferred FK makes claim + common ref + exact child one commit unit. ACTIVE_ENSURE has no legal common-ref row;
DOWN wait may have zero refs and later exactly one DRAIN/1. ROTATE instead has a cyclic deferred FK to its
exact operation, and that operation has a cyclic deferred FK to its mandatory ordinal-one `SCOPE_CLAIM` ref,
so every schema-valid RUNNING shape has either its legal UP/DOWN reconciler path or its exact rotate terminal
owner.

UP/DOWN children release their claim only through the child terminal transaction. `beginFleetRotate` creates
its ROTATE claim and `SCOPE_CLAIM` ref atomically with the operation; later rotate drain/batch children bind
the same claim, and recovery may add a fresh higher-ordinal batch only after terminal cleanup of its
predecessor, but only the rotate terminal-result transaction releases the claim. While RUNNING, claim owner
epoch equals rotate executor epoch, their leases use distinct verifiers but the same owner/deadline, and
creation, renewal, and recovery transfer both atomically. Symmetric direct `DEFERRABLE INITIALLY DEFERRED`
composite FKs plus matching parent `UNIQUE`s cover their shared epoch/deployment/owner/deadline tuple while
deliberately excluding the distinct verifiers. The existing `fleet_rotate_child_ref_parent_running` trigger
requires `o.executor_lease_verifier <> c.lease_verifier` when the mandatory ordinal-one `SCOPE_CLAIM` ref
closes the initial graph, so an equal-verifier key/operation/claim/ref transaction rolls back without adding
a 49th object. After creation, the full-v12 cross-recovery owner reverse guard prevents either verifier from
being rewritten outside an exact recovery transition. Either row may be updated first inside one transaction,
but a one-sided or differently valued COMMIT fails the cycle; drift is not delegated to an immediate trigger.

Lease expiry never releases a claim. Only the deployment-owned trusted scope-command reconciler may recover
UP/DOWN after the database deadline or an offline-restore owner/global epoch mismatch, using its own durable
canonical recovery id, service principal, trace, reason, expected claim/request/snapshot/owner epochs, action,
and digest. A composite FK binds expected kind, command, request digest, and claim shape; a NULL-safe insert
trigger binds every accepted-snapshot and current-owner/lease field. One table `CHECK` permits only
`RESUME/CLAIMED`, `RESUME/COMPLETED/RESUMED`, `RESUME/SUPERSEDED`, or direct
`RELEASE_EXPIRED_NO_EFFECT/COMPLETED/RELEASED_NO_EFFECT`, with exact claimed-owner nullability and successor
epoch plus all claimed lease fields; immutable-transition triggers forbid every other insertion or update. Its
`AFTER INSERT` exact CAS and reverse transition guard make the recovery row mandatory for an owner-epoch
increment or expired no-effect release. It may atomically RESUME with incremented owner epoch and a fresh
current-deployment owner/verifier/deadline, or
release `EXPIRED_NO_EFFECT` only for exact ACTIVE_ENSURE/WAITING_FOR_MUTATIONS with unchanged accepted scope
epoch/batch, no linked startup/drain child, and no **claim-owned lifecycle** mutation/ref. A previously
admitted Turn or ordinary Admin mutation has no claim fields, so its normal terminal transition does not
invalidate this no-effect predicate. Same recovery id/input is idempotent and changed input conflicts. Before
claim acceptance every error leaves no claim; afterwards a current owner may
normally release an allowed claim-only success/failure under the same predicates, while child-owning and
ROTATE claims must use their terminal protocols. Ambiguous state remains RUNNING for attributed recovery.

Every child mutation checks operation/claim owner epochs, current global/owner deployments, opaque leases,
exact claim id/epoch, request, and linked child, closing ABA without rewriting creator audit fields. Preflight
rows are retained: identity/input/creator fields are immutable, and only `INTENDED → VERIFIED | FAILED` is
allowed.

**Decision #45 revision — terminal response v2 is a byte-stable authority fact.** Authority stores exact
UTF-8 canonical JSON bytes with recursively lexicographic object keys, no insignificant whitespace or trailing LF, arrays in
authority ordinal order, and safe integers only. Registry opaque ids preserve exact validated bytes and case;
canonical UUID text, schema-defined fleet keys, and hexadecimal digest text are lowercase. The digest is
lowercase SHA-256 of those exact bytes. Schema v2 is exactly:

```text
{
  schema_version: 2,
  operation_id,
  request_digest,
  status: "SUCCEEDED" | "FAILED",
  failure: null | { code, phase },
  scope: { scope_id, scope_epoch, state: "ACTIVE" | "IDLE", batch_id: string | null },
  routes: [{
    ordinal, org_id, agent_id, session_id, route_id, generation, sandbox_instance_id,
    container_id, config_version, configuration_digest, resolved_bundle_digest, image_digest
  }]
}
```

It contains no timestamps, paths, credentials, attribution, free-form error text, or live-inspection data.
Authority constructs these bytes from the final reconciliation; the executor cannot supply or rewrite them.
`SUCCEEDED` requires `failure = null`, an ACTIVE scope, non-null batch id, and the complete exact requested
route set. `FAILED` requires non-null failure and a fully accounted surviving ACTIVE scope or IDLE scope.
ACTIVE requires a non-null batch id and the complete authority-ordinal route set; IDLE requires a null batch
id and `routes = []`. Version 2 failure phase is exactly `PREFLIGHT | OLD_FLEET | NEW_FLEET | RECOVERY`; its
code is exactly `PREFLIGHT_FAILED | OLD_FLEET_RETIRED_NO_REPLACEMENT | NEW_FLEET_START_FAILED |
RECOVERY_RECONCILED_FAILURE`, with `PREFLIGHT_FAILED/PREFLIGHT`,
`OLD_FLEET_RETIRED_NO_REPLACEMENT/OLD_FLEET`, `NEW_FLEET_START_FAILED/NEW_FLEET`, and
`RECOVERY_RECONCILED_FAILURE/RECOVERY` as the only valid pairs. Failure is terminal only when every
child/effect is accounted. `PREFLIGHT_FAILED` requires the accepted old ACTIVE scope epoch/batch/routes to be
unchanged; old-fleet-retired and new-fleet-start failure both require reconciled IDLE/null/empty authority;
only recovery-reconciled failure may describe either a fully accounted surviving ACTIVE or IDLE scope.
State, exact bytes, digest, completed time, and scope-claim release commit
atomically and are immutable. CLI writes the stored bytes plus one LF; success exits zero and failure exits
one. CLI first calls `inspectFleetRotate(operation_id)`: an existing id is an explicit replay of its stored
command and presents no new desired request. A terminal replay needs no spec, binding, cache, Docker,
Workspace, or non-authority filesystem read; only `ABSENT` invokes the pure loader and
`beginFleetRotate`. The request-bearing authority call still compares full request bytes/digest to close
concurrent ABSENT races and returns `ROTATE_OPERATION_CONFLICT` for changed input.

A JSON1 `BEFORE UPDATE` trigger is the structural row-binding backstop: by lazy `CASE` it rejects non-BLOB or
malformed JSON before extraction, then requires exactly seven distinct allowlisted top-level keys and types,
schema version two, exact operation id/request digest/status, and state-correct failure nullability. The
lowercase-64-hex digest representation is a column `CHECK`. Recursive closed-schema validation, canonical
bytes, and SHA-256 correspondence remain mandatory authority-codec checks and gates; SQLite is not assumed to
have a deterministic SHA-256 UDF, so the JSON1 trigger is not described as the whole codec. Noncanonical but
top-level-schema-valid BLOB bytes, including reordered keys or insignificant whitespace, may therefore be
accepted by that database backstop; the trusted codec must reject them before SQL. A JSON1 negative control
must not claim canonical byte stability or fail merely because this expected codec-only case reaches the
database.

The previous response-v1 bytes and golden vectors are historical evidence only. Response v2, binding v4,
rotate-request, result, product-set, configuration, and resolved-bundle domains are regenerated together;
fresh v12 never accepts a v1 response, v3 binding, old digest vector, `config_revision`, or `config_digest`
field through a compatibility reader, dual hash, alias, or migration.

**Decision — offline restore makes RUNNING rotate recoverable, never guessed terminal.** Rotate handles carry
the claimed executor deployment epoch and both executor/claim lease capabilities. Schema v12 freezes
`restoreLocalWorkspaceBackup({backupRoot,targetRoot,limits,restoreOperationId,servicePrincipalId,traceId,
reason,canonicalFleetSpecPath})`; the current three-input implementation is replaced with no compatibility
overload. The staged DB persists that restore attribution before repair/publication. This restore operation owns
only canonical backup-root, target-root, and fleet-spec-path attribution of 1..4,096 UTF-8 bytes with no NUL;
empty or oversized values fail before the epoch CAS. It owns byte-exact binding-cache repair while the binding
row's immutable first-creator fields remain unchanged.
Exclusive offline restore
into a clean root retains every immutable binding audit row and first verifies the schema-v12 active-binding
id/digest/publication-epoch pointer triple, monotonic next epoch, and exact row, then recomputes its payload
hash and exact `bdg_<hash>`/`sha256:<hash>` id/digest pair, revalidates the absolute-path owner, named immutable
product facts/full image identity, and byte-identically rebuilds the owner-only named binding file from
retained DB envelope bytes when needed. The already attributed restore authority owns that repair; it never
rewrites or impersonates the binding's immutable first-creator principal/trace/reason. A moved-path owner or
other failure leaves the root unusable and requires explicit reprovision. Request loading never performs that
repair. The staged database retains the exact attributed `local_workspace_restore_operations` row; its
`AFTER INSERT` CAS is the only schema-valid global deployment-epoch `+1`. A reverse trigger rejects decrement,
jump, repeat, or standalone update, and the retained singleton cannot be deleted/reinserted to bypass it.
Clean schema creation initializes epoch one; ordinary controller/Runtime startup and restart never changes it.
Restore then uses that bump and in the same
fencing transaction invalidates captured executor/recovery handles through the new global epoch,
retains every request/result/child/tombstone/scope claim, preserves immutable created/creator epochs, leaves
the rotate executor and claim-owner deployment epochs at their captured source values, and marks each
captured RUNNING rotate immediately `DEPLOYMENT_RESTORED` recovery-eligible at authority database time.
Restore grants no executable handle. It does not mark failure, release the scope claim, rewrite a terminal
result, or reuse pre-restore ALLOCATED/HEALTHY/ACTIVE receipts. Explicit trusted recovery claims a new rotate
epoch and atomically transfers both rotate-executor and retained-claim owner epochs/leases to the new global
deployment, then reconciles only stored request and child authority and conditionally retires exact known old
compute before fresh preparation. Old child creator epochs remain audit facts; new children record the new
deployment. Unbindable post-snapshot effects
return non-terminal typed blocker `UNACCOUNTED_EXTERNAL_OWNERSHIP`: rotate stays RUNNING and keeps its scope
claim until a separately attributed recovery proves and terminalizes the exact owner. The blocker itself can
never become terminal `FAILED`; absence, process death, and name matching are not proof. Terminal rows restore
byte-for-byte and remain terminal.

**Why.** A database transaction cannot atomically cover Docker and the filesystem. Creating stopped compute,
recording its immutable identity before start, and requiring authenticated bounded Health before activation
makes the unavoidable gaps recoverable and keeps unreceipted compute inert. Authority-first cleanup prevents
an unrecorded recovery actor from deleting a later generation, while exact id/name/bind-set/loopback-port
checks close stable-name, substituted-Skills, and reused-port ABA paths.

**Evidence boundary.** This accepts the target protocol; it is not implementation evidence. Until its crash,
negative-binding, ensure, cleanup, and expiry gates pass, the current Docker rig must not be described as
durably started. It does not establish Firecracker, Postgres/cross-host recovery, production credential
projection, O10, O12, or production scale.

`[R]` The same four phases govern Turn-owned lazy startup. The final schema branches scopes by
`scope_kind = FLEET | SESSION_LAZY` and batches by `FLEET | SESSION_LAZY | FAILED_RECOVERY`. Both Session-local
batch kinds have exact Session identity and one declared member at ordinal zero; the first has one retained
Turn child, while the second has one trusted recovery owner. There is no generic single-route
activation or `attachRoute` shortcut. Birth snapshots an immutable deployment-selected sandbox profile and
persists its RESTORE intent before external work. Failure uses two transactions: Turn terminalization plus
`RECOVERY_REQUIRED`, then a separately attributed `SESSION_LAZY_RECOVERY` Admin claim plus `RECOVERING`.
Existing Docker startup evidence predates and does not implement this revision.

---

## 37. Registry v7 and authority v12 publish one Session authority in one fresh transaction — ACCEPTED

**Context.** The completed v12 structural fragments prove important local constraints, but none publishes a
usable control plane. Registry v6 still creates the v11 Session seam, the authority constructor can still
perform a second migration, and ordinary openers can create database files. Treating those pieces as a v12
database would expose a marker before the caller-owned schema, Session CAS, product archive gate, and exact
cross-table pointers exist.

**Decision — an Agent has one canonical birth and immutable creation identity.** A `platform_agents` row is
born only as `ACTIVE`, with no current configuration, `next_config_version = 1`, `row_version = 1`, and
`updated_at_ms = created_at_ms`. Its organization, Agent id, creating actor, creating assertion, creation
trace, and creation time never change. Status may remain unchanged or move once from `ACTIVE` to `ARCHIVED`;
an archived Agent cannot be returned to `ACTIVE`. Two Registry-owned `BEFORE` triggers enforce these shapes
against raw SQL in addition to the exact `AGENT_CREATE` assertion-scope guard. This is a structural identity
and terminality fence, not the later application CAS: it deliberately does not yet claim complete policy for
display-name changes, configuration-pointer publication, counters, timestamps, or attribution of the archive
action. Those writers and authority-aware late guards remain production-cutover prerequisites.

**Decision — there is one Session execution authority row.** The Registry-v7 DDL installed only by
`initializeControlPlaneV12` creates the STRICT `platform_session_execution` table with this exact physical
order:

```text
org_id, agent_id, session_id, lifecycle_state, prepared_route_id,
current_route_id, current_generation, next_generation, admission_state,
last_lifecycle_reconciliation_id,
current_turn_id, current_admin_operation_id,
committed_transcript_head, transcript_version,
workspace_manifest_id, workspace_version,
cwd, agent_env_json, row_version, updated_at_ms
```

The closed lifecycle labels are exactly `NEW | RESTORING | HOT | WARM | CAPTURING | COLD | EXPIRED |
FAILED`; admission is exactly `OPEN | DRAINING`. A fresh row is explicitly `NEW` and `OPEN`, has
`next_generation = 1`, Transcript and Workspace versions zero, cwd `/workspace`, canonical empty agent env,
row version zero, and null route, owner, last-lifecycle-reconciliation, Transcript-head, and
Workspace-manifest pointers. The schema-v11
Session expiry caches, `running_mutation_id`, `committed_leaf_id`, and `revision` are removed, not preserved by
a compatibility layer.

There is no Session-level drain owner or waiting Admin phase. Turn and Admin pointers are mutually exclusive,
and every Admin mutation is born `EXCLUSIVE`. An ordinary lifecycle/drain Admin may set Session admission
`OPEN -> DRAINING` only while atomically proving no Turn/Admin/nonterminal lazy child and acquiring the Admin
pointer; terminalization clears it and reopens admission. The sole dedicated exception consumes an exact
ownerless `RESTORING + RECOVERY_REQUIRED` lazy blocker, creates the attributed
`SESSION_LAZY_RECOVERY` Admin, and changes the child to `RECOVERING` in the same transaction. `DRAINING` means
lifecycle work is already exclusively owned, never queued behind a Turn. A conflicting drain returns
`SESSION_BUSY` without mutation; fleet scope claims remain the separate durable mechanism that can close
future admission while old work finishes.

The exact DRAINING Admin purposes are `HIBERNATE | RESTORE | ROUTE_REPLACE | ROUTE_RETIRE | SCOPE_DRAIN |
WORKSPACE_CAPTURE | STARTUP | CLEANUP | SESSION_LAZY_RECOVERY`; every other declared ordinary Admin purpose
requires `OPEN`. A reverse trigger enforces the iff relation among Session DRAINING, current Admin id, and a
RUNNING `ADMIN + EXCLUSIVE` row from that closed purpose set.

Session creation also inserts one exact `SESSION_LAZY` scope in `IDLE` at epoch zero. Registry-v7 publication
installs one immutable deployment-owned sandbox profile and an immutable selector on
`platform_authority_state(singleton = 1)`; the Alpha has no profile-rotation API. The fresh initializer inserts
the profile before the singleton in its one outer transaction; a singleton-birth guard rejects any second or
post-publication profile INSERT, and immutable/retained plus selector guards reject every rewrite. Thus
"one profile" is a database invariant, not merely one active selector. The first sandbox-bound tool
uses only the current Turn's retained lazy child and complete ordinal-zero batch, snapshots that profile plus
the exact config/Workspace/context, and persists RESTORE/INTENDED authority before external work. The caller
cannot choose an image or confinement profile. A failed Turn and child become terminal plus
`RECOVERY_REQUIRED` together; a later independent trusted recovery Admin changes it to `RECOVERING`.
This v12 profile applies only to `SESSION_LAZY` and `FAILED_RECOVERY`; FLEET routes retain their immutable
deployment-binding image. Because v12 startup receipts are Docker-specific, its sole adapter literal is
`DOCKER_PREVIEW`. Firecracker requires a newly accepted physical schema version and fresh publication rather
than a dormant literal or online profile rotation.

The lifecycle/pointer matrix is closed: `NEW`, `WARM`, `COLD`, `EXPIRED`, and `FAILED` have no route pointer;
`RESTORING` has only the exact prepared route; and `HOT`/`CAPTURING` have only the exact current
route/generation. Stable wake paths enter `RESTORING`; `FAILED -> RESTORING` is trusted recovery only.
Entering `FAILED` requires reconciled external ownership and both route pointers null.

`FAILED` is selected only when no honest stable execution classification remains **and** the closed Alpha
matrix has a rule for that cause. Initially that is only exact lazy-start recovery with its selected sealed
aggregate; other causes remain blockers. A failed attempt does not itself manufacture `FAILED`. `ARCHIVED` is solely `platform_sessions.status`, never an execution
label. One archive writer transaction requires current product status `ACTIVE` plus a quiescent execution row
in `NEW`, `COLD`, `EXPIRED`, or `FAILED`, with admission `OPEN`, all route/owner pointers null, and no
nonterminal mutation. Because the current claim schema has no structural affected-Session relation, the
Internal Alpha locks the actual `platform_authority_state(singleton = 1)` row first and rejects archive while any scope claim is
RUNNING; it does not invent targeted membership from opaque request bytes. A later
`fleet_scope_claim_affected_sessions` table may safely relax this only when old accepted plus requested-target
membership is atomically retained. Archive cannot cancel the old-retired/new-not-yet-intended rotate window.
It then changes product status only. Every Turn, ordinary or claim-owned Admin, and
route/lifecycle admission requires `platform_sessions.status = 'ACTIVE'` in the same writer transaction as
its authority mutation. The Registry archive trigger and each mutation/route/lifecycle birth trigger enforce
those predicates against raw SQL; application checks exist to return typed errors, not as the boundary.

**Decision — every pointer proves the exact parent.** The prepared route pointer has the composite Session
identity plus route id and deliberately carries no duplicate generation. The current route pointer adds the
positive generation and is all-null or all-non-null. Parent route keys use BINARY semantics. Turn and Admin
owner pointers have deferred exact composite foreign keys to the unified mutation table, allowing the
accepted owner-first/row-second birth inside one transaction; mutation-side triggers, rather than impossible
pre-parent owner triggers, enforce kind, purpose, phase, and status. The nullable
last-lifecycle-reconciliation selector likewise has a deferred exact Session-scoped FK and a boundary-only
selector-chain guard. Transcript and Workspace each have an
immutable retained same-database version-proof row. The Session's non-null version always foreign-keys that
proof, a non-null pointer adds its exact Session-scoped composite FK, and a trigger compares nullable pointers
with `IS` so SQLite `MATCH SIMPLE` cannot bypass equality. Transcript proofs point to exact retained entries;
`PRESENT` Workspace proofs point to exact retained candidates, while `ABSENT`/`EXPIRED` proofs require null.
Creation inserts version-zero/null-pointer genesis proofs first; later publication inserts the entry or
candidate, then its proof, then CASes the current Session pointer/version. Proof rows are immutable history,
not a second mutable current authority. Required parent tuples are explicit BINARY UNIQUE keys; partial-null
and cross-Session substitutions are schema-invalid.

In particular, the unified mutation table exposes BINARY
`UNIQUE (org_id, agent_id, session_id, turn_id)` as the exact owner-pointer parent. A global mutation-id
primary key alone is not the declared proof of Session ownership.

Each proof table has unconditional named `BEFORE UPDATE` immutability and `BEFORE DELETE` retention guards.
Decision #40 later supersedes this narrow physical guard inventory with one `BEFORE INSERT` `no_replace`
guard per table: occupied-primary-key REPLACE and conflict-update INSERT forms no longer depend on recursive
DELETE-trigger dispatch. Mandatory recursive triggers remain a whole-database invariant, and non-current
history is not less protected than the current proof.

Proof birth is equally closed. Transcript genesis is version zero/null with null publisher; every later proof
is exactly the current version plus one, stores an exact composite FK to the current COMMITTING Turn, and
names that Turn's retained committed chain tip. Workspace genesis is version zero/null/`ABSENT` with null
publisher; every later proof is exactly current plus one, stores the current Turn or EXCLUSIVE
purpose-specific Admin publisher, and either names that owner's exact `READY` candidate as `PRESENT` or has
a null pointer as `ABSENT`/`EXPIRED`. In the PSE selector UPDATE, the selector reverse guard requires that
publisher to equal `OLD.current_turn_id` or `OLD.current_admin_operation_id`, so clearing the owner in the
same statement remains legal while an unselected proof cannot be adopted later. Every Transcript row has immutable identity, parent,
sequence, attribution, and payload from birth; visibility moves only `PENDING -> COMMITTED | ABORTED`, terminal
visibility is frozen, and all entries are retained. A selected Workspace candidate cannot leave `READY`
until a newer exact proof detaches it. Current reads use only the exact proof version selected by
`platform_session_execution`, never `MAX`, recency, or candidate state.

**Decision #41 revision (2026-08-10).** A non-genesis Transcript proof may be published by either the exact
current COMMITTING Turn or the exact current EXCLUSIVE `TREE_NAVIGATION` Admin. Its head is that publisher's
last physical committed entry event across its validated complete Action-attempt publication set; it is not
the replay-derived semantic leaf. Entry attribution, retry identity, mutation-local order, and immutable
payload shape follow #41's ownerless Action plus physical-attempt model rather than a duplicated per-entry
author column or the older entry-only sequence sketch. Proof immutability, exact-current selection, and the
version-plus-one rule from #37 remain unchanged.

Entering or leaving Session `FAILED` changes the nullable
`last_lifecycle_reconciliation_id` to a Session-scoped immutable retained
`platform_session_lifecycle_reconciliations` aggregate whose id is the publisher Admin mutation id. The
aggregate freezes previous selector, source/target lifecycle and row versions, the one closed reason, ordered
ref count, and evidence digest. Its child table has a central `(Session,reconciliation,ordinal)` namespace;
each row selects one real typed Session-scoped FK arm. Aggregate birth seals the refs and validates their
bidirectional exact-set equality with the complete affected/evidence universe derived from retained
authority. A count, hash, one operation pointer, future version, `MAX`, or unselected proof cannot stand in
for that set. Ref order is a closed kind rank plus BINARY parent key, and the domain-separated canonical digest
covers the immutable boundary header and every ordered typed ref. `RESTORING -> FAILED` accepts only terminal
reconciled effect evidence; `FAILED -> RESTORING` instead intentionally records the RUNNING trusted recovery
and its initial non-current INTENDED/RESTORE graph before external work. The ref field is therefore
`observed_state`, not a falsely universal terminal-state field.

The Alpha's exact matrix is only `SESSION_LAZY_RECOVERY: RESTORING -> FAILED` with
`SESSION_LAZY_NO_HONEST_SOURCE`, and trusted `RESTORE: FAILED -> RESTORING` with
`TRUSTED_RECOVERY_SOURCE_ACCEPTED`. Every other theory remains a typed blocker. Entry clears route/Admin
authority and the aggregate's final INSERT terminalizes the displaced Admin in the same transaction; exit
retains its takeover-capable recovery Admin through RESTORING. `FAILED` requires both route pointers null and
exact reconciliation of any external owner. A Turn may terminalize itself and release ownership, but cannot
classify either boundary.

The PSE selector has a deferred exact FK, so selector-first without a later aggregate fails at COMMIT. The
aggregate birth trigger refuses an id not already selected by the exact target Session state/version; refs
cannot be appended after the aggregate exists. This avoids both an unproved Session edge and an immutable
future-proof row that permanently occupies a version. Admin mutations freeze `expected_lifecycle_state` and
`expected_previous_reconciliation_id` in addition to row version, and one Admin may publish at most one edge
because aggregate id equals Admin id.

**Decision #45 revision — FAILED recovery is recovery-first, not mutation-first.** This explicitly supersedes
the earlier §5.0B ordering. Under the common lock order—global authority, exact `SESSION_LAZY` scope, product
Session, PSE, selected reconciliation, then existing configuration/profile/Workspace parents—the one
admission transaction is exactly:

```text
PSE CAS -> Scope CAS -> Recovery R -> Route G -> Batch B seal -> Startup S
        -> Admin mutation M -> Workspace restore W -> COMMIT
```

The exact admission pre-state first requires the product Session to be `ACTIVE`. The PSE CAS proves
`FAILED + OPEN`, no owner or route, the selected reconciliation, expected row version, and next generation;
it changes admission to `DRAINING`, selects M, and allocates the generation. The scope CAS
proves exact `SESSION_LAZY + IDLE`, advances its epoch once, changes it to `PREPARING`, and selects B. R is
then inserted while its named Admin M is provably absent. R freezes the exact pre/post PSE and scope snapshots,
M/B/G/S/W identities, C, sandbox profile, source reconciliation/proof, Workspace source/context, first
creator attribution, owner epoch/deployment/lease/verifier/deadline, and immutable request digest.

G is the single ordinal-zero, non-current PREPARED Session-local route and carries the exact recovery-local C;
B is inserted after G as the declared-one-member completeness seal; S is its exact INTENDED startup. M is
then inserted as service-only `ADMIN + EXCLUSIVE + RESTORE + RUNNING` with the exact R/B/G/S parent graph and
post-CAS PSE snapshot. W is inserted last as the exact RUNNING RESTORE over M/R/B/G/S and the frozen source.
Cycles use explicit deferred forward FKs; reverse child/owner guards and all-null/all-non-null selector checks
make omission, partial tuples, alternate Sessions, configurations, generations, ordinals, profiles, or owners
fail at statement time or COMMIT. In particular, R has at most one row per exact Session/Admin, its birth
requires M absent, and M birth refuses a standalone FAILED `RESTORE` without the selected R graph.

No FAILED-recovery selector or binding table is added. `PSE -> M <- unique R` is the canonical selection
relation; duplicating it would create a second nullable current authority. Rollback before COMMIT leaves no
graph and permits no external effect. This admission commit leaves the graph non-current; the existing exact
selector-first `FAILED -> RESTORING` reconciliation boundary must commit next. Restore/startup effects begin
only after that boundary has a known COMMIT or exact-complete reopen. An unknown admission or boundary COMMIT
is classified by the exact pre-state or complete post-state only; partial/wrong bytes fail closed. A lost
response reuses the same frozen ids. Deadline takeover keeps the same R and M, increments R's owner epoch by
exactly one, replaces R's owner deployment epoch, lease owner id, verifier, and deadline, mirrors only the new
verifier/deadline onto M, and never manufactures a new recovery graph.

The accepted route/startup child records retain their historical `workspace_revision` column suffix, but in
fresh v12 that value is copied exclusively from `platform_session_execution.workspace_version` and denotes
the exact immutable version proof. It never aliases the removed v11 Session `revision`; no compatibility
reader exists.

Workspace manifest-generation identity uses the allocator-only
`platform_workspace_generation_allocators` row, initialized to one in the Session creation transaction.
Allocation inserts one `BUILDING` candidate and advances the counter atomically; every committed value is
never reused, and no recovery path derives it with `MAX(manifest_generation)`. This allocator is not a
current selector and does not advance the Session row version.

Candidate birth must consume the exact current counter under its current capture owner, and its INSERT
advances that counter by exactly one. Named identity, monotonicity, retention, and candidate-coupling guards
reject standalone updates, skips, decrement, delete/reinsert, REPLACE, and UPSERT. The retained candidate or
tombstone proves every consumed committed value.

`row_version` is the only Session CAS. Every real lifecycle, admission, route, generation-allocation, owner,
Transcript, Workspace, last-lifecycle-reconciliation selector, cwd, or agent-env change advances it exactly
once in the same statement.
`updated_at_ms` is audit-only and becomes
`max(OLD.updated_at_ms, authority_database_now_ms)` on that real change; it is never a lease, ordering token,
or CAS. With unchanged authority payload, neither field may change; with changed payload, row version is
exactly old plus one. Standalone, decrementing, or jumping row-version writes and timestamp-only writes are
invalid. A `next_generation` allocation is a payload change and carries the same single version bump.

**Decision — cwd and agent env are bounded committed Session context.** They are stored directly on
`platform_session_execution` because a separately writable record would create a second conflicting Session
authority. Cwd is byte-preserving UTF-8 of 1 through 4,096 bytes, contains no NUL, performs no Unicode
normalization, and is `/workspace` or a canonical descendant with no empty, `.`, or `..` segment. Agent env
is UTF-8 JSON of at most 65,536 bytes and 256 entries: a flat object from keys matching
`[A-Za-z_][A-Za-z0-9_]*` to Unicode-scalar string values, bytewise-sorted, without duplicate keys, NUL, or
insignificant whitespace, using the frozen minimal escapes. The trusted `canonicalSessionContextV1` codec
rejects invalid UTF-8 and lone surrogates. SQLite JSON1/triggers are a necessary structural backstop for
storage class, byte bounds, object shape, entry count, key grammar, string values, decoded NUL, duplicate key
bytes, path shape, and owner/CAS state. They do not prove valid UTF-8, Unicode-scalar values, key order,
insignificant whitespace, the frozen escaping, or digest correspondence. The trusted writer, every
operational reader, and exact-complete reopen verification own those byte-level properties and fail closed;
they are mandatory publication/use gates rather than optional defence in depth. Structurally valid but
noncanonical JSON may pass the SQL backstop and still may not be published or used. Only successful `finishTurn` checkpoint
publication by the current Turn, or terminal publication by the current EXCLUSIVE `WORKSPACE_CAPTURE` Admin
mutation, may replace these fields; it bumps `row_version` in the same statement, and stale or failed work
leaves the prior values. The daemon environment and current control-plane credential projection are not
automatically stored. The Alpha exposes no tenant-visible provider/platform credential. Future projection is
rebuilt at materialization and takes precedence over a same-name agent value, but any capability exposed to
tenant code is copyable; capture is not a credential non-persistence guarantee.

The raw-byte reader accepts only genuine `Uint8Array` views whose prototype is exactly local
`Uint8Array.prototype` or `Buffer.prototype` and whose backing is a fixed-length, non-shared `ArrayBuffer`.
`SharedArrayBuffer` and resizable `ArrayBuffer` backing are rejected before byte inspection; neither SQLite
driver emits them. The prototype check is an accepted-shape check, not an unforgeable realm identity proof:
a genuine foreign-realm fixed view deliberately rebased to an accepted prototype still satisfies this byte-
source boundary. The backing check uses the native ArrayBuffer brand plus captured TypedArray/ArrayBuffer
intrinsic getters rather than caller-visible `buffer` or `resizable` properties, so spoofed getters cannot
widen the accepted boundary.

A one-shot shell `cd` or `export` is process-local and does not create durable Session state. Explicit Runtime
`setSessionCwd`/`setSessionEnv`/`unsetSessionEnv` actions require the current Turn, update only its validated
in-memory candidate, and are recorded in the pending Transcript; successful `finishTurn` supplies the
complete canonical context and retains its digest for idempotency. Abort or stale finish discards it. An
EXCLUSIVE `WORKSPACE_CAPTURE` may publish only the exact Runtime context frozen by that operation, never
arbitrary caller values.

A cwd-changing Turn is valid only on an exact current route/generation and forces a post-context-freeze
`READY` Workspace capture containing that canonical directory, even below the ordinary capture threshold.
Finish revalidates directory type at the quiescent point and publishes cwd plus that manifest together, so
the committed cwd remains valid after host-loss restore.

The context digest is lowercase hexadecimal SHA-256 over the frozen domain
`ASCII("agent-platform/session-context/v1") || 0x00 || u32be(cwd_utf8_length) || cwd_utf8 ||
u32be(agent_env_json_utf8_length) || agent_env_json_utf8`. The final unified mutation table stores it in the
terminal-only `committed_context_digest`: committed Turns and committed `WORKSPACE_CAPTURE` publications
require it, every other outcome/purpose keeps it null, and terminal immutability prevents rewrite. Replay
compares the stored terminal digest, never context later read from the Session row.

The final caller-owned mutation state machine has named monotonic-status, terminal-field, context-digest,
and unconditional-retention guards. Only Turn `COMMITTING -> COMMITTED` and EXCLUSIVE
`WORKSPACE_CAPTURE RUNNING -> COMMITTED` may set the digest from null; every terminal row/digest is immutable,
and DELETE, REPLACE, or UPSERT cannot resurrect or rewrite it. Fresh Alpha retains every mutation row. Any
future audit archival/GC is a separate accepted protocol, not compatibility behavior hidden in v12.

**Decision — one initializer is the only publisher.** `initializeControlPlaneV12` alone may create/harden
the path, choose WAL, install Registry v7, the final Session seam, every caller-owned authority object, the
frozen structural fragments, settings, secret verifiers, and seed rows. After acquiring
`BEGIN IMMEDIATE` and rechecking state, it accepts only an exact empty database or an exact completed v7/v12
database with matching secret verifiers. Exact completion is an assertion-only idempotent success. Registry
v6, authority v11, Registry-only, marker-only, partial v12, mixed/historical marker sets, unknown components,
and marker-correct schema drift are rejected without ALTER, repair, or compatibility code.

**Decision — the publication catalog and structural proof are global, not Registry-owned.** The final
`platform_schema_migrations` table belongs to the initializer's global schema fragment. Registry-v7 neither
creates nor migrates it. The catalog admits only one retained immutable row for `registry:7` and one for
`route-turn-authority:12`; its component key prevents historical/current version coexistence. Marker order
and publication phase remain properties of the one outer publication protocol, not permissions delegated to
ordinary Registry code.

Registry-v7 preserves the existing opaque platform-id domains and their bytes exactly: `agt_`, `ses_`,
`aud_`, `act_`, `was_`, `asn_`, `paa_`, `trc_`, `tmv_`, and `skv_`, each followed by exactly 22 base64url
characters. It does not lowercase those ids. Every originating Registry-v7 fixed id and bare/full SHA-256
digest uses exact UTF-8 byte length, explicit NUL rejection, and its structural character check in SQLite;
an exact one-hop FK may carry an already checked value. Organization, issuer, application, conversation,
subject, service-principal, and other deliberately opaque external text are not reclassified as platform ids.

For those deliberately opaque text fields, SQLite DDL proves only `TEXT` storage, stored-byte bounds, and
NUL absence. SQLite can retain malformed UTF-8 in `TEXT`, and JSON1 syntax acceptance does not repair that
gap. The fixed platform-id and digest fields remain structurally ASCII because their closed character checks
reject every non-ASCII byte. Before operational Registry-v7 cutover, every trusted writer must reject lone
surrogates and encode well-formed UTF-8, while every trusted reader and exact-complete reopen must obtain the
original bytes (for example with `CAST(column AS BLOB)`) and use a fatal UTF-8 decoder before treating opaque
text or JSON as identity, policy, or semantic input. JSON1 plus stored-byte limits are only a syntax/size
backstop; canonical object shape and digest correspondence remain trusted-codec assertions. The markerless
core fragment is not production evidence until those writer/read/reopen gates exist.

An immutable Tool or Skill asset is born only after its child content already exists in the same transaction.
The parent INSERT proves the exact child count and total stored bytes; Skill ordinals must be the contiguous
range `0..file_count-1`. Once the parent exists, parent and children are sealed and retained, so an incomplete
parent can never commit and become impossible to repair. Each configuration may reference at most 128 assets
of each kind, represented by ordinals `0..127`; ordering, canonical manifest/Skill semantics, and digest
correspondence remain trusted-codec responsibilities.

**Decision #45 revision — Registry configuration is itself the resolution seal.** Fresh v12 adds exact Tool
and Skill reference counts plus `resolved_bundle_digest` to the immutable configuration parent. Trusted
publication inserts the ordered references first and the configuration parent last; parent birth requires
each declared count, kind, and contiguous ordinal set to equal the complete child set. There is no separate
configuration-resolution proof table. The exact BINARY execution identity is
`C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`. Canonical Registry
configuration/reference bytes remain the sole source; trusted publication, every operational read, and
exact-complete reopen reconstruct the resolved projection and byte-compare its digest rather than accepting
a second caller-supplied authority.

Fleet binding publication similarly inserts a complete ordered `fleet_deployment_binding_members` projection
before its retained binding parent completeness seal. Every member resolves one exact Session and C. The
parent's declared count and canonical retained binding bytes must reconstruct exactly to the member set;
projection rows are queryable proof, never editable content authority. A FLEET route carries the all-non-null
binding pointer triple plus member ordinal, while `SESSION_LAZY` and `FAILED_RECOVERY` carry all of those
fields null and instead resolve an exact Session-local owner relation containing the same C. Every route's
exact parent key includes Session, route id, generation, sandbox instance, deployment epoch, and C. Partial
nullable selectors, a route with no configuration owner, and a binding/member mismatch are invalid.

The unified mutation root records immutable source/admission C only. `CONFIG_RELOAD` and `ROUTE_REPLACE`
place any target C exclusively on their retained purpose-specific transition parent; a generic mutation has
no target-C columns and cannot select a new configuration by itself. Fresh v12 stores no
`config_revision`; a human display label may be derived from version plus digest, but it is neither persisted
authority nor a digest input. Binding v3 and every old configuration/binding/request/result digest domain and
golden are superseded by the versioned #45 domains and full reprovision, with no dual read or fallback.

Registry-v7 omits `registry_schema_fingerprint` entirely. A value stored by the database being inspected
cannot authorize that same database. The compile-time global object manifest plus explicit initial/current
row assertions is the sole schema authority; it compares every object and independently closes the NOCASE
namespace. There is no compatibility read of the v6 fingerprint setting.

Its required trusted `sandboxProfileSeed` supplies only one exact Docker-preview digest-pinned image and
finite resource-limit integers; the closed v1 network/guest contract is derived rather than accepted as
free-form JSON. The image uses an explicit lowercase DNS registry, an optional canonical port, a Docker
Distribution lowercase repository path, and an exact SHA-256 digest. Its name is bounded to 255 bytes;
implicit/default registries, raw IP literals, tags, and noncanonical path or port spellings are rejected. The
registry hostname and optional port identify only the OCI image source contacted by trusted deployment-side
image resolution/pull code when materializing a sandbox. They are not the Agent Registry database address,
the control-plane HTTP listener, the guest endpoint, or a tenant-egress destination. A separate
`freshCreationAttribution` supplies service principal, trace, and reason and is
required only for an exact-empty publication. The domain-separated `canonicalSandboxProfileV1` codec derives
all component digests, the profile digest, and `sbp_<digest>` id without attribution. Fresh publication
inserts exactly one immutable profile, its attribution, and the singleton selector. Exact-completion reopen
must match the recomputed semantic seed and validate the stored attribution shape, but does not require or
compare a new trace/reason and performs no write. A different semantic seed fails as configuration conflict.
The Alpha has no update/rotation/repair branch.

**Decision #45 revision — the deployment service namespace is one sealed attribution seed.** The initializer
accepts exactly one trusted deployment-global `service_principal_id` and publishes exactly one row in
`platform_service_principals`. The parent has no organization, status, role, credential, display name,
revocation epoch, or mutable metadata; its opaque BINARY-collated TEXT id is 1..1,024 bytes of well-formed UTF-8 with no
NUL or normalization. The row is seeded only during exact-empty publication, compared byte-for-byte on
completed reopen, inserted before every Registry consumer, and sealed immutable/retained/no-replace against
all later inserts by the `registry:7` marker.

Every fresh-v12 field that semantically claims a service principal—including Admin mutations, recovery,
cleanup, orphan handling, deployment-binding audit attribution, Registry audit creators, and sandbox-profile
creation attribution—has an immediate exact FK to that parent. A TURN has no service principal. Runtime
producer evidence is deliberately separate: `producer_service_identity` continues to resolve its own
producer-evidence parent and is not a service-principal namespace alias. Parent-row existence proves only a
known attribution spelling. It authenticates nobody, grants no role, and is never an owner/deployment fence;
trusted factory-owned service context plus the existing deployment, scope, recovery-owner, and lease checks
remain the authorization boundary.

Secure path creation and connection setup precede the transaction because SQLite cannot change journal mode
or `synchronous` inside it. After enabling constraint PRAGMAs, a read-only preflight may switch to WAL only an
exact eligible empty header; a completed non-WAL database is rejected, not repaired. The initializer sets
`synchronous = FULL`, reads every required value back, then acquires `BEGIN IMMEDIATE` and repeats the full
state decision under the writer lock. No application object, seed, or marker is written before that outer
transaction. Exact emptiness includes no main/TEMP/attached application schema, zero schema/user/application
cookies, zero freelist, 4,096-byte pages, UTF-8, no auto-vacuum, and either zero pages before first WAL setup
or exactly one header page after a rolled-back initializer. An empty-looking create/drop residue is not fresh.
Only the exact `ZERO_PAGE` classification may issue `PRAGMA journal_mode = WAL`. Every retry round first
revalidates the path fingerprint, proves the connection is outside a transaction, performs the full read-only
physical classification, and reads journal mode directly. SQLite `BUSY`/`LOCKED` code families and a normal
non-WAL assignment result for `ZERO_PAGE` share one monotonic five-second budget with ten-millisecond retry
spacing. At the deadline, one final read-only classification may accept convergence if a peer already selected
WAL, but no further WAL assignment is allowed. `ROLLED_BACK_HEADER` with direct non-WAL mode and `NONEMPTY`
with non-WAL mode reject immediately without repair; exhausted contention is typed
`CONTENDED_WAL_PREFLIGHT`. A synchronous SQLite call cannot be interrupted, so five seconds bounds the retry
decision between attempts, not the wall time of an individual SQLite call.

This classify-then-journal assignment is not an atomic SQLite operation. Its authority argument therefore
depends on every writer obeying the one-initializer/existing-only-opener closure; a foreign same-uid writer
that changes the database between classification and assignment is outside this slice's evidence and the
global publisher/opener closure remains a production gate. The markerless bootstrap also does not promise
that every concurrent contender succeeds while the exclusive creator is between `O_CREAT` and descriptor-only
`fchmod`; the checked extreme-umask schedule requires that contender to fail closed, the winner to harden
successfully, and a later full retry to succeed.
`[U]` The concrete initializer must define ownership of mode-0700 parent creation and the production
retry/disposition mapping for that fail-closed result and `CONTENDED_WAL_PREFLIGHT`; `INSECURE_STATE_PATH`
must not be treated as generically retryable.

The one outer transaction writes `('registry', 7, db_time)` only after all schema and seed writes. It then
proves the compile-time global manifest, exact initial data and connection PRAGMAs, empty TEMP and attached
schemas, exact main-schema closure, empty `foreign_key_check`, and `quick_check = ok`. It finally writes
`('route-turn-authority', 12, db_time)` as the last authority write, performs only read-only marker
verification, and commits. The visible published state has exactly those two component/version rows; using
`MAX(version)` or accepting old and new rows together is forbidden. A database-stored fingerprint cannot
authorize itself, and no total object count is frozen until all caller-owned DDL is final.

Every fragment installer must enter and return with the outer transaction still active. It may use only
subordinate SAVEPOINTs and may not issue an outer transaction command, VACUUM, journal/synchronous change, or
implicit transaction-ending statement; releasing a SAVEPOINT publishes nothing.

The compile-time manifest uses BINARY equality for each object's type/name/target/normalized SQL and a
separate NOCASE namespace-closure pass. Fresh publication asserts exact initial rows and initial
`sqlite_sequence`; completed idempotent inspection permits validated business data and corresponding sequence
growth while still asserting exact schema, markers, settings, verifiers, singletons, constraints, FK/integrity
checks, and nonnegative INTEGER marker times ordered Registry before authority.

At the pre-authority-marker assertion, the migration row set is exactly `{registry: 7}` and every other seed
is checked separately. After the final insert, the marker set is exactly `{registry: 7,
route-turn-authority: 12}`. “Exact initial data” does not conflate those two transaction snapshots.

Any failure before COMMIT attempts rollback and closes. A lost response after successful COMMIT reopens as
exact completion; if COMMIT's result itself is unknown, recovery may assert only that reopen yields exact
empty or exact completion, never a partial schema. This promises logical atomicity, not disappearance of
filesystem artifacts: a mode-0600 empty SQLite file, header, WAL, or SHM may remain and is never deleted by
the failure path. A retry first classifies exact emptiness or completion under the lock. Concurrent
initializers recheck under the writer lock; one publishes and a matching waiter asserts idempotent success,
while mismatched secrets fail. Every
Web, Runtime, Administration, authority, binding, rotate, and backup opener is existing-only and exact-schema
only. Missing, non-WAL, partial, or drifted databases fail closed without creating the directory/main DB,
migrating, repairing, chmodding, or changing journal mode. Live writers use URI `mode=rw` or equivalent
READWRITE-without-CREATE flags and set/verify FULL before transactions; readers and online backup verify live
WAL. SQLite-managed WAL/SHM sidecars and checkpoints of already committed bytes are permitted physical
mechanics, not logical repair. Staged offline restore retains its separate existing-only image contract and
cannot create schema/markers or initialize.

**Why.** The Session row is where product status, route ownership, mutation ownership, Transcript/Workspace
publication, and resumed working context meet. One row version and exact parents make those facts composable;
one publication root prevents individually correct fragments from being mistaken for a usable database.

**Evidence boundary.** `[U]` This freezes the target. Registry v7 DDL, the global manifest, the initializer,
existing-only openers, application CAS methods, lifecycle APIs, crash/race/red-control matrices, and an exact
Fable 5/high review must pass before Stage 4 or O12 receives implementation credit.

---

## 38. The fresh-v12 publisher alone uses a pinned statement-readonly SQLite driver — ACCEPTED

**Context.** Decision #37 requires the authority-v12 marker to be the final write before COMMIT and requires
every statement prepared after that marker to prove `sqlite3_stmt_readonly = true` before execution. `[V]`
Measured on 2026-08-07 with the repository's Node v24.15.0: `node:sqlite`'s `StatementSync` exposes no
readonly classification. The pinned `better-sqlite3` 13.0.3 binding exposes `Statement.readonly` directly
from `sqlite3_stmt_readonly`. The two bindings currently bundle different SQLite engines: 3.51.3 and 3.53.4
respectively. A same-version assumption is therefore already false.

**Decision.** `initializeControlPlaneV12` and its exact-complete reopen own one pinned
`better-sqlite3` publication connection. Every Web, Runtime, Administration, route-authority, binding,
rotate, live-reader, online-backup, and staged-restore operational path remains on `node:sqlite`. This is a
closed sequential handoff, not permission for two driver families to perform normal service writes at the
same time:

1. the initializer's secure bootstrap exclusively creates or validates the mode-0600 database path;
2. `better-sqlite3` opens that already existing file with `fileMustExist: true`;
3. trusted publisher code manually owns the only outer `BEGIN IMMEDIATE`, COMMIT, and rollback decision;
4. the final marker is executed through a one-shot write capability; after it succeeds, `exec`, `pragma`,
   cached statements, UDFs, extensions, virtual tables, and every other write-capable surface are absent;
5. each final-verification statement is newly prepared, checked for `readonly === true`, and only then
   executed;
6. the publication connection closes before an operational `node:sqlite` opener is allowed to run; and
7. completed reopen is assertion-only and closes with zero logical writes.

The publisher does not use `better-sqlite3`'s transaction helper because #37 owns the exact transaction and
unknown-COMMIT semantics. It does not register functions or extensions: SQLite's readonly classifier covers
direct database changes, not arbitrary side effects hidden behind application-defined SQL functions.
The configured-connection handle is an internal ownership protocol between trusted initializer modules, not
a JavaScript affine-type claim: adoption cannot revoke a raw `Database` alias retained by its caller. The
concrete initializer must therefore open, configure, adopt, and immediately publish in one trusted scope;
its fixed plan and hooks never capture or receive that raw alias. A no-SQL disposer closes a genuine handle
if an exception occurs after successful adoption but before the kernel consumes it; finally-disposal after
consumption is idempotent. The kernel rechecks the connection contract after adoption and immediately before
`BEGIN IMMEDIATE`, while runtime-private SQL facades expose no Engine, connection, statement, PRAGMA, or
transaction capability to plan callbacks.

Because the bundled SQLite versions differ, compatibility is a behaviour gate rather than a version-equality
check. Production acceptance requires a cross-driver test that invokes the concrete initializer to publish
and close, opens and mutates only through the existing `node:sqlite` authority contract, closes, and then
invokes the initializer's exact-complete zero-write reopen. The current generic foundation instead uses
deliberately non-production demo objects to pin WAL/FULL, the constraint/trust PRAGMAs, STRICT tables,
foreign keys, recursive triggers, CHECK, JSON, bidirectional BLOB and bounded INTEGER behaviour, and an exact
frozen-read handoff. Required compile capabilities are asserted individually; unrelated compile-option or
patch-version equality is not an invariant.

**Why.** This is the smallest mechanism that preserves #37 literally. Moving every operational authority
path to a native addon would reopen backup, defensive-mode, authorizer, error-taxonomy, integer/BLOB, and
failure-recovery evidence far beyond the initializer. Keeping only `node:sqlite` would require replacing the
accepted per-statement readonly proof with a wrapper/authorizer theory already shown unable to classify a
previously prepared cached statement after a phase switch.

**Evidence boundary.** `[V]` The exact dependency versions are pinned. Local probes record the SQLite
versions exposed by the two drivers in the observed run; version equality is neither required nor treated as
evidence. The generic foundation gates exercise read/write classification, authority-critical behaviour
under both drivers, closed sequential demo handoff, existing-file refusal, connection-contract enforcement,
empty-TEMP/attachment closure, atomic rollback, final-marker capability sealing, and COMMIT/cleanup outcome
classification over deliberately non-production demo objects. `[U]` No Registry-v7 schema, authority-v12
global manifest, concrete initializer, production seed/verifier, or real marker has passed yet. This decision
and its foundation do not grant Stage 4 or O12 implementation credit.

---

## 39. The Session-execution seam is a five-object local fragment; binding closes explicit Session birth — ACCEPTED

**Context.** Decision #37 freezes the final 20-column `platform_session_execution` row and requires every
committed product Session to have genesis Transcript/Workspace proofs, one execution row, one
`SESSION_LAZY` scope, and one Workspace-generation allocator. It does not assign those objects to one
installer or say where the complete creation graph is proved. Most of their parent tables are not yet final,
so a trigger that joins the complete graph from the first local fragment would either depend on fixture-shaped
tables or pretend that an incomplete authority composition is usable. The narrower Transcript/Workspace
version-proof keys and nullable head/manifest relations are already frozen by #37; the local shape triggers
may compare only those exact parent-key interfaces and do not inspect Transcript-entry visibility, Workspace
state/candidate, mutation, scope, or audit authority.

**Decision — the local seam owns exactly five explicit objects.** The markerless
`session-execution-v12-schema` publication fragment owns, in this exact order:

1. the STRICT `platform_session_execution` table with the exact 20 columns and order from #37;
2. `platform_session_execution_birth_shape`;
3. `platform_session_execution_update_shape`;
4. `platform_session_execution_no_replace`; and
5. `platform_session_execution_retained`.

It owns no marker, settings, seed, product writer, compatibility view, old-column alias, proof parent, route
parent, mutation parent, reconciliation parent, scope, allocator, cross-authority late guard, global
manifest, or initializer. Its exact assertion is installation-phase evidence only and must run before a
later fragment attaches triggers to this table. The final compile-time global manifest remains the only
completed-database schema authority.

The table carries exactly ten outgoing foreign keys: one to `platform_sessions`, two to the literal route
parent `route_generations`, two to `mutations`, two to `platform_session_transcript_versions`, two to
`platform_session_workspace_versions`, and one to
`platform_session_lifecycle_reconciliations`. None declares `ON DELETE`, `ON UPDATE`, or `MATCH`; SQLite's
default no-action update/delete behaviour is intentional because every authority parent has its own
retention/immutability contract, and this child never cascades authority. The product Session, route, and
proof parents precede their selectors, so those seven foreign keys omit a deferrability clause and use
ordinary immediate enforcement. Only the two Turn/Admin owner foreign keys and the
lifecycle-reconciliation selector carry `DEFERRABLE INITIALLY DEFERRED`. There is no extra table-level
`UNIQUE`, explicit index, generated column, schema default, compatibility column, or hidden `rowid`: the
table is `STRICT, WITHOUT ROWID`. Parent tables may be
absent while SQLite installs this markerless fragment; that installability is not evidence that a Session
row can be created or that authority v12 is complete.

The birth trigger accepts only the exact fresh values frozen by #37, requires both Transcript and Workspace
version-zero/null selectors to match their exact same-Session proofs with nullable `IS`, and requires
`updated_at_ms` to equal
`CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)` evaluated in that same INSERT statement. There
are no schema defaults from which a caller can inherit or override placement state. The update trigger freezes the three
identity columns; enforces one `row_version` increment and
`max(OLD.updated_at_ms, authority_database_now_ms)` for every changed authority payload; freezes both fields
for an unchanged payload; prevents `next_generation` reuse and Transcript/Workspace version rollback; and
requires the lifecycle-reconciliation
selector to change exactly on the only local FAILED-boundary shapes, `RESTORING -> FAILED` and
`FAILED -> RESTORING`, requires the newly selected reconciliation id to remain non-null on both edges,
rejects every other entry/exit label pair, and otherwise keeps the selector unchanged. It also owns
the SQLite structural backstop for bounded canonical cwd shape and flat, bounded, ASCII-keyed, string-valued,
decoded-NUL-free, duplicate-key-free Agent environment JSON. A lazy `CASE` proves object shape without
evaluating JSON1 on malformed input and skips the bounded JSON1 scan when the env bytes are unchanged. Birth
and update both compare the exact nullable Transcript head and Workspace manifest selectors to their
same-Session version proofs with `IS`, closing both `MATCH SIMPLE` null bypasses without adding a sixth schema
object. The SQL backstop does not
claim key order, insignificant whitespace, well-formed UTF-8, Unicode scalars, the frozen escaping, or
codec/digest correspondence; trusted writer, reader, and exact-complete reopen gates must prove those before
publication or use.

`[R]` The first accepted implementation attempted to prove key order by rebuilding the object with
`json_group_object(... ORDER BY CAST(key AS BLOB))` and comparing bytes. That froze SQLite's serializer, not
`canonicalSessionContextV1`: SQLite emits short escapes such as `\n` for U+000A while the frozen codec emits
lowercase `\u000a`. It therefore rejected correct codec bytes, accepted bytes the trusted reader must reject,
and still admitted malformed UTF-8 that round-tripped through JSON1. The rebuild was removed rather than
changing the frozen codec or adding a second raw-byte parser in trigger SQL.

This local shape trigger intentionally does not prove that a newly current route/generation came from the
exact prepared retained activation graph, nor that a lifecycle reconciliation id was never selected earlier.
Those are not numeric/reuse heuristics: the final route activation/transition guard must prove the prepared
route graph, and `platform_session_lifecycle_reconciliation_selector_chain` plus aggregate birth must prove
the exact previous selector, Admin, row-version, and seal order. The authority-v12 marker cannot publish
until both guards are installed and globally asserted.

The no-replace and retention triggers make the row a retained logical identity. Mandatory
`recursive_triggers = ON` also makes every REPLACE-family implicit delete reach the retention guard. The
publication and operational connection contracts, not this fragment in isolation, enforce that PRAGMA.

**Decision — Session creation is explicit and binding is the last completeness gate.** Trusted Session
creation first mints every required identity and then performs one explicit transaction in this order:

```text
verified SESSION_CREATE actor assertion
  -> product platform_sessions row
  -> Transcript version-0 genesis proof
  -> Workspace version-0 ABSENT genesis proof
  -> fresh platform_session_execution row
  -> exact SESSION_LAZY scope in IDLE at epoch 0
  -> Workspace-generation allocator with next_manifest_generation = 1
  -> exact SESSION_CREATED platform audit event
  -> web_session_bindings row last
```

The verified assertion may already be retained or may be inserted earlier in the same transaction, but it
must exist before the Session INSERT that checks it. The `SESSION_CREATED` audit event names the same exact
Session, creating assertion, actor, trace, and created configuration version and is present before the final
binding gate. No trigger auto-generates a scope id, mutation id, proof identity, audit attribution, or other
identity after the fact. The existing deferred `platform_sessions -> web_session_bindings` foreign key makes
an omitted binding fail at COMMIT, while the existing binding-to-Session foreign key and Registry
creation-scope trigger require the binding to name the already-created exact ACTIVE Session and its verified
external conversation.

After every final parent table has been installed and locally asserted, a separate late-guard fragment adds
`web_session_bindings_session_authority_complete`. On binding INSERT it fails closed unless that exact
Session already has both exact genesis proofs, the exact fresh execution row, exactly one correctly shaped
`SESSION_LAZY` scope, the exact initial Workspace allocator, and the exact `SESSION_CREATED` audit event.
The audit join compares its assertion, actor, trace, and configuration version to the creating fields on that
exact Session; another Session-scoped creation assertion is not a substitute. This guard is deliberately not part of the five-object PSE fragment. All children are retained or have their
own later lifecycle authority, so the binding gate is not a substitute for child immutability, selector
exactness, archive quiescence, or product-`ACTIVE` guards.

Agent display/configuration/archive mutable-field CAS and audit attribution remain a separate decision. This
slice does not infer that policy from the already accepted Agent birth/identity guards.

**Why.** One small local fragment can prove the PSE row without creating a false mini-control-plane. One
explicit, binding-last transaction satisfies attribution-before-persistence, preserves the existing
interaction-application binding model, and gives the complete Session graph a single structural commit gate
once all real parents exist.

**Evidence boundary.** `[V]` The markerless five-object fragment, exact local assertion, rollback matrix,
cross-driver FK/timing/byte behaviour, adversarial raw-SQL controls, and standalone trusted context codec now
have checked-in local evidence. The PSE and codec gates pass 72/72 and 26/26 respectively; the generic
publication foundation now passes 178/178 after explicitly admitting only the required test files to its
closed addon allowlist. Its markerless secure-bootstrap portion proves secure path handling, eligible-empty
classification, and WAL/FULL configured-connection handoff only; it installs no schema, seed, or marker and
is not `initializeControlPlaneV12`. The PSE/codec exact corrective Opus 5/high slice review returned
`SHIP — P0:0 P1:0 P2:0 P3:0` as supplementary evidence. Mandatory current-byte Fable 5/high session
`78272889-9dde-40eb-8714-8a45f117d824`, full result `89c7449f-35f6-4f44-9495-312f9b5085b2`, returned
`PSE_CONTEXT_CODE_REVIEW — P0:0 P1:0 P2:0 P3:1 — PASS`. After the sole better-sqlite3 negative-control gap
was added to the cross-driver matrix, pinpoint result `bd589ca4-4924-484b-b2ad-c70c1fbe4b9d` returned
`PSE_CONTEXT_PINPOINT — P0:0 P1:0 P2:0 P3:0 — PASS`; 72/72, 26/26, typecheck, and diff checks remain green.
`[U]` The codec is not yet
composed into every trusted writer, operational BLOB reader, or
exact-complete reopen. Final parent schemas, route/reconciliation late guards, the binding completeness guard,
complete Session writer, global manifest, initializer, operational cutover, crash/concurrency publication
gates, and the final integrated Stage 04 review must still pass before the database or Session creation path is usable.
This local evidence grants no Stage 4 or O12 implementation credit.

---

## 40. The proof ledger is an eight-object markerless fragment with REPLACE-independent history guards — ACCEPTED

**Context.** Decision #37 freezes the logical Transcript/Workspace proof model, and #39 lets the local
Session-execution seam depend on the proof parents without owning them. Neither decision freezes the proof
ledger's standalone physical publication boundary. In particular, an immutable `BEFORE UPDATE` trigger plus
a retained `BEFORE DELETE` trigger is not sufficient protection against `INSERT OR REPLACE` when
`recursive_triggers` is accidentally off: SQLite may delete the conflicting row without running its DELETE
trigger, then insert different history at the same logical key. The production connection contract still
requires recursive triggers, but retained authority must not depend on that setting for this exact attack.
This decision supersedes #37 only for the local proof-ledger object inventory and its REPLACE defense; #37's
logical birth, ownership, selector, and completed-composition requirements remain unchanged.

**Decision — the local proof ledger owns exactly eight objects.** The markerless
`session-proof-ledger-v12-schema` fragment publishes these objects, in this exact order:

1. `platform_session_transcript_versions`;
2. `platform_session_transcript_version_immutable`;
3. `platform_session_transcript_version_retained`;
4. `platform_session_transcript_version_no_replace`;
5. `platform_session_workspace_versions`;
6. `platform_session_workspace_version_immutable`;
7. `platform_session_workspace_version_retained`; and
8. `platform_session_workspace_version_no_replace`.

These are the eight application-owned `sqlite_schema` rows with non-null SQL. SQLite-generated primary-key
and UNIQUE structures are not additional publication objects: for each `WITHOUT ROWID` table the composite
primary key is the table's storage B-tree rather than a separate auxiliary `sqlite_schema` index row, while
the pointer-inclusive UNIQUE constraint creates the sole separate auxiliary index row with SQL NULL.
`PRAGMA index_list` also reports the table-storage key with `origin = 'pk'`; that diagnostic entry does not
make it an independent index B-tree. Neither SQLite-maintained structure is separately named by this
fragment.

The installer executes the eight frozen SQL statements byte-for-byte in the declared order. The local
installed assertion has a different, deliberately narrower job: it requires the exact application-owned
name, type, target table, and normalized-SQL set. It does not reconstruct historical creation order or prove
insignificant whitespace bytes after installation. The final global manifest and initializer remain the
completed-database authority.

Its TEMP ownership guard is equally local: it covers the two owned table names, the six owned trigger names,
and TEMP objects attached to either owned table. It does not claim the four referenced parent names—
`platform_sessions`, `mutations`, `platform_transcript_entries`, or
`platform_workspace_manifest_candidates`—as local ownership and therefore does not reject a TEMP shadow
whose name matches one of those parents. That omission does not redirect these foreign keys: SQLite resolves
an FK parent in the schema containing its child, so a main proof table remains bound to its main parent rather
than a TEMP namesake. An unqualified trusted-reader query can nevertheless resolve a TEMP object first. The
final global manifest and fixed-statement trusted readers must reject all four parent-name TEMP shadows
before any authority read; that reader-side closure remains unimplemented and is not local-slice credit.

Both tables are `STRICT, WITHOUT ROWID`. Every TEXT column explicitly has `COLLATE BINARY` for the child's
own keys and comparisons; the separate parent-collation rule below still governs FK equality. The Transcript
table has exactly these columns in order:

```text
org_id TEXT COLLATE BINARY NOT NULL
agent_id TEXT COLLATE BINARY NOT NULL
session_id TEXT COLLATE BINARY NOT NULL
transcript_version INTEGER NOT NULL
committed_transcript_head TEXT COLLATE BINARY NULL
publication_mutation_id TEXT COLLATE BINARY NULL
```

Its primary key is `(org_id, agent_id, session_id, transcript_version)`, and it additionally exposes
`UNIQUE (org_id, agent_id, session_id, transcript_version, committed_transcript_head)` as the exact parent key
used by the PSE pointer-inclusive selector. Its static shape is closed to exactly two cases: version zero
with both nullable columns null, or a positive version with both columns non-null. Negative versions and a
partially populated non-genesis proof are rejected.

The Workspace table has exactly these columns in order:

```text
org_id TEXT COLLATE BINARY NOT NULL
agent_id TEXT COLLATE BINARY NOT NULL
session_id TEXT COLLATE BINARY NOT NULL
workspace_version INTEGER NOT NULL
workspace_manifest_id TEXT COLLATE BINARY NULL
workspace_state TEXT COLLATE BINARY NOT NULL  -- ABSENT | PRESENT | EXPIRED
publication_mutation_id TEXT COLLATE BINARY NULL
```

Its primary key is `(org_id, agent_id, session_id, workspace_version)`, and it additionally exposes
`UNIQUE (org_id, agent_id, session_id, workspace_version, workspace_manifest_id)` for the PSE's exact
pointer-inclusive selector. Version zero is exactly null manifest, `ABSENT`, and null publisher. Every
non-genesis row has a positive version and non-null publisher; `PRESENT` requires a non-null manifest, while
`ABSENT` and `EXPIRED` require a null manifest. No other state or partial shape exists.

Neither table has a schema default, generated column, explicit index, compatibility column, or hidden
`rowid`. Beyond each table's primary-key storage, its pointer-inclusive UNIQUE is the sole separate auxiliary
index `sqlite_schema` row. `STRICT` freezes the allowed stored classes; it is not a claim that SQLite rejects
every caller binding whose pre-affinity JavaScript or SQL type differs. Lossless affinity coercion remains
possible, so the future trusted writer must validate its inputs before executing SQL.

**Connection precondition.** This fragment operates only under Decision #36's already accepted connection
invariant: `foreign_keys = 1`, `recursive_triggers = 1`, `ignore_check_constraints = 0`, and
`defer_foreign_keys = 0`. It neither configures those values nor makes an unsafe connection acceptable.
Foreign-key enforcement depends on `foreign_keys`; static-shape enforcement depends on
`ignore_check_constraints`; and statement-immediate parent visibility depends on `defer_foreign_keys`.
The three local trigger classes reject their named top-level DML paths independently of recursive-trigger
dispatch, but that narrow property is not arbitrary-SQL or DDL confinement and does not supersede the global
`recursive_triggers = 1` requirement. Sacrificial unsafe-PRAGMA controls deliberately demonstrate admitted
invalid rows or deferred missing-parent visibility; those outcomes are negative controls, never supported
operation.

Each table has exactly three outgoing foreign keys. All are ordinary immediate foreign keys and deliberately
omit deferrability, `MATCH`, `ON UPDATE`, and `ON DELETE`; SQLite's default `NO ACTION` behaviour on both
parent update and delete is owned by these child FK declarations. Under the accepted PRAGMAs, parent UPDATE
and DELETE attempts must be rejected rather than cascade or detach a proof. Both tables first prove
`(org_id, agent_id, session_id) -> platform_sessions(org_id, agent_id, session_id)` and prove
`(org_id, agent_id, session_id, publication_mutation_id) ->
mutations(org_id, agent_id, session_id, turn_id)`. The Transcript head additionally proves
`(org_id, agent_id, session_id, committed_transcript_head) ->
platform_transcript_entries(org_id, agent_id, session_id, entry_id)`; the Workspace manifest instead proves
`(org_id, agent_id, session_id, workspace_manifest_id) ->
platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_id)`. Nullable genesis fields
use ordinary `MATCH SIMPLE`; their allowed null combinations come from the static CHECK shape, not from a
claim that a null foreign key was evaluated.

SQLite compares a foreign-key child value using the parent key column's collation. The child's explicit
`COLLATE BINARY` is therefore necessary for its own keys but is not sufficient evidence that an FK is
byte-exact. The current local fixture/real-PSE compositions prove only the required interface with BINARY
parent candidates. Final parent DDL and the global assertion must reject any relevant parent primary/UNIQUE
key whose declared text collation is not BINARY.

The two new `platform_transcript_entries` and `platform_workspace_manifest_candidates` names are frozen
future authority interfaces, not compatibility aliases for older physical tables. SQLite may install this
fragment before those parents exist, which is useful for markerless composition, but an attempted proof-row
INSERT cannot resolve the missing parent and fails closed. Once a proof row exists, an UPDATE of that row is
rejected by `immutable` and a DELETE of that row is rejected by `retained`. This is not a claim that zero-row
DML against an empty, parentless ledger has one uniform trigger outcome: a zero-row UPDATE may complete
without firing a row trigger, while DELETE may instead fail while SQLite resolves the missing parent. Final
publication must install and globally assert the exact parent tables and their required BINARY composite
`UNIQUE` keys before any trusted writer can use the ledger.

Each `immutable` trigger rejects every UPDATE of an existing proof row. Each `retained` trigger rejects every
DELETE of an existing proof row. Each `no_replace` trigger runs `BEFORE INSERT` and rejects an already
occupied exact primary-key tuple before SQLite can dispatch conflict handling. It therefore rejects
`REPLACE`, `INSERT OR REPLACE`, and
primary-key-targeted `INSERT ... ON CONFLICT (...) DO UPDATE` at `no_replace`; direct `UPDATE` and
`UPDATE OR REPLACE` reach the unconditional immutable guard. Thus a history rewrite is rejected even if
`recursive_triggers` is off; mandatory `recursive_triggers = ON` remains a separate whole-database invariant
rather than the ledger's only protection.

**Boundary.** This fragment proves only static row shape, exact parent-key interfaces, immutability,
retention, and replacement resistance. It does not prove a non-genesis version is current plus one, that its
publisher is the current owner, that a Transcript entry is committed or the validated chain tip, or that a
Workspace candidate is `READY` and owned by the publisher. It does not install proof-birth, selector-reverse,
entry-visibility, or candidate-transition guards. It owns no marker, seed, product writer, reader, late
guard, global manifest, initializer, compatibility surface, or usability claim. Its triggers govern DML on
installed tables; they do not authorize DDL, and raw `DROP TABLE` can remove a ledger table. The final
initializer/global manifest, fixed-statement trusted roles, and absence of any tenant database surface are
required to make such DDL unreachable and detectable.

**Why.** Eight objects are sufficient to freeze the durable history container without pretending the
unfinished publication graph exists. Explicit future parent names avoid freezing fixture or v11 physical
names into v12. A primary-key pre-insert guard removes a known dependence on trigger recursion while keeping
the broader connection invariant intact.

**Evidence boundary.** `[R]` A sacrificial SQLite counterexample with `recursive_triggers = OFF` establishes
that immutable-plus-retained alone permits an `INSERT OR REPLACE` rewrite at an occupied proof key: both the
old and different-byte replacement name valid parents, so `foreign_key_check` remains empty and cannot mask
the history failure. `[V]` The markerless exact eight-object installer/assertion and its two-driver DDL/DML,
static-shape, FK, mutation, rollback, real-PSE composition, safe/unsafe-PRAGMA, parent-collation,
parent-action, DDL-boundary, and read-facade fail-closed matrix pass 37/37 locally. The final read-only Claude
Opus 5/high review returned `SHIP_PROOF_LEDGER_LOCAL — P0:0 P1:0 P2:0 P3:0`, explicitly for this markerless
local slice only. Mandatory current-byte Fable 5/high session `78272889-9dde-40eb-8714-8a45f117d824`, result
`89c7449f-35f6-4f44-9495-312f9b5085b2`, returned
`PROOF_LEDGER_CODE_REVIEW — P0:0 P1:0 P2:0 P3:0 — PASS`; follow-up result
`bd589ca4-4924-484b-b2ad-c70c1fbe4b9d` confirmed it unchanged at all zero. `[U]` The complete parent implementations; proof-birth, current-owner, entry-visibility,
and candidate-`READY` guards; four-parent TEMP-shadow rejection in the final global manifest and
fixed-statement readers; trusted writer/reader; marker, global publication, and final integrated review
remain gates. This decision grants no Stage 4, O12, Session-creation, or product-usability credit.

---

## 41. Transcript actions retain source attribution and only origin-gated pi output may publish — ACCEPTED

**Context.** Decision #37 freezes the fresh-v12 Session, mutation, proof, and final-publication authority,
while #40 freezes only the local proof-ledger container. The older entry-only Transcript prose still treats a
mutation owner plus `(turn_id, sequence)` as enough action identity and retry authority. That does not survive
the product model: one Turn may consume steering from several actors, while one logical action such as tree
navigation may produce several physical entries. Attribution duplicated independently into each entry cannot
prove that those entries form one action, and the mutation owner cannot stand in for the actor and source of
every action inside that mutation.

This decision accepts all twelve product choices in the reviewed Transcript action/entry v12 packet. It
supersedes only conflicting entry-only attribution, idempotency, navigation, and `SessionStorage` prose in
[specs/route-turn-authority.md](specs/route-turn-authority.md), especially §§2.5, 5.3, and 6;
[specs/resume-taint-attribution.md](specs/resume-taint-attribution.md), especially §§3–4; and
[architecture.md](architecture.md), especially §§6 and 7.4. Decisions #37–#40 continue to own Session currentness,
mutation authority, proof publication, and their already frozen local physical fragments, subject to the
explicit #41 Transcript publisher/head/entry-model revision recorded in #37. All three living specifications
must carry the corresponding revision before implementation; stale prose is not an alternative contract.

**Decision 1 — one retained ownerless action groups attribution and entry plans.** The target logical
interface is `platform_transcript_actions`: one immutable, retained action identity inside one Session. An
action records its stable action id and closed kind, author/origin evidence, trace, contributors, pi round,
source reference when one exists, stable-input digest when applicable, expected positive entry count, and a
digest of the complete ordered attempt-invariant entry plan. “Ownerless” means that the logical action does
not contain an owner-mutation pointer, visibility, or lifecycle status; source evidence remains in its
retained source parent. It is not a second mutation state machine.

ACTOR actions have exactly one retained interaction-event or tree-navigation source, require their stable
input digest, and use that source's retained actor/assertion/trace. Runtime actions have neither source nor
input digest, retain the
Turn's origin actor/assertion/trace, and use AGENT author plus producer evidence. Turn actions have a positive
`round_seq`; Admin navigation uses exactly zero. A fresh execution attempt always has its own current lease,
assertion/producer authority, and trace checks: retained origin evidence is audit history, never reusable
authority.

Each physical entry attempt separately names both the action and its publishing mutation, and carries a
positive action ordinal and positive mutation sequence. The first attempt inserts or exact-resolves the
action and its complete PENDING entry plan atomically; a partial durable action plan is invalid. Same-owner
retry returns the exact existing attempt. Cross-owner retry remints only physical entry ids and authority
times after reloading and byte-comparing every attempt-invariant field; digest equality alone never
authorizes reuse. At most one complete attempt may publish. Retained ABORTED attempts remain audit evidence
and are excluded from semantic context.

Cross-owner action reuse is closed in v1 to ingress and tree navigation after every older attempt is fully
ABORTED, its owner is terminal, the Session owner has been cleared, the retained version, physical head, and
semantic leaf still match, and the exact retained plan can be copied without rebasing. A source event accepted by an old ingress owner
but never claimed by an action may be claimed once only after that first owner has atomically terminalized,
cleared the Session owner, retained zero attempt rows, and the base head remains unchanged; this is a first
attempt, not replay of nonexistent bytes. Cross-owner ingress execution is nevertheless forbidden until retained
dispatch/effect evidence proves that the earlier owner never reached uncertain external work, or exact broker
idempotency and terminal evidence make replay safe. Runtime output has no external source tuple and creates a
new ownerless Action plus a fresh physical attempt bound to the new owner mutation; steering is never
cross-owner replayable.

**Decision 2 — the first inline-media contract is a 16 MiB complete entry with a reserved envelope.** The
accepted limits are exact:

```text
MAX_COMPLETE_ENTRY_BYTES = 16,777,216
MAX_TYPED_ENVELOPE_BYTES =     16,384
MAX_CANONICAL_BODY_BYTES = 16,760,832
```

The envelope budget counts the digest domain, typed fields, presence/NULL tags, length prefixes, and body
framing, but not the body payload itself. The trusted codec must reject either a body above its limit or a
complete encoded entry above its limit. This is the first usable inline-image product contract; it is not
capacity evidence for retained SQLite rows, WAL growth, backup, Postgres, or object-storage media.

**Decision 3 — contributors are one bounded canonical set on the action.** The action stores canonical JCS
UTF-8 for a byte-sorted, duplicate-free array of at most 256 platform actor ids. ACTOR-authored actions contain
exactly their origin actor. An AGENT-authored Runtime action derives contributors only from already persisted
ACTOR actions with a complete entry attempt bound to the same mutation whose `round_seq` is no greater than
the Runtime action's round. A
steering event that is merely accepted or queued contributes nothing until its action is persisted. Overflow
rejects the new action; it is never truncated. A normalized contributor child and per-contributor SQL/FK
search are not day-one scope.

**Decision 4 — the first action-kind surface is exactly closed.** The accepted logical matrix is:

| `action_kind` | author and source | exact ordered entry plan |
|---|---|---|
| `TURN_INGRESS_USER` | ACTOR; exact retained interaction event required | one `message:user` |
| `TURN_STEERING_USER` | ACTOR; exact retained interaction event required | one `message:user` |
| `TURN_RUNTIME_OUTPUT` | Session Agent as author plus retained Runtime-producer evidence; no external source | one `message:assistant` or one `message:toolResult` |
| `ADMIN_TREE_NAVIGATION` | ACTOR; exact retained tree-navigation source required | ordinal 1 `leaf`, then ordinal 2 `branch_summary` iff the retained request contains non-empty caller-supplied summary text |

There is no `OTHER` kind. Compaction, resume, metadata, label, Session name, model/thinking/tool changes,
custom entry/message roles, explicit `bashExecution`, hook-injected messages, and every unlisted pi storage
source fail closed until a separate accepted kind and exact entry matrix exist.

Tree navigation disables pi model summary generation. It may consume only optional non-empty summary text
already retained in the navigation request through one platform-owned, capability-free provider. For a requested
user-message or custom-message target, the semantic leaf target is that entry's parent; otherwise it is the
requested entry. Every actual move records ordinal-1 `leaf`; a supplied summary records ordinal-2
`branch_summary` whose parent is the resolved target and whose `fromId` is derived as that parent or
`"root"`. No label is implicit. The last physical entry is the proof head; the semantic leaf remains
replay-derived.

**Decision 5 — interaction idempotency is a retained verified-source authority.** The target logical
interface `platform_interaction_events` retains the interaction application's provider-verified source
namespace/id, exact canonical request bytes and digest, `INGRESS | STEERING` kind, immutable first accepting
owner, origin actor/assertion/trace, acceptance time, and for steering a positive owner-local queue ordinal.
Its source identity is unique within exactly one Session. Tenant text is never a source id, and admission
occurs only after the interaction application's current conversation and actor allowlists authorize the
Agent.

Evidence is insert-only. Delivery advances monotonically from `ACCEPTED` to `CONSUMED`, or for steering only
to `UNDELIVERED`; both terminal states are retained. `CONSUMED` means an action claimed the event, not that an
entry published. Publication requires the reverse complete committed-action join. An ingress event may stay
`ACCEPTED` after its first owner aborts with no action; a later eligible owner may claim it under Decision 1.
A consumed ingress whose attempt aborts follows exact retained-plan retry rules without rewriting the event.
The complete unpublished-input audit/recovery query includes both `ACCEPTED` and `CONSUMED` events for which
no complete `COMMITTED` Action attempt exists. Delivery state alone is never publication evidence. This
query grants no steering replay or cross-owner authority; it only makes every accepted-but-unpublished input
observable to the closed retry/settlement rules.

First ingress admission is part of the accepted `beginTurn` transaction: Session owner selection, mutation,
and interaction event commit together before `prompt()`. New steering admission uses one short authority
write transaction that re-reads and proves the exact current unexpired owner and legal steering phase before
inserting the event; only after COMMIT may trusted code enqueue it in pi. Same-source redelivery exact-checks
the retained evidence and never reallocates an owner or queue ordinal. Neither admission nor in-memory enqueue
is success: ingress/steering acknowledgement waits for matching Action+entry+`CONSUMED` COMMIT, or the exact
retained steering `UNDELIVERED` result.

While the accepted owner remains live, same-source redelivery is read-only: it returns a retained result when
one exists, otherwise joins the original in-memory dispatch or reports in progress. It never renews authority,
calls `prompt()` again, or enqueues a duplicate. After process loss it waits for database-time expiry and
atomic abort reconciliation rather than pretending the volatile dispatch registry survived.

**Decision 6 — the Agent authors Runtime output; Runtime is a separate producer.** The Session's `agent_id`
is the semantic author of `TURN_RUNTIME_OUTPUT`. The Runtime is recorded separately as a bounded immutable
producer identity of 1 through 1,024 BINARY bytes with no NUL, and must be correlated to exact retained
execution evidence selected by the ACTOR-owned Turn. A Turn actor is not relabelled as a service owner, and
v1 admits no generic SERVICE-authored Transcript action. This decision does not create a service-principal
registry or choose the producer-evidence parent.

**Decision 7 — exact-target navigation is Transcript-no-op.** If the Harness-level requested target already
equals the current semantic leaf, navigation creates no Transcript action and no entry. The retained
tree-navigation result authority still records the no-op and the current Admin records its execution attempt.
No synthetic Transcript event is invented merely for UI
visibility.

**Decision 8 — Transcript actions use a distinct `tac_` id domain.** A logical action id is `tac_` followed
by exactly 22 base64url characters generated from 16 random bytes. The existing `act_` domain remains Actor
identity and must never be reused. This accepts the external identifier contract, not a physical SQL column,
CHECK, index, or table layout.

**Decision 9 — consumed steering is not replayed into a different owner.** If an owner aborts after a
steering action was consumed, redelivery returns that retained aborted outcome. A user who still wants the
instruction executed must submit a new verified source event in a new Turn. Whole-Turn logical-reference
replay is not part of v1.

**Decision 10 — pi attribution uses a private facade and a one-method origin-token fork.** Raw
`AgentHarness`, `Session`, storage, subscriber, hook, model, tool, provider, and `ExecutionEnv` capabilities
never escape the trusted factory. The returned facade owns an authority state independent of pi:
`INACTIVE | TURN_ACTIVE | TURN_SETTLING | ADMIN_ACTIVE | ADMIN_SETTLING`. It enters `TURN_ACTIVE` before
`prompt()`, remains non-inactive through pi's `agent_end`, prompt settlement, and final database settlement,
and returns to `INACTIVE` only after the authority transaction has committed or aborted. Pi's raw phase is
never authority.

The required `[U]` installed-pi fork will change one method: within `handleAgentEvent`, the `turn_start`
branch increments the
trusted round exactly once before that round's first message, and the `message_end` branch wraps only
`session.appendMessage(event.message)` in a private single-use frame. That frame contains an unforgeable
object-identity token, the exact message object plus a pre-call canonical snapshot, its exact positive round,
and the trusted dispatcher context. Storage consumes the frame once, requires exact object identity and
unchanged bytes, and rejects a missing, reused, mismatched, or wrong-dispatcher frame before persistence.
The frame is revoked when its trusted callback settles, so a detached async child cannot retain it. Role
strings, caller booleans, stack inspection, and tenant fields are not origin proof.

The dispatcher starts at round zero immediately before prompt execution; the first pi `turn_start` makes the
initial input/output cycle round one. A message before that first start fails the mutation. The first exact
user message consumes one verified ingress context. Later user messages must byte-match and consume the next
retained steering context in queue order. Only then may exact fork-origin assistant/toolResult messages form
Runtime actions. Bare `steer`, `followUp`, `nextTurn`, non-empty unowned queues, and ordinary hook-injected
messages are forbidden.

At the facade boundary, before pi can mutate memory or queue a pending write, external/direct
`appendMessage`, `setModel`, `setThinkingLevel`, `setTools`, `setActiveTools`, `setResources`, `compact`,
`navigateTree`, `skill`, `promptFromTemplate`, bare queue methods, every alias, and every future unclassified
mutator are synchronously denied during every active/settling state; the sole prompt entry is the verified
facade dispatcher, and direct `appendMessage` has no public state in which it is admitted. A separately
accepted and attributed Admin action may enter its own dispatcher only from `INACTIVE`, after which the
facade is `ADMIN_ACTIVE`; the trusted dispatcher's own call on its isolated clone Harness is not an
external/direct facade call and is not covered by that denial. In the initial matrix, tree navigation is the
only such Transcript action, so the listed configuration and metadata setters remain
unavailable rather than inheriting generic Admin authority. Abort is reachable only through the durable
authorized control path. A storage rejection after a setter or late pending flush is not an acceptable
substitute because in-memory state may already be changed.

Tree navigation runs against an isolated Session clone with capturing read-your-writes storage and no real
environment, tool, model, provider, ordinary hook, or subscriber capability. The facade forces
`summarize = false`; the sole summary provider can return only text retained in the navigation Request and cannot inspect or
export branch contents. The clone is discarded on cancellation/failure. Only after exact Action+entry
publication commits may the live Session be reopened/swapped and one result/event released. “No external
effect” is proved by the absence of a reachable external-world capability, not by a list of channels that a
clone conventionally promises not to use.

The navigation dispatcher enters `ADMIN_ACTIVE` before clone construction and `ADMIN_SETTLING` before the
publication transaction; it remains non-inactive until the committed PSE state has been reopened/swapped or
the cached Slot has been permanently poisoned and discarded. Every cached-Slot admission, in every Runtime
process, exact-compares its route/config and committed Transcript/Workspace/context selectors with the
authority-selected PSE snapshot. A mismatch cannot execute on the cached view: trusted code discards it and
reconstructs from PSE first. Thus clearing the Admin owner at COMMIT never authorizes a stale in-memory
Session in either the publishing process or a peer process.

Before constructing that clone or invoking even the capability-free summary provider, the dispatcher
resolves the retained navigation source, its current Admin-attempt binding plus retained binding history,
Action attempts, and terminal result. A same-owner PENDING exact attempt
resumes the §5.5A publication path; it is not a terminal result. A retained terminal result may be returned
only after the process has proved that its live Session view was reconstructed from the selected PSE state.
An eligible cross-owner retry copies the frozen retained plan without re-entering the Harness or provider.
Only an eligible attempt for which no retained Action exists may construct the clone and provider; this
includes a later attempt after the first owner aborted before staging anything. If authority COMMIT
succeeds but reopen/swap fails, the cached Slot is poisoned and discarded; retry or startup reconstructs a
fresh Session view before returning or permitting later use, without republishing or invoking the provider.

**Decision 11 — source uniqueness is Session-scoped, not silently Agent-scoped.** Before platform admission,
the interaction application must deterministically or durably map one provider-verified delivery to one
Session and reuse that Session on every redelivery. With the accepted Session-scoped key, misrouting the same
delivery to another Session is a legal second acceptance; Transcript authority does not detect or repair it.
If the product later requires a platform hard guarantee across Sessions, it needs a separately accepted
Agent-scoped routing-claim authority rather than a stronger claim about the current key.

**Decision 12 — accepted but undrained steering terminates as `UNDELIVERED`.** Turn commit and owner-abort
settlement each advance every still-ACCEPTED steering event owned by that mutation to retained
`UNDELIVERED` in the same transaction and prove that it has no Action attempt. Otherwise-complete Turn output
may still publish. Redelivery returns “not delivered; submit a new source event in a new Turn” and does not
enqueue it again. The alternatives—an exact synchronous close window or aborting the whole Turn—are not
selected hidden defaults.

**Common retry, order, and visibility semantics.** Attempt-invariant plan bytes include ordinal, typed
discriminators and references, the exact semantic entry timestamp, and canonical body; they exclude physical
entry id, owner mutation, mutation sequence, visibility/publication fields, and authority database times.
Same-attempt retry compares the entire immutable row; cross-attempt retry compares the entire immutable
action plus all attempt-invariant entry bytes. Content or plan digests are fast mismatch/audit values only.
`entry_plan_digest` uses
`ASCII("agent-platform/transcript-action-plan/v1") || 0x00`; count, ordinal, and every nullable/non-null
template field use explicit presence tags and length framing, and plan equality is ordinal-sensitive.

Committed physical order is `(publication_version, mutation_sequence)`, and a proof head is the last physical
entry event in that publication, not the replay-derived semantic leaf. Entry birth is only PENDING. The only
updates are `PENDING -> COMMITTED` with one positive publication version and committed authority time, or
`PENDING -> ABORTED` with both remaining null. Abort terminalizes the owner, all of its PENDING entries, and
its accepted steering in one authority transaction before clearing the Session owner; it never adopts old
pending rows into a new owner. Exact DML, guards, and recovery-controller implementation remain unfrozen.

**Accepted entry-storage engineering contract.** `platform_transcript_entries` is an ordinary STRICT rowid
table with the named storage identity
`storage_row_id INTEGER PRIMARY KEY CHECK(storage_row_id > 0)`. That id is internal: no API, FK, order,
retry, or semantic query uses it, and fixed readers never use `SELECT *`. The logical authority interfaces
are BINARY candidate keys with these exact column tuples:

```text
UNIQUE (Session, entry_id)
UNIQUE (Session, owner_mutation_id, mutation_sequence)
UNIQUE (Session, action_id, owner_mutation_id, action_entry_ordinal)
UNIQUE (Session, publication_version, mutation_sequence)
```

The last key applies only when publication version is non-null. No Session-global sequence allocator exists:
the mutation allocates its positive local sequence, while committed order is selected by the immutable proof
version plus that mutation sequence.

Replacement closure covers every occupied conflict domain, not only the logical entry id. The entry birth
guard/no-replace path must reject a collision on storage row id, Session/entry id, owner/sequence,
action/owner/ordinal, or a non-null publication-version/sequence before SQLite conflict handling can delete or
rewrite history. The visibility transition independently rejects an occupied target publication slot. The
all-column immutable guard includes `storage_row_id` and every identity, owner, action, ordinal, tree,
discriminator, timestamp, canonical-body, digest, and attribution-parent field. Therefore direct UPDATE,
`UPDATE OR REPLACE`, REPLACE, UPSERT, and every conflict algorithm are closed with recursive triggers both on
and off. This freezes the required behavior and logical keys, not the final trigger names, statement bytes,
column order, or fragment object count.

**Accepted full TranscriptEntryV1 codec.** The codec recognizes exactly all eleven installed pi entry
variants:

```text
message | thinking_level_change | model_change | active_tools_change | compaction |
branch_summary | custom | custom_message | label | session_info | leaf
```

For `message`, it recognizes exactly all seven installed AgentMessage roles:

```text
user | assistant | toolResult | bashExecution | custom | branchSummary | compactionSummary
```

Unknown or declaration-merged variants, roles, content discriminators, or top-level members fail before
Action classification or storage. Codec support does not grant publication authority: Decision 4 still
admits only user, assistant, and toolResult messages plus leaf/branch-summary navigation in v1.

SQL owns only relationship and purpose discriminators in the payload boundary:

```text
entry_id, parent_entry_id, entry_type, entry_timestamp,
message_role, custom_type,
leaf_target_entry_id, label_target_entry_id,
compaction_first_kept_entry_id
```

`entry_timestamp` is an exact 24-byte canonical UTC-millisecond ISO timestamp for semantic/display replay,
never authority order or lease time. `message_role` is removed from nested message bytes and re-injected on
read; `custom_type` is likewise typed for entry `custom`, entry `custom_message`, and message role `custom`.
The closed typed-null matrix is:

| selected entry | `message_role` | `custom_type` | leaf target | label target | compaction first-kept |
|---|---|---|---|---|---|
| `message:custom` | `custom` | non-null | NULL | NULL | NULL |
| every other allowed `message` role | selected role | NULL | NULL | NULL | NULL |
| `custom` / `custom_message` entry | NULL | non-null | NULL | NULL | NULL |
| `leaf` | NULL | NULL | nullable | NULL | NULL |
| `label` | NULL | NULL | NULL | non-null | NULL |
| `compaction` | NULL | NULL | NULL | NULL | non-null |
| every other allowed entry | NULL | NULL | NULL | NULL | NULL |

Every typed field not enabled by that matrix is NULL. `custom_type` is 1 through 128 ASCII bytes. Every
identity, reference, discriminator, and typed field is bounded and validated before storage and again at
publication, operational read, and exact-complete reopen. `branch_summary.fromId` must equal
`parent_entry_id ?? "root"` and is derived rather than duplicated in SQL.

`canonical_body_bytes` is JCS/RFC-8785 UTF-8 and contains only the remaining variant fields. The exact entry
bodies are:

| entry variant | exact canonical body members |
|---|---|
| `message` | selected role body below, excluding `role` and custom `customType` |
| `thinking_level_change` | `{thinkingLevel}` |
| `model_change` | `{provider,modelId}` |
| `active_tools_change` | `{activeToolNames}` |
| `compaction` | `{summary,tokensBefore,details?,fromHook?}` |
| `branch_summary` | `{summary,details?,fromHook?}`; `fromId` is derived |
| `custom` | `{data?}` |
| `custom_message` | `{content,display,details?}` |
| `label` | `{label?}` |
| `session_info` | `{name?}` |
| `leaf` | `{}` |

The exact message-role bodies are:

| message role | exact canonical body members |
|---|---|
| `user` | `{content,timestamp}` |
| `assistant` | `{content,api,provider,model,responseModel?,responseId?,diagnostics?,usage,stopReason,errorMessage?,timestamp}` |
| `toolResult` | `{toolCallId,toolName,content,details?,addedToolNames?,isError,timestamp}` |
| `bashExecution` | `{command,output,exitCode?,cancelled,truncated,fullOutputPath?,timestamp,excludeFromContext?}` |
| `custom` | `{content,display,details?,timestamp}`; `customType` remains typed SQL authority |
| `branchSummary` | `{summary,fromId,timestamp}` |
| `compactionSummary` | `{summary,tokensBefore,timestamp}` |

Known optional missing or enumerable-data `undefined` normalizes to absent; `null` remains distinct. Opaque
JSON rejects undefined, sparse arrays, accessors, Proxy, symbol, BigInt, NaN/Infinity, and lone surrogates.
Arrays are dense, `-0` canonicalizes to `0`, and Unicode is not normalized. The exact structure limits are
depth 64, at most 100,000 total values/containers, at most 100,000 total object members plus array elements,
at most 1,024 UTF-8 bytes per object key, and at most 128 ASCII bytes per discriminator/custom type. Nested
numeric timestamps are safe non-negative integers no greater than 8,640,000,000,000,000. Raw reopen performs
fatal UTF-8 decode, semantic validation, re-encoding, and exact byte comparison. Nested content, usage, and
diagnostic values use their closed installed-pi structures; only designated opaque subtrees use bounded
canonical JSON. Ordered tool-name arrays are dense and duplicate-free. Readers explicitly reconstruct pi's
required-but-undefined `label` and `exitCode` fields rather than changing absent/null semantics.

Relational validation is part of the codec boundary: parent equals the expected semantic head in the same
fenced stage transaction, where that head is replay-derived and advances per ordinal within one complete
plan, so a `leaf` at ordinal 1 makes its resolved target the expected parent of ordinal 2; every non-null
reference is earlier-visible, same-Session, and not self; a leaf
target is nullable root or an earlier visible entry; a label target is an earlier visible entry; compaction
first-kept lies on the compaction parent's semantic ancestor path; message-role `branchSummary.fromId` is
`"root"` or an earlier visible entry; and tool result id/name resolves to an earlier retained assistant tool
call. Model/provider, thinking/tool names, tool linkage, and opaque details remaining in body bytes are never
authorization facts and must be revalidated against retained owner/config/context at stage, publication,
operational read, and exact-complete reopen.

`entry_content_digest` is 32 raw bytes over the domain
`ASCII("agent-platform/transcript-entry/v1") || 0x00`, followed in the exact typed-field order above by
`0x00` for NULL or `0x01 || u64be(length) || bytes` for non-null, including empty bytes, and finally the
canonical body as a non-null framed field. It detects typed/body drift but never replaces full-row or
attempt-invariant comparison. The complete-entry and envelope limits remain those in Decision 2.

**No compatibility path.** This is a fresh-v12 target. There will be no v11 migration, dual writer, dual
reader, alias, fallback entry-only schema, payload adapter, or repair path. The old
`(turn_id, sequence)+payload_digest` rule and duplicated per-entry attribution are superseded, not retained as
a compatibility mode.

**Why.** The smallest unit that can carry stable source identity, one actor, one retry contract, and an exact
multi-entry plan is an action. Keeping action lifecycle out of the action row leaves mutation authority as the
only publication state machine. A retained interaction parent separates provider-verified admission from
Transcript publication, while the private pi seam proves which same-role messages actually came from the
Agent loop. The closed first-day matrix gives the initial prompt path enough surface to be useful without
granting authority to every entry type exported by pi.

**Evidence boundary.** `[V]` The installed `@earendil-works/pi-agent-core` is 0.80.10. Its Harness persists
`message_end` before notifying subscribers (`agent-harness.js:424-428`), but direct `appendMessage` queues the
same `Session.appendMessage` call for later flush (`:391-421`, `:597-605`); `Session.appendMessage` preserves
the exact message object in the entry (`session.js:133-140`). Pi also changes raw phase to idle before awaiting
`agent_end` subscribers (`agent-harness.js:445-449`), and active-Turn setters change model/thinking/tool state
before or independently of eventual storage rejection (`:759-848`). Executable probes confirmed that a
same-role direct assistant and model/thinking/active-tool changes are flushed after normal output, and that an
`agent_end` subscriber can append while raw phase is already idle. Navigation's equality short-circuit,
requested-target resolution, leaf-before-summary order, derived `fromId`, and absent implicit label are
verified at `agent-harness.js:655-747` and `session.js:228-244`. A measured 6 MiB inline image exceeds an
8 MiB complete entry, so 8 MiB cannot satisfy the selected inline-media path. `[V]` Installed pi declarations
expose exactly the eleven entry variants and seven message roles frozen above
(`harness/types.d.ts:230-293`, `harness/messages.d.ts:7-44`, and `pi-ai/dist/types.d.ts:274-308`). The guarded two-driver
predecessor-wide-entry benchmark found the ordinary STRICT named-rowid table materially faster than its
WITHOUT ROWID alternative, with the named integer rowid alias using the same measured storage as a hidden
rowid. That benchmark used the earlier per-entry attribution/index shape, not the final Action-aware columns
and four logical UNIQUE interfaces accepted here. It supports the rowid direction but does not measure the
exact final layout, its 1 KiB overflow cliff, WAL cost, or fleet capacity; those remain `[U]` remeasurement.

`[R]` Mutation ownership is not action identity; role inspection is not Runtime provenance; one ambient
frame around `prompt()` cannot classify pi's individual writes; pi raw phase is not platform authority; late
flush-time rejection cannot undo already changed setter state; digest equality is not exact replay; and an
immutable-UPDATE plus retained-DELETE pair does not by itself stop `INSERT OR REPLACE` with recursive
triggers off. None of those mechanisms may reappear as an implementation shortcut.

`[U]` No physical DDL, object inventory, index set, rowid-versus-WITHOUT-ROWID choice, trigger name/count,
column order, or final parent closure is frozen for `platform_transcript_actions` or
`platform_interaction_events`. For `platform_transcript_entries`, the named ordinary STRICT rowid, four
logical BINARY UNIQUE interfaces, replacement-closure behavior, codec, typed/body split, order, and limits
above are frozen; its remaining column order, complete DDL bytes, trigger names/count, fragment object count,
and final parent closure are not. The exact Runtime-producer evidence parent, cross-owner ingress
dispatch/effect parent, action-specific input canonical domains, and interaction-provider namespace contract
remain open gates. Decision #42 selects a separate retained tree-navigation source and forbids storing its
stable request/result authority as purpose-specific nullable fields in the unified Admin mutation. Its
physical table/column names, object split, DDL, codec, relationship guards, writer/readers, and public API are
still `[U]`; choice closure is not implementation evidence. All navigation publication prose above therefore
remains a target protocol, not a closed physical contract. So do the unified mutation changes,
action/entry/proof late-guard SQL, exact abort/recovery
DML, production codec implementation and SQL backstops, private facade/fork/queue implementation,
action-aware storage API, trusted writer and fixed readers, exact-complete reopen, global manifest,
initializer, markers, crash/race/capacity/cutover tests, and final integrated review.

This accepted decision freezes target semantics only. It is not implementation evidence, does not make a
Session or first prompt path usable, grants no Stage 4 or O12 credit, and does not close any production
Postgres, Firecracker, object-store, effect-broker, distributed-recovery, or scale gate.

---

## 42. Tree navigation uses retained request/result authority separate from Admin attempts — ACCEPTED

**Context.** Decision #41 requires a stable, crash-recoverable source for `ADMIN_TREE_NAVIGATION`, but left
O13 open between two designs: a separate retained Session-scoped source, or purpose-specific nullable request
and result fields on every unified Admin mutation row. The second design couples one logical request to one
replaceable execution attempt, repeats immutable source bytes on retries, and cannot give an Action a stable
source across eligible cross-owner attempts. A function argument or in-memory `adminIntent` is not durable
authority.

**Decision — select the separate retained source.** The logical authority graph adds three distinct retained
navigation relations:

```text
NavigationRequest R        immutable + retained
        ^
        +-- NavigationAttemptBinding B --> TREE_NAVIGATION Admin mutation M
        +-- Transcript Action A
        +-- NavigationResult Z ----------> terminalizing Admin mutation M
                                            + selected Transcript proof for applied publication only
```

The exact physical table count and names are not selected here; these are semantic relations that an
implementation must preserve.

**The Request is stable source authority.** One Session-scoped request identity retains exact canonical
request bytes and digest, requested target where null means root, options, optional caller summary, original
actor/assertion/trace, authority-database acceptance time, and the accepted Transcript base triple:
version, physical proof head, and replay-derived semantic leaf. The complete request is immutable and
retained. The typed target/options/summary must reconstruct exactly from the same canonical bytes; a digest
match never substitutes for byte equality. Conflict equality uses the complete canonical request bytes plus
the stable origin actor; retained first assertion/trace are audit history, not retry-equality inputs. A retry
cannot rebase or treat an equal-looking semantic leaf as
equivalent after the version or physical head changed.

**A binding identifies each execution attempt.** Every exact `ADMIN + EXCLUSIVE + TREE_NAVIGATION` mutation
has exactly one same-Session binding to one Request, and one Admin cannot bind two Requests. Bindings are
immutable, retained, and use positive contiguous attempt ordinals. The unique ordinal-one binding derives the
first accepting Admin; the Request does not repeat a `first_accepting_admin_mutation_id` field. Attempt
lifecycle, lease, currentness, and terminal status remain exclusively on the mutation/PSE authority, not on
the Request or binding.

The first admission is all-or-nothing. After the common scope and Session/PSE locks, and under the same
ordinary-purpose admission predicates as an ordinary Admin—product status `ACTIVE`, admission `OPEN`, no
RUNNING scope claim closing non-lifecycle Admin admission, and Turn/Admin exclusion—the writer exact-resolves
the stable request identity. Same identity plus different canonical request bytes or stable origin actor
conflicts. The retained first assertion/trace are loaded as immutable audit history; fresh assertion/trace
presented for a later attempt authorize only that attempt and neither overwrite nor need equal the historical
values. An existing terminal result is read-only replay; an existing current attempt is same-attempt/in-progress; only an absent request
with an admissible PSE may create Request, ordinal-one binding, Admin mutation, lease, and PSE owner in one
authority transaction. Any failure rolls all of them back. A busy loser creates no Request. The exact DML
statement order and FK deferrability remain a physical-design gate, but no committed Request may lack its
ordinal-one binding.

The same ordinary-purpose admission predicates, locks, and transaction boundary own every eligible later attempt. For an existing unsealed Request
with no current attempt, trusted code first proves all retry predicates below, derives the next contiguous
ordinal while holding PSE and Request authority, and atomically creates the new Admin/lease, binding, and PSE
owner. A competing replay loses with zero DML and re-reads the winner. Exact terminal/current-attempt replay
is read-only; exact eligible replay may create only this one next-attempt transaction.

**The Action names the Request, not an Admin id.** An `ADMIN_TREE_NAVIGATION` Action has the stable
Session-scoped navigation Request as its sole source. Its physical entry attempt separately names the current
publishing Admin. There is no `source_admin_operation_id` alias, fallback, dual read, or dual write. The
Request's actor/assertion/trace is retained source history; each new Admin attempt still needs fresh current
assertion, trace, lease, snapshot, and owner checks. Decision #45 closes retry to the byte-identical stable
origin actor. A different actor never takes over or conflicts against that Request as a retry: the trusted
interaction adapter must mint a new Request id and submit a new Request under ordinary PSE admission. No
attempt may overwrite the retained origin actor or reuse historical assertion/trace as current authority.

**A Result is the single terminal source seal.** A Request is open exactly while no Result exists. Each
Request has at most one insert-only, immutable, retained Result. The accepted semantic outcomes are applied
publication and exact-target no-op; their stored enum spelling remains `[U]`. Both retain exact terminal
result bytes/digest, the terminalizing Admin attempt, selected Transcript
version, physical head, semantic leaf, and authority completion time. The applied-publication outcome closes against the
exact newly selected proof. The no-op outcome records the unchanged selected triple and proves that the Request has no
Action, entry, or new proof. `ABORTED` and `EXPIRED` are execution-attempt outcomes, not Request results.
“Open” here means unsealed, not automatically retry-eligible; the complete base/attempt predicates below
still fail closed.

Publication is one purpose-specific finalizer transaction: lock and validate PSE, current Admin, Request,
binding, Action, and complete PENDING attempt; commit the exact entries; create the proof; insert the one
applied-publication Result; select the proof and clear the PSE owner; terminalize the Admin; then commit once. The
exact-target no-op path instead revalidates the frozen base and target, proves zero Action/entry/proof, inserts
the one no-op Result, advances PSE row version once while clearing the owner, terminalizes the Admin, and
commits once. Result-only, PSE-only, or Admin-only success is invalid.

**Abort and retry do not rewrite the source.** Aborting or expiring an Admin settles only that attempt, all of
its PENDING entries and other attempt-owned dependents, then clears its exact PSE owner in the same authority
transaction. It does not update the Request or insert a Result. A later binding is eligible only when no
Result exists, every older owner is terminal in an explicitly retry-eligible nonpublishing outcome, every
older physical attempt is fully `ABORTED`, no
attempt committed, the old PSE owner is clear, and the complete frozen base triple is still current. If an
Action already exists, the new attempt copies its frozen plan without invoking Harness/provider. If the first
attempt crashed before any Action existed, an eligible later attempt may create the first Action/plan from
the retained Request through the capability-free clone. Same-owner PENDING resumes publication rather than
re-executing.

An intervening Transcript publication makes the old Request ineligible: trusted code fails closed and never
rebases it. This decision does not silently add a `STALE_BASE` Result, explicit cancellation, automatic
Request expiry, permanent-unsealed retention rule, or another terminal outcome; those product semantics
remain `[U]`. Before one is accepted, implementation of the stale-base disposition remains fail closed and
cannot claim retention/GC/terminal semantics. The stable Request id is minted and persisted by the trusted
interaction adapter before the authority call as `tnr_` plus the 22-character canonical unpadded base64url
encoding of 16 CSPRNG bytes. The adapter reuses that id only for transport retry of the same frozen source;
the platform does not derive it from target, options, summary, request bytes, actor bytes, or their digest. A
cross-actor submission therefore necessarily has a new independently random id.

**Integrity and replay requirements.** Request, binding, and Result must remain byte-identical under direct
UPDATE/DELETE, every REPLACE form, and conflict-update UPSERT, including with SQLite recursive triggers off.
Every logical conflict domain participates in replacement closure. Concurrent same-Request admission yields
one ordinal-one winner, and concurrent eligible retry yields one next-ordinal winner. Terminal or current-
attempt replay is read-only; changed request bytes or stable actor conflict. Different Request ids
for one busy Session yield one PSE winner and a zero-DML loser. A lost response resumes from the exact retained
binding, Action, or Result and never renews, re-clones, re-stages, or republishes merely because delivery was
lost. External result delivery is not claimed exactly once.

**No compatibility path.** Fresh v12 has no purpose-specific Admin request/result columns, legacy alias,
backfill, fallback to Admin id, dual writer, dual reader, or migration adapter for tree navigation. Option A
supersedes that alternative rather than supporting both.

**Evidence and remaining gates.** `[U]` This decision selects logical ownership and transaction boundaries,
not physical schema. Exact relation/table/column names, one-table versus split-table layout, DDL bytes,
affinities, rowid choice, codecs and hash domains beyond the accepted id grammar, bounds, indexes, FK timing,
trigger names/count, installer order, Postgres locking, final retry-eligible Admin outcome matrix, exact stored
Result enum spelling, exported API names, writer/readers, exact-complete
reopen, global manifest, markers, and executable tests remain unimplemented. The old ADMIN-only navigation
tests do not exercise this source. Navigation admission therefore remains fail closed until the complete
source/attempt/result graph is installed and locally/globally asserted. Closing O13 grants no Stage 4, O12,
Session-usability, or production credit.

---

## 43. Mutations separate a trusted UUIDv4 semantic id from a named positive rowid — ACCEPTED

**Context.** Decision #37 selected one unified schema-v12 `mutations` authority and froze its two
Session-scoped composite parent interfaces, but its logical projections still used `UUID PRIMARY KEY`
shorthand and its final caller-owned root inventory had only four guards. That shorthand conflated the
globally meaningful mutation identity with SQLite's physical row locator. It also left REPLACE closure
dependent on a guard inventory that did not enumerate every occupied conflict domain. The later Action and
navigation decisions do not select a different mutation layout.

**Decision — exact named admission writers mint one global semantic-identity form.** Before the first
production row or external side effect belonging to either a TURN or ADMIN mutation, trusted authority code
in the exact named admission writer for that path mints `turn_id` as canonical
36-byte ASCII lowercase hyphenated UUIDv4 text. The accepted byte grammar is exactly
`[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}`. The value has no prefix and no
normalization path: uppercase, braces, a compact form, leading/trailing bytes, a legacy `turn_` prefix, or
any other spelling is rejected rather than rewritten. Callers, interaction payloads, model output, and
sandbox state never select it. The physical column remains
`turn_id TEXT COLLATE BINARY NOT NULL UNIQUE`; that global BINARY UNIQUE is the semantic-identity interface
for both kinds.

**Decision — the physical table is ordinary STRICT with an internal named rowid.** `mutations` is an
ordinary `STRICT` table, not `WITHOUT ROWID`. Its physical storage identity is a positive
`mutation_storage_row_id INTEGER PRIMARY KEY`, with positivity enforced by the schema. Every trusted writer
omits that column and SQLite allocates it; `AUTOINCREMENT` is forbidden. The storage id is never returned by
an API, used by a foreign key,
accepted as retry identity, or used for authority/semantic ordering. Fixed readers do not expose it as a
logical mutation id.

The global `UNIQUE (turn_id)` does not replace either accepted Session-scoped composite interface. These two
declarations remain literal and BINARY:

```text
UNIQUE (org_id, agent_id, session_id, turn_id)
UNIQUE (org_id, agent_id, session_id, turn_id,
        expected_lifecycle_state, expected_row_version)
```

The first remains the declared parent for Session owner pointers, and the second remains the lifecycle-
reconciliation parent. A foreign key must keep using its exact composite parent; global uniqueness is not a
license to weaken Session ownership proof to `turn_id` alone.

**Decision — replacement closure has five caller-owned root guards.** The caller-owned root-history/status
guard inventory is exactly `mutations_no_replace`, `mutations_status_monotonic`,
`mutations_terminal_fields_immutable`, `mutations_terminal_context_digest_transition`, and
`mutations_retained`. `mutations_no_replace` rejects before SQLite conflict handling whenever an insert
would occupy an existing storage row id, global mutation id, either Session composite UNIQUE tuple, or the
`one_running_mutation_per_session` partial-UNIQUE domain. The final global schema assertion must require this
guard to cover every future UNIQUE conflict domain too; adding a UNIQUE without extending and re-proving the
guard makes the composition invalid. The unconditional authority-identity UPDATE guard also freezes
`mutation_storage_row_id`, in addition to every previously frozen identity/owner field. Because an SQLite
`INTEGER PRIMARY KEY` is a rowid alias, this guard has no `UPDATE OF` column filter: it must reject changes
addressed through `mutation_storage_row_id`, `rowid`, `_rowid_`, or `oid` alike.

`PRAGMA recursive_triggers = ON` remains mandatory on every authority connection, but it is not the sole
history defense. Complete INSERT conflict closure, unconditional immutable/status UPDATE closure, and
retained DELETE closure must preserve the old bytes with recursive triggers both on and off. This does not
weaken the separate connection-state assertion.

**Evidence.** `[V]` A local two-driver experiment under Node 24.15.0, with `node:sqlite` SQLite 3.51.3 and
`better-sqlite3` SQLite 3.53.4, compared the ordinary named-rowid direction with a random-text-primary-key
`STRICT, WITHOUT ROWID` alternative under 4 KiB pages, WAL/FULL, equivalent logical UNIQUE interfaces, and
equivalent complete guards. Across 220 performance runs it found
the named-rowid direction more robust for Session scans and terminal transitions. At the experiment's
`+768 B` sensitivity point, the `WITHOUT ROWID` candidate crossed a shape-sensitive b-tree payload cliff and
used 92.754 MiB versus 30.520 MiB at 20,000 rows; its observed maximum row payload moved from 866 to 1,122
bytes between the adjacent `+512 B` and `+768 B` shapes. This selects a layout direction; the padding and
column set were approximations, not final mutation DDL.

`[V]` The same local experiment's complete no-replace + immutable/status + retained guard set blocked
144/144 conflict-domain attacks across both SQLite drivers, all four replacement/UPSERT forms, and recursive
triggers ON/OFF while preserving exact old bytes. DELETE retention alone was bypassed in 72/72 attacks with
recursive triggers OFF; even with it ON, 18 conflict-update UPSERTs still changed history. A DELETE trigger
or the recursive-trigger pragma alone is therefore refuted as replacement closure.

This change adds the repository-path report at
`docs/reviews/internal-alpha/mutation-layout-benchmark-20260811.md`; its experiment script and raw results
remain non-durable local artifacts. Until the change is committed, the report must not be described as
version-controlled. It must not be cited as final-composition evidence.

**No compatibility path.** This is a fresh-v12 decision. There is no v11 schema assertion, migration,
backfill, dual reader/writer, `turn_`-prefixed alias, normalization adapter, or fallback to a
`turn_id`-primary-key/`WITHOUT ROWID` mutation table. The old logical `UUID PRIMARY KEY` shorthand and the
four-root-guard inventory are superseded, not supported beside this contract.

**Decisions #46–#47 revision and remaining gate.** Decisions #44–#47 now freeze the purpose/attribution,
lease/takeover, route/source, ingress, allocator, time/fence, purpose-parent semantics, and the five selected
physical directions for profile anchoring, parent topology, Action/attempt totality, route-column naming, and
Internal Alpha timing. The five guards above remain only Decision #43's caller-owned root-history/status
slice; they are not the complete mutation trigger inventory. `[U]` remain the complete physical mutation
column set and order, exact ordinary/typed-parent and two-seal layouts, exact FK/trigger SQL and object split/
count, complete index DDL, timing-policy carrier, writer/readers, initializer, and global manifest bytes.
Once those inputs are frozen, the
exact final DDL must be rerun through the two-driver layout, size/WAL, query-plan, transition, and complete
replacement-attack suite before implementation approval. The current hot-cache, single-process macOS/APFS
experiment establishes neither cold/concurrent fleet capacity nor production Postgres behavior.

---

## 44. Mutation purpose, attribution, recovery ownership, and lease verification are closed — ACCEPTED

**Context.** Decision #37 selected one unified TURN/ADMIN mutation table, while Decisions #41 and #42
separated interaction events, Transcript Actions, and tree-navigation source authority from mutation
ownership. The remaining open packet still allowed `OTHER_DECLARED`, did not bind each purpose to an
admission surface plus parent topology, used different logical lease-field names for TURN and ADMIN, and did
not close actor-versus-service attribution. A purpose string by itself is especially unsafe because
`RESTORE` and `ROUTE_RETIRE` each occur in more than one authority topology.

**Decision — the discriminator surface is closed.** Every TURN has exactly
`purpose = 'INTERACTION_TURN'`. Every ADMIN has exactly one of these thirteen purposes:

```text
CONFIG_RELOAD | COMPACTION | TREE_NAVIGATION | RESUME_EVENT | HIBERNATE |
RESTORE | ROUTE_REPLACE | ROUTE_RETIRE | SESSION_LAZY_RECOVERY |
SCOPE_DRAIN | WORKSPACE_CAPTURE | STARTUP | CLEANUP
```

`OTHER_DECLARED`, a null purpose, an unknown string, and every legacy alias are invalid. This is one enum,
not a promise that each string is sufficient dispatch authority.

**Decision — admission is the named semantic surface plus the exact parent topology.** The closed
classification is:

| Class | Allowed purpose | Required admission surface and topology |
|---|---|---|
| Interaction TURN | `INTERACTION_TURN` | `beginTurn`; exact fresh single-use `SESSION_MESSAGE` assertion, absent provider source, owner-first PSE CAS, mutation, then first INGRESS event. A retained-event/M2 branch is zero-DML until the accepted effect parent exists |
| Ordinary ADMIN | `CONFIG_RELOAD`, `COMPACTION`, `RESUME_EVENT`, `HIBERNATE`, `RESTORE`, `ROUTE_REPLACE`, `ROUTE_RETIRE` | ordinary `beginAdminMutation` semantic surface; all four claim-link fields null; no lazy-recovery, FAILED-recovery, navigation, or claim-owned parent |
| Tree-navigation ADMIN | `TREE_NAVIGATION` | dedicated retained Navigation Request plus exact attempt binding under ordinary PSE admission predicates; generic `adminIntent` cannot select it |
| Lazy-recovery ADMIN | `SESSION_LAZY_RECOVERY` | dedicated handoff/takeover surface; exact `RECOVERY_REQUIRED` lazy child plus its retained recovery operation/current owner epoch |
| Claim-owned ADMIN | `SCOPE_DRAIN`, `ROUTE_RETIRE`, `WORKSPACE_CAPTURE`, `STARTUP`, `RESTORE`, `CLEANUP` | internal claim-owned surface; exact committed claim/lifecycle child plus the purpose-specific retained secondary operation and substate |
| FAILED-recovery ADMIN | `RESTORE` | dedicated FAILED-recovery surface; exact FAILED PSE snapshot plus retained `platform_session_lifecycle_recovery_operations` owner/graph |

The names above identify semantic authority surfaces; they do not freeze a TypeScript exported identifier
where the living spec marks one `[U]`. `RESTORE` and `ROUTE_RETIRE` must never be dispatched from purpose
alone: the calling surface and exact parent graph select ordinary, claim-owned, or FAILED-recovery authority.
The ordinary surface's purpose parameter is a closed seven-member type, not an open string. Dedicated
navigation, lazy-recovery, claim-owned, and FAILED-recovery writers are not branches unlocked by caller data.

**Decision — actor and service attribution have one closed matrix.** Every mutation has a non-null current-
attempt trace at birth. A TURN has an exact fresh `SESSION_MESSAGE` actor assertion and null service identity.
Every actor-enabled mutation stores a trace byte-identical to the referenced assertion's trace, and that
assertion's retained consumption key makes it consumable by exactly one durable attempt. The minting
purpose and operation intent are established and revalidated by the trusted named writer, not inferred as a
schema fact from that one-use relation. Decision #45 selects the common
`platform_actor_assertion_consumptions` relation and its MUTATION/STEERING_EVENT XOR, one-use key, reverse
totality, and resubmission rules; only its final SQL bytes remain `[U]`. Every ADMIN has the one exact seeded
deployment-global service principal plus a non-null first-creator trace. The trusted named writer
derives both only from its authenticated service context; caller input, `adminIntent`, retained source
history, and an actor assertion cannot select or overwrite them. Only two ADMIN purposes also have an actor
assertion: `RESUME_EVENT` requires exact fresh `SESSION_RESUME`, and every new `TREE_NAVIGATION` execution
attempt requires its own exact fresh `SESSION_TREE_NAVIGATION`. The other eleven ADMIN purposes require a
null actor assertion. `CONFIG_RELOAD` and ordinary `RESTORE` are internal service-only surfaces in v1,
reachable only through their trusted named internal writers; neither is a public/caller-selectable actor path
or may reuse the Registry's existing `SESSION_RESTORE` action as actor authority.

The named writer re-resolves its source and validates the exact current assertion after acquiring its
scope/PSE locks and before the PSE owner CAS or any other first production write. A preliminary check,
retained first-attempt assertion, caller actor id, or purpose label is not current authority. Every new
tree-navigation attempt therefore gets a new assertion even though its retained Navigation Request keeps the
original source actor/assertion/trace as immutable history.

`[V]` The markerless Registry-v7 core schema now admits exact `SESSION_TREE_NAVIGATION` rows in interaction
grants and actor assertions and subjects that action to the existing exact Web Session-binding scope guard.
Its focused and cross-driver controls reject a missing/wrong binding and action aliases. This is only a
schema-vocabulary and local-guard slice: no fresh-v7 operational authorizer, writer/facade, current-assertion
revalidator, exact-complete operational reopen, or global manifest installs or consumes that action yet.
Until those pieces are implemented, tree-navigation admission still fails closed before it creates a
Request, mutation, PSE owner, clone, or provider call. The old operational Registry-v6 path is not extended
as a compatibility route.

**Decision — TURN and ADMIN share one verifier contract.** The unified physical field is exactly
`lease_verifier`, stored with SQLite storage class BLOB and length exactly 32 bytes. The raw lease capability
exists only in the opaque trusted handle and is never persisted. `lease_secret_hash`, TEXT/hex encoding,
variable-length verifier bytes, and a raw-capability database column are not alternate shapes. Database time,
the current PSE owner, and the exact verifier all participate in renewal or settlement; mutation id alone is
not a capability.

Ordinary TURN expiry follows its named reconciliation to `ABORTED_EXPIRED`. Ordinary, claim-owned, and
tree-navigation ADMIN leases follow their accepted `ABORTED`/`EXPIRED` settlement paths. Exactly two parent
topologies are takeover-capable: `SESSION_LAZY_RECOVERY`, and `RESTORE` with the exact FAILED-recovery parent.
For either one, deadline expiry leaves the same ADMIN mutation and the same retained recovery row RUNNING; it
only makes trusted takeover eligible. Generic renew, finish, abort, or expire cannot impersonate that
takeover.

Trusted takeover increments the same recovery owner's epoch by exactly one and atomically updates the linked
same ADMIN. The mutation root preserves its immutable first-creator service identity and trace; the retained
recovery row preserves its immutable first-creator service principal, trace, and reason. The recovery id,
mutation id, and immutable input also never change. The recovery row's current-owner tuple—owner epoch, owner
deployment epoch, lease owner id, 32-byte verifier, and database-time deadline—always names the current
handle, while the linked Admin verifier/deadline mirrors that current authority and fences the previous
handle. V1 intentionally adds no per-takeover attribution relation or new ADMIN attempt row; retained first-
creator history plus the current owner tuple is the accepted audit shape.

**No compatibility path.** Fresh v12 has no `OTHER_DECLARED`, unknown-purpose fallback, legacy purpose
mapping, actor/service default, `SESSION_RESTORE` substitution, `lease_secret_hash` alias, dual verifier
column, normalization, migration, dual reader/writer, or recovery-by-new-mutation adapter. Invalid legacy
rows fail exact-complete open rather than being repaired.

**Why.** Purpose is a classification label, not authority. Pairing a closed label with its named acquisition
surface and retained parent graph prevents a generic caller from reaching navigation, claim, or recovery
authority by spelling a privileged string. The attribution matrix preserves actor provenance only where an
interaction actor actually authorizes the attempt, while every ADMIN still has a trusted service owner.
Keeping takeover on the same root closes duplicate recovery authority without inventing a second attempt
history model in v1.

**Decisions #45–#51 revision and remaining gates.** The service-principal parent/seed, assertion-consumption
semantics, provider event tuple, configuration key C, binding-member projection, route/config totality,
same-origin navigation retry, FAILED-recovery graph/order, clean-rollback assertion resubmission policy, and
the complete mutation-root semantic package are now accepted. Decision #48 additionally freezes the ordinary
Admin purpose table's name, nineteen-column order, sole primary key, nullability matrices, parent timing, and
five local objects. Decision #49 freezes the service-principal namespace's exact markerless four-object local
fragment without claiming the seed or completed namespace. Decision #50 freezes and implements only the
zero-schema-object token/codec/write/assertion seam; it does not prove the future initializer's capture-before-
`BEGIN` call order, transaction, completed classifier, or global publication. Decision #51 freezes the local
configuration-C replacement fragment. It fixes thirteen/seven columns, ten local objects, keys/FK timing,
creator/completeness guards, and all local conflict domains, while v2 semantic codec/write/read/reopen and
the integrated Registry remain open. `[U]` remain the complete mutation/event/navigation/recovery column
order and DDL bytes outside those slices, final cross-topology
FK/guard SQL, ordinary purpose-specific finalizers, claim-owned secondary-parent substates, exact navigation
source/binding/result physical layout and stored-result enum, dispatch/effect parent required before M2,
exported admission names, writers/readers/reopen, and the final global manifest/tests. This freezes semantics,
while Decisions #48–#51 add only their explicitly bounded local contract/evidence; none grants Stage 4,
O12, Session-usability, or production credit.

`[R]` The checked-in markerless mutation-link slice predates Decisions #43–#44: it still asserts `turn_id` as
the physical primary key, admits a `DRAINING` mutation phase, and installs `mutations_phase_monotonic`.
Its historical green tests provide zero evidence for the final mutation root or link composition. Fresh v12
must replace that shape without an alias, migration, or compatibility reader.

---

## 45. Identity consumption, configuration totality, and FAILED recovery have one closed fresh-v12 graph — ACCEPTED

**Context.** Decisions #34, #36, #37, #41, #42, #43, and #44 selected the major authority owners but left
several cross-owner holes. A service-principal spelling had no exact parent. Actor assertions were described
as single-use without a carrier that also covered steering. Interaction events had no closed provider
identity. An M2 ingress replay could create durable work without proof that the first dispatch caused no
unknown external effect. Configuration identity stopped short of a completeness-sealed parent and was split
between a persisted display revision, binding bytes, route fields, and unresolved local-route ownership.
FAILED recovery could select an Admin before proving its retained recovery graph. Each hole admits a partial
or ambiguous committed state even though its neighboring table is locally valid.

**Decision — one sealed deployment-global service parent supplies attribution vocabulary only.** Fresh
publication accepts one trusted service-principal seed and inserts exactly one row into
`platform_service_principals`. The relation is deployment-global, not organization-scoped. Its only semantic
field is `service_principal_id TEXT COLLATE BINARY PRIMARY KEY` in a `STRICT, WITHOUT ROWID` table:
1..1,024 bytes of well-formed UTF-8, no NUL, no normalization, and no new platform-id prefix. It has no
active/revoked state, credential, role, display metadata, or epoch. Exact
completion reopens only against the same seed bytes. The row is inserted before every Registry consumer and
the `registry:7` marker seals the namespace; no later insert, replacement, update, or delete is valid.

Only `initializeControlPlaneV12` accepts the semantic seed or inserts this row. Fresh publication requires
the one-time creation attribution's service-principal bytes to equal the seed; completed classification
requires the same seed bytes and performs zero writes. Existing-only Web/Runtime openers do not accept a seed
argument. Because Alpha deliberately has one principal spelling, service-id equality is never an ownership,
authorization, renewal, takeover, or settlement predicate; those decisions remain fenced by the exact
authenticated service context, scope/deployment owner, verifier, database time, and retained topology.
Component and audit distinction comes from purpose, trace, reason, and that retained topology—not another
principal spelling.

Every fresh-v12 scalar that claims service-principal attribution has an immediate exact parent edge, including
Admin mutations, binding/profile/Registry audit creators, recovery, cleanup, and orphan-handling records.
TURN attribution keeps this field null. `producer_service_identity` is not in this namespace: Runtime
producer evidence retains its separate producer parent. A service-parent row proves a known spelling only.
It does not authenticate a caller, grant a role, or satisfy an owner/deployment fence; factory-owned trusted
service context plus the exact scope, deployment, recovery-owner, and lease predicates remain mandatory.

**Decision — one assertion-consumption authority covers mutation and steering.** The accepted semantic
relation is `platform_actor_assertion_consumptions`:

```text
assertion_id                         globally unique consumed assertion
org_id, agent_id, session_id         exact Session
consumer_kind                        MUTATION | STEERING_EVENT
consumer_mutation_id                 MUTATION arm only
consumer_source_application_id       STEERING_EVENT arm only
consumer_source_installation_id      STEERING_EVENT arm only
consumer_source_conversation_id      STEERING_EVENT arm only
consumer_source_event_id             STEERING_EVENT arm only
consumed_at_ms                       authority database time
```

`assertion_id` is the one-use primary identity. The MUTATION arm requires exactly its mutation id and every
provider field null. The STEERING_EVENT arm requires the complete four-field provider tuple and a null
mutation id. Partial tuples are invalid. Session+mutation and Session+provider-tuple are independently unique.
Consumption has an immediate exact assertion parent. For MUTATION, it has an immediate exact Session-scoped
mutation parent and every actor-enabled mutation has a deferred reverse edge requiring its one consumption.
For STEERING_EVENT, consumption-to-event is deferred so consumption may be inserted first, while event birth
immediately requires the exact consumption. This is a closed XOR, not a nullable polymorphic FK that
`MATCH SIMPLE` may bypass.

The reverse relation is value-exact, not merely existential. A MUTATION consumption's `assertion_id` is
byte-identical to that mutation's `actor_assertion_id`. An INGRESS event's immutable origin
actor/assertion/trace is byte-identical to its M1 mutation's actor/assertion/trace, whose assertion is the one
consumed by that mutation. A STEERING_EVENT consumption's `assertion_id` is byte-identical to the event's
`origin_actor_assertion_id`, and the event's origin actor/trace is byte-identical to that assertion. A valid
assertion or consumption belonging to a different consumer cannot satisfy any of these edges.

The exact action matrix is:

| Consumer | `consumer_kind` | Required current assertion |
|---|---|---|
| TURN attempt | `MUTATION` | `SESSION_MESSAGE` |
| RESUME_EVENT Admin attempt | `MUTATION` | `SESSION_RESUME` |
| TREE_NAVIGATION Admin attempt | `MUTATION` | `SESSION_TREE_NAVIGATION` |
| accepted steering event | `STEERING_EVENT` | `SESSION_MESSAGE` |
| every other Admin | no consumption | actor assertion must be null |

The first ingress event does not consume the assertion a second time; M1's mutation consumption is its origin
proof. Any future effect-fenced M2 gets a fresh `SESSION_MESSAGE` assertion while the event's original
actor/assertion/trace stay immutable history. A navigation Request does not consume separately: its first
historical assertion is consumed by the ordinal-one Admin, and every later attempt consumes its own fresh
assertion. Before the first write, the named writer locks and revalidates authenticated actor/session,
current identity, grant, Web
binding, action/scope, trace, Session row version, and unconsumed state.

For ordinal one, the Request's retained origin actor/assertion/trace is byte-identical to the first Admin's
current actor/assertion/trace and to that Admin's MUTATION consumption. Later attempts retain the Request
origin unchanged and bind only their own fresh assertion/trace under the same-origin-actor rule.

Here `fresh` means current, unexpired, and unconsumed at the locked revalidation point. A fully known rollback
may exact-resubmit the same still-fresh assertion only for the same frozen operation and source. Expiry,
revocation, policy/scope drift, or any changed input requires new authorization. A COMMIT whose outcome is
unknown freezes the handle: exact reopen classifies the attempt as committed only from the exact retained
consumption plus complete consumer graph, and as rolled back only when all of it is absent under the clean
pre-state. A partial or differently bound row is fatal. Row existence classifies durable state; it does not
pretend to settle an unknown external effect.

**Decision — interaction events use one explicit provider tuple.** Every event has non-null BINARY
`source_application_id`, `source_installation_id`, `source_conversation_id`, and `source_event_id`. Each is
trusted-adapter input, 1..1,024 bytes of well-formed UTF-8, contains no NUL, and is byte-preserving. The exact
Session plus all four fields is the semantic event identity; there is no second platform-generated event id
or normalized alias. An INGRESS has null queue ordinal and is unique for its exact Session and accepted owner
mutation. A STEERING event has a positive, owner-local, gap-free queue ordinal and is unique by both the
Session/provider tuple and Session/owner/ordinal. The accepted owner remains immutable first-acceptance
history, never M2 ownership or a renewable capability.

M1 admission is one transaction after the common locks and assertion revalidation:

```text
PSE owner CAS -> insert M1 -> consume assertion -> insert ACCEPTED INGRESS event -> COMMIT -> prompt
```

A new steering admission first locks and revalidates the current owner/source, then exact-checks same-source
replay under that lock before persisting an assertion. Exact replay of an existing current or terminal source
performs zero DML. Only an absent source consumes a fresh assertion, inserts the event, commits, and then
enqueues. An outcome-known rollback leaves neither consumption nor event. No prompt, queue delivery, or
external acknowledgement precedes the relevant COMMIT.

**Decision — navigation identity is random and retry is same-origin only.** Before calling authority, the
trusted interaction adapter generates and durably retains `tnr_` plus the canonical unpadded 22-character
base64url encoding of 16 CSPRNG bytes. It reuses that id only for transport retry of the exact frozen source;
neither adapter nor platform derives it from actor, target, options, summary, request bytes, or a digest. The
Request's original actor remains immutable source history. Only that byte-identical actor may create an
eligible later attempt for the same Request, and every attempt still consumes a fresh current
`SESSION_TREE_NAVIGATION` assertion whose trace may differ from history. A different actor must submit a new
independently random Request id under ordinary admission and can never take over the existing Request.

**Decision — M2 remains zero-DML fail-closed until dispatch/effect authority exists.** Event durability plus
an aborted M1 does not prove that model, tool, or network effects never escaped. Before a cross-owner ingress
execution is implemented, a retained dispatch/effect parent must prove either `NEVER_DISPATCHED` or exact
idempotency-keyed terminal accounting for every possible effect. Until that parent, codec, writer, reopen,
and negative matrix are accepted and installed, the locked M2 path rejects before inserting an assertion,
consumption, mutation, Action, or any other row. The eventual allowed order is fresh assertion revalidation,
PSE CAS, M2, consumption, read-only exact event validation, COMMIT, and only then dispatch behind that effect
fence; M2 never updates the event's first owner or source evidence.

**Decision — complete configuration identity is one sealed C everywhere.** Registry configuration references
are inserted child-first and the immutable configuration parent is inserted last with exact Tool/Skill counts,
contiguous per-kind ordinals, `configuration_digest`, and `resolved_bundle_digest`. Parent birth seals the
complete child set. Reference-to-configuration parent edges are deferred only to permit that child-first
order; every reference's asset parent is immediate, and the parent-birth completeness guard runs when the
parent is inserted. There is no separate resolution-proof parent. Trusted publication, every reader, and
exact-complete reopen reconstruct canonical Registry configuration/reference bytes and verify the derived
bundle rather than trusting a caller-supplied projection. The exact BINARY key is:

```text
C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
```

The successor `document_version = 4` deployment binding retains canonical bytes as its sole content authority.
Ordered `fleet_deployment_binding_members` rows are a child-first, binding-last completeness projection: each
names one exact Session and C, ordinals are contiguous, the declared count is exact, and trusted writer/read/
reopen code reconstructs and byte-compares the canonical binding. Projection rows cannot be independently
edited or treated as a second binding definition. Member-to-binding is deferred only for binding-last
publication; member-to-Session/C parents are immediate, and binding birth seals the exact member set.
Binding-v3 `config_digest` bytes, ids, files, and goldens are never accepted as v4.

Every route resolves exactly one configuration owner. A FLEET route has an all-non-null binding id/digest/
publication-epoch selector plus member ordinal that closes to the exact member C. A `SESSION_LAZY` or
`FAILED_RECOVERY` route has all of those fields null and closes instead to its exact Session-local Turn or
recovery owner carrying the same C. The route-generation parent interface includes Session, route id,
generation, sandbox instance, deployment epoch, and C. A partial selector, unsealed configuration, wrong
member, or configuration-less local route cannot satisfy totality.

Every unified mutation freezes source/admission C. It has no generic target-C fields. Only the retained
purpose-specific `CONFIG_RELOAD` or `ROUTE_REPLACE` transition parent may supply a target C, and its exact
finalizer proves the accepted transition. Fresh v12 persists no `config_revision`; display text is derived
from version plus digest and never enters authority equality or a canonical hash.

**Decision — the mutation-root transition matrix is closed.** A route-less RUNNING Turn may
attach exactly once from all-null route identity to the exact newly prepared/current Session-local route,
only while it remains the current owner, its source C is unchanged, and the route's full C/deployment/sandbox
identity matches the retained lazy-start graph. It can never detach, reattach, change C, or point at another
generation. Separately, an unexpired ordinary TURN/ADMIN lease may renew only the same current mutation lease
in the same deployment using the exact 32-byte verifier; renewal strictly advances only its bounded database-
time deadline and revalidates, without rewriting, every frozen current snapshot/CAS field. It never changes
or invents the mutation owner, verifier, or deployment. An expired lease cannot be resurrected. For exactly
the two takeover-capable recovery topologies selected by Decision #44, unexpired renewal additionally requires
the same recovery `owner_epoch`, owner deployment epoch, lease owner id, and verifier and strictly advances
only the bounded deadline on the recovery parent plus linked RUNNING Admin. An eligible `owner_epoch + 1`
takeover replaces the recovery parent's owner epoch, owner deployment epoch, lease owner id, verifier, and
deadline, and atomically mirrors only the new verifier/deadline onto the same RUNNING Admin; it
does not rewrite the mutation's first-creator attribution, source C, snapshots, id, purpose, or parent graph.
The already accepted purpose-specific monotonic status, terminal-time, and committed-context-digest edges
remain the only other root updates. Every other identity, attribution, source, parent, route, generation,
verifier, deadline, and first-creator change is forbidden. These are explicit state-matrix transitions, not
compatibility exceptions or an `UPDATE OF` allowlist.

This matrix applies only to the mutation-root fields and relations that Decision #45 creates or modifies.
Existing route, startup, batch, Workspace, lazy-startup/recovery, and other accepted state machines retain
their own closed guards; this decision neither generalizes nor supersedes those transitions.

**Decision — FAILED recovery admits the whole graph in one recovery-first transaction.** The common lock and
write order is normative:

```text
platform authority -> SESSION_LAZY scope -> product Session -> PSE -> selected reconciliation
PSE CAS -> Scope CAS -> Recovery R -> Route G -> Batch B seal -> Startup S
        -> Admin mutation M -> Workspace restore W -> COMMIT
```

The exact pre-state is product Session `ACTIVE`; PSE `FAILED + OPEN`, no owner/route, selected reconciliation,
exact row version and next generation; plus `SESSION_LAZY + IDLE` with no batch. The two CASes select M and B
and advance only their accepted versions/epochs. R must be born while named M is absent, is unique for exact Session+M, and freezes
the complete snapshots and R/M/B/G/S/W/C/profile/source/Workspace/owner identities. G is ordinal zero; B is
the declared-one-member completeness seal; S is INTENDED; M is service-only
`ADMIN + EXCLUSIVE + RESTORE + RUNNING`; W is the final exact RUNNING restore. Deferred forward cycles plus
immediate reverse/child guards make every node mandatory and byte-equal at COMMIT. M cannot be born through
ordinary RESTORE with a synthetic or missing R graph.

There is no extra FAILED-recovery selector/binding relation: the selected PSE Admin plus R's unique Admin key
is the one owner proof. No Docker, restore, filesystem, Health, or other effect starts before known COMMIT or
exact-complete reopen. The admission graph remains non-current until the separate exact selector-first
`FAILED -> RESTORING` reconciliation boundary commits; external recovery effects wait for that boundary too.
Unknown admission or boundary COMMIT accepts only exact pre-state or complete post-state; partial state is
fatal. Takeover retains the same R/M and immutable creator/input bytes, increments owner epoch exactly once,
replaces R's owner deployment epoch, lease owner id, verifier, and deadline, and atomically mirrors only the
new verifier/deadline onto M. It never creates a second recovery or Admin.

**Decision — nullable closure and replacement closure are global acceptance conditions.** Every optional
composite selector introduced here has an explicit all-null/all-non-null CHECK and an exact reverse guard;
no semantic edge relies on SQLite `MATCH SIMPLE` over a partial tuple. Every new primary, UNIQUE, partial-
UNIQUE, or rowid conflict domain has a `BEFORE INSERT` no-replace predicate, unconditional authority-identity
UPDATE protection, and retained DELETE protection. This includes service seed, assertion consumption,
provider event identities, configuration/reference seals, binding/member ordinals, route-generation/C keys,
recovery/Admin uniqueness, and navigation request/binding/result domains. Every new route UNIQUE also enters
Decision #43's complete replacement-attack matrix. Adding a future conflict domain without extending the
corresponding guard and global assertion invalidates the composition.

The executable acceptance matrix must preserve old bytes under direct DML, `REPLACE`, `INSERT OR REPLACE`,
`UPDATE OR REPLACE`, and conflict-update UPSERT with recursive triggers both ON and OFF, using both pinned
publication and operational SQLite drivers. Mandatory `recursive_triggers = ON` remains connection policy,
not the history defense.

**Decisions #47–#48 physical revision.** The one ordinary retained purpose relation, separately typed navigation/
lazy/FAILED/claim parents, Action first-plan seal, and per-attempt seal now have an accepted physical
direction. Every primary or UNIQUE identity they introduce, plus the singleton `model_profile_digest` parent,
must enter the complete replacement-attack closure and exact global manifest described above. Decision #48
freezes the ordinary relation's exact table name, sole primary key/conflict domain, index-free shape, and four
named local guards; its `no_replace`, unconditional same-value-including immutability, and retention semantics
instantiate that closure for this one slice. The typed-parent and seal relation names/inventories, exact SQL
statement bytes, cross-topology guards, and normalized global-manifest bytes remain `[U]`; neither decision
weakens this decision's global acceptance condition.

**No compatibility path.** This is a fresh-v12 cutover. Binding v3, terminal response v1, persisted
`config_revision`, canonical `config_digest`, the pre-#45 Registry-v7 schema bytes, old binding/config/request/
result hash domains and goldens, mutation-only assertion consumption, derived navigation ids, cross-actor
Request takeover, mutation-first FAILED recovery, partial nullable selectors, and M2 without effect evidence
are rejected—not migrated, aliased, dual-read, repaired, or used as fallback. Existing databases and local
binding files are fully reprovisioned under Registry v7/authority v12 and the new versioned domains.

**Why.** The smallest safe authority is not the smallest number of tables; it is one committed graph in which
every identity has exactly one source, every required relationship is total, and retry can distinguish clean
rollback from committed work without guessing external effects. Namespace-only service attribution avoids a
false authentication model. One consumption ledger avoids double-spend gaps between mutation and steering.
Sealed C prevents binding, route, mutation, and recovery from naming different executable bytes. Recovery-
first admission makes the durable recovery owner exist before its privileged Admin can become current.

**Evidence boundary and remaining gates.** `[U]` This decision freezes the semantic relations, closed values,
keys, transaction ordering, retry policy, and no-compatibility cutover. It does not yet freeze the complete
mutation/event/navigation/recovery column order, every affinity/default, index layout, deferred-FK SQL,
trigger names or statement bytes, object counts, normalized global manifest, canonical codec implementation,
or final schema SQL. Decision #47 later freezes five physical directions; Decision #48 freezes only the exact
ordinary-purpose table/local-object slice stated there, not its literal SQL bytes or the remaining object
inventory. The exact dispatch/effect parent remains unselected, so M2 remains disabled. Final
Registry-v7 writer/read/reopen integration, binding-v4 codec and goldens, physical mutation-root DDL and late guards,
initializer composition, existing-only operational openers, Better/node cross-driver DML/race/crash matrices,
and exact Fable 5/high review are still required. The pre-#45 46-test Registry fragment, binding-v3 tests,
disposable prototypes, and historical mutation-link green suites prove only their old slices and grant no
Stage 4, O12, Session-usability, or production credit.

---

## 46. Unified mutation roots have one closed semantic package — ACCEPTED

**Context.** Decisions #43–#45 closed mutation identity/layout direction, purpose and attribution, surrounding
configuration/event authority, and recovery ownership, but did not yet select one complete root projection.
Leaving profile identity, route evidence, ingress identity, entry allocation, database time/fencing, or
purpose-parent closure as interchangeable shapes would let two locally valid writers commit different
authority facts for the same logical mutation.

**Decision — model attribution is digest-only and deployment-sealed.** A TURN carries one non-null immutable
`model_profile_digest`: exact bare 64-character lowercase SHA-256 hex copied at admission from the validated,
sealed deployment-owned canonical non-secret model-profile source. An ADMIN carries null. The root has no
model-profile id, provider, base URL, credential, mutable selector, or id-plus-digest alternative. A changed
profile requires a separately fenced deployment transition, a new deployment epoch, and the newly sealed
source; there is no in-place source UPDATE/rotation, and an existing mutation never retargets to the new digest.

**Decision — source C and optional route authority are complete.** Every TURN and ADMIN freezes the same
always-non-null source/admission key
`C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`. Its optional route
authority is the exact Session-scoped
`(route_id, generation, sandbox_instance_id, route_deployment_epoch, C)` projection: the four route-specific
values are all null or all non-null, and a non-null projection must equal one exact route-generation parent for
the same Session and C. `admission_deployment_epoch` is a separate first-admission fence, never inferred from
the route deployment epoch. A route-less RUNNING TURN may attach exactly once to the current complete route
only while it remains the PSE owner, its admission deployment epoch is current, and the route carries its
byte-identical frozen C. Partial attachment, detach, reattachment, different generation/sandbox/deployment/C,
and every ADMIN route rewrite fail with old bytes unchanged.

**Decision — the TURN root carries the exact first-ingress fact.** Every TURN has the indivisible byte-exact
provider tuple `ingress_source_application_id`, `ingress_source_installation_id`,
`ingress_source_conversation_id`, and `ingress_source_event_id`, plus `ingress_digest` with SQLite storage
class BLOB and length exactly 32. Every ADMIN has all five values null. The digest is the raw canonical-request
digest, never TEXT/hex. M1 admission has the normative order `PSE owner CAS -> M1 -> assertion consumption ->
INGRESS event -> COMMIT`. At event birth, the exact same Session event is `event_kind = INGRESS` and
`delivery_state = ACCEPTED`; its accepted owner is M1, its provider tuple and raw digest equal the root, its
origin actor is the referenced assertion's actor, and its origin assertion and trace equal M1's actor assertion
and trace. The event-to-root edge is immediate and the root-to-not-yet-born-event edge is commit-deferred, so
omission or substitution cannot commit. `ACCEPTED` is the required admission state, not a claim that the event
can never make its separately accepted monotonic transition to `CONSUMED`.

**Decision — TURN and ADMIN share one exact entry allocator.** `next_sequence` is non-null on both kinds and
is born at integer one. In the same atomic authority transaction, a complete plan containing `n > 0` new
physical entry attempts receives exactly the contiguous interval from old `next_sequence` through
`old + n - 1`, and the root advances to exactly `old + n`. The coupling is bidirectional: every new owner entry
requires that exact advance, and every advance requires exactly that new child set. A bare or same-value
write, decrement, gap, reuse, caller-selected value, partial plan, entry without advance, advance without
entries, or reconstruction from `MAX(mutation_sequence)` fails. Exact retry of an already retained plan is
read-only and advances zero; retained aborted attempts keep their consumed numbers.

**Decision — lease, time, and deployment fencing have one common meaning.** Both kinds use the exact non-null
field `lease_deadline_at_ms` and Decision #44's exact 32-byte BLOB `lease_verifier`. Deadline derivation,
expiry, renewal bounds, `started_at_ms`, and `ended_at_ms` use authority-database time, never caller or Runtime
wall time. `started_at_ms` is non-null and immutable at birth. `ended_at_ms` is null while the root is
nonterminal, changes to the statement's database time exactly with the one legal terminal transition, and is
then immutable. Positive immutable `admission_deployment_epoch` equals the locked global deployment epoch at
birth; ordinary renew, stage, and settle require it still current and never rewrite it. Only the two
Decision-#44 recovery topologies may cross that fence through their dedicated takeover: the recovery parent's
current owner deployment epoch governs the new handle, while the mutation's first-admission epoch remains
unchanged.

**Decision — purpose authority is parent-first, exclusive, and closed before COMMIT.** Every ADMIN has exactly
one compatible retained purpose parent across the closed Decision-#44 topology arms; a TURN has none. For an
arm whose compatible ordinary or typed purpose parent is born in the same transaction, the trusted named
writer pre-mints the mutation id, inserts that exact parent before root M, and uses a commit-deferred
parent-to-future-M edge solely for this parent-first cycle. M birth must already see and exact-compare the one
legal parent for kind, purpose, Session, immutable snapshots, and source C; every other arm must be absent,
and the reverse exact guard makes both sides mandatory at COMMIT. A parent cannot be attached, changed, or
replaced after M birth. A claim-owned ADMIN additionally references Decision #36's exact lifecycle child,
which was committed before the mutation transaction and is reached through an immediate FK; that existing
child is not the same-transaction purpose parent and has no deferred edge to future M. The claim-owned arm's
purpose-specific retained secondary operation remains its compatible typed purpose parent. The root adds no
navigation, recovery, or transition operation-id selector and no target-C field; only the exact
`CONFIG_RELOAD` or `ROUTE_REPLACE` purpose parent may carry target C. Decision #36's four-field scope-claim
link remains required for claim-owned roots and is not replaced by this XOR. The sole permitted post-birth
root attachment remains the route-less RUNNING TURN transition above; the root-first INGRESS cycle is event
evidence, not an ADMIN purpose-parent exception.

The two recovery admissions preserve their distinct accepted statement orders. Lazy handoff is exactly
`PSE/Admin selector CAS + child recovery-selector CAS -> recovery R -> Admin M -> COMMIT`: R is visible before
M, while selector/R forward edges to the not-yet-born rows are deferred and the reverse guards close the exact
graph. FAILED recovery is exactly `PSE CAS -> SESSION_LAZY scope CAS -> recovery R -> route G -> one-member
batch B seal -> startup S -> Admin M -> Workspace restore W -> COMMIT`; R is born before M and W remains the
last mandatory child. No ordinary writer, mutation-first variant, root-first purpose attach, or later repair
may manufacture either graph.

**No compatibility path.** Fresh v12 rejects `model_profile_id` or an id/digest pair,
`lease_expires_at_ms`, a two-field `expected_route_id + expected_generation` projection without sandbox,
route-deployment, Session, and C equality, packed `ingress_event_ref` or concatenated provider identity,
TEXT/hex ingress digests, TURN-only allocation with an absent/defaulted ADMIN `next_sequence`, persisted
`config_revision`, and post-birth purpose-parent attachment. None is migrated, aliased, dual-read/written,
normalized, or accepted as fallback; old databases are reprovisioned.

**Decisions #47–#48 revision and boundary.** This decision freezes the logical root facts, branch nullability,
exact cross-parent equality, immutability/state/time transitions, transactional coupling, and the immediate-
versus-commit-deferred semantic edges above. Decision #47 additionally freezes the singleton profile-digest
parent, one-ordinary-versus-typed-purpose-parent direction, two-level Action/attempt plan sealing, the four
unified route-column names, and the caller-independent Internal Alpha 60/15-second policy. Decision #48 then
freezes the ordinary purpose carrier's exact table/column/sole-key shape, FK timing, and five-object local
inventory. `[U]` remain the complete mutation-root and seal physical columns/order, typed-purpose and seal/
timing carriers, affinities/defaults beyond stated constraints, exact SQL statement bytes, cross-topology
guards and complete global object manifest, codecs, writers/readers/reopen, initializer composition, and
executable cross-driver/race/crash tests. The five
Decision-#43 guards are only its caller-owned root history/status guards; route attachment, lease/takeover,
ingress equality, allocator coupling, purpose XOR/reverse closure, and recovery graph closure require their
own still-unfrozen physical guard inventory. This semantic acceptance grants no implementation, Stage 4,
O12, Session-usability, or production credit.

**Why.** A mutation root is the durable boundary between admitted authority and every child attempt. One
canonical profile fact, route/config fact, ingress source, allocator, database clock/fence, and pre-existing
purpose parent lets reopen classify a transaction from retained bytes without trusting caller convention or a
late repair.

---

## 47. Fresh-v12 mutation roots have one accepted physical-direction package — ACCEPTED

**Context.** Decision #46 closed the mutation-root semantics but deliberately left several materially
different physical directions interchangeable. A digest copied from an unanchored startup object cannot prove
that the database and the model client used the same profile. A single nullable purpose mega-relation would
erase the topology distinction that authorizes ordinary, navigation, recovery, and claim-owned Admin work.
An Action count/digest plus an allocator rule does not by itself prove that either the first invariant plan or
each physical attempt is complete. Different TURN/ADMIN route-column spellings create two physical interfaces
for one logical projection. Finally, a caller-selected lease duration or a Runtime-clock deadline would undo
the database-time lease authority already accepted by Decisions #44–#46.

**Decision — the authority singleton anchors the model profile used by the client.** Fresh v12 adds exactly
`model_profile_digest` to the existing `platform_authority_state(singleton = 1)` row. It is non-null,
byte-exact under BINARY comparison, immutable, retained, and an exact UNIQUE parent key containing the bare
64-character lowercase SHA-256 selected by Decision #46. The fresh initializer validates and canonicalizes
one deployment-owned non-secret model-profile source once; that same validated canonical source both derives
this digest and constructs the actual model client. An independently parsed, defaulted, or separately selected
client profile is invalid.

Fresh initialization, exact-complete reopen, and Runtime startup each recompute from their validated canonical
source and byte-compare the result with the singleton before admitting work. Every TURN has an immediate exact
foreign key from its non-null `model_profile_digest` to that singleton key; every ADMIN keeps the field null.
The singleton value cannot be updated, replaced, or repaired in place. Fresh v12 implements no profile-change
transition. Any future change must first be accepted as the separately fenced deployment/new-lineage
transition and new deployment epoch that Decision #46 requires; it cannot be smuggled in as an UPDATE. No
profile catalog, second selector, compatibility row, or digest-only fallback is introduced.

**Decision — ordinary Admin work shares one narrow relation; privileged topologies keep typed parents.** The
seven ordinary purposes are exactly `CONFIG_RELOAD | COMPACTION | RESUME_EVENT | HIBERNATE | RESTORE |
ROUTE_REPLACE | ROUTE_RETIRE`. They use one retained, immutable purpose relation with a closed discriminator,
one exact Session-scoped mutation-root key, byte-identical source C and immutable admission snapshots. Only
the `CONFIG_RELOAD` and `ROUTE_REPLACE` arms may carry target C; every other ordinary arm has no target C, and
the mutation root never gains target-C columns.

Tree navigation, `SESSION_LAZY_RECOVERY`, FAILED recovery, and claim-owned work do not enter that ordinary
relation. Each retains its separately typed source/recovery/lifecycle parent topology. Claim-owned roots also
retain Decision #36's exact four-field `scope_claim_*` link; the typed purpose parent neither replaces nor
duplicates that link. Across the one ordinary relation and those typed relations, ADMIN birth requires exactly
one compatible row for the exact kind, purpose, Session, source C, and immutable snapshots, with every other
arm absent. The compatible parent is inserted first; only its edge to the pre-minted future mutation may be
commit-deferred. Root birth must see and exact-compare it, the reverse relation makes both sides total at
COMMIT, and no row may be attached, changed, or replaced after root birth. This is intentionally not one
nullable polymorphic mega-table.

**Decision — Action planning has two totality seals.** Every retained Action has one Action-scoped first-plan
totality seal over a positive complete ordered attempt-invariant plan. Every physical attempt has a second
totality seal keyed by the exact Session, Action, and owner mutation. That attempt seal closes the positive
entry count, complete Action ordinals, byte-exact copy of the first plan, exact contiguous mutation-sequence
interval, and the corresponding root `next_sequence` advance. A committed Action with zero plan entries, an
Action or attempt with a missing/extra/duplicate ordinal, an entry without its complete attempt seal, an
allocator advance without the exact sealed entry set, a first-plan entry attached after the first-plan seal,
and an attempt entry attached after that exact attempt's seal are invalid.

Same-attempt and eligible cross-owner retry read and byte-compare the complete retained first plan and complete
attempt rows. A matching count or digest is only a conflict fast-path and never authorizes retry. An exact
already-retained attempt remains read-only and consumes no second range; retained aborted attempts keep their
sealed range. These two seals close Decision #41's logical plan and Decision #46's bidirectional allocator as
one physical direction; they do not introduce an Action lifecycle state machine.

**Decision — TURN and ADMIN use the same physical route-column interface.** The optional route projection on
the unified root uses exactly these four physical names for both kinds:

```text
route_id
generation
sandbox_instance_id
route_deployment_epoch
```

Their all-null/all-non-null totality, same-Session route parent, source-C equality, and transition rules remain
those of Decision #46. This explicitly supersedes Decision #36's mutation-root `expected_route_id`,
`expected_generation`, `expected_sandbox_instance_id`, and `expected_route_deployment_epoch` physical names.
An API may describe these values as an expected snapshot, but fresh-v12 storage has no `expected_*` alias,
view, duplicate column, migration, dual writer, or fallback.

**Decision — Internal Alpha timing is composition-sealed and caller-independent.** The non-test Internal
Alpha composition fixes exactly a **60,000 ms mutation lease TTL** and a **15,000 ms Runtime renewal
scheduling cadence**. The named authority writer derives every mutation deadline only from authority-database
time plus the fixed TTL; callers and Runtime cannot supply or override a TTL, deadline, or cadence. The
15-second cadence decides only when Runtime attempts renewal. It is not an expiry observation, does not create
client-clock authority, and does not weaken final database-time settlement.

The required non-test initializer/opener composition exposes no timing override. A narrower dependency-
injection seam may use shorter values only in tests and is unreachable from that composition. The exact
physical carrier, if any, and its initializer/reopen/manifest treatment remain `[U]`. The 60/15-second pair is
an Internal Alpha operational contract, not production-scale evidence; production timing values and their
scale measurements remain `[U]` and require a later explicit decision.

**Global closure and no compatibility path.** Every new primary or UNIQUE conflict domain required by these
directions—including the singleton profile key and both plan-seal identity domains—enters Decision #45's
complete no-replace/immutable/retained attack closure and the exact global manifest. The ordinary and typed
purpose parents and both seals are retained history. No predecessor purpose mega-row, Action-without-seal,
attempt-without-seal, caller-selected timing, old route-column spelling, migration, alias, dual read/write, or
repair path is accepted.

**Decision #48 revision and boundary.** This decision freezes only the five physical directions and required
key/totality semantics above. Decision #48 later freezes the ordinary purpose relation's exact table name,
nineteen-column order, sole composite primary key, lack of any secondary index/default/generated/rowid shape,
null matrices, immediate-versus-deferred parent edges, and exact five local object names/order. `[U]` remain
both plan-seal names and layouts, the timing policy's physical carrier/table/columns, the complete mutation-
root and typed-purpose column sets/order, exact SQL statement bytes and cross-topology trigger split, canonical
global-manifest bytes, codecs, writers/readers/reopen implementation, and final cross-driver/race/crash/size/
WAL/query-plan tests. No physical DDL or implementation is authorized by implication. This acceptance grants no Stage
04, O12, Session-usability, Web, or production credit.

**Why.** These are the smallest physical commitments that make one retained database answer each authority
question: which canonical model profile constructed the client, which one parent authorized an Admin, whether
an Action and each attempt are total, which route tuple the root carries, and which database-clock policy
bounded the lease. The remaining SQL can now be designed and measured without reopening those semantics.

---

## 48. Ordinary Admin purpose authority has one exact markerless five-object slice — ACCEPTED

**Context.** Decision #47 selected one narrow retained relation for the seven ordinary Admin purposes but
left its physical identity, snapshot projection, parent timing, and local guard inventory interchangeable.
That is too open to implement safely: a historical-route row, a late-attached purpose, or an unguarded
replacement conflict could each satisfy only part of the parent-first authority graph.

**Decision — one exact table owns the ordinary-purpose relation.** The table is named exactly
`platform_ordinary_admin_mutation_purposes` and is `STRICT, WITHOUT ROWID`. Its exact physical column order is:

```text
org_id, agent_id, session_id, admin_operation_id, purpose,
admission_deployment_epoch,
expected_lifecycle_state, expected_row_version,
expected_previous_reconciliation_id,
config_version, configuration_digest, resolved_bundle_digest,
route_id, generation, sandbox_instance_id, route_deployment_epoch,
target_config_version, target_configuration_digest,
target_resolved_bundle_digest
```

Its sole physical identity and sole conflict domain is
`PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id)`. It has no second `UNIQUE`, explicit or
implicit secondary index, schema default, generated column, integer rowid alias, or hidden rowid. Identifier,
state, and digest text retains the exact BINARY semantics already accepted for its parent domains; epoch,
version, and generation values retain their accepted integer domains. This decision adds no normalization or
alternate affinity.

`purpose` is exactly the closed BINARY enum `CONFIG_RELOAD | COMPACTION | RESUME_EVENT | HIBERNATE | RESTORE |
ROUTE_REPLACE | ROUTE_RETIRE`. The four primary-key fields, `purpose`, positive
`admission_deployment_epoch`, `expected_lifecycle_state`, positive post-CAS `expected_row_version`, and all
three source-C fields are non-null. `admin_operation_id` uses Decision #43's exact canonical lowercase
UUIDv4 grammar. `expected_previous_reconciliation_id` is nullable. The four route columns are either all null
or all non-null; when non-null they join source C to one exact same-Session route generation and its generation
and deployment epoch are positive. Target C is likewise either all null or all non-null. It may be non-null
only for `CONFIG_RELOAD` or `ROUTE_REPLACE`; all five other purposes require it all null. Source and present
target C retain Decision #45's positive version and exact bare lowercase SHA-256 digest domains. This slice
deliberately does not require target C for every `CONFIG_RELOAD` or `ROUTE_REPLACE`; that purpose-specific
requirement and its finalizer remain a later decision.

**Decision — parent timing is exact.** The product `platform_sessions` Session, source C on
`platform_agent_config_versions`, a present route+C on `route_generations`, a present target C on
`platform_agent_config_versions`, and a present previous lifecycle reconciliation on
`platform_session_lifecycle_reconciliations` are immediate parents under their already accepted exact
Session/Agent key domains. The sole deferred edge is the exact Session-scoped
foreign key from `(org_id, agent_id, session_id, admin_operation_id)` to the pre-minted future
`mutations(org_id, agent_id, session_id, turn_id)`, declared `DEFERRABLE INITIALLY DEFERRED`. No other FK on
this table is deferrable. The ordinary writer must therefore complete the PSE owner CAS, insert this relation
while the named global mutation id is still absent, then insert the root before COMMIT.

**Decision — the local manifest is exactly five objects in this order.** The markerless slice owns only:

```text
platform_ordinary_admin_mutation_purposes
platform_ordinary_admin_mutation_purposes_birth_exact
platform_ordinary_admin_mutation_purposes_no_replace
platform_ordinary_admin_mutation_purposes_immutable
platform_ordinary_admin_mutation_purposes_retained
```

`platform_ordinary_admin_mutation_purposes_birth_exact` is the `BEFORE INSERT` authority guard. It requires
the exact post-CAS `platform_session_execution` row: matching Session, `current_turn_id IS NULL`, current Admin
owner byte-equal to `admin_operation_id`, lifecycle state and row version equal to the frozen expected values,
nullable last-reconciliation equal with `IS`, admission state equal to the already accepted ordinary-purpose
matrix, and nullable current route id/generation equal with `IS` to this relation's route projection. It also
requires the positive `admission_deployment_epoch` to equal the current authority singleton deployment epoch
and proves globally—by `mutations.turn_id`, not merely by the Session composite—that the mutation does not yet
exist. The immediate FKs establish the named Session/configuration/route/reconciliation parent existence;
the trigger does not replace or weaken those edges.

`platform_ordinary_admin_mutation_purposes_no_replace` rejects every INSERT whose sole primary-key conflict
domain is already occupied, including byte-identical values and every SQLite replacement/upsert spelling.
`platform_ordinary_admin_mutation_purposes_immutable` rejects every UPDATE, including a same-value UPDATE;
`platform_ordinary_admin_mutation_purposes_retained` rejects every DELETE. These protections do not depend on
recursive DELETE-trigger dispatch. Adding any future conflict domain invalidates this inventory until an
explicit decision extends the no-replace guard and global manifest.

**No compatibility path.** Fresh v12 has no ordinary-purpose mega-row, per-purpose ordinary table, rowid,
second key/index, route alias, partial route or target tuple, late purpose attachment, mutation-first writer,
or legacy name/view. None is migrated, normalized, dual-read/written, repaired, or accepted as fallback.

**Boundary.** This decision freezes only this table, its column/primary-key/nullability and parent-timing
shape, and its exact five local objects. It does not close the mutation-root purpose XOR or reverse totality,
the separately typed navigation/lazy/FAILED/claim parents, purpose-specific finalizers, writers/codecs/
readers/reopen, initializer or marker composition, canonical global-manifest bytes, or any Action seal. Exact
SQL expression order, `RAISE` text, and installer statement bytes remain unfrozen. No non-unique index belongs
to this accepted slice; adding one requires a later explicit decision and a revised object inventory. This acceptance grants no implementation,
Stage 04, O12, Session-usability, Web, or production credit.

**Why.** The smallest independently testable ordinary-purpose carrier is one parent-first immutable row that
copies the exact post-admission Session snapshot and can commit only with its one future root. Five local
objects close birth, replacement, mutation, and deletion without pretending that one relation closes the
larger cross-topology graph.

---

## 49. The service-principal namespace has one exact markerless four-object local slice — ACCEPTED

**Status.** **ACCEPTED / LOCAL FOUR-OBJECT SLICE IMPLEMENTED (46/46) / CURRENT-BYTE FABLE CODE REVIEW PASS.**

**Context.** Decision #45 requires exactly one initializer-seeded deployment-global service-principal
spelling, inserted before every Registry consumer and sealed by the exact `registry:7` publication marker.
That complete invariant crosses the initializer, consumer graph, publication marker, trusted codec, and
reopen boundary. The smallest independently testable schema fragment must close its own conflict and history
attacks without pretending that a markerless table has proved the required seed exists.

**Decision — one exact table owns only the namespace spelling.** The table is named exactly
`platform_service_principals`, declared `STRICT, WITHOUT ROWID`, and has exactly one physical column in this
order:

```text
service_principal_id TEXT COLLATE BINARY PRIMARY KEY
```

The primary key is the sole identity and sole conflict domain. The table has no organization, status, role,
credential, display, epoch, default, generated column, second `UNIQUE`, secondary index, integer rowid alias,
or hidden rowid. Its SQL domain checks the retained TEXT value's byte length is 1..1,024 and rejects NUL; it
does not normalize or impose a platform-id prefix.

SQLite `STRICT` TEXT affinity, byte-length checks, and NUL rejection do not prove that the underlying bytes
are well-formed UTF-8. A value such as a deliberately cast malformed byte sequence can cross that SQL-only
boundary. Decision #45's well-formed-UTF-8 invariant therefore remains owned by the trusted initializer before
the first insert and by a future byte-preserving completed reopen that fatally rejects invalid encoding before
exact seed comparison. The markerless local fragment proves neither that codec nor its seed bytes.

**Decision — the local manifest is exactly four objects in this order.** The fragment owns only:

```text
platform_service_principals
platform_service_principals_no_replace
platform_service_principals_immutable
platform_service_principals_retained
```

`platform_service_principals_no_replace` is a `BEFORE INSERT` guard. It rejects an insert when **any** row
already exists in `platform_service_principals`, regardless of candidate key, or when the existing global
publication catalog contains the exact marker row `component = 'registry' AND version = 7`. The first arm
closes same-key and different-key second inserts plus every REPLACE, `OR IGNORE`, and conflict-update UPSERT
spelling without relying on recursive DELETE-trigger dispatch. The marker arm closes marker-first/late-seed
repair even if the namespace table is empty. Consequently the publication catalog fragment must already be
installed before this fragment; that catalog remains separately owned and is not a fifth local object.

`platform_service_principals_immutable` rejects every UPDATE including a same-value write.
`platform_service_principals_retained` rejects every DELETE. Neither trigger authenticates a service or turns
namespace membership into authorization. The local table's sole row, if one exists, remains attribution
vocabulary only under Decision #45's factory-owned service-context and operation-fence rules.

**Boundary.** This fragment proves at most one structurally valid row, insertion only before the exact
Registry marker, and immutable retained local history. It deliberately has no seed value or seed writer, no
consumer FK, no service authentication/authorization rule, no completed reader/reopen or UTF-8 codec, no
initializer composition, no marker write, and no canonical global manifest. It therefore does not prove
Decision #45's completed exact-one invariant: an empty pre-marker table is locally valid, and an empty table
sealed by a marker is a globally invalid state for the future initializer/reopen to reject. The final
initializer must order catalog -> this fragment -> trusted exact seed -> every Registry consumer -> exact
global assertions -> `registry:7` marker, then classify unknown COMMIT/reopen outcomes from the complete graph.
Exact SQL expression order, `RAISE` text, installer statement bytes, trusted codec bytes, and the final global
manifest remain unfrozen.

`[V]` On 2026-08-12, an independent rerun of
`npm run --silent service-principal-namespace-v12-schema` passed 46/46 across Node `DatabaseSync` and
`better-sqlite3`. The checked-in markerless fragment and its exact local assertion cover the four-object
manifest/SQL, caller-owned install rollback, one-column/sole-conflict-domain/no-index shape, byte/NUL domain,
malformed-UTF-8 boundary control, empty/non-Registry/exact-Registry marker states, same-key/different-key/
multi-row/NULL insertion attacks, conflict-write/history attacks under both recursive-trigger settings, and
missing/altered/extra/case-varied/TEMP/attached-schema/database-list-shadow tamper. Kernel-owner 110/110,
publication foundation 178/178, fresh-v12 root 43/43, ordinary-purpose 58/58, typecheck, and diff checks also
pass as regression and compile/diff evidence. The earlier whole-slice internal adversarial verdict
`SHIP_DECISION_49_LOCAL — P0:0 P1:0 P2:0 P3:0` applies to its predecessor bytes. The later database-list
hardening was independently reviewed on the changed bytes with P0/P1 zero; this focused review does not
relabel the predecessor verdict. Mandatory current-byte Fable remains pending.

That 46/46 result proves only this exact markerless four-object local carrier. It supplies no exact-one seed,
well-formed-UTF-8 codec, trusted writer/reader/reopen, consumer FK, initializer, marker write, canonical global
manifest, Registry/product composition, O12, or Stage 04 credit. Mandatory current-byte Fable 5/high session
`c90dce40-1622-426a-aa4a-684d8f6c153e`, full result `cd5bd352-86c2-4605-bff3-40d976997245`, returned
`DECISION_49_CODE_REVIEW — P0:0 P1:0 P2:0 P3:1 — PASS`. After both driver suites added explicit insertion
and update conflict spellings under recursive triggers ON and OFF, pinpoint result
`fc1cbd7e-d8cb-4341-9db6-dbb4721206f9` returned
`DECISION_49_PINPOINT — P0:0 P1:0 P2:0 P3:0 — PASS`; typecheck and 46/46 remain green.

**No compatibility path.** Fresh v12 has no second service spelling, organization-scoped service row,
legacy service table/view, marker-first repair, normalization, migration, alias, fallback, dual read/write,
or post-completion mutation path.

**Why.** Four objects are sufficient to close every local creation-conflict and history-mutation route while
preserving the essential distinction between an at-most-one markerless carrier and the exact-one completed
publication invariant. Adding a local seed or consumer edge would falsely couple this independently testable
fragment to unresolved initializer and Registry composition.

---

## 50. The service-principal seed has one initializer-owned opaque local seam — ACCEPTED

**Status.** **ACCEPTED / LOCAL ZERO-SCHEMA-OBJECT SEAM IMPLEMENTED (25/25) / CURRENT-BYTE FABLE CODE REVIEW PASS.**

**Context.** Decision #45 requires the deployment initializer to accept one trusted service-principal
spelling, preserve its exact UTF-8 bytes across fresh publication and completed reopen, and reject malformed
or changed bytes without turning namespace membership into authentication. Decision #49 deliberately stops
at the markerless four-object SQL carrier: SQLite TEXT affinity plus byte/NUL checks cannot prove well-formed
UTF-8, and that fragment neither owns a seed writer nor performs the completed byte comparison. The smallest
next unit must close the JavaScript input/codec/read boundary without pretending to be the initializer or
publication graph.

**Decision — primitive input is captured before `BEGIN` as a runtime-proven opaque token.** The trusted
composition supplies a JavaScript primitive string. A boxed `String`, object, proxy, coercible value, or any
other type is invalid; capture performs no caller-controlled coercion. Before UTF-8 encoding, the seam rejects
every unpaired UTF-16 surrogate so `TextEncoder` replacement cannot silently change the submitted value. The
encoded value must be a Unicode-scalar UTF-8 sequence whose byte length is 1..1,024 and whose decoded value
contains no U+0000.

The seam does not trim, normalize, case-fold, or require a prefix. Spaces, tabs, line breaks, U+FEFF, and
other valid non-NUL Unicode scalars are retained exactly. Canonically equivalent NFC and NFD spellings remain
different seeds when their UTF-8 bytes differ.

Successful capture allocates an immutable, reusable opaque object identity and stores an owned copy of the
exact UTF-8 bytes in a module-private `WeakMap`; no visible token property is authoritative raw-byte storage.
Later seed operations accept only that identity. A structurally similar object, cast value, copied property
bag, or object from another module instance is not a token. Capture-once means the raw primitive is validated
and copied before `BEGIN`, not that the resulting token is consumed after one operation. The future
`initializeControlPlaneV12` owner must perform capture before its outer `BEGIN`; this local seam itself starts,
commits, and rolls back no transaction.

**Decision — insertion is one fixed parameterized statement.** Under the future initializer's already-open
writer transaction, the seam may execute only the fixed plain insert into
`main.platform_service_principals(service_principal_id)` with the captured exact value as its sole bound
parameter, then immediately runs the exact verification below inside the same caller-owned transaction. It
does not select an insert spelling, accept SQL, use REPLACE/UPSERT/`OR IGNORE`, write a marker, or install a
schema object. If SQLite prepare/bind/constraint/driver execution fails, no assertion query runs and that
failure crosses the seam unchanged. A successful insert followed by a semantic assertion failure uses the
exact local error below.

**Decision — each verification is one unconditional raw-BLOB `queryAll`.** Given a reusable runtime-proven expected token,
the seam issues exactly one fixed, unfiltered `queryAll` over every row of
`main.platform_service_principals`, projecting the retained spelling as a raw BLOB. It does not use a
matching `WHERE`, `COUNT`, text-decoding driver path, preliminary query, or fallback. The result must contain
exactly one row whose exact own data property is `service_principal_id_bytes`, with no accessor, inherited,
proxy, or extra-field shape, and that property must contain the one byte value. Verification then, in order:

1. requires a genuine non-proxy Buffer or plain Uint8Array view with fixed non-shared backing, bounds it at
   1..1,024 bytes, and takes an owned copy;
2. decodes that copy with fatal UTF-8 and `ignoreBOM: true`, preserving an initial U+FEFF rather than treating
   it as transport metadata;
3. requires a Unicode-scalar decoded value with no U+0000, then re-encodes it and requires byte-for-byte
   equality with the retained copy; and
4. compares the retained bytes byte-for-byte with the token's expected bytes.

Wrong cardinality, a non-byte result, fatal decode, non-canonical codec round trip, or stored-domain failure
is `CORRUPT_STORED_SEED`. A structurally valid sole row whose exact bytes differ from the expected token is
`SEED_MISMATCH`. Invalid capture/token input is `INVALID_INPUT`. These are the only seam-owned semantic error
codes; raw SQL/driver failures remain raw. The same immutable token may be reused for the write helper's
immediate assertion and later exact assertions.

**Boundary.** This accepted seam owns zero SQLite schema objects. It owns no public caller seed, transaction
boundary, empty/partial/complete database classifier, unknown-`COMMIT` disposition, initializer, Registry
consumer, service authentication rule, marker write, canonical global manifest, product composition, or
compatibility path. Its future production owner is only `initializeControlPlaneV12`; ordinary Web/Runtime/
existing-only openers do not accept a seed token. A local green gate may prove the exact capture, codec,
insertion, and read/compare seam, but it cannot prove that publication inserts exactly one seed before every
consumer or that a completed database is globally valid.

`[V]` The current `npm run --silent service-principal-seed-v1` gate passes 25/25. The checked-in
`service-principal-seed-v1.ts` exports only `PlatformServicePrincipalSeed`,
`PlatformServicePrincipalSeedErrorCode`, `PlatformServicePrincipalSeedError`,
`capturePlatformServicePrincipalSeed`, `assertExactPlatformServicePrincipalSeed`, and
`writeFreshPlatformServicePrincipalSeed`. The gate covers frozen/reusable token bytes and cross-module
provenance, primitive/domain boundaries, fixed INSERT -> immediate assertion order, raw SQL identity,
exact-query/cardinality/row/byte shapes, malformed UTF-8/BOM/domain/mismatch classification, both SQLite
drivers, repeated insert, and marker-first refusal. Kernel owner 110/110, publication foundation 178/178,
namespace 46/46, ordinary purpose 58/58, fresh-v12 root 43/43, typecheck, and diff checks also passed.
Independent adversarial review returned `SHIP_DECISION_50_LOCAL — P0:0 P1:0 P2:0 P3:0`; it remains
supplementary evidence only. Mandatory current-byte Fable 5/high session
`2e04ddfb-8dc0-4c91-9ff3-5dcdb01721ac`, full result `918adab1-c89d-4bf2-b9fb-934c8e1607ce`, returned
`DECISION_50_CODE_REVIEW — P0:0 P1:0 P2:0 P3:1 — PASS`. Its sole test-coverage finding was corrected by a
direct fresh-writer forged-token test proving zero execute, assertion-query, and savepoint calls; same-session
pinpoint result `11bfa1dc-7f38-4398-abaa-7e431519502b` returned
`DECISION_50_PINPOINT — P0:0 P1:0 P2:0 P3:0 — PASS`. The 25/25 gate, typecheck, and diff checks remain green.

**No compatibility path.** Fresh v12 does not accept a boxed/coerced seed, normalized alias, legacy spelling,
second seed, fallback reader, dual read/write, repair insert, post-publication rotation, or marker-first
recovery path.

**Why.** Runtime provenance plus byte-preserving validation is the minimum mechanism that prevents JavaScript
coercion, surrogate replacement, driver text decoding, BOM stripping, and structural TypeScript casts from
changing or forging the deployment seed. Keeping transaction and publication ownership outside this seam
preserves the distinction between local byte correctness and completed control-plane authority.

---

## 51. Configuration C has one exact two-table, ten-object replacement local fragment — ACCEPTED

**Status.** **ACCEPTED / LOCAL TEN-OBJECT SLICE IMPLEMENTED (55/55) / CURRENT-BYTE FABLE CODE REVIEW PASS.**

**Context.** Decision #45 makes
`C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)` indivisible and requires
child-first configuration-reference row birth followed by one parent row that seals two complete reference
namespaces. The historical 76-object Registry-v7 core predates that decision: its configuration parent has
only ten columns, stores neither the two declared reference counts nor `resolved_bundle_digest`, and its
history guards do not close the new exact-C and reference conflict domains. Reusing those bytes, adding a
side proof table, or installing a second local fragment beside them would leave two physical definitions of
configuration authority. This decision freezes the smallest replacement fragment; it does not freeze the
remaining Registry or initializer graph.

**Decision — exact local object inventory and table shape.** The markerless fragment contains exactly these
ten objects in this schema-object order:

1. table `platform_agent_config_asset_refs`;
2. table `platform_agent_config_versions`;
3. trigger `platform_agent_config_asset_refs_no_replace`;
4. trigger `platform_agent_config_asset_refs_immutable`;
5. trigger `platform_agent_config_asset_refs_retained`;
6. trigger `platform_agent_config_versions_no_replace`;
7. trigger `platform_agent_config_versions_immutable`;
8. trigger `platform_agent_config_versions_retained`;
9. trigger `platform_agent_config_versions_creator_scope`; and
10. trigger `platform_agent_config_versions_references_complete`.

Both tables are `STRICT, WITHOUT ROWID`. The fragment creates no explicit index, default, generated column,
or hidden rowid. This fragment's declared text columns and explicit trigger comparisons use BINARY semantics;
that does not override the separately owned parent-key collation used by SQLite FK equality. The child has
exactly these seven columns, in order:

```text
org_id, agent_id, config_version, asset_kind, asset_ordinal, asset_version_id, asset_digest
```

Its primary key is
`(org_id, agent_id, config_version, asset_kind, asset_ordinal)` and its only other UNIQUE conflict domain is
`(org_id, agent_id, config_version, asset_kind, asset_version_id)`. `asset_kind` is closed to
`TOOL_MANIFEST | SKILL`; `asset_ordinal` is an integer in `0..127`; and `asset_digest` is BINARY text with no
duplicate local digest CHECK. Its five-column asset edge
`(org_id, agent_id, asset_version_id, asset_kind, asset_digest)` references the same five columns of
`platform_agent_asset_versions` immediately. This freezes only the child-side interface: SQLite FK equality
uses the parent-key collations, and this fragment owns no asset parent. Byte-exact parent identity follows
only after the final asset-parent five-column UNIQUE is itself BINARY and the global manifest proves those
exact bytes. Its configuration edge
`(org_id, agent_id, config_version)` references the parent configuration primary key
`DEFERRABLE INITIALLY DEFERRED`; that is the sole future-parent edge needed by child-first row birth.

The parent has exactly these thirteen columns, in order:

```text
org_id, agent_id, config_version, schema_version, configuration_digest, configuration_json,
tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest, created_by_actor_id,
created_by_actor_assertion_id, created_trace_id, created_at_ms
```

Its primary key is `(org_id, agent_id, config_version)`. Its two other UNIQUE conflict domains are
`(created_by_actor_assertion_id)` and exact C
`(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`. `config_version` is
positive, `schema_version = 1`, `configuration_json` uses the existing bounded Registry JSON domain, both
digest columns are bare lowercase 64-hex SHA-256 values, and each declared reference count is an integer in
`0..128`. The `(org_id, agent_id)` edge to `platform_agents` is immediate. The
`created_by_actor_assertion_id` edge to `platform_actor_assertions(assertion_id)` is
`DEFERRABLE INITIALLY DEFERRED`, but deferral is only commit topology: the `creator_scope` birth guard still
requires the exact assertion row to exist before the parent INSERT.

**Decision — birth, completeness, and every conflict route are explicit.** Before parent birth,
`platform_agent_config_versions_creator_scope` requires an exact `platform_agents` row with the same
`org_id`/`agent_id`, `status = 'ACTIVE'`, and `next_config_version = NEW.config_version`. It also requires an
already-existing assertion whose id, organization, actor, `CONFIG_PUBLISH` action, Agent, null Session, and
trace exactly match the new parent. This guard neither advances nor proves `current_config_version`, and it
does not create an administration-audit record.

`platform_agent_config_versions_references_complete` is the parent-last structural seal. For each of the two
closed kinds, the actual child count must equal the corresponding declared count. A declared zero requires
no rows; a positive `n` requires `MIN(asset_ordinal) = 0` and `MAX(asset_ordinal) = n - 1`. Together with the
child primary key and equal count, that proves the exact contiguous ordinal set. The immediate five-column
asset FK supplies the required parent interface, but this fragment alone cannot prove the parent key's
collation or retained implementation. This SQL seal deliberately does not calculate `configuration_digest`
or `resolved_bundle_digest` from semantic bytes.

The child `no_replace` guard rejects an INSERT if its parent already exists (no reference may be born after
the seal), if its primary-key tuple already exists, or if its alternate UNIQUE tuple already exists. The
parent `no_replace` guard explicitly covers all three parent conflict domains: primary key, creator-assertion
UNIQUE, and exact-C UNIQUE. The two `immutable` guards reject every UPDATE, including same-value writes, and
the two `retained` guards reject every DELETE. Correctness does not depend on SQLite conflict-policy spelling
or recursive-trigger dispatch.

**Decision — publication order means row birth, not a kernel phase selected here.** Decision #45's config
order is reference-row birth before parent-row birth. Decisions #45/#49's service order likewise means the
one service-principal row must be born before every row that consumes it; it does not require every consumer
table or trigger to be created after the seed INSERT. The ten-object order above is this fragment's physical
schema inventory only. This local slice neither chooses nor revises the future publication kernel phase
split, and it writes no seed or marker.

**Replacement and codec boundary.** These ten objects replace the two historical configuration tables and
their historical guards. They MUST NOT be co-installed or unioned with the old 76-object Registry-v7 core,
and fresh v12 has no ALTER/migration, compatibility view, alias, fallback, dual read/write, or legacy repair
path. The historical `resolvedAgentConfigurationDigest` codec and its
`agent-platform/resolved-agent-configuration/v1\0` domain, writer assumptions, and goldens MUST NOT be reused
as final evidence. Decision #52's 19/19 pure-codec gate now implements the v2 codec and goldens; the trusted
writer, fixed read, and completed control-plane reopen remain pending.

**Executable local evidence.** `[V]` On 2026-08-12, the named
`npm run --silent registry-configuration-c-v12-schema` gate passed 55/55 across Node `DatabaseSync` and
`better-sqlite3`; typecheck and diff checks also passed. The checked-in suites cover exact ten-object
inventory/order/SQL and rollback, exact 13/7-column physical shape, `STRICT, WITHOUT ROWID`, absence of
rowid/default/generated/explicit-index surfaces, the parent three and child two autoindex conflict domains,
exact FK tuples and immediate/deferred timing, creator-scope positive and negative matrices, zero and
positive per-kind completeness, gaps/extras/wrong-kind/count failures, late-child refusal, all conflict and
history write forms with recursive triggers on and off, and local assertion tamper including TEMP, attached,
and database-list-shadow attacks. Publication foundation 178/178 and fresh-v12 root 43/43 remain green as
regression evidence. The independent current-byte internal verdict is exact
`SHIP_DECISION_51_LOCAL — P0:0 P1:0 P2:0 P3:0`; it remains supplementary. Mandatory current-byte Fable
5/high session `3da6f54c-844f-4278-904f-636be8da33e4`, full result
`a3b963e4-5b77-42b0-94e3-fa517aff7b5a`, returned
`DECISION_51_CODE_REVIEW — P0:0 P1:0 P2:0 P3:2 — PASS`. The assertion query was explicitly qualified to
`main.sqlite_schema`, and both history matrices added `UPDATE OR IGNORE/ABORT/FAIL/ROLLBACK` under both
drivers and recursive triggers ON/OFF. Same-session pinpoint result
`33d83cee-b1d2-42fe-a071-6b8a16a1aa86` returned
`DECISION_51_PINPOINT — P0:0 P1:0 P2:0 P3:0 — PASS`; 55/55, typecheck, and diff checks remain green.

**Boundary.** This implementation closes only the local configuration DDL semantics and exact ten-object
inventory. The 55/55 gate does not prove semantic digest reconstruction, the
Agent current-config pointer transition, global assertion consumption or administration audit, remaining
service-principal consumers, the rest of Registry v7, canonical global-manifest bytes, marker publication,
the production initializer or unknown-`COMMIT` classifier, completed product/Web/Session/Fleet composition,
Stage 04, or O12. Local FK tests use unowned BINARY asset-parent fixtures to exercise the declared edge;
those fixtures provide zero implementation credit for the final asset parent, its collation, retention, or
global-manifest membership. The slice likewise grants zero codec/writer/read/reopen, global, initializer, or
product credit.

**Why.** Two tables plus parent-last completeness are the minimum structure that makes C referentially
addressable and prevents partial or late reference sets. Enumerating every primary/UNIQUE conflict domain
and rejecting all later mutation closes SQLite replacement spellings without pretending that local
structural closure computes the final semantic bundle digest or publishes the global control plane.

---

## 52. Web identity/policy and configuration-v2 have one final-v12 semantic contract — ACCEPTED

**Status.** **ACCEPTED / LOCAL CAPABILITY + PURE CODEC SLICES IMPLEMENTED / S0-05 CODEC-CONSUMER OWNER GATE AND FABLE REVIEW PASS; CAPABILITY REVIEW REMAINS SUPPLEMENTARY.**

**Context and acceptance boundary.** The first usable final-v12 product slice needs one durable chain from
verified login through an authorized, complete Session, but the current Web provenance wrappers are
module-global: a value issued by a second boundary instance in the same JavaScript realm is accepted by the
first. The historical resolved-configuration v1 domain also cannot produce Decision #45's final C. Boss
therefore accepts the five choices below. Choice A freezes the immediate private provenance replacement over
the existing identity and `(application_id, conversation_id)` payloads. Choices B and C freeze the final Web
namespace, authentication, bootstrap, authorization, and first Admin semantics. Choice D freezes the exact
pure configuration-v2 codec. Choice E freezes only the asset-parent dependency direction.

This decision does **not** accept an initializer, marker, identity/policy DDL, installation-aware payload
implementation, event capability, asset DDL/object count/digest domain, or UI/HTTP route. At #52 acceptance,
the #53 asset and #54 identity-ingress physical packets were `[U]` preparation rather than accepted
decisions. Decisions #53 and #54 now separately accept their exact bounded local contracts below. The only
#52 implementation credit is the immediate Choice A provenance replacement and Choice D pure codec recorded
below.

The first usable final-v12 chain is exact:

```text
verified login
→ current actor and Web auth session
→ fine-grained administrator authorization
→ Agent creation
→ initial Agent-admin grant
→ zero-reference configuration publication
→ conversation/Agent allowlist and actor/group/role grant
→ authorized Agent selection
→ complete Session creation/list/open
```

Message, upload, restore, navigation, Tool/Skill publication, connection, credential, and external-effect
routes remain disabled until each route's retained consumer graph exists. A Session row alone is not a
Session, a service-principal spelling is not authentication, and a markerless fragment is not a published
control plane.

`[V][R]` On 2026-08-12, a disposable `node --import tsx` probe against the then-current verified Web modules
returned `IDENTITY_CROSS_INSTANCE_ACCEPTED` and `INTERACTION_CROSS_INSTANCE_ACCEPTED`. It reproduces the
module-global provenance defect but is not a checked-in gate. `[R]` The historical resolved-configuration v1
domain and Registry writers remain evidence only for their old bytes and are not compatibility inputs.

**Decision — two independent composition-private capability pairs.** The Web composition root creates
exactly one identity pair and one interaction pair:

```ts
export interface VerifiedWebIdentityIssuer<Evidence> {
  verify(evidence: Evidence): Promise<VerifiedWebIdentity>;
}

export interface VerifiedWebIdentityAcceptor {
  accept(value: unknown): VerifiedWebIdentity;
}

export function createVerifiedWebIdentityPair<Evidence>(
  verifier: TrustedWebIdentityVerifier<Evidence>,
  options: { readonly maxIdentityTtlMs: number; readonly clock?: () => number },
): Readonly<{
  readonly issuer: VerifiedWebIdentityIssuer<Evidence>;
  readonly acceptor: VerifiedWebIdentityAcceptor;
}>;

export interface VerifiedWebInteractionIssuer<Evidence> {
  verify(evidence: Evidence): VerifiedWebInteractionContext;
}

export interface VerifiedWebInteractionAcceptor {
  accept(value: unknown): VerifiedWebInteractionContext;
}

export function createVerifiedWebInteractionPair<Evidence>(
  verifier: TrustedWebInteractionVerifier<Evidence>,
): Readonly<{
  readonly issuer: VerifiedWebInteractionIssuer<Evidence>;
  readonly acceptor: VerifiedWebInteractionAcceptor;
}>;
```

Each factory owns a closure-private `WeakSet`. The provider/application adapter receives only its issuer;
the narrow identity-callback facade receives the matching identity acceptor, and Web authority consumers
receive the matching interaction acceptor. Each pair and method is frozen and exposes no brand, pair id,
raw token, or serializable provenance. Delete the public `WebIdentityBoundary` and
`WebInteractionBoundary` constructors, the module-global WeakSets, and the global `require*` functions;
there is no alias or fallback.

The immediate implementation changes provenance only. It retains the current identity claims and reusable
`(application_id, conversation_id)` interaction context. The accepted installation-aware payload is added
later, atomically with its retained parents and consumers; no optional `installation_id` or dual payload is
permitted. Reusable interaction context and per-delivery evidence remain different capabilities. The event
pair, delivery handle, and canonical request codec remain deferred until a separately accepted
`SESSION_MESSAGE` contract. Object identity is same-realm authority only; cross-process operation requires
authenticated RPC plus receiver-side revalidation.

Identity acceptance must precede HMAC, identifier generation, and SQL in `provisionActorIdentity` and
`issueWebAuthSession`. Interaction acceptance must precede selector validation, trace/id generation, and SQL
in exactly these twelve current consumers: `listSelectableAgents`, `createSession`, `listSessions`,
`openSession`, `authorizeSessionMessage`, `authorizeSessionUpload`, `authorizeSessionDownload`,
`authorizeSessionStatus`, `authorizeSessionResume`, `authorizeSessionAbort`, `authorizeSessionRestore`, and
`archiveSession`. A wrong pair returns `UNAUTHENTICATED`, executes zero SQL, and leaves zero DML.

**Decision — final Web namespace, OIDC, and bootstrap semantics.** The first Alpha Web composition uses OIDC
Authorization Code plus PKCE `S256` through a server-side callback and owns exactly one deployment-configured
`org_id`; login state, callback parameters, request JSON, and route selectors cannot select another
organization. `application_id` is a composition constant. Fresh initialization creates exactly one retained
`(org_id, application_id, installation_id)` parent with a random installation id. Completed reopen exact-
compares deployment `org_id` and `application_id`, proves exactly one well-formed retained installation and
every graph relation, then adopts that database-owned id. It generates no replacement id and accepts no
caller installation selector.

The first slice admits only identities matching one configured OIDC `GROUP`. A distinct configured OIDC
`GROUP` seeds the first organization administrator. Administration requires membership in **both** groups;
the administrator group is not an admission bypass. The exact administrator seed is
`(org_id, issuer, subject_kind = GROUP, subject_id)` with exactly
`ADMIN_AGENT_LIST | ADMIN_AGENT_READ | AGENT_CREATE | CONVERSATION_MANAGE |
ORG_ADMIN_GRANT_MANAGE | AGENT_ADMIN_GRANT_MANAGE`. The initializer captures it once before policy
consumers and exact-compares every byte on completed reopen. A service-principal row cannot bootstrap
administrator authority. Ordinary invites remain `[U]`.

Actors receive random ids. External identity lookup uses a new keyed-HMAC v2 domain over
`(org, issuer, subject)` and never legacy settings or bytes. Decision #54 now freezes its exact HMAC-v2
preimage, root schedule, local columns, and pure comparison; the concrete deployment key source and
operational opener remain outside that local decision. The exact interaction namespace is
`(org_id, application_id, installation_id, conversation_id)`. The server generates and retains a random
conversation id at birth; browser values are selectors only. Every Session binds one exact namespace at
birth and cannot be rebound.

A reusable interaction capability carries the exact application, installation, and conversation identity.
The later per-delivery capability carries the full provider tuple
`(application_id, installation_id, conversation_id, event_id)`, an owned copy of the canonical request
bytes, and their raw 32-byte digest; the digest never substitutes for bytes. The server adapter generates
and retains `event_id`. Before message delivery is enabled, a separate decision must freeze the request
codec/domain and one-use opaque server handle. The browser may return only that untrusted handle. First use
binds actor, Session, tuple, and bytes; retry is allowed only for the same byte-exact submission. A second
intentional identical message requires a new handle; digest lookup never merges the two.

Login start creates independent 32-byte CSPRNG transaction handle, `state`, `nonce`, and PKCE verifier. A
server-owned single-use record binds them to exact organization, issuer, client, callback origin, and a
validated same-origin post-login path, with expiry no later than ten minutes. The pre-login cookie contains
only the handle and is `HttpOnly; Secure; SameSite=Lax`. Callback requires that cookie and byte-exact state,
atomically consumes the record, and rejects missing, expired, replayed, or cross-issuer state. Signature,
exact issuer/audience, nonce, issue time, and expiry are validated before actor provisioning.

Callback success deletes the transaction cookie and creates a fresh random product-session credential; it
never upgrades or reuses pre-login state. The product cookie is `HttpOnly; Secure; SameSite=Strict`. Every
state-changing route additionally requires exact Origin and a session-bound CSRF value. Logout, local
revocation, actor revocation, and provider-expiry revalidation are immediate authority checks. CLI auth is a
separate future PAT/service-account protocol. Concrete issuer, client registration, callback origin, group
claim, group subjects, and sealed HMAC-key source are deployment inputs, not topology choices.

**Decision — exact authorization semantics and first action matrix.** Every Web interaction operation
revalidates, in one database snapshot/transaction, both an ACTIVE Agent membership in the current
conversation allowlist and one ACTIVE exact ACTOR, GROUP, or ROLE grant for the requested action. Any match
authorizes. Retained explanation chooses `ACTOR > GROUP > ROLE`, then the smallest UTF-8 byte spelling within
that kind. There is no deny row; revocation changes status and row version.

Administration never uses conversation entitlement. It needs a current identity/auth session and an exact
organization- or Agent-scoped administrator grant. Authorized reads create no assertion. Writes mint one
current actor assertion and close it through exactly one durable fact plus the action-specific retained actor
audit in the same transaction; reopen proves both directions. These facts are not extra arms of Decision
#45's mutation/steering consumption table. Denial creates no Agent, Session, Transcript, model request,
sandbox, Workspace, or effect; Alpha retains no platform denial audit.

| Action | Exact scope and entitlement | Durable success graph |
|---|---|---|
| `AGENT_CREATE` | organization; organization-admin grant | new Agent creator assertion + `AGENT_CREATED` actor audit |
| `AGENT_ADMIN_GRANT_MANAGE` | exact Agent; organization-admin grant | Agent-admin-grant revision CAS + grant actor audit |
| `CONFIG_PUBLISH` | exact Agent; Agent-admin `CONFIG_PUBLISH` grant | refs, sealed C parent, Agent current/next-version CAS + `CONFIG_PUBLISHED` actor audit |
| `CONVERSATION_MANAGE` | exact Web namespace; organization-admin grant | conversation revision CAS + policy audit |
| `INTERACTION_POLICY_MANAGE` | exact Web namespace and Agent; Agent-admin grant | allowlist or interaction-grant revision CAS + policy audit |
| `ORG_ADMIN_GRANT_MANAGE` | organization; organization-admin grant | organization-grant revision CAS + grant audit |
| `SESSION_CREATE` | exact Web namespace and Agent; conversation allowlist + interaction grant | complete Session genesis graph, binding last + `SESSION_CREATED` audit |

Immediately after Agent birth, the initial administrator uses `AGENT_ADMIN_GRANT_MANAGE` to grant its same
seeded GROUP exactly `CONFIG_PUBLISH | INTERACTION_POLICY_MANAGE`; only then may it publish the first zero-
reference configuration and conversation policy. `ADMIN_AGENT_LIST` and `ADMIN_AGENT_READ` are organization-
admin authorized reads; `ADMIN_AGENT_READ` returns only the selected Agent's exact config/policy/grant
projection. `AGENT_SELECT`, `SESSION_LIST`, and `SESSION_OPEN` are interaction-authorized reads and rerun both
interaction gates. None mints an assertion.

`CONFIG_ROLLBACK`, Agent update/archive, asset publication, message/upload/download/status/resume/abort/
restore/navigation, Connections, tokens, and audit export remain later actions with separately accepted
matrices. There is no generic `ADMIN` action.

**Decision — exact configuration-v2 codec.** Configuration semantic schema remains `1`; both digest domains
become v2. After exact plain-data validation, the canonical UTF-8 JSON key order is:

```text
root:   policy, prompt, skills, tools
policy: agentInvocation, credentialProjection, privilegedExternalEffects, tenantNetworkEgress
tools:  builtins, manifests
```

Arrays retain declaration order. Strings contain Unicode scalar values and are not normalized. The emitter
uses `\"`, `\\`, `\b`, `\t`, `\n`, `\f`, and `\r` for those JSON characters; every other
U+0000..U+001F scalar uses lowercase `\u00xx`. Other scalars, including U+2028, U+2029, and a literal U+FEFF
inside a value, are direct UTF-8. `/` is not escaped. There is no BOM, whitespace, or final newline. The
schema-v1 validator still rejects NUL, and canonical JSON is at most 1,048,576 UTF-8 bytes.

Every framed integer is unsigned four-byte big-endian. Counts are `0..128`; overflow, noncanonical 64-hex
digests, invalid asset ids, or a length different from its following bytes reject before hashing:

```text
configuration_message =
  ASCII("agent-platform/agent-configuration/v2") || 0x00 ||
  u32be(schema_version = 1) ||
  u32be(configuration_json_utf8.length) || configuration_json_utf8

resolved_message =
  ASCII("agent-platform/resolved-agent-configuration/v2") || 0x00 ||
  u32be(schema_version = 1) ||
  u32be(configuration_json_utf8.length) || configuration_json_utf8 ||
  u32be(tool_count) || tool_ref* ||
  u32be(skill_count) || skill_ref*

ref =
  u32be(asset_ordinal) ||
  u32be(asset_version_id_utf8.length) || asset_version_id_utf8 ||
  raw32(asset_digest)
```

Both stored digests are lowercase SHA-256 hex. The resolved digest hashes canonical configuration bytes plus
ordered references directly and is content-only; the outer C supplies lineage. It does not hash only the
configuration digest and never uses a v1 domain. Counts exactly equal the manifest/Skill array lengths. At
every ordinal, exactly one kind-correct id with the required prefix is byte-equal to the corresponding JSON
item and carries the raw32 decode of the exact lowercase digest read from the retained five-column asset
parent. Built-ins have no asset refs. Duplicate, missing, extra, reordered, wrong-kind, wrong-prefix,
cross-Agent, or caller-supplied reference/digest projections reject.

The exact pure-codec API is:

```ts
export interface RegistryConfigurationV2Reference {
  readonly assetOrdinal: number;
  readonly assetVersionId: string;
  readonly assetDigest: string;
}

export type RegistryConfigurationV2ErrorCode =
  | "INVALID_CONFIGURATION"
  | "INVALID_CONFIGURATION_TOKEN"
  | "INVALID_REFERENCE_SET"
  | "CORRUPT_STORED_CONFIGURATION";

export class RegistryConfigurationV2Error extends Error {
  readonly code: RegistryConfigurationV2ErrorCode;
  constructor(code: RegistryConfigurationV2ErrorCode, message: string);
}

export interface CanonicalAgentConfigurationV2 {
  readonly schemaVersion: 1;
  readonly configuration: AgentConfigurationV1;
  readonly configurationJson: string;
  readonly configurationDigest: string;
  copyConfigurationJsonBytes(): Uint8Array;
}

export interface CanonicalResolvedAgentConfigurationV2
  extends CanonicalAgentConfigurationV2 {
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
  readonly resolvedBundleDigest: string;
}

export function canonicalAgentConfigurationV2(
  input: unknown,
): CanonicalAgentConfigurationV2;

export function canonicalResolvedAgentConfigurationV2(input: Readonly<{
  configuration: CanonicalAgentConfigurationV2;
  toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  skillReferences: readonly RegistryConfigurationV2Reference[];
}>): CanonicalResolvedAgentConfigurationV2;

export function parseCanonicalResolvedAgentConfigurationV2(input: Readonly<{
  configurationJsonBytes: Uint8Array;
  toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  skillReferences: readonly RegistryConfigurationV2Reference[];
}>): CanonicalResolvedAgentConfigurationV2;
```

Both canonical token types use closure-private provenance, frozen owned semantic/reference snapshots, and a
fresh copy from each byte getter. Inputs are exact plain-data objects/dense arrays and genuine fixed non-
shared byte views; coercion, accessors, Proxy execution, sparse arrays, and shared/detached backing reject.
A genuine resolved token is registered in both provenance sets; a foreign-module token rejects. Stored parse
first copies bounded bytes, fatally decodes UTF-8 without stripping a leading U+FEFF, exact re-encodes,
parses/validates, regenerates canonical JSON, and requires byte equality before hashing. Semantically
equivalent noncanonical stored JSON is corruption.

Caller semantic/shape failures map only to `INVALID_CONFIGURATION`; foreign/forged canonical tokens to
`INVALID_CONFIGURATION_TOKEN`; pure resolved reference disagreements to `INVALID_REFERENCE_SET`; and every
stored byte/JSON/canonical/reference failure to `CORRUPT_STORED_CONFIGURATION`. Programming/runtime failures
are not coerced and this pure module has no SQL error. Caller JSON is captured before `BEGIN`. Transactional
preparation accepts only that runtime-proven token, reads real asset parents, and creates another proven
complete-C token; callers provide neither digest nor resolved projection.

The accepted independent golden values are:

| Vector | Exact semantic distinguishing input | JSON bytes | Config message bytes | Resolved message bytes | Configuration digest | Resolved digest |
|---|---|---:|---:|---:|---|---|
| 1 | all four policy values `none`; empty prompt; no built-ins, manifests, or Skills | 194 | 240 | 257 | `281ac624e83d52188c1c1055444c0a79f5d349cc7fe465ef4d202377a00955f8` | `fc49bf7df51fd7666f5e92b032a0ca8277c22f2136b664c355c456d0a2029804` |
| 2 | all four policy values `none`; prompt `line` + U+000A + `😀`; built-ins `read`, `bash`; Tool `tmv_AAAAAAAAAAAAAAAAAAAAAA`/raw32 `0x11`; Skill `skv_BBBBBBBBBBBBBBBBBBBBBB`/raw32 `0x22` | 273 | 319 | 468 | `1dbe3fa1d1940548b10b9a43cd414977d9fcaed001bcbd1c3f9019f21ba124c9` | `19bfce073fb33f467ede32134fba83e4fd0618222066be90efe452d41a7049f0` |
| 3 | all four policy values `none`; empty prompt; no built-ins or Skills; Tools `tmv_AAAAAAAAAAAAAAAAAAAAAA`/raw32 `0x11`, then `tmv_CCCCCCCCCCCCCCCCCCCCCC`/raw32 `0x33` | 251 | 297 | 446 | `9dfce8ca20e19a95d4ad01cc92f18ec46be4fa697e0a64dee2098373f9cf1805` | `fad0318d60343d4bbf025a005150b63e920628fc55dbfee7f904b4751d871082` |

In that table, raw32 `0x11`, `0x22`, and `0x33` mean the respective byte repeated 32 times. Swapping C and A in
the framed refs while retaining the A,C JSON would hash to
`efdb4e4dbb850e68e1e148eb005619910f674d2104db3fe732a50a3415cb8a5a`, but production rejects before hashing
because ordinal ids no longer equal the JSON items.

**Decision — asset direction only.** The later physical decision must retain the semantic table names
`platform_agent_asset_versions`, `platform_tool_manifest_version_content`, and
`platform_skill_version_files`. The direction requires `STRICT, WITHOUT ROWID`, BINARY semantic TEXT keys,
an immediate service-principal attribution FK, authenticated factory context plus actor assertion and action-
specific actor audit, child-first/deferred-parent birth, parent-last count/byte/contiguous-ordinal sealing,
and a BINARY five-column candidate key
`(org_id, agent_id, asset_version_id, asset_kind, asset_digest)` for Decision #51. Identical canonical
content within one Agent/kind is idempotent with no second version or audit; equal digest with different
bytes is fatal corruption/collision. Historical asset tables are neither selected nor co-installed.

This direction by itself did **not** accept a table/object count, columns/order, bounds, keys, FK details,
guards, Tool/Skill digest preimages, or golden bytes. Decision #53 now separately freezes those exact
surfaces. Its accepted fresh v2 domains supersede every v1-domain candidate in the old preparation packet.

**No compatibility path and evidence boundary.** Fresh v12 has no legacy reader, migration, ALTER, view,
alias, dual read/write, fallback, or repair path. Service-principal row existence is attribution vocabulary,
not authentication. Browser ids only narrow an already authorized result; actor, assertion, digest, policy,
provider tuple, installation, and event authority are server-derived. No marker may be written before the
full final graph and exact global verification, and no UI route may exist before its final writer.

**Executable local evidence.** `[V]` Choice A's immediate composition-private provenance replacement passes
26/26. S0-05 closes Choice D's current 19-case gate at 19/19 with an AST/file-identity exact-consumer oracle:
Operations remains the sole production publication consumer and the audited non-product Web service receives
only the exact parser. The earlier internal verdicts
`SHIP_DECISION_52_CAPABILITY_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_52_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0` remain supplementary predecessor evidence. Exact-byte
Opus 5/high result `7b728624-6a69-4fb5-bfbd-28267f233dc4` returned
`S0_05_OPUS_SIGNOFF — P0:0 P1:0 P2:0 P3:1 — PASS`; fresh Fable 5/high session
`4fe9644e-0d74-4a9d-b8d5-284ecf043434`, result `7cd41601-6d96-45c1-8acf-ccc9bd664c21`, returned
`S0_05_FABLE_FINAL — P0:0 P1:0 P2:0 P3:4 — PASS` at test SHA `4f7c22...ebc5e`. The bounded P3 residuals are
owned by the separately green S0-07 loader/package closure or later #54/runner work; the consumer boundary is
no longer `[A]`.

This implementation credit is limited to Choice A's immediate provenance replacement and Choice D's pure
codec. Decision #53's separately accepted local fourteen-object schema and pure Tool/Skill codec slices now
have their own bounded implementation evidence below. Choices B/C identity-policy and OIDC schema/writers, installation-aware
payloads, product routes/UI, global manifest, marker, initializer, and completed control-plane reopen remain
unimplemented and receive zero product, Stage 04, or O12 credit. Decision #54's separately accepted local
identity schema and pure-crypto slices now have their own bounded implementation evidence below.

**2026-08-28 non-product developer-preview evidence boundary.** A separately checked-in markerless
Registry-local developer harness now composes the current existing-only local kernel with one fixed
synthetic identity and exposes Agent create/list, a 16-commit Agent/grant/asset/configuration/
conversation/Session fixture, and Session list/open. Its baseline bootstrap and real HTTP/SQLite gate passes
15/15. Decision #55 subsequently accepts only the bounded model-only message sidecar described below; it
does not create the Choices B/C product route. This operator-only transport has no OIDC/login, cookie,
production identity minting, product message/Turn/Transcript/Workspace route, global publisher, publication
marker, migration, repair, or compatibility path, and it earns zero product, Stage 04, and O12 credit. The
fixture is explicitly non-atomic; a partial or unknown commit outcome may leave retained facts and must not
be blindly retried. Its exact caller-supplied CGNAT bind also does not prove Tailscale interface ownership;
the launch command, Tailnet ACL, and boot bearer remain separate required controls. This dated inventory
clarification does not alter the accepted final product semantics above.

**Why.** Private capability provenance prevents a second composition from minting values accepted by the
first. Server-owned OIDC/install/conversation state prevents browser selectors from becoming authority.
Separating administrator grants from interaction entitlements makes the two trust questions explicit. A
fully framed configuration-v2 digest closes Decision #45's exact-C content without deriving authority from
caller projections or legacy bytes, while deferring physical tables until their complete reverse and audit
closure can be reviewed as one unit.

---

## 53. Agent asset parent and Tool/Skill-v2 codecs have one exact local contract — ACCEPTED

**Status.** **ACCEPTED / LOCAL FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE CODE REVIEW PASS.**

**Acceptance authority and exact-byte boundary.** On 2026-08-13 Boss accepted the complete recommended
branch in `docs/research/decision-53-exact-confirmation-packet.md`, SHA-256
`5eeb82323ca762c07777196483b6328dbdf760f4846e5dabd46f4e2aab48b58c`. The exact schema, Tool, and Skill
inputs are respectively pinned at
`36e8ff1b13adbdfe4453bd5b87f91c94840d5127a5ff31207319da7ba797449a`,
`b9048204f55b7bbe323984db37d87c32a2ae9c316fa65deba20f62be3fd4995c`, and
`881fb0aa964d25c1a7ffcd6ed8a2398f3527c4059414d7da3abad43816d6c327`. Those current bytes, including
their SQL fences, APIs, precedence rules, and T1–T5/S1–S7 vectors, are normative for this decision. The old
`decision-53-asset-parent-confirmation-packet.md` is `[R]` direction-setting evidence and is superseded for
status, API, vector, count, and implementation-credit claims.

The six high-level choices are final: the parent records actor id, actor-assertion id, and executor service-
principal id; the assertion action is exact Agent-scoped `ASSET_PUBLISH`; Skill stores no redundant
`file_byte_size`; Tool and Skill use fresh v2 digest domains; Tool placeholders are exact unspaced
`{{name}}` with malformed double-brace forms rejected; and Tool parameters remain scalar-only. Rendered
Tool request/value validation belongs to the later Runtime invocation boundary.

**Decision — exact local physical schema.** The fragment is exactly three `STRICT, WITHOUT ROWID` tables
followed by eleven triggers, with no application-owned index:

```text
1  table    platform_tool_manifest_version_content
2  table    platform_skill_version_files
3  table    platform_agent_asset_versions
4  trigger  platform_tool_manifest_version_content_no_replace
5  trigger  platform_tool_manifest_version_content_immutable
6  trigger  platform_tool_manifest_version_content_retained
7  trigger  platform_skill_version_files_no_replace
8  trigger  platform_skill_version_files_immutable
9  trigger  platform_skill_version_files_retained
10 trigger  platform_agent_asset_versions_no_replace
11 trigger  platform_agent_asset_versions_immutable
12 trigger  platform_agent_asset_versions_retained
13 trigger  platform_agent_asset_versions_creator_scope
14 trigger  platform_agent_asset_versions_content_complete
```

The Tool child has exactly
`org_id, agent_id, asset_version_id, asset_kind, manifest_json`; its three-part primary key and deferred
four-part parent FK are frozen. The Skill child has exactly
`org_id, agent_id, asset_version_id, asset_kind, file_ordinal, file_path, file_mode, file_content`; its
ordinal primary key, path UNIQUE, and deferred four-part parent FK are frozen. `length(file_content)` is the
sole retained per-file byte-count authority. The parent has exactly
`org_id, agent_id, asset_version_id, asset_kind, asset_digest, file_count, byte_size,
created_by_actor_id, created_by_actor_assertion_id, created_by_service_principal_id, created_trace_id,
created_at_ms`. Its primary key and five declared UNIQUE domains are frozen, including the Decision-#51
five-column interface `(org_id, agent_id, asset_version_id, asset_kind, asset_digest)` and the sole content-
idempotency selector `(org_id, agent_id, asset_kind, asset_digest)`.

Child rows are born first through the deferred parent edge. Parent birth seals exactly one Tool JSON row or
the declared dense zero-based Skill file set, direct stored byte total, and declared count. Every primary or
UNIQUE conflict spelling, late child, UPDATE, and DELETE is refused by the exact history guards. Parent
creation requires an ACTIVE Agent and an already-existing assertion matching organization, actor, exact
`ASSET_PUBLISH`, Agent, null Session/application/conversation, and trace; the parent also retains executor
service-principal attribution. The local `creator_scope` guard neither authenticates that service nor creates
or proves the action-specific actor-audit reverse edge. Agent, assertion, and service-principal parents remain
external unowned interfaces; namespace membership is vocabulary, not authentication, and child BINARY
declarations cannot repair a future NOCASE parent candidate.

The schema implementation module is exactly
`skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts`. It exports the frozen fourteen-object
inventory/fragment and the read-only local schema assertion named by the accepted draft. Its gate name is
`registry-agent-assets-v12-schema`. Installation emits only the fixed SQL in the accepted order; it emits no
transaction, seed, DML, marker, or assertion. Local assertion is not global-manifest closure and grants no
credit for the external parents.

**Decision — exact Tool-v2 codec.** The versioned semantic surface is `RegistryToolManifestV2`, never the
historical `ToolManifest`. `canonicalToolManifestV2`, `acceptCanonicalToolManifestV2`, and
`parseStoredToolManifestV2` produce/accept only privately proven, recursively frozen, null-prototype records
with owned frozen arrays and fresh byte copies. Caller data must be exact tree-shaped plain data; repeated
composite identities and cycles reject. Canonical JSON, scalar parameter domains, key/array ordering, number
spelling, strict placeholder grammar, exact multi-defect precedence, and the 1,048,576-byte aggregate
preflight are frozen by the pinned draft. The preflight counts exact escaped UTF-8 before aggregate/final
output allocation; only one immediately discarded 1..32-byte numeric spelling scratch is permitted.

The Tool digest is exactly SHA-256 over
`ASCII("agent-platform/tool-manifest/v2") || 0x00 || u32be(json_byte_length) || canonical_json_utf8`.
Stored parse copies bounded raw `manifestJsonBytes`, fatally decodes and exact re-encodes, validates and
canonically re-emits, requires raw-byte equality, and then checks declared size and digest under the accepted
stored-error precedence. T1–T5 freeze the complete inputs, JSON, framed message bytes, lengths, and digests.
This declarative codec does not validate rendered invocation values or execute a Tool.

**Decision — exact Skill-v2 codec.** `canonicalSkillVersionV2`,
`acceptCanonicalSkillVersionV2`, and `parseStoredSkillVersionV2` own a separate private provenance map and
the exact immutable `CanonicalSkillVersionV2`/file shape. Caller files are bounded before copy, validated as
a tree, sorted by validated NFC UTF-8 path, and assigned dense ordinals. Stored rows carry raw
`filePathBytes`, never a driver-decoded path string. Paths reject U+FEFF and the complete pinned topology
rules; root `SKILL.md` is mode `0444`; other file modes are the exact accepted `0444 | 0555` domain.

`SKILL.md` parses only the closed scalar YAML-1.2-compatible frontmatter subset. The codec strips only the
exact envelope, never trims the Markdown body, preserves `allowed-tools` declaration order while rejecting
duplicates, and treats absent `disable-model-invocation` as semantic false without collapsing its raw-byte
identity with explicit false. The Skill digest is exactly SHA-256 over
`ASCII("agent-platform/skill-version/v2") || 0x00 || u32be(file_count) || file*`, where each file frames its
ordinal, raw validated path bytes, decimal mode, and exact raw content with u32be lengths. S1–S7 freeze the
complete rows/content, framed message bytes, lengths, and digests. This proves neither sandbox loading nor
Runtime execution.

**Decision — shared error/provenance layout.** Both codecs live in exactly
`skeleton/runtime/src/platform/registry-agent-assets-v2.ts`, with tests in the adjacent `.test.ts` file and
named gate `registry-agent-assets-v2`. The module exports one `RegistryAgentAssetV2Error` with the closed
codes `INVALID_TOOL_MANIFEST | INVALID_SKILL_VERSION | INVALID_ASSET_TOKEN | CORRUPT_STORED_ASSET`.
Normative diagnostics are `(name, code, path)`; `reason`/`message` English is non-authoritative. Paths use the
accepted literal `#`-rooted, `~0`/`~1` escaped diagnostic pointer spelling and are not URI fragments. Tool and
Skill provenance maps and acceptors are disjoint. There is no union acceptor, split provenance owner, SQL or
driver import, writer capability, Runtime Tool import, legacy alias, v1 parser, or compatibility fallback.

**Implementation and evidence boundary.** `[V]` The named `registry-agent-assets-v12-schema` gate passes
294/294 across Node `DatabaseSync` and `better-sqlite3`, and the named `registry-agent-assets-v2` pure-codec
gate passes 73/73. Independent current-byte internal verdicts are exact
`SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. Configuration-v2 19/19, current `platform-registry`
100/100, publication foundation 205/205, typecheck, and diff checks pass as regressions. These verdicts remain
supplementary. Mandatory current-byte Fable 5/high session `0070a859-6eb8-42e7-b7c3-4e95c298042b`, result
`157bd1e2-e276-45c7-9530-d7661dc9d9ca`, independently reran both named gates, typecheck, and diff checks and
returned `DECISION_53_CODE_REVIEW — P0:0 P1:0 P2:0 P3:0 — PASS`. At this decision's bounded-slice checkpoint,
the work did **not** freeze or implement a fixed SQL asset reader/query, trusted publication writer,
content-idempotency transaction, actor-audit carrier/reverse totality, authorization capability, identifier
minting, database-time capture, global manifest, marker, initializer, completed reopen, configuration writer,
Session/Runtime invocation, Admin API/UI, Stage 04, or O12. Subsequent markerless Registry-local mainline
work now implements Tool/Skill publication, content-idempotency, local authorization/id/time handling,
configuration publication, and existing-only local reopen, and the 2026-08-28 non-product developer harness
exercises those operations. That later local evidence supplies no global manifest/marker/initializer, final
actor-audit reverse/publication graph, Runtime invocation, product Admin API/UI, Stage 04, or O12 credit;
those final integrated surfaces remain `[U]`. Pure stored parsers remain byte/row codecs, not SQL readers.

Fresh final-v12 has no migration, historical Registry asset table, old digest domain, old `ToolManifest`,
driver-decoded stored Skill path, redundant Skill size, alias, dual reader/write, fallback, or repair path.
Any change to the pinned SQL/API/vector bytes or the single-module/disjoint-provenance layout requires a new
explicit decision rather than an implementation convenience.

**Why.** The smallest trustworthy asset authority must bind one immutable parent to exact retained bytes,
close every replacement domain, and seal the complete child set before consumers can refer to it. A digest
is useful only if independent implementations can reproduce one framed byte string, and a canonical object
is useful only if provenance and raw stored bytes cannot be forged or silently normalized. The accepted
schema plus pure codecs establish those local invariants while deliberately leaving authentication,
publication, audit reverse closure, operational SQL, product routes, and global publication to later
complete decisions.

---

## 54. Identity ingress has one exact local crypto/schema contract — ACCEPTED

**Status.** **ACCEPTED / LOCAL FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA + PURE CRYPTO SLICES IMPLEMENTED / STEP-7 OWNER GATE + OPUS/FABLE CURRENT-BYTE REVIEW PASS.**

**Acceptance authority and exact-byte boundary.** On 2026-08-14 Boss accepted the complete coupled
recommended branch in `docs/research/decision-54-exact-confirmation-packet.md`, SHA-256
`32efb121d14923e49d428df45056a6589dc8780c677aca5a0b7fdd5fb1fddbce`. The exact schema and crypto inputs
are respectively pinned at
`0808b002674742c1852f637e3ea2b29b652ad3eb1347a5a13e3636782ea54cd0` and
`fa6eb6640d43ef090ccaa19abfc66e0a2e0d25e6d06f59f193749d57480f5c86`. The bounded TDD, source-ownership,
adjacent-regression, documentation, and zero-credit sequence is pinned at
`47f6c2362b88c1edd51e353a45f674d30f9cf7bdcbecc802db1d12eba918dcc7`. Those current bytes are normative;
any change requires a new hash, adversarial current-byte review, and explicit Boss confirmation. The former
identity-ingress preparation packet is `[R]` and superseded for status, choices, counts, APIs, vectors,
implementation scope, and credit.

**Decision — one root and four fresh v2 domains.** One exact deployment-owned 32-byte root crosses one
opaque, one-use capture boundary and derives the four exact RFC 5869 HKDF-SHA256 subkeys in the pinned crypto
draft. There is no key id, previous key, fallback, dual read/write, online rotation, repair, legacy domain,
or compatibility reader. A changed or lost key fails closed; Alpha replacement requires full reprovision.
The concrete Vault/KMS, inherited-file-descriptor, protected-file, environment, or other sealed-source
adapter remains a deployment input outside this decision. No root, derived key, raw provider subject, raw
browser token, raw CSRF value, or text digest alias is stored.

The stored authentication facts are exact raw 32-byte HMAC-v2 installation verifier, provider-subject
lookup, product-session token digest, and independently generated session-bound CSRF digest. GROUP and ROLE
subject spelling is bounded BINARY text without normalization or HMAC. Subject rows omit issuer and derive it
from their sealed auth-session parent. The CSRF digest has no global UNIQUE conflict domain and is verified
only after one exact session row has been selected. Browser credentials use only the canonical `was2_` and
`csrf2_` spellings in the pinned crypto contract.

**Decision — exact local physical schema.** The markerless fragment is exactly four `STRICT, WITHOUT ROWID`
tables followed by fourteen triggers, with no application-owned index, installed in this order:

```text
1  table    web_application_installations
2  table    platform_actor_identities
3  table    web_auth_session_subjects
4  table    web_auth_sessions
5  trigger  web_application_installations_no_replace
6  trigger  web_application_installations_immutable
7  trigger  web_application_installations_retained
8  trigger  platform_actor_identities_no_replace
9  trigger  platform_actor_identities_revoke_only
10 trigger  platform_actor_identities_retained
11 trigger  web_auth_session_subjects_no_replace
12 trigger  web_auth_session_subjects_immutable
13 trigger  web_auth_session_subjects_retained
14 trigger  web_auth_sessions_no_replace
15 trigger  web_auth_sessions_revoke_only
16 trigger  web_auth_sessions_retained
17 trigger  web_auth_sessions_actor_scope
18 trigger  web_auth_sessions_subjects_complete
```

The exact column counts are `7 / 12 / 6 / 21`, and the semantic PK/UNIQUE domain counts are `2 / 2 / 1 / 4`
in the same table order. Every SQL byte, CHECK, BINARY collation, key/FK tuple and timing, trigger predicate,
error, local assertion, and dual-driver attack belongs to the pinned schema draft. Subject children are born
first and the auth-session parent last seals the exact GROUP/ROLE snapshot. The auth-session Actor FK is
exactly `(org_id, actor_id)` against the retained Actor primary key; ACTIVE status and byte-equal issuer are
birth-trigger predicates and must also be rechecked by every later authentication read. This permits terminal
Actor revocation without breaking retained session FKs. Provider identity lifetime remains Decision #33's
exact positive `1..900000` ms domain; a longer claim rejects rather than being clamped.

The schema module is exactly
`skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts`. It exposes only the eight exact
inventory/fragment/error/assertion exports in the pinned draft, uses only the pinned runtime SQL normalizer
and type-only publication-kernel imports, owns no transaction, seed, marker, crypto, operational reader or
writer, and treats Decision #49's service-principal table as an unowned attribution-spelling interface.

**Decision — exact pure crypto capability split.** The pure module is exactly
`skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts`. It owns the one-use root capture and the exact
six-way installation-publisher, installation-verifier, identity-callback, callback-material, request, and
request-material capability split; factory-private provenance; frozen null-prototype outputs; owned byte
copies; bounded-before-encode text validation; intrinsic hardening; nine semantic error codes and exact
precedence; and no root/derived-key export. Its production imports are exactly the pinned `node:buffer`,
`node:crypto`, and `node:util` declarations and named bindings, with no local, SQL, Registry, OIDC, HTTP,
filesystem, process, network, Runtime, dynamic, aliased, CommonJS, or fallback import.

The two complete crypto vectors are normative in full. The checked-in test must carry an independent
HKDF/HMAC/framing/base64url encoder and may not use production constants or helpers as its oracle. Every
oversized or malformed text value rejects before `TextEncoder`, cryptography, or size-dependent allocation.
Module-owned reachable mutable root, partial derived output, raw-random, and decoded scratch buffers are
cleared on the exact pinned paths; native `hkdfSync` internals, immutable runtime copies, and successfully
retained long-lived keys are explicitly outside that defence-in-depth clearing claim.

**Source ownership and replacement.** The accepted implementation must prove every source-entry dependency
closure, filesystem identity, package/config alias, copied DDL/crypto signature, raw deployable asset, and
the closed non-import loader surface. Historical Registry-v7 identity and the successor schema may never
coexist in one allowed bundle or successful database installation. Opposite-order installation must fail at
the exact duplicate identity object and roll back to zero under both SQLite drivers and both recursive-trigger
settings. Production code may not acquire a second crypto owner, load a copied owner through Worker/child/
VM/module/data/programmatic loaders, or enable SQLite native extensions. These are executable owner gates,
not grep-only conventions.

**Implementation and evidence boundary.** `[V]` The named markerless schema/local-assertion gate passes
32/32 across Node `DatabaseSync` and `better-sqlite3`, and the named pure-crypto gate passes 27/27. The
independent S0-07 sealed-source reachability and audited-preview semantic tests are green. Ordered step 7 now
closes the former #54 `auditAllBareSpecifierResolution` package-root failure: the current combined owner/
replacement gate passes 25/25 and publication foundation passes 205/205. Those totals are dated step-7
observations, not stable authority; the exact current path identities and host/Linux receipts are recorded in
`docs/reviews/internal-alpha/stage-0-step-7-node-package-gate2-20260901.md`.
Configuration-v2 independently passes 19/19 on its direct-consumer oracle with current-byte Opus/Fable
P0/P1/P2-zero review. Fresh-root 43/43, service namespace
46/46, seed seam 25/25, configuration-C 55/55, Agent assets 294/294 + 73/73, Web capability 26/26,
`platform-registry` 100/100, typecheck, and diff checks remain green. The earlier integrated verdict
`SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0` remains supplementary snapshot evidence. S0-06
now supplies the accepted exact package policy and executable enforcement; independent step-7 current-byte
Opus/Fable review returns P0/P1/P2/P3-zero PASS.

This decision does **not** freeze or authorize any SQL reader/writer, identifier/installation/Actor/session
minting transaction, operational Registry integration, OIDC provider adapter, login transaction, callback,
HTTP route, cookie, concrete secret-source adapter, initializer, completed reopen, global manifest/catalog,
policy, grant, or allowlist graph, Agent/configuration/asset Admin API/UI, Session, audit reverse carrier,
CLI, Connections, PAT/service-account token, Runtime invocation, migration, fallback, Stage 04, O12, or
product-completion claim. A valid local HMAC is not an authenticated or authorized request; a markerless
fragment is not a published control plane; service-principal row existence is attribution vocabulary rather
than caller authentication. The 2026-08-28 developer harness directly seeds one fixed synthetic identity
inside its fresh disposable transaction and issues a boot bearer; neither is a production identity-ingress
writer, minting transaction, login, cookie, product route, or product-session authority. Fresh final-v12 has
no compatibility path.

**Why.** Authentication requires one bounded namespace/key schedule and an immutable, complete retained
identity/session snapshot before a real provider, writer, reader, or browser route can safely exist. Freezing
the local crypto and physical carrier first prevents raw subject/token storage, issuer drift, partial subject
sets, prototype/provenance forgery, and historical Registry ownership from leaking into later product code,
while keeping publication, authorization, OIDC, UI, and operational choices explicit rather than inferred.

---

## 55. The current-v12 developer Web may expose one bounded model-only messaging preview — ACCEPTED

**Status.** **ACCEPTED / BOUNDED DEV-PREVIEW CONTRACT / AUTOMATED CURRENT-BYTE EVIDENCE GREEN /
REAL-BROWSER EVIDENCE OPEN.**

**Acceptance and purpose.** On 2026-08-29 Boss accepted the recommended bounded branch so a developer can
send messages to, and inspect messages for, an Agent-backed Session before the final product Turn graph is
available. This solves one testability problem only: exercise the current markerless Registry/Admin path,
one configured model, and a simple Web conversation on a trusted private machine. It does not relax or
replace Decisions #45–#54, the final Action/attempt/entry/navigation graph, the global publisher, product
identity, Stage 04, or O12.

The research-only file `docs/research/decision-55-real-web-login-preparation-packet.md` was never accepted
and did not reserve this decision number. It remains `[U] RESEARCH-ONLY — DO NOT IMPLEMENT`; any real OIDC
vertical slice derived from it needs a new numbered decision and explicit acceptance. This preview therefore
keeps the existing fixed synthetic developer identity and boot bearer and must never be described as login,
a product session, or production authentication.

**Decision — current-v12 and model-only are closed boundaries.** The preview composes only the current-v12
Registry/Admin reader and the Session/configuration it already created. A message is eligible only when that
Session's frozen configuration has exactly zero Tool references and zero Skill references. The Runtime may
load its system prompt and call the one deployment-owned CRS model profile, but it may not execute a Tool,
allocate or address a Sandbox, read or publish a Workspace, invoke historical Fleet code, or enter a legacy
compatibility path. Agent/configuration setup remains a separate developer action; an Agent without an
eligible configured Session is not silently repaired or auto-configured.

Startup requires a non-empty process-only `CRS_API_KEY` plus the exact non-secret `AGENT_MODEL_PROFILE_ID`,
`CRS_BASE_URL`, `AGENT_MODEL`, and `AGENT_EFFORT` deployment-profile facts. The provider credential is not
sent to the browser, persisted in either disposable database, or projected into a Sandbox.

The server-side CRS transport rejects redirects and model Tool/function-call output before generic stream
accumulation. Each attempt is bounded to an 8 MiB decoded response, a 2 MiB SSE frame, a 64 KiB error body,
65,536 SSE events, and the runner's five-minute deadline. SDK retries are disabled; only an explicit 5xx
response may receive one locally delayed retry, and no retry follows a 4xx, connection ambiguity, malformed
or oversized response, emitted provisional output, caller abort, or deadline. Provider response bodies are
not copied to application logs.

**Decision — prepare and deliver are separate.** The browser first submits an exact message intent scoped to
the selected Session, Agent, and conversation. User text is exact NUL-free Unicode-scalar text containing
1..8,192 UTF-8 bytes; whitespace-only text is valid and its bytes are preserved. Successful prepare
returns a server-minted opaque delivery handle that expires after 60 seconds measured by server time, is
bound to that exact scope and intent, and may be consumed once. Delivery sends the handle rather than the
message bytes again. Expired, replayed, malformed, or foreign-scope handles fail closed; an intentionally
identical later message requires
a newly prepared handle. There is no edit, regenerate, branch, queue, follow-up, or steering API in this
preview.

Every prepare, deliver, transcript, stream, and abort request remains inside the existing Web security
envelope: exact Host, same Origin, and the boot bearer in an authorization header. The bearer may not appear
in a request URL, SSE query, or persisted transcript. Authorization uses the current-v12 Session-message
policy facts for the exact `(Session, Agent, conversation)` selection; a successful Web shell or Session open
does not by itself authorize messaging. Tailscale use retains the existing exact operator-supplied IPv4 bind,
same-origin HTTP API, and Tailnet ACL trust boundary. A CGNAT-range check is not interface-ownership proof.

**Decision — the sidecar owns only disposable preview durability.** Accepted delivery admits one preview
Turn and durably stores its user message before model execution. Each Session's disposable Transcript is
bounded to 1 MiB. Admission first proves that the existing committed bytes plus the new user message plus a
full 262,144-byte assistant reservation fit; capacity failure therefore precedes user-message durability,
and a successfully admitted Turn always has room for its maximum allowed assistant result. The exact runtime
limit is one provider task per Session and four across this preview process, and an abort keeps that slot
until the provider task actually settles. A busy Session or exhausted global slot rejects without queueing.
Model output is bounded to 262,144 UTF-8 bytes. Assistant deltas are provisional and may be shown through the
authorized Session-scoped fetch-SSE stream, but they are not Transcript truth. Success is reported only after
the complete assistant message and terminal Turn state are durably committed in one separate disposable
SQLite sidecar and the committed Transcript is re-read. Reconnect obtains the committed Transcript first;
SSE has no durable replay claim.

All other process-local resources are finite. The durable sidecar retains at most 4,096 prepared intents and
at most 64 unexpired live intents; the service retains at most 64 prepared-handle bindings globally and eight
per Session. At most 16 fetch-SSE subscribers may exist globally and two per Session, and each subscriber is
closed when its pending backlog would exceed 1,024 events or 512 KiB. These are developer-preview exhaustion
rules, not product quotas or measured production capacity.

Abort fences the selected active preview Turn and requests provider cancellation. The durable race has one
winner: a committed assistant message remains committed, while an abort/failure winner cannot publish the
provisional assistant bytes. The already admitted user message remains durable in the disposable preview
Transcript. Shutdown applies the same fencing/abort rule before closing the sidecar. This is local preview
durability only; the sidecar is deliberately outside the exact final-v12 global manifest, final Transcript,
Action, Turn, mutation, route, publication, reaper, backup, and recovery authorities.

**Decision — assistant-ui is a view adapter, not authority.** The Web client pins
`@assistant-ui/react@0.15.17` and uses its `useExternalStoreRuntime`/external-store pattern plus
component-level Thread, Message, and Composer primitives. The external store projects the committed
Transcript and temporary SSE deltas; it does not mint ids, decide completion, or make optimistic bytes
durable. The supported UI surface is select an eligible Session, view committed messages, submit one new
message, observe provisional output, and abort the active preview Turn. No assistant-ui cloud service or
browser-side model credential is introduced.

**Implementation and evidence boundary.** `[V]` The integrated current bytes pass typecheck; the 55/55
model-only kernel/adapter/service/real-runner gate; the 25/25 React external-store gate; the 17/17 strict HTTP
and integrated Web gate; the 159/159 Registry/Admin mainline; the 94/94 Registry aggregate; and the 15/15
production-runtime regression gate, all with zero skip/todo. The production frontend transforms 704 modules
and rebuilds byte-identically; both runtime and frontend dependency audits report zero vulnerabilities.
These controls cover malformed and unauthorized input, opaque-handle expiry/replay/scope, 1 MiB Transcript
reservation, bounded prepared intents/bindings/provider tasks/subscribers/SSE backlogs, provider failure and
oversize, Unicode-safe wire-event chunking, disconnect/reconnect, durable terminal re-read, abort/commit races,
retryable durable shutdown fencing, and bounded shutdown. `[U]` The in-app browser controller
reported no connected browser instance, so no real same-origin visual journey or second-machine Tailnet
journey is recorded. Under this decision's accepted completion rule, full qualification/implementation remains
withheld until that environmental evidence passes; the absence of a browser is not recorded as a product
failure or as a pass.

Even after those local gates pass, the credit is only **current-v12 model-only Web developer preview**. It
earns zero final-v12 product, product-Web, identity/OIDC, full-Turn, Action/entry/navigation, route, Sandbox,
Workspace, global-publication, Stage 04, O12, Firecracker, Internal Alpha, production, cross-host, or scale
credit. The final product message action still needs its complete accepted request/authorization/audit,
assertion consumption, durable event/Action/attempt/entry, provider provenance, retry/reaper, publication,
and recovery contract. Fresh final-v12 gets no Fleet adapter, migration, alias, dual reader/writer, fallback,
or repair path from this preview.

**Why.** A useful developer loop needs real model invocation and inspectable committed conversation state,
but importing the historical Fleet path would create a second authority precisely where the final graph is
still unsettled. A narrow model-only sidecar makes the current Registry path testable while keeping every
provisional byte, concurrency limit, credential, and durability claim explicit and disposable.

---

## 56. Stage-0 S0-00 through S0-12 freeze the next ordered authority and evidence boundaries — ACCEPTED

**Status.** **ACCEPTED SELECTION / G1 HISTORICAL EFFORT REMAINS `[U]` / TOOL-OWNER 6/6 AND REQUIRED
AGGREGATE 100/100 / NODE ENFORCEMENT IMPLEMENTED WITH STEP-7 REVIEW FOLLOW-UP IN PROGRESS / O8
DOCUMENTATION-ONLY TODAY.**

**Acceptance authority.** On 2026-08-30 Boss accepted S0-00 through S0-12 and the ordered sequence in
`docs/research/stage-0-single-confirmation-packet-20260830.md`, exact SHA-256
`2b45bbf3c1c8161d77f15d5e37da7d49e1647c4908142b7c758f4031d2b73331`. The immutable selection-only
receipt is `docs/research/stage-0-single-confirmation-acceptance-receipt.md`. This decision records the three
selected Gate-1/Node/O8 semantics; it does not pre-accept any future D0, step-2, A-local, Package-B or publisher
literal postimage.

**G1 — preserve the missing fact and accept the process/risk exception.** The original Gate 1 remains exactly
`[U] HISTORICAL EFFORT UNRECOVERABLE`. The repository has no contemporaneous start, elapsed-time or engineer-
count evidence for the July 30 `bash`/`read`/`write` port, so it receives neither PASS nor FAIL credit. The
cheap early falsifier was missed, the estimated full coding-agent Tool-parity effort remains unretired, and
the current wrappers plus declarative manifest Tools do not prove that full scope. Proceeding is an explicit
Boss-accepted process/risk exception, not a reconstructed measurement or architectural PASS.

The trusted Runtime execution surface is frozen at exactly three specialized TypeScript wrappers
(`bash`/`read`/`write`), one generic manifest-to-`AgentTool` constructor (`toolFrom`), and three manifest binding
kinds (`exec`/`read`/`write`). A required mechanical owner gate must become RED when product code adds another
specialized or generic constructor, binding kind/handler, or non-test execution importer. Before such an
expansion, Boss must accept the exact product Tool inventory, its declarative-versus-bespoke split, and a new
prospective effort gate for that inventory. Full coding-agent Tool parity is either measured under that future
gate or explicitly removed from scope; it is never inferred from the current four constructors.

`[V]` The independent `skeleton/runtime/src/tool-execution-surface-owner.test.ts` gate now implements that
source/identity boundary. Its pre-wiring run passed five inventory/negative-control tests and failed only the
single package-wiring test; after the exact script and aggregate entry were added, the named gate passed 6/6,
the required `platform-registry` aggregate passed 100/100, and typecheck passed, all with zero skip/todo.
`tools.ts` and `manifest-tools.ts` retained their selected preimage identities. This evidence freezes current
execution ownership; it does not reconstruct historical effort, prove full Tool parity or close Stage 0.

The gate's syntax-authority fixed point is an invocation-local, monotone evaluator: a node may move only from
false to true, nested symbol visits register dependency edges, and dependents are re-evaluated without recursive
symbol-stack growth. Its cache must not be shared across `analyzeToolSource` calls, and an evaluator exception
must continue to escape the analysis. Adding recovery/catch behavior or cross-analysis cache reuse would make
provisional graph state observable and requires a new adversarial review. The transitive source-declaration
scope is admitted only by `checkedTypeMentionsTool`; the narrow direct-container predicate remains separate.

**N24 — one exact supported runtime.** The Runtime and committed Registry Web package roots support exactly
Node `24.15.0` and exact `@types/node` `24.13.3`. Node `22.19.0` remains historical comparison evidence only,
not a fallback or compatibility branch. Both package roots, their lockfile roots, the canonical
`.node-version`, install-time assertions, host and Linux Gate 2, and a static agreement owner must enforce one
identity. `[V]` Ordered step 7 now implements that target: the independent agreement gate first reported 27
missing/drifted surfaces, then passes 2/2 with thirteen durable static mutation controls plus an executable
host-runner wrong-version probe; both clean installs,
typechecks, the Web build, host Gate 2 and clean-Linux Gate 2 pass on exact Node `24.15.0`. The bounded receipt
and current identities are in
`docs/reviews/internal-alpha/stage-0-step-7-node-package-gate2-20260901.md`; its independent Fable
and Opus current-byte reviews return P0/P1/P2/P3-zero PASS.

**O8 — product pressure never auto-enables direct host sharing.** A request for direct host-directory sharing
never weakens Decision #17 and never auto-enables virtio-fs or a host-side guest-path resolver. If a named
product request surface is later introduced, it refuses with a typed unsupported result before host/VMM
mutation and offers only authenticated import/export, content-addressed transfer, or approved virtio-blk-backed
workflows that actually exist. If those mechanisms cannot meet an explicit product requirement, that release
path stops for a new Boss decision that explicitly supersedes Decision #17, plus a new threat model and
executable adversarial evidence. There is no pre-approved fallback.

No host-directory-sharing request surface or production Firecracker/storage builder currently exists, so O8
adds no enum, flag, environment variable, parser, compatibility path, dormant refusal branch or present
implementation PASS. When those surfaces exist, executable owner gates must structurally reject virtio-fs
devices, `virtiofsd`, host-directory export and guest-controlled host path resolution, and must prove refusal
before mutation plus every offered replacement workflow.

**Remaining selected Stage-0 bundle.** The packet's exact S0-00 through S0-12 wording is normative; this index
records its authority/status boundary without converting selection into implementation evidence:

- S0-00 supersedes broader readings of the 2026-08-20/27 continuation instructions. Mechanical continuation
  requires unchanged selected semantics/identity, intended-reason RED before GREEN, named gates, current-byte
  Opus/Fable review and a stop for any changed digest, material fork or weakened invariant. D0, step-2 and
  A-local retain unconditional future whole-SHA confirmation.
- S0-01 accepts the current umbrella ledger only for dependent drafting order and evidence-risk disposition.
  Its irrecoverable v7 preimage receives no fabricated credit. On 2026-09-01 packet section-4 step 9 repaired
  the live durable-store wording from v3/V2-only to the accepted v4-only contract with explicit V3/V2
  rejection and no compatibility reader. The refreshed successor ledger remains research-only and must pass
  independent current-byte review before D0 drafting; neither ledger grants D0, annex, schema, publisher or
  product implementation authority.
- S0-05 freezes exactly one production configuration-v2 publication consumer
  (`platform/registry-agent-configuration-v12-operations.ts`) and one audited non-product read-only consumer
  (`registry-web-message-service.ts`), with the Web consumer limited to
  `parseCanonicalResolvedAgentConfigurationV2`. The independent owner oracle must land before package
  normalization.
- S0-06 freezes exactly the Runtime and committed Registry Web package roots, their importer-to-installed-root
  mapping, dependency categories, realpath containment, manifest/lock/installed checks and exact shared-version
  equality. It combines with N24 for one final manifest/lock review; no nearest package, third root, wildcard
  subpath or symlink escape is trusted.
- S0-07 selects helper/seed Option A and its six packet semantics: reuse the existing transitive
  closure/file-identity authority; keep fingerprint imports type-only; retain only the exact hash-sealed raw
  reader and two fresh-only raw writers until cutover; apply S0-05 and S0-06 in order; and atomically track/review
  the exact Gate-2 source plus all coupled paths. Only after packet section-4 step 7 passes may one dedicated
  local, non-pushed evidence commit contain the authorized steps 2–7 postimages.
- S0-08 selects only the uniform main/TEMP `name OR tbl_name` candidates:
  `registry-admin-policy-v12-schema.ts` at
  `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` and its test at
  `11ae32340d8325e6cd12b9b4f2873d0b37ccc372e5fec1dcc429aa11aaab9812`. A different postimage digest stops.
  On 2026-09-01 the independent current-source RED failed on both drivers only for the missing exception;
  those exact postimages then passed 11/11, typecheck, R mainline 159/159 and current-byte Opus/Fable review
  with no P0/P1. This closes only schema-row attachment/target ownership. It does not parse trigger bodies,
  replace the 142-object global contribution assertion or grant S0-09 credit.
- S0-09 selects current Registry-contribution global closure only at local-reopen source
  `a38a43809d0321132f7f766f80eef66c9e2346b349c6e0f7883d0c2ce1c5ffd9` and test
  `c32242eed042ae8e59a508f2b38aef0e1d5cd6cc4d8b672bb22c631d8f0b64c2`, reusing the existing 142-object
  assertion. On 2026-09-01 the persisted-VIEW RED failed only because the old reopen returned without the
  expected corruption exception; the exact selected postimages then passed the isolated GREEN, R-local 7/7,
  publication 16/16, local-kernel 36/36, production assembly 7/7, runtime 15/15, aggregate reopen 4/4,
  Registry mainline 160/160, typecheck and diff checks. Current-byte Opus 5/high returned
  `P0:0 P1:0 P2:0 P3:2 — PASS`; independent Fable 5/high returned P0/P1/P2/P3-zero PASS. The two Opus P3s
  are pre-existing fail-closed TEMP-materialization and duplicate route-map observations outside the selected
  diff. This is not the future whole-control-plane manifest.
- S0-10 authorizes drafting, not implementation, of a new current-byte D0 successor. D0, complete step-2 and
  A-local always require independent review and later explicit whole-SHA Boss confirmation; stale D0
  `604d4cf2...8d37` is never edited or accepted.
- S0-11 accepts `HOLD-OP-01` and `HOLD-OP-04` as explicit external P2 stage boundaries whose real values are
  recomputed only at accepted umbrella step 6. Step-2 still requires its independent whole-SHA confirmation.
- S0-12 confirms B1/B2/B3 as the already accepted semantic package owners and rejects fixtures, historical
  declarations and five-key stubs as final graph closure. It authorizes only later drafting of one coupled
  Package-B parent-interface annex after D0/steps 1–4; that annex remains research-only until separately
  reviewed and whole-SHA confirmed.

**Why.** Inventing historical hours would turn absence into evidence; supporting two Node lines would create
two SQLite/OpenSSL/runtime semantics for no product benefit; and a schedule-triggered host path server would
restore the CVE class Decision #17 removed. The smallest honest path preserves the missing fact, freezes the
current authority surface, selects one runtime identity and requires a new explicit security decision before
the storage invariant can weaken.

---

## 57. Split the post-D0 execution order at the physical-owner/global-classifier boundary — ACCEPTED

**Status.** **ACCEPTED PLANNING/ORDER SUPERSESSION / SO01–SO10 SELECTED / STAGE 0 COMPLETE /
CORRECTED STAGE 1 NOT STARTED / NO SOURCE OR LITERAL-POSTIMAGE AUTHORITY.**

**Acceptance authority.** On 2026-09-02 Boss explicitly confirmed
`docs/research/stage-order-dependency-cycle-correction-confirmation-packet-20260902.md` at exact SHA-256
`5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12`, 509 LF / 50,361 bytes, and selected
SO01 through SO10 exactly as recommended. The immutable selection-only receipt is
`docs/research/stage-order-dependency-cycle-correction-acceptance-receipt-20260902.md` at SHA-256
`818b27479dea45de7eb4b9652919a9c5b8fc6ee5bacbe45ec72569672d91b11c`, 85 LF / 4,936 bytes. Terminal Opus
5/high session `467ecc41-0bb2-491d-ba0a-7a9850acf897`, result
`26449e97-67f3-456e-8f82-fced638de596`, and independent Fable 5/high session
`a167d5f9-0239-434d-bfa9-210a6fefb04e`, result `6f78a392-35ec-4d92-8a72-5c218a165651`, each returned
`PASS P0:0 P1:0 P2:0 P3:0` on the exact selected packet.

**Dependency correction.** The prior Stage 1 was not executable as defined. It required an exhaustive ACTIVE
physical manifest, F15 referral/evidence arity, atomic F18 owner-source/path/import vectors and a compilable
PI-A-R declaration, but placed the A/P physical owner bytes in Stage 3 and B1/B2/B3 physical owner bytes in
Stage 4. The existing eleven-route semantic lower bound cannot provide those missing physical signatures,
factory paths, reverse positions or root inputs. Guessing them would create a false postimage rather than a
dependency-complete Stage.

The accepted correction preserves Stage 0 and D0 S01–S12, then selects this execution chain:

```text
Stage 0   authority/tooling/security baseline                         COMPLETE
  -> Stage 1   R schema + canonical/pure authority API core
  -> Stage 2   Operations + Configuration + Assets + cross-guards
  -> Stage 3   P parent + A-local v4 durability
  -> Stage 4   B1/B2/B3 physical parents and position manifest
  -> Stage 5   joint session + configured provider + global classifier seam
  -> Stage 6   core publisher/initializer/reopen + seed/root/shared/post-D closure
  -> Stage 7   identity/OIDC/authorization/admin owner slice
  -> Stage 8   Action + Transcript + Navigation + full Turn/O12 owner slice
  -> Stage 9   Workspace + Fleet + lifecycle/resource owner slice
  -> Stage 10  Web product + exact product composition + fresh root/shared/Docker integration
  -> Stage 11  Firecracker/O10 Internal Alpha
  -> Stage 12  production credential/egress/effect broker
  -> Stage 13  production object CAS + physical GC
  -> Stage 14  production/off-host backup + restore
  -> Stage 15  Postgres O12 + cross-host recovery
  -> Stage 16  measured scale + production promotion
```

The additional Stage is a real dependency cut, not a progress-report category. Corrected Stage 1 freezes only
the complete R schema and canonical/pure API generation. Stage 2 owns Asset/Configuration/R aggregate reopen
after the two foreign reopen ports exist. Stage 4 first closes the exhaustive physical position manifest and
B1/B2/B3 parent/signature/predicate bytes while keeping root-bound B2 shared records absent. Stage 5 then owns
the complete F01–F18 choice, API extension, publication contribution, assembly, seven SQLite providers,
PI-A-R, configured static dispatch and D0's twelve RED gates. Stage 6 owns the sole complete core publisher,
initializer, existing-only reopen and the separately confirmed root-catalog/RG closure.

**Preserved reversal history.** This decision explicitly supersedes only the timing/bundle part of C2's
accepted “one R annex / one acceptance boundary” selection, C3 §5.2's matching same-boundary aggregate-glue
sentence and the literal-completion receipt's corresponding statement. Their source ownership, import DAG and
complete raw UTF-8 literal-postimage requirements remain accepted. The replacement is three exact
generations: Stage-1 schema/API, Stage-2 aggregate reopen and Stage-5 complete concrete R/classifier. A later
change to any frozen input, export or direct-import rule requires its own explicit whole-SHA supersession and
rerun of every affected earlier gate before the descendant change. No compatibility alias or silent drift is
permitted.

**Retained authority and stops.** Decision #56 S0-00–S0-12, D0 S01–S12, accepted R/B2 semantics,
F04/F11/F12/B0 provenance and lifetime facts, C3 declaration ownership, physical owner boundaries and every
no-compatibility constraint remain unchanged. The Stage-1 schema/API literal postimage, Stage 2, P/A-local,
Package-B, Stage-5 classifier, Stage-6 RG1–RG7 and RG8 packets and all later material source/postimage choices
still require their named independent reviews and explicit whole-SHA Boss confirmations. This decision grants
no code, test, package, manifest, root, digest, spec or implementation credit.

**Goal/session boundary (process portion superseded by Decision #58).** The old broad-roadmap goal remains
blocked and unfinished; it is not relabelled complete. The protocol selected at this point used one bounded
goal per Stage and a new conversation after each Stage or retained Boss stop. Decision #58 later supersedes
only those process mechanics; the retained Boss stops and all other parts of this decision remain accepted.

**Why.** A Stage is useful only when it ends in a falsifiable capability whose inputs already exist. Pulling
the global classifier forward hid missing owner bytes; pushing the R schema/API core backward would delay a
stable dependency that can be implemented and tested independently. The selected split is the smallest order
that keeps the early R contract useful, makes every later gate honest and preserves one publisher and one
fresh-only authority graph.

---

## 58. Use one new persistent goal to complete corrected Stages 1–16 — ACCEPTED

**Status.** **ACCEPTED PROCESS SUPERSESSION / ONE NEW ROADMAP GOAL / STAGE BOUNDARIES AND RETAINED BOSS GATES
UNCHANGED.**

**Authority.** After confirming Decision #57's stage-order packet, Boss directed the current correction work
to close, be committed and handed off, then directed a new conversation to start one new `/goal` that drives
all remaining corrected Stages through Stage 16. Ordinary implementation and review issues are to be resolved
using the documented recommendation without pausing for another choice. Only an already retained explicit
Boss gate, a new material design fork or an external authority requirement may stop the goal for input.

**Selected process.** The new goal is the roadmap execution owner for corrected Stages 1–16. A Stage still
means one dependency-complete executable outcome and retains its exact exit evidence, completion receipt,
updated plans and handoff. Completing a Stage does not complete or replace the roadmap goal; the goal advances
to the next Stage only after the current Stage's exit conjunction is true. A handoff remains mandatory at each
Stage boundary so exact state can be recovered after compaction, failure or an explicitly required fresh
conversation, but the agent does not end the roadmap goal or wait for routine approval merely because a Stage
ended.

This supersedes only the per-Stage-goal and automatic-new-conversation mechanics in Decision #57, the post-D0
execution documents and the immutable selection receipt's obsolete process-only instruction to create a new
bounded goal. It preserves the new-session requirement at an explicit whole-SHA/material-choice checkpoint
when Boss elects to continue in a fresh conversation, and it preserves every literal-postimage
review/confirmation gate. It does not merge Stages, weaken dependency order, authorize future choices, or
permit compatibility.

**Goal reset boundary.** The previous broad roadmap goal remains blocked and unfinished and must not be
falsely completed. Boss will open the new conversation and use the product-side `/goal` control to clear/reset
the old record before creating the new persistent goal. The new objective must name Decision #57's corrected
Stage 1–16 order, require per-Stage receipts/handoffs and keep every independent Boss whole-SHA stop intact.

**Why.** Stage boundaries exist to order executable dependencies, not to force administrative goal churn. One
persistent goal prevents the roadmap from stalling between otherwise mechanical Stages, while exact receipts,
handoffs and retained Boss gates preserve auditability and authority separation.

---

## 59. Expand corrected Stage 4 at the real Package-B physical-parent cut — ACCEPTED

**Status.** **ACCEPTED MATERIAL-SCOPE SUPERSESSION / OPTION A SELECTED / STAGE ORDER PRESERVED /
LITERAL SOURCE-AND-TEST ANNEX STILL GATED / NO IMPLEMENTATION CREDIT.**

**Acceptance authority.** On 2026-09-05 Boss explicitly confirmed
`docs/research/stage-04-material-correction-scope-packet-20260905.md` at exact SHA-256
`7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac`, 312 LF / 20,229 bytes, selected
recommended Option A and authorized this decision plus rendering and one-model review of the complete Stage-4
literal source-and-test annex. The scope packet's sole read-only `claude-opus-5` review used pre-repair SHA
`8987a21f3eb292d4376b0ecfac730e6f588365e9ac88dff6f3a126922a4c9df4`, session
`4173d6a1-bdc0-40e3-ae34-72a12834d5e2` and result
`b0810ee2-2c53-42fb-8d31-e5103bb7fc44`, returning `P0:2 P1:8 P2:8 P3:3`. Review and mechanical repairs
are recorded in `docs/reviews/internal-alpha/stage-04-material-correction-scope-review-20260905.md` at
SHA-256 `4c61be4d82be91f113aac896fbce63a079d70de3717b4dadcc389cb826ecf8e4`, 76 LF / 4,984 bytes. Repaired
bytes were not re-reviewed; no Fable or second Claude model was run.

**Why Decision #57's Stage-4 tuple required bounded supersession.** The Boss-confirmed original packet at
SHA-256 `755ebf7b3df64c5e89f29f3fcf14835972d06b5459d1956da6a03877af3ec862` required real B1/B2/B3 physical
parents and exhaustive manifest closure, but no frozen Stage-1–3 owner created the fresh mutation,
interaction-event or navigation-source parents. Its fixed 71-position vector omitted four mandatory Stage-4
sources, mapped three positions to nonexistent or wrong exports and left the exact B3 effect graph unselected.
The current diagnostic draft therefore has no Stage-4 completion credit. Fixture parents, a historical
mutation fragment, empty manifest metadata or a guessed graph remain prohibited.

**Selected physical-parent cut.** Stage 4 adds exactly three fresh schema-owner paths and four relations:

```text
session-mutation-v12-schema.ts          -> mutations
session-interaction-event-v12-schema.ts -> platform_interaction_events
session-tree-navigation-v12-schema.ts   -> platform_tree_navigation_requests
session-tree-navigation-v12-schema.ts   -> platform_tree_navigation_attempt_bindings
```

The accepted unified spelling remains `mutations`; the fresh final composition structurally excludes the
historical `control-plane-authority.ts` fragment and grants it zero credit. Interaction kinds are exactly
`INGRESS` and `STEERING`. Stage 8 retains `platform_tree_navigation_results`, product dispatchers and the full
Turn/navigation operation slice. This changes only Decision #57's Stage-4/Stage-8 content boundary; its stage
order remains unchanged.

**Package-B and fixed-port boundary.** The Stage-4 annex must freeze all ten existing B1/B2/B3 relations, all
four added parent relations, every owner API/codec/fixed-port contract, the Runtime-producer bridge, temporal
carrier and complete manifest generator/tests. Stage 4 defines no production provider, database opener or
port minter. Dual-driver evidence uses exact inline test-only adapters that mint the frozen ports over
`node:sqlite` and `better-sqlite3`; those adapters receive no production-parent, provider or manifest credit.
Stage 5 still owns the production provider and opener. Generic runtime SQL/statement/connection handles do not
cross into B1/B2/B3 roles.

**Selected effect graph.** B3 effect transitions are exactly:

```text
PENDING      -> DISPATCHABLE | SUCCEEDED | FAILED | UNKNOWN | CANCELLED
DISPATCHABLE -> DISPATCHING | CANCELLED
DISPATCHING  -> SUCCEEDED | FAILED | UNKNOWN
UNKNOWN      -> SUCCEEDED | FAILED
SUCCEEDED | FAILED | CANCELLED -> no transition
```

No same-state transition is legal. The `DISPATCHABLE -> CANCELLED` edge applies only before dispatch;
`UNKNOWN` may be refined only by an honest late result.

**Temporal carrier.** The credited owner path is
`final-v12-unknown-commit-temporal-carrier.ts`; the diagnostic R-prefixed path must be removed at exact-annex
implementation with no alias or re-export. The carrier is not a fourth semantic owner and has no database,
file or classifier authority. It only enforces B1 -> B2 -> B3 same-snapshot temporal composition through
owner-minted referrals and opaque owner-sealed contributions. It returns `void` and exposes no row, SQL,
handle, identity vector, count, digest-only evidence or classifier result.

**Corrected manifest generation.** The fixed count 71 is withdrawn. The exact annex must recompute and freeze
the count after every owner export exists, using these sixteen groups in order:

```text
P_PROFILE, P_MODEL, P_SERVICE, R_SESSION_WEB_C_ASSET,
R_ASSERTION_ACTION_OPERATION_AUDIT, R_OPERATIONS, R_OPERATIONS_CROSS_GUARDS,
A_LOCAL, IMPORTED_PSE, IMPORTED_PROOF, IMPORTED_ORDINARY,
B0_SESSION_SOURCE_PARENTS, B2_ASSERTION_CONSUMPTION, B1, B3, TEMPORAL_CARRIER
```

Every record's `source_closure` contains only its primary owner and direct production-source inputs, each with
raw SHA-256; tests, importers and launch roots remain later-stage closure. Array-valued inapplicable fields use
`["NOT_APPLICABLE"]`, scalar-valued fields use `"NOT_APPLICABLE"`, and only `root_sha256` remains empty until
Stage 6. The R assertion partition maps to existing
`REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12`; nonexistent B4 positions return to Stage 6; A-local and R
schema positions map their real source owners. Missing exports, stale hashes, order drift or unlisted direct
production inputs fail closed.

**Immutable Stage-2 receipt erratum.** Boss's confirmation supersedes exactly one row in the frozen Stage-2
completion receipt without editing that already-hashed receipt. The intended current
`registry-agent-assets-v12-operations.test.ts` bytes are SHA-256
`349ec39543148dcc103324e6bc0e28febc6d82779823de28fcfaae48e3a6945a`, 1,369 LF / 54,917 bytes; the receipt's
`601127d2...963f0b`, 54,918-byte value was measured immediately before a one-byte trailing-space repair. No
other Stage-1–3 hash or completion claim changes. Stage 4 must rerun and record every Stage-2 gate, including
`npm run registry-admin-policy-v12-publication-contribution` at 16/16.

**Mandatory literal and RED/GREEN sequence.** First render the complete source-and-test annex without writing
its postimages to implementation paths. Run exactly one independent read-only current-byte
`claude-opus-5` review, mechanically repair ordinary findings and stop for Boss's exact whole-SHA annex
confirmation; no Fable or second Claude review is run. Only after that confirmation may the exact test
postimages be applied first and independently prove every intended RED against the preserved uncredited draft
and missing owners. Exact source postimages follow only after recorded RED. One import failure may not mask
other families. The smallest GREEN must close both drivers, negative/fault/object-inventory gates, retained
Stage-1–3 and Stage-2 gates, typecheck, diff and one current-byte `claude-opus-5` implementation review.

**Preserved authority.** Decisions #56–#58, the complete Stage-1–3 outputs, B1/B2/B3 semantic ownership,
Stage-5 configured-provider/global-classifier ownership, Stage-6 publisher/root/shared ownership and all
no-compatibility constraints remain accepted. This decision authorizes the bounded scope correction and
annex drafting/review only. It grants no literal postimage, implementation, test, manifest count, root,
publisher, compatibility, migration, alias or fallback credit.

**Why.** Stage 4 cannot prove real cross-owner invariants against parents that do not exist, and moving all of
B2/B3 to Stage 8 would recreate the dependency cycle before Stages 5–6. Pulling only the minimum Request-side
physical parents into Stage 4 makes the dependency graph executable while keeping Result/product behaviour in
Stage 8 and concrete providers/publication in Stages 5–6.

---

## 60. Close corrected Stage 4's transitive physical-parent scope without advancing lifecycle behavior — ACCEPTED

**Status.** **ACCEPTED MATERIAL-SCOPE SUPERSESSION / COMPLETE ISOLATED ANNEX PREPARATION AUTHORIZED /
SEPARATE ANNEX WHOLE-SHA REQUIRED / NO IMPLEMENTATION OR STAGE-COMPLETION CREDIT.**

**Acceptance authority.** `[V]` On 2026-09-09 Boss explicitly confirmed
`docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md` at SHA-256
`61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd`, 573 LF / 51,870 bytes, accepted
its recommended scope and explicit corrections, and authorized this decision, a complete isolated literal
source-and-test annex and one `claude-opus-5` annex review. Boss expressly retained the separate annex
whole-SHA gate before applying any postimage and prohibited bringing Stage-8/9 behavior forward. The
confirmed packet remains immutable; its preparation-time pending labels are historical, not a reopened gate.

`[V]` The packet's sole substantive scope review used `claude-opus-5`, high effort, session
`3fe287c6-951e-40b4-83bc-7b79170af8d0`, result `a6a3e7fc-6623-4a44-a9b3-9859c5165215`, on pre-repair
SHA `9cde0fe9d4e12783570d0b40cbbbdcc4b3151f68fbdc0c9108639c14e4f40d6a`. It returned
`P0:2 P1:5 P2:8 P3:4`; all nineteen dispositions are recorded in
`docs/reviews/internal-alpha/stage-04-transitive-parent-scope-review-20260909.md`, SHA-256
`0312193b17f9e9bd42a36863dcc75362e12a5980511a967eef9e1e3da44015ae`. That receipt discloses the CLI's
small auxiliary Haiku usage; no second substantive reviewer or Fable review was requested. Repaired bytes
were not re-reviewed and are not represented as a zero-finding external PASS.

**Problem and trust boundary.** `[V]` The preserved dual-driver gap probe found five FK edges to three
absent tables and failed preparation of PSE and Workspace-genesis INSERTs even with optional selectors NULL;
zero row changes occurred. SQLite must resolve those parent names before execution. `[R]` A null selector,
fixture parent, historical control-plane import, or isolated green count therefore cannot establish B1
genesis or B2/B3 authority. The control plane owns the exact same-Agent/Session graph; Runtime callers and
sandbox state cannot mint it. This decision completes the physical dependency cut, not later applications
that operate that graph.

**Selected semantic closure.** `[V]` The confirmed packet §§3–4 is normative scope: 25 relations, nine
reconciliation evidence arms, eleven rotate child kinds, and all required FK, trigger-body, view and fixed
reader/writer dependencies. Seventeen relations need complete fresh owners; eight have existing structural
owners to consume or explicitly replace. This is neither 25 new implementations nor an executable SQL proof.
The seventeen include eight partially X-owned tables; each complete table is emitted once with the embedded
X contract, while the retained rotate owner alone emits its sixteen named X guards. Scope-command-owned
batch/drain claim-link and retention guards are not duplicated. No omitted edge may become a stub.

The additional fresh physical owner paths under `skeleton/runtime/src/platform/` are exactly:

```text
session-route-v12-schema.ts           route_scopes, route_batches, route_generations
session-lifecycle-v12-schema.ts       lazy startup, lazy recovery, reconciliation, refs, FAILED recovery
session-startup-v12-schema.ts         startup, restore-crash recovery, cleanup operation/routes, orphan
session-workspace-v12-schema.ts       platform_workspace_manifest_candidates, workspace_operations
session-retirement-v12-schema.ts      scope_drains, route_retirements
session-authority-v12-cross-guards.ts cross-owner guards only; no table
```

`[V]` Full relation spellings and ownership are fixed by confirmed packet §§3.1–3.3 and 5.3–5.4. The
seventeen table-form selections in §3.0 are accepted for annex drafting, not as performance evidence:
explicit NOT NULL identities, STRICT rowid except reconciliation refs, candidates and cleanup routes using
STRICT WITHOUT ROWID; the eight existing structural tables retain STRICT rowid. The retained exact-layout
benchmark precedes final literal freeze. A material form change following adverse evidence reopens the gate.
Every historical baseline column requires an explicit retain/replace/exclude disposition; copying the
excluded historical installer is prohibited.

**Explicit bounded supersessions of #57/#59 and the original Stage-4 packet.** `[V]`

1. Replace the uncredited B1 `platform_session_lazy_scopes` relation with the complete `route_scopes` owner.
   B1's L0 remains one node in the ten-node binding-last graph: same-Session SESSION_LAZY, IDLE, epoch 0,
   NULL current batch and explicit claim counter 1 with no DEFAULT/caller override/MAX recovery. Preserve
   all three BINARY scope parent candidates and the exact Session-local partial uniqueness. No alias, view,
   dual scope row or unconditional epoch-zero update ban survives. Full state/epoch/current-batch and
   claim-counter guards belong to the route schema; a Session-local scope cannot admit a Fleet claim.
2. Supersede #59's identity-only allocator physical freeze with complete candidate/allocator schema coupling.
   Exact BUILDING birth consumes the current generation and advances it once; standalone increment, skip,
   reuse, replacement and tombstone loss reject. Candidate allocation/capture/PUT/publication/expiry/GC
   operational APIs and external effects remain Stage 9. The current-proof reverse guard rejects departure
   from READY until prior detach; it performs no automatic detach or publication.
3. Freeze complete driver-neutral replacement postimages at the four existing root source paths:
   `scope-command-authority-schema-v12.ts`, `rotate-authority-schema-v12.ts`,
   `scope-claim-recovery-authority-schema-v12.ts`, and `scope-command-rotate-composition-schema-v12.ts`.
   The three installers/assertions get one minimal fixed schema-install facade and exact inline two-driver
   test adapters; the composition owner stays dependency-free SQL. Replace historical binding assertions
   with the exact frozen Stage-3 v4 parent. Preserve the shared-tables -> rotate-tables -> nested
   scope-command -> concrete-child view/rotate guards -> scope recovery/composition -> remaining cross-guard
   chain. Branch assertions prove full Fleet claim linkage and absent Fleet linkage plus typed L for
   Session-local batches. No DatabaseSync cast, duplicate installer, B-role SQL handle, opener or minter.
4. Add only the separately owned BEFORE INSERT
   `web_session_bindings_b1_genesis_authority_complete` cross-guard for B1's full genesis graph. Frozen R
   object 089 remains unchanged and independently required. No relative trigger firing order is assumed.
5. Freeze the complete accepted mutation claim link, ten-column route parent, reconciliation link and
   six-column publisher UNIQUE, including all six claim/root guards in packet §5.5 and complete purpose
   XOR/reverse totality. An abbreviated diagnostic mutation shape does not satisfy those interfaces.
6. Keep #59's sixteen manifest groups in their existing order; extend B0_SESSION_SOURCE_PARENTS and
   recompute every exact position after complete exports exist. Neither 71 nor 100 is a target. Each source
   closure remains primary owner plus direct production inputs; root fields remain absent until Stage 6.

**Additional data-changing schema paths, not operational writers.** `[V]` Packet §4.4 selects exactly:

```text
platform_session_lifecycle_reconciliation_enter_terminalize_admin -> mutations
fleet_scope_claim_recovery_resume_cas                             -> fleet_scope_command_claim
fleet_scope_claim_recovery_release_cas                            -> fleet_scope_command_claim
fleet_rotate_recovery_dual_owner_cas                              -> operation + claim
fleet_rotate_operation_terminal_release_claim                    -> fleet_scope_command_claim
workspace_candidate_generation_advance                           -> generation allocator
```

Their exact predicates/DML are still literal-annex work. Every additional DML path requires new authority,
not a label of harmless schema validation. B1/B2/B3 exports cannot expose any of these lifecycle, recovery,
rotate or candidate workflows. In particular, only an exact sealed reconciliation aggregate can trigger
displaced-Admin terminalization; no direct terminalizer or facade bypass is selected. Private structural
SQL tests grant no product behavior credit.

**Stage boundary and preserved outputs.** `[V]` Stage 4 freezes this physical schema/fixed-reader cut plus
its accepted B1/B2/B3 operations. Stage 8 consumes these parents rather than constructing a second physical
owner; message/Turn/navigation Result/Runtime behavior remains there. Stage 9 consumes the same candidate
and lifecycle schemas and retains allocation/capture/PUT verification/publication/expiry/GC, lazy activation,
hibernate/resume/restore, Fleet UP/DOWN/ROTATE/recovery and all compute/resource/external workflows.
Stages 5–6 retain configured provider/minter/global classifier and the unique publisher/root/shared closure.
No Stage-1–3 source, completed receipt or handoff is superseded; #59's sole Stage-2 receipt erratum remains.
Packet §6's exclusions remain exact, including historical selector/helper parents and navigation Result.

**Required next sequence.** `[V]` Record this decision and synchronize live spec/plan boundaries; draft the
complete source-and-test annex in isolation without applying repository runtime postimages. Close exact
baseline dispositions, every FK/key/timing/cycle and trigger/view/raw-statement ledger, table/object/export
inventory, B1/B2/B3/carrier/manifest repairs, full real-parent dual-driver positive/negative/fault checks and
the retained physical-layout benchmark. Then run one read-only `claude-opus-5` annex review, repair ordinary
findings without a second review, and stop for the separate Boss whole-SHA confirmation. Only that later
confirmation authorizes exact tests first, independently intended-reason RED, then the smallest exact
fresh-only source GREEN. Retained Stage-1–3/Stage-2, scope/rotate/recovery, adjacent/aggregate/typecheck/diff
and single-model implementation-review gates remain before the completion receipt and Stage-5 handoff.
Drafting checks are not formal implementation RED/GREEN. Ordinary issues use the documented recommendation;
only a retained gate, genuine new material fork or required external authority stops work.

**Subsequent verification boundary (2026-09-09).** `[V]` During authorized isolated drafting, the unchanged
R/A-local declarations exposed a mandatory C-parent digest-domain contradiction (bare 64 bytes versus
prefixed 71 bytes), reproduced by both SQLite drivers with zero row changes. Evidence is
`docs/research/stage-04-frozen-a-local-c-domain-gap-20260909.md`. `[U]` A bounded predecessor correction
requires its own explicit authority under #57; this scope decision does not silently supersede Stage-3
postimages. The supplemental scope remains accepted, but the complete annex cannot close against that
contradictory frozen parent. No annex review or corrected predecessor implementation has been performed.

**Why.** `[V]` Complete parents are necessary even for a model-only genesis with no sandbox. Freezing their
constraints early breaks the dependency cycle without granting callers the later operational authority.
One real scope, one candidate allocator, one owner per SQL object, immutable predecessors, and a separate
literal gate are the smallest selected mechanism that preserves that distinction. This decision accepts
scope, not SQL bytes, benchmark results, an annex PASS, implementation, Stage-4 completion or product credit.

---

## 61. Correct the frozen Stage-3 C projection with exact real-parent evidence — ACCEPTED

**Status.** **ACCEPTED BOUNDED PREDECESSOR SUPERSESSION / FOUR LITERAL PATHS AUTHORIZED /
TESTS-FIRST RED THEN FRESH-ONLY GREEN / EXPLICIT RETAINED LIMITS UNCHANGED.**

**Acceptance authority.** `[V]` On 2026-09-10 Boss explicitly confirmed
`docs/research/stage-03-c-projection-correction-literal-packet-20260910.md` at SHA-256
`c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37`, 1,587 LF / 112,481 bytes,
accepted its explicit retained limits, and authorized this decision plus exact intended RED, smallest
fresh-only GREEN and the four-file implementation. The packet stays immutable; its preparation-time
pending labels are historical after this acceptance. This does not reconfirm or reopen Decision #60.

**Reason and trust boundary.** `[V]` The frozen R configuration C parent requires bare 64-hex digests,
whereas the old A-local member CHECK required a prefixed 71-byte resolved digest. Their mandatory immediate
five-column BINARY FK made nonempty publication impossible. Historical simplified test parents hid that
contradiction. The control plane owns C; neither tenant/model data nor an independent relational projection
can redefine it. The exact conversion at the codec/database boundary restores the live spec's indivisible
C representation without changing canonical v4 content identity or introducing compatibility.

**Selected exact supersession.** `[V]` Only these four existing paths under `skeleton/runtime/` change:

| Path | Previous SHA-256 | Accepted postimage SHA-256 | LF / bytes |
|---|---|---|---:|
| src/deployment-binding-authority-v4-schema.ts | 655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f | fb2dcb9c2d78e0af95b0f125f7a0aa68af4712e40c26623601e221204b5d58f3 | 81 / 15,745 |
| src/deployment-binding-v4-authority.ts | 5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2 | 52497eab1646e2de6b5e5063b8ed079e499bb04e8e36db001042c7e271693c6a | 184 / 14,047 |
| src/deployment-binding-authority-v4-schema.test.ts | 52e754e7c7b78d248633cd6c346e3c691d9cb66a8c7ad3a276df644c127ffbd8 | 2e00862b2cce303d355422add691149a51159eb14789d23a9c1c11d86e76b064 | 54 / 4,503 |
| src/deployment-binding-v4-authority.test.ts | 03e752ca435e748e41ed3bcc4c3d143c8f89b1f4e239080eac4a450c276f2210 | 050b8985366e510a98367c164f0b6c0a52dff08b3c761e3a9505493f0dfc9914 | 1,038 / 59,296 |

`[V]` The member stores the bare resolved digest using the existing strict full-to-bare converter; its
existing no-replace guard closes all three UNIQUE domains and sealed-parent late birth. The writer compares
all raw member projections before parent birth and reads the actual parent/members back before publication;
complete reads and replay share the validator in one transaction. Every operation checks foreign_keys=1
read-only before BEGIN; it neither configures the connection nor rolls back a transaction it failed to start.
Private construction inputs contain only the SQL methods used; no raw handle is returned by the capability.

`[V]` Both existing tests consume complete unchanged R/P owners with committed nonempty positive controls,
two Sessions of one Agent, both native A-local drivers, byte/field faults, immediate/deferred FK timing,
zero-DML rejection, rollback/retry and retained-member attacks. The single test-only fixture is inline in the
existing authority test; no new path, duplicate setup, cross-test import, package/tsconfig change or Stage-1
inventory supersession is selected. Real R seeding uses Node; dual-driver credit is for A-local DDL/DML/read.

**Review boundary.** `[V]` Exactly one substantive read-only high `claude-opus-5` review examined the complete
nine-path pre-repair packet `aaa8551ff2e7759530a0b2c3e9913a4ad5d52e9c4aedef151835aa7bbe1e840b`;
session `01e5d0ff-60dc-4f68-b5f4-ebd066c95e3c`, result `f78e0d53-ae8e-4ddf-a8f4-31fead17ad44`.
It returned NOT PASS, P0:1/P1:3/P2:3/P3:9. All sixteen ordinary dispositions and final isolated evidence
are in `docs/reviews/internal-alpha/stage-03-c-projection-correction-review-20260910.md`; raw review,
immutable reviewed input and transport metadata are preserved. The receipt discloses auxiliary Haiku
usage by the CLI, not a second requested substantive review. Final four-path bytes were locally repaired/
verified and explicitly confirmed by Boss, not externally re-reviewed PASS. No second Claude/Fable pass
is required or authorized for this correction under the accepted packet and Boss's single-review policy.

**Retained limits, not normative waivers.** `[U]` Boss accepted the packet's explicit boundedness:

1. A-local still lacks ACTIVE/current sealed-C revalidation on write/read required by
   `route-turn-authority.md:3854–3856,3881–3882`. A separately confirmed/completed A-local predecessor
   correction must close it before Stage-6 publisher integration/product credit; Stage-9 lifecycle preserves
   it. Frozen R's ACTIVE-only CHECKs refute the review's hypothetical INACTIVE insertion, not the real
   non-current-C existence gap.
2. The pre-existing application pointer UPDATE is not the spec-required parent AFTER INSERT publication
   trigger (`route-turn-authority.md:3894–3896`). Do not weaken that requirement. Separately confirmed
   A-local correction must close the drift before Stage-6 publisher integration; no trigger redesign here.
3. Restore PK/expected-deployment-epoch UNIQUE and singleton PK/no-delete retention remain incomplete under
   Decision #45. The A-local retained-history owner must provide separately confirmed correction before
   complete Stage-4 B1 restore coverage and Stage-6 publisher credit. Do not add triggers/object-count
   changes in this packet or silently absorb predecessor changes into Stage 4.
4. Four Stage-4 diagnostic A slots become stale; the authorized complete Stage-4 annex owns their complete
   source-closure regeneration and file/repair mapping correction. Existing B1_GENESIS_REOPEN pin and Node
   null-prototype comparison failures remain named diagnostic RED, not earlier-stage failure waivers or
   Stage-4 completion credit. No Stage-4 file changes here.
5. Unrelated P model-client, restore UUID, service/deployment-epoch, unknown-COMMIT, full-parent and later
   operational requirements retain their accepted owners; no product/O12/roadmap completion is inferred.

**Mandatory implementation and continuation.** `[V]` Reverify the packet's 22 input pins and four preimages,
branch/HEAD/index and dirty state. Apply exactly the two test postimages first, reproduce all ten independent
intended failures with recorded reasons, then apply only the two production postimages. Close material,
negative, dual-driver, both typechecks and all affected Stage-1/2, publication-contribution, Registry,
SQLite-foundation, C/cross-guard and scope/rotate/recovery gates; record named Stage-4 diagnostic failures.
Write the exact bounded correction completion receipt, update all live plans and checkpoint, then write
the corrected Stage-3-to-4 handoff before returning to authorized Stage-4 preparation. This is not a routine
stop or a new roadmap goal. All retained material/whole-SHA/external-authority stops remain.

**Preserved history and exclusions.** `[V]` The old Stage-3 packet
`6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff`, completion receipt
`ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` and handoff
`246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` remain byte-identical.
Their local 21/21 is historical, not evidence of the refuted real-parent integration. This decision
supersedes only the four named frozen postimages and qualifies their completion evidence; R/P, v4 codecs,
file/repair ports, Stage-1/2 and every other frozen output remain unchanged. No migration, alias, fallback,
compatibility, fixture parent, second opener, partial publisher, global root/shared digest or Stage-8/9
behavior is introduced. Decision #60's complete Stage-4 annex and its own review/whole-SHA gates remain.

---

## 62. Delegate routine whole-SHA acceptance while preserving evidence and material gates — ACCEPTED

**Authority.** `[V]` On 2026-09-10 Boss authorized the complete A-local restore/retention correction
packet (UUID, PK/UNIQUE/rowid, singleton retention and restore epoch authority), then explicitly said no
further such SHA confirmation was needed and directed resumption toward all remaining phases. This is
advance implementation authority within accepted scope, not confirmation of a placeholder digest.

**Process supersession.** `[V]` Future routine whole-SHA copy-and-confirm stops in Decisions #57–#61
and the live execution plans are withdrawn. Freeze and hash complete literal source/test packets, perform
the required single read-only high `claude-opus-5` review, repair ordinary findings and record final byte
identities. Then proceed to independently intended RED, smallest fresh-only GREEN and all affected gates
without waiting for another digest reply. Preserve reviewed inputs, findings/dispositions, final postimages,
completion receipts and handoffs; repaired bytes are not externally re-reviewed PASS. Boss's earlier
single-model policy continues to supersede two-model requirements.

**Unchanged limits.** `[V]` This delegates routine acceptance, not uncertain material design choices,
credentials, external coordination, deployment audiences, paid resources or destructive operations.
Core principles, dependency order, owner boundaries, scope exclusions and genuinely new material forks
remain binding. No compatibility, alias, migration, fallback, fixture parent, second opener or partial
publisher is introduced. Explicitly supersede affected frozen predecessors and rerun their gates before
descendant credit. Preparation or a green subset does not complete a Stage.

**Immediate work.** `[V]` Prepare and review the authorized complete A-local restore/retention correction,
then implement it under this delegated byte-acceptance rule. Exact schema choices and source/test bytes
still require evidence; none are claimed built here. Current-C and binding-publication closure retain
their Stage-6 prerequisite ownership; Stage-8/9 behavior is not pulled forward. Stage 4 must consume
completed frozen predecessors.

**Why.** `[V]` SHA identifies an artifact; it does not prove correctness or require a recurring user
decision. Boss delegates that administrative step while retaining adversarial review, tests and real
authority boundaries. Preserve the single unfinished Stages 1–16 goal; do not falsely complete or replace
it merely because the product record reports blocked or a resume tool is unavailable.

---

## 63. Apply the reviewed complete A-local restore/retention correction under delegated acceptance — ACCEPTED

**Authority.** `[V]` Boss explicitly authorized this complete correction's scope and single Opus review;
Decision #62 subsequently delegates routine whole-SHA implementation acceptance. This decision records
that delegated authority, not a direct Boss reply confirming a newly generated digest.

**Exact generation.** `[V]` Final packet `docs/research/stage-03-restore-retention-literal-packet-20260910.md`
SHA `28b7a2dc88f4defcd06d12c447139b583dafaac8bcd5d1ef5771b46fa972a58b` (1,819 LF / 133,029 bytes)
contains four full existing-path replacements, 28 frozen inputs, exact pre/postimage hashes and all tests.
It supersedes the four Decision-61 owner/test outputs only as listed in its manifest. No other runtime
path, package, tsconfig, R/P owner or historical receipt/handoff is changed.

**Selected mechanism and reason.** `[V]` The control plane owns restore lineage. Correct the impossible
UUID CHECK, close every logical/physical replacement domain, require positive private history-row storage
ids on the pinned engines, retain singleton birth/identity/deletion constraints and couple changed epoch
to the existing restore-row-owned +1 CAS. Preserve all table layouts and public APIs. The existing binding
writer records the current deployment epoch under its existing write lock using lossless BigInt, not a
fixed 1; retained binding creator attribution is never rewritten after another restore.

**Single review.** `[V]` Opus 5/high session `ea2b9e03-35f8-4a9f-bc2d-ce8160f81502`, result
`ddc2ea9a-3f05-4fc6-afd3-d4ce5df573a9`, reviewed the preserved pre-repair input
`85774a8f16dd90d4d92f1acb6a30f75066be567a21c0eb3802ad19f07784e382` and returned
NOT PASS P0:0/P1:2/P2:4/P3:5. All eleven dispositions and auxiliary CLI usage are recorded in
`docs/reviews/internal-alpha/stage-03-restore-retention-review-20260910.md`. No new material fork was
selected, no second review is requested, and final repaired bytes are not externally re-reviewed PASS.

**Required implementation evidence.** `[U]` Apply exact tests before source and record intended failures.
Use the packet's isolated UUID-only old-source control so that unrelated UUID rejection cannot count as
proof of every missing retention guard. Then apply the exact two source postimages, close material,
negative, dual-driver, adjacent/aggregate/typecheck/diff gates and record the named Stage-4 diagnostic RED.
Write the correction receipt, live-plan updates and next handoff before consuming these frozen outputs.
This acceptance is not implementation or Stage-completion evidence by itself.

**Retained limits.** `[U]` Current-C/ACTIVE, the three named binding publication/current-pointer guards
and model-profile selector immutability remain separately required before Stage-6 publisher credit.
Creator/current-epoch equality is a writer guarantee, not a new raw-SQL schema invariant. Stage 9 owns
the restore filesystem workflow and public idempotent-retry classification. No Stage-8/9 behavior,
compatibility, alias, migration, fallback, fixture parent, second opener or partial publisher is added.

---

## 64. Restore the normative sandbox-profile triple parent key with real-parent evidence — ACCEPTED

**Authority and reason.** [V] Decision #62 delegates ordinary byte acceptance and explicit predecessor
supersession. Complete Stage-4 lifecycle declarations exposed a real frozen-P key mismatch against the
already accepted `route-turn-authority.md:1254` triple UNIQUE and its lazy/FAILED-recovery child FKs.
Both native engines reproduced the mismatch. This restores the required interface, not a new design fork.
The control plane remains the sole authority for profile/base-image identity.

**Exact generation.** [V] Final complete packet
`docs/research/stage-03-profile-parent-key-literal-packet-20260910.md`, SHA
`6d04854a64d5b6ec86215fd593834a5b7ca58204e8de8e61b92760ce19f3161f` (1,468 LF / 78,033 bytes),
freezes 49 inputs and three existing-path postimages. The sole production change adds
`UNIQUE (sandbox_profile_id, sandbox_profile_digest, base_image_digest)` to the existing P owner,
whose hash changes from `b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a` to
`7c124cfabcc1ebc46dfb54e824cdb3f52115b4c42cd4efa0acacf89ea728293e`.
Canonical bytes/digests, columns/form, existing keys, guards and API remain unchanged. Tests replace
miniature parents with full frozen R/P/A, retain both P installers, and pin key/object/retention/reopen
evidence. A third full test postimage mechanically replaces stale removed API spellings with the current
API so the existing fresh-v12-schema-root gate can actually run; no compatibility alias is introduced.

**Review boundary.** [V] One high read-only `claude-opus-5` review examined preserved two-file input
`cb7aff75345ea41ae2dce66e39ba9a8cefc4d4d651d02127ae58fa2ee2cb6f2c`, session
`01369ec6-195f-4a55-b3b2-7e2537c1aa6e`, result `f6ec77c3-f704-4662-af35-dcfeec7be849`, returning
NOT PASS P0:0/P1:2/P2:4/P3:6. The twelve dispositions, additional mechanical test-consumer repair,
unavailable Write rejection and automatic auxiliary CLI usage are disclosed in
`stage-03-profile-parent-key-review-20260910.md` and its raw/transport/input siblings. Final repaired
bytes are locally verified, not externally re-reviewed PASS; no second review is requested.

**Required application and preservation.** [U] Apply both exact tests first, prove ten expected missing-key
failures with nine passing retained controls against actual old P, then apply the one-line source GREEN.
Close every packet gate before receipt/handoff and Stage-4 consumption. Historical artifacts are immutable:
only the old restore packet's P input is superseded; verify its other 27 pins and four A outputs unchanged.
The Stage-4 diagnostic's first stale pin moves from A to P_PROFILE; neither A drift nor other Stage-4
failures are fixed by that masking. Complete annex regeneration remains Stage 4. No package/tsconfig,
runtime path additions/deletions, second opener, partial publisher, migration, alias or fallback.
Stage-6 current-C/publication/selector and Stage-9 workflow prerequisites remain unchanged.

---

## 65. Close claim-purpose parents and Fleet transition/recovery authority in Stage 4 — ACCEPTED

**Authority.** `[V]` On 2026-09-11 Boss explicitly accepted Option A1–A4 in the latest complete
claim-purpose successor packet, including bounded Fleet transition authority, compute-loss retention
of the last durable checkpoint, typed capture recovery and complete transaction constraints. Boss
authorized recording this decision, complete literal source/test annex generation, its single Opus
review and implementation verification, continuing the original Stages 1–16 goal without routine
SHA confirmation or ordinary phase-transition stops. This is material selection, not implementation.

**Exact selected scope.** `[V]` The immutable selected packet is
`docs/research/stage-04-claim-purpose-parent-scope-successor-20260910.md`, SHA-256
`1461b209dec61d01f6b12751af86bf21f4b126db6c01f414d82b0cb0e6c30544` (581 LF / 46,996 bytes).
Its §§2–8 as locally corrected and §10 A1–A4 form one scope; §10 supersedes the initial reviewed
terminal alternatives. Preparation-time NOT ACCEPTED labels are now historical. The selected scope
extends #60's 25 relations to 32: 24 fresh-owned and eight existing structural owners. It adds no
production owner path, generic purpose parent, mutation selector, claim-link copy or seventh
data-changing schema-trigger path. Frozen R/P/A outputs remain unchanged.

**Reason and authority boundary.** `[V]` A complete common claim child does not authorize an arbitrary
mutation. Conversely a failed capture must not leave an unowned, permanently unrecoverable Workspace
operation. The platform control plane owns each exact Agent/Session/route graph and its retained
claim; sandbox files, caller ids, model output and process-death observations grant no authority.
The complete initial Fleet preparation and between-Admin intervals require explicitly accounted
transition ownership. These are physical dependencies of Stage 4, not permission to implement the
Stage-8/9 operational surfaces early.

**Six exact purpose parents and bounded timing supersession.** `[V]` Accept the packet's six
STRICT WITHOUT ROWID binding tables, exact ordered common header and specific secondary keys, in
the existing retirement/startup/workspace owners. Each binding has its sole Session/Admin PK and
four named local guards, no rowid/index/DEFAULT/target C. Parent birth sees M globally absent;
root birth sees one raw parent in the exact compatible topology and compares its literal purpose,
Session/snapshot/C/route/proofs. Claim-null roots exclude all six; claim-owned roots require the
correct one. Frozen ordinary five-object guards do not gain scans of these tables.

`[V]` Explicitly supersede #47's only-parent-to-M deferred rule for TWO additional mandatory edges:
capture/restore binding -> exact future W `(Session,operation_id,mutation_id)`, both initially
deferred. Preserve W -> M immediate and all ordinary/lazy/FAILED orders. Claim/common child commits
earlier; admission is PSE CAS -> binding -> M -> W -> CAPTURE candidate/allocator -> required rotate
refs -> COMMIT. All other claim bindings use PSE CAS -> binding -> M with committed secondary rows.
No root-first purpose attach, omitted W, late repair or second W may commit.

**A1 — bounded derived Fleet transition owner/blocker.** `[V]` Add the exact Fleet family in packet
§10 A1 to the closed ownership matrix. RESTORING/prepared and CAPTURING/current-DRAINING intervals
resolve the complete retained Fleet member/G/startup-or-retirement/common-child/RUNNING-claim graph,
with no Turn. Either the exact compatible RUNNING Admin owns DRAINING, or no mutation owns OPEN
and that graph is the blocker. The latter is not a generic unowned write window and excludes
ordinary/Turn admission, lazy/FAILED arms, stale execution and early claim release. Expired/stale
RUNNING claim evidence retains a blocker but grants no execution; existing claim recovery restores
the current executable owner. No third mutation takeover or waiting drain is added.

`[V]` RESTORE succeeds with exact SUCCEEDED W and INTENDED startup; STARTUP succeeds at HEALTHY.
Each clears its Admin owner into the exact blocker. Whole-batch activation is a separate current-
scope-authorized all-N transaction, no new mutation root: complete successful RESTORE/STARTUP
provenance and healthy members, scope first then canonical BINARY Session lock order, every pointer/
route/startup/batch/scope change or none. CAPTURE succeeds into the bounded CAPTURING interval before
fresh ROUTE_RETIRE. CLEANUP similarly retains its exact blocker until complete source restoration.
This expressly supersedes the prior sole-lazy-ownerless exception, not the isolation principles.

**A2 — honest compute-loss settlement.** `[V]` Add only the exact HOT/CAPTURING -> COLD loss edge
from packet §10 A2: complete attributed COMPUTE_LOST retirement, exact Session/route/C and terminal
cleanup accounting, unchanged durable Workspace/Transcript proof and committed cwd/env. It advances
no Workspace version and claims no durability for unpublished volatile changes. Use existing loss
evidence, not a new FAILED reason or reconciliation aggregate arm. Deliberate destruction still
follows the durability barrier; missing exact durable source proof leaves a blocker.

**A3 — typed capture reconciliation.** `[V]` Add `platform_workspace_capture_recoveries` in the
existing workspace owner with exactly packet §10 A3's ordered columns, STRICT WITHOUT ROWID UUIDv4
PK and global capture-operation UNIQUE. Immediate real-parent FKs, immutable creator/source/cause,
CLAIMED -> COMPLETED, exact source context, old-writer fence and current claim validation are
mandatory. It is not an Admin purpose arm, fresh lease or same-M takeover. Completion atomically
classifies the old M, terminalizes W, orphans the unpublished candidate, restores honest HOT or
the exact A2 COLD state, clears the old owner and seals the retained result. It grants no deletion,
publication or claim-release credit. Keep its physical schema/proofs in Stage 4 and authenticated
external reconciliation behavior in Stage 9; negative-only retry closure is not sufficient.

**A4 — complete terminal and fault closure.** `[V]` Per-Session drain/retire success is not whole-
scope completion. The exact scope controller separately proves every member terminal/pointer shape
before drain RETIRED and claim release. Initial Fleet intent, between-Admin intervals, every terminal
prefix, N-member activation/cleanup/drain, recovery races/resume and stale/restored ownership all
require complete real-parent dual-driver schedules. No committed partial prefix or hidden automatic
terminalizer is accepted. Six existing data-changing schema paths and eight structural owners stay.

**Review and execution boundary.** `[V]` The initial packet's sole Opus review returned REQUEST
CHANGES P0:4/P1:6/P2:6/P3:4; the twenty dispositions and input limitations remain in
`docs/reviews/internal-alpha/stage-04-claim-purpose-parent-scope-review-20260910.md`. This successor
was locally repaired after that review; it is not externally re-reviewed PASS. No scope rerun or
second-model vote is authorized. `[U]` Complete source AND test literal postimages, full terminal
SQL and the retained layout/manifest/B1/B2/B3/carrier gates remain to be generated and verified.
Freeze the whole annex, use its own single read-only high `claude-opus-5` review, repair ordinary
findings, then formal intended-reason RED before smallest fresh-only GREEN and all retained exits.
Decision #62 delegates routine byte acceptance, not those evidence gates. Update receipts/plans and
next handoff before each stage advance; never complete/replace the original goal at a stage boundary.

---

## 66. Encode Stage-4 terminal transaction closure in bounded commit-state keys — ACCEPTED

**Authority.** `[V]` On 2026-09-11 Boss replied "确认" to the recommendation to correct the
previously fixed related key/FK structures so SQLite rejects partial terminal transactions.
This accepts the bounded direction in `docs/research/stage-04-commit-boundary-material-gate-20260911.md`,
not a weakened guarantee, new authority owner, complete implementation, or an externally reviewed annex.
Decisions #62 and #65 remain accepted; no repeated routine SHA reply is needed.

**Reason.** `[V]` Two complete real-parent counterexamples on both SQLite drivers committed a
terminal RESTORE with its owner uncleared and a route-only Fleet activation. Four intended REDs
are frozen in `stage-04-two-commit-prefixes-drafting-red-20260911.json`. Identity-only foreign
keys cannot distinguish these states; rejecting each valid intermediate write would instead
prevent the accepted complete transaction. Voluntary rollback is not COMMIT enforcement.

**Bounded supersession.** `[V]` Permit only necessary commit-state columns/projections, exact
parent UNIQUE keys and initially deferred state-dependent FKs in the existing Stage-4 owners.
This expressly supersedes conflicting exact column/key/FK-count and no-generated-projection
restrictions for those proven affected owners, including the PSE local contract. Deterministic
row-local derived projections may encode a live/settled state but grant no new authority or
caller-selected privilege. Preserve logical identities, immutable attribution, source snapshots,
retention, and every unaffected parent constraint. Additional conflict domains must be inventoried
and covered by replacement/history tests, including null-key behavior and recursive triggers OFF.

**Complete scope before freeze.** `[V]` The correction must account for both directions of owner
clearing, all-member activation/cleanup/drain and capture-recovery completion together. Freeze the
exact legal transaction order and every partial-COMMIT test. A nullable conditional FK must not
provide a way to evade a required state; completed historical rows must not prevent later legal
work, GC or a new claim. A state projection is not a new semantic owner, a compatibility alias or
a generic deferred-check framework. No automatic terminalizer or seventh data-changing trigger
path, new table/owner/opener/provider, migration, fallback or Stage-8/9 behavior is authorized.
Frozen R/P/A predecessor outputs remain unchanged.

**Execution.** `[V]` Continue a fresh isolated successor while preserving the current 296-file
draft and its r2 archive. Generate the complete source/test annex, consume its still-unused single
read-only high claude-opus-5 review, resolve ordinary findings, then use the documented formal
RED/GREEN and remaining stage exits. No additional scope review or second-model vote is requested.
Use the original goal and update live plans/receipts/handoffs before advancing; ordinary technical
repairs do not require another Boss selection. `[U]` Exact physical bytes and complete matrix
verification remain drafting work, not implementation or Stage-4 completion credit.

**Ordinary drafting disposition — scope-recovery retention (2026-09-12).** `[R]` Complete real-parent
tests committed twelve missed refusals: rowid rewrite, NULL-outcome completion and recursive-OFF
replacement of historical recovery PK/rowid using a genuinely eligible later snapshot. The exact
evidence is `stage-04-scope-recovery-retention-intended-drafting-red-20260912.json` (12 failures,
20 passing controls). `[V]` Repair these within the already-owned initial-state, transition and
two action-specific CAS guards. Keep the exact one-table/eight-trigger order, all columns/keys/FKs
and the six data-changing paths; add no object, semantic owner or operational action. The initial
guard rejects every occupied PK/rowid/claim-expected-owner conflict before replacement; the transition
guard freezes rowid and uses NULL-safe state/outcome comparisons. Nonpositive private storage rowids
are rejected after allocation but before either existing claim CAS, preventing a retained placeholder
identity from blocking a later fresh implicit allocation. Logical recovery UUIDs and fresh positive
allocation remain unchanged. This is an in-scope retained-history correction, not a new Boss selection
or permission for migration/compatibility. `[U]` Complete-annex review, exact final postimages and
formal repository implementation gates remain required; targeted drafting GREEN is not Stage completion.

---

**Ordinary complete-annex review disposition — lifecycle closure (2026-09-14).** `[V]` The
single native `claude-opus-5` review of annex r1 completed with frozen pins unchanged and
REQUEST CHANGES P0:1/P1:2/P2:4/P3:8. Its result and explicit incomplete-read disclosure are
retained in `docs/reviews/internal-alpha/stage-04-complete-annex-review-result-20260914.json`.
Local repairs are not externally re-reviewed PASS. `[R]` r1 contains the complete archived
literal bodies but not the complete accepted lifecycle predicates; passing declaration,
inventory and aggregate tests did not establish that missing authority.

`[R]` Reject the review's recommendation to silently reduce the six selected DML paths to
five. Decision #60 explicitly selects the reconciliation aggregate's exact displaced-Admin
terminal CAS; #65 preserves all six, and #66 forbids an additional automatic terminalizer
or seventh path. This does not withdraw the existing sealed-aggregate path. Retain its
exact eight ledger guards and repair the missing four; occupied aggregate/ref conflicts
belong in their existing birth guards, not two extra differently named ledger guards.
This is an interpretation of the explicitly preserved scope, not a new authority owner.

`[V]` Both drivers reproduced six unauthorized HOT-to-COLD/WARM/CAPTURING commits in
`stage-04-lifecycle-transition-behavioral-red-20260914.json`; both already rejected the
prepared-route discard control. The ordinary correction adds the missing ACTIVE-route
reverse commit key using the existing PSE current-route parent and constrains capture
entry and the already closed lifecycle edge set. Exact purpose-specific authority and
legal-history controls remain required; a label-only edge guard is not full closure.

`[R]` The generic draft Admin birth check required its deadline to equal its own statement
clock plus 60 seconds. Recovery R is born in an earlier statement and M must copy R's
deadline exactly, so correct recovery-first admission could fail when the millisecond
changed. Typed lazy/FAILED recovery M instead copies its exact RUNNING R verifier and
deadline, which must still be unexpired and at most database-now plus 60 seconds. R birth
owns initial deadline derivation. Ordinary Admin/Turn birth retains its original exact
statement-clock deadline. No caller clock, arbitrary deadline, lease revival, or new
ownership protocol is selected. The reproduced drafting failure is in
`stage-04-lazy-seal-positive-drafting-20260914-r1.json`.

`[U]` Complete lifecycle birth/state/lease/terminal/reverse closure, all review dispositions,
final manifest/config regeneration, final annex identities, formal repository RED/GREEN,
receipt and next handoff remain required. These ordinary repairs grant no Stage-8/9
operational behavior and do not complete Stage 4.

## 67. Add dedicated Session-local lifecycle and recovery physical parents — ACCEPTED

**Authority.** `[V]` On 2026-09-15 Boss explicitly accepted adding dedicated Session
lifecycle and recovery parent tables, preserving complete functionality, isolating Fleet
authority and not pulling Stage-8/9 behavior forward, while continuing the original goal.
This closes the new-table scope gate raised after the sole expiry-scope Opus review.
It is scope authority, not a claim that final literal bytes or all tests already exist.

**Reason.** `[R]` The current retirement graph requires a Fleet drain, ordinary HIBERNATE
cannot allocate its capture candidate, and ordinary RESTORE/ROUTE_REPLACE has no compatible
Workspace restore parent. Adding a purpose label or W pointer cannot supply retirement,
startup, ownership between steps or crash recovery. Both native drivers also commit a
forged EXPIRED proof attributed to a historical ROUTE_RETIRE Admin; those independent
counterexamples and all seventeen scope-review dispositions remain preserved in
`research/stage-04-expiry-and-ordinary-local-audit-20260915.md` and
`reviews/internal-alpha/stage-04-expiry-scope-20260915-disposition.md`.

**Selected boundary.** `[V]` Add dedicated retained Session-local retirement/startup and
their recovery relations in the existing Stage-4 retirement/startup/workspace schema
owners. Ordinary HIBERNATE, RESTORE, ROUTE_REPLACE and ROUTE_RETIRE retain real durability,
restore and exact-route semantics. They do not impersonate Fleet claims, lazy Turn children
or FAILED recovery. Do not reduce ordinary RESTORE to a metadata-only operation or relax
whole-Fleet completion in order to admit premature member reuse. Existing Fleet ownership
and its exact typed child graph remain unchanged.

**Scope supersession.** `[V]` The preceding no-new-table constraint is superseded only for
these dedicated Session-local operation/recovery parents and the necessary exact typed
links in existing owners. The complete design must freeze ordered columns, BINARY identity,
source/C/route/Workspace/context attribution, parent-first timing, closed success/failure
states, current A/database-clock lease and fenced recovery, immutable history/conflict
domains, and both directions of every terminal COMMIT. Do not create a generic purpose
mega-row, mutable authority fallback, extra opener, production provider or partial publisher.
No automatic terminalizer or seventh data-changing schema trigger is authorized.

**Expiry correction.** `[V]` Continue the recommended named WORKSPACE_EXPIRE ordinary
arm, explicit authority-owned Workspace-use retention and atomic proof/PSE/candidate/M
settlement together with the new Session-local physical cut. Record exact retention events
and all snapshot/clock rules before literal freeze. Do not derive authority from PSE's
general update time, an old publisher, a caller timestamp or merely an EXPIRED label.
Historical proof/candidate identity remains retained without permanently pinning old
candidates to READY or old Sessions to EXPIRED. Honest RESTORING-to-EXPIRED failure returns
retain their prior proof and remain legal under their exact recovery owner.

**Execution and unchanged gates.** `[V]` Use a fresh isolated successor; preserve r2 and
its complete annex. The 2026-09-15 scope review is terminal and must not be repeated or
given a second-model vote. Complete ordinary dispositions and exact design generation in
this accepted scope, then freeze complete source AND test postimages and satisfy their
applicable single-model literal review, intended-reason RED, smallest fresh-only GREEN,
targeted/negative/dual-driver/adjacent/aggregate/typecheck/diff/manifest gates. Repaired bytes
are not externally re-reviewed PASS. #62 delegates routine SHA acceptance. Stage-8/9
dispatchers, external capture/restore/GC and lifecycle behavior remain later work. Actual
Stage-4 closure still requires its exact receipt, updated live plans and Stage-5 handoff;
continue the same Stages 1–16 goal without ordinary stage stops.

`[U]` Exact new relation inventory, literal bytes and executable closure are current work,
not completed credit. The material authority above does not waive any core principle or
authorize a genuinely different future mechanism without disclosure.

---

## 68. Accept a prospective Stage5 D0 replacement while retaining historical evidence loss — ACCEPTED

**Authority.** `[V]` On 2026-09-17 (Asia/Shanghai), Boss explicitly accepted the
new D0 replacement's forwarding/import corrections and old-path replacement
duty, retained the historical loss, and directed continued preparation of the
complete Stage5 plan. The exact final r2 is
`research/stage-05-d0-replacement-topology-packet-20260916-r2.md`, SHA-256
`3575ff5ede03c5e271c90acc1a6fab5f94ea05f7878b514565ff164e773a3a10`
(511 LF / 41881 bytes). The exact user event and artifact identities are in
`research/stage-05-d0-replacement-acceptance-receipt-20260917.md`.

**Why.** `[R]` The accepted historical D0 packet/receipt/review are absent, and
bounded local/remote recovery found no originals. A stale excluded draft or a
plan summary cannot recreate them. The new packet openly records its stale-draft
derivation, re-establishes a prospective topology from surviving accepted inputs,
and enumerates the actual parent-text exceptions. This is a new authority event,
not a historical receipt repair or proof of semantic equivalence with lost text.

**Selected boundary.** `[V]` Accept r2 RD01–RD12/DR01–DR12 and §§3.2/6.1/8.1
as one material tuple. Configured owns the actual classifier-role mint and sole
durable class frame; its genuine zero-argument mint receives no raw, statement,
route or session-construction capability. R owns fixed statement preparation,
decoding and private exact-role/route/invocation/F04 association. Joint provider
owns the one native read transaction, shared invalidation and terminal cleanup.
R performs all provable raw/construction and provenance checks before atomic
binding, which precedes preparation/mint. Configured methods validate their own
receiver then directly call method-specific R-owned static dispatch; R validates
its associated genuine ACTIVE records before work. No generic dispatcher,
callback/registrar, second raw path or reverse import, including type-only.

**Narrow supersession.** `[V]` r2 §8.1 supersedes only the conflicting frame
`948e...` §§7–10 forwarding/import statements: the existing pair→target-acceptor
and four writer→target cuts gain the exact configured-method→R-dispatch family.
A0/B0 §6 configured→R seam lists gain the same family. B0's captured configured
opener call is a runtime object call, never a reverse module dependency. Preserve
all non-conflicting F04/F11/F12 stages, target/class/retirement/error rules, A0
binding, B01–B09 including acquisition index 1, and full atomic F18.

`[V]` For FUTURE Stage5 work, replace #57/SO02/SO05 and live-plan dependence on
the unavailable original S01–S12/D0 §8 with this accepted RD01–RD12/DR01–DR12.
Every new DR category requires both AST/source and executed runtime evidence;
source-only exclusions get executed mutants/production traces, not fictitious
runtime caller-stack or first-origin comparison. Preserve #57's dependency order
and three complete R generations, #58's single goal and #62's routine SHA/single
review process. The historical text and identities remain, subject to this later
accepted prospective exception; no old record is rewritten as recovered.

**Legacy source duty.** `[V]` r2 §6.1 commits Stage5 to a complete retain/change/
delete and consumer/import ledger for the empty classifier contract, R-module
configured mint/maps, private purpose classifier open/BEGIN paths and incompatible
runtime wiring. Replace incompatible reachable paths in the selected generation;
never preserve two authorities, an adapter or a second opener. Distinguish retained
legacy files from actually implemented Stage1/2/4 outputs. Any changed frozen
contract/file needs exact supersession and all affected predecessor gates rerun
before descendant credit. Production filesystem wiring/publisher remains Stage6.

**Historical risk retained.** `[U]` The old D0 originals, assembled Stage0
receipt and locally absent cited step-7 Gate-2 receipt are not recovered. Historical
Stage0 COMPLETE and its Stage1 prerequisite are recorded assertions, not a currently
verified aggregate exit conjunction. Surviving individual decision evidence is
not erased. Stages1–4 current bytes/tests cannot prove equivalence with the lost
design. Acceptance permits prospective preparation with this uncertainty, not
a blanket security waiver; any required later security claim must have fresh
checkable evidence at its owning gate or remain unverified.

**Review and continuation.** `[V]` One `claude-opus-5` high review of r1 returned
REQUEST CHANGES P0:0/P1:3/P2:5/P3:6; r2 has fourteen local dispositions, NOT
external re-review PASS. Preserve the partial independent coverage in
`reviews/internal-alpha/stage-05-d0-replacement-disposition-20260916.md`; do not
rerun this D0 review. This accepts the topology/replacement duty and authorizes
complete Stage5 preparation only. Remaining F01–F18/C3 declarations, exact full
source/test postimages and their applicable review/RED/GREEN/gates still precede
implementation. No F18 coordinate, slot, raw API signature or later Stage behavior
is selected merely by this decision. No compatibility, alias, migration, fallback,
fixture parent, predecessor digest, second opener or partial publisher.

---

## 69. Restrict Stage5 evidence consumption to authenticated PSE/R recipients — ACCEPTED

**Authority.** `[V]` On 2026-09-17 Boss accepted fixed authenticated interfaces
through which only PSE/R read their necessary minimum evidence, required
provider/root to remain unable to read it, and directed inclusion in the complete
Stage5 packet review under the original goal. The exact user event and prior
scope SHA are preserved in
`research/stage-05-evidence-consumer-acceptance-receipt-20260917.md`.

**Why.** `[V]` The bounded source audit
`research/stage-05-evidence-consumption-audit-20260917.json`
(`75777dddedf8cb30e0d0fbe4d6ce1cf6cb389f1b5012ece70e3fe309f032c9ca`)
shows that current B1/B2/B3 temporal contribution maps register/check identity
but do not expose their stored semantic observations to PSE/R. Transport tests
do not establish the final classifier. Merely renaming nominal types or adding
an unguarded map reader cannot close that authority boundary.

**Selected narrow exception.** `[V]` Accept recipient-specific typed evidence
consumption: PSE may authenticate and read only the B1/B2/B3 correlations needed
by its own accepted predicate; the same-session R join may authenticate and read
only the owner-local facts needed by its accepted truth table. Supersede the
accepted carrier/order packet §7 blanket decoded-information crossing ban only
at these fixed authenticated recipient cuts. Provider/root, configured and
temporal orchestration, and product callers gain no reader or decoded result.
The rejected strict opaque command/target alternative is not implemented in
parallel or retained as fallback.

**Unchanged authority.** `[V]` Issuing owners keep their private provenance maps,
fixed SQL/statements/decoders and full validation/foreign-graph duties. No raw,
whole-row reader, generic resolver, callback dispatcher or cross-owner rescan is
introduced. R remains the final semantic join owner; configured remains the sole
durable class-frame owner under #68. F04 shared invalidation, F11/F12/A0/B0
provenance, all ten contributions/all eleven routes, structural-before-semantic
order, B1/B2/B3-before-PSE, R-last, and primary/cleanup rules remain. Agent/Session
isolation and interaction-application access authority do not change; no core
principle revision is required.

**Required exact closure.** `[V]` The full Stage5 packet must enumerate every
minimum field and permitted recipient; authenticate actual issuer/factory/
evidence/recipient/operation/F04 relations; separate PSE and R uses without
consuming away later proof; close stale/wrong-recipient/session/forgery and
non-escape negatives; and print the complete source/import vector. F16 semantic
operations need explicit slot/annex disposition, not automatic NO_SLOT credit.
This scope does not choose method names, projection bytes, arity, read lifetime
or the atomic F18 vector by implication. Source-only first-origin guarantees
remain source proofs, never invented runtime caller-stack checks.

**Execution boundary.** `[V]` The scope gate is closed and ordinary preparation
continues without another scope question or routine SHA request. Include this
boundary in the COMPLETE Stage5 literal packet's applicable single Claude
review; do not restart D0 or add a second-model vote. Complete reviewed source/
test postimages and delegated exact selection still precede intended RED,
smallest fresh-only GREEN and implementation. This decision is neither a review
PASS nor Stage5 completion. Fleet/domain and Stage8/12 protocol scope choices
are not implicitly accepted; no Stage8/9 behavior is advanced. Preserve all
historical loss disclosures and the full original Stage1–16 goal.

---

## 70. Permit CFG-only authenticated minimum AST reference summaries — ACCEPTED

**Authority.** `[V]` On 2026-09-18 Boss accepted the CFG minimum-summary scheme
while expressly retaining provider/root non-disclosure. Exact user wording and
the preceding scope packet hash are recorded in
`research/stage-05-cfg-reference-scope-acceptance-receipt-20260918.md`.

**Why.** `[V]` Existing configuration resolution requires asset digest, size,
name, file/directory count and allowed-Tool facts. The retained missing-allowed-
Tool negative passed 1/1, but its old production resolver opens separate
snapshots. Keeping that path violates the joint-snapshot requirement; keeping
only hashes or supporting only zero-reference configurations loses accepted
semantics. Moving resolution to R or copying AST SQL into CFG changes ownership.

**Selected narrow adjustment.** `[V]` Supplement #69 only with CFG as the
authenticated semantic recipient of necessary AST-owned reference summaries
in the same joint completed/ACTIVE snapshot. Preserve AST content validation,
SQL, decoders and private provenance; CFG owns configuration resolution, limits
and policy. The accepted proposal places intrinsic per-Skill root-plus-distinct-
parent directory counting with AST so file paths need not cross; CFG retains
the aggregate and limit. This is not a general CFG reader or permission to
disclose canonical assets, bodies, content, run definitions, rows or raw SQL.

**Unchanged isolation and required proof.** `[V]` Provider/root/configured/
temporal/product remain unable to read. PSE/R retain only #69's own cuts.
Recipient/factory/evidence/reference/operation/F04 and phase binding, exact
selection totality, immutable ownership, non-escape and independent later R use
must be literalized and tested. Preserve AST-before-CFG, reference-before-policy
error precedence, R-last, one snapshot and cleanup rules; remove old separately
opening calls from joint paths without erasing legitimate standalone workflows.
No backward-compatible adapter, generic resolver or cross-owner rescan is added.
No core principle changes are required.

**Execution boundary.** `[V]` The CFG scope question is CLOSED. Continue the
complete Stage5 package under the original goal without routine SHA requests or
repeating D0 review. Exact minimum fields/signatures, F16 semantic accounting,
atomic F18 source vector and full source/test postimages remain mandatory; the
single applicable Claude review and delegated literal selection precede intended
RED, smallest fresh-only GREEN and implementation. This acceptance is not a
review PASS, production gate, or Stage5 completion. Other explicit material
gates and missing historical evidence remain unchanged; no later-stage behavior
is pulled forward.

---

## 71. Add fixed owner-local dependency discovery with minimum AST/CFG locator access — ACCEPTED

**Authority.** `[V]` On 2026-09-18 Boss accepted the fixed dependency-discovery
phase and AST/CFG minimum locator access for the complete Stage5 package,
expressly preserving semantic order and provider/root opacity and directing
continuation of the original goal. Exact wording and accepted scope hash:
`research/stage-05-dependency-discovery-acceptance-receipt-20260918.md`.

**Why.** `[V]` The complete-parent two-driver B2-only trace diagnostic selects
two C relations that R/C direct seed queries do not find. Exact restored schema,
empty foreign-key check and quick_check `ok` do not establish canonical C JSON.
Known-row locators require discovery; late B results cannot silently be used by
earlier AST/CFG, and copying all peer semantics would change ownership.

**Selected narrow adjustment.** `[V]` Add explicit fixed operation-scoped
owner-local dependency discovery in the SAME admitted read snapshot, after the
global structural role and before the unchanged ACTIVE semantic sequence.
Permit only authenticated minimum AST/CFG locator reads from fixed named
discovery issuers. Source owners retain locator SQL, raw observations and private
provenance; discovery produces no current/foreign/corrupt/durable verdict.
Supersede the earlier blanket recipient restriction only at this additional
locator cut. Preserve #69's PSE/R and #70's CFG summary rights independently.

**Unchanged boundaries.** `[V]` PS → PP → A → AST → CFG → B1 → B2 → B3 → PSE →
R-local/final join remains the semantic sequence. Provider/root/configured/
temporal/product remain unreadable. Retain recipient/factory/operation/phase/
F04 binding, one shared invalidation and independent later evidence use. No
raw/SQL/whole-row/content disclosure, generic resolver or fixed-point scanner,
second opener, unrestricted peer rescan, all-store ACTIVE success cache,
duplicate full semantic pass, compatibility route or later-stage behavior.
Do not infer a completed-phase reorder or move business predicates into the
structural role/construction. No core principle change is required.

**Required exact closure.** `[V]` The full packet must print the finite fixed
route discovery sequence and prove totality, including serialized A references,
minimum locator fields, malformed/missing dependencies, new early read-failure
ordering and every exact affected-clause/source/import disposition. F15/F16/F18,
full literal source/test review and all implementation gates remain mandatory.
The single applicable Claude review and delegated byte selection precede formal
RED/GREEN/runtime implementation. This scope acceptance is neither source
approval, review PASS nor Stage5 completion; other material gates remain held.

**Continuation.** `[V]` The discovery scope question is CLOSED. Continue the
same complete Stage1–16 goal without routine SHA or repeat scope questions.
Keep prior blocked records and missing historical evidence as history. Product
goal status still returned BLOCKED at acceptance; do not equate user authority
with an unobserved product-state transition or create a replacement goal.

---

## Open

`[V]` Subsequent 2026-09-18 continuation observed the same original goal ACTIVE.
Decision #71 remains accepted; no further resume or discovery scope input is
needed. Nonzero binding dependency evidence and its exact limitations are in
`research/stage-05-nonzero-binding-dependency-disposition-20260918.md`.
This does not select another mechanism or mark Stage5 complete.

`[V]` Decision #71 closes the dependency-discovery scope gate on 2026-09-18.
Earlier unanswered/blocked observations below are historical. Continue the full
Stage5 packet with unchanged semantic order and provider/root opacity; product
goal returned BLOCKED at acceptance, distinct from the closed authority gate.

[V] Third consecutive unanswered dependency-discovery gate observation:
original goal `01a062c5-41af-7450-9d72-399d28075ad8` is now BLOCKED, confirmed
by the goal tool. #70 remains accepted; the new phase/AST/CFG locator scope is
not authorized and no #71 is recorded. Stage5 is incomplete. No checker or
external review is running; earlier ACTIVE notes are capture-time history.

`[V]` Second consecutive dependency-discovery gate observation on 2026-09-18:
no new Boss selection; #70 remains accepted and no #71 is recorded. Original
goal remains ACTIVE, runtime/index pins unchanged. Await the requested material
scope direction, not a routine SHA or repeated CFG-summary acceptance.

`[U]` 2026-09-18: new Stage5 dependency-discovery phase/recipient scope, distinct
from accepted #70, requires Boss direction. See
`research/stage-05-dependency-discovery-material-gate-20260918.md`. The real-parent
two-driver diagnostic demonstrates B2-only C dependencies missed by R/C direct
seed locators and canonical corruption not caught by the measured physical
checks. Recommend fixed owner-local discovery/minimum AST/CFG locator access,
preserving semantic order and provider/root opacity. No Decision #71 or new
reader is accepted. First observation; original goal remains ACTIVE.

`[V]` Subsequent 2026-09-18 goal continuation returned ACTIVE for the same
original goal. Decision #70 remains accepted; its scope is not awaiting input.
Current reference-selection preparation is not a new material decision or a
production gate. Prior product BLOCKED observations below are historical.

`[V]` Decision #70 closes the CFG-recipient authority gate on 2026-09-18. Earlier
unanswered/blocked records below are historical. Product goal still returned
BLOCKED at acceptance, distinct from the now-closed substantive scope question;
repository package preparation continues without inventing a resume action.

`[V]` Third consecutive unanswered CFG-recipient scope observation: original
goal `01a062c5-41af-7450-9d72-399d28075ad8` was marked BLOCKED by the product
goal tool. #69 remains accepted and unchanged; no Decision #70 or CFG reader
is authorized. See the current Stage5 handoff for the material-gate packet.
Earlier ACTIVE notes below are capture-time history.

`[U]` 2026-09-17: a new CFG reference-recipient scope requires Boss authority;
see `research/stage-05-configuration-reference-recipient-material-gate-20260917.md`.
Existing configuration resolution consumes AST canonical facts through separately
opening resolvers. #69 authorizes only PSE/R evidence recipients and does not
implicitly authorize a same-snapshot CFG reader. Recommend the narrowly scoped
AST-to-CFG minimum summaries, preserving purpose ownership and provider/root
non-disclosure. No new decision or runtime implementation is selected. First
gate observation; original goal ACTIVE. Earlier no-input-needed notes predate
this finding; #69 itself remains accepted and closed.

`[V]` Subsequent 2026-09-17 continuation: `get_goal` reports ACTIVE for the same
original goal. #69 remains the latest accepted decision. Its exact source/
projection closure continues; the 37/37 isolated recipient-auth hypothesis is
research evidence only, not a new selection or production gate. Prior product
BLOCKED observations below are capture-time history.

`[V]` Decision #69 closes the F15 recipient-authority scope gate below. Boss
directed continuation of the original goal. Product goal status was last
observed BLOCKED and has no agent resume operation; repository work continues
without misreporting ACTIVE or creating a replacement goal. Earlier unanswered
scope and three-turn blocker notes below are capture-time history.

`[V]` 2026-09-17: the original goal is now BLOCKED following three consecutive
unanswered F15 material-gate observations. See the current
`handoffs/stage-05-r-replacement-c3-checkpoint-20260917.md`. This status change
accepts no mechanism and does not alter Decision #68 or the Stage1–16 objective.

`[U]` 2026-09-17 Stage5 F15 consumer-authority choice is now explicit in
`research/stage-05-evidence-consumer-material-gate-20260917.md`. Exact current
B1/B2/B3 contribution maps validate identity but expose no semantic observation
consumer. A recipient-only typed projection exception is recommended; a strict
opaque command/target protocol is the alternative. Neither is accepted. #68
remains unchanged; do not infer a broader decoder/import exception from it.

`[V]` 2026-09-17 resumed continuation: the original goal reports ACTIVE again.
Decision #68 is unchanged and accepted. Current domain/PSE preparation is in
`research/stage-05-domain-and-pse-coverage-preparation-20260917.md`; prior BLOCKED
observations below are historical. No new F15/F18 material choice is selected.

`[V]` Decision #68 closes the new D0 material-choice gate on 2026-09-17. Current
work is the complete Stage5 preparation, not recovery/re-review of that packet.
Earlier scope/ACTIVE/BLOCKED statements below are capture-time history. The
original product goal was last observed BLOCKED; no agent resume API exists.

`[V]` Decision #67 closes the 2026-09-15 dedicated Session-local parent scope gate below.
Its prior unselected notes are historical evidence. Exact design/annex/implementation work
continues; no new routine SHA or repeated scope review is required.

`[V]` 2026-09-15 continuation: Boss authorized expiry-correction preparation; the same
goal now reports ACTIVE. One native Opus scope review is complete with unchanged input
pins, REQUEST CHANGES P0:3/P1:5/P2:5/P3:4 and partial reading. Its seventeen dispositions
are in `reviews/internal-alpha/stage-04-expiry-scope-20260915-disposition.md`.
`[U]` The complete Session-local ordinary lifecycle/recovery physical cut remains a
genuine material choice beyond the initial expiry proposal's no-new-table scope. Do not
select it from review advice, remove ordinary restore behavior, weaken whole-drain checks
or alias Session operations to Fleet. No Decision #67 is accepted. Current handoff:
`handoffs/stage-04-expiry-scope-review-20260915.md`; routine SHA acceptance stays delegated.

`[U]` New Stage-4 Workspace-expiry material gate (2026-09-14): both real native drivers
commit unowned COLD-to-EXPIRED without an EXPIRED proof, as reproduced in
`docs/research/stage-04-ordinary-expiry-scope-probe-20260914-r2.json`. The required fenced
Admin expiry at `specs/durable-store.md:231` has no explicitly selected discriminator in
#47/#48's closed seven-member ordinary package. The historical WORKSPACE_EXPIRE spelling
is not permission to add it to fresh v12 or overload another purpose. Recommendation and
bounded obligations are in `research/stage-04-workspace-expiry-material-gap-20260914.md`.
No Decision #67 or expiry postimage is accepted here. This material gate supersedes earlier
no-input statements; routine whole-SHA acceptance remains delegated under #62.

`[V]` The Stage-4 commit-state physical-key correction raised on 2026-09-11 is authorized by
Decision #66 above; its earlier unselected gate note remains immutable historical evidence.

| # | Decision | Blocks |
|---|---|---|
| ~~O1~~ | ~~sandbox engine~~ | **closed by #15** |
| ~~O2~~ | ~~runtime per-session taint state~~ | **closed by #14** |
| ~~O3~~ | ~~base image / config drift on resume~~ | **closed by #13** |
| O4 | Expiry UX: warning, pinning | product |
| O5 | Session creation/resume/hibernate rates plus Workspace file-count, byte, dedup, retention-age, and capture-frequency distributions | lifecycle throughput, CAS/GC and storage sizing — counts are fixed by #28; rates and distributions remain open |
| **O7** | **May one host DAX/virtio-pmem-map a shared dependency backing file into all co-resident active microVMs, at a fleet peak of 5,000?** `[V]` Firecracker's own docs discourage sharing a pmem backing file across VMs as *"a side channel by an attacker inside the microVM"* — under exactly our threat model. But DAX is **the only escape from duplicated guest page cache**, which [specs/sandbox-engine.md](specs/sandbox-engine.md) §4.4 identifies as the dominant memory cost. Acceptable **if and only if** the layer is genuinely public content (public npm/PyPI). Must be an explicit written decision, and it breaks Tier-3 dev parity (no macOS equivalent). | the memory budget |
| ~~O9~~ | ~~Should the RPC path deny pseudo-filesystems (`/proc`, `/sys`) now that the root is `/`?~~ | **closed by #23** — accepted (option a), but with the stated reasoning **corrected**: a tool-layer path policy cannot police `/proc`, because `bash` reaches it too. The controls that do the work are one-VM-per-session and the new rule that the guest holds nothing worth reading. |
| **O10** | **Production AF_VSOCK topology may expose the daemon's root RPC endpoint to tenant code.** Historical `[V]`: the old TCP rig listener and a guest-local `AF_VSOCK` `VMADDR_CID_ANY` listener were both reachable as uid 65534. #29 now structurally blocks tenant-created **IP** connections in the rig with a fresh network namespace, while #24's per-Session token still gates every method. Neither result closes AF_VSOCK: authentication is depth, and an IP namespace does not establish vsock isolation. Decide between no in-guest listener (daemon dial-out over one inherited/boot connection) and a proved tenant seccomp denial of `AF_VSOCK`, then validate it through the real Firecracker `vsock://` transport. | the `vsock://` transport |
| **O12** | **Production route authority and full-turn generation fencing.** #30 proves a historical local SQLite route/Turn slice and Stage 03 proves generation-owned local Workspace/Docker schedules. #36–#37 accept the durable-startup and fresh publisher targets; #45–#54 close service attribution, assertion consumption, event identity, configuration/route totality, FAILED-recovery ordering, the mutation-root semantic package, five required physical directions, the exact markerless ordinary-purpose table/local-object slice, the exact markerless four-object service-namespace carrier, the initializer-owned local seed codec/read/write seam, the implemented exact local ten-object configuration-C replacement slice, the final Web identity/policy plus configuration-v2 semantic contract, the exact Agent-asset schema/pure-codec contract, and the exact local identity-ingress schema/pure-crypto contract. None is final integrated implementation evidence: pre-#45 Registry-v7 bytes/tests, binding v3, and the mutation-link slice are historical; Decision #48 is not yet an integrated writer/reopen or root-XOR proof; Decision #49 proves neither an exact-one seed nor Registry consumers/marker/reopen; Decision #50 owns neither the initializer transaction nor COMPLETE/unknown-COMMIT/global-publication classification; Decision #51's local DDL gate neither computes the v2 resolved digest nor proves current pointer/audit, remaining Registry consumers, global manifest, marker, initializer, or reopen. Decision #52 proves only Choice A's local capability slice (26/26) plus Choice D's pure codec and exact-consumer gate (19/19) with current-byte Opus/Fable P0/P1/P2-zero PASS; it does not prove Choices B/C identity-policy/OIDC schema/writers/UI/routes, installation-aware payload, global manifest, marker, initializer, completed control-plane reopen, or product composition. Decision #53's original bounded credit remains its local fourteen-object schema gate (294/294) and pure Tool/Skill codec gate (73/73), with exact independent verdicts `SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and `SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. All nineteen selected #39/#40/#49/#50/#51/#53 current paths now have an exact mandatory Fable bundle binding with P0/P1/P2 zero. Subsequent markerless Registry-local mainline evidence now includes Tool/Skill and configuration writers plus existing-only local reopen, exercised by the non-product Web harness; the final actor-audit/publication graph, global manifest, marker, initializer, product API/UI, and Runtime surfaces remain `[U]`, so they provide no O12 credit. Decision #54 proves only its local four-table/eighteen-object schema gate (32/32) and pure-crypto gate (27/27); the new independent S0-07 reachability/audited-preview controls are green, and ordered step 7 closes the former `auditAllBareSpecifierResolution` package-root failure; the current owner/replacement gate and publication foundation pass 25/25 and 205/205, while the earlier exact integrated verdict `SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0` is snapshot evidence; it proves no SQL reader/writer, minting transaction, OIDC/provider/login/callback/route/cookie, secret adapter, initializer/reopen/global manifest, policy/grant/allowlist graph, Admin UI, CLI/Connections/tokens, or Runtime path. The step-7 current-byte Opus/Fable review returns P0/P1/P2/P3-zero PASS. M2 remains zero-DML until an effect parent exists, and the final publisher, binding v4, remaining mutation/typed-purpose/seal DDL and cross-topology guards, operational APIs/openers, global manifest, crash/race gates, and Fable review remain open. The 60/15-second pair is only an Internal Alpha policy; production timing and scale remain `[U]`. This is not Postgres, cross-host recovery, Firecracker route allocation, production object storage/CAS, an effect broker, or scale evidence. Complete the remaining exact-race, abort/idempotency, durable-startup, controller crash/ABA, distributed Workspace, and scale gates in `specs/route-turn-authority.md`; an already-running stale Turn must never publish current state. | control plane, Runtime routing, resume/migration |
| ~~O13~~ | ~~Durable tree-navigation request/result carrier.~~ | **closed by #42 and #45 — Option A, random trusted-adapter Request id, and same-origin-actor retry selected; physical source graph and implementation remain `[U]`** |
| ~~O11~~ | ~~Reopen `hidepid=2` on its own~~ | **closed by #24** — adopted. Measured: `/proc/1/environ` becomes ENOENT for the tenant instead of EACCES, the tenant keeps its own process, and `/proc/{cpuinfo,meminfo,stat}` stay readable. The cost recorded when it was rejected belonged to `subset=pid`, which stays rejected on its own reason. |
| ~~O8~~ | ~~The escalation path if "no virtio-fs, ever" (#17) breaks under product pressure for host-directory sharing.~~ | **closed by #56** — never auto-enable virtio-fs or a host-side guest-path resolver; any weakening must explicitly supersede #17 with a new threat model and executable adversarial evidence. |
| ~~O6~~ | ~~skills single-file or multi-file~~ | **closed: multi-file with executable scripts — see the 5.4 revision** |

---

## 72. Authenticate F04 through R and retain final write errors in configured — ACCEPTED

**Authority.** `[V]` On 2026-09-21 Boss accepted the R-owned read-only lifetime
authenticator and assigned final write-operation error retention to configured,
with temporal managing only the inner classifier invocation. Boss directed
continuation of the same goal. Exact event, proposal hashes and preservation:
`research/stage-05-decision-72-acceptance-receipt-20260921.md`.

**Why: genuine lifetime admission.** `[R]` Calling supplied lifetime/acceptor
methods does not authenticate their R origin: forged implementations can return
normally for forged or invalidated inputs. Frozen shape and a consumer map
populated from those same inputs do not fix first admission. The seven-case
F04 consumer-auth diagnostic demonstrates this in a simulated continuation,
not a production exploit. R already owns the necessary private provenance and
single ACTIVE/INVALIDATED state; another mint or injected verifier is unnecessary.

**Selected F04 extension.** `[V]` Add the fixed sole-R-API function
`assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime, acceptor): void`
with the existing exact lifetime and acceptor interface parameter types. It
checks both exact identities in R's existing private maps, requires the same
record and ACTIVE, and returns no value. It invokes no supplied method/getter,
does not mutate/mint/retain authority, and reads no raw or business data.
Preserve all four interfaces, instance methods, pair creator, provider-only
creator imports, one pair per owned native session and private invalidation.

`[V]` Supplement frame packet §3's closed declaration block and §8's import
vector only for this read-only proof entry. Fixed ordinary owner constructors,
assertions and uses may directly import it from R; enumerate actual consumers
and import order in atomic F18. Retain exact factory, role, phase, expected pair
and operation checks. Authenticating a supplied genuine ACTIVE pair does not
authenticate an undisclosed expected operation or its first foreign source.
No blanket reader right or new construction position is granted. Prove the
F16 declaration disposition; void alone is not NO_SLOT evidence.

**Why: inner versus final error.** `[V]` The retained temporal §5 state machine
freezes the classifier's error or USED state before configured selects its
original UNKNOWN or observes a later post-RETIRED failure. The five-case exact-
source diagnostic demonstrates differing outward and temporal errors with
three agreeing controls. Temporal's current API receives neither the retained
UNKNOWN nor the later retirement failure. Hidden feedback or code parsing would
change the frozen authority surface without solving ownership explicitly.

**Selected terminal ownership correction.** `[V]` Supersede carrier/order §9
ledger item 2's broad assignment of final ordinary write primary to temporal.
Configured's outer writer owns its final terminal outcome/error retention and
later observation after complete cleanup/retirement/target terminalization.
Temporal retains its exact six interfaces and §5 state machine for the INNER
classifier invocation only. Keep T0's exact final-error replay, stable closed
success without replaying success, R0 zero-work reentry and H0 drain-before-close.
No feedback/finalization method, callback, class reader or second authority for
the same operation is added. Fresh source must distinguish the two operation
scopes; the previously discarded private draft is not retroactively accepted.

**Unchanged boundaries.** `[V]` Configured alone stores durable class; joint
provider remains class-blind and its ledger attachment opaque. Preserve R's
immediate prebuilt semantic throw after failure command, original UNKNOWN
before verdict, exact cleanup/retirement precedence, one retirement, nonthrowing
target terminalization and successful private CURRENT consume before release.
Completed/Jdb/U13 terminal owners, PSE/R/CFG/discovery minimum-recipient cuts,
Agent/Session isolation and all core principles are unchanged. No Stage8/9
behavior, Stage6 filesystem opener or other material row is selected.

**Evidence and execution.** `[V]` Both scope questions are CLOSED. Preserve
frozen inputs and append exact successor declarations/source/tests; rerun all
affected source/import/predecessor gates in the full generation. The complete
single Opus review and #62 delegated selection still precede formal intended
RED, smallest fresh-only GREEN and runtime implementation. No review PASS or
Stage5 completion is claimed. This decision is appended after the exact old
decision-file bytes so historical evidence remains independently verifiable.
Continue the original Stages1–16 goal; do not request another routine SHA or
repeat the accepted scope questions. Product status at acceptance is observed
BLOCKED, distinct from the now-closed authority gate.

---

## 73. Prioritize a restart-safe single-operator model-only self-use milestone — ACCEPTED SCOPE

**Authority.** [V] On 2026-09-29, after the Web startup diagnosis established
that restoring the old entry would cross the Stage1/5 boundary, Boss accepted
the recommended short-term scope and directed continuation: one node, one
operator, model-only conversation, with history surviving process restart.
Tools, sandbox execution and multi-user access stay closed. Authorization and
Agent isolation are not relaxed. The conversation records the acceptance as
“好的 继续” in direct response to that proposal.

**Why.** [V] The current Web entry has deferred concrete Registry dependencies,
not a one-symbol defect. The original roadmap deliberately excludes those
consumers from its passing compile surface. [R] More schema-stage completion or
a green frontend build alone cannot demonstrate a usable application. Boss's
priority is actual personal use before completing the general platform roadmap.
Evidence: `reviews/internal-alpha/web-startup-boundary-diagnosis-20260929.md`.

**Selected product cut.** [V] Deliver a bounded personal-use journey: authenticate
the sole operator; create and discover Agent-owned conversations/Sessions; send
to the deployment-owned model; read committed history; interrupt a Turn; restart
the service and resume the same durable scope without replaying an ambiguous
model call. Denied requests must cause no model invocation or business write.
All tenant execution, Workspace, Fleet, shared access, public deployment and
privileged effects remain unavailable. This is not Internal Alpha, O12, or a
production/multi-tenant qualification claim.

**Narrow priority supersession.** [V] This milestone may be delivered before the
remaining corrected Stages5–16. Their dependency order and evidence remain
binding when that roadmap resumes, but are no longer prerequisites for this
separately qualified personal-use milestone. #31's full Internal Alpha remains
a later milestone. #55's synthetic/disposable implementation is historical
evidence, not a persistence or authentication shortcut. Preserve the unfinished
original goal; do not mark it complete or automatically replace it.

**Limits.** [V] This accepts the product boundary, not a hidden login, storage
migration, old-API restoration or weakened principle. There must be exactly one
active authority for the self-use composition, no compatibility adapter or
fallback into the excluded Registry/Fleet implementation. Any frozen source
changed for it needs explicit successor accounting. Core principles stay
unchanged. #62's single applicable Opus review, local repair and delegated
routine byte selection remain the implementation process; no repeated SHA
approval is required. Material design uncertainty and external authority still
require Boss.

**Execution.** [V] The bounded worklist is
`milestones/personal-model-only.md`. [U] Authentication mechanism selection,
complete candidate source/tests, independent review, implementation and actual
restart/browser/model evidence are not yet complete. This decision grants no
Stage5 completion or resolution of its separate orphan-membership question.

---

## 74. Authenticate the personal milestone through SSH-held per-start credentials — ACCEPTED

**Authority.** [V] On 2026-09-29 Boss explicitly selected the recommended SSH
private single-operator login. This closes #73's authentication-mechanism choice.

**Contract.** [V] The service binds only `127.0.0.1` on Omarchy and is accessed
through an operator-owned SSH tunnel. Each process mints a fresh unpredictable
login credential delivered through the authenticated SSH/operator channel.
Only the authenticated credential maps to the store's durable sole operator;
browser-supplied actor, organization, Agent or conversation values never grant
authority. Exact Host/Origin and per-operation server-owned scope/policy checks
remain mandatory. Credentials are process-local, never database/Transcript/model
data. Restart preserves committed history but makes every old credential invalid.

**Trust boundary.** [V] The OS account and SSH access are the bootstrap authority
for this personal application. There is no claim of OIDC/provider login, public
ingress, multiple actors, tenant-code execution or protection against compromise
of that trusted OS account. Loopback is transport placement, not authentication.
Do not bind to the Tailnet IP or a wildcard, or add an OIDC/old-preview fallback.
Tunnel and server ports must agree for the exact-origin check.

**Why and supersession.** [V] This narrows the audience and avoids introducing
an unconfigured external identity provider into the single-operator milestone.
The application itself verifies the credential and establishes actor/event
provenance before platform work; it does not accept identity from message data.
It replaces #55's synthetic identity/15-minute disposable-run semantics only for
the new personal composition. #52's real multi-user product identity contract
remains a later requirement, not silently satisfied by this mechanism. Core
principles, #73's closed capabilities and the single-review process remain intact.

**Implementation status.** [U] Accepted design, not a running or reviewed server.
Prove old-token rejection after restart, wrong-origin/token denial without writes
or model calls, exact Agent/Conversation/Session policy, and durable operator reuse.
