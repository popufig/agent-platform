# Spec: sandbox lifecycle — hibernate and hydrate

## Decision #67 physical integration complete — 2026-09-16

`[V]` Boss accepted dedicated Session-local lifecycle and recovery parents, full
ordinary functionality, Fleet isolation and no Stage-8/9 behavior pull-forward. The
previous no-new-table scope gate is closed. Decision #67 is the scope authority;
`../research/stage-04-session-local-parent-contract-20260915.md` tracks the exact
integration work and evidence. Earlier closed-owner matrices in this document are
predecessor contracts to be explicitly extended by that cut, not a reason to impersonate
a Fleet claim or omit ordinary restore/retirement.

`[V]` Stage4's complete physical parent/lease/recovery/transaction generation is
frozen and implemented at annex SHA-256
`eb105305f987f7a5ea2f52e73ec8ea343ec110e9ea3cb036412306787681f643`.
Exact receipt: `../reviews/internal-alpha/execution-stage-04-completion-20260916.md`.
It records formal RED/GREEN, full dual-driver/aggregate/audit evidence and limits.
Stage8/9 external operations remain unimplemented by this cut; SQL observations
are synthetic. The earlier reviewed version is preserved in the exact context
snapshot `../research/stage-04-reviewed-context-before-completion-20260916.json`.

Evidence markers as in [AGENTS.md](../../AGENTS.md). Line references checked against pi HEAD
`c8c3cd499f4d`, `@earendil-works/pi-agent-core` 0.80.10.

---

## 0. The finding that settles the capture strategy

**A full VM snapshot is disqualified as the durable tier — on correctness, not cost.**

`[V]` From Firecracker's own documentation (`docs/snapshotting/`, main, fetched 2026-07-29):

> **K1 — version lock.** *"Snapshots must be resumed on a software and hardware configuration which is
> identical to what they were generated on."* You cannot freeze the Firecracker version, host kernel,
> CPU model and MSR config for 30 days across a fleet you are also patching. **The first security patch
> invalidates every snapshot older than it. The 30-day guarantee and the snapshot mechanism are
> mutually exclusive.** This alone ends the debate.

> **K2 — entropy.** *"Without a strong mechanism that enables users to guarantee that unique things stay
> unique across snapshot restores, we consider resuming execution from the same state more than once
> insecure."* VMGenID reseeds the guest CSPRNG but *"leaves a race window between resuming vCPUs and
> Linux CSPRNG getting successfully re-seeded."*

> **K3 — stale world model.** Open FDs survive but may point at inodes a rebuilt base image replaced
> (silent wrong-file reads). TCP: *"It is also not guaranteed that the state of the network connections
> survives"* — the guest believes sockets are ESTABLISHED; peers forgot 30 days ago, so reads block
> forever instead of erroring. DNS: 30-day-stale A records point at someone else's host. Clock: the
> guest wall-clock *"continues from the moment of the snapshot creation"*, so every guest-side timeout,
> cache TTL and JWT `exp` is wrong by the hibernation duration.

**Therefore: the CAS delta is the source of truth. A VM snapshot is only ever a host-local cache that
may be discarded at any moment without loss.**

`[V]` Three corrections to a first-round draft that cherry-picked against Firecracker — stated so we
are not caught out:
1. aarch64 VMGenID mitigation **is** available; it needs an upstream commit backported into the 6.1
   guest kernel, which Firecracker's own CI does. Write it as an ops requirement, not an impossibility.
2. x86_64 host-side clock correction **exists** (kvm-clock + host Linux ≥ 5.16, `LoadSnapshot` with
   `clock_realtime: true`). So the 45-minute WARM window is not load-bearing for clocks — only for
   TCP/DNS staleness and version drift.
3. A documented cross-version restore path exists (single kernel hop, three Intel `.metal` types,
   identical hardware, explicitly "not recommended for production", silent on binary version drift).
   **Falsification condition, restated:** this conclusion flips when that constraint is relaxed to
   cover *Firecracker binary version drift plus cross-hardware restore*, as a guarantee rather than a
   compatibility note.

**What CAS-delta honestly loses:** a running dev server (the command that started it is already a tool
call in the transcript — let the agent re-issue it; cost is one wasted turn); warmed caches
(irrelevant, hundreds of ms); an interactive REPL (**there is none today** — `Shell.exec` is one-shot);
and cwd + agent-set env — **publish those as bounded fields on the control-plane Session authority row, not
the filesystem delta** (see §2 for why persisting agent-set env is not a contradiction of decision #23's
"never env").
The earlier 200-byte figure was only a typical-state estimate; the accepted safety bound is 65,536 bytes for
agent env plus 4,096 bytes for cwd.

---

## 1. State machine

```text
NEW     -> RESTORING -> HOT
WARM    -> RESTORING -> HOT
COLD    -> RESTORING -> HOT
EXPIRED -> RESTORING -> HOT
FAILED  -> RESTORING -> HOT  # trusted recovery only
HOT     -> CAPTURING -> WARM
                    \-> COLD
WARM    -> COLD
COLD    -> EXPIRED

An explicitly classified loss of every honest stable execution state may enter FAILED.
ARCHIVED is product Session status and is not a node in this execution state machine.
```

The closed execution labels are exactly `NEW`, `RESTORING`, `HOT`, `WARM`, `CAPTURING`, `COLD`, `EXPIRED`,
and `FAILED`. `NEW`, `WARM`, `COLD`, and `EXPIRED` all enter compute through `RESTORING`; `FAILED` may do so
only through trusted recovery. `WARM` may instead discard its local optimization to become `COLD`.
`ABSENT`, `PRESENT`, and Workspace `EXPIRED` describe Workspace durability,
not Session execution. Alpha may omit WARM transitions, but the shared v12 schema retains the label.

`FAILED` is written only when reconciliation can no longer truthfully retain `NEW`, `HOT`, `WARM`, `COLD`,
or `EXPIRED` and the closed purpose/reason matrix admits the edge. Initially only lazy-start recovery may
enter it. A failed restore, capture, startup, or cleanup attempt remains typed on its retained operation row
and does not automatically terminalize the Session. Leaving `FAILED` requires an explicit trusted recovery
protocol; ordinary ingress cannot reinterpret it as healthy.

`ARCHIVED` exists only as `platform_sessions.status`. Archive requires a quiescent execution row and changes
no lifecycle, route, Transcript, Workspace, cwd, or environment authority. All later Turn, Admin, and route
admissions check product status `ACTIVE` in their own authority transaction. The archive transaction locks
the actual `platform_authority_state(singleton = 1)` row before the Session and, for the Internal Alpha,
rejects while any
fleet scope claim is RUNNING. The current schema has no structural affected-Session relation, so it does not
pretend to provide targeted concurrency; that requires a future atomically frozen old-plus-target membership
table. Archive cannot cross the old-retired/new-not-yet-intended rotate window; no informal second admission
row exists.

| Transition | Trigger | Actions, strictly ordered | Latency |
|---|---|---|---|
| NEW→RESTORING | **first sandbox-bound tool call** (lazy — never at Session creation) | under the current Turn, atomically persist its `SESSION_LAZY` child, exact source/config/context, one-member INTENDED batch, and prepared route before external work | — |
| WARM→RESTORING | inbound sandbox-bound work | use the same current-Turn child and persist the exact compatible local-snapshot identity plus current Workspace/context/config before creating compute | 3.2 ms historical estimate, not an Alpha gate |
| COLD→RESTORING | inbound sandbox-bound work | use the same current-Turn child and persist the exact current Workspace version/manifest, context, image/config, and prepared route before hydration | — |
| EXPIRED→RESTORING | inbound sandbox-bound work | use the same current-Turn child and persist a clean-filesystem one-member startup with retained Transcript and current config/image | — |
| FAILED→RESTORING | trusted recovery proves an exact recoverable source | persist the takeover-capable recovery intent, prepared route, complete typed evidence refs, and selected sealed reconciliation aggregate under the same Session CAS; ordinary ingress cannot take this edge | — |
| RESTORING→HOT | exact restore owner succeeds | restore shared base; mount the dependency layer; hydrate the exact bundle or clean Workspace selected by the retained source state; authenticate Health; publish the route and terminal operation together | NEW/EXPIRED: 3.2 ms + layer mount historical estimate; COLD: **2 s p50 / 18 s p99** historical target, neither an Alpha gate |
| HOT→CAPTURING | `T_hot` idle, forced eviction, or explicit hibernate; suppressed mid-Turn | close new work as required and persist the exact capture owner/input before reading Workspace bytes | — |
| CAPTURING→WARM | durable bundle publication succeeds and the compatible local-snapshot optimization is retained | publish the fenced Workspace/context checkpoint; write the Firecracker snapshot to local NVMe best-effort; destroy VM; release the harness | walk+hash ~0.21 s **+ upload**, plus snapshot work |
| CAPTURING→COLD | durable publication succeeds without retaining a compatible local snapshot | publish the fenced Workspace/context checkpoint; destroy VM; release the harness | walk+hash ~0.21 s **+ upload** |
| HOT/CAPTURING→COLD (compute loss, #65) | exact attributed COMPUTE_LOST retirement and honest last durable source | retain unchanged Workspace/Transcript/context; prove terminal cleanup; detach route under exact claim authority; do not claim capture or unpublished-state durability | no latency credit |
| WARM→COLD | `T_warm` = 45 min, **or** host drain, **or** Firecracker / host-kernel / base-image-digest change, **or** disk pressure | delete the local snapshot. **Zero data movement.** | 0 ms |
| COLD→EXPIRED | 30 d since last use | Alpha: fenced Admin transaction clears the current manifest pointer, marks Workspace `EXPIRED`, and moves the former current candidate to `ORPHANED`; production GC shape remains `[U]` | — |

If RESTORING or CAPTURING fails while its retained source remains honest, reconciliation returns to that
recorded stable source (`NEW`, `WARM`, `COLD`, `EXPIRED`, or `HOT`) and terminalizes the failed operation. The
first Alpha may enter Session `FAILED` only from `RESTORING` when the exact
`SESSION_LAZY_RECOVERY` Admin proves `SESSION_LAZY_NO_HONEST_SOURCE` with its complete typed evidence set.
Every other no-stable-source theory remains a typed blocker until a future purpose-specific matrix is
accepted. These recovery edges require the same owner and row-version CAS; they are not generic
caller-selected transitions.

The legal edge set is closed: `NEW | WARM | COLD | EXPIRED -> RESTORING`, trusted
`FAILED -> RESTORING`, `RESTORING -> HOT`, `HOT -> CAPTURING`, `CAPTURING -> WARM | COLD`, `WARM -> COLD`,
and `COLD -> EXPIRED`, plus Decision #65's exact unchanged-checkpoint `HOT | CAPTURING -> COLD`
compute-loss settlement, the exact failure returns and the one declared lazy
`RESTORING -> FAILED` edge above. Any other edge is invalid. Entering or leaving `FAILED` additionally changes
the Session's `last_lifecycle_reconciliation_id` to the exact sealed aggregate whose bidirectional typed-ref
check proves that boundary. Its domain-separated canonical digest covers the immutable boundary header and
every ref in closed kind/BINARY-key order. Entry refs are terminal reconciliation evidence; the trusted exit
aggregate instead proves the still-RUNNING recovery owner and initial non-current INTENDED/RESTORE graph before
external work. Other updates retain that selector.

Route pointers have a closed shape. Stable `NEW`, `WARM`, `COLD`, and `EXPIRED` have neither prepared nor
current route. `RESTORING` has one non-null prepared route and no current route. `HOT` and `CAPTURING` have
one exact current route/generation and no prepared route. On an honest RESTORING failure, reconciliation
terminalizes/cleans its prepared attempt, clears that pointer, and returns to the retained source shape; on
an honest CAPTURING failure it retains the exact current route and returns to `HOT`. `FAILED` has only one
closed pointer shape: both prepared and current pointers are null. Entering it therefore requires exact
attribution/reconciliation of any external compute plus pointer cleanup in the same proved transition. If
ownership or cleanup is still uncertain, the Session remains in its retained transition state with a typed
recovery blocker; uncertainty is not permission to label it `FAILED`. A route birth, activation, cleanup, or
failure cannot produce a lifecycle/pointer combination outside this matrix.

Ownership is closed as well. Lazy `NEW | WARM | COLD | EXPIRED -> RESTORING` is owned by the exact current
Turn plus its retained `SESSION_LAZY` child; the child is not an Admin. Its complete one-member activation
atomically performs `RESTORING -> HOT`, prepared-to-current publication, route attachment to that Turn, and
child terminalization. `FAILED -> RESTORING` is owned only by a no-Turn trusted EXCLUSIVE Admin.
`HOT -> CAPTURING` begins only after any Turn is terminal and is owned by an EXCLUSIVE lifecycle Admin. A
failed/nonterminal lazy child cannot be abandoned. Turn abort/crash first terminalizes the Turn and changes
the child to `RECOVERY_REQUIRED` in the same transaction, while retaining RESTORING/prepared authority. That
exact child is a durable blocker during the permitted ownerless interval; a later independent trusted claim
creates an EXCLUSIVE `SESSION_LAZY_RECOVERY` Admin and changes it to `RECOVERING`. The Admin returns to the
retained source or publishes exact FAILED reconciliation. Thus every committed RESTORING shape is accounted
for by exactly one of the four original disjoint owners/blockers or the Decision-#65 Fleet family below:
the current Turn plus its `RUNNING` lazy child; the
ownerless retained `RECOVERY_REQUIRED` lazy child; the current `SESSION_LAZY_RECOVERY` Admin plus the lazy
child in `RECOVERING` and its selected recovery row in `RUNNING`; or, after a selected
`FAILED -> RESTORING` boundary, the current trusted `RESTORE`
Admin plus a `RUNNING` `platform_session_lifecycle_recovery_operations` row and no lazy child. No committed
state has a Turn and Admin together, two of these arms together, or a waiting drain.

`[V]` Decision #65 accepts the complete derived Fleet transition blocker from
`../research/stage-04-claim-purpose-parent-scope-successor-20260910.md` §10 A1–A4. An exact retained
Fleet member/G/startup-or-retirement/common-child/RUNNING-claim graph accounts for
RESTORING/prepared and CAPTURING/current-DRAINING intervals. No mutation plus OPEN is legal only
with that complete blocker (or the original lazy exception); it grants no generic write authority.
Ordinary/Turn admission and lazy/FAILED overlap reject. Expired/stale claim evidence can retain the
blocker, but only the existing claim recovery restores executable authority.

`[V]` Per-member RESTORE succeeds with W SUCCEEDED/startup INTENDED; STARTUP succeeds at HEALTHY.
Each clears its owner into the exact blocker. Whole-batch activation is separately authorized by
the current scope claim and complete successful member provenance, in one all-or-none transaction,
not a new mutation or partial activation. Capture success and completed per-route cleanup likewise
retain their exact blockers until retirement or complete honest source restoration. Complete drain
retirement/claim release requires every member, never just one successful Admin.

`[V]` Compute loss permits only the new attributed unchanged-durable-checkpoint COLD edge, with no
Workspace advance or fabricated capture. Existing retirement loss evidence and exact source/context
are mandatory; if absent, retain the blocker. Dedicated `platform_workspace_capture_recoveries`
closes failed capture under current claim authority, terminalizing the old M/W, orphaning its
unpublished candidate, restoring honest HOT or exact loss-COLD and retaining the sealed result.
No third M takeover, automatic deletion, new FAILED reason or durability-barrier waiver is selected.
Stage 4 freezes the physical constraints and tests; Stage 9 owns external execution and reconciliation.

**Plus a mandatory turn-boundary capture.** Any turn writing more than a threshold captures at the turn
boundary — the harness's natural quiescent point. Without it a host loss swallows the whole turn.
**Set the threshold on byte delta, not file count** — the cost is upload.

Decision [#31](../decisions.md) permits the single-node Alpha to omit the WARM optimization and use
`HOT → CAPTURING → COLD`. It may not omit the durability barrier, capture/recovery operation record, or
generation fencing merely because no VM snapshot is retained. Its complete minimum state set also includes
`NEW`, `RESTORING`, `EXPIRED`, and `FAILED` as defined by the milestone;
omitting WARM does not permit an implementation to collapse restore, expiry, or failure into healthy COLD.
For Alpha, the shorthand wake edges in the table expand explicitly to
`NEW → RESTORING → HOT`, `COLD → RESTORING → HOT`, and
`EXPIRED → RESTORING → HOT`. The last edge hydrates a clean filesystem while the Runtime retains the full
control-plane Transcript; all three use a persisted, reconciled restore operation.

**Wake-time budget.** Evidence applies per row. Local `[V]` measurements use the pi sample corrected to
1,897 files / 20.5 MB after excluding 1,318 nested `node_modules` files a first draft had wrongly counted;
`[A]` rows are historical estimates or external measurements and are not Alpha gates.

| Step | Cost |
|---|---|
| control-plane lookup + authz | `[A]` 5–20 ms |
| Firecracker restore from shared base (page-cache hot) | `[A]` 3.2 ms historical external measurement; not measured on this Darwin host |
| dep-layer overlay mount | `[A]` 0 ms resident / **1–15 s if fetched** ← expected p99 dominator |
| one GET of an Alpha restore bundle (~10 MB sample) | `[A]` 100–300 ms in-region estimate; the local adapter exists, but this latency is not measured against a production object store |
| untar into the overlay upper | `[V]` **~0.69 s** at 1,897 files ← local-sample p50 dominator |
| transcript tail from the control-plane database | `[A]` 100–500 ms, lazily loadable |
| harness instantiation in a warm pool process | `[A]` near zero; `[V]` the measured 440 ms Node cold start applies only when no pool slot is free |
| skill synthesis | `[U]` intended to be server-side and off the critical path (D5.4); product path not built |

**What dominates is filesystem metadata cost proportional to FILE COUNT, not bytes**, plus dep-layer
fetch on a cache-cold host. `[V]` Hashing is never the bottleneck: measured SHA-256 throughput
**~2.0 GB/s**; walk+hash of 1,897 files takes **0.21 s**.

**The historical budget holds only if** (a) the Alpha delta ships as **one restore bundle** and (b)
dependency trees are excluded. `[V]` FastClaw's current per-file path would put a 3,215-file session at
~64 s. This is not yet a measured Alpha p50/p99 gate.

**Alpha restore shape — ACCEPTED and implemented for the single-node functional preview.** Decision
[#32](../decisions.md) chooses a generation-owned restore bundle per Session manifest generation. Its digest
is integrity metadata, not a shared identity, and the Alpha accepts the loss of global small-file
deduplication. `[V]` The checked-in local adapter now builds and verifies that bundle, publishes only an
exact `READY` candidate through the fenced Session transaction, hydrates into a fresh staging root, expires
the Workspace without deleting Session or Transcript, and reclaims only a complete generation-owned object.
The Docker adapter freezes the exact container across capture and keeps retirement frozen until exact-ID
removal. Stage 03 gate and review close-out is tracked in
[the review record](../reviews/internal-alpha/stage-03-durable-state.md).

This is not the complete lifecycle milestone: lazy first-tool activation, idle eviction policy, resource
admission, operator reconciliation, and Firecracker execution remain later slices. Production also remains
`[U]`: globally deduplicated restic-style packs do not guarantee that one Session occupies one pack, so
production must choose indexed parallel GETs or another explicit shape and then remeasure COLD→HOT.
Functional-preview measurements must not be relabelled as that result.

`[V]` **HOT→WARM is not "~200 ms".** `capture = walk+hash (0.21 s, file-count-bound) + pack + UPLOAD
(byte-bound)`. 20.5 MB is ~170 ms at 1 Gbit/s but **1.7 s at 100 Mbit/s** — and this is synchronous on
the critical path. This is why the turn-capture threshold must be in bytes.

### 1.1 Capacity gates for decision #28

`[U]` The latency figures above are single-Session measurements. They do not validate a fleet with 5,000
simultaneously active sandboxes, a host drain at `max_sandboxes_per_host`, or concurrent hydrate and
capture traffic. A concurrency peak is a stock, not a transition rate; it does not tell us how many
NEW→HOT, COLD→HOT, or HOT→WARM transitions arrive per second.

Before production fleet sizing, measure and record the arrival/churn distribution, Workspace file-count
and byte distributions, dependency-cache hit rate, capture frequency, and host-drain deadline. Then run:

- a per-host drain gate at the `max_sandboxes_per_host` derived by sandbox-engine E3, proving every HOT
  Session crosses its durability barrier before destruction and backpressure causes no lost state; and
- a fleet lifecycle gate with 5,000 HOT sandboxes while hydrate and capture run at the measured peak rates,
  proving the p50/p99 targets, object-store/Postgres headroom, and recovery behaviour under failure.

The throughput and drain-time PASS thresholds remain `[U]` until those workload rates and the production
host/object-store shapes are supplied. Do not derive creates/s or captures/s from 5,000 concurrency alone.

---

## 2. Capture manifest — allowlist (adjudicated)

**`[R]` This changes a previously-implicit decision.** A first draft specified deny-by-default
enumeration of the overlay upper layer. Adopted instead: **allowlist, plus two writable mounts.**

- **`/workspace` is the only captured writable mount.** This turns "what gets captured" from a policy
  question into a structural one — the only form that survives `Shell.exec` (D5.1).
- **A tmpfs scratch mount (`/run/agent-scratch`) is writable and never captured**, dying with the VM.
  This is the documented non-persistent path for tenants.

**Consequence — keep the boundary honest.** The allowlist proves only that capture reads `/workspace` and
not scratch. It cannot prove that a capability exposed to tenant code remains non-durable: tenant code can
copy bytes into `/workspace`, an agent-authored env value, or the Transcript. Therefore the Alpha exposes no
credentials, and a later broker/projection design must treat every tenant-visible capability as copyable.
Scratch is a useful non-persistent destination, not a non-exfiltration boundary.

Capture reads **only the upper layer** — never guest RAM, never env, never the proxy token table. That
is why CAS is more auditable than a VM snapshot, not merely cheaper.

`[R]` **"Never env" is a statement about CAPTURE, and only about capture.** Decision #23: the guest's own
`/proc` is addressable over the RPC path, so guest environment can reach durable storage by a different
route — the transcript. The control there is that nothing sensitive is ever put in the daemon environment,
not that capture skips it.

**IN:** `/workspace/**`; lockfiles; `.git/{HEAD,index,refs/**,logs/**}` + loose objects. The Alpha restore
bundle records each included entry's path, type, mode bits, mtime, and content so `chmod +x` and timestamps
survive hydrate. Cwd and agent-set env are bounded fields on the same SQLite
`platform_session_execution` authority row, not bundle bytes or a separately authoritative record.

`[R]` **"Agent-set env" and decision #23's "nothing sensitive may ever be in the guest's environment" are
about two different environments, and reading them as one contradiction (or as one permission) is the
mistake to avoid.** Three distinct things:

| | what it is | persisted? |
|---|---|---|
| the **daemon's** environment | the guest daemon's own `os.Environ()`, RPC-readable as root | never — and #23's rule is *about this one* |
| the **session projection** | future control-plane material rendered per Session into `tenantEnv` | not automatically serialized by capture; any tenant-visible bytes remain copyable |
| **agent-set env** | an explicit Runtime `setSessionEnv`/`unsetSessionEnv` action owned by the current Turn | persisted only by that Turn's fenced finish checkpoint into the Session row |

So the rule is not "no environment is ever persisted". The Alpha exposes no tenant-visible provider or
platform credential at all. A future design should prefer a brokered capability over raw credential bytes;
if it nevertheless renders a capability into tenant-visible process state, the Agent can copy it into env,
files, Transcript, or output. Capture can promise only that it does not automatically serialize the daemon
environment or control-plane projection—it cannot promise that an exposed secret is non-persistent.
Agent-set env is ordinary agent-authored working state that survives hibernate. `[U]` A one-shot
`Shell.exec` child cannot create this state: `export FOO=bar` affects only that process, and child `cd` does
not change later commands. The Runtime exposes explicit `setSessionCwd`, `setSessionEnv`, and
`unsetSessionEnv` actions under the current Turn, updates only its in-memory context candidate, records the
tool action in the pending Transcript, and passes the full canonical candidate to `finishTurn`. Abort or
stale finish discards it.

The persisted cwd is byte-preserving UTF-8 text of 1 through 4,096 bytes, contains no NUL, performs no
Unicode normalization, and is `/workspace` or a canonical descendant with no empty, `.`, or `..` segment.
Agent env is the frozen `canonicalSessionContextV1` UTF-8 JSON object of at most 65,536 bytes and 256 entries,
with keys matching `[A-Za-z_][A-Za-z0-9_]*`, Unicode-scalar string values, no duplicate or NUL keys/values,
bytewise-sorted keys, and the frozen minimal escaping. Fresh Sessions use `/workspace` and `{}`. The current
control-plane projection is rebuilt on every materialization and takes precedence over a same-name agent
value; capture does not automatically serialize projection or daemon values into these fields.

Only successful `finishTurn` checkpoint publication by the current Turn, or terminal publication by the
current EXCLUSIVE `WORKSPACE_CAPTURE` Admin mutation, may replace committed cwd/env. The operation validates
the full canonical value, writes both fields with its other publication, and advances
`platform_session_execution.row_version` exactly once in the same statement. A failed or stale operation
leaves the prior pair unchanged. Route, admission, renewal, and unrelated Registry updates cannot modify
them. This is target contract `[U]` until the fresh-v12 publisher, trusted-codec/SQL-backstop red controls, and
capture/resume round-trip tests pass.

A cwd change forces durability regardless of the ordinary byte-delta threshold. `setSessionCwd` resolves and
verifies an exact directory under `/workspace` on the current route/generation. Successful `finishTurn` then
requires a `READY` Workspace candidate captured after final context freeze, rechecks the directory at the
quiescent finish point, and publishes that candidate with cwd in the same transaction. A committed cwd must
therefore exist after restoring the selected manifest; committing a new cwd against an older manifest is
invalid.

**OUT:** base image + toolchain (recorded as `base_image_digest`); **skills — a shared read-only layer
keyed on `hash(skill_set_version)`, mounted not captured** (revised D5.4: skills are multi-file and may
ship executable scripts, so they must exist in the guest for `Shell.exec`; read-only preserves the
anti-tamper property, and `loadSkills()` still runs against a control-plane env so no *authority* is
ever read from the guest); `/config` (D5.3); `/tmp` and scratch (tmpfs); all dependency trees (`node_modules`,
`.venv`, `target`, `vendor`, `~/.npm`, `~/.cache/uv`, `~/.cargo/registry`, `__pycache__`, `.next`,
`dist`, `build`) → **shared dep layer keyed on `hash(lockfile + base_image_digest)`**;
`.git/objects/pack/**` (`[V]` pi's `.git` is 66 MB / 145 files, almost all packfile) → shared layer
keyed on `(remote, commit)`; secrets (never present).

`[V]` **Dependency exclusion is worth 13×: 92.4% of files (22,983/24,880) and 94.1% of bytes
(325.7/346.2 MB).**

`[V]` **Mode bits must be added to the interface.** FastClaw's `ObjectInfo`
(`internal/workspace/workspace.go:69-74`) and pi's `FileInfo` (`harness/types.ts:238-248`) **both lack
permission bits** — so every `chmod +x` is silently lost on resume.

`[V]` Do not copy FastClaw's blacklist (`internal/workspace/localfs.go:151-161`): entry `:153` is
`".git": true`, which destroys uncommitted work, and it misses `.venv`, `target`, `vendor`,
`__pycache__`, `dist`, `build`.

---

## 3. Drift policy

**Base image: a resumed session always gets the current image.** The decisive reason is not
convenience — **tenant-authored code runs inside the guest** (decision #7), so booting a 29-day-unpatched
guest is unacceptable.

- **R1** — record `base_image_digest` on every wake; on change, write a system event into the
  transcript (*"environment updated from `<digest>` to `<digest>` on `<date>`"*). **The model sees it.**
  One message turns an inexplicable failure into a diagnosable one.
- **R2** — publish base images only under new digests and immutable tags. **Never mutate a tag.**
- **R3** — the delta *is* the overlay upper layer, so on collision the session's file wins. Correct
  priority, but it means a session can pin a shadowed broken binary — which is exactly what R1's event
  lets the model reason about.
- Escape hatch (non-default): per-agent `base_image_pin`, hard-expiring at 30 days to match session
  retention, with the un-patched state stated explicitly.

**Config: a resumed session gets current config, and D5.4 forces this** — skills are synthesized at call
time, so there is no mechanism to deliver a stale skill. For the policy surface that is correct: a
30-day-old un-revokable skill is a vulnerability.

**Mandatory compensation.** This makes the transcript non-replayable. **Write `config_version` (a hash
of the resolved skill set + CLI config) into the transcript at the start of every TURN** — not once per
session. 32 bytes per turn. Under 6-year retention, an audit log that cannot answer *"which skills were
live at turn N"* is not an audit log. Announce mid-session skill removal with an R1-style event;
**do not try to pin.**

---

## 4. Two Firecracker invariants that must be in the spec

**`WARM snapshots are single-use.`** One snapshot serves one session; it is invalidated and deleted
after one restore. K2's entropy-duplication hazard requires the *same snapshot restored more than once*
— writing single-use into the spec collapses K2 to just the reseed race window. Free, and it removes
the whole class.

`[V]` **The vsock CID is rewritten on resume.** Existing guest listen sockets survive but their CID is
updated to the current `guest_cid`. **The daemon must read `guest_cid` at accept time and never cache
it at boot** — for logging, self-identification, or any authorization binding. One rule for a static Go
daemon, but it must be written down.

(Note: `[V]` *"vsock connections open at snapshot time are closed, but existing vsock listen sockets in
the guest still remain active and can accept new connections after resume."* Our inbound-only transport
is the one thing that survives correctly — and it survives **because it is a listener**. That argues
for the inbound-only decision, not for snapshots.)

---

## 5. FastClaw: what to port, what to fix first

**Port:** the lazy-creation proxy (`lifecycle.go:231-233`) → NEW→HOT; the sweeper skeleton
(`lifecycle.go:121-133` + `:139-172`) → HOT→WARM; `E2BExecutor.Hydrate`'s single batched tar over a
**separate bulk channel** (`e2b_executor.go:187+`) — and heed its own comment at `:176-186`: **bulk
bytes must never share the command channel**, because it truncates past ~80 KB of base64 and **fails
silently with exitCode 0**. (Same failure class as the known `nodejs.ts:389` signal bug.)

**Fix before use — 15 defects catalogued. The four that matter most:**

| # | Defect | Location | Severity |
|---|---|---|---|
| **F6** | **Path traversal, reproduced.** `ObjectInfo{Path: "../../etc/passwd"}` writes to `/etc/passwd`. The guard `sanitizeSandboxPath` is defined at `workspace_hydrate.go:65-71` with **zero callers** repo-wide; `:36` uses bare `path.Join` | `workspace_hydrate.go:36` | **critical** |
| **F8** | **The capture direction still uses the abandoned exec channel.** `tar -czf - … \| base64 -w0` via `e.execOnce`, run on every evict. Hydrate was moved off this channel for the 80 KB truncation; **capture — the direction that decides whether work persists — was not.** | `e2b_executor.go:801-819` | **critical** |
| **F4** | **Cross-session capture.** `root := d.sb.workspace` is the *project* root under a project chat, so every eviction grabs sibling sessions' files keyed `<otherSid>/notes.md` and Puts them into this session's scope | `docker_executor.go:148` | high |
| **F1/F2** | staleness compares **size only** (`lifecycle.go:212`); `syncSnapshot` has Stat + Put and **zero Delete**, so deletions resurrect | `lifecycle.go:193-224` | high |

`[V]` **F1, F3 and F5 are coupled and cannot be patched individually** — the size-only check is what
limits F3's nesting to linear growth, and F5's anchor mismatch cancels F3 on the S3 backend.

`[V]` **F3, F11, F12 and F13 are four symptoms of one absence: there is no per-session state machine.**
`LifecyclePool` uses two booleans in two maps as its state. **Build §1's state machine; do not write
four patches.** (F13 — non-idempotent `Start()` — was reproduced as a real uncaught panic on both
branches.)

`[R]` F3's severity was **downgraded** from "doubles per evict, exhausts disk overnight" to linear
`k*(n+1)` growth: 100 files × 10 KB × 48 nightly evictions ≈ 49 MB. The correct statement is *unbounded
path depth + linear storage growth + the workspace no longer equals what the agent wrote*.

`internal/sandbox/workspace_sync.go` is **121 lines of dead code** — `NewWorkspaceSync` has no callers.
Delete it.
