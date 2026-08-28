# Internal Alpha review record: stage 01 milestone and decisions

**Stage:** 01 — milestone, release boundary, decisions #31/#32, and spec synchronization  
**Review status:** PASS — no unresolved P0/P1/P2; delivery remains unimplemented  
**Reviewed on:** 2026-08-04  
**Repository mutation by reviewers:** none

This record is evidence for the review protocol in
[the Internal Alpha milestone](../../milestones/internal-alpha.md). It does not claim that the milestone or
either release checkpoint is implemented.

## 1. Scope

The reviewed slice comprises:

- `docs/milestones/internal-alpha.md`;
- decisions #31 and #32 in `docs/decisions.md`;
- the Alpha/production boundary in `docs/specs/durable-store.md` and `docs/specs/lifecycle.md`;
- the milestone links and status language in `README.md` and `docs/system-overview.html`; and
- the relevant normative and negative-evidence sources: `AGENTS.md`, `docs/core-principles.md`,
  `docs/falsified.md`, and the referenced O12 truth table.

Local verification before review:

```text
git diff --check -- docs/milestones/internal-alpha.md docs/decisions.md \
  docs/specs/durable-store.md docs/specs/lifecycle.md README.md \
  docs/system-overview.html
```

Result: pass. The unrelated dirty worktree was preserved and no commit was created.

## 2. Reviewer configuration evidence

### 2.1 Preliminary review

The preliminary review ran through `@agentclientprotocol/claude-agent-acp` 0.36.1 with read/search tools
only. The ACP configuration response reported:

```text
model.currentModelId = claude-fable-5
effort.currentValue  = high
allowedTools         = Read,Grep,Glob
```

The reviewer used no write tool. It consumed USD 1.6111215 and returned `NOT PASS`.

### 2.2 Direct Claude Code post-fix review

The authoritative post-fix review used Claude Code 2.1.212 directly from the host-authenticated execution
context:

```text
/opt/homebrew/bin/claude -p \
  --model claude-fable-5 \
  --effort high \
  --permission-mode dontAsk \
  --tools Read,Grep,Glob \
  --no-session-persistence \
  --output-format json \
  <stage-01 post-fix review prompt>
```

The result metadata is the no-fallback model assertion:

```text
terminal_reason              = completed
permission_denials           = []
modelUsage keys              = [claude-fable-5]
claude-fable-5 input         = 20
claude-fable-5 output        = 26,946
claude-fable-5 cache read    = 827,736
claude-fable-5 cache create  = 146,379
total cost                   = USD 5.102816
```

No `--fallback-model` was configured. An earlier sandboxed direct invocation returned `Not logged in` and
is not counted as a review; the host-authenticated invocation above completed successfully.

### 2.3 Direct generation-ownership re-review

After Boss selected generation-unique object ownership, the same direct, host-authenticated, read-only
command shape ran again with `claude-fable-5` and effort `high`. Its no-fallback metadata was:

```text
terminal_reason              = completed
permission_denials           = []
modelUsage keys              = [claude-fable-5]
claude-fable-5 input         = 16
claude-fable-5 output        = 25,028
claude-fable-5 cache read    = 551,486
claude-fable-5 cache create  = 120,139
total cost                   = USD 4.205826
```

It returned `NOT PASS` with three P2 findings. Section 6 records them and the local corrections; another
direct review is required before this stage can pass.

### 2.4 Direct candidate-alias re-review

After the G1-G5 corrections, the same direct, host-authenticated, read-only command shape ran with
`claude-fable-5` and effort `high`. Its no-fallback metadata was:

```text
terminal_reason              = completed
permission_denials           = []
modelUsage keys              = [claude-fable-5]
claude-fable-5 input         = 16
claude-fable-5 output        = 21,533
claude-fable-5 cache read    = 639,674
claude-fable-5 cache create  = 47,554
total cost                   = USD 2.667564
```

It confirmed G1-G5 closed, then returned `NOT PASS` with one new P1 candidate-alias schedule and two P3
documentation gaps. G6-G8 record the corrections; another direct review is required.

### 2.5 Final direct review

After the candidate-alias, expiry, overview, and evidence-link corrections, the same direct,
host-authenticated, read-only command shape ran with `claude-fable-5` and effort `high`. Its no-fallback
metadata was:

```text
terminal_reason              = completed
permission_denials           = []
modelUsage keys              = [claude-fable-5]
claude-fable-5 input         = 24
claude-fable-5 output        = 18,900
claude-fable-5 cache read    = 1,177,117
claude-fable-5 cache create  = 75,060
total cost                   = USD 3.623557
```

It returned `PASS`, explicitly confirming no unresolved P0, P1, or P2. It left three non-blocking P3 notes
for Stage 03 implementation: periodically re-delete `DELETED` tombstone keys to bound an object-store PUT
that lands after deletion; define backup byte verification as current manifests plus `READY` candidates,
not every candidate state; and update this record's pending dispositions, completed below.

## 3. Preliminary findings and disposition

| ID | Severity | Finding | Disposition |
|---|---:|---|---|
| F1 | P1 | Authorization DoD omitted configuration publication, abort, archive, and read operations. | Fixed. Interaction operations now exhaustively require both application gates; Agent creation/configuration has a separate server-side Agent-administrator entitlement and negative control. |
| F2 | P2 | Model-only Turns had no finite Runtime/provider concurrency bound. | Fixed. Per-Agent and fleet active-Turn, provider-call, and Runtime-slot limits are mandatory; unset limits fail startup. Exact Alpha values remain an explicit Boss assumption. |
| F3 | P2 | “Engine attestation” could be satisfied by a configuration label or daemon self-report. | Fixed. The checkpoint requires host-owned jailer/Firecracker mechanism facts, pinned executable identity, jail/cgroup/API resources, a real microVM positive probe, and a Docker-masquerade negative control. |
| F4 | P2 | Bundle ingest versus GC and Workspace expiry lacked executable race gates. | Fixed. The generation-owned design now defines candidate state/claim serialization, mandatory PUT verification, fenced publication, transactional pre-delete recheck, unsafe existence-check negative control, controlled-clock expiry, and same-digest generation isolation. |
| F5 | P2 | Docker execution could satisfy capture/restore crash gates without repeating them on Firecracker. | Fixed. Every engine-dependent durability and lifecycle gate must run again through the real Firecracker adapter for Internal Alpha. |
| F6 | P3 | Functional-preview evidence scope was ambiguous. | Fixed by enumerating the applicable Definition-of-Done sections and marking Firecracker-only requirements unpassed. |
| F7 | P3 | The Alpha lifecycle wording omitted restore, expiry, and failure states. | Fixed in the milestone and lifecycle spec. |
| F8 | P3 | SQLite/object-store backup ordering and GC interaction were unspecified. | Fixed with a maintenance lease, SQLite-first snapshot, immutable-byte-store copy, referential digest verification, and a measured grace-period requirement. |
| F9 | P3 | The Web conversation mapping was not a closed implementation input. | Boss confirmed immutable Session-to-Web-conversation binding. The milestone now requires creation-time binding and same-conversation list/open/operation scope. |

The direct post-fix reviewer independently confirmed F1-F9 resolved.

## 4. Direct post-fix findings and disposition

| ID | Severity | Finding | Disposition |
|---|---:|---|---|
| R1 | P2 | The mandatory review directory and durable record did not exist. | Fixed by this record. It includes model/effort evidence, commands, findings, resolutions, and current verdict. |
| R2 | P2 | Global digest-key sharing creates cross-Agent availability coupling and a GC race protocol that a generation-unique object key could eliminate. | Verified closed. Boss selected generation-unique keys; decision #32, milestone, durable-store spec, and gates use per-candidate manifest-generation ownership. |
| R3 | P3 | One lifecycle `[V]` heading incorrectly covered external Firecracker and unimplemented object-GET estimates. | Fixed. Evidence is now marked per row; Firecracker and object-GET values are `[A]`, and local measurements are explicitly `[V]`. |
| R4 | P3 | The minimum state chain did not spell out COLD and EXPIRED resume edges. | Fixed in the normative milestone; the lifecycle spec now explicitly defers to that minimum Alpha state machine instead of implying a different one. |

## 5. Resolved decision R2

The reviewed pre-decision design shared one digest row/object across manifest generations and potentially
across Agents. That sharing saved storage for identical full bundles, but it did not save upload and required
a shared-object ingest/GC protocol with cross-Agent availability coupling.

The reviewer identified two safe choices:

1. **Generation-unique object key (recommended):** use an immutable key such as
   `org/agent/session/manifest-generation/manifest_generation/digest`; allocate manifest generation once per
   candidate attempt and never reuse it; keep the digest as integrity metadata. This structurally removes
   cross-manifest sharing, the ingest-versus-GC shared-object race, and cross-Agent row coupling.
2. **Retain digest sharing:** document why the storage saving is worth the protocol and scope the digest
   namespace to at least the Agent boundary, preserving the current interlock and all its gates.

Boss selected option 1 while authorizing the delivery chain to continue. The implementation contract now
uses generation-unique object ownership and keeps SHA-256 solely as integrity metadata. The final direct
review verified the update.

## 6. Generation-ownership re-review findings

| ID | Severity | Finding | Disposition |
|---|---:|---|---|
| G1 | P2 | The buildable store spec omitted stale `READY → ORPHANED` and did not require publication to atomically verify a current-generation `READY` candidate. | Verified closed. The spec defines failed/expired `BUILDING` and stale/superseded `READY` transitions, exact fenced publication eligibility, non-publishable terminal states, and publication-versus-GC gates. |
| G2 | P2 | Two spec introductions still called the Alpha object content-addressed even though digest is no longer shared identity. | Verified closed. Both say generation-owned and state that digest is integrity metadata only. |
| G3 | P2 | Lifecycle, milestone, and durable-store documents contradicted one another about where per-file mode and mtime persist. | Verified closed. Alpha stores per-entry path/type/mode/mtime in the restore bundle and only bundle ownership/aggregate fields in the database candidate; production Merkle sidecars remain a separate target. |
| G4 | P3 | `DELETING` crash recovery, grace-period origin, and late PUT behaviour were unspecified. | Verified closed for the authority protocol with a retained `DELETED` tombstone, reconciliation of `DELETING`, grace from `orphaned_at`, and PUT permission only under a current `BUILDING` claim. The object-store late-completion cleanup note is carried into Stage 03. |
| G5 | P3 | The record overstated lifecycle-spec synchronization of explicit restore edges. | Verified closed. The lifecycle spec spells out all three Alpha `RESTORING` paths. |
| G6 | P1 | A failed capture could allocate a second candidate row with the same generation/digest key, allowing GC of the old row to delete bytes used by the published row. | Verified closed. Manifest generation is a monotonic never-reused candidate identity distinct from route generation; allocation is transactional, composite candidate identity and object key are unique, tombstones remain, retries after orphaning allocate a new generation, and GC rechecks at object-key scope. |
| G7 | P3 | Workspace expiry did not explicitly detach and orphan the current Alpha bundle. | Verified closed. Expiry is a fenced Admin transaction that clears the pointer, marks Workspace `EXPIRED`, records `orphaned_at`, and preserves Session/Transcript. |
| G8 | P3 | Lifecycle linked evidence markers through `CLAUDE.md` rather than their normative source. | Verified closed by linking `AGENTS.md`. |

## 7. Current verdict

The preliminary review found one P1 and four P2 findings; all are resolved. The direct review verified those
resolutions and found no product-invariant violation, state-ownership error, stage leakage, or false “built”
claim. R1, R3, and R4 are now resolved.

**VERDICT: PASS.** The final `claude-fable-5` / `high` direct read-only review found no unresolved P0/P1/P2.
This passes only the Stage 01 architecture/contract slice. It does not claim that a functional preview or
Internal Alpha checkpoint is implemented.
