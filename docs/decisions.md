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
serial internally. Sessions of one agent run concurrently. Sessions are mutually isolated.

**Why.** Directly supported by the harness's existing `steerQueue` / `followUpQueue` / `nextTurnQueue`
(`agent-harness.ts:183-187`) — a concurrent caller is routed to `nextTurn()`, not rejected.
External evidence moved this way during the audit: Anthropic's "Claude Code in Slack" (per-actor)
carries a retirement notice with a 2026-08-03 deadline, and its replacement ships a session shared by
everyone in a thread with cross-actor steering as a feature. hermes likewise defaults
`thread_sessions_per_user=False` deliberately (`session.py:867, :986-987`).

**Consequence.** Attribution must be per-**action**, not per-turn: steering (`agent-harness.ts:672`)
means one turn can have more than one actor. Record
`(agent_instance_id, session_id, turn_id, round_seq, actor_id, contributing_actors[])`.

---

## 5. The isolation boundary is the AGENT; visibility is the application's decision — ACCEPTED

**This one reverses an earlier draft and the distinction is load-bearing.**

| Problem | Owner | Boundary |
|---|---|---|
| **Isolation** — the hard confidentiality boundary | **the platform** | **the agent** |
| **Who may see and continue a given session** | **the interaction application** | the app's own visibility model |

**Decision.** The platform enforces `agent_id`. It does **not** decide who may see or join a session —
if the app shows you the session, you can talk in it. The platform's job there is to accept an
authenticated actor identity, record it for attribution, and guarantee it never crosses the agent
boundary.

**Why.** An earlier draft tried to enforce channel visibility inside the search predicate. That imports
the application's model into the platform's authorization layer, and produces the absurd result that
search and resume can disagree.

**Consequence.** The same agent may be deployed into several channels with different membership. That
does **not** create a second boundary. What follows is a **deployment guideline, not a mechanism:**
*an agent's credential scope must be safe for everyone who can reach it; if it cannot be, split it into
two agents.* Members of one agent sharing that agent's identity is not a hole — it is the definition of
agent-level isolation.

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

**Decision.** Storage is **virtio-blk only**, enforced in code rather than convention: a shared
read-only EROFS/squashfs base plus a per-VM writable overlay. And **tenant code runs unprivileged inside
the guest** — no `CAP_SYS_ADMIN`, no module loading, no raw access to the vsock device node.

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

**Consequence.** An unbatched 100-skill load is **~83 ms**, not 20–33 s. Combined with O6's resolution
(skills load against a control-plane env, 0 guest RPCs), the skills batching work is **doubly
unnecessary**. The `shell-output.ts` per-chunk hotspot costs ~22 ms at 10 MB, not 5–9 s — still worth
fixing, no longer urgent.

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

### The finding this answers

`[V]` **Tenant code can reach the daemon's RPC endpoint.** Measured from `Shell.exec` as uid 65534:
`nc -z 127.0.0.1 9090` connects. That endpoint resolves paths as **root** — above decision #17's uid
drop, which is the control the containment argument rests on.

`[V]` **And the production transport does not close it.** `TestVsockLoopbackReachability` binds a listener
on `VMADDR_CID_ANY` and connects from a separate process via `VMADDR_CID_LOCAL`: **REACHABLE as root and
REACHABLE as uid 65534**, on kernel 7.0.11. So "production uses vsock, not tcp" was never an argument that
the endpoint is unreachable from inside the guest — it is a different transport with the same property.

**Severity, stated precisely so it is neither dismissed nor inflated.** An RPC client does **not** escape
the session — `openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS)` against the pivoted root, and `/proc/1/root`
is refused as a magic link — and does **not** get root code execution: `Exec` sets `sp.Credential`
unconditionally (`server.go:473-479`), so even the daemon's own exec path drops to the tenant. What it gets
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

`[U]` **One obligation this creates on the OUTSIDE, and the rig does not honour it.** The runtime needs the
token, and the rig reads it from `AGENTENV_TOKEN` — which puts a credential in a process environment, the
exact thing [falsified.md](falsified.md) records as unsafe *for the runtime side*, because `pi-ai` reads
`/proc/self/environ` directly. That is acceptable for a rig whose token is a published constant and has no
threat model; **it is not the production contract.** The control plane must hand the token to the pool slot
in-process, alongside the transport address, and it must never be written to disk or to an environment on
the outside either. Recorded here rather than fixed because fixing it in the rig would mean building the
control-plane hand-off, which is not what this skeleton is testing.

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
Go is another re-exec stage, because `os/exec` has no pre-exec hook.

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

**Accepted.** Built and measured: `make daemon-up && make manifest && make web`.

This is the first thing in the skeleton that makes decision #7 (D4-b) concrete instead of stated, and it
is where the "skills are multi-file with executable scripts" half of the 5.4 revision stops being a plan.

### 25.1 A file-based tool is a MANIFEST, never a module

`skeleton/demo/tools/<name>.json` declares `name`/`label`/`description`, a flat JSON Schema, and exactly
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

## 26. N agents is N daemons. The pane boundary is the browser origin, not an escaper.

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

1. N agents means N daemon processes. In the rig that is N containers, `[V]` **5.8 MiB RSS each**, from one
   shared 80.8 MB image.
2. The RPC surface needs no session id, and adding one would be pure cost — #24 already records that every
   method added to this API is tenant-reachable from the moment it exists.
3. **The whole multi-agent feature is orchestration plus a slot registry. Zero Go changes.**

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

### 26.3 One port per agent, because the same-origin policy is a #2-shaped control

Each agent's console is served on **its own port**, so each pane is its own browser origin; `WEB_PORT` serves
only a shell of iframes, presented as **tabs**. The alternative — N panes in one document over one tagged SSE
stream — was rejected, and not on line count.

Two consequences of the tab shell worth writing down, because both were reached by removing something:

- **Every pane is created at load and none is ever destroyed.** Switching toggles a class. `[V]` Measured:
  3 panes in the DOM, 1 visible, all 3 iframes still loaded — so a hidden agent keeps its document, its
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

`[V]` `Health` returns `{root, openat2ResolveSupported, kernel, isolated}` and nothing else, so N daemons
from one image answer **byte-identically**. No RPC in this protocol can tell you whether N slots are N
sandboxes or one sandbox N times. `make fleet-isolation` therefore measures: every slot plants a random
nonce in its own `/workspace`, then every slot is asked what it can see — as the tenant (`exec`), as **root
inside the daemon** (`rpc`, the strong row), and through `/proc/<pid>/root` (the magic link that crosses a
mount namespace directly).

Two controls make the result mean something:

- **The diagonal is the positive control.** A probe that silently returns nothing would pass "saw no foreign
  nonce" vacuously, so a slot blind to its **own** nonce fails the run as loudly as a leak does.
- **`make fleet-isolation-alias` is the negative control, and a clean run there is a FAILURE.** Every slot is
  pointed at one daemon; they then share a workspace, the last write wins, and the rest must be caught.
  `[V]` It reports 12 findings — `BLIND` and `LEAK` in the exact pattern the aliasing predicts.

`[V]` Green: 3 sessions × 3 probes × 9 cells = 27 cells, no slot saw another's bytes; `/host-only/secret.txt`
and `/sessions/two/other.txt` absent from all three.

### 26.5 `[V]` What the fleet does NOT isolate, stated where it cannot be missed

**The N containers are mutually reachable over the network, in both directions.** Measured every run and
printed by `fleet-isolation` as a *report*, not an assertion: `one -> two (…:9090): REACHABLE`, and so on for
all six ordered pairs. `falsified.md:32-37` already records that a per-agent docker network does **not** fix
this — OrbStack injects `-A DOCKER-USER -j ACCEPT` and a cross-network leak was reproduced by real IP. This
is O10 generalised from "the daemon's own endpoint" to "every other agent's endpoint".

Per-agent tokens are the mitigation and they are **depth, not a boundary** (#2). `fleet.ts` derives one per
agent as `sha256(seed ‖ id)` rather than persisting any: the only copy that touches disk is the transient
file the daemon reads and unlinks. `[R]` Mount the **directory**, never the file — a single-file bind mount
is busy from the container's side, so `os.Remove` fails EBUSY, and that failure is a warning rather than a
fatal (`auth_linux.go:124-126`), which would quietly make #24's "read once, then unlinked" false. What the
per-agent token buys is that a **misrouted slot fails loudly** instead of silently succeeding against the
wrong guest; `web.ts` additionally refuses to boot if any two slots share a transport or a token, because
nothing downstream could notice.

`[V]` Free hardening taken while in the Makefile: `-p 9090:9090` binds `0.0.0.0`, so the daemon's **root file
API** was on the LAN. Now `-p 127.0.0.1:9090:9090`, matching the reasoning `web.ts` already applied to itself.

### 26.6 Attribution, taken now because it is free now

Every agent spec requires an `actorId`, and it is set on the **session metadata** — so it exists before the
first entry can be appended, and omitting it is a compile error. Storage is `InMemorySessionStorage`, so
nothing has been violated yet; that is exactly why this window is the cheap one. See hermes's permanently-NULL
`sessions.user_id` (non-negotiable #4).

### 26.7 Cost, and the gap that #5 should worry about

`[V]` Measured: daemon container **5.8 MiB** RSS idle each, one shared 80.8 MB image; runtime base ~125 MB;
gate 3's recorded marginal is **244–294 KB/session**. Three agents ≈ 18 MiB of containers plus well under
1 MB of runtime — non-negotiable #5 holds by a wide margin at rig scale.

`[U]` **But gate 3 does not measure the layer this UI adds.** `mux.ts:74-91` builds each slot with no
`resources`, no `loadManifestTools` and no `ControlPlaneEnv`, so N × manifest-parse → N distinct
`parameters` objects → N schema compiles is invisible to the gate that exists to catch exactly that. Two
per-slot allocations are also uncapped-by-design until now: the replay buffer never evicts its **last**
frame while the gRPC ceiling is 128 MiB, so one `cat bigfile` could park ~128 MiB per slot — fixed by
truncating tool output at 64 KiB before it enters the buffer. The parse-once/bind-N split
(`parseManifests` + `bindManifests`) and a `MUX_MANIFESTS=1` mode for gate 3 are the remaining work, and
they should land before anyone raises N materially.

---

## 74. Pause the 16-Stage roadmap; ship a sandboxed-agent MVP from the 2026-08-01 skeleton — ACCEPTED

**Numbering.** Decisions #27–#73 exist on branch `feat/assistant-ui-agent-messaging` (last checkpoint
`edf6e7b`). This branch (`mvp/sandbox-agents`) forks from `1c8f675`, before them. They are **paused, not
reversed**: none is carried here, none is deleted there, and #74 is numbered after them so the histories
can be read side by side.

**Authority.** On 2026-09-30 Boss chose to stop the corrected Stage 1–16 roadmap and, within two days,
ship a minimum usable version to iterate on: sandboxed agents, with three must-haves — create Sessions in
the UI, remote access, and Sessions surviving a restart. Boss approved `1c8f675` as the base and the
design below.

**Why.** The 2026-09-25 independent review found, with evidence:
- the Stage 1–4 v12 physical-parent code (Sept 2026) had **zero non-test importers**; the running product
  did not use it, and that branch's Web preview no longer starts;
- Stage 5 had zero runtime lines after nine days and ~620 research files, with no termination condition,
  and its current blocker was a validator misreading rather than a design gap;
- no Postgres foundation existed before Stage 13, and ~56 external inputs remained for Stages 6–16;
- `1c8f675` actually starts (measured): three isolated sandboxes, a browser UI, a real model harness.

A delivery method whose per-Stage cost grows with every frozen predecessor byte was not converging on a
usable product. The core principles are unchanged; what changes is the method: one user-visible capability
per change, verified by targeted tests and a diff review.

**What was built** (`[V]` measured on this machine, Docker/OrbStack, 2026-09-30):
- Sessions are created and deleted in the UI from Agent templates (`demo/templates.json`). Each Session has
  its own container, its own Docker volume for `/workspace`, its own host transcript
  (`JsonlSessionStorage` through `HostTranscriptFs`, never the sandbox env — enforced by a nominal type and
  an `@ts-expect-error` test) and its own browser origin.
- Restart: containers are recreated on existing volumes; the harness reopens its transcript, the pane
  replays it, and the model's context contains the earlier turns (`platform.e2e.test.ts`).
- Access: one per-install token (HttpOnly, SameSite=Strict cookie via `/login`, or Bearer); every POST
  also requires the pane's own Origin; bind is refused unless loopback or 100.64.0.0/10. Daemon ports stay
  on loopback. Daemon tokens are HMAC(per-install seed, Session id), replacing the published rig seed,
  because sandboxes are not network-isolated from each other.
- Evidence: `tsc` clean; unit 7/7; e2e 1/1 (access, two-Session positive/negative isolation, restart,
  delete); manual smoke through `web.ts` on loopback and on the Tailscale address; a headless-Chrome check
  that caught and fixed a load-time `frame-src` CSP that blocked every Session created after page load.

**Retained limits** (`[U]`, next iterations): no network isolation between sandboxes (#26); Docker, not
Firecracker; single user, one shared token, plain HTTP inside the tailnet; no file upload/download; no
garbage collection of an orphaned volume whose record was deleted outside the platform; no live-model run
has been recorded yet by this change (the key is Boss's).

---

## 75. On Linux the MVP's sandbox is a Firecracker microVM; Docker is the macOS stand-in only — ACCEPTED

**Authority.** On 2026-10-01 Boss clarified that Docker existed only because development happened on a
Mac, and that the target is Linux sandboxes able to carry hundreds of concurrent Sessions. Offered
host-native namespaces or Firecracker, Boss chose Firecracker: the accepted engine (core-principles §5,
sandbox-engine.md), and the one that does not rely on a shared kernel as the boundary
(sandbox-engine.md:48 rejects runc/userns as the boundary for hostile code).

**Mechanism.** `SandboxEngine` with two implementations; the default follows the host (Linux →
Firecracker, macOS → Docker, `SANDBOX_ENGINE` overrides). A Session is one Firecracker v1.17.0 microVM
(guest kernel 6.1.155 from Firecracker CI, both pinned by SHA-256 in `firecracker/install.sh`), run as
the platform user without root or Docker. The existing daemon is the in-guest inner layer, unchanged in
policy: `-isolate`, tenant uid 65534, its own minimal `/dev`. Everything enters the guest as a block
device — shared read-only rootfs, the Session's ext4 workspace image, a skills image, a raw read-only
token drive — never virtio-fs or a host path (§7). The host reaches the daemon over Firecracker's
AF_UNIX→AF_VSOCK bridge (`CONNECT`/`OK` proxy in `dialer.ts`; `-listen vsock://` in the daemon). PID 1
(`agent-init`) supervises the daemon so that `SendCtrlAltDel` ends in daemon exit → `sync` → reboot, and
the workspace mounts with `commit=1`. VMs run in their own process group; a VM left by a crashed
platform is identified by its pid file AND `/proc/<pid>/cmdline` before it is stopped, because two VMMs
on one ext4 image would corrupt it.

**Evidence** (`[V]`, omarchy: Arch, kernel 7.2.3, 8 cores, 15 GiB, 2026-10-01):
- Over vsock to a guest daemon: conformance 71/71, policy 119/119, manifest 81/81 — the same suites
  and counts as the Docker rig. Two defects were caught by them on the way: init's `umask 077` leaked
  into the daemon and made the session `/dev` untraversable; the projection fixture was missing.
- `make e2e` on Firecracker: access, two-Session positive/negative isolation, restart with workspace,
  replay and model context intact, delete.
- Through `make up` on the Tailscale address: fleet isolation 27/27 cells clean and the aliased negative
  control caught (12 findings); `/proc/net/dev` in each guest lists only `lo` (DOWN); a remote
  headless-Chrome session created a Session through the page; graceful stop and restart restored all four
  Sessions' workspace files; `kill -9` of the platform left four VMs running, and the restart stopped
  exactly those four, started four new ones on the same images, with no EXT4 errors.
- Live model (2026-10-02, `gpt-6-astra` through the CRS relay, key taken from the host's pi config into
  the platform process only): one prompt drove read of `/skills/csv-summary/SKILL.md`, `write` of a CSV,
  the `summarize_csv` manifest tool (the skill's Python script, run in the guest), `write` + `bash` of a
  script, and a correct summary, in ~28 s; the remote UI rendered it. Every VMM process had an empty
  environment (the model key never reached a VMM or a guest).
- Density: 30 concurrent VMs all healthy and executing; ~70 MiB host RSS per 256 MiB guest. Single-VM
  boot to daemon ≈1.8 s by guest console timestamps (not yet measured end-to-end).

**Retained limits** (`[U]`): no jailer (per-VM chroot/uid/cgroup) yet; no guest network at all, so
agents cannot install packages; PID 1 does not reap re-parented orphans; the rootfs is built rootless,
so its files are owned by the building uid (read/exec for the tenant is sufficient); the workspace is
a fixed 1 GiB image; "hundreds" is not yet shown on this 15 GiB host (≈150–170 at the measured RSS) —
lower guest memory, balloon and a measured `max_sandboxes_per_host` (E3) are next.

---

## 76. Workspace files move through the pane; Firecracker egress is an allowlisted host proxy — ACCEPTED

**Authority.** On 2026-10-02 Boss asked for features first and left the order to Claude: file
upload/download, then controlled network, ahead of density and jailer hardening.

**Files.** `POST /upload` and `GET /download` on each Session's own origin, normalized paths inside
`/workspace` only, 50 MiB per upload (downloads bounded by the daemon's 64 MiB read), POST origin-checked.
Uploaded files land owned by the tenant uid, so the agent can change them.

**Egress.** The microVM keeps no NIC. `egressfwd` (guest, drops to uid 65534 after binding
127.0.0.1:3128) carries TCP over vsock to the host, where the platform runs one CONNECT proxy per Session
(core-principles §4). Policy: `CONNECT host:443` only; host must be an allowlisted domain from the Agent
template or its subdomain, never an IP literal; the host resolves the name and refuses the tunnel if any
answer is not public unicast, then dials the exact checked address (no rebinding); 64 connections per
Session; every decision is appended to a 0600 audit log outside the guest. No credential is held or
injected; TLS is end to end. `EGRESS_FAKE_IP_CIDR` is an explicit operator opt-in for a fake-IP resolver
(clash fake-ip on omarchy answers every name from 198.18.0.0/15); it admits only that range, only for
allowlisted names. The rootfs gains py3-pip, curl, nodejs and npm.

**Evidence** (`[V]`, 2026-10-02): unit 12/12 (allowlist, public-address table incl. 100.64/10 and
::ffff:127.0.0.1, rebinding with mixed answers, fake-IP opt-in, socket-level refusals and audit);
`make e2e` on Docker and on Firecracker (binary upload/download round trip, traversal refused both ways,
cross-pane upload 403; pypi.org 200, example.com and an IP literal 403, proxy bypass fails, audit lines
present). Live `gpt-6-astra`: a browser upload was edited by the agent and downloaded back; the agent
created a venv, `pip install`ed tabulate through the proxy, used it, and reported the example.com 403;
the audit log shows two allows and one deny.

**Retained limits** (`[U]`): HTTPS only (no plain HTTP, SSH or other ports); allowlists are per
template, not per Session or per actor; no bandwidth or byte quota; downloads above 64 MiB fail.

---

## 77. Agents are created and edited in the UI and stored as immutable versions — ACCEPTED

**Authority.** Boss's 2026-10-02 direction (features first, order delegated); the gap closed here was
that an Agent could only be defined by editing a repository file.

**Mechanism.** `<state>/agents.json` (0600, atomic rename) is the control-plane store; an empty store is
seeded once from `demo/templates.json`, never merged later. An Agent version is {label, instructions,
model ∈ `AGENT_MODELS`, effort, kit, egress allowlist}; saving appends version N+1 and keeps every earlier
version (core-principles §2: configuration is a versioned projection). Kits stay code-reviewed
directories under `demo/kits/`; the UI selects one but cannot author tools or skills. Instructions and the
egress allowlist are read live (next turn / next proxied connection); kit, model and effort bind when a
Session starts, and a pane reports when its Agent has moved on. Shell API `GET/POST /agents`,
`PUT/DELETE /agents/:id`, origin-checked; deleting an Agent that still has Sessions answers 409.

**Evidence** (`[V]`, 2026-10-02): unit 15/15 (seed-once, versions kept, kit resolution, refusals for
label/model/effort/kit traversal/IP-literal egress/oversized prompt); `make e2e` on Docker and Firecracker
(foreign-origin create 403, invalid kit 400, create → session uses the Agent's kit, edit → running
session reports v1 of current v2, delete 409 while in use then 200). Live on omarchy: a headless browser
created "中文助手" (text kit, gpt-5.6-sol) through the panel and a session from it; the model answered in
Chinese using `word_count`; after the instructions were edited to "English, start with Ahoy", the same
running session's next answer did so without a restart.

**Retained limits** (`[U]`): no per-actor permissions on Agent editing (single shared token); no UI to
view or roll back to an older version; non-ASCII names get a generic id (`agent-xxxx`).

---

## 78. People are Tailscale logins, invited by an admin; Sessions belong to their creator — ACCEPTED

**Authority.** Boss accepted the recommended order for small-team use on 2026-10-02 (identity → roles →
idle eviction → service/backup) with testing on omarchy.

**Mechanism.** On a tailnet bind each request's remote address is mapped by `tailscale whois` to the
device owner's login (WireGuard authenticates the address; tagged devices are refused; 60 s cache). The
login must be in `users.json` (0600; roles admin/member; seeded once from `PLATFORM_ADMINS`; the last
admin cannot be removed or demoted) — being on the tailnet is not enough (core-principles §6: explicit
server-side rule, fail closed). The access token remains the operator's break-glass admin. A Session
belongs to its creator (`actorId`); members see and drive only their own, admins all. Each Agent version
carries an access list (`*` or logins; absent = admins only). Agents and people are admin-only. Every
prompt appends an `actor` entry to the transcript before the turn (§9).

**Evidence** (`[V]`, 2026-10-02): unit 17/17; `make e2e` on Docker and Firecracker with a test-only
header resolver: no identity 401, uninvited 403, member cannot list users or create Agents, invited login
normalized, last admin 409, another member cannot see, read, prompt or delete a member's Session, an
admin can see it, Agent access list enforced, actor entry in the transcript. Live on omarchy from the Mac
with no token: `/me` → popufig@gmail.com admin via tailscale; the People panel; a prompt recorded that
login. A headless check caught the Agents/People overlays being visible on load (`display:flex` beat
`[hidden]`), fixed with `.overlay[hidden]`.

**Retained limits** (`[U]`): one person per Session (no shared Sessions); only Tailscale or the token
authenticate (no OIDC for people outside the tailnet); a removed user's Sessions remain until an admin
deletes them; the replayed transcript after a restart does not show who sent earlier prompts.

---

## 79. Sandboxes sleep when idle and wake on demand; running VMs and Sessions per person are capped — ACCEPTED

**Authority.** Third item of the small-team order Boss accepted on 2026-10-02.

**Mechanism.** A Session is split into a persistent half (record, transcript, pane, listeners, replay) and
a disposable compute (sandbox, tools, harness), the HOT/WARM split of core-principles §8. Compute starts on
Session creation or use (prompt, file read, upload, download, reload, Wake) and stops after
`IDLE_STOP_MINUTES` without activity — never during a turn; a prompt reserves the turn before waking so it
cannot be chosen as a victim. Listing a workspace or opening a pane never wakes. A restarted platform
restores every Session asleep. `MAX_RUNNING_SANDBOXES` caps running sandboxes: the least recently used idle
one is detached synchronously (before any await, so racing wakes cannot overshoot) and stopped; all busy
answers 503. `MAX_SESSIONS_PER_USER` caps ownership (429; the operator token is exempt).

**Evidence** (`[V]`, 2026-10-02): `make e2e` on Docker and Firecracker with maxRunning 2: restart restores
asleep, a workspace listing does not wake, `/wake` starts; `sleepIdle(0)` stops an idle sandbox and keeps
its workspace; a later prompt wakes it and the model's context still holds the pre-sleep turn; per-person
cap 429; never more than two sandboxes running. Live on omarchy: after restart 0 VMs ran; a prompt from
the Mac woke only that Session's VM (HTTP 202 after 3.6 s, turn done in 7.3 s) and the model recalled the
previous question.

**Retained limits** (`[U]`): a wake costs ~2–4 s of user-visible latency (no snapshot/restore yet); the
idle clock ignores open browser tabs by design; caps are global and per person, not per Agent; no queue
when all sandboxes are busy (503).

---

## 80. The platform runs as a systemd user service with daily verified backups — ACCEPTED

**Authority.** Fourth and fifth items of the small-team order Boss accepted on 2026-10-02.

**Mechanism.** `deploy/install-service.sh` installs `agent-platform.service` (user unit; settings in
`~/.config/agent-platform/platform.env`; the key via `CRS_API_KEY_COMMAND`, so it stays in its existing
store; `ExecStart` is node itself so MainPID is the platform; `KillMode=process` + `KillSignal=SIGINT` so
only the platform is signalled and it stops each VM gracefully; `Restart=on-failure`) and a daily
`agent-platform-backup.timer`. The rootfs is rebuilt only when its inputs change. On boot the platform
gracefully stops any sandbox a crashed predecessor left running before restoring Sessions asleep. The
operator login URL is printed only to a terminal. `deploy/backup.sh` copies the control plane, transcripts
and reflink snapshots of workspace images (point-in-time while VMs run), writes a SHA-256 manifest, keeps
the newest N and can rsync off host; `deploy/restore.sh` verifies every checksum and restores only into an
empty directory.

**Evidence** (`[V]`, omarchy, 2026-10-02). Three defects were found by measurement and fixed before
acceptance: the login URL (operator token) was written to the journal — fixed and the token rotated;
systemd's control-group kill hard-killed a running VM on a crash (ext4 journal recovery on the next boot) —
fixed with `KillMode=process`; with `npx tsx` the MainPID was a wrapper, so a crash orphaned the server
and every restart failed on its ports — fixed by running node directly. Final runs: restart ≈4 s; `kill -9`
of the platform left the VM running, the service was back in ≈9 s, logged "stopping a sandbox left by a
previous run", the VM shut down cleanly, the marker uploaded before the crash was intact and no ext4
recovery was needed; `systemctl stop` shut the VM down cleanly. Backup: 9 files, 80 MB on disk for two
1 GiB sparse images. Restore drill: original state moved aside, restored from the backup, service up in
≈4 s, users, four Agents (including a v2), both Sessions, replayed turns and workspace files (including the
crash marker) intact; a non-empty target and a one-byte tampered backup were both refused.

**Retained limits** (`[U]`): no off-host destination is configured yet (Boss to choose); the backup
includes the access token and token seed, so the destination must be as trusted as the host; HTTP inside
the tailnet (WireGuard-encrypted) — HTTPS needs Tailscale HTTPS certificates enabled for the tailnet;
checksumming whole sparse images costs ~20 s for 2 GiB; Docker-engine volumes are not backed up (macOS
development only).

---

## 81. Session capacity is a configured port range; long conversations are really compacted — ACCEPTED

**Authority.** The two hard limits reported to Boss on 2026-10-02 and scheduled first.

**Capacity.** One origin per Session means one port per Session; the default range allowed 99 Sessions in
total. `SESSION_PORTS` (default 20000-20999) sets it; existing records keep their ports. The shell's
`frame-src` allows any port on the platform's own host name(s) rather than enumerating ports (a list would
both go stale and grow to tens of KB). Per-Session subdomains were rejected for now: MagicDNS gives no
wildcard names on a tailnet.

**Compaction.** Nothing compacted before, so a long Session would end in context-length errors. The
platform checks before and after every turn (max of provider-reported usage and pi's estimate, against
`AGENT_CONTEXT_WINDOW`, default 272k — it had been overstated as 400k). `harness.compact()` was rejected
after measurement: it hard-codes a cut point that counts ~4 characters per token, so with denser text
(Chinese, or any provider whose usage exceeds the estimate) it kept everything and still called the model —
two no-op compactions in a row. The platform calls pi's `prepareCompaction` with the keep-recent budget
scaled by the measured usage/estimate ratio, asks the model for a summary only when something would be cut,
and appends the compaction to the transcript. The pane replays the full branch, with who sent each prompt.

**Evidence** (`[V]`, 2026-10-03): unit 18/18 (port-range parsing); `make e2e` on Docker and Firecracker with
a 50k-window model: two ~22k-token turns lead to exactly one compaction that cuts the first turn; the next
turn's model context has the summary and the second turn verbatim but not the first; the replay shows the
first turn and the "summarized" note. Live: a headless browser on omarchy loaded the two Sessions on
8788/8789 and a new Session on 20000 under the new CSP.

**Retained limits** (`[U]`): when even the most recent turn is larger than the window nothing can be
summarized (the pane says so and suggests a new Session); compaction adds one model call and its latency.

---

## 82. Chat reads as Markdown built from DOM only; Sessions can be renamed, filtered and fully replayed — ACCEPTED

**Authority.** Second item of the order reported to Boss on 2026-10-02 (conversation experience).

**Mechanism.** Assistant and thinking text render as Markdown by a renderer that only creates elements and
assigns `textContent` or validated `href`s — it never parses HTML, so model output cannot become markup,
attributes or script (headings, lists, tables, quotes, fenced code, inline code/bold/italic; `http(s)` links
open in a new tab with `noopener`; `/workspace/...` links become same-origin downloads; every other scheme
stays text). Streaming re-renders at most once per animation frame. `PATCH /sessions/:id` renames
(owner or admin; double-click a tab); a filter box narrows tabs by title, id, owner or Agent; a background
Session that finishes is marked done and counted in the page title until opened. When the 2 MiB replay
buffer has dropped frames, the pane offers `GET /history` (frames rebuilt from the transcript, owner or
admin only), rendered through the same handler table as live events.

**Evidence** (`[V]`, 2026-10-03): `make e2e` on Docker and Firecracker (rename: other member 403, blank
400, owner 200; `/history` carries the prompt and its sender; another member 403). Headless Chrome on
omarchy: a Markdown sample with `<img onerror>`, `<script>`, `javascript:` and `data:` links produced zero
img/script/iframe elements, zero `on*` attributes, zero alert calls and no links for those schemes, while
headings, tables, lists, quotes and code rendered and `/workspace/s.txt` became a download; the filter
narrowed to one tab; a double-click rename persisted; a real background turn set the title to
"(1) agent-platform" and marked the tab, cleared on opening. A second `[hidden]` vs `display:flex`
override (tabs) was caught before shipping.

**Retained limits** (`[U]`): no image paste into prompts, no edit/retry of a sent message, no browser
notifications (need HTTPS), no nested Markdown lists.

---

## 83. Data, research and document kits; Agent-scoped tool settings; credentials both projected and host-injected — ACCEPTED

**Authority.** On 2026-10-03 Boss named the team's uses (data analysis; documents and research), required
that different Agents using the same CLI or MCP have isolated settings — **isolation per Agent, not per
person** — and chose **both** credential mechanisms: host-side injection where possible, projection into the
sandbox where a tool must hold the secret itself. This closes core-principles §4's open `[U]` on credential
projection for this deployment: projected secrets are treated as readable by the Agent's code and model
(§4), so they must be narrowly scoped, are redacted from tool output, and stay confined by the egress
allowlist; injected secrets never enter the sandbox.

**Delivered in this step (A1).** The rootfs (and the Docker image) carry pandas/numpy/scipy/pyarrow/openpyxl/
matplotlib (headless, CJK font default), sqlite/psql/mysql clients, requests/bs4/lxml/readability, pandoc,
poppler, pypdf/pdfminer, python-docx (pinned wheel, verified checksum) and ripgrep. Kits: `analysis`
(`table_info`, `sql_query`), `research` (`fetch_page`, `web_search` via Brave — header-keyed so it can be
injected), `docs` (`convert_document`, `pdf_text`), each with a skill. An egress allowlist may be `*`: any
domain name, never an IP literal, resolved addresses still public-only, still audited. The pane renders
workspace rasters inline through `/image` (SVG refused; `img-src 'self'` only; external image URLs are never
fetched).

**Evidence** (`[V]`, 2026-10-03): unit 19/19; `make e2e` on Docker and Firecracker runs the kits' scripts in a
real sandbox (libraries import; `table_info`/`sql_query` results; a Chinese-titled chart with the CJK font and
no glyph warnings; Markdown→docx→Markdown keeps Chinese; `fetch_page` through the proxy, UTF-8 decoding; `*`
still refuses an internal address; `/image` serves PNG, refuses SVG). Live on omarchy with gpt-6-astra: the
数据分析师 Agent analysed an uploaded Chinese CSV (numbers checked by hand) and produced a correct Chinese
chart shown inline; 调研助手 read the official Python 3.14 "What's New" through the proxy and cited it (search
reported "not configured", as expected without a key); 文档助手 produced a valid .docx with headings and a
table. Three rendering/fetch defects were found by those runs and fixed: GFM tables with `:--` delimiters,
ISO-8859-1 mojibake on pages without a charset (statistical detection picked Mac Roman; UTF-8 is tried first),
and the PostgreSQL client links that Alpine's skipped install script would have created.

**Next (A2, B).** Per-Agent tool settings (config files, variables, secrets) delivered on a read-only per-Session
drive that other Agents' sandboxes never have, with secret redaction; then host-side header injection by the
egress proxy (TLS termination with a per-Agent CA trusted in the guest) for configured API hosts.

---

## 84. Tool settings and secrets are scoped to the Agent and delivered on a per-start read-only drive — ACCEPTED

**Context.** Boss: different Agents using the same CLI or MCP server must have isolated settings; the
granularity is the Agent, not the person using it. #83 accepted the direction (projection plus host-side
injection); this records the projection half as built.

**Decision.**
- An Agent version carries `settings`: `env` (UPPER_CASE names; platform variables such as `PATH`,
  `HTTPS_PROXY`, `XDG_CONFIG_HOME`, `LD_*`, `AGENTENV*` reserved) and `files` (relative paths, ≤30 files of
  ≤64 KiB). Settings are versioned with the Agent and visible to admins only.
- Secrets live outside the versioned configuration in `<state>/secrets.json` (0600), set and deleted by admins
  per Agent through `PUT/DELETE /agents/<id>/secrets/<NAME>`; no API returns a value. Deleting the Agent
  deletes its secrets. A secret overrides a setting of the same name.
- Delivery is fixed per sandbox start, like the kit. Firecracker: a fresh read-only ext4 drive (`vde`) holding
  `env` and `config/`, built per start and **unlinked on the host as soon as the VMM holds it open**. Guest
  init mounts it under `/run` (outside the session root), appends `env` to the projection the daemon reads
  once and unlinks, and — only when the Agent has files — passes `-config-dir`, which the daemon binds
  read-only at `/agent/config`, and sets `XDG_CONFIG_HOME` there. Docker (development): the variables go in
  the token directory (read once, unlinked), files in a per-Session bind removed on stop.
- Secret values are replaced by `[secret:NAME]` in tool results (text and details) before pi records them,
  so the model, the transcript and the browser's tool output never carry them.

**Why this shape.** The transport is the identity (core-principles §7): a value that is only ever written into
one Agent's sandboxes cannot be read from another Agent's, whatever the shared CLI does. Per-start delivery
instead of live updates keeps the guest free of any channel back to the control plane. Read-only
`/agent/config` stops one Session from changing what the Agent's other Sessions see. Setting
`XDG_CONFIG_HOME` only when files exist avoids breaking tools that write their own config when the Agent
configures none.

**Limits, stated plainly.** `[A]` Redaction is hygiene, not a boundary: an Agent's code holds its secrets
(core-principles §4), so anyone allowed to use the Agent can make it encode and reveal them; the model's own
streamed text is not filtered, and values shorter than 6 characters are refused rather than redacted badly.
Credentials that must never enter a sandbox need the injection half (B). `secrets.json` is in the state
directory, so backups carry it: the backup destination must be as protected as the host. A changed setting or
secret reaches a running Session only after its next start (sleep/wake).

**Evidence** (`[V]`, 2026-10-03): unit 24/24 (settings validation, reserved names, path escapes, secret store,
redaction scoped to its Agent, malformed file refused). `make e2e` on Docker (macOS) and Firecracker
(omarchy, `EGRESS_FAKE_IP_CIDR=198.18.0.0/15`): two Agents with the same tool and different settings each see
only their own variables and `/agent/config/mytool/config.toml`; the second Agent does not have the first's
secret; `/agent/config` is not writable; the config mount is absent from the session root; on Firecracker the
image no longer exists on the host after boot; a member cannot set secrets and sees no settings or secret
names; the admin listing has names and no values; a tool call that echoes the secret reaches the model, the
transcript and `/history` as `[secret:MYTOOL_TOKEN]`; deleting the Agent removes its secrets. Live: the
omarchy service restarted on this build, an existing Session woke with the new init and no config image left
on the host.

**Next (B).** Host-side header injection by the egress proxy for configured API hosts — built as #85.

---

## 85. Injected credentials: the egress proxy adds them for exact hosts; the sandbox never holds them — ACCEPTED

**Context.** Boss chose "both" for secret delivery (#83): projection (#84) for tools that must read a value,
and host-side injection for credentials the Agent should be able to use but never read.

**Decision.**
- A secret may carry `inject: {host, header, prefix?}`. Such a secret is never projected. The Agent's
  per-Session egress proxy (Firecracker) receives the injections at sandbox start, fixed for that start.
- For a `CONNECT` to exactly that host (no subdomains) that has passed the allowlist and public-address
  checks, the proxy answers 200, terminates TLS with a leaf for that host, and parses HTTP/1.1. Each request
  must carry `Host` equal to the checked name (else 421 and an audit entry); hop-by-hop headers are dropped;
  the header is set, overriding any tenant value; the request goes over a **verified** TLS connection
  (`servername` = the host) to the **address that was checked**. The audit log records method, path without
  the query, status and the header name, never the value.
- One egress CA per install, created on first use at `<state>/egress-ca/` (key 0600). **Reversal of the
  "per-Agent CA" wording in #83/#84:** a per-Agent CA buys nothing — the key never leaves the host, so a
  second CA isolates nothing an attacker could reach, and only Agents with injections trust it at all.
- Trust is delivered only to sandboxes of Agents with at least one injection: the config drive carries
  `trust-ca.pem`; the daemon's new `-trust-ca` writes system roots + CA to `/agent/trust/ca-bundle.pem`
  (root-owned, in the root-owned tmpfs root), and `SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`, `CURL_CA_BUNDLE`,
  `NODE_EXTRA_CA_CERTS`, `PIP_CERT`, `GIT_SSL_CAINFO` point at it (reserved names). The system prompt tells
  the model which hosts are authenticated for it.
- Injected values are also redacted from tool output, because an API may echo a request header.
- Docker (development) has no egress proxy and therefore cannot inject; there such secrets do nothing.

**Why.** core-principles §4: credentials that must not reach tenant code are held by trusted platform
components. Terminating TLS only for configured hosts keeps every other connection end to end, and pinning
`Host` plus dialling the checked address prevents one injected tunnel from carrying the credential to a
different virtual host or a rebinding answer.

**Limits.** `[A]` The Agent can still *use* the credential against that host however it likes (that is the
point), so the host's own scoping of the key is the remaining control. HTTP/1.1 only: WebSocket upgrades to an
injected host are dropped. Responses idle for more than 120 s are cut. The CA key is in the state directory,
so backups carry it, like `secrets.json`.

**Evidence** (`[V]`, 2026-10-04): unit 27/27, including a local upstream behind the proxy: the tenant's forged
header is replaced by the injected value, the query reaches upstream but not the audit log, a `Host` for
another name gets 421, a client not trusting the CA refuses the proxy's certificate, an upstream certificate
for the wrong name yields 502. A defect found on the way: `http.request({createConnection, agent: false})`
ignores `createConnection` and dials by name — it would have bypassed the checked address; `agent` is now
omitted, and the address is asserted in the test. `make e2e` on Firecracker (omarchy): an Agent with
`pypi.org` injected — the value is absent from the sandbox environment; the bundle is root-owned and not
writable; Python `requests` (strict X.509 verification) and curl both get 200 from pypi.org through the
proxy; curl shows the platform CA as the issuer for pypi.org and the real issuer for docs.python.org; the
audit log has the `inject` entry with status 200 and no value. Docker e2e still passes (section skipped).
Live service restarted on this build; an existing Session woke normally; no CA is created until an
injection exists.

---

## 86. Internal endpoints: admin-approved host:port over plain TCP, brokered like HTTPS — ACCEPTED

**Context.** Data analysis is the first use case, and company data lives in databases and intranet services:
private addresses, non-443 ports, protocols that do not speak HTTP CONNECT. #74's egress allowed only
`CONNECT host:443` to public addresses, so `psql` in the analysis kit could reach nothing real.

**Decision.**
- An Agent version carries `endpoints`: up to 20 exact `host:port` entries (lowercase hostname, single-label
  allowed, or an IPv4 literal; ≤20 distinct hosts). Admin-edited, versioned, read **live** by the host proxy.
- The host proxy admits `CONNECT host:port` when it is exactly on the list: any port, private and tailnet
  addresses allowed — but never loopback, unspecified, link-local (cloud metadata), multicast/reserved, or any
  address on the platform host's own interfaces (checked per decision). It dials the address it checked, and
  the audit entry carries `"endpoint": true`. Everything not listed keeps #74's rules.
- In the guest (no network device), each endpoint host gets a loopback alias (127.0.0.10, .11, …).
  `egressfwd -endpoints` listens on `alias:port` and opens every accepted connection with a CONNECT to the same
  host proxy, then pipes raw bytes (reading the proxy's reply unbuffered, so a server that speaks first —
  MySQL — loses nothing). Init binds a generated `/etc/hosts` mapping names to aliases, which the daemon's
  recursive read-only bind of `/etc` carries into the session root; `psql -h db.corp.internal` and TLS name
  checks work unchanged. IPv4-literal endpoints are reached at their alias, which the system prompt states.
- Guest listeners and names are fixed per start; removal applies to the next connection at once (the listener
  still accepts, then closes on the proxy's 403). Credentials go through #84 (variables or config files such
  as `.pgpass` via `PGPASSFILE`).
- Docker (development) has direct networking; there the list is only described to the model.

**Why.** core-principles §4: the exception is still brokered — the decision stays in the host proxy, the guest
line is a request, not a permission, and the platform host's own listeners are never reachable whatever an
admin writes. The alias + hosts design was chosen over teaching the model proxy tricks because it makes
unmodified database clients work.

**Limits.** `[A]` IPv4 and hostnames only (no IPv6 literals); TCP only (no UDP); a refused endpoint shows
the client a closed connection, with the reason only in the host audit log. A listed endpoint is fully
reachable by the Agent's code — the database account's own permissions are the remaining control.

**Evidence** (`[V]`, 2026-10-06): unit 29/29 — endpoint parsing (a port-group bug that accepted `db:0` was
caught here), decide for listed/unlisted ports and addresses, loopback, link-local and the host's own address
refused even when listed, tailnet allowed; a raw-TCP tunnel with a server-speaks-first stand-in, and live
removal. `make e2e` on Firecracker (omarchy): with a test hook standing in for a private network,
`warehouse.e2e.internal:5432` works by name (`/etc/hosts` → 127.0.0.10) and `10.99.0.8:3306` via its alias, both
receiving the server's greeting before sending; an unlisted port has no listener; an unlisted address and the
platform's own port get 403; an endpoint resolving to the host's own interface is denied and audited; removing
the endpoint takes effect without a restart. Docker e2e passes.

**A defect this run exposed in #85, fixed.** The e2e refused the injection leaf as "certificate is not yet
valid": the guest clock can trail the host by a moment and the leaf is minted right before use (it passed two
days earlier by luck). CA and leaf are now backdated a day via `openssl ca -startdate`, the one notBefore control
both OpenSSL 3 and LibreSSL accept; a unit test asserts the backdate.

---

## 87. The runtime moves to pi 1.0: pi-ai + pi-durable; one durable Harness per Session — ACCEPTED

**Context.** pi 1.0 (2026-10-01) removed the experimental harness from `pi-agent-core` -- `AgentHarness`,
sessions and their storage, compaction, skills, system-prompt helpers -- and moved durable sessions to the
new, experimental `@earendil-works/pi-durable`. Staying on 0.80.10 was possible; Boss chose to migrate now,
to delete the existing Sessions rather than convert their history, and to drop the stage spike CLIs while
keeping their checks as tests.

**Decision.**
- Dependencies: `pi-ai` 1.0.4, `pi-durable` 1.0.4, `chord` 1.0.4, exact pins; `pi-agent-core` removed.
- Each Session is one pi-durable `Harness` over a JSONL store on the host (`<state>/transcripts/<id>/`)
  with one root conversation. Committed before shown; on restart the platform resumes an interrupted run.
  A tool call cut mid-execution is reported to the model as interrupted -- never replayed (no tool here is
  declared replay-safe). Closing a Session closes the harness first, which aborts in-flight work without
  recording an outcome.
- The sandbox is the harness's `env`, built per use by waking the Session's VM (capacity rules unchanged).
- `VsockExecutionEnv` implements pi-durable's `ExecutionEnv`. New daemon RPCs: `ReadRange` (with inode),
  `Rename`, `Truncate`, `Flush`; `Exec` gains `argv`, `no_inherit_env` and a millisecond timeout. Line
  scans, text-line readers and directory paging run host-side with pi's own `LineScanner`/`StreamDecoder`,
  so results match the reference implementation byte for byte. The daemon stays stateless.
- Tools: pi-durable's read/write/edit/bash; kit manifests become `defineTool`s whose exec binding is an
  argv -- no shell string and no quoting any more. Prompt: sections (base, network, endpoints, injected
  hosts, the Agent's live prompt, skills via the platform's own small loader). Path policy: a `beforeTool`
  hook. Redaction (#84): every tool is wrapped so streamed output passes a redactor that holds back a tail
  long enough that no secret can be split across chunks unseen -- pi-durable commits running output to
  storage, so final-result redaction alone would not do -- plus an `afterTool` hook for the final result.
- Compaction is pi-durable's (background and blocking thresholds); the hand-rolled ratio-scaled one is gone.
- Removed: `agent.ts`, `console.ts`, `mux.ts`, `latency.ts`, `policy-check.ts`, `manifest-check.ts`,
  `conformance.ts`, `tools.ts`, `transcript-fs.ts`, `control-plane-env.ts`. Their checks now live in unit
  tests (path policy, manifests, redaction, skills) and in pi-durable's env conformance suite, run against a
  real sandbox as part of `make e2e`.

**Why.** pi-durable brings what the platform was hand-building or lacked: crash-durable turns, usage and
cost per model (`pi.usage`, now on `/state`, the basis for quotas), compaction that does not stall on dense
text, and a contract with a published conformance suite. The trust boundaries are unchanged: conversation
storage on the host, every file and process operation through the per-Session daemon, the sandbox never
holds a transcript (core-principles §8).

**Limits and named deviations.** `[A]` pi-durable is experimental and broke compatibility within 1.0.x
patch releases; exact pins plus `make test e2e` on every bump are the control. Conformance: `watch` is
not supported (9 cases skipped by name), and a `BinaryReader` refuses a renamed file instead of following
it (1 case), because following needs a handle held in the daemon between calls. The removed `mux` was the
only regression gate on per-Session memory cost (decision #1); it has no replacement yet.

**Evidence** (`[V]`, 2026-10-06/07): unit 43/43. pi-durable env conformance against a real sandbox: Docker
(macOS) and Firecracker (omarchy) 14 pass, 10 skipped as named, 0 fail -- after fixing directory paging to
skip entries removed during enumeration. `make e2e` passes on both engines, including two new checks: a
`read` of `/etc/passwd` in a real turn is blocked by the hook and the file is never read; a platform closed
while `bash` runs resumes the turn after restart, reports the cut call as interrupted and finishes. Two
defects found on the way: compaction entries arrive as `message_end`, not `entry_appended`; and an e2e that
closed before the tool's intent was committed only proved the call ran later. Live on omarchy: a temporary
instance and then the service ran gpt-6-astra end to end (pi tools, kit tools, egress, usage accounting);
old Sessions were deleted through the old service's API after a verified backup.

---

## 88. Per-Agent reference files at /agent/data — ACCEPTED

**Decision.** Admins attach files to an Agent (`PUT/DELETE /agents/<id>/data/<name>`, Agents panel). They live
on the host in `<state>/agent-data/<id>/` (flat; one visible path component per name, any script) and reach
every Session of that Agent read-only at `/agent/data`, fixed per sandbox start. Firecracker builds one ext4
per Agent content version (`<sandboxes>/.agent-data/<id>-<version>.ext4`), attached read-only as `vdf` and
shared by that Agent's VMs; an older version is unlinked once a newer exists (running VMs keep their open
file). Docker binds the directory read-only. The model gets the file list in the prompt. Limits: 500 MB per
file, 2 GB per Agent (`AGENT_DATA_FILE_MB`, `AGENT_DATA_AGENT_MB`); a refused upload is drained so the client
reads the refusal instead of a reset. Deleting the Agent deletes its files and images.

**Why.** Datasets and glossaries are Agent configuration, not Session state: control-plane content delivered
read-only (core-principles §1), so no Session can change what the Agent's other Sessions read. The 64 KiB
config files of #84 cannot carry them.

**Evidence** (`[V]`, 2026-10-07): unit (names, limits, atomic replace, versioning); e2e on Docker and
Firecracker -- members refused; per-file and per-Agent limits; byte-exact binary; read-only; named in the
prompt; absent from another Agent; a deletion visible to the next start. A defect found on Firecracker: mkfs's
`lost+found` appeared in `/agent/data` (and `/skills`); removed with `debugfs` after mkfs.

## 89. Admin-authored kits — ACCEPTED

**Decision.** Besides the built-in kits in the repository, admins author kits in the shell's Kits panel
(`GET/PUT/DELETE /kits/<name>`), stored in `<state>/kits/<name>/{tools,skills}`. `KitStore.save` validates the
whole kit in a scratch directory with the runtime's own loaders (manifests: data only, argv bindings, no
shadowing of platform tools; skills: frontmatter) and swaps it in atomically, so a kit on disk always loads.
Text files only, at most 100 files / 256 KiB each / 2 MiB in all; a built-in kit is read-only (copy it to
start); a kit in use by an Agent cannot be deleted. Sessions re-read their kit at every sandbox start, so an
edit applies at the next start or Reload.

**Why.** Adding a tool no longer needs a code change and a deploy. Nothing an admin writes executes on the
host: a manifest is data, and what it runs, runs in the sandbox through argv (decision #7, #87).

**Limits.** `[A]` Kits are not versioned with the Agent: an edit changes every Agent using the kit from its
next start. Scripts are not executable files; manifests invoke them through an interpreter.

**Evidence** (`[V]`, 2026-10-07): unit (path rules, every refusal with its reason, a refused save leaves the
kit intact, restart survival); e2e on both engines (members refused; invalid, shadowing and escaping kits
refused; a custom tool runs in the sandbox with a hostile argument as one argv element; an edit applies to the
next session; delete refused while used); browser check of the panel.

## 90. Operator health: monitor, webhook alerts, unclean-exit and unit-failure alerts — ACCEPTED

**Decision.** An in-process monitor evaluates every minute and announces each issue once when it starts
(or escalates) and once when it clears: free space under the state directory (warn < 15%, critical < 5%),
3+ sandbox start failures or model errors within 15 minutes, Sessions not restored at startup, and the newest
backup older than 26 hours (where backups are made). A marker file reports a restart after an unclean exit;
systemd `OnFailure=` runs `deploy/alert.sh` when the service gives up restarting or a backup fails.
Notifications go to `ALERT_WEBHOOK_URL` (`ALERT_WEBHOOK_KIND` feishu | wecom | slack | generic); without it
they are logged and shown to admins as a badge (`GET /health`). `GET /healthz` needs no credentials and
returns only `{ok, issues}` (503 on a critical issue) for an external uptime check.

**Why.** Until now a crash loop, a full disk or a failing backup were visible only to someone reading the
journal. Alerts carry conditions that need a person, not metrics.

**Limits.** `[U]` No webhook is configured on omarchy yet (Boss to choose the channel), so alerts are
currently journal + badge only. The process cannot report its own death while dead; the marker reports it
at the next start, and systemd covers a restart loop.

**Evidence** (`[V]`, 2026-10-07): unit (receiver formats; raise once, escalate, resolve; burst windows;
backup missing/stale/fresh; a real HTTP receiver; the marker); e2e (`/healthz` unauthenticated and minimal,
`/health` admin-only). Live on omarchy: units reinstalled with `OnFailure=`, `alert.sh` run through the
template unit, `/healthz` 200; the service SIGKILLed and restarted by systemd announced the unclean exit.

---

## 91. Remote MCP servers per Agent, called from the platform host (option B) — ACCEPTED

**Context.** Boss chose the host-side remote client (B) over stdio servers inside the sandbox (A) for now:
B delivers the SaaS and intranet MCP servers in a day with credentials kept on the host; A (isolation of
third-party server code, local servers such as browsers) stays open for when a local server is needed.

**Decision.**
- An Agent version carries `mcp: [{name, url, allow?}]` (≤10; lowercase names; http(s) URLs without
  credentials; optional allow list of the server's tool names). Tools appear as `<server>__<tool>`, described
  `[MCP <server>] …`; a prompt section names each server and says which are unreachable.
- `McpHub` (official TypeScript SDK 1.32.1, exact pin) keeps one Streamable HTTP connection per Agent and
  server, shared by that Agent's Sessions, never across Agents; tool lists are cached 5 minutes. Sessions
  fetch them in the background at creation and (bounded to 15 s) at each sandbox start.
- Credentials reuse #85: an injected secret of the Agent whose host is the server's host becomes a request
  header, read per request; it never reaches a sandbox or the model and is redacted from results. Inject
  hosts may now also be single-label names or IPv4 literals (intranet servers); the egress proxy path is
  unaffected because it never admits IP literals.
- **A new egress path, with its own controls**, since it does not pass the sandbox proxy: URLs are set by
  admins only; every connection resolves through a checking lookup in an undici dispatcher that refuses
  loopback, link-local, multicast, unspecified and the host's own addresses and connects to the checked
  address; IP-literal URLs are checked before use; requests may not leave the configured origin and
  redirects are not followed (`redirect: "manual"`). Every call is logged with Agent, server, tool, outcome
  and duration (no arguments).
- The path policy does not apply to MCP tools: their `path` arguments name remote resources.
- Admin API `GET /agents/<id>/mcp` (fresh inspection) and an Agents-panel field with a Check button.

**Limits.** `[A]` A server's tool descriptions and results are text the model reads: allow lists and the
Check view are the review step, and the prompt section calls results data, not instructions. Remote tools
cannot touch the workspace; the model writes their results to files itself. No OAuth flows: a server needing
OAuth is configured with a token as an injected secret.

**Evidence** (`[V]`, 2026-10-09): unit 55/55 -- against a real Streamable HTTP server: listing with the allow
list, calls, the header injected for one Agent and absent for another, loopback/metadata refused by default,
a redirect not followed, an unreachable server reported as state. `make e2e` on Docker and Firecracker:
validation, member refused, only allowed tools offered to the model, a remote `path` not policed, the
credential delivered and its echo redacted, absent from the conversation store and from another Agent.
Live on omarchy: DeepWiki's public MCP server listed three tools, and gpt-6-astra answered a question about
the MCP TypeScript SDK through `deepwiki__ask_wiki_question` (10.6 s) with a sourced answer.

---

## Open

| # | Decision | Blocks |
|---|---|---|
| ~~O1~~ | ~~sandbox engine~~ | **closed by #15** |
| ~~O2~~ | ~~runtime per-session taint state~~ | **closed by #14** |
| ~~O3~~ | ~~base image / config drift on resume~~ | **closed by #13** |
| O4 | Expiry UX: warning, pinning | product |
| O5 | Session rate (sessions/agent/week) | GC and storage sizing only — deferred by Boss |
| **O7** | **May a shared dependency layer be DAX/virtio-pmem-mapped into all 2000 microVMs?** `[V]` Firecracker's own docs discourage sharing a pmem backing file across VMs as *"a side channel by an attacker inside the microVM"* — under exactly our threat model. But DAX is **the only escape from duplicated guest page cache**, which [specs/sandbox-engine.md](specs/sandbox-engine.md) §4.4 identifies as the dominant memory cost. Acceptable **if and only if** the layer is genuinely public content (public npm/PyPI). Must be an explicit written decision, and it breaks Tier-3 dev parity (no macOS equivalent). | the memory budget |
| ~~O9~~ | ~~Should the RPC path deny pseudo-filesystems (`/proc`, `/sys`) now that the root is `/`?~~ | **closed by #23** — accepted (option a), but with the stated reasoning **corrected**: a tool-layer path policy cannot police `/proc`, because `bash` reaches it too. The controls that do the work are one-VM-per-session and the new rule that the guest holds nothing worth reading. |
| **O10** | **The daemon's RPC endpoint is reachable from tenant code.** `[V]` Measured over both transports: `nc -z 127.0.0.1 9090` from `Shell.exec` as uid 65534 in the rig, and a guest-local `AF_VSOCK` connect to a `VMADDR_CID_ANY` listener (`TestVsockLoopbackReachability`, REACHABLE as uid 65534) — so the production transport has the same property. **Partially closed by #24:** a per-session token now gates every method, the isolated daemon refuses to boot without one, and the token's secrecy rests on a root-only file that is unlinked before `pivot_root`. **Still open, and the token is explicitly not the answer** (#2: authentication is not a boundary): **option (a), no in-guest listener at all** — the daemon dials out at boot and serves over that one connection, so the endpoint does not exist. Deferred because `vsock://` is not implemented yet (`listenOn` speaks `tcp://` and `unix://`), and this is a change to that transport. `[V]` **Option (c), seccomp-deny `AF_VSOCK` for tenant children, is proven to work by the rig itself** — Docker's default profile returns EPERM for `socket(AF_VSOCK)`, which is why the measurement needed `seccomp=unconfined`; in Go it costs another re-exec stage. | the `vsock://` transport |
| ~~O11~~ | ~~Reopen `hidepid=2` on its own~~ | **closed by #24** — adopted. Measured: `/proc/1/environ` becomes ENOENT for the tenant instead of EACCES, the tenant keeps its own process, and `/proc/{cpuinfo,meminfo,stat}` stay readable. The cost recorded when it was rejected belonged to `subset=pid`, which stays rejected on its own reason. |
| **O8** | **The escalation path if "no virtio-fs, ever" (#17) breaks under product pressure for host-directory sharing.** Decide now — **there is no safe host-side path-resolution implementation available to copy.** | #17's durability |
| ~~O6~~ | ~~skills single-file or multi-file~~ | **closed: multi-file with executable scripts — see the 5.4 revision** |
