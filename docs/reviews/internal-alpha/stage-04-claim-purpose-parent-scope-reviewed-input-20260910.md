# Single independent Stage-4 scope review input

You are the one substantive reviewer, model claude-opus-5, high effort. Address Boss first, then write the repository review in English.
Read this entire material scope packet and appended primary sources. You have NO TOOLS: do not request tools, write files, delegate, or claim you executed tests. All needed evidence follows.
Task: adversarially review the recommendation, not implement it. All [A] choices are PROPOSED, not accepted. Boss authorized preparation and this single review only.
Return severity-ranked findings with concrete source/packet locations and executable counterexample schedules where possible, minimal corrections, a complete material-choice disposition, and a clear verdict with P0/P1/P2/P3 counts.
Specifically attack six-purpose completeness; typed-parent minimality; source C and snapshot equality; no duplicated root claim selector; the explicit TWO extra deferred binding-to-W edges versus Decision47; required statement order; full XOR/raw counting/reverse retention; terminal state and retries; scope/claim epoch/deployment authority; preserving ordinary/lazy/FAILED and all six Decision60 DML paths; Stage8/9 exclusions.
Distinguish ordinary drafting repairs from a material decision required before implementation. Do not require a second review or routine digest approval; corrected bytes are not a re-reviewed PASS. Do not demand literal implementation proof from this scope-only artifact, but flag an unexecutable or incomplete proposed contract.
Give one substantive verdict only; no model fallback, additional reviewer or second review. Report any source omitted by this sealed input as an evidence limit rather than hallucinating it.


## PRIMARY SOURCE: docs/research/stage-04-claim-purpose-parent-scope-packet-20260910.md (complete)

Source SHA-256: 0f1fb3406a8f35eee8feb5571218595235818acf287816d3c24764b4fea15d8b

~~~~text
# Stage 4 — complete claim-owned purpose-parent supplemental scope

**Status:** `[V] PREPARATION AUTHORIZED / [A] RECOMMENDED MATERIAL DESIGN / [U] SINGLE OPUS REVIEW PENDING`.

## 1. Authority and honest scope

`[V]` Boss authorized preparation of the complete six-purpose supplemental scope packet and one Opus
review, explicitly retaining Stage 8/9 behavior ownership and prohibiting implementation of unsettled
design. Decision #62 removes routine SHA-copy stops; it does not select the material choices below.
The original Stages 1–16 goal is retained. Its product record reported blocked at preparation; no tool
available to this session can set that record active. This document is progress on the authorized task,
not a new goal, a Stage-4 receipt, or a Stage-5 handoff.

`[V]` The control plane owns Session admission and the durable evidence authorizing each mutation.
Neither a sandbox, a purpose string, a caller-selected operation id, nor a common Fleet lifecycle row
may select or enlarge that authority. The named service writer derives identity before its first write.

`[V]` Decisions #44–#48 require exactly one compatible retained parent before an Admin root is born.
The common lifecycle child was committed earlier and is not that per-mutation parent. Decision #60
requires complete physical closure in Stage 4, but its 25-relation inventory does not select the missing
per-mutation claim-purpose layout. Evidence: `stage-04-purpose-parent-scope-gap-20260910.md` and its
read-only `.stage-04-purpose-parent-gap.mjs` probe. Both actual driver inventories contain 76 tables,
503 explicit objects, and 15 tables with direct M foreign keys; these numbers describe the unchanged
isolated draft, not this proposal or Stage-4 completion.

`[V]` Last complete drafting evidence is 399/399 plus strict typecheck in
`stage-04-mutation-birth-authority-verified-drafting-evidence-20260910.json`. It does not prove purpose
XOR, complete Stage 4, authenticated service writers, external receipts, or later lifecycle workflows.
Repository runtime postimages and the isolated runtime remain unchanged by this packet.

`[A]` The recommendation below is one complete material choice, not six serial requests. A review may
repair ordinary omissions but may not silently turn a different topology into an accepted decision.
No new ACCEPTED mechanism decision is recorded merely because preparation was authorized.

## 2. Recommended physical cut and alternatives

`[A]` Add six narrow immutable per-mutation binding relations in three already selected schema owners.
Each table has one implicit constant purpose, one Session-scoped Admin key and a non-null typed
secondary reference. No stored generic purpose selector, generic operation-id column, writable union
table, root selector, target C, second lifecycle state machine, or claim-link copy is added.

| Exact proposed relation | Exact existing owner under `skeleton/runtime/src/platform/` | Implicit purpose | Specific columns after the common header |
|---|---|---|---|
| `platform_claim_scope_drain_mutation_purposes` | `session-retirement-v12-schema.ts` | SCOPE_DRAIN | `retirement_id`, `expected_retirement_state` |
| `platform_claim_route_retire_mutation_purposes` | `session-retirement-v12-schema.ts` | ROUTE_RETIRE | `retirement_id`, `expected_retirement_state` |
| `platform_claim_workspace_capture_mutation_purposes` | `session-workspace-v12-schema.ts` | WORKSPACE_CAPTURE | `retirement_id`, `workspace_operation_id` |
| `platform_claim_startup_mutation_purposes` | `session-startup-v12-schema.ts` | STARTUP | `restore_operation_id`, `expected_startup_phase` |
| `platform_claim_restore_mutation_purposes` | `session-workspace-v12-schema.ts` | RESTORE | `workspace_operation_id` |
| `platform_claim_cleanup_mutation_purposes` | `session-startup-v12-schema.ts` | CLEANUP | `cleanup_operation_id`, `expected_cleanup_state` |

`[A]` The six-way split is recommended because the required secondary keys, admission substates and
terminal predicates differ, not merely because there are six labels. Combining drain/retire would
require a new discriminator and a second state matrix; combining startup/restore would add optional
future-Workspace edges; combining capture/restore would add optional retirement versus startup keys.
There is no implementation simplicity benefit from moving those alternatives into a nullable shared
table. Common source-generation helpers may reduce repeated declarations but must emit independent,
exactly owned objects and must not export a generic admission surface.

`[R]` Reusing `scope_drains`, `route_retirements`, `prepared_route_startups`, or batch cleanup as the
purpose row would conflate long-lived operation identity with each independently admitted mutation.
It either prohibits later attempts or permits a previously committed row to authorize arbitrary new M.
Aliasing their ids to `turn_id`, adding a mutable current-M selector, or erasing retained attempts is
not selected. Ordinary, navigation and both recovery topologies remain distinct and unchanged.

`[A]` Reusing Workspace W directly as a parent is rejected here: its immediate M FK and real birth
checks require M first, its candidate coupling additionally requires current M, and both lazy/FAILED
recovery already depend on W-last ordering. Moving W before M would change all those contracts or
require a special absent-M birth branch. The proposed two immutable Workspace bindings avoid that
change. They do require the narrowly disclosed additional deferred edges in §5; that is a material
timing correction to Decision #47, not an ordinary SQL detail.

## 3. Exact recommended column/key contract

`[A]` Every new relation is `STRICT, WITHOUT ROWID`, with the following common header in this order:

```text
org_id, agent_id, session_id, admin_operation_id,
admission_deployment_epoch,
expected_lifecycle_state, expected_row_version, expected_previous_reconciliation_id,
config_version, configuration_digest, resolved_bundle_digest,
route_id, generation, sandbox_instance_id, route_deployment_epoch,
base_transcript_version, base_transcript_head_entry_id,
base_workspace_version, base_workspace_manifest_id
```

`[A]` Specific columns are appended in the order in §2. All columns are NOT NULL except the previous
reconciliation and the two nullable base head/manifest fields. No DEFAULT, generated column, hidden
rowid, integer storage alias, target-C field, mutable state, service-principal copy or raw capability
exists. The two expected-secondary fields and expected-startup/cleanup fields are immutable birth
snapshots, not live mutable selectors.

`[A]` The sole key is `PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id)`. No additional
UNIQUE or secondary index is selected. Admin ids have the current canonical lowercase UUIDv4 grammar;
other identifiers retain the exact referenced parent's BINARY byte domain, not a new UUID assumption.
All text comparisons are BINARY, including comparisons to caller-owned columns. Versions/epochs and
generation are INTEGER with the existing positive domains; base versions retain their existing
nonnegative proof-ledger domains. Digests are exact bare 64 lowercase hex, with byte-length/NUL checks.
The route tuple is entirely non-null for all six claim-owned purposes.

`[A]` Immediate common FKs are the exact product Session, source C, ten-field Session/route/C parent,
nullable previous reconciliation, Transcript version proof and Workspace version proof. Use existing
parent candidate keys exactly; do not invent a head-entry parent, strengthen a frozen ordinary layout,
or recreate a historical table. Birth and M-birth guards compare nullable head/manifest with `IS` to
the corresponding proof row and exact post-CAS PSE. A nullable FK is not evidence of tuple totality.
The exact M FK is `(org_id,agent_id,session_id,admin_operation_id)` to
`mutations(org_id,agent_id,session_id,turn_id) DEFERRABLE INITIALLY DEFERRED`.

`[A]` Specific immediate edges:

1. Drain, retire and capture binding: `(Session, retirement_id)` to the existing exact retirement key.
   Join its immutable route/C, drain, scope epoch and batch to the common header and M's common child.
2. STARTUP and RESTORE: `(Session, route_id)` to the existing startup key, in addition to the common
   full route FK. Exact-compare the full startup/G Session, C, deployment, scope/batch/member tuple.
3. STARTUP: `(Session, restore_operation_id)` to W's existing exact Session operation key. W must
   already be SUCCEEDED RESTORE for this exact startup/source, not this new STARTUP M.
4. CLEANUP: `(Session, cleanup_operation_id, route_id)` to
   `prepared_route_startup_cleanup_routes(Session,recovery_operation_id,route_id)`. The referenced
   route row in turn immediately references its retained batch cleanup operation and startup graph.

`[A]` The capture/restore bindings additionally have the two deferred W edges specified in §5.
No new parent candidate key on an existing relation is necessary for these edges: current W already
has `UNIQUE(Session,operation_id,mutation_id)`, retirement has `UNIQUE(Session,retirement_id)`, startup
has `UNIQUE(Session,route_id)`, and cleanup routes have `UNIQUE(Session,recovery_operation_id,route_id)`.
The literal annex must confirm actual PRAGMA keys/collations and all transitive references on both
drivers before claiming this recommendation executable.

## 4. Six complete admission families

`[A]` Common conditions at both binding birth and M birth: product Agent/Session ACTIVE; current A
deployment; no TURN owner; exact new PSE Admin owner, row version/lifecycle/previous reconciliation and
base Transcript/Workspace pair; DRAINING admission; exact service-only ADMIN/EXCLUSIVE/RUNNING M;
all four M claim fields non-null; current unexpired RUNNING claim and its exact earlier-committed common
child. Claim link stays solely on M. Before M exists, binding birth resolves the only legal child from
its typed secondary graph; M birth checks that resolved child against all four actual M fields.
No mutation with this globally unique `turn_id` may exist at binding birth, even in another Session.

`[A]` The existing common-child guard remains independently required. DRAIN binds exact DRAINING G
through PSE current route/generation and exact DRAINING drain; STARTUP_BATCH binds exact PREPARED G
through PSE prepared route, no current route, exact PREPARED batch (STARTUP/RESTORE) or CLEANING batch
(CLEANUP). It is not relaxed for an easier positive control. Current creator attribution must not be
confused with current deployment/claim owner after a restore.

| Purpose | Additional secondary precondition at birth | What a successful terminal M must prove |
|---|---|---|
| SCOPE_DRAIN | Same-route retirement belongs to exact DRAIN common child, state DRAINING or BOUND; copy exact state. PSE HOT. | The same retirement reached FROZEN, or its exact attributed COMPUTE_LOST result; no capture success or compute removal is inferred. |
| ROUTE_RETIRE | Same-route retirement is CAPTURED, COMPUTE_LOST or REMOVED; copy exact state. CAPTURED/COMPUTE_LOST evidence must already be complete. PSE lifecycle/pointers equal the locked admitted snapshot. | The same retirement is CLEANED, compute/residue evidence is complete and the old route is detached before its terminal state; a capture alone is not retirement. |
| WORKSPACE_CAPTURE | Same-route retirement is FROZEN with complete exact compute binding; Workspace base agrees with retirement and PSE. PSE is CAPTURING after its exclusive admission CAS. W id is pre-minted and globally absent. | Exact bound W is SUCCEEDED CAPTURE, its candidate is READY and the exact fenced Workspace/context publication completed; M has its required committed context digest. |
| RESTORE | Exact startup INTENDED, current source Workspace pair, PSE RESTORING, no compute allocation receipt. W id is pre-minted and globally absent. | Exact bound W is SUCCEEDED RESTORE for that source and destination/startup; no Health or activation credit. |
| STARTUP | Exact startup INTENDED, ALLOCATED or HEALTHY, with its exact prior SUCCEEDED RESTORE W and source Workspace pair; copy phase. Prior restore M is terminal. PSE RESTORING. | Same startup HEALTHY or ACTIVE with exact allocation/Health evidence; ACTIVE requires the existing complete-batch publication conjunction, never a partial-member activation. |
| CLEANUP | Exact cleanup operation RUNNING, exact same-Session cleanup route CLAIMED, BOUND, COMPUTE_REMOVED or RESIDUE_REMOVED; copy state. Startup CLEANUP_REQUIRED, batch CLEANING, no RUNNING restore W for that route. PSE RESTORING. | The exact cleanup route is COMPLETED with required removal/residue evidence. This is not by itself whole-batch cleanup or scope release. |

`[A]` These are proposed per-mutation substate gates, not statements that the operational writers exist.
In particular STARTUP may not run before successful hydration, capture may not run at merely DRAINING,
and cleanup may not bypass an unresolved restore. Actual external receipt validation stays with Stage 9.
Tests using private SQL must label their synthetic receipt data and cannot establish Docker or RPC safety.

`[A]` Root ABORTED/EXPIRED retains the immutable binding and all incomplete typed operation evidence.
It does not automatically terminalize W, delete compute, release a claim, erase an operation, or restore
a stable PSE shape. A later retry gets a fresh Admin id and binding only after the existing attempt is
terminal and the complete current typed graph again satisfies the admission matrix. A nonterminal
Workspace operation remains a blocker requiring its existing dedicated reconciliation; no new same-M
takeover is added. The only takeover-capable mutation topologies remain the two accepted recovery arms.

## 5. Workspace order: explicit bounded timing supersession

`[V]` Current W references M immediately. W's CAPTURE candidate FK is already deferred; candidate birth
requires a live exact M and advances its allocator through Decision #60's already enumerated DML path.
FAILED recovery requires W last. These facts are independently pinned by the accompanying input ledger.

`[A]` Preserve W -> M IMMEDIATE and every existing non-claim W order. On each of the two new Workspace
binding tables add exactly:

```text
FOREIGN KEY (org_id, agent_id, session_id, workspace_operation_id, admin_operation_id)
  REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id)
  DEFERRABLE INITIALLY DEFERRED
```

`[A]` This is an explicit narrow supersession of #47's “only its edge to the pre-minted future mutation
may be commit-deferred” for these TWO new typed parents. It adds a mandatory downstream W edge to close
the complete birth transaction, not an exception to parent-before-M and not a late purpose attachment.
Do not describe this extra deferred edge as already accepted. No change to core principles is proposed.

`[A]` Required order, after the common claim/lifecycle child was committed in an earlier transaction:

```text
BEGIN IMMEDIATE; re-resolve authenticated service + current claim + exact secondary graph
PSE owner/lifecycle CAS
immutable typed purpose binding (M absent; chosen W id absent)
Admin M (exact one binding already visible)
Workspace W (sees M and exact binding; source/route/retirement/trace match)
[CAPTURE only: exact BUILDING candidate + existing coupled allocator advance]
[required existing rotate child refs and seals]
COMMIT
```

`[A]` W birth for a claim-owned M requires the right capture/restore binding, its exact pre-minted
operation id, kind, Session, M, source proof and typed route/retirement. W source service/trace equals M;
binding has no independently selectable attribution. RESTORE checks full startup/batch/member/G/C and
destination/staging-root contract; CAPTURE checks retirement FROZEN, exact base proof and candidate
generation consumption. All other bindings for this M are absent. W may not attach after a committed
M: the binding -> W deferred edge makes omission fail that original COMMIT. A different W cannot fill
the edge. W's existing global mutation UNIQUE prohibits a second W for the same M.

`[A]` CAPTURE candidate absence also fails COMMIT through the existing W edge. The candidate's source
proof, operation/retirement and current-owner guard must use the same M and exact binding. There is no
automatic candidate placeholder, early candidate publication, new allocator DML or repair transaction.
If any actual existing guard prevents this sequence, repair the literal annex only within this declared
order; do not switch to W-before-M or drop the required edge without a material disposition.

`[A]` Non-Workspace binding admissions use `PSE CAS -> binding -> M -> COMMIT`, with their existing
secondary records already present and all their secondary FKs immediate. Startup's prior restore row
belongs to a different, terminal mutation; cleanup's batch operation and per-route record already exist.
Retirement/drain setup stays a separate persisted intent transaction, not an id alias to the new M.

## 6. Exact-count, reverse and lifecycle protection

`[A]` A bounded UNION ALL validation projection enumerates the existing ordinary, navigation,
lazy-recovery, FAILED-recovery parents and these six new typed parents. It is not a new writable table
or a dynamic caller-provided registry. Count all rows with the globally unique proposed M id, then
require exactly one raw row for ADMIN, zero for TURN, and exact Session/purpose/common-header equality
for that one row. Counting only compatible rows would permit a forged wrong-purpose extra parent.

`[A]` Every typed binding birth rejects an already occupied M id in ANY parent arm, not only its own
table or Session. Existing parent birth guards also reject a pending new claim binding for that id.
The M-birth XOR is an independent backstop. Parent -> M FK plus M's mandatory birth comparison makes
both ends total at COMMIT. No update/delete/replacement of a binding is legal, including same-value
UPDATE, INSERT OR REPLACE, REPLACE, conflict-update UPSERT and rowid pseudo-column access attempts.
Coverage cannot depend on recursive DELETE triggers; OFF remains an unsupported-mode attack control.

`[A]` Each new relation owns its table and four local guards: `<table>_birth_exact`, `_no_replace`,
`_immutable`, `_retained`. Cross-owner XOR, W reverse equality and terminal/secondary ownership guards
belong to `session-authority-v12-cross-guards.ts`; mutation root state/history remains its existing
owner. These are reject-only guards. The complete object count includes cross guards and must be
measured after full literal generation; “six tables × five objects” is not the global manifest.

`[A]` Birth snapshots remain immutable while legitimate secondary progress occurs. Never require a
historical expected state to remain the secondary row's current state forever. Instead, a secondary
advance while a claim M owns PSE must resolve that same M's unique compatible binding and legal step;
a RUNNING foreign/stale M, expired claim, wrong deployment, changed route/C or wrong secondary id
rejects. Root successful terminalization must prove the purpose's terminal row in §4; ABORTED/EXPIRED
uses accepted lease/reconciliation rules and cannot invent completion. Existing route-pointer, current
proof, whole-batch and claim-release reverse guards remain independently required.

`[U]` The complete annex must freeze exact statement order for the terminal transaction as well as
birth: secondary evidence -> any required pointer detach/publication CAS -> root terminalization and
owner clear under their accepted guards. Every intermediate in-transaction exception must be closed
before COMMIT, not accepted as an arbitrary committed partial prefix. Do not add automatic terminalizer
DML, a deferred-check framework, an after-commit repair, or a second opener to make this pass.

## 7. Transitive dependency and ownership ledger

`[A]` The existing 25-relation #60 cut remains intact. This proposal expands it to 31 relations:
23 fresh-owned (17 existing draft declarations + six typed bindings), eight retained structural owners.
There are zero additional production owner paths and no new exports granting lifecycle operations.
Only the three listed schema owners, M/cross-guard closure, associated tests, and the existing position
manifest generator/inventory need these proposed changes. Frozen R/P/A predecessor bytes do not change.

| New binding | Immediate physical/guard dependency closure beyond common header | Deferred new birth obligations |
|---|---|---|
| drain | retirement -> drain -> batch/scope -> common child/claim; G/PSE; existing rotate refs where present | exact M |
| retire | same + existing captured W/candidate/proof or exact compute-loss evidence | exact M |
| capture | same-route FROZEN retirement, current Workspace/Transcript proofs, allocator, W/candidate existing cycle | exact M and exact W |
| restore | full startup -> G/batch/scope -> common child/claim; current Workspace proof and selected manifest | exact M and exact W |
| startup | same + prior successful RESTORE W and its retained source M | exact M |
| cleanup | cleanup route -> cleanup operation -> batch/scope; startup; terminal restore set; existing orphan/restore-recovery evidence when required by the current cleanup graph | exact M |

`[A]` Already selected transitive leaves remain actual R Session/Agent/C, P profile/model, A-local binding,
PSE/proof/reconciliation, candidate allocator, service namespace, Fleet claim/common-child, rotate
operation/child refs, cleanup/orphan and recovery owners. No `prepared_workspace_restores`, historical
control-plane installer, fixture parent, navigation Result, effect-dispatch parent, or new lifecycle
root is added. These bindings neither join the rotate child-kind enum as new operations nor add new
reconciliation evidence arms: their secondary operations already own those accepted typed references.

`[A]` The manifest retains the sixteen #59 groups in order, expands B0_SESSION_SOURCE_PARENTS with
actual complete owner outputs and recomputes positions. Primary owner plus direct production inputs
remain source closure. Root/shared digest entries stay Stage 6. No constant 71/100/503 target, empty
stand-in object vector, dynamic SQL handle in B roles, port minter, partial publisher or second opener.
Every FK key, nullable branch, trigger read and view is inventoried; no dependency is credited merely
because CREATE TABLE succeeded or a null selector bypassed a row-level lookup.

`[A]` No seventh data-changing schema path is proposed. The six paths enumerated in Decision #60
remain the complete extra authority-DML allowance. New bindings and all added guards are ordinary
writer INSERTs / reject-only validation, not new schema-trigger DML workflows. Stages 8/9 retain their
named operational APIs, credentials, Docker/compute/capture/hydrate, reconciliation/retry composition
and external-effect validation. Stage 4 tests private structural SQL, not product operations.

## 8. Required literal-annex and verification work

`[U]` After material disposition, generate complete literal source AND test replacements, never a
scope-only patch masquerading as postimages. Retain the current isolated generation and exact input
pins. Independently review the complete Stage-4 annex once when it is complete; this scope review
does not consume that different artifact's unused review or its implementation-review requirement.
One substantive Claude model per artifact; no Fable or second-model vote. Keep original findings and
reviewed bytes; repaired bytes are locally verified, never called externally re-reviewed PASS.

`[U]` Before repository implementation, tests-first intended-reason RED must independently establish:

1. Missing exact purpose parent, two parent arms, incompatible extra arm, wrong Session/id/purpose,
   mismatched C/route/snapshots and TURN with any parent; no import or unrelated setup failure credit.
2. Parent-first/root-missing COMMIT failure, root-first/late attachment rejection, every parent-history
   attack and global cross-Session id collision on both drivers and recursive-trigger settings.
3. Six real positive admissions against full frozen real parents and one negative for every §4
   substate/correlation; parameterized CTE predicate controls are supplementary, not substitutes.
4. Both W-last admissions, omission/substitution/kind/Session/M/source/trace mismatch, post-COMMIT W
   attachment, capture candidate omission and wrong allocator/candidate; original lazy/FAILED W-last
   and ordinary/Turn Workspace order unchanged. No new absent-M W branch.
5. Failure after PSE CAS, binding, M, W, candidate allocation, rotate ref and terminal publication;
   each rolls back exactly with no lost prior rows or consumed allocator number. Probe COMMIT at
   every claimed forbidden prefix, not only explicit ROLLBACK in the test harness.
6. Expired/restored/stale claim and M handles, old versus new claim epoch, cross-child/scope/Session,
   retry after terminal M, unresolved W blocking retry, and no third takeover topology.
7. Secondary progress cannot be driven by another M; birth-state snapshots are retained while legal
   progress works; terminal root cannot claim wrong or incomplete result; no per-member success is
   represented as whole-batch success or premature scope release.
8. Full PRAGMA table/FK/candidate-key/collation/object ledger, all INSERT/UPDATE/DELETE program
   preparation, deferred-edge ledger, reverse-totality/replace coverage and exact local/global
   position inventory on node:sqlite and better-sqlite3. Add sensitivity mutations for each guard.

`[U]` Then apply the smallest fresh-only source GREEN and close retained B1/B2/B3/temporal/manifest,
Stage-1–3/Stage-2, scope/rotate/recovery, adjacent and aggregate tests, both project typechecks plus
strict tests-only typecheck where required, diff hygiene and physical-layout benchmark. Exact
commands/counts and their source generations go in the later annex and receipt; no passing subset
waives a named failing gate. Only the complete Stage-4 exit conjunction permits its completion
receipt, live-plan update and next handoff, followed by Stage 5 under the same full goal.

## 9. Material choices to disposition and adversarial questions

`[A]` Recommended selections, as one package: six typed immutable relations under the existing three
owners; the exact header/key and six substate families; the two explicitly bounded binding-to-future-W
edges while preserving W -> M immediate; complete XOR/reverse/history closure; #60 inventory 25 -> 31.
This packet does not authorize an unnoticed different option if review exposes a contradiction.

`[U]` Attack the five most likely failures before selecting literal work:

- Does a binding become a meaningless authorization token because its real secondary join is weak?
- Can Workspace bind the wrong operation, omit it at COMMIT, or require an impossible cyclic order?
- Do proposed birth/terminal substates accidentally forbid a necessary genuine retry or cleanup path?
- Can current-owner fences be bypassed after restore, or do they wrongly rewrite creator history?
- Can a narrower green suite hide broken ordinary/lazy/FAILED graphs or a committed partial terminal?

`[U]` Request one read-only high Opus review of this WHOLE scope packet, input ledger and exact cited
current sources. Return severity-ranked counterexamples, minimal recommendations and whether any
material choice is unresolved. Do not implement, edit, spawn a second reviewer or infer acceptance
from this request. The reviewed artifact and all dispositions will be preserved separately.
~~~~

## PRIMARY SOURCE: docs/research/stage-04-claim-purpose-parent-scope-inputs-20260910.json (complete)

Source SHA-256: 771b803e0c3bde0128dab286d3989f82bcbb944ee7feb2f259b0d2aec469464b

~~~~text
{
  "status": "SCOPE INPUTS VERIFIED; no proposed DDL executed or implementation credited",
  "packet": {
    "path": "docs/research/stage-04-claim-purpose-parent-scope-packet-20260910.md",
    "sha256": "0f1fb3406a8f35eee8feb5571218595235818acf287816d3c24764b4fea15d8b",
    "bytes": 27783,
    "lf": 345
  },
  "branch": "feat/assistant-ui-agent-messaging",
  "head": "0d6c56d9bf17a468300880ee98086d32f1b72a3d",
  "index": {
    "path": ".git/index",
    "sha256": "405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b"
  },
  "repositoryRuntime": {
    "files": 261,
    "sha256": "4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939"
  },
  "isolatedRuntime": "/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime",
  "isolatedSources": [
    {
      "path": "src/platform/registry-admin-policy-v12-publication-contribution.ts",
      "sha256": "70256936c48bfc167ad8b5fd585368928376075da2e3ca5c80ed70b5b5d9564c"
    },
    {
      "path": "src/platform/sandbox-profile-v1.ts",
      "sha256": "7c124cfabcc1ebc46dfb54e824cdb3f52115b4c42cd4efa0acacf89ea728293e"
    },
    {
      "path": "src/platform/canonical-final-v12-model-profile.ts",
      "sha256": "7b7cbaaf7d5918be7e5e7de39212fef3fbd25b06dc46eab3161f9ff31119fad7"
    },
    {
      "path": "src/deployment-binding-authority-v4-schema.ts",
      "sha256": "606aaa4409b41f4f59cd1449bb91c722ac95050bf56d09e8933bffc74ebcf6c3"
    },
    {
      "path": "src/platform/session-proof-ledger-v12-schema.ts",
      "sha256": "52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc"
    },
    {
      "path": "src/platform/session-execution-v12-schema.ts",
      "sha256": "953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470"
    },
    {
      "path": "src/platform/session-genesis-v12.ts",
      "sha256": "6fd31f5a78e582e474d759459ca75c578be89b9d0886042c37d49834779d25a8"
    },
    {
      "path": "src/platform/session-mutation-v12-schema.ts",
      "sha256": "006c07f2ffa462c8a7d9e0b82e8b115b89afba4e7d870fe068cecb19db9ab299"
    },
    {
      "path": "src/platform/session-interaction-event-v12-schema.ts",
      "sha256": "ddebb4d15de2680d6636728ecd82472d95499aa06cf552cce80f6009001e8df8"
    },
    {
      "path": "src/platform/session-tree-navigation-v12-schema.ts",
      "sha256": "80450b7093bd749b40176132af19aaa609b5b89d58bb28fd7de7650810859b64"
    },
    {
      "path": "src/platform/session-transcript-action-v12-schema.ts",
      "sha256": "3426d2375ec698b83d57671ed14933e063163d0b0ef0cb55e037d0a3f28b8d14"
    },
    {
      "path": "src/platform/assertion-consumption-v12.ts",
      "sha256": "dd4e0a6b1923b3f3b1ecf7bb283ccc5c441929593288ee76a3367a88e0208ceb"
    },
    {
      "path": "src/platform/ordinary-admin-mutation-purposes-v12-schema.ts",
      "sha256": "f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab"
    },
    {
      "path": "src/platform/session-route-v12-schema.ts",
      "sha256": "c9c1dc75692f204a1cc48517c2facdd049ff7adf32d60a68d43ee11763fe77b6"
    },
    {
      "path": "src/platform/session-lifecycle-v12-schema.ts",
      "sha256": "672e26272e829ec08b1f44914c2a64d749b198965decdfe99df8137eb27fdf75"
    },
    {
      "path": "src/platform/session-startup-v12-schema.ts",
      "sha256": "7a824c9be9354b9ede65a1ab4fed7f7a5bf823a25b22ac7ea8a507e9bba3a1bb"
    },
    {
      "path": "src/platform/session-workspace-v12-schema.ts",
      "sha256": "280545f5ceeee91886ddcdf127816f747e07b58b27ccd1cdc5de937c4c2e6d9a"
    },
    {
      "path": "src/platform/session-retirement-v12-schema.ts",
      "sha256": "95c54316ff6fda6f19dac989e431653d86bce32416c62ddba4b7bc867258d60f"
    },
    {
      "path": "src/rotate-authority-schema-v12.ts",
      "sha256": "499ed575004854f93d783a8f01ff6948a0ff2e64c8bcf3237ac50a3d4f76ddf2"
    },
    {
      "path": "src/scope-claim-recovery-authority-schema-v12.ts",
      "sha256": "065b5deb08b67a35a7e9dbd8e4f8781b45ddde06f0b37e9d0fab9d224a213b28"
    },
    {
      "path": "src/scope-command-authority-schema-v12.ts",
      "sha256": "211c068cfb4d92223c85440c43dd5e30069686771d5d335aad7ed613e0b45e8f"
    },
    {
      "path": "src/scope-command-rotate-composition-schema-v12.ts",
      "sha256": "20c8109da98f21d6f882566a518856bf1280d2b9cccb017c408eeae120b50be9"
    },
    {
      "path": "src/platform/session-authority-v12-cross-guards.ts",
      "sha256": "47ce8910b672ddac36733b590268509b66a5b65807b40d76686f5263d6590d83"
    }
  ],
  "docs": [
    {
      "path": "AGENTS.md",
      "sha256": "221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d",
      "bytes": 4381,
      "lf": 67
    },
    {
      "path": "docs/core-principles.md",
      "sha256": "bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10",
      "bytes": 15577,
      "lf": 215
    },
    {
      "path": "docs/decisions.md",
      "sha256": "8e46201aff8d0a9c1e30bba586d5d117824a79c7fa6a0c2d110621758c34e293",
      "bytes": 517876,
      "lf": 6632
    },
    {
      "path": "docs/falsified.md",
      "sha256": "28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af",
      "bytes": 109576,
      "lf": 1261
    },
    {
      "path": "docs/specs/route-turn-authority.md",
      "sha256": "a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4",
      "bytes": 700434,
      "lf": 9886
    },
    {
      "path": "docs/specs/lifecycle.md",
      "sha256": "a8d95b40e1200174450ef3f4372f2f447bd8d4abd412c00d73421767655e4f05",
      "bytes": 31440,
      "lf": 409
    },
    {
      "path": "docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md",
      "sha256": "61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd",
      "bytes": 51870,
      "lf": 573
    },
    {
      "path": "docs/research/stage-04-purpose-parent-scope-gap-20260910.md",
      "sha256": "eb85ec8820d13027f12107ced4a59eea24d60495b99bf091c73ac7c7a7455de6",
      "bytes": 7494,
      "lf": 93
    },
    {
      "path": "docs/research/stage-04-purpose-parent-gap-evidence-20260910.json",
      "sha256": "de62888858b133147084d8c2614ca7f98623dffc8c06365fdd46d7fc05869935",
      "bytes": 44753,
      "lf": 1672
    },
    {
      "path": "docs/handoffs/stage-03-profile-parent-key-to-stage-04-20260910.md",
      "sha256": "89d286346f81eab458a08ecd2f89a62cca61d75119f72ce92f18006f7dd1d1eb",
      "bytes": 4677,
      "lf": 65
    }
  ],
  "rawInventory": {
    "path": "/tmp/agent-platform-stage4-successor-20260910.RO2F50/inventory-mutation-birth-authority.json",
    "sha256": "237f51c9f062919d32459dd364a3f381ab1085f48a150c9629eb93a599c5bbea"
  },
  "engines": [
    {
      "driver": "node:sqlite",
      "sqlite": "3.51.3",
      "objectCount": 503,
      "tableCount": 76
    },
    {
      "driver": "better-sqlite3",
      "sqlite": "3.53.4",
      "objectCount": 503,
      "tableCount": 76
    }
  ],
  "keyProofs": [
    {
      "driver": "node:sqlite",
      "sqlite": "3.51.3",
      "keys": [
        {
          "table": "mutations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "turn_id"
          ],
          "index": "sqlite_autoindex_mutations_2"
        },
        {
          "table": "route_retirements",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "retirement_id"
          ],
          "index": "sqlite_autoindex_route_retirements_2"
        },
        {
          "table": "prepared_route_startups",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "route_id"
          ],
          "index": "sqlite_autoindex_prepared_route_startups_2"
        },
        {
          "table": "workspace_operations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "operation_id"
          ],
          "index": "sqlite_autoindex_workspace_operations_3"
        },
        {
          "table": "workspace_operations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "operation_id",
            "mutation_id"
          ],
          "index": "sqlite_autoindex_workspace_operations_4"
        },
        {
          "table": "prepared_route_startup_cleanup_routes",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "recovery_operation_id",
            "route_id"
          ],
          "index": "sqlite_autoindex_prepared_route_startup_cleanup_routes_2"
        },
        {
          "table": "platform_session_transcript_versions",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "transcript_version"
          ],
          "index": "sqlite_autoindex_platform_session_transcript_versions_1"
        },
        {
          "table": "platform_session_workspace_versions",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "workspace_version"
          ],
          "index": "sqlite_autoindex_platform_session_workspace_versions_1"
        },
        {
          "table": "platform_session_lifecycle_reconciliations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "reconciliation_id"
          ],
          "index": "sqlite_autoindex_platform_session_lifecycle_reconciliations_2"
        },
        {
          "table": "platform_agent_config_versions",
          "columns": [
            "org_id",
            "agent_id",
            "config_version",
            "configuration_digest",
            "resolved_bundle_digest"
          ],
          "index": "sqlite_autoindex_platform_agent_config_versions_3"
        },
        {
          "table": "route_generations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "route_id",
            "generation",
            "sandbox_instance_id",
            "deployment_epoch",
            "config_version",
            "configuration_digest",
            "resolved_bundle_digest"
          ],
          "index": "sqlite_autoindex_route_generations_5"
        }
      ]
    },
    {
      "driver": "better-sqlite3",
      "sqlite": "3.53.4",
      "keys": [
        {
          "table": "mutations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "turn_id"
          ],
          "index": "sqlite_autoindex_mutations_2"
        },
        {
          "table": "route_retirements",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "retirement_id"
          ],
          "index": "sqlite_autoindex_route_retirements_2"
        },
        {
          "table": "prepared_route_startups",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "route_id"
          ],
          "index": "sqlite_autoindex_prepared_route_startups_2"
        },
        {
          "table": "workspace_operations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "operation_id"
          ],
          "index": "sqlite_autoindex_workspace_operations_3"
        },
        {
          "table": "workspace_operations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "operation_id",
            "mutation_id"
          ],
          "index": "sqlite_autoindex_workspace_operations_4"
        },
        {
          "table": "prepared_route_startup_cleanup_routes",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "recovery_operation_id",
            "route_id"
          ],
          "index": "sqlite_autoindex_prepared_route_startup_cleanup_routes_2"
        },
        {
          "table": "platform_session_transcript_versions",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "transcript_version"
          ],
          "index": "sqlite_autoindex_platform_session_transcript_versions_1"
        },
        {
          "table": "platform_session_workspace_versions",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "workspace_version"
          ],
          "index": "sqlite_autoindex_platform_session_workspace_versions_1"
        },
        {
          "table": "platform_session_lifecycle_reconciliations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "reconciliation_id"
          ],
          "index": "sqlite_autoindex_platform_session_lifecycle_reconciliations_2"
        },
        {
          "table": "platform_agent_config_versions",
          "columns": [
            "org_id",
            "agent_id",
            "config_version",
            "configuration_digest",
            "resolved_bundle_digest"
          ],
          "index": "sqlite_autoindex_platform_agent_config_versions_3"
        },
        {
          "table": "route_generations",
          "columns": [
            "org_id",
            "agent_id",
            "session_id",
            "route_id",
            "generation",
            "sandbox_instance_id",
            "deployment_epoch",
            "config_version",
            "configuration_digest",
            "resolved_bundle_digest"
          ],
          "index": "sqlite_autoindex_route_generations_5"
        }
      ]
    }
  ],
  "workspaceImmediateEdge": {
    "path": "src/platform/session-workspace-v12-schema.ts",
    "sha256": "280545f5ceeee91886ddcdf127816f747e07b58b27ccd1cdc5de937c4c2e6d9a",
    "sql": "FOREIGN KEY (org_id, agent_id, session_id, mutation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id),"
  },
  "limits": [
    "Existing parent-key evidence only; no executable proof of proposed tables, substates, XOR, terminal ordering or safety.",
    "Whole inventory came from the previously executed pinned two-driver generation; this script revalidates bytes, not a fresh database execution."
  ]
}
~~~~

## PRIMARY SOURCE: AGENTS.md (complete)

Source SHA-256: 221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d

~~~~text
# Repository Instructions

These instructions apply to every task in this repository: answering questions, analysis, design, planning,
implementation, review, debugging, testing, operations, and documentation.

## Mandatory foundation for every task

Before doing any repository work, read [docs/core-principles.md](docs/core-principles.md) in full and comply
with it. The principles apply to every task, not only architecture proposals. Do not bypass, reinterpret, or
weaken them for convenience.

Before proposing or changing a mechanism, also read:

1. [docs/decisions.md](docs/decisions.md) — the current accepted decisions and their reasoning.
2. [docs/falsified.md](docs/falsified.md) — plausible mechanisms already disproved by source inspection or
   adversarial tests.
3. The relevant buildable spec under [docs/specs/](docs/specs/).

If a request, implementation, spec, or accepted decision appears to conflict with a core principle, stop and
surface the conflict to Boss before proceeding. Do not resolve it silently. A confirmed principle change must
update both `docs/core-principles.md` and `docs/decisions.md` in the same change.

Any future nested `AGENTS.md` may add local constraints but must not weaken or override the core principles.

## Required problem-solving method

For every problem:

1. Return to the product invariant before choosing a mechanism. Identify whether the affected state belongs
   to an Agent, Session, sandbox instance, workspace, configuration, Transcript, or control-plane authority.
2. Name the trust boundary and the component that owns the decision. Do not move platform authority into the
   sandbox or interaction-application visibility into the platform.
3. Distinguish verified current behaviour, accepted target design, assumptions, and open gates. Never present
   a planned component as built.
4. Prefer the smallest mechanism that preserves the principles. Do not cargo-cult an industry pattern.
5. If a code or architecture choice is genuinely uncertain and would materially change the result, ask Boss
   before choosing it.
6. Do not add backward-compatibility code unless Boss explicitly requests it.
7. Before delivery, perform an adversarial review: attack the result for logical gaps, incorrect facts, a
   simpler design, boundary bypasses, and failure/recovery behaviour. Fix the likely failure points and report
   the verification performed.

## Codebase facts worth not re-deriving

- Use `pi/packages/agent` (`@earendil-works/pi-agent-core`). Never use `pi/packages/coding-agent`: its tools
  reach the host directly and its extension loader executes arbitrary TypeScript.
- `packages/agent` is host-free: exactly one file (`harness/env/nodejs.ts`) touches the host, and it is the
  `NodeExecutionEnv` implementation. That property does not automatically extend to tools added here.
- `AgentHarnessOptions.env` and `.session` are independent fields (`types.ts:825-826`). `SessionStorage`
  (`types.ts:451-465`) is a pure abstract interface; this is how Transcripts remain outside the sandbox.
- `ExecutionEnv extends FileSystem` (`types.ts:340`), so passing the sandbox environment as Session storage
  can compile silently. Enforce the separation with a branded type or lint rule.
- Operation methods must never throw (`types.ts:256-258`). Map RPC failures to `FileError` or
  `ExecutionError` codes.

## Documentation and communication conventions

- Address Boss as “Boss” at the beginning of every response. Conversation with Boss is in Chinese.
- Code, comments, tests, and repository documents are in English unless Boss explicitly requests otherwise.
- Design documents use evidence markers: `[V]` verified at file:line or measured; `[R]` refuted by adversarial
  review with the corrected form shown; `[A]` assumption requiring confirmation; `[U]` unverified and gating a
  decision. Normative requirements in `core-principles.md` use MUST/NEVER semantics; empirical support still
  uses evidence markers. A factual claim without a marker reads as unverified.
- Decisions belong in `docs/decisions.md` with reasoning, not only an outcome. Preserve reversals instead of
  deleting history.
- Use the latest explicit `ACCEPTED` decision for current mechanisms. If it conflicts with the principles or
  another live spec, flag and repair the drift rather than choosing whichever text is convenient.
~~~~

## PRIMARY SOURCE: docs/core-principles.md (complete)

Source SHA-256: bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10

~~~~text
# Core Platform Principles

**Status:** normative design contract for this repository.

This document states the properties that must remain true while the implementation evolves. It answers
**what the platform is and what it must protect**. Concrete mechanisms, evidence, reversals, and open
questions belong in [decisions.md](decisions.md), [falsified.md](falsified.md), and the buildable specs.

These principles apply to product design, implementation, review, debugging, testing, operations, and
documentation. If a proposal conflicts with a principle, do not hide the conflict behind an implementation
detail. Surface it to Boss. A confirmed principle change must update this file and
[decisions.md](decisions.md) in the same change.

## 1. The product is a multi-tenant Agent platform, not a generic sandbox service

- An **Agent** is a long-lived logical identity with versioned configuration, capabilities, policy, and a
  security scope. It is not a long-running process or VM.
- A **Session** is a resumable unit of conversation and work owned by an Agent.
- A **sandbox instance** is temporary compute used by one Session while it needs tenant-code or tool
  execution. It may be destroyed and rebuilt without destroying the Agent or Session.
- Users may experience an Agent as continuously available, but durable identity and state create that
  experience—not always-on compute.
- The target population is about 100 registered Agents, with 1,000 Sessions per Agent: roughly 100,000
  resumable Sessions in total.
- The production sandbox target is 50 concurrently sandbox-bearing Sessions per Agent: a fleet-wide peak
  of 5,000 HOT sandboxes, distributed across Runtime processes and sandbox hosts. This does not define the
  separate limit for Sessions doing model-only or control-plane work without a sandbox; that Runtime-only
  concurrency limit remains `[U]`. Durable-state sizing uses the 100,000-Session population; per-Agent and
  fleet sandbox-admission gates use 50 HOT sandboxes per Agent and 5,000 HOT sandboxes respectively.

## 2. State scope and lifetime are explicit

Do not collapse these nouns into a single meaning of “sandbox”:

| State | Scope | Lifetime and source of truth |
|---|---|---|
| Agent identity and configuration | per Agent | long-lived, versioned, control-plane state |
| Session | per Agent + Session | resumable work unit with its own attribution and transcript |
| Sandbox instance | per concurrently sandbox-bearing, HOT Session | ephemeral, created on demand, idle-evicted, never the source of truth; absent for model-only or inactive Sessions |
| Workspace files | per Session | durable in CAS/object storage for the declared retention period (currently 30 days) |
| Transcript | per Session, searchable within the Agent boundary | control-plane database; outlives sandbox compute and may outlive workspace files |

Configuration includes the Agent's tools, skills, prompt, and policy. The control plane publishes it as a
versioned projection; a Session does not author its own authority.

## 3. Sessions isolate mutable execution state

- A Session may be shared by multiple authenticated actors. Turns for one resolved Session are serialized;
  explicitly parallel tool calls within an authorized round do not change Session ownership or attribution.
  Multiple Sessions of the same Agent may run concurrently.
- Each concurrently sandbox-bearing, HOT Session has its own sandbox instance, process space, daemon,
  writable workspace, current directory, environment, and temporary dependencies. A model-only or inactive
  Session may have no sandbox instance at all.
- Sessions of one Agent do **not** share a writable workspace. One Session's `cd`, `git checkout`, package
  install, file write, or process must not alter another Session.
- Sessions may share immutable Agent configuration and Agent-scoped searchable history. That does not make
  their mutable execution state shared.
- Cross-Session file or artifact sharing must be explicit, versioned, authorized, and auditable—for example
  through Git, an artifact store, or a control-plane service. A shared writable directory is not an
  acceptable shortcut.

Session isolation prevents races and contamination. It is not a second confidentiality boundary inside an
Agent: the Agent remains the platform's principal boundary.

## 4. Authority flows from the control plane to the execution plane

- Identity, Agent registry, configuration, platform permissions, tool/capability/egress allowlists,
  credential sources, transcript ownership, and audit state are platform control-plane facts. These do not
  include the interaction application's external-conversation and actor access lists defined in section 6.
- Nothing outside the sandbox may read an authorization decision from sandbox files, environment variables,
  sandbox- or tenant-provided manifests, model output, or tenant-authored code. A tool manifest stored and
  validated by the control plane may be trusted configuration data; it must remain declarative data and must
  never become tenant code executed by the Runtime.
- The sandbox receives only the rendered, least-privilege material needed for the current Session, actor, and
  turn. Possession of sandbox state never grants or widens authority.
- Model access, privileged external actions, and policy-controlled egress are brokered by trusted platform
  components. Tenant code does not receive control-plane master credentials.
- Any capability byte exposed to tenant code must be treated as readable, copyable into `/workspace`, and
  printable into the Transcript. Capture allowlists do not make an exposed credential non-persistable.
  Prefer short-lived, narrowly scoped capabilities and control-plane brokering.

`[U]` The exact credential-projection mechanism is not closed. Until it is, no design may claim that credentials
cannot persist merely because environment variables or scratch paths are excluded from CAS capture.

## 5. Execution placement follows trust

- The shared Node Agent Runtime lives outside sandboxes and may multiplex many independent Session harnesses.
- Runtime-outside is justified only by real multiplexing and low marginal per-Session cost. Without that,
  the placement decision must be reopened; multiplexing is not an optional optimization.
- The Runtime and control plane must never execute tenant-authored modules, extensions, arbitrary TypeScript,
  or stdio MCP servers.
- Tenant-authored tools and arbitrary commands execute only inside the Session sandbox. Host-side tools are
  trusted platform code or narrow RPC adapters into the sandbox.
- Agent-authored workspace access and command execution cross the `ExecutionEnv` boundary. A convenient host
  filesystem or subprocess fallback violates the architecture.

The current accepted target production engine is Firecracker with jailer, driven by a long-lived sandbox
host. That is an implementation decision, not the principle itself. A replacement must preserve the same
isolation, real-workload compatibility, lifecycle, and evidence gates and must be recorded in
[decisions.md](decisions.md).

## 6. Boundary ownership is not delegated accidentally

- The platform's hard confidentiality and authorization boundary is the **Agent** (`org_id + agent_id`).
- Who may see, invoke, join, or continue a particular Session is decided by the interaction application—Web,
  Slack, Teams, or another client—using that application's access model.
- Before routing any message or resume request to an Agent, the interaction application MUST pass two
  independent gates: the Agent is allowlisted for that external conversation (channel, chat, thread, or DM),
  and the authenticated actor is entitled for that Agent in that conversation through an explicit user,
  group, or role rule.
- Conversation and actor identity MUST come from provider-verified event metadata, and entitlement MUST
  come from server-side application policy. Message text, model arguments, and caller-supplied identity
  fields cannot grant access; missing or unverifiable policy data MUST fail closed.
- Installing an Agent in a workspace, adding it to a channel, channel membership, message visibility, or a
  mention MUST NOT by itself authorize invocation. The interaction application MUST re-evaluate current
  conversation and actor entitlement on every message and resume, not only when the Agent or Session is
  created.
- A denied event may be audited by the interaction application, but it MUST NOT create or continue a
  platform Session, enter the Agent Transcript, reach the model, or trigger Agent-driven side effects.
- The platform accepts an authenticated, application-authorized actor assertion, records attribution, and
  guarantees that an operation never crosses the Agent boundary.
- Search scope comes from authenticated server-side claims. Caller-supplied arguments may narrow a result but
  must never widen it.
- An Agent's credential scope must be safe for everyone any interaction application authorizes to reach
  that Agent. If it is not, create separate Agents rather than inventing a hidden Session-level authority
  boundary.

How a user, channel, or thread maps to a Session—and how that application stores its conversation and actor
allowlists—remains an interaction-application choice. Do not hard-code one application's model into the
platform authorization layer.

## 7. Isolation controls are structural

- `Shell.exec` bypasses RPC-layer path validation. Path strings, tool allowlists, prompt-injection detectors,
  and RPC tokens are not containment boundaries.
- Bytes that a Session must not access must not exist in its mount namespace. The production shape uses a
  per-Session mount namespace, `pivot_root`, unprivileged tenant processes, and no host directory sharing.
- `openat2`, path policy, and endpoint authentication provide defence in depth and correctness. They do not
  replace namespace isolation.
- Tenant code must not have guest root, `CAP_SYS_ADMIN`, module loading, raw device access, or authority to
  reconfigure the sandbox boundary.
- Host paths must not be exposed through `virtio-fs`. Durable data crosses a controlled CAS/block-storage
  path instead of asking host code to resolve tenant-controlled paths.
- The selected daemon and connection determine which Session receives an RPC; the wire protocol intentionally
  carries no caller-supplied Session ID. A reusable socket path or token is not durable proof that the mapping
  is still current, so every route must be fenced against stale path, socket, token, and generation reuse.

`[U]` The final production RPC topology remains open: endpoint authentication is defence in depth, and the current
in-guest listener must not be described as a completed containment solution.

## 8. Durable state survives disposable compute

- The Transcript lives in the control plane, never in the sandbox filesystem.
- The per-Session workspace delta in CAS is the durable filesystem source of truth.
- HOT-to-WARM eviction crosses a durability barrier: capture and commit required state before destroying the
  instance.
- A VM snapshot is a disposable, host-local WARM cache. It is never the durable source of truth and may be
  invalidated by upgrades, host changes, corruption, or pressure without data loss.
- Restore creates or resumes compute from authoritative control-plane state, the current allowed
  configuration, and the durable workspace—not from trust in an old VM.
- HOT/WARM/COLD lifecycle and idle eviction are foundational to the cost model. “Agent exists” must never be
  implemented as “one VM runs forever.”

## 9. Attribution precedes persistence and side effects

- `agent_id`, `session_id`, `turn_id`, sequence, actor identity, and trace context must exist before the first
  production row or external side effect.
- Multi-actor steering requires attribution at action granularity, not merely one actor per conversation.
- Session resume is an audited event. It uses the current actor's delegated authority; it never silently
  reuses the authority of the actor who created the Session.
- Ownership fields required for isolation or search must be non-null from day one. They cannot be recovered
  reliably by a later migration.

## 10. Evidence and implementation status are part of correctness

- Keep `[V]` verified or measured, `[R]` refuted and corrected, `[A]` assumption, and `[U]` unverified and
  decision-gating distinct.
- Never describe target architecture as implemented fact. `[V]` The current walking skeleton validates the
  Runtime-to-`ExecutionEnv` seam, multiplexing, per-Session mount/IP-network containment, hardened tenant
  execution, and generation-bound routing across four concurrent Session slots (including two Sessions of
  one Agent). Its single-node SQLite slice also validates stable Agent/Session identity, Web policy APIs,
  immutable configuration and Tool/Skill assets, exact resolved-bundle handoff, and local route/Turn/
  Transcript fencing. The checked-in Stage 03 functional-preview slice adds generation-owned local Workspace
  bundles and immutable bytes, fenced candidate publication, capture/hydrate, expiry, whole-object GC,
  Docker quiescence/retirement, and single-node backup/offline restore. At the Stage 03 close-out, typecheck,
  38/38 authority, 49/49 local durability and 7/7 Docker durability passed; its final exact Fable 5/high review found no unresolved
  P0/P1/P2. None of this is a deployable or production control plane: real
  Web-provider composition, user-facing administration, Firecracker fleet, production object storage/CAS
  lifecycle, brokered egress, production AF_VSOCK topology, cross-host authority, scale, and the complete
  multi-tenant system remain unbuilt.
- Read [falsified.md](falsified.md) before proposing an isolation mechanism. A plausible mechanism already
  broken by an adversarial test does not become valid through repetition.
- Security and isolation tests require positive controls, negative controls, cross-Session probes, and failure
  recovery. A green happy path is not boundary evidence.
- When documents disagree, do not silently select the convenient statement. Preserve the core principle,
  consult the latest explicit `ACCEPTED` decision for the current mechanism, surface the drift, and repair the
  conflicting documentation when it is in scope.

## Current accepted target realization, not eternal principle

The target design currently selects the following mechanisms. They are not all implemented, and they remain
replaceable through an explicit decision:

- Firecracker + jailer on dedicated bare-metal Linux/KVM hosts for production sandbox instances.
- One sandbox instance per concurrently sandbox-bearing, HOT Session; a long-lived sandbox host manages
  instance churn rather than one Kubernetes Pod per Session.
- Postgres-backed Transcript storage and CAS/object-backed per-Session workspace persistence.
- A shared, multiplexed Node Runtime outside sandboxes, connected to the guest daemon over an authenticated,
  Session-fenced RPC channel.

`[U]` Production gates include real microVM density, first-tool latency, vsock behaviour, credential
projection, lifecycle recovery, control-plane route authority, generation-unique UDS allocation,
full-turn lease/drain, generation CAS for persistence and external side effects, and distributed recovery.
The rig's point-admission and channel-generation fencing is `[V]`; it must not be generalized into those
unbuilt production guarantees by wording.
~~~~

## PRIMARY SOURCE: docs/research/stage-04-purpose-parent-scope-gap-20260910.md (complete)

Source SHA-256: eb85ec8820d13027f12107ced4a59eea24d60495b99bf091c73ac7c7a7455de6

~~~~text
# Stage-4 claim-owned purpose-parent scope gap

**Status:** `[V] VERIFIED PHYSICAL GAP / [U] MATERIAL PARENT-LAYOUT SELECTION REQUIRED`

## Outcome

`[V]` Current isolated schema composition is valid SQLite and passes the previously recorded 399-case
drafting suite, but it cannot yet implement the accepted complete Admin purpose XOR from existing declared
parent edges. The missing decision is the concrete claim-owned, per-mutation secondary purpose-parent
layout and its substate binding. This is not another SHA-copy gate, a Claude login problem, a failed test
that can be waived, or a reason to replace the full Stages 1–16 goal.

`[U]` Do not silently create more typed relations, turn an existing lifecycle row into a per-mutation
record, alias its id to a mutation id, weaken the XOR, or defer this physical dependency to Stage 9.
No such change is implemented by this diagnostic. Boss direction is required for the material scope choice.

## Accepted contracts that must both survive

- `[V]` Decision #46 at `docs/decisions.md:4540` requires exactly one compatible retained purpose parent
  visible before Admin M birth, with a deferred parent-to-future-M edge and exact Session/purpose/snapshot/C
  equality. It explicitly distinguishes the previously committed common lifecycle child from that parent.
- `[V]` Decision #47 and `docs/specs/route-turn-authority.md:5962` preserve ordinary versus typed topology;
  a purpose string or the common claim child cannot choose or replace the secondary parent.
- `[V]` The six claim-owned purposes are SCOPE_DRAIN, ROUTE_RETIRE, WORKSPACE_CAPTURE, STARTUP, RESTORE and
  CLEANUP. `route-turn-authority.md:6412` explicitly says the common-child six-row matrix is not proof of the
  secondary operation/substate, and `:6150` leaves those concrete secondary parents/substates unimplemented.
- `[V]` Decision #60 at `docs/decisions.md:6295` selects 25 transitive relations and exact owner paths;
  the confirmed supplemental packet fixes their relation spellings/ownership and requires complete purpose
  closure. It does not select additional per-mutation claim-purpose relations or their substate matrix.
- `[V]` Decision #62 delegates ordinary byte acceptance, not genuinely uncertain material design or scope
  expansion. It cannot be used to hide this missing parent-layout choice.

## Reproducible current-state evidence

`[V]` Run `node docs/research/.stage-04-purpose-parent-gap.mjs`. The read-only probe verifies every source
pin and the complete raw inventory from the last passing generation, then compares all 76 table ledgers
from both actual engines. Both report 503 explicit objects / 76 tables. The probe scans all 15 tables with
direct foreign keys to mutations; it does not infer completeness from a filename search.

| Candidate family | Verified current physical fact | Why it does not close the missing contract |
|---|---|---|
| scope_drains | no FK to M; scope/batch-level common lifecycle child | Already committed common child is explicitly not the per-Session, per-mutation purpose parent. |
| route_retirements | no FK to M | Its independent retirement identity and substate are not a retained exact link to a pre-minted Admin. |
| prepared_route_startups | no FK to M | INTENDED startup is created with its batch before later claim-owned mutation admission; it is not a new purpose row for each admitted mutation. |
| prepared_route_startup_cleanup_operations / cleanup_routes | neither has an FK to M | Existing batch/route cleanup identities do not identify a child-first Admin purpose record. |
| workspace_operations | exact Session mutation FK exists but is immediate | Current W-before-M insertion is impossible under this FK; simply making the already-running mutation a parent does not satisfy claim-purpose-before-M. Its CAPTURE/RESTORE contracts must be reconciled explicitly. |
| ordinary / navigation / lazy-recovery / FAILED-recovery parents | have their own real M links | These are distinct accepted topologies and cannot be repurposed to admit claim-owned work. |
| Workspace candidates and Action/event/proof/consumption rows | some reference M | They retain other accepted evidence and ordering; an M FK alone does not make them Admin purpose parents. |

`[V]` The raw Workspace FK is preserved verbatim in the evidence; its declaration has no deferrability
clause. The five startup/drain/retirement candidate tables above have zero direct M FK columns on both
engines. This does not mean all typed parents are missing or that existing complete table declarations
should be discarded. It identifies a missing per-mutation binding and ordering decision, not a missing
SQLite parent name.

`[V]` Probe SHA-256:
`d4bc9d8ed3611da5289d1c81b8d3d032a816689fea3d4f298e5a228cd996b1be`.
Evidence: `docs/research/stage-04-purpose-parent-gap-evidence-20260910.json`, SHA-256
`de62888858b133147084d8c2614ca7f98623dffc8c06365fdd46d7fc05869935`.
The evidence includes exact source/raw-inventory pins and all candidate columns/direct M edges.

## Recommended next decision, not selected implementation

`[A]` Prepare one complete supplemental material scope packet for the claim-owned purpose-parent cut.
Keep the accepted per-mutation typed-parent semantics and all six purposes. Select the minimum concrete
retained secondary relations, their exact owner paths/cardinalities, mutation-id bindings, immutable
post-admission snapshots/C, underlying lifecycle/secondary keys and legal birth substates. Audit all
transitive dependencies and every required statement order before presenting the packet; do not just add
one convenient STARTUP row and discover the other purposes later.

`[A]` Prefer explicit narrowly typed claim-purpose bindings to overloading long-lived lifecycle rows or
weakening existing topology. Whether any existing typed operation can serve directly must be demonstrated
with its complete birth/retry/retention graph, including Workspace CAPTURE/RESTORE timing. Do not presume
that six semantic purposes necessarily require six new tables; that exact material selection belongs in
the packet, not an undocumented implementation guess.

`[U]` The packet must state any bounded correction to Decision #60's relation/owner inventory and the
exact XOR/reverse-count semantics. Preserve ordinary/navigation/recovery ownership, the four-field common
claim link, no root selector/target-C addition, and the six currently enumerated authority-DML paths unless
separately justified and explicitly accepted. Stage 8/9 operational behavior remains out of scope.
Use the existing one-substantive-Opus-review rule; do not request Fable or a second model. Decision #62 still
removes routine digest-copy confirmation; the unresolved gate is the material choice itself.

## Preservation and continuation

`[V]` No runtime draft or repository runtime source was changed in this diagnostic turn. The last complete
drafting generation remains 399/399 plus strict typecheck, not Stage-4 completion. The complete-annex Opus
review remains unused. Branch/HEAD/index and the repository runtime aggregate remain the previously pinned
generation. All old packets, receipts and untracked files are retained.

`[U]` Await Boss direction on preparing this material scope correction. Do not advance to Stage 5, claim
Stage 4 complete, replace the persistent goal, or label the goal complete. This is the first turn identifying
this material gate, not three consecutive blocked goal turns; keep the product goal active.
~~~~

## PRIMARY SOURCE: docs/decisions.md lines 4076–4801

Source SHA-256: 8e46201aff8d0a9c1e30bba586d5d117824a79c7fa6a0c2d110621758c34e293

~~~~text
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

~~~~

## PRIMARY SOURCE: docs/decisions.md lines 6265–6401

Source SHA-256: 8e46201aff8d0a9c1e30bba586d5d117824a79c7fa6a0c2d110621758c34e293

~~~~text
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
~~~~

## PRIMARY SOURCE: docs/decisions.md lines 6501–6529

Source SHA-256: 8e46201aff8d0a9c1e30bba586d5d117824a79c7fa6a0c2d110621758c34e293

~~~~text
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
~~~~

## PRIMARY SOURCE: docs/specs/route-turn-authority.md lines 780–955

Source SHA-256: a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4

~~~~text
  agent_id                   TEXT NOT NULL
  session_id                 TEXT NOT NULL
  lifecycle_state            TEXT NOT NULL
    NEW | RESTORING | HOT | WARM | CAPTURING | COLD | EXPIRED | FAILED
  prepared_route_id          TEXT NULL
  current_route_id           TEXT NULL
  current_generation         INTEGER NULL
  next_generation            INTEGER NOT NULL
  admission_state            TEXT NOT NULL  # OPEN | DRAINING
  last_lifecycle_reconciliation_id TEXT NULL
  current_turn_id            TEXT NULL
  current_admin_operation_id TEXT NULL
  committed_transcript_head  TEXT NULL
  transcript_version         INTEGER NOT NULL
  workspace_manifest_id      TEXT NULL
  workspace_version          INTEGER NOT NULL
  cwd                        TEXT NOT NULL
  agent_env_json             TEXT NOT NULL
  row_version                INTEGER NOT NULL
  updated_at_ms              INTEGER NOT NULL
  PRIMARY KEY (org_id, agent_id, session_id)
```

A fresh row is inserted explicitly as `NEW`, `OPEN`, `next_generation = 1`, null route, owner,
last-lifecycle-reconciliation,
Transcript-head, and Workspace-manifest pointers, `transcript_version = 0`, `workspace_version = 0`,
`cwd = '/workspace'`, canonical `agent_env_json = '{}'`, and `row_version = 0`. `updated_at_ms` comes from
the authority database. These are creation values, not caller-overridable placement inputs. The v11 expiry
caches, `running_mutation_id`, `committed_leaf_id`, and `revision` do not exist in v12.

The markerless local publication fragment owns exactly the table plus
`platform_session_execution_birth_shape`, `platform_session_execution_update_shape`,
`platform_session_execution_no_replace`, and `platform_session_execution_retained`, in that order. Its
installation-phase assertion must run before later cross-authority triggers attach to this table. It owns no
parent table, seed, marker, writer, late guard, global manifest, or initializer and is not a usable authority
composition by itself.

Both local shape triggers compare the selected Transcript `(version, nullable head)` and Workspace
`(version, nullable manifest)` tuples to exact same-Session proof rows with nullable `IS`. This remains
necessary despite the composite foreign keys because SQLite `MATCH SIMPLE` skips a composite FK when a child
pointer is null. The update trigger also rejects decreases in either proof version. Final proof-birth and
cross-authority guards remain responsible for the stronger exact `OLD + 1`, publisher, retained-entry or
candidate, and current-owner rules.

The table has exactly ten outgoing foreign keys. The Session parent is `platform_sessions`; both route
parents are literally `route_generations`; the owner parent is `mutations`; the four immutable-selector
parents are the Transcript/Workspace proof tables below; and the FAILED-boundary parent is
`platform_session_lifecycle_reconciliations`. None declares `ON DELETE`, `ON UPDATE`, or `MATCH`. The seven
Session/route/proof foreign keys omit a deferrability clause and are immediate. Only the Turn owner, Admin
owner, and lifecycle-reconciliation selector are `DEFERRABLE INITIALLY DEFERRED`. There is no additional
table-level `UNIQUE`, explicit index, generated column, schema default, or v11 compatibility column.
The table is `WITHOUT ROWID`; its composite logical primary key is its sole physical identity and cannot be
bypassed through a second hidden replacement key.

`prepared_route_id` is deliberately present. It names the one non-current PREPARED route required by the
accepted STARTUP/RESTORE/CLEANUP birth proof. Preparation expiry remains on retained route/batch authority;
v12 has no Session-level prepared-route expiry cache.

`row_version`, not `updated_at_ms`, is the CAS token. Every real change to lifecycle, admission,
prepared/current route, the generation allocator, any owner pointer, Transcript head/version, Workspace
pointer/version, last-lifecycle-reconciliation selector, cwd, or agent-authored environment advances
`row_version` by exactly one in that same
statement. That statement writes `updated_at_ms = max(OLD.updated_at_ms, authority_database_now_ms)`.
If the authority payload is unchanged, neither `row_version` nor `updated_at_ms` may change; if it changes,
`row_version` must equal `OLD.row_version + 1`. Row-version decrement, jump, or standalone bump and
timestamp-only writes are rejected. A legitimate `next_generation` allocation is itself an authority-payload
change and therefore carries that one version bump. The old v11 `revision` was Workspace-oriented and may not
be reused.

`next_generation` is monotonically increasing per Session and is never decremented or reused. Failed
provisioning may leave gaps; a gap is safe, reuse is not. Wall-clock timestamps and random UUID ordering are
not generation counters.

The selected `transcript_version` and `workspace_version` are likewise nondecreasing in the local Session row.
This local rule prevents selection of an exact historical proof; the proof-birth guards below still require
each newly published proof to be exactly the preceding version plus one.

The authority, not the `RouteSpec` caller, mints `route_id`, the next generation, and
`sandbox_instance_id` together in the `INTENDED` transaction. None is an expected placement input or a
caller-selected id.

`current_route_id` is nullable because a model-only, WARM, COLD, EXPIRED, FAILED, or NEW Session has no current sandbox; a
product-archived Session must have neither a prepared nor a current route. `current_route_id` and
`current_generation` are either both null or both non-null with a positive
generation. The prepared pointer has an exact composite foreign key on
`(org_id, agent_id, session_id, prepared_route_id)`; it intentionally has no duplicate
`prepared_generation`. The current pointer has an exact composite foreign key on
`(org_id, agent_id, session_id, current_route_id, current_generation)`. The route parent exposes matching
BINARY unique keys, and CHECKs reject partial-null shapes and a prepared route that is also current.

Lifecycle and route pointers have one closed matrix: `NEW`, `WARM`, `COLD`, `EXPIRED`, and `FAILED` have no
prepared/current route; `RESTORING` has exactly one prepared route and no current route; `HOT` and
`CAPTURING` have no prepared route and exactly one current route/generation. `FAILED` is reachable only after
external-compute attribution and pointer cleanup are proved. The allowed honest failure-return edges are
specified in [lifecycle.md](lifecycle.md); every other lifecycle/pointer combination is rejected.

The nullable reconciliation selector has an exact deferred Session-scoped FK on
`(org_id, agent_id, session_id, last_lifecycle_reconciliation_id)` to the retained aggregate in §2.1B.
It is null at creation, changes only when crossing into or out of `FAILED`, and otherwise remains the most
recent boundary proof even as `row_version` advances. A same-database edge guard closes the nullable `IS`
comparison that SQLite `MATCH SIMPLE` cannot prove. `FAILED` requires it non-null; a non-FAILED Session may
have null before its first FAILED boundary or retain the last non-null recovery aggregate afterwards.

`current_turn_id` and `current_admin_operation_id` are mutually exclusive. The Turn and Admin owner pointers
each use a `DEFERRABLE INITIALLY DEFERRED` exact composite foreign key on Session
identity plus mutation id. This permits the accepted owner-first, mutation-row-second birth order in one
transaction. Mutation-side birth triggers prove the corresponding `TURN`/`ADMIN` kind, purpose, phase, and
nonterminal status; an owner-side trigger cannot honestly perform that proof before the deferred parent row
exists. The database, not a Runtime convention, enforces the closed owner shapes.

The unified mutation parent exposes the exact BINARY key
`UNIQUE (org_id, agent_id, session_id, turn_id)`. A global primary key on `turn_id` alone is not accepted as
the declared parent of a Session-scoped owner pointer: the composite foreign key must prove that the named
mutation belongs to that exact organization, Agent, and Session. Decision #43 separately requires global
BINARY `UNIQUE (turn_id)` as semantic identity; that key does not replace or weaken this composite parent.

There is no Session-level waiting-drain owner and no promotion protocol. A lifecycle drain request that finds
a Turn, Admin, `COMMITTING` Turn, or Turn-owned lazy-start child returns typed `SESSION_BUSY` without changing
the Session. A fleet scope claim may separately close future admission while existing work finishes, but it
does not own a Session mutation.

The exact owner shapes are closed: an ownerless stable row is `OPEN`; a Turn-owned row is `OPEN` with only
`current_turn_id`; an ordinary EXCLUSIVE Admin may be `OPEN` with only `current_admin_operation_id`; and a
declared lifecycle/drain EXCLUSIVE Admin uses `DRAINING` with only `current_admin_operation_id`. The sole
transitional ownerless exception is `RESTORING + OPEN` with the exact retained `RECOVERY_REQUIRED` lazy child
defined in §2.1A. Ordinary lifecycle Admin acquisition atomically requires no current Turn/Admin or
nonterminal lazy child. The dedicated lazy-recovery acquisition instead requires that exact blocker and
changes it to `RECOVERING` while setting the Admin pointer and `OPEN -> DRAINING`. Either acquisition advances
the Session row version once. Its terminal transaction clears the pointer and returns `DRAINING -> OPEN`.
`DRAINING` therefore means exclusive lifecycle work is already owned; it never means queued behind a Turn.
These are CHECK/trigger shapes, not application convention.

Every mutation purpose is closed by Decision #44. A Turn owner always names
`TURN + INTERACTION_TURN`. An Admin owner always names exactly one of `CONFIG_RELOAD | COMPACTION |
TREE_NAVIGATION | RESUME_EVENT | HIBERNATE | RESTORE | ROUTE_REPLACE | ROUTE_RETIRE |
SESSION_LAZY_RECOVERY | SCOPE_DRAIN | WORKSPACE_CAPTURE | STARTUP | CLEANUP`; purpose alone does not select
which admission topology created it.

The closed DRAINING-purpose set is exactly `HIBERNATE | RESTORE | ROUTE_REPLACE | ROUTE_RETIRE |
SCOPE_DRAIN | WORKSPACE_CAPTURE | STARTUP | CLEANUP | SESSION_LAZY_RECOVERY`. Structurally,
`admission_state = DRAINING` iff `current_admin_operation_id` names a `RUNNING ADMIN + EXCLUSIVE` mutation
with one of those purposes. A RUNNING Admin with `CONFIG_RELOAD | COMPACTION | TREE_NAVIGATION |
RESUME_EVENT` requires admission `OPEN`. `OTHER_DECLARED`, unknown, null, and legacy aliases are invalid; a
new purpose requires a new accepted decision and an exact admission/parent/attribution/finalizer matrix.

#### 2.1A Turn-owned `SESSION_LAZY` startup

The first sandbox-bound tool does not acquire an Admin mutation. It creates one retained typed child of the
exact current Turn:

```text
platform_session_lazy_startups
  lazy_startup_id            TEXT PRIMARY KEY
  org_id, agent_id, session_id, turn_id TEXT NOT NULL
  source_lifecycle_state     NEW | WARM | COLD | EXPIRED
  source_row_version         INTEGER NOT NULL
  restoring_row_version      INTEGER NOT NULL  # exactly source_row_version + 1
  source_workspace_version   INTEGER NOT NULL
  source_workspace_manifest_id TEXT NULL
  source_cwd                 TEXT NOT NULL
  source_agent_env_json      TEXT NOT NULL
  source_context_digest      TEXT NOT NULL
  config_version, configuration_digest, resolved_bundle_digest NOT NULL  # exact C with org/agent
  sandbox_profile_id, sandbox_profile_digest, base_image_digest NOT NULL
  deployment_epoch           INTEGER NOT NULL
  scope_kind                 SESSION_LAZY
  batch_kind                 SESSION_LAZY
  scope_id, scope_epoch, batch_id NOT NULL
  declared_member_count      INTEGER NOT NULL  # exactly 1
  batch_member_ordinal       INTEGER NOT NULL  # exactly 0
  route_id, generation, sandbox_instance_id NOT NULL
  workspace_restore_operation_id TEXT NOT NULL
  immutable_input_digest     TEXT NOT NULL
  current_recovery_operation_id TEXT NULL
  state                      RUNNING | ATTACHED | RECOVERY_REQUIRED | RECOVERING |
                             RECOVERED_SOURCE | RECONCILED_FAILED
~~~~

## PRIMARY SOURCE: docs/specs/route-turn-authority.md lines 2299–2720

Source SHA-256: a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4

~~~~text
      deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED
  FOREIGN KEY (org_id, agent_id, session_id,
               scope_kind, scope_id, scope_epoch,
               batch_kind, batch_id, batch_member_ordinal,
               route_id, generation, sandbox_instance_id,
               config_version, configuration_digest, resolved_bundle_digest,
               deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(
      org_id, agent_id, session_id,
      scope_kind, scope_id, scope_epoch,
      batch_kind, batch_id, batch_member_ordinal,
      prepared_route_id, route_generation, sandbox_instance_id,
      config_version, configuration_digest, resolved_bundle_digest,
      startup_deployment_epoch, recovery_operation_id)
  CHECK (deployment_epoch > 0)
```

The shared `workspace_operations` table adds this fresh-v12 authority fragment. `immutable_input_digest`
applies to every operation kind; the remaining fields are all non-null exactly for `kind = 'RESTORE'` and all
null otherwise:

```text
required workspace_operations v12 authority additions
  scope_kind                FLEET | SESSION_LAZY NULL
  batch_kind                FLEET | SESSION_LAZY | FAILED_RECOVERY NULL
  scope_id, scope_epoch, batch_id NULL
  batch_member_ordinal      NULL
  route_generation         NULL
  sandbox_instance_id      NULL
  config_version, configuration_digest, resolved_bundle_digest NULL
  startup_deployment_epoch NULL
  session_lazy_startup_id  NULL
  failed_recovery_operation_id NULL
  immutable_input_digest   TEXT NOT NULL  # exact bare 64-lowercase-hex

  UNIQUE (org_id, agent_id, session_id, operation_id)
  FOREIGN KEY (org_id, agent_id, session_id,
               scope_kind, scope_id, scope_epoch,
               batch_kind, batch_id, batch_member_ordinal,
               target_route_id, route_generation, sandbox_instance_id,
               config_version, configuration_digest, resolved_bundle_digest,
               startup_deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(
      org_id, agent_id, session_id,
      scope_kind, scope_id, scope_epoch,
      batch_kind, batch_id, batch_member_ordinal,
      route_id, generation, sandbox_instance_id,
      config_version, configuration_digest, resolved_bundle_digest,
      deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED
  FOREIGN KEY (org_id, agent_id, session_id,
               scope_kind, scope_id, scope_epoch,
               batch_kind, batch_id, batch_member_ordinal,
               target_route_id, route_generation, sandbox_instance_id,
               config_version, configuration_digest, resolved_bundle_digest,
               startup_deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(
      org_id, agent_id, session_id,
      scope_kind, scope_id, scope_epoch,
      batch_kind, batch_id, batch_member_ordinal,
      prepared_route_id, route_generation, sandbox_instance_id,
      config_version, configuration_digest, resolved_bundle_digest,
      startup_deployment_epoch, recovery_operation_id)

  CHECK (non-RESTORE has every route-owner field NULL)
  CHECK (RESTORE has every common route-owner field non-null and exactly one closed branch:
         FLEET with both Session-local owner ids null;
         SESSION_LAZY with only session_lazy_startup_id;
         FAILED_RECOVERY with only failed_recovery_operation_id)
```

`INTENDED` is inserted in the same transaction as the PREPARING route batch. `container_name` and
`bootstrap_mount_source` are generation-unique; the bootstrap directory and activation-token file are
owner-only, route-generation-owned state outside the Workspace. The raw token is not stored in this record.
The nullable `workspace_manifest_id` and nonnegative `workspace_revision` are copied together from the current
Session Workspace authority; a null manifest means an exact empty restore at that revision, not “unknown”.
`skills_mount_source` is the canonical controller-resolved immutable Skills projection for the exact Agent
bundle; a matching bundle label without this exact bind is insufficient.

Scope/batch kind and the two nullable typed-owner columns follow the same closed branch as `route_batches`.
A Session-local startup also carries the exact immutable sandbox-profile id/digest and base-image digest
selected by `platform_authority_state`; a FLEET startup has null profile fields and instead proves its image
through the accepted immutable Fleet binding. Cross-branch owner/profile substitution fails by composite FK
and birth trigger, not by a caller-side tag check.

The complete allowed Docker bind set is exactly three `Type = bind` entries:

| Controller source | Container destination | Required mode |
|---|---|---|
| generation-owned `bootstrap_mount_source` | `/rig-token` | read-write |
| controller-resolved `skills_mount_source` | `/skills-src` | read-only |
| generation-owned `workspace_mount_source` | `/sessions/one` | read-write |

A wrong source, destination, or mode, a duplicate destination, or any additional bind mount fails closed.
The bootstrap bind is deliberately read-write because the daemon must unlink the token after reading it; a
read-only bind that leaves the host credential in place is not a hardening alternative.
For the Docker v10 FLEET path, `RouteSpec` supplies only canonical controller-managed `bootstrap_base_root` and
`workspace_base_root`, exact base-image digest and ports, and the exact canonical controller-resolved
`skills_mount_source`, in addition to its Session/config placement preconditions. These base roots are
absolute, non-root, owner-validated controller directories; they are not final route paths. Only after the
authority allocates the opaque route id, monotonic generation, and sandbox instance id does it derive and
persist the generation-owned `bootstrap_mount_source`, `workspace_mount_source`, and container name beneath
their respective bases. It also derives transport exactly as `tcp://127.0.0.1:<host_port>`. A caller-supplied
final bootstrap/Workspace path, `sandbox_instance_id`, transport, container name, or label digest is invalid
rather than adopted. Firecracker/vsock requires a future versioned schema; Docker v10 has no compatibility
branch for it.

The two Session-local paths accept only trusted controller base-root/port placement; image, adapter,
resources, network policy, and guest contract come from the immutable active sandbox profile. Supplying any
of those as a Turn/recovery request field is invalid rather than an override.

The authority derives `label_set_digest` only after route allocation from this exact canonical
`com.agent-platform.*` label map:

- `fleet-owner` and placement `slot`;
- minted `route-id`, generation, and `instance`;
- exact `base-image-digest`; and
- authority-current `config-version`, `configuration-digest`, and `resolved-bundle-digest` (exact C).

Replacing the predecessor revision/digest labels changes the label-map bytes. The route-label codec and all
allocation/inspect/cleanup goldens therefore advance to v2; predecessor v1 label bytes/digests are historical
only and have no fresh-v12 reader. The exact domain-string bytes remain `[U]` for the final codec freeze, but
using the old domain with new fields or accepting both versions is forbidden.

The inspector loads the actual Docker labels, requires every canonical key/value, rejects every unexpected
`com.agent-platform.*` key, canonicalizes the accepted map, and recomputes the digest. A caller-supplied
opaque digest or a matching resolved-bundle label alone is not evidence of the required label or bind set.

`batch_member_ordinal` is allocated once from the canonical complete desired-set order and is unique within
the batch. It is immutable and gives whole-batch activation one exact order; route ids, map iteration, and
caller sorting are not alternate order authorities.

Only an exact stopped `docker create` result with `State.Running = false` and definitely
`State.Paused = false` may advance `INTENDED → ALLOCATED`; missing/non-boolean state is refusal, not false.
The receipt durably carries both observations and binds the immutable full Docker id, generation-unique name,
image digest, exact owner/route/config/deployment labels, the complete exact three-bind set above, and exactly
one published management binding:
`127.0.0.1:<host_port> -> 9090/tcp`. Wildcard/other host addresses, a different guest port, an omitted
binding, or any additional published port fail closed.

The same `ALLOCATED` transaction uses authority database time for `allocation_observed_at_ms` and commits
`health_deadline_at_ms = min(batch.prepare_expires_at_ms, allocation_observed_at_ms + health_policy_ttl_ms)`. The
deadline and policy TTL are immutable, must leave a positive Health window, and commit before `docker start`.
A caller timestamp or process-local timer cannot extend it. If the batch has no positive window left,
allocation fails and only an owner-attributed failure, explicit trusted abandonment, or database-time expiry
transition may enter cleanup.

Only an authenticated, bounded Health exchange followed by an exact Docker re-inspection may advance
`ALLOCATED → HEALTHY`. Health uses the exact route activation secret and must report the accepted
`root = /`, `openat2ResolveSupported = true`, `isolated = true`, `networkIsolated = true`, and
`tenantExecHardened = true` claims. The receipt binds the Health response to the same immutable container
id/name/labels/image/three-bind/port facts; reachability, process state, token-file disappearance, or a
Health reply authenticated for another route is insufficient. The complete batch activation transaction
alone advances `HEALTHY → ACTIVE` and publishes current routes. `recordRouteHealth` compares authority
database time with the durable deadline; a response observed or recorded after it cannot become `HEALTHY`.

#### 2.2.2 Crash-left restore recovery, then `prepared_route_startup_cleanup_operations`

Every failed, expired, or controller-abandoned PREPARING batch must eventually enter a durable
cleanup-required state, but a prepared-startup cleanup claim is forbidden while any exact Workspace restore
for that batch remains `RUNNING`. In that case no `prepared_route_startup_cleanup_operations` row or child is inserted, the batch
remains `PREPARED`, each route startup remains in its existing `INTENDED`, `ALLOCATED`, or `HEALTHY` phase,
and its route generation remains non-current `PREPARED`.

A trusted controller-crash path first commits a separate, fully attributed intent for each exact crash-left
restore:

```text
prepared_restore_crash_recoveries
  restore_recovery_operation_id UUID PRIMARY KEY
  service_principal_id      NOT NULL
  trace_id                  NOT NULL
  reason                    NOT NULL
  cleanup_cause             OWNER_FAILURE | TRUSTED_ABANDONMENT | DB_EXPIRY
  scope_id, scope_epoch, batch_id NOT NULL
  org_id, agent_id, session_id NOT NULL
  route_id, generation, sandbox_instance_id NOT NULL
  config_version, configuration_digest, resolved_bundle_digest NOT NULL
  deployment_epoch           NOT NULL
  workspace_manifest_id     NULL
  workspace_revision        BIGINT NOT NULL CHECK (workspace_revision >= 0)
  restore_operation_id      NOT NULL
  expected_restore_state    RUNNING
  immutable_input_digest    NOT NULL
  state                     CLAIMED | COMPLETED
  terminal_restore_result   NULL | FINISHED | TRUSTED_ABORTED
  created_at_ms, completed_at_ms

  UNIQUE (restore_operation_id)
```

The claim transaction rechecks the exact restore is still `RUNNING`, binds and fences its previous controller
owner from every later restore or startup-advancement authority write, and commits the principal, trace,
reason, one exact previously established allowed cleanup cause, complete route/Workspace identity, and
immutable digest before the first trusted finish/abort call. Process death or observation alone is not that
cause.
It blocks batch activation but changes no route batch, startup, generation, Docker, or filesystem cleanup
state. The same recovery id and immutable input is idempotent; changed input returns
`RECOVERY_OPERATION_CONFLICT`. A different id cannot claim the same restore. If the restore finishes before
the trusted abort wins, reconciliation records exact `FINISHED`; otherwise it records the durable
`TRUSTED_ABORTED` receipt. A recovery process crash resumes this same attributed operation. Observation of
process death, external absence, or a local directory is never a terminal restore receipt.

Only after every restore for the batch is durably terminal may trusted reconciliation commit the complete
prepared-startup cleanup operation and ordered per-route child set below. That transaction includes the exact
terminal restore receipts (or a canonical empty set) and occurs before the first Docker, bootstrap, Workspace
directory, or other filesystem-residue removal:

```text
prepared_route_startup_cleanup_operations
  recovery_operation_id    UUID PRIMARY KEY
  service_principal_id      NOT NULL
  trace_id                  NOT NULL
  reason                    NOT NULL
  scope_id, scope_epoch, batch_id NOT NULL
  terminal_restore_set_digest NOT NULL
  immutable_input_digest    NOT NULL
  state                     RUNNING | COMPLETED
  created_at_ms, updated_at_ms, completed_at_ms

prepared_route_startup_cleanup_routes
  recovery_operation_id    NOT NULL
  org_id, agent_id, session_id NOT NULL
  route_id, generation, sandbox_instance_id NOT NULL
  config_version, configuration_digest, resolved_bundle_digest NOT NULL
  deployment_epoch           NOT NULL
  workspace_manifest_id     NULL
  workspace_revision        BIGINT NOT NULL CHECK (workspace_revision >= 0)
  restore_operation_id      NULL
  restore_recovery_operation_id NULL
  restore_terminal_result   NONE | FINISHED | TRUSTED_ABORTED
  image_digest, label_set_digest NOT NULL
  transport, endpoint_ref NOT NULL
  bootstrap_mount_source, skills_mount_source, workspace_mount_source NOT NULL
  bootstrap_mount_destination, skills_mount_destination,
    workspace_mount_destination NOT NULL
  bootstrap_mount_rw, skills_mount_rw, workspace_mount_rw NOT NULL
  known_container_id        NULL
  known_container_name      NOT NULL
  known_host_ip, known_host_port, known_guest_port NOT NULL
  state                     CLAIMED | BOUND | COMPUTE_REMOVED |
                            RESIDUE_REMOVED | COMPLETED
  created_at_ms, updated_at_ms, completed_at_ms

  PRIMARY KEY (recovery_operation_id, route_id)
```

The cleanup lifecycle uses these exact authority states; they are not adapter vocabulary choices:

| Authority record | Claim transaction | Completion transaction |
|---|---|---|
| route scope | remains `PREPARING` | `IDLE` |
| route batch | `PREPARED → CLEANING` | `ABORTED` |
| route startup | pre-ACTIVE → `CLEANUP_REQUIRED` | `FAILED` |
| route generation | remains non-current `PREPARED` | `FAILED` |
| cleanup operation/children | `RUNNING` / `CLAIMED` or `BOUND` | `COMPLETED` |

The operation and its complete per-route child set commit together after all restore terminal receipts and
before the first Docker/filesystem residue-removal call;
the digest covers the parent fields and an ordered canonical form of every child. The intent blocks
activation and another preparation until every child is terminal. In that same claim transaction the scope
remains `PREPARING`, the batch moves exactly `PREPARED → CLEANING`, and every affected route startup moves
from `INTENDED`, `ALLOCATED`, or `HEALTHY` to `CLEANUP_REQUIRED`; its route generation remains non-current
`PREPARED`. If physical discovery finds a container that was created before its `ALLOCATED` receipt,
reconciliation first binds its immutable id to this recovery operation using the intended unique name and
full labels plus exact three-bind set, then may remove only that exact id. It never adopts the container into
a resumed startup. Residue cleanup removes only the generation-owned bootstrap and Workspace sources; the
shared immutable Skills projection is an identity input, not route-owned residue, and is never deleted by
this operation.

Reusing `recovery_operation_id` with any different immutable input returns
`RECOVERY_OPERATION_CONFLICT`. A valid recovery operation whose expected batch/route/generation is no
longer current returns the distinct `STARTUP_ROUTE_NOT_CURRENT`; callers must not infer one from the other.
A transaction checks operation-id/input equality before route currentness so the result is deterministic.
A PREPARED expiry is not allowed to erase authority directly to `IDLE`: it creates or joins cleanup-required
authority only after the separate restore-recovery sequence above, when needed. Cleanup completion atomically
moves every route startup `CLEANUP_REQUIRED → FAILED`, marks every route generation `FAILED`, moves the batch
`CLEANING → ABORTED`, marks every cleanup child and its operation `COMPLETED`, clears the batch's prepared
Session pointers, and moves the scope `PREPARING → IDLE`; both restore-recovery and cleanup receipts remain
auditable tombstones.

#### 2.2.3 `startup_orphan_recovery`

A completed PREPARING cleanup cannot prevent a controller paused before `docker create` from making that
external call later. The authority therefore retains every FAILED route's generation-unique name, canonical
platform labels, complete bind/port intent, and terminal batch relation. These identities are never reused and
remain discoverable after the scope moves on.

The trusted orphan reaper uses a separate append-only authority record; it never reopens the completed
PREPARING cleanup:

```text
startup_orphan_recovery
  orphan_recovery_operation_id UUID PRIMARY KEY
  org_id, agent_id, session_id NOT NULL
  service_principal_id      NOT NULL
  trace_id                  NOT NULL
  reason                    NOT NULL
  route_id, generation, sandbox_instance_id NOT NULL
  batch_id, scope_id, scope_epoch NOT NULL
  expected_startup_binding_digest NOT NULL
  observed_container_id     NOT NULL
  observed_container_binding_digest NOT NULL
  immutable_input_digest    NOT NULL
  state                     BOUND | REMOVED | ABSENT
  bound_at_ms, finished_at_ms

  UNIQUE (route_id, observed_container_id)
  UNIQUE (org_id, agent_id, session_id, orphan_recovery_operation_id)
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id)
```

Before binding, one transaction requires the exact route startup and route generation are `FAILED`, their
batch is `ABORTED`, and their retained immutable intent matches the observed full container id/name/labels/
image/binds/port. The old scope epoch is intentionally terminal, not current; a newer scope/batch may already
be ACTIVE. The same transaction proves no current or non-terminal route/startup owns the observed container
id, name, or endpoint, then persists `BOUND` before any removal call.

The same operation id with identical immutable input returns the existing state. Reuse with different input
returns `RECOVERY_OPERATION_CONFLICT`. A different operation id for an already-bound route/container pair
returns `ORPHAN_ALREADY_BOUND` and the existing operation id; the caller must resume
that operation. A route that is not exactly terminal returns `ORPHAN_ROUTE_NOT_TERMINAL`; compute referenced by
current/non-terminal authority returns `ORPHAN_COMPUTE_CURRENT`. These results are distinct from ordinary
stale-current-route errors because a terminal, non-current route is the required orphan owner.

Removal re-inspects the exact immutable id and binding. Exact absence records `ABSENT`; an exact match may be
removed by id and records `REMOVED`; any mismatch fails closed. Neither result changes FAILED route/startup,
ABORTED batch, current scope, generation counters, or Session route pointers. A later zombie retry that creates
a new container id requires a new orphan record. Name-only discovery/removal and adoption into any startup are
forbidden.

#### 2.2.4 `fleet_rotate_operation`

Explicit replacement has durable command identity independent of route-cleanup operation ids:

Every fixed-format schema-v12 ASCII authority value in this section—canonical UUID text, a 32-lowercase-hex
scope/fleet key, a bare 64-lowercase-hex digest, `sha256:<64-lowercase-hex>`, or
`bdg_<64-lowercase-hex>`—must be bound to an exact checked representation. The row that originates a value
uses exact UTF-8 byte length plus explicit NUL rejection in SQLite:
`length(CAST(value AS BLOB)) = <exact bytes>` and `instr(value, char(0)) = 0`, followed by its structural and
lowercase-hex checks. A non-null child/reference column may inherit that validation only through an exact
direct one-hop FK or an exact-match trigger to the checked retained parent; it is not an independent origin.
`length(value)` on SQLite `TEXT` is forbidden as the originating exact-length check because it stops at the
first embedded U+0000 and can accept a canonical-looking prefix with hidden suffix bytes.

Decision #47 additionally seals the deployment model on the existing exact
`platform_authority_state(singleton = 1)` row. `model_profile_digest` is the exact physical singleton column
name. Separately, the Internal Alpha non-test completed composition fixes a 60,000 ms lease TTL and 15,000 ms
renewal cadence; callers cannot select either value. This does **not** select a singleton field or any other
physical policy carrier: persistence, table/column names, manifest encoding, affinities and CHECK SQL remain
`[U]`. Production-scale timing also remains `[U]` and requires a later evidence-backed decision.

```text
required platform_authority_state v12 additions
  model_profile_digest      TEXT NOT NULL
                            # BINARY exact UNIQUE parent; bare 64-character lowercase SHA-256 hex
  active_sandbox_profile_id TEXT NOT NULL
  active_sandbox_profile_digest TEXT NOT NULL
  active_binding_id         TEXT NULL
  active_binding_digest     TEXT NULL CHECK (exact sha256:<64 lowercase hex> when non-null)
  active_binding_publication_epoch BIGINT NULL CHECK (active_binding_publication_epoch > 0 when non-null)
  next_binding_publication_epoch BIGINT NOT NULL DEFAULT 1
                            CHECK (next_binding_publication_epoch > 0)

  CHECK (
    (active_binding_id IS NULL AND active_binding_digest IS NULL
      AND active_binding_publication_epoch IS NULL)
    OR
    (active_binding_id IS NOT NULL AND active_binding_digest IS NOT NULL
      AND active_binding_publication_epoch IS NOT NULL)
  )
  CHECK (next_binding_publication_epoch > COALESCE(active_binding_publication_epoch, 0))
  FOREIGN KEY (active_sandbox_profile_id, active_sandbox_profile_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest)
  FOREIGN KEY (active_binding_id, active_binding_digest, active_binding_publication_epoch)
    REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)

local_workspace_restore_operations
  restore_operation_id      TEXT PRIMARY KEY CHECK (canonical lowercase 8-4-4-4-12 UUID text)
  service_principal_id      NOT NULL
  trace_id                  NOT NULL
  reason                    NOT NULL
  canonical_backup_root     NOT NULL CHECK (1..4096 UTF-8 bytes, no NUL)
  canonical_target_root     NOT NULL CHECK (1..4096 UTF-8 bytes, no NUL)
  canonical_fleet_spec_path NOT NULL CHECK (1..4096 UTF-8 bytes, no NUL)
  limits_digest             NOT NULL CHECK (exact sha256:<64 lowercase hex>)
  immutable_input_digest    NOT NULL CHECK (exact sha256:<64 lowercase hex>)
  expected_deployment_epoch BIGINT NOT NULL CHECK (expected_deployment_epoch > 0)
  claimed_deployment_epoch  BIGINT NOT NULL
                            CHECK (claimed_deployment_epoch = expected_deployment_epoch + 1)
  created_at_ms             BIGINT NOT NULL

  UNIQUE (expected_deployment_epoch)

fleet_deployment_bindings  # logical v4 projection; exact column order and DDL bytes remain [U]
  binding_id                TEXT PRIMARY KEY
                            CHECK (length(CAST(binding_id AS BLOB)) = 68
                              AND instr(binding_id, char(0)) = 0
                              AND substr(binding_id, 1, 4) = 'bdg_'
                              AND substr(binding_id, 5) NOT GLOB '*[^0-9a-f]*')
  scope_id                  NOT NULL CHECK (exact 32 lowercase-hex ASCII bytes, no NUL)
  fleet_owner               NOT NULL CHECK (exact 32 lowercase-hex ASCII bytes, no NUL)
  document_version          4 NOT NULL
  canonical_payload_bytes   BLOB NOT NULL
  binding_digest            TEXT NOT NULL CHECK (exact sha256:<64 lowercase hex>)
  canonical_envelope_bytes  BLOB NOT NULL
  configured_image_reference NOT NULL
  full_image_identity       TEXT NOT NULL CHECK (exact sha256:<64 lowercase hex>)
  immutable_product_set_digest TEXT NOT NULL CHECK (exact sha256:<64 lowercase hex>)
  created_by_service_principal_id TEXT NOT NULL
                            CHECK (length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024
                              AND instr(created_by_service_principal_id, char(0)) = 0)
  created_trace_id          TEXT NOT NULL
                            CHECK (length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024
                              AND instr(created_trace_id, char(0)) = 0)
  created_reason            TEXT NOT NULL
                            CHECK (length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024
                              AND instr(created_reason, char(0)) = 0)
  created_deployment_epoch  BIGINT NOT NULL CHECK (created_deployment_epoch > 0)
  publication_epoch         BIGINT NOT NULL UNIQUE CHECK (publication_epoch > 0)
~~~~

## PRIMARY SOURCE: docs/specs/route-turn-authority.md lines 5940–6160

Source SHA-256: a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4

~~~~text

| Admission class | Exact purpose set | Required topology |
|---|---|---|
| ordinary | `CONFIG_RELOAD | COMPACTION | RESUME_EVENT | HIBERNATE | RESTORE | ROUTE_REPLACE | ROUTE_RETIRE` | ordinary `beginAdminMutation`; exact ordinary purpose parent, all four claim fields null, and no navigation/lazy/FAILED-recovery parent |
| tree navigation | `TREE_NAVIGATION` | dedicated retained Navigation Request plus exact attempt binding under ordinary admission predicates |
| lazy recovery | `SESSION_LAZY_RECOVERY` | exact `RECOVERY_REQUIRED` lazy child plus its retained recovery operation/current owner epoch |
| claim-owned | `SCOPE_DRAIN | ROUTE_RETIRE | WORKSPACE_CAPTURE | STARTUP | RESTORE | CLEANUP` | exact already-committed claim/lifecycle child plus purpose-specific secondary operation and substate |
| FAILED recovery | `RESTORE` | exact FAILED PSE snapshot plus retained `platform_session_lifecycle_recovery_operations` owner/graph |

The semantic surface names in §4 identify authority boundaries, not necessarily final exported TypeScript
identifiers. A purpose string never chooses a topology. In particular, `RESTORE` and `ROUTE_RETIRE` occur in
more than one row and cannot be dispatched without the calling surface and complete parent graph. The
ordinary purpose argument is a closed seven-member type, not caller text. Generic ordinary admission rejects
navigation, claim fields, FAILED, and a lazy `RECOVERY_REQUIRED` blocker; only the dedicated surfaces own
those exceptions.

Beyond the already accepted four-field `scope_claim_*` link frozen by Decisions #36/#43, the mutation root
stores no navigation/recovery/transition operation-id selector and no generic target-C columns. That claim
link remains the common claim-owned lifecycle-child interface; it is not a license to add another selector or
put target C on the root. The exact named writer inserts the retained purpose-specific child relation before
its ADMIN mutation, and that relation's child-to-mutation FK is deferred only so the referenced root may be
inserted next in the same transaction.
ADMIN mutation birth counts the compatible rows across the closed purpose-parent relations and requires
exactly one total row in exactly one legal class for the root's purpose, Session, immutable snapshot, and
source C;
zero, two, a wrong-purpose row, or a row in another topology fails. The corresponding purpose table owns the
reverse exact-value and terminal/finalizer guard. Once a mutation exists, a new purpose relation cannot be
attached, changed, or replaced: the accepted child-first relation had to be visible to root birth, while its
deferred FK makes root omission fail COMMIT. `CONFIG_RELOAD` and `ROUTE_REPLACE` target C exists only on their
exact retained purpose parent.

Decision #47 selects the physical relation split without inventing final identifier tokens:

- the seven ordinary purposes share one narrow retained relation with a closed discriminator exactly equal to
  `CONFIG_RELOAD | COMPACTION | RESUME_EVENT | HIBERNATE | RESTORE | ROUTE_REPLACE | ROUTE_RETIRE`;
- that ordinary relation exact-carries the Session, mutation id, discriminator, immutable post-admission
  Session snapshot, source C, and the target-C arm. Only `CONFIG_RELOAD | ROUTE_REPLACE` may carry target C;
  when present it is one complete non-null C tuple, while the other five purposes require every target-C fact
  absent. Whether each of the two permitted named writers requires target C for a particular admitted
  operation remains part of its still-`[U]` finalizer/interface contract. Partial target C, target equal only
  by a digest/alias, target C on the root, and target C on any other purpose all fail;
- tree navigation continues to use its typed retained Request plus per-attempt binding as the purpose parent;
  lazy recovery continues to use its typed lazy-startup recovery owner; FAILED recovery continues to use its
  typed lifecycle-recovery operation; and claim-owned admission continues to use the committed four-field
  lifecycle-child link plus the exact typed secondary operation/substate required by that purpose; and
- none of navigation, lazy recovery, FAILED recovery, or claim-owned purpose rows may be inserted into or
  represented by the ordinary seven-purpose relation. There is no nullable-polymorphic mega-table and no
  purpose-string-only dispatcher.

These relations expose one common logical parent interface—exact Session, mutation id, purpose, immutable
snapshot, and source C—only so root birth can perform a bounded `UNION ALL` exact-count/XOR check. That common
interface is a validation projection, not an independently writable parent and not permission to erase the
typed relations. The one-ordinary-relation versus typed-parent split, target-C nullability matrix, parent-first
direction, retained/immutable/no-replace requirements, and exact XOR are frozen.

Decision #48 makes only the ordinary arm physically exact. Its table is
`platform_ordinary_admin_mutation_purposes`, declared `STRICT, WITHOUT ROWID`, with this exact nineteen-column
order:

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

Its sole physical identity and conflict domain is
`PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id)`. It has no second explicit or implicit
`UNIQUE`, no non-unique secondary index, no default or generated column, and no integer or hidden rowid.
Identifier/state/digest text and integer epoch/version/generation columns retain the exact BINARY and positive
domains of their named parents; this slice introduces no alternate normalization or affinity.

The four key fields, the closed seven-member `purpose`, positive `admission_deployment_epoch`, frozen
`expected_lifecycle_state`, positive post-CAS `expected_row_version`, and the complete source C are non-null.
`admin_operation_id` uses Decision #43's exact canonical lowercase UUIDv4 grammar;
`expected_previous_reconciliation_id` is nullable. The four route fields are explicitly either all null or
all non-null; when present, the route plus source C identifies one exact same-Session generation with positive
generation and deployment epoch. The three target-C fields are explicitly either all null or all non-null.
Only `CONFIG_RELOAD` and `ROUTE_REPLACE` may carry a complete target C; `COMPACTION`, `RESUME_EVENT`,
`HIBERNATE`, `RESTORE`, and `ROUTE_RETIRE` require all three target fields null. This slice does not require a
target C for every `CONFIG_RELOAD` or `ROUTE_REPLACE`; each named writer's purpose-specific requirement and
finalizer remain open. Source C and every present target C retain positive versions and exact bare lowercase
SHA-256 digest domains.

The Session parent on `platform_sessions`, source-C and present target-C parents on
`platform_agent_config_versions`, present route-plus-C parent on `route_generations`, and present
previous-reconciliation parent on `platform_session_lifecycle_reconciliations` are immediate. The sole deferred edge
is the exact Session-scoped FK from `(org_id, agent_id, session_id, admin_operation_id)` to
`mutations(org_id, agent_id, session_id, turn_id)`, declared `DEFERRABLE INITIALLY DEFERRED`. SQLite `MATCH
SIMPLE` is not used as tuple-totality proof: the explicit route and target null matrices close partial-null
arms before their immediate composite FKs can be bypassed.

The exact markerless local manifest contains only these five objects, in this order:

```text
platform_ordinary_admin_mutation_purposes
platform_ordinary_admin_mutation_purposes_birth_exact
platform_ordinary_admin_mutation_purposes_no_replace
platform_ordinary_admin_mutation_purposes_immutable
platform_ordinary_admin_mutation_purposes_retained
```

`platform_ordinary_admin_mutation_purposes_birth_exact` is a `BEFORE INSERT` guard. It requires the exact
post-CAS `platform_session_execution` row: the same Session, `current_turn_id IS NULL`, current Admin owner
byte-equal to `admin_operation_id`, lifecycle state and row version equal to the frozen expected values,
nullable last reconciliation equal with `IS`, admission state equal to the accepted ordinary-purpose matrix,
and nullable current route id/generation equal with `IS` to this row's route projection. It also requires the
positive admission epoch to equal the current authority singleton deployment epoch and proves globally by
`mutations.turn_id`—not only the Session composite—that the future mutation id is absent. The named writer
therefore orders `PSE owner CAS -> ordinary relation -> mutation root -> COMMIT`; omission of the root fails
the deferred edge at COMMIT.

The `no_replace` guard rejects every occupied sole-PK INSERT, including byte-identical, REPLACE-family, and
conflict-update UPSERT forms. `immutable` rejects every UPDATE including same-value writes, and `retained`
rejects every DELETE; none relies on recursive DELETE-trigger dispatch. A future conflict domain or local
index changes the accepted five-object inventory and requires a later explicit decision.

This five-object seam is not the root-birth bounded `UNION ALL` XOR, reverse purpose totality, a typed-parent
implementation, a purpose-specific finalizer, or the canonical global manifest. Those cross-topology guards,
along with codecs, trusted writers/readers/reopen, initializer, marker composition, and Action seals, remain
unimplemented as stated in Decision #48. Exact SQL expression/statement order and `RAISE` bytes remain
unfrozen even though the local implementation necessarily selects current candidate bytes. No local success
may be reported as closing that global graph. Fresh v12 provides no predecessor ordinary mega-row,
per-purpose ordinary table, legacy name/view, migration, alias, dual reader/writer, repair, or fallback.

`[V]` On 2026-08-11, an independent rerun of
`npm run --silent ordinary-admin-mutation-purposes-v12-schema` passed 58/58 across the Node `DatabaseSync` and
`better-sqlite3` suites in
`skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.test.ts` and
`ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts`. The implementation is the markerless
fragment in `ordinary-admin-mutation-purposes-v12-schema.ts`: its local installer, exact five-object assertion,
dual-driver parent/nullability/birth/history controls, rollback/COMMIT schedules, TEMP/attached-schema
rejections, and manifest-tamper controls are executable. The publication-foundation regression also passed
178/178, and repository typecheck and diff checks passed. Those latter checks establish regression and
compile/diff hygiene, not this fragment's global authority composition.

`[R]` The earlier whole-slice internal review applies to its predecessor bytes. The later database-list
hardening was independently reviewed on the changed bytes with P0/P1 zero without relabeling that verdict;
mandatory current-byte Fable remains pending. The 58/58 result grants no root purpose XOR/reverse-totality, typed-parent, finalizer, global-manifest, marker,
trusted writer/reader/reopen, initializer, Session/Fleet/Web, Stage 04, or O12 credit. Every pre-#48 test and
review remains evidence only for its own bytes and provides zero #48 local-fragment credit.

TURN does not use this ADMIN purpose-parent count. Its exact source closure remains the M1 assertion
consumption plus retained INGRESS event graph above; confusing that post-mutation event order with ADMIN
purpose-parent-first admission is invalid.

Lazy and FAILED recovery use this same rule without pretending their larger graphs have the same statement
order. Lazy handoff performs the PSE/child selector CAS, inserts recovery R while named Admin M is absent,
then inserts M. FAILED recovery retains the recovery-first order in §5.0B and its Workspace W remains the
last mandatory child before COMMIT. In both cases the purpose-parent-to-M edge is deferred, M birth requires
the already visible exact R, and commit-time reverse closure rejects omission or late attachment.

Fresh v12 has no compatibility path for this root. `model_profile_id` or an id/digest pair,
`lease_expires_at_ms`, a route projection lacking sandbox/route-deployment/Session/C equality, packed
`ingress_event_ref`, concatenated provider identity, TEXT/hex ingress digest, TURN-only allocation with
absent/defaulted ADMIN `next_sequence`, persisted `config_revision`, root target C, or post-birth purpose
attachment is rejected rather than migrated, aliased, normalized, dual-read/written, or accepted as fallback.
The mutation-root `expected_route_id`, `expected_generation`, `expected_sandbox_instance_id`, and
`expected_route_deployment_epoch` physical spellings are likewise rejected rather than retained beside or
mapped onto the shared exact route names. A nullable purpose mega-row, Action count/digest without an exact
first-plan totality seal, a physical attempt without its own exact seal, a one-level seal presented as closing
both relations, and any caller/runtime TTL, cadence, deadline, or wall-clock override are also rejected with
no compatibility adapter.

Every Admin root has the exact non-null `service_principal_id` seed and non-null trace. The trusted named writer
derives both only from its authenticated service context; caller input, `adminIntent`, retained source
history, and an actor assertion cannot select or overwrite them. `RESUME_EVENT` additionally requires one
exact fresh `SESSION_RESUME` actor assertion. Every new `TREE_NAVIGATION` execution attempt additionally
requires its own exact fresh `SESSION_TREE_NAVIGATION` assertion. The other eleven Admin purposes require
`actor_assertion_id IS NULL`. `CONFIG_RELOAD` and ordinary `RESTORE` are v1 internal service-only surfaces
reachable only through their trusted named internal writers; neither is a public/caller-selectable actor path
or can borrow `SESSION_RESTORE` actor authority. Every actor-enabled mutation stores a trace byte-identical
to the referenced assertion's trace. The retained consumption key makes that assertion consumable by exactly
one durable attempt; mint purpose and operation intent are established and revalidated by the trusted named
writer, not inferred from structural one-use. The consumption relation and totality semantics are fixed in §1.1A; only their final DDL statement
bytes and guard inventory remain `[U]`. After acquiring its scope/PSE locks and re-
resolving the exact source, the named writer validates any required current assertion before the PSE owner
CAS or first production write; retained origin evidence and a preliminary check are not authority for a new
attempt.

`[V]` The markerless Registry-v7 core schema admits exact `SESSION_TREE_NAVIGATION` interaction grants and
actor assertions and applies the Web Session-binding scope trigger to that action. Local and cross-driver
controls reject wrong or missing bindings and action aliases. No fresh-v7 operational authorizer,
writer/facade, current-assertion revalidator, exact-complete operational reopen, or global manifest consumes
that vocabulary yet. Until those pieces exist, tree-navigation admission fails closed before Request,
mutation, PSE-owner, clone, or provider work. Its retained source/binding/result physical layout remains
`[U]`; Decision #45 closes navigation identity and same-actor retry in §2.5.1A. The operational Registry-v6
predecessor is not a compatibility path.

TURN and ADMIN use the same physical `lease_verifier`: SQLite BLOB storage class and length exactly 32. The
raw capability exists only in the opaque trusted handle and is never persisted. There is no
`lease_secret_hash` alias, TEXT/hex form, variable-length form, or dual column. Ordinary TURN expiry follows
the exact `ABORTED_EXPIRED` reconciliation; ordinary, claim-owned, and tree-navigation Admin leases use their
normal `ABORTED`/`EXPIRED` settlement paths.

Only `SESSION_LAZY_RECOVERY` and `RESTORE` with the exact FAILED-recovery parent are takeover-capable. Their
deadline passing leaves the same Admin mutation and same recovery row RUNNING and makes only trusted
takeover eligible. Takeover increments the same recovery owner epoch exactly once and atomically changes the
linked same Admin. The mutation root preserves immutable first-creator service principal and trace; the
retained recovery row preserves immutable first-creator service principal, trace, and reason. Their ids and
immutable input also remain unchanged. The recovery row's current tuple `(owner epoch, owner deployment
epoch, lease owner id, 32-byte verifier, database-time deadline)` always names the current handle, and the
linked Admin verifier/deadline mirrors it. V1 has no per-takeover attribution relation or new Admin attempt
row. Generic renew/finish/abort/expire rejects both takeover topologies.

`[U]` The complete mutation column order and DDL/FK statement bytes, ordinary finalizers, claim-owned
secondary parents/substates, interaction-event ingress linkage, and final global object inventory remain
implementation gates. The service seed, C, assertion consumption, route/config totality, and FAILED-recovery
graph are accepted logical interfaces, not implementation evidence.

Decision #42 deliberately keeps tree-navigation request/result authority out of this unified Admin
projection. A `navigationRequestInput` function parameter is not durable authority. The selected target is a
separate retained Session-scoped navigation source plus a retained binding for each Admin execution attempt
and at most one retained terminal result. Its physical schema and implementation remain `[U]`; until they are
complete, locally/globally asserted, and used by fixed writers/readers, tree-navigation admission fails closed.

The following Decision-#44 discriminator fragment is retained only as a **historical predecessor SQL
~~~~

## PRIMARY SOURCE: docs/specs/route-turn-authority.md lines 6316–6468

Source SHA-256: a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4

~~~~text
non-null service/trace and exactly `RESUME_EVENT + SESSION_RESUME`, `TREE_NAVIGATION + fresh
SESSION_TREE_NAVIGATION`, or null actor assertion for every other Admin purpose. No default or application-
only check may substitute for that closed matrix. Every actor-enabled mutation also requires a fresh,
single-use assertion and a root trace byte-identical to the assertion trace. The exact service-principal
parent, assertion single-use physical enforcement/proof, and FK timing remain physical-design gates rather
than invented here.

`TURN` does not receive fabricated Admin state. Ordinary Admin rows have a null four-field claim link. Only the named
internal claim-owned path may insert the non-null link, and that row is already `EXCLUSIVE`; it cannot use a
claim to coexist with an admitted Turn or ordinary Admin mutation. Purpose, expected lifecycle/row version,
expected prior reconciliation selector, and claim parent are immutable. Admin phase is born exactly
`EXCLUSIVE` and is immutable; there is no waiting
`DRAINING → EXCLUSIVE` transition. This is a fresh-v12 contract, not an `ALTER` or
compatibility requirement for the live schema-v11 table. There is no v11 assertion/migration, dual
reader/writer, `turn_`-prefixed alias, normalization adapter, or fallback `turn_id`-primary-key /
`WITHOUT ROWID` mutation shape.

`[R]` The checked-in markerless mutation-link slice still asserts the superseded `turn_id` physical primary
key, admits a `DRAINING` mutation phase, and installs `mutations_phase_monotonic`. Its historical green tests
provide zero final-root or link-composition evidence. It must be replaced, not adapted or retained as a
compatibility path.

Those statements are database authority, not application conventions. The final composition owns exactly
six mutation-link triggers: `mutations_claim_owned_parent_running`,
`mutations_scope_claim_parent_immutable`, `mutations_claim_owned_retained`,
`mutations_claim_owned_status_terminal`, `mutations_authority_identity_immutable`, and
`mutations_phase_exclusive_immutable`. The claim-owned insert trigger
requires `ADMIN + EXCLUSIVE + RUNNING`, the exact RUNNING current-deployment, unexpired claim parent, its exact
previously committed lifecycle child, a route that is both in the closed common-child admission state and named by the Session's
current/prepared pointer, exact equality with the mutation's complete route/generation/sandbox/
route-deployment tuple plus C and the Session's real
authority `row_version`, and no pre-existing non-terminal
mutation (`RUNNING`, or a TURN in transaction-state `COMMITTING`) for the same
`(org_id, agent_id, session_id)`. Except for the one guarded route-less RUNNING TURN transition from an
all-null route tuple to one exact complete tuple defined below, the identity trigger freezes
`mutation_storage_row_id`, `turn_id`, the Session identity, `kind`, `purpose`, the complete
route/generation/sandbox/route-deployment tuple, `admission_deployment_epoch`, source C,
TURN-only `model_profile_digest`, the four-field ingress identity/raw digest, `expected_row_version`, `expected_lifecycle_state`, and
`expected_previous_reconciliation_id`; the parent trigger freezes all four claim-link
columns; the terminal-status trigger prevents a claim-owned `COMMITTED`, `ABORTED`, or `EXPIRED` row from
returning to `RUNNING` or switching terminal state through UPDATE, `UPDATE OR REPLACE`, or conflict-update
UPSERT; and the phase trigger requires immutable `ADMIN EXCLUSIVE`. Together with
the table `CHECK`, invalid or null kinds, non-integer Admin row versions, late parent attachment, terminal
resurrection, arbitrary phase changes, and raw-SQL bypasses fail before authority changes. Ordinary
non-claim-owned mutation status remains outside this claim-specific trigger and must be closed by the final
caller-owned mutation state machine.

Fresh v12 closes that final state machine with five additional caller-owned root guards:
`mutations_no_replace`, `mutations_status_monotonic`, `mutations_terminal_fields_immutable`,
`mutations_terminal_context_digest_transition`, and `mutations_retained`. Turn status may move only
`RUNNING -> COMMITTING -> COMMITTED`, `RUNNING | COMMITTING -> ABORTED_STALE | ABORTED_EXPIRED`, or
`RUNNING -> ABORTED_CRASH | FAILED`; every named abort/failure is terminal. Admin status may move only
`RUNNING -> COMMITTED | ABORTED | EXPIRED`; every result is terminal. The digest guard permits only the final
Turn `COMMITTING -> COMMITTED` transition, or the current EXCLUSIVE `WORKSPACE_CAPTURE` Admin
`RUNNING -> COMMITTED` transition, to change `committed_context_digest` from null to the required validated
digest. It rejects every other digest write, terminal rewrite, resurrection, and digest/status mismatch.
`started_at_ms` is assigned once from authority-database time at birth. `ended_at_ms` is null while
nonterminal and is assigned once from authority-database time only in the same legal terminal transition;
caller time, prefilled terminal time, same-state timestamp update, clearing, or rewriting either timestamp
fails.
All mutation rows are retained in the fresh Alpha authority: direct DELETE and REPLACE-family implicit
deletion abort, while conflict-update UPSERT reaches the immutable/monotonic guards. A later audit-archive/GC
protocol must be accepted separately before this retention can be weakened; the older isolated mutation-link
slice's narrower claim-owned-retention evidence does not establish these five final-composition guards.

These five are only the caller-owned root history/status guards selected by Decision #43. They do not own or
replace the separate route-attach guard, lease-renewal/takeover guards, `next_sequence`/entry bidirectional
allocator guards, ingress-event exact-equality guards, purpose-parent XOR/reverse guards, or recovery graph
guards. The final manifest must enumerate those objects separately; describing the five-root set as the
complete mutation trigger inventory is invalid.

The new `mutations_no_replace` guard rejects before SQLite conflict handling when an insert would occupy an
existing `mutation_storage_row_id`, global `turn_id`, either literal Session-scoped composite UNIQUE tuple,
or the `one_running_mutation_per_session` partial-UNIQUE domain. The final global schema assertion must
enumerate every mutation UNIQUE conflict domain and reject any future UNIQUE whose domain is absent from this
guard. The unconditional identity guard closes storage-id and other identity changes on UPDATE; status and
terminal guards close the mutable status domain. `recursive_triggers = ON` remains mandatory on every
authority connection, but complete INSERT, UPDATE, and DELETE closure must preserve history with the pragma
both on and off; it is not the only REPLACE defense.

Decision #47 extends that closure to every conflict domain introduced by the singleton
`model_profile_digest` parent key, the one narrow ordinary-purpose relation, each typed purpose-parent
relation or newly required candidate key, the Action first-plan seal, and every per-attempt seal. Each retained
relation has unconditional identity/content immutability, retained DELETE protection, and a BEFORE INSERT
no-replace predicate covering every PK/UNIQUE/partial-UNIQUE domain before SQLite conflict handling. The
compile-time global assertion enumerates those domains and rejects a new or changed UNIQUE that is absent from
the matching guard. This freezes coverage, not exact trigger splitting, trigger names, normalized SQL, or the
final object count; those remain `[U]` until the physical manifest is selected and measured.

Purpose-specific reverse guards further reject `SESSION_LAZY_RECOVERY` or FAILED-recovery `RESTORE` Admin
terminalization except from their exact retained recovery terminal transaction. Their lease deadline passing
does not permit generic `RUNNING -> EXPIRED`; the trusted takeover transaction alone may replace verifier/
deadline while incrementing the linked recovery owner epoch. All other Admin lease updates retain the normal
monotonic rules.

The six claim-owned purpose/child combinations in the historical common-child trigger are only that
claim-specific admission matrix. They
do not prove a purpose-specific retirement, Workspace, startup, restore, or cleanup substate. Before any of
these internal APIs is exposed, its application transaction must also bind the exact retained secondary
record and check its frozen state—for example, `DRAINING` alone is not a `FROZEN` Workspace-capture receipt,
and `PREPARED` alone is not proof that restore/startup ordering completed. The final mutation-link
composition instead applies the child-first purpose-parent/XOR contract above and must close
cross-scope/child/Session and expected-snapshot forgery at birth; the superseded local
slice does not prove that target, and the concrete per-purpose application joins remain a separate executable
gate.

An Admin lease is not a generic bypass around Turn fencing:

- ordinary `beginAdminMutation` resolves and locks the same route-scope row before its Session row; any
  RUNNING scope claim with `close_non_lifecycle_admin_admission = true` returns
  `SCOPE_OPERATION_IN_PROGRESS` before creating a lease, for every ordinary purpose including a
  caller-labelled ROUTE_REPLACE/ROUTE_RETIRE;
- an ordinary Admin mutation admitted before the claim may renew and finish under its existing rules, but
  claim-owned lifecycle work waits until it is terminal; the claim neither shortens nor aborts it;
- only named internal lifecycle/recovery APIs may create a claim-owned Admin lease while the claim is
  RUNNING. They require the opaque current claim owner, exact id/epoch/request digest, any applicable retained
  recovery owner evidence, and an underlying batch/drain child committed by an earlier transaction with matching scope; they
  set all four claim-link fields to that underlying child. A recovery row is never a third common child kind.
  Generic callers cannot supply those fields or gain the bypass by choosing a purpose;
- an ordinary `EXCLUSIVE` acquisition conflicts with an active Turn;
- every Admin is born `EXCLUSIVE`; a declared lifecycle operation may additionally set Session admission
  `DRAINING` only in the same transaction that proves no current Turn/Admin and acquires the Admin pointer.
  Ordinary acquisition requires no nonterminal lazy child; the sole dedicated exception consumes the exact
  `RECOVERY_REQUIRED` child and changes it to `RECOVERING`;
- when an abort is authorized, the separate exact-Turn abort transaction must commit its attribution and
  terminal mutation first; only a later independent Admin acquisition may observe the empty owner;
- its purpose is immutable and checked at each mutation;
- it pins the expected Session row version and, when relevant, route generation;
- it cannot authorize a tenant tool or model request; and
- it carries service/actor attribution before its first write.

The four scope-claim link fields are all null for ordinary Admin leases and all non-null for internal
claim-owned lifecycle leases. They are immutable and foreign-key the retained exact underlying child. Birth
also requires the current deployment's unexpired claim and the Session's current/prepared pointer to name an
executable route in that child; later renewal/mutation checks the current claim owner epoch/deployment/lease,
the linked child, the frozen route expectation, and the real fresh-v12 Session row version. The existing
schema-v11 `platform_session_execution.revision` is a Workspace revision and must never be reused as that
general row version. A released/stale claim, terminal child, changed route pointer, or row-version mismatch
fences the lease. The separate internal protocol is the only admission exception; configuration reload,
compaction, tree navigation, resume, hibernate, ordinary restore, and generic route-purpose admission all
remain closed.

Config reload, `SessionStorage.setLeafId`, compaction, labels, Session naming, resume system events, and
lifecycle capture must not gain an unleased "system" write path merely because they do not originate from
`harness.prompt()`. In Transcript v1 only the dedicated tree-navigation dispatcher in §2.5/§6 may turn the
corresponding leaf change into visible entries; this sentence does not admit the other sources.

### 2.5 Transcript interaction events, Actions, entries, and codec

The v12 Transcript authority has four distinct layers:

1. a retained interaction event or retained tree-navigation request/result source proves what trusted
   admission accepted and, for navigation, its single terminal source outcome;
~~~~

## PRIMARY SOURCE: docs/specs/route-turn-authority.md lines 7457–7505

Source SHA-256: a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4

~~~~text
Those values are outputs on `ProvisioningRoute`; accepting caller-chosen versions is forbidden.

Every startup transition compares the exact route, generation, sandbox, C, deployment epoch,
scope epoch, batch, nullable Workspace manifest id, nonnegative Workspace revision, and prior startup phase
inside its writer transaction. `recordRouteAllocation` accepts only stopped compute and must commit before
the controller calls start; its typed input and durable receipt both carry definite `running: false` and
`paused: false`, and missing/non-boolean observations fail. Its allocation identity includes the complete
three-bind source/destination/mode set. In the same transaction it uses authority database time and commits
the immutable Health deadline as the lesser of batch expiry and allocation time plus bounded policy TTL; no
start is authorized without that receipt. It also recomputes the canonical platform-label digest from exact
Docker labels and rejects missing, wrong, or unexpected `com.agent-platform.*` keys. `recordRouteHealth`
accepts only the exact immutable allocation and a bounded Health exchange authenticated for that route with
all five required hardening fields, and rejects authority database time after the allocation's immutable
Health deadline. `activatePreparedBatch` loads the canonical batch membership by ordinal and accepts only the
complete same-length ordered set of current `HEALTHY` opaque receipts. One transaction rechecks every member
and changes every route/startup, Session pointer, batch, and scope to ACTIVE; any missing, extra, duplicate,
reordered, stale, expired, or mismatched member rolls the whole transaction back. No single-route activation
surface exists.

`beginSessionLazyStartup` is the only Turn-owned preparation surface. It creates a batch whose frozen
`scope_kind` is `SESSION_LAZY` and whose complete canonical membership is exactly one ordinal-zero route.
`activateSessionLazyStartup` is therefore the typed complete-batch activation for that one-member scope, not
a generic API that selects one route from a FLEET batch. Passing a FLEET batch, a second/missing member, or a
lazy batch owned by another Turn is structurally invalid.

The four FAILED-recovery APIs are the only `FAILED -> RESTORING` surface. `beginFailedSessionRecovery`
persists the trusted intent, takeover-capable `RESTORE` Admin, and complete non-current one-member
`FAILED_RECOVERY` graph in one authority-first transaction; exact retry returns the same handle and changed
immutable input conflicts. `publishFailedSessionRestoring` derives the complete
typed evidence set from retained rows—callers cannot submit refs or a digest—and performs the selector-first,
aggregate-last boundary transaction in §2.1B. The Admin remains RUNNING through restore.
`finishFailedSessionRecovery` accepts only the exact complete HEALTHY recovery route and atomically publishes
HOT/current route, terminal recovery outcome, cleared Admin/admission, and one Session row-version advance.
Failure or uncertainty stays RESTORING under that retained recovery authority; it cannot call a generic
FAILED setter.

`failPreparedBatch`, `abandonPreparedBatch`, and `claimExpiredPreparedBatch` are the only cleanup-entry APIs.
All three refuse with restore-recovery-required/in-progress while any exact restore is `RUNNING`; that refusal
inserts no prepared cleanup parent/child and changes no batch, startup, generation, Docker, or filesystem
state. `claimControllerCrashRestoreRecovery` is trusted-only and commits the separate fully attributed exact
restore intent before `reconcileControllerCrashRestore` may finish or abort it. Only after all restore terminal
receipts exist does a cleanup-entry API persist service principal id, trace, reason, complete expected
identity, terminal-restore set, known physical facts, and immutable input digest in the same transaction that
returns a cleanup handle. Owner failure requires the live opaque preparation handle; abandonment requires
trusted Admin authority; expiry uses database time and returns `STARTUP_IN_PROGRESS` while the batch is still
live. Reusing either recovery operation id and identical input is idempotent; reusing it with different input
returns `RECOVERY_OPERATION_CONFLICT`. A current operation presented against a stale route returns
`STARTUP_ROUTE_NOT_CURRENT`. These results are separate API variants; callers never parse error text or treat
one as evidence for the other. These recovery ids govern only their exact restore or PREPARING cleanup stage
~~~~

## PRIMARY SOURCE: docs/specs/route-turn-authority.md lines 7555–7750

Source SHA-256: a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4

~~~~text
### 5.0 Durable startup and PREPARING cleanup

Fresh startup has the following strict order:

1. one authority transaction validates the desired Agent/config/deployment bindings and an exactly `IDLE`
   scope, validates canonical controller bootstrap/Workspace base roots and the canonical resolved-Skills
   source plus exact image/ports, mints route/generation/sandbox-instance identities and credentials, derives
   generation-owned bootstrap/Workspace sources, unique names, canonical platform labels/digests, and Docker
   v10 loopback transports, copies the exact nullable current Workspace manifest id plus nonnegative revision,
   and commits the whole batch as `INTENDED`;
2. the controller restores that exact manifest/revision pair under the matching attributed RESTORE
   authority;
3. the controller calls `docker create`, which may create only a stopped, generation-uniquely named container
   with the intended labels, image, exact bootstrap-RW/Skills-RO/Workspace-RW bind set, no additional bind,
   and single loopback management binding;
4. `recordRouteAllocation` rechecks the full current intent and commits the exact immutable Docker id/name/
   labels/image/three-bind/port receipt as `ALLOCATED`, together with authority-database allocation time and
   `health_deadline_at_ms = min(batch expiry, allocation time + bounded policy TTL)`;
5. only after step 4 commits may the controller call `docker start`;
6. before its deadline, the controller calls Health with the exact activation secret, validates
   `root = /`, `openat2ResolveSupported = true`, `isolated = true`, `networkIsolated = true`, and
   `tenantExecHardened = true`, and then re-inspects the exact Docker allocation with no extra published
   management port;
7. before the durable deadline, `recordRouteHealth` rechecks the current allocation and commits `HEALTHY`;
   and
8. `activatePreparedBatch` accepts the complete canonical ordered `HEALTHY` member set and one transaction
   activates every member, Session pointer, batch, and scope.

An alive controller holding the original opaque preparation handle may continue this sequence. A process
restart cannot resume the candidate, but it also cannot silently abandon a live non-expired batch: operator
`fleet up` returns `STARTUP_IN_PROGRESS` without external calls. Only owner-reported attributed failure,
explicit trusted abandonment, or database-time expiry may select cleanup.

If any exact Workspace restore is `RUNNING`, prepared cleanup cannot yet be claimed. Before the first trusted
restore finish/abort call, one authority transaction commits the separate fully attributed
`prepared_restore_crash_recoveries`, fences the old restore owner, and otherwise leaves scope `PREPARING`,
batch `PREPARED`, route startup phases, and route-generation `PREPARED` state unchanged. It permits no Docker
or filesystem removal. That exact restore must then reach a durable `FINISHED` or `TRUSTED_ABORTED` receipt;
an interrupted recovery resumes the same intent.

Only after all such receipts are terminal does the cleanup-entry transaction commit the full attributed
`prepared_route_startup_cleanup_operations` and complete ordered
`prepared_route_startup_cleanup_routes` child set, including the terminal-restore-set digest,
service principal, and trace. It leaves the scope `PREPARING`, moves the batch `PREPARED → CLEANING`, and moves
every pre-ACTIVE route startup to `CLEANUP_REQUIRED` while route generations remain non-current `PREPARED`.
Only then may cleanup bind a crash-created stopped/running container by exact generation-unique name, intended
labels, and three-bind set; remove exactly its recorded id; and remove matching generation-owned bootstrap/
Workspace residue, never the shared Skills projection. One final transaction moves startups and route
generations to `FAILED`, the batch to `ABORTED`, and the scope to `IDLE`. The next startup begins with a fresh
generation, token, bootstrap directory, container name, and Health proof.

A PREPARED timeout is therefore a two-stage recovery trigger when a crash-left restore is `RUNNING`, not a
direct cleanup claim or PREPARING-to-IDLE shortcut. External absence is not sufficient evidence to erase
restore or startup authority. A recovery-operation input conflict and a stale route identity return the
distinct typed results specified in §4.

The unavoidable crash gap after `docker create` but before `ALLOCATED` can leave only stopped, non-current
compute. Unique name plus exact labels makes it discoverable for authority-first binding and removal. The
normal protocol has no corresponding gap in which running compute exists before its allocation receipt.

A second gap remains if the old controller was paused before `docker create` and resumes only after its route
is FAILED and cleanup is terminal. Its allocation receipt is rejected and therefore `docker start` remains
forbidden, but the stopped physical container may now exist. The orphan reaper scans retained canonical
fleet-owner/route labels, binds the exact observed id through §2.2.3 authority before deletion, and removes
only that id. A scan that finds nothing is not permanent absence evidence; retained tombstones allow a later
scan to catch a still-later zombie create without adopting or reopening it.

### 5.0A `SESSION_LAZY` activation and recovery

After the birth transaction in §2.1A, the exact child runs the same restore, stopped-create, `ALLOCATED`,
start, authenticated Health, re-inspection, and `HEALTHY` sequence as §5.0. Turn renewal remains valid while
the Session is `RESTORING`; the child carries no independent lease. Every step rechecks the Turn verifier,
current owner, lazy-child identity, source/session row versions, one-member batch, and prepared
route/generation. If a lazy child exists, `finishTurn` is refused while it is nonterminal; every sandbox RPC
is refused until it is `ATTACHED` and the route is current. A route-less model-only Turn that never creates a
child may finish normally.

`activateSessionLazyStartup` is one transaction that locks `platform_authority_state(singleton = 1)`, lazy
scope, Session, Turn, child, batch, route, and startup receipt in the frozen order and requires no RUNNING
fleet claim. It accepts exactly the complete one-member `HEALTHY` set, changes startup/route/batch/scope to
`ACTIVE`, changes the Session `RESTORING -> HOT`, moves
`prepared_route_id -> current_route_id + current_generation`, attaches the same
route/generation/sandbox/route-deployment tuple plus the byte-identical frozen source C to the still-RUNNING
Turn, marks the child `ATTACHED`, and advances the Session
row version exactly once. All changes commit or none do. Only after commit may the Runtime issue the tool RPC.

A failure is authority-first; observation, timeout, or process death alone is not cleanup authority. A live
Turn may not finish or clear its owner while leaving a `RUNNING` child behind. Provisioning failure, explicit
abort, or the trusted lease-expiry/crash reaper first uses the ordinary exact-Turn terminal transaction. That
one transaction writes the attributed Turn outcome, changes the child `RUNNING -> RECOVERY_REQUIRED`, clears
`current_turn_id`, and advances the Session row version once. It deliberately leaves lifecycle `RESTORING`,
the prepared route, lazy scope `PREPARING`, and startup receipts unchanged; it dispatches no cancellation,
Docker, restore, or filesystem cleanup before commit.

The resulting committed shape has no active mutation lease, admission `OPEN`, and one exact retained
`RECOVERY_REQUIRED` blocker. That blocker is allowed and auditable: it rejects every new Turn, ordinary Admin,
fleet claim, activation, and external effect, so an ownerless interval is not an unowned write window. A later
independent trusted `handoffSessionLazyStartupRecovery` transaction locks the common singleton first,
revalidates that exact terminal Turn/blocker/prepared authority and no owner or claim, then performs exactly:

```text
PSE/Admin selector CAS + child recovery-selector CAS -> recovery R -> Admin M -> COMMIT
```

The first CAS atomically sets `current_admin_operation_id = M`, changes admission `OPEN -> DRAINING`, and
changes the child `RECOVERY_REQUIRED -> RECOVERING` while selecting R. It then inserts attributed recovery R
while M is absent, followed by `RUNNING ADMIN + EXCLUSIVE + SESSION_LAZY_RECOVERY` M. R-to-M and the selector
forward edges are deferred; M birth sees and exact-compares R, while the reverse guards close the exact PSE,
child, R, and M graph at COMMIT. Failure after any statement rolls the selectors and both rows back; unknown
COMMIT accepts only exact clean prestate or exact-complete poststate, never a partial graph. Only after known
COMMIT or exact-complete reopen may recovery act.
There is never a Turn and Admin together, and no transaction pretends to transfer their leases atomically.
If this recovery controller dies, trusted takeover of the same nonterminal recovery row is allowed only after
database-time lease expiry or deployment fencing; it increments the recovery row's owner epoch by exactly
one, replaces that row's owner deployment epoch, lease owner id, verifier, and deadline, and atomically
mirrors only the new verifier/deadline onto its still-RUNNING Admin mutation.

The recovery Admin binds and advances the existing restore/startup cleanup and orphan protocols through exact
physical residue receipts, but deliberately leaves their authority graph one terminal publication step short.
If the retained source remains honest, one final transaction proves every external effect terminal, completes
the cleanup graph, marks the lazy child `RECOVERED_SOURCE`, returns lifecycle to its exact
`NEW | WARM | COLD | EXPIRED` source, clears the
prepared pointer/Admin owner, reopens admission, returns the lazy scope to `IDLE`, completes the recovery row,
and advances the Session row version once. If no stable source remains, only the FAILED reconciliation
aggregate in §2.1B may publish `SESSION_LAZY_NO_HONEST_SOURCE`: the transaction terminalizes the exact child
and lazy recovery, inserts the complete derived typed-ref set, selects/seals the aggregate, clears prepared/
Admin authority, and lets aggregate birth perform the Admin terminal CAS. Only then is the child outcome
`RECONCILED_FAILED` committed.
`UNACCOUNTED_EXTERNAL_OWNERSHIP` leaves `RESTORING`, the prepared pointer, DRAINING Admin, child `RECOVERING`,
and recovery intent nonterminal; it never becomes FAILED by timeout.

### 5.0B Trusted `FAILED -> RESTORING -> HOT` recovery

Decision #45 supersedes the old mutation-first order. `beginFailedSessionRecovery` locks, in order,
`platform_authority_state`, the Session's `SESSION_LAZY` scope, product Session, PSE, the selected
reconciliation, then the already sealed configuration C, sandbox-profile, and Workspace parents. Prestate is
exact: product ACTIVE; PSE `FAILED + OPEN`, selected reconciliation L, row version v, next generation g, null
routes/owners; scope `IDLE` at epoch e with no batch; and no claim/nonterminal mutation. A mismatch returns a
typed refusal with zero DML.

One transaction performs this exact semantic order:

1. PSE CASes the frozen prestate to `FAILED + DRAINING`, `row_version = v + 1`,
   `next_generation = g + 1`, and `current_admin_operation_id = M`, retaining L and null route pointers;
2. the scope CASes `IDLE/e/no batch -> PREPARING/e+1/current_batch=B`;
3. insert recovery R first as RUNNING owner epoch one, freezing the post-CAS PSE/scope snapshots, source C,
   profile, Workspace source, M/B/G/S/W identities, verifier/deadline, and first-creator attribution. R birth
   requires named Admin M absent, and `(Session, admin_operation_id)` is unique so an ordinary RESTORE can
   never acquire recovery later;
4. insert ordinal-zero route child G with exact R ownership and C;
5. insert batch B last over that child as the declared-count-one `FAILED_RECOVERY` completeness seal;
6. insert startup S as `INTENDED`, exact G/B/R/deployment/profile/restore intent;
7. insert Admin M as `ADMIN + EXCLUSIVE + RESTORE + RUNNING`, exact service-principal attribution, null actor
   assertion, and exact R/B/G/S plus post-admission FAILED snapshot;
8. insert Workspace RESTORE W last, closing exact M/R/B/G/S/source authority; and
9. COMMIT before restore, allocation, Docker, filesystem, network, or any other external effect.

The cycles are deliberate and total. PSE-to-M, scope-to-B, R-to-M/B/G/S/W, and route-to-not-yet-sealed-batch
relations are deferred. Every child-to-R relation is immediate; batch-to-scope, startup-to-G/B, and
Workspace-to-M/G are immediate once their parents exist. Admin birth sees R/B/G/S and refuses a standalone
FAILED RESTORE. W birth sees the complete graph and exact-compares its Session, operation id, owner M,
recovery R, batch/route/startup, source Workspace selector, source C, deployment epoch, and immutable input.
R-to-W is deferred and value-exact, so omission makes COMMIT fail. Because M cannot commit without R and R
cannot commit without W, W cannot be attached later to an already committed M/R graph; a duplicate,
substituted, partial, or wrong-state W also fails before COMMIT. Every composite includes
Session, scope/epoch, batch kind/id/count, ordinal, route/generation/sandbox, deployment epoch, C, and the one
typed owner. All nullable selectors are all-null/all-non-null by branch; SQLite `MATCH SIMPLE` is not totality.
There is no recovery selector/binding table: `PSE -> M <- R` plus R's unique Admin relation is canonical.
Exact FK/trigger names and SQL bytes remain the final-DDL gate.

Known rollback leaves the whole graph absent and permits locked exact replay of the same frozen ids/input.
Unknown admission COMMIT is resolved only by exact-complete reopen: the complete graph means committed;
complete absence in a clean database means rollback; partial/wrong bytes are fatal. No external effect begins
until that classification. The later selector-first/refs/aggregate-last boundary publishes
`FAILED -> RESTORING` while retaining the same Admin/recovery owner; every stage checks its exact higher-order
predicate and current epoch/verifier. Database-time expiry or deployment fencing permits only takeover of the
same R/M with epoch `+1`, never generic terminalization or a new recovery.

After exact restore, stopped allocation, authenticated Health, and re-inspection, one terminal transaction
requires the selected reconciliation and complete current batch, publishes HOT/current route, completes R as
`RESTORED_HOT`, clears M/DRAINING, and advances PSE once without erasing L. Unknown external ownership or
incomplete evidence leaves recovery RUNNING and RESTORING; elapsed time never infers failure.

### 5.1 Begin Turn

`beginTurn` performs one transaction:

1. resolve the Session's exact route scope (the per-Session lazy scope when no route exists) and lock that
   scope row, using the same scope-before-Session lock order as fleet lifecycle transactions;
2. read `platform_sessions` and lock `session_execution` for the exact `org_id + agent_id + session_id`;
3. only after those locks, exact-resolve the verified Session-scoped ingress source. A live/in-progress,
   already committed, conflicting, or ineligible outcome returns without lease renewal, a new prompt, or
   owner-allocation DML. Only an absent source continues. An existing aborted ingress that would require M2
   is the zero-DML refusal in §2.5.1. This
   locked re-resolution is mandatory even if a caller performed a preliminary read; two concurrent
   `ABSENT` observations are not admission authority in SQLite or Postgres;
~~~~

## PRIMARY SOURCE: docs/specs/lifecycle.md lines 65–182

Source SHA-256: a8d95b40e1200174450ef3f4372f2f447bd8d4abd412c00d73421767655e4f05

~~~~text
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
and `COLD -> EXPIRED`, plus the exact failure returns and the one declared lazy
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
for by exactly one of four disjoint owners/blockers: the current Turn plus its `RUNNING` lazy child; the
ownerless retained `RECOVERY_REQUIRED` lazy child; the current `SESSION_LAZY_RECOVERY` Admin plus the lazy
child in `RECOVERING` and its selected recovery row in `RUNNING`; or, after a selected
`FAILED -> RESTORING` boundary, the current trusted `RESTORE`
Admin plus a `RUNNING` `platform_session_lifecycle_recovery_operations` row and no lazy child. No committed
state has a Turn and Admin together, two of these arms together, or a waiting drain.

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
~~~~

## PRIMARY SOURCE: docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md (complete)

Source SHA-256: 61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd

~~~~text
# Corrected Stage 04 — transitive physical-parent supplemental scope packet

**Status:** `[V] REVIEWED ONCE / ORDINARY REPAIRS APPLIED / [A] RECOMMENDED SCOPE / [U] WHOLE-SHA CONFIRMATION REQUIRED.`

## 1. Authority, invariant, and precise permission

`[V]` On 2026-09-09 Boss authorized preparing this supplemental scope packet, exhaustively tracing Stage-4
transitive parents, leaving Stage-8/9 behavior implementation in place and retaining whole-SHA confirmation
before implementation. That instruction does not accept this packet, a new decision, DDL, or postimages.

`[V]` Branch is `feat/assistant-ui-agent-messaging`; HEAD and the original handoff commit remain
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`. The index/worktree contain existing Stage-1–4 work. This packet
does not reset, clean, switch, stage, commit, remove, or overwrite any implementation or untracked file.

`[V]` Decisions #57–#59 remain accepted. The earlier immutable scope packet remains
`7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac` (312 LF / 20,229 bytes).
The working annex remains `07b7b2b254649652c6abf5471d1e40f95a7ca182505e168d8ddba732c4316d1c`
(7,849 LF / 431,831 bytes). Its 24 blocks are not a complete, reviewed, or authorized implementation.

`[V]` The product invariant is one control-plane-owned, same-Agent/Session authority graph: B1 genesis must
actually execute against complete physical parents; B2/B3 cannot accept an orphan, foreign owner, stale
route, or fabricated purpose. Workspace bytes and sandbox compute remain separate from that authority.
Neither sandbox state nor a Runtime caller can mint a route, claim, publication, or recovery decision.

`[R]` Five missing FK edges are not five independent optional features. NULL genesis selectors still require
their named parents at SQLite statement preparation. The existing evidence note is
`docs/research/stage-04-transitive-parent-gap-evidence-20260908.md`, SHA-256
`6c99736e5b2a87646b305dea70a3b1cb672daef8d95ab73943a7b75df223a004`. Its dual-driver diagnostic is
`.stage-04-transitive-parent-probe.mts`, SHA-256
`71016955b13288e2ca8c631c02390e9aef977f502e35c6537a5126f8d3f845b1`. Both drivers reported the same five
edges, failed PSE/Workspace-genesis preparation, and made zero row changes. The 124/124 isolated drafting
tests do not contradict that failure and have no real-parent/completion credit.

### Pinned analysis inputs

`[V]` These are raw-file SHA-256 values, not predecessor digests accepted by any runtime reader.
Analysis pins do not confer implementation credit on an uncomposed structural fragment.

| Input | SHA-256 | LF / bytes |
|---|---|---:|
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 |
| `docs/implementation-stage-execution-plan.md` (review-time status snapshot) | `76ec4a043f82bc0178bb4d8a8ab09e154af9af2755ebfb2110306b8fd6c6d8a7` | 685 / 44,514 |
| `docs/decisions.md` | `98c13b633ebfba527856246ca9e28c79ebf45ae72e7b141d48b9f9b68d5b48a8` | 6,281 / 489,073 |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | 334 / 23,399 |
| `skeleton/runtime/src/platform/session-execution-v12-schema.ts` | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | 488 / 18,015 |
| `skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts` | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | 333 / 11,572 |
| `skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts` | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | 402 / 14,347 |
| `skeleton/runtime/src/deployment-binding-authority-v4-schema.ts` | `655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f` | 81 / 15,446 |
| `skeleton/runtime/src/scope-command-authority-schema-v12.ts` | `80a718ba1a1bd7b113b25969d9a531f6a665fb6a26efd187d69fcc4cdb536b4a` | 1,014 / 43,100 |
| `skeleton/runtime/src/rotate-authority-schema-v12.ts` | `51867d4322e53944b9867de1c01c0cb96648bb31f5bbd5658eafe0d0039c46e7` | 1,622 / 75,041 |
| `skeleton/runtime/src/scope-claim-recovery-authority-schema-v12.ts` | `046872d9c890967afe48760c36394c0b9188792138eeacbfbd36474ed94b5466` | 602 / 25,277 |
| `skeleton/runtime/src/scope-command-rotate-composition-schema-v12.ts` | `20c8109da98f21d6f882566a518856bf1280d2b9cccb017c408eeae120b50be9` | 120 / 5,705 |

`[V]` The execution-plan pin is the status-only snapshot read during review, before recording this review's
result. Subsequent status updates do not change accepted Stage boundaries; its historical pin is not a
requirement to overwrite the live plan. Every source/spec/decision pin remains current at this checkpoint.

## 2. Recommendation and exact stage boundary

`[A]` Recommended: expand the Stage-4 **physical schema and fixed-reader dependency cut** to the closed
relation families in section 3. Preserve the accepted Stage order. Complete schemas include their real
columns, parent keys, constraints, retained-history guards, typed totality guards, views and trigger-body
dependencies; they are not reduced empty parent tables. Stage 4 still implements only its accepted B1/B2/B3
operations. The additional families gain no public or internal operational writer, daemon/controller,
dispatcher, CLI, HTTP surface, timer, background job, external-effect adapter, or production port minter.

`[A]` A physical schema can include SQL that rejects or atomically constrains a transition without exposing
an application that performs that transition. This distinction must be explicit in the next literal annex:
every trigger that performs DML must have an enumerated target and a structural proof obligation. In
particular, existing rotate/scope-recovery CAS triggers and candidate/allocator coupling are not described as
passive tables. Their literal inclusion needs the scope and annex gates below; no trigger is implemented by
the present preparation permission. Product recovery and candidate-allocation APIs remain Stage 9.

`[A]` Stage 5 retains the configured production provider, port minter and global classifier. Stage 6 retains
the one publisher, root/shared generation and final marker. Stage 8 retains message dispatch, navigation
Result, Turn orchestration, Runtime/pi composition and route fencing behavior. Stage 9 retains candidate
allocation/capture/PUT verification/publication/expiry/GC, lazy activation, hibernate/resume/restore,
Fleet UP/DOWN/ROTATE/recovery, Docker/resource/queue behavior and all their external effects.

`[A]` This explicitly proposes removing the physical-parent construction clause from Stage 8's current
internal order (`implementation-stage-execution-plan.md:385`): that Stage consumes, rather than recreates,
Stage-4 Fleet-route and Session/Workspace parents, while still composing the behavior and existing-only
openers. Stage 9's candidate/manifest durability clause at line 409 retains operation/workflow qualification,
not a second schema owner. These boundary edits occur only after scope confirmation, never as review-status
updates. The already completed Stage-3 binding bytes are consumed unchanged.

`[R]` Reordering Stages, removing FKs, nullable-placeholder parents, loading the historical control plane,
claiming a fixture as final DDL, omitting reverse guards, and running a partial publisher do not solve this
cut. Moving full Stage-8/9 operation implementations forward is neither needed nor authorized.

## 3. Exhaustive semantic closure inventory

`[V]` The starting edges are PSE -> route (prepared and current), PSE -> reconciliation, Workspace proof ->
candidate, and ordinary purpose -> route/reconciliation. Their exact source anchors are PSE lines 167–189,
proof line 138 and ordinary-purpose lines 109–123. Candidate mutation DDL additionally omits accepted
route/claim/reconciliation root interfaces; absence from a diagnostic draft is not permission to omit them.
See route/Turn spec §§2.3–2.4, especially lines 5888–5904 and 6290–6409.

`[A]` The proposed closure below has 25 named relations, **not 25 new implementations**. Seventeen have no
complete fresh standalone owner in the selected input set; eight have existing structural source candidates
that must be consumed or explicitly replaced as complete reviewed literal owners, never credited through
their reduced fixtures. One of the seventeen replaces the uncredited B1 lazy-scope relation as specified in
section 5. Of those seventeen, eight already have partial X-fragment ownership and two also have named
scope-command guards; section 5.4 assigns each object exactly once. Thus the split is full standalone
structural owners versus missing complete owners, not "eight owned, seventeen wholly unowned".
This is a relation inventory, not an object/position count or proof that SQL is executable.

Notation: `S` = exact `(org_id, agent_id, session_id)`; `C` = full configuration key including org/Agent;
`G` = same-Session route/generation/sandbox/deployment/C identity; `L` = full typed Session-local
scope/batch/member/route/C/deployment owner tuple; `X` = all thirteen rotate-ownership fields in spec §2.1B.
These are prose abbreviations only. Literal SQL must expand every field, with no short-key substitution.
Dependencies include FKs **and** required same-database guards, views, seals and fixed reads. The Source
column identifies evidence for a proposed obligation; it does not claim that each full physical shape or
direction is already accepted SQL.

### 3.0 Unselected physical base shapes and table forms

`[V]` Eleven of the seventeen missing complete owners have an exact-name historical full DDL baseline in
`skeleton/runtime/src/control-plane-authority.ts`. That excluded baseline is not final authority. Several
have substantial logical projections in the spec, but none thereby has frozen complete final SQL. The
candidate additionally has a differently named historical predecessor. The five remaining lifecycle
relations have logical declarations only. This is the actual size of the physical-selection surface.

`[A]` Recommended table forms are below: R means `STRICT` with rowid, W means `STRICT, WITHOUT ROWID`.
Every logical identity column is explicitly NOT NULL except the selected nullable arms; a rowid table's
TEXT primary key cannot inherit SQLite's nullable-PK loophole. The eight existing full structural relations
retain their current STRICT rowid form. The choices below are proposals, not measured performance claims;
the retained physical-layout benchmark gate still precedes final literal freeze.
An adverse benchmark does not silently select another table form; a material form change reopens the gate.

| Missing complete relation | Logical authority available | Excluded historical DDL line | Form |
|---|---|---:|---|
| `route_scopes` | additions/branch/keys at spec 1080–1102; claim counter at 5383–5384 | 1390 | R |
| `route_batches` | additions at spec 1103–1208 and 2896–2912 | 1398 | R |
| `route_generations` | logical projection at spec 2078–2209, not full final SQL | 1411 | R |
| `platform_session_lazy_startups` | logical declaration at spec 917–1021 | none | R |
| `platform_session_lazy_startup_recoveries` | logical declaration at spec 1023–1057 | none | R |
| `platform_session_lifecycle_reconciliations` | logical declaration at spec 1548–1579 | none | R |
| `platform_session_lifecycle_reconciliation_refs` | logical declaration at spec 1581–1632 | none | W |
| `platform_session_lifecycle_recovery_operations` | logical declaration at spec 1743–1848 | none | R |
| `prepared_route_startups` | substantial logical projection at spec 2216–2301 plus X | 2128 | R |
| `workspace_operations` | additions at spec 2308–2353 plus digest field sequence at 1676–1686 | 2066 | R |
| `platform_workspace_manifest_candidates` | semantic/key/claim requirements at spec 1447–1469, 7040–7089 and durable-store §4.2 | 1992, different unprefixed name | W |
| `prepared_restore_crash_recoveries` | logical projection at spec 2453–2484 plus X | 1817 | R |
| `prepared_route_startup_cleanup_operations` | logical projection at spec 2500–2512 plus X | 2295 | R |
| `prepared_route_startup_cleanup_routes` | logical projection at spec 2514–2543 | 2352 | W |
| `startup_orphan_recovery` | logical projection at spec 2578–2597 plus X | 2493 | R |
| `scope_drains` | additions at spec 2913–2928 plus X/retirement semantics | 1543 | R |
| `route_retirements` | typed child/X and capture/compute-loss semantics | 1598 | R |

`[A]` The final base columns, names/types/order, conflict domains, guard split and SQL are explicit annex
selections, not inferred from scope acceptance or copied from historical DDL. Each baseline column gets an
accepted-target retain/replace/exclude disposition. Missing accepted semantics or a genuinely new mechanism
is a material fork; ordinary selection of exact bytes within the accepted contract is annex work and still
requires the separate annex whole SHA. Do not import the historical fragment to implement this table.

### 3.1 Route and lifecycle spine — eight relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `route_scopes` | PSE for the Session-local branch; selected current batch in `route_batches`; claim guards through `fleet_scope_command_claim`; positive NOT NULL `next_command_claim_epoch`. Exactly one Session-local scope; FLEET branch has NULL Session fields. | spec §2.1A, lines 1080–1188, 5383–5384; scope-command source 749–752; section 5 below |
| `route_batches` | Scope; Fleet binding; common lifecycle child ref; lazy startup or FAILED-recovery owner; complete member set in `route_generations`; rotate ref X. All three branch matrices and exact declared-member seal. | spec lines 1103–1208, 2900–2912, 3558–3709 |
| `route_generations` | PSE; scope/batch; exact C; complete binding triple/member for FLEET, selected profile and typed L parent for Session-local branches; retained startup/current-pointer comparisons. No partial Fleet selector or short route parent. | spec §2.2, lines 2078–2209 |
| `platform_session_lazy_startups` | M; route; PSE source; C/profile; Workspace proof; exact batch/route/startup L forward/reverse graph; Workspace restore operation; selected lazy recovery. | spec §2.1A, lines 917–1080, 1173–1330 |
| `platform_session_lazy_startup_recoveries` | Same-Session lazy startup, terminal source Turn, future Admin, prepared route/startup/batch, source C/proof/PSE and service principal. Exact current owner tuple and terminal reverse guard. | spec lines 1023–1080, 1330–1353, 6075–6080 |
| `platform_session_lifecycle_reconciliations` | Previous same-Session reconciliation; exact publisher M including source lifecycle/row version; complete ordered refs; PSE nullable selector and boundary edge. | spec §2.1B, lines 1537–1632 |
| `platform_session_lifecycle_reconciliation_refs` | Aggregate plus **all nine** concrete arms in section 4.1. Child-first, aggregate-last exact-set seal; no generic type/id or digest-only parent. | spec lines 1581–1737 |
| `platform_session_lifecycle_recovery_operations` | Previous reconciliation; PSE failed snapshot; future Admin; C/profile/proof; exact scope/batch/route/startup L; Workspace restore operation; service principal. | spec lines 1739–1850; §5.0B |

### 3.2 Startup, Workspace and retirement — nine relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `prepared_route_startups` | Same-Session G; batch/scope; profile or Fleet binding; proof-selected Workspace source; typed lazy/FAILED-recovery L; X. Complete Docker intent/observation fields, not external Docker calls. | spec §2.2.1, lines 2210–2441 |
| `workspace_operations` | Same-Session M; PSE/proof; candidate when selected; target G; retirement when selected; RESTORE batch/scope/L and C; actor/service attribution; X with separate CAPTURE/RESTORE discriminators. | spec lines 1676–1686, 2299–2353; §2.6 |
| `platform_workspace_manifest_candidates` | Same-Session allocator, capture M and Workspace operation; source proof/base manifest, current G/C/deployment when present; exact generation-owned object key; BINARY `UNIQUE (org_id, agent_id, session_id, manifest_id)` distinct from generation PK; current-proof READY reverse guard. No `workspace_session_state` selector duplication. | spec §2.1A lines 1447–1469 and §2.6; durable-store §4.2 |
| `prepared_restore_crash_recoveries` | Exact Workspace restore, route/startup, Session/proof/C, scope/batch, service principal and X. Unique restore claim, retained terminal receipt. | spec §2.2.2, lines 2453–2497 |
| `prepared_route_startup_cleanup_operations` | Scope/batch; complete cleanup-route set; terminal restore/recovery receipts; service principal; X. Parent seals the exact ordered children. | spec lines 2499–2565, 1687–1699 |
| `prepared_route_startup_cleanup_routes` | Cleanup parent, Session/G/startup, Workspace proof, optional restore operation and restore-crash recovery, exact terminal-restore matrix. | spec lines 2514–2565 |
| `startup_orphan_recovery` | Same-Session startup/G, terminal batch/scope snapshot, noncurrent compute ownership read, service principal and X; unique route/container pair. | spec §2.2.3, lines 2567–2616 |
| `scope_drains` | Scope/batch, exact common lifecycle child ref, service principal/current deployment, complete retirement set, X. | spec lines 2913–2974, 3558–3709, 5414–5425 |
| `route_retirements` | Drain, same-Session G/PSE, source and captured Workspace proof/candidate, capture operation when applicable, service principal and X. | spec lines 3558–3641; historical non-authoritative shape at `control-plane-authority.ts:1598–1746` |

`[A]` References such as candidate-to-capture-operation and retirement-to-capture-operation are proposed
exact typed closure obligations, not claims that the spec already freezes their FK bytes/timing. The annex
must make each selected direction explicit, preserve the accepted birth order, and demonstrate legal
positive transactions. Historical columns/lease spellings are evidence for an audit, not final tokens.

### 3.3 Fleet common-child and rotate closure — eight existing structural relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `fleet_scope_command_claim` | Scope; initial lifecycle ref; operation/claim identity and mutable-owner cycles; rotate ref; current singleton; both recovery tables through reverse guards. | scope-command source lines 30–273; composition source lines 38–120 |
| `fleet_scope_lifecycle_child_ref` | Claim; exact batch OR drain; rotate ref for rotate ownership. Dense shared ordinal and concrete-first deferred reverse closure. | scope-command source lines 275–353; spec lines 2930–2974 |
| `fleet_scope_claim_recovery` | Exact claim snapshot; current singleton; route scope; lifecycle-ref absence and matching M absence for no-effect release; rotate recovery through owner reverse guard. | recovery source lines 48–291; spec lines 3290–3320 |
| `fleet_rotate_operation_key` | Deferred exact operation. | rotate source lines 66–73 |
| `fleet_rotate_operation` | Operation key, binding triple, claim identity/current-owner cycles, initial claim ref, recovery and all concrete child evidence through guards/view. | rotate source 75–184; `fleet_rotate_operation_recovery_reverse_guard`, `fleet_rotate_operation_recovery_eligibility_guard`, `fleet_rotate_operation_terminal_release_claim` |
| `fleet_rotate_preflight_filesystem` | Exact rotate ref and immutable request/binding snapshot. Physical intent/evidence only; no filesystem traversal. | rotate source lines 186–233 |
| `fleet_rotate_child_ref` | Operation, common lifecycle ref where applicable, exhaustive concrete-child view below; no late ownership attach. | rotate source lines 235–297, 879–991 |
| `fleet_rotate_recovery` | Operation and claim; singleton deployment; exact dual-owner CAS plus eligibility/reverse guards. | rotate source 299–409; `fleet_rotate_recovery_snapshot_exact`, `fleet_rotate_recovery_dual_owner_cas`, `fleet_rotate_recovery_transition` |

`[V]` `fleet_rotate_concrete_child` is a **view**, not a twenty-sixth relation in the table count. Its source
at rotate lines 993–1080 reads ten concrete tables for eleven child kinds: claim, preflight, drain,
retirement, Workspace operations (CAPTURE and RESTORE), batch, startup, restore recovery, prepared cleanup
operation and orphan recovery. All are above. The eight shared concrete tables also require the full X
columns/CHECK/deferred FK and their sixteen owned triggers (spec lines 3507–3709).

`[V]` The recovery closure cannot stop at that view: scope owner reverse guards read **both**
`fleet_scope_claim_recovery` and `fleet_rotate_recovery`; recovery CAS reads/writes the authority singleton,
claim and operation, and no-effect release also reads scope, common children and mutations. Thus installing
only the claim/rotate tables silently leaves trigger-time dependencies unresolved. The existing structural
owners are audit inputs; their Node-specific installer signatures are not Stage-4 B ports or a second opener.

### 3.4 Already owned boundary leaves — retain, do not recreate

`[V]` The seven complete R publication fragments own their 28 tables and cross-guards
(`registry-admin-policy-v12-publication-contribution.ts:64–92`). They close Session/Agent, exact C/assets,
identity/assertion, service namespace, operation/audit and Web binding dependencies. Read/install the whole
frozen contribution, not a selected table copy. PSE, the two proof relations in one pinned owner, and the ordinary-purpose local owner
remain byte-pinned; their late guards are separate objects, not edits hidden in those local fragments.

`[V]` Stage 3 owns the complete sandbox/model parents and A-local v4's `fleet_deployment_bindings`,
`fleet_deployment_binding_members`, `local_workspace_restore_operations` and `platform_authority_state`.
Binding members point to Session/C and their binding; binding and restore attribution point to service;
the singleton points to the frozen model/profile and active binding. Include all those owners unchanged,
including the restore row reached by epoch guards; do not use the probe's model-only subset as a full P/A cut.
Stage-3 receipt `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` and handoff
`246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` remain unchanged.

`[A]` The remaining leaves are the already-required Stage-4 M/event/navigation/B1/B2/B3 owners: allocator,
assertion consumption, interaction events, Navigation Request/attempt binding, Action/plan/attempt/Entry and
effect evidence. They must retain all reverse edges and full source bytes. No new navigation Result table
is introduced to satisfy a source-read shortcut.

## 4. Cross-edge completeness and failure schedules

### 4.1 Reconciliation's nine concrete arms

`[V]` Spec §2.1B fixes this exhaustive mapping; nullable arms cannot reduce it to only the arm used by a test.

| Evidence kind | Concrete parent |
|---|---|
| `LAZY_STARTUP` | `platform_session_lazy_startups` |
| `LAZY_RECOVERY` | `platform_session_lazy_startup_recoveries` |
| `ROUTE_STARTUP` | `prepared_route_startups` |
| `WORKSPACE_RESTORE` | `workspace_operations`, RESTORE |
| `WORKSPACE_CAPTURE` | `workspace_operations`, CAPTURE |
| `PREPARED_CLEANUP_ROUTE` | `prepared_route_startup_cleanup_routes` plus its parent operation |
| `RESTORE_CRASH_RECOVERY` | `prepared_restore_crash_recoveries` |
| `STARTUP_ORPHAN_TOMBSTONE` | `startup_orphan_recovery` |
| `FAILED_RECOVERY` | `platform_session_lifecycle_recovery_operations` |

`[A]` For each arm freeze the full Session-scoped key, NULL matrix, allowed entry/exit state, role and
source-digest comparison; reject duplicate/gapped/post-seal refs, wrong kind/Session, invalid digest bytes,
missing parents and invalid FAILED-edge states. Reconstruct the full child tuple on reads, not only digests.

### 4.2 Parent-key and cycle ledger required in the literal annex

`[A]` The annex must list every outgoing FK separately with ordered source/target columns, parent owner and
exact BINARY non-partial key, timing, actions, NULL rule, birth order and reverse/seal owner. Minimum closed
cycles are:

1. PSE owner CAS -> purpose -> M; PSE reconciliation selector -> refs/aggregate -> publisher M snapshot.
2. Lazy child <-> batch/route/startup/Workspace restore, with the accepted lazy deferred cycle.
3. FAILED recovery R first -> route -> batch seal -> startup -> Admin M -> Workspace restore W last;
   R's forward totality is deferred, child-to-R edges immediate. No M-first rewrite.
4. Claim <-> common child <-> batch/drain, and operation <-> claim <-> rotate ref/concrete child.
5. Rotate owner/claim symmetric mutable-owner FKs, with recovery reverse guards and equal successor tuples.
6. Workspace candidate/operation/source proof and allocator coupling; reconciliation aggregate/refs and
   cleanup parent/children are sealed complete sets, not simple one-way FK trees.

`[V]` The existing installer chain is more specific than "tables then guards":
`installRotateAuthoritySchemaV12` first asserts its binding parent and all eight complete shared concrete
tables, including X columns/CHECK/FK; within its savepoint it creates the five rotate tables, invokes the
nested scope-command installer, creates the concrete-child view, installs its base/shared triggers, asserts
and releases. Only then can scope-claim recovery assert rotate and install its table/triggers/composition.
See rotate source 1572–1601 and scope-claim recovery source 555–585. Its current binding assertion is also
the historical binding-schema import, not automatic evidence for the frozen Stage-3 v4 parent.

`[A]` Preserve that chain in the driver-neutral replacement selected in §5.3: complete fresh R/P/A v4 and
shared concrete table contracts -> rotate tables -> nested scope-command objects -> view/rotate guards ->
scope-recovery/composition -> remaining explicitly ordered cross-guards. Preserve the local PSE/proof
installation-only assertion phases. No early PSE or owner DML is permitted before all dependencies exist.
The annex must replace the historical binding assertion/import with the exact frozen A-local v4 contract,
not weaken it or add a v3 fallback. A topological table list cannot remove the valid deferred cycles.
Only inline test-only adapters execute the combined Stage-4 diagnostic composition; no marker/publisher is
added, and no raw driver surface crosses into B1/B2/B3.

### 4.3 Dependencies that are not FKs

`[A]` The exact dependency ledger must also enumerate every trigger target, trigger-body SELECT/UPDATE/
INSERT/DELETE, view branch, and B1/B2/B3 fixed reader/writer table. Enumerate raw read columns, storage classes,
row cardinality, full stepping, snapshot provenance and owner sealing. Include singleton deployment/profile,
current C/product state, scope claim admission, source/target route and Workspace/proof comparisons, typed
purpose XOR, source event/assertion, both Action seals, and exact-complete/foreign-collision classification.
Do not let a callback-reported boolean or a passing `foreign_key_check` stand in for any of these.

`[A]` A lexical scan is a discovery aid only. SQLite-prepare every frozen fixed statement on both drivers,
including all branches and trigger/view expansion, then execute positive and intended-negative transactions.
An empty-table scan or preparation of just B1's NULL genesis statements is insufficient closure evidence.

### 4.4 Enumerated data-changing schema paths and the no-operation boundary

`[V]` The first five rows below are named retained trigger contracts; the sixth is the accepted candidate
allocation coupling. `[A]` The proposed annex must account for exactly these additional data-changing
paths, with the explicitly proposed split name for the candidate AFTER INSERT below. Additional DML in a
guard cannot be smuggled in as a harmless validation helper. Existing B1/B2/B3 and frozen R/P/A triggers keep
their own complete inventory; this table does not rename them or claim to enumerate their internal DML.

| Trigger | Subject -> DML target | Exact structural effect / why it is not an exposed workflow |
|---|---|---|
| `platform_session_lifecycle_reconciliation_enter_terminalize_admin` | AFTER INSERT reconciliation -> UPDATE `mutations` | The sealed exact entry-boundary aggregate alone terminalizes the displaced RUNNING lazy-recovery Admin by exact CAS; no free-standing finish API. Spec 1955–1957, 1970–1979. |
| `fleet_scope_claim_recovery_resume_cas` | AFTER INSERT claim recovery -> UPDATE `fleet_scope_command_claim` | The retained exact eligible recovery snapshot installs its declared successor owner; no controller/timer is created. Recovery source 202–239. |
| `fleet_scope_claim_recovery_release_cas` | AFTER INSERT claim recovery -> UPDATE `fleet_scope_command_claim` | Exact no-effect release requires scope snapshot, no lifecycle child and no claim-owned M; no expiry scheduler. Recovery source 240–291. |
| `fleet_rotate_recovery_dual_owner_cas` | AFTER INSERT rotate recovery -> UPDATE `fleet_rotate_operation` and `fleet_scope_command_claim` | Both successor owners change atomically under exact recovery authority; not an application takeover entry point. Rotate source 499–545. |
| `fleet_rotate_operation_terminal_release_claim` | AFTER UPDATE operation -> UPDATE `fleet_scope_command_claim` | Exact operation terminalization releases its own matching claim; there is no Stage-4 rotate executor. Rotate source 788–811. |
| `workspace_candidate_generation_advance` (proposed literal name) | AFTER INSERT `platform_workspace_manifest_candidates` -> UPDATE `platform_workspace_generation_allocators` | The successful guarded BUILDING birth consumes exactly the old counter and advances it once; no allocation/capture/PUT API is exposed. Spec 7070–7089; durable-store 186–193. |

`[A]` The paired `workspace_candidate_generation_birth` BEFORE INSERT guard and allocator monotonic guard
prove the exact current capture owner and consumed old value. The separate proposed
`workspace_candidate_current_proof_reverse_guard` is reject-only: BEFORE UPDATE of candidate state, reject
departure from READY while selected by the current Workspace proof. It performs **no detach, proof INSERT,
pointer UPDATE or publication**; spec 1467–1469 requires the already completed proof detach to precede it.

`[A]` Stage-4 production B1/B2/B3 exports cannot initiate these lifecycle/claim/rotate/candidate workflows.
No Stage-4 export may terminalize the displaced Admin directly; the only schema path is exact sealed
refs/aggregate insertion, exercised by private structural test transactions. The aggregate's exact-set and
publisher guards must reject incomplete/fabricated authority even from raw SQL tests. Later Stage-9 writers
and their trusted authorization are still required to make any such workflow operational. Structural
trigger tests have no lifecycle-product or external-effect completion credit.

## 5. Necessary bounded supersessions proposed, not silently selected

### 5.1 One scope authority, not a second lazy registry

`[V]` The confirmed original Stage-4 packet names `platform_session_lazy_scopes`. The uncredited candidate
declares only Session identity, `SESSION_LAZY`, `IDLE`, epoch 0 and creation time, and rejects every UPDATE
(`session-genesis-v12.ts` candidate lines 37–94). It lacks `scope_id`, current batch and the real scope
parent signatures. The accepted route graph uses one `route_scopes` branch (spec lines 1080–1102).

`[A]` Recommended explicit supersession: the final fresh table is `route_scopes`; B1 owns creation and
verification of its one same-Session `SESSION_LAZY / IDLE / epoch 0` row, while a dedicated physical schema
owner owns the complete table. No separate `platform_session_lazy_scopes`, alias, view, migration or dual
scope row survives. The B1 ten-node semantic graph and binding-last order remain ten nodes: L0 denotes the
real scope row, not an additional node. Exact scope-id encoding and frozen read projection belong in the
literal annex and may not be supplied by a caller. Current candidate/test/manifest references are replaced
only after annex whole-SHA authorization. No Stage-1–3 source is changed by this proposal.

`[A]` The complete scope must expose all three BINARY parent candidates: `(scope_id)`,
`(scope_id, scope_kind)` and `(scope_id, scope_kind, org_id, agent_id, session_id)`, plus the exact partial
Session-local uniqueness from spec 1090–1094. The explicitly accepted scope-id-only claim FK is valid;
"no short-key substitution" forbids replacing a required Session composite, not this separate interface.
The old B1 unconditional lazy-scope UPDATE prohibition does not transfer to the new table. The route schema
owner freezes immutable identity plus the full state/epoch/current-batch and counter guard matrix. The
no-effect recovery fixed read must see exact `scope_id`, `state`, `epoch`, `current_batch_id`
(scope-recovery source 270–275; spec 4565–4569), not a B1 epoch-zero proxy.

### 5.2 Allocator identity versus future allocation behavior

`[V]` Decision #59's confirmed correction packet §3.5, lines 180–182, keeps allocator birth at one and defers
its increment protocol. Full candidate semantics
in durable-store §4.2 and route §2.6 require BUILDING birth at the exact counter and the one increment to be
coupled; an unconstrained monotonic increment is not accepted.

`[A]` Recommended bounded clarification for the new material decision: Stage 4 freezes and tests the complete
**schema constraint** for that coupling, including any explicitly listed database-local CAS trigger, but
does not implement or expose candidate allocation/capture operations. Stage 9 still owns the transactional
operation API and external workflow. This changes #59's identity-only physical freeze; it cannot be inferred
from the permission to prepare this packet. If this distinction is not selected, the packet cannot claim a
complete final candidate schema merely by omitting its mandatory guards.

`[A]` There is also a distinct scope claim allocator: `route_scopes.next_command_claim_epoch` is positive
INTEGER NOT NULL (scope-command source 749–752; spec 5383–5384). B1 explicitly inserts literal `1`, with
no schema default, no caller override, and no `MAX()` recovery. Scope epoch is independently `0` at L0;
current batch is NULL. The schema owner freezes claim-counter monotonic/no-reuse and exact consumption
guards, but Stage-9 Fleet admission owns allocation/advance transactions. A Session-local scope cannot
admit a Fleet claim or advance this Fleet claim counter. The extra field belongs to the existing L0 node,
not a new B1 authority row.

### 5.3 Source owners and manifest accounting

`[A]` Proposed new schema-owner files under `skeleton/runtime/src/platform/`:

| Owner | Complete relations |
|---|---|
| `session-route-v12-schema.ts` | `route_scopes`, `route_batches`, `route_generations` |
| `session-lifecycle-v12-schema.ts` | lazy startup, lazy recovery, reconciliation, refs, FAILED-recovery operation (the five exact names in §3.1) |
| `session-startup-v12-schema.ts` | startup, restore-crash recovery, cleanup operation, cleanup routes, orphan recovery |
| `session-workspace-v12-schema.ts` | `platform_workspace_manifest_candidates`, `workspace_operations` |
| `session-retirement-v12-schema.ts` | `scope_drains`, `route_retirements` |
| `session-authority-v12-cross-guards.ts` | no tables; exact cross-owner guards not owned by imported local fragments |

`[A]` Select the reviewer-recommended driver-neutral replacement direction, at the four existing scope/rotate
source paths in the pin table. The three installer/assertion owners must freeze one minimal schema-install
read/write facade sufficient for their fixed installation/assertion sequence, with exact inline test-only
adapters over both drivers. The dependency-free composition module retains sole SQL-object ownership and
is included as a complete literal postimage; it does not acquire a driver or opener. No structural cast of
better-sqlite3 to `DatabaseSync`, duplicated SQL installer or generic handle passed to B roles is accepted.
The annex freezes complete signatures, methods and implementations, not an unbounded escape facade. It
must replace historical binding assertions with the exact v4 parents, preserve X/common-child contracts,
and rerun every retained scope-command/rotate/recovery and adjacent gate after changing these owners.
This choice changes no Stage-1–3 bytes and grants none of the current structural fragments completion credit.

`[A]` Replacement assertions must test the accepted final branch matrix, not retain an incompatible blanket
fixture shape. For example, the current scope-command parent assertion expects NOT NULL claim fields on
`route_batches` (source 756 onward), whereas the complete Session-local batch arms have no Fleet claim.
The replacement proves full non-null exact common-child linkage for FLEET and an exact absent Fleet arm
plus typed L owner for Session-local batches. It neither requires a fabricated claim nor weakens the FLEET
branch. Both branches need positive and negative structural controls.

`[A]` Existing reduced-parent suites (scope-command test lines 28–73; rotate test lines 286–292) remain
explicitly non-crediting historical/local controls unless their complete test postimages are rewritten to
use the final owners. Passing them is regression evidence only; a separate full-real-parent suite on both
drivers is mandatory and cannot be substituted by their test counts. No historical-control-plane wrapper,
fixture parent, runtime opener or provider is introduced.

`[A]` Keep Decision #59's sixteen manifest groups/order; extend `B0_SESSION_SOURCE_PARENTS` for the additional
physical owners and their direct inputs, and keep B1's operation/reader/allocator ownership explicit.
Every source, local/cross guard, view, fixed port and test-required export gets its exact appropriate position;
no magic group carries an opaque unenumerated bundle. Recompute the exact count after all literal exports
exist. Neither 71 nor the incomplete draft's 100 is a target. `source_closure` remains owner + direct
production inputs only; root fields remain empty until Stage 6. All changes remain whole-SHA gated.

### 5.4 Unique object ownership for shared tables and binding-last completeness

`[A]` The owner in the second column emits the full table exactly once, including its thirteen X columns,
exhaustive branch CHECK and direct deferred X FK. The rotate owner asserts that exact embedded fragment
and alone emits the two named X guards in the third column. Embedding a fragment in its caller-owned full
table is not two competing table owners. The six new schema files must not independently emit those guards.

| Shared concrete table | Full table owner | Rotate-owned guards (exact suffixes on table name) | Additional scope-command-owned guards |
|---|---|---|---|
| `scope_drains` | `session-retirement-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | `scope_drains_scope_claim_link_immutable`, `scope_drains_retained` |
| `route_retirements` | `session-retirement-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `workspace_operations` | `session-workspace-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `route_batches` | `session-route-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | `route_batches_scope_claim_link_immutable`, `route_batches_retained` |
| `prepared_route_startups` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `prepared_restore_crash_recoveries` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `prepared_route_startup_cleanup_operations` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `startup_orphan_recovery` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |

`[A]` Other local guards belong to the full table owner; genuinely cross-owner guards belong to
`session-authority-v12-cross-guards.ts` only when no retained fragment already owns them. Global inventory
rejects duplicate names/emission and missing guards. In particular the new route/retirement owners do not
re-emit `route_batches_retained` or `scope_drains_retained`. Conditional rotate-retention guards remain
separate named objects even where unconditional retention is also required; do not silently merge the
selected structural inventory.

`[V]` Frozen R object 089, `web_session_bindings_session_authority_complete`, presently proves the R-local
operation/assertion/audit/Session graph (`registry-admin-policy-v12-schema.ts:2539–2590`), not the full B1
ten-node graph. `[A]` Select a separately named additional BEFORE INSERT trigger,
`web_session_bindings_b1_genesis_authority_complete`, owned only by
`session-authority-v12-cross-guards.ts`. It independently proves both genesis proofs, exact PSE, one real
SESSION_LAZY scope at its explicit birth values, allocator-at-one and SESSION_CREATED audit. It depends on
no relative firing order with R object 089. Both must pass before the binding seals the graph. R object 089
is not edited, replaced, disabled or shadowed. Replacing it instead would change the frozen Stage-1 pin and
require explicit predecessor supersession plus Stage-1/2 reruns; that alternative is not selected here.

### 5.5 Content changes to already accepted Stage-4 relations

`[A]` This supplement is not merely additive table installation:

- B1 replaces the diagnostic lazy relation with the real scope node and its expanded raw projection; its
  allocator gains only the explicitly selected schema coupling in §4.4, not an exposed allocation API.
- The complete `mutations` postimage must include its four claim-link fields and FK to
  `fleet_scope_lifecycle_child_ref`, full ten-column Session/route/sandbox/deployment/C FK, previous-
  reconciliation FK, and BINARY `UNIQUE (org_id, agent_id, session_id, turn_id,
  expected_lifecycle_state, expected_row_version)`. Scope no-effect release reads its exact claim id/epoch.
- The six claim-link guards are `mutations_claim_owned_parent_running`,
  `mutations_scope_claim_parent_immutable`, `mutations_claim_owned_retained`,
  `mutations_claim_owned_status_terminal`, `mutations_authority_identity_immutable`, and
  `mutations_phase_exclusive_immutable`. Their exact cross-table reads and purpose XOR/reverse guards
  belong in the same complete mutation/cross-guard annex; the historical mutation-link owner is excluded.
- B2/B3 readers, test adapters, source/position manifests and cross-guards must use the complete new parent
  signatures without a short-key or count-only substitute. No new Action kind, navigation Result, dispatcher
  or effect-transition graph is selected; Decision #59's effect edges remain exact.

`[V]` These obligations follow the already accepted root semantics at spec 5889–5903, 6293–6294 and
6325–6335, but their full physical integration is still `[U]`. The new scope records the changed physical
content explicitly rather than claiming the abbreviated draft already fulfilled those interfaces.

## 6. Explicit exclusions and why they do not extend the closure today

`[A]` The inventory follows authority dependencies, not every later application that may touch these tables.
The following are excluded from the proposed Stage-4 physical cut unless an exact required FK/guard/port
demonstrates an edge; discovery of such an edge requires a revised packet before its gate, never an implicit
addition after confirmation:

| Excluded item | Disposition |
|---|---|
| Historical `workspace_session_state`, `workspace_manifest_candidates`, `workspace_publications` | PSE + immutable proof + allocator + final prefixed candidate are the selected authorities; no old selector or mirror is retained. |
| Historical `prepared_workspace_restores` | No new helper parent is selected; the full typed Workspace RESTORE operation/L edge supplies authority. No historical convenience relation is imported. |
| Historical `route_compute_failures`, `controller_crash_route_recoveries` | Not reached by the accepted nine-arm reconciliation or eleven-kind rotate graph. Later recovery behavior cannot gain credit from them; any new required retained authority is a separate explicit cut. |
| `workspace_maintenance_lease`, `workspace_backup_runs` | Backup/GC workflow state, not current B1/B2/B3 or listed schema-guard parents. Do not pull their operation implementations forward. Existing A-local restore record remains included. |
| `platform_tree_navigation_results` | Still Stage 8. Stage-4 source/attempt validation must not add a hidden Result dependency. |
| Historical mutation-link fragment, old binding v3, old Transcript/outbox | Replaced final owners only, no parallel install or alias. |
| Docker/Firecracker, object storage/CAS, broker, OIDC, Runtime dispatcher, external APIs | Not schema parents; no side effects, production wiring or completion claims. |

`[U]` Final literal closure is not yet verified: the spec deliberately leaves full DDL/codec/statement bytes
unfrozen. The 25-relation inventory closes the identified semantic families; only the exact full-source
dependency ledger plus dual-driver execution can prove there are no remaining physical dependencies. No
future newly discovered dependency may be hidden in an uncounted stub or asserted as already authorized.

## 7. Review, confirmation, implementation and exit sequence

`[A]` The required sequence is:

1. Complete this packet's adversarial self-audit; one independent read-only `claude-opus-5` scope review,
   ordinary documented repairs, exact review receipt and **status-only** live-plan updates. Do not spend the separate
   annex review on an incomplete scope. No Fable, alternate model or second pass on repaired bytes.
2. Boss confirms the repaired **scope packet whole SHA** and its explicit §5 supersessions. Only then record
   the next accepted material decision (not before) and update affected live spec/plan boundaries, including
   the Stage-8 parent-construction and Stage-9 candidate-schema clauses named in §2. No such boundary edit
   occurs at step 1.
3. Render a replacement **complete source-and-test literal annex** in isolation, preserving repository
   postimages. Include every owner, SQL object, codec, fixed port, source/edge ledger, test adapter and
   negative control. Finish all remaining B1/B2/B3 graph/replay/carrier repairs; dependency work does not
   erase those obligations. Review that annex exactly once with `claude-opus-5` and repair ordinary findings.
4. Stop for Boss's **separate annex whole SHA**. Scope confirmation does not authorize test/source writes.
5. Apply exact tests first; prove independent intended-reason RED families against preserved diagnostic
   sources/missing owners. Then the smallest exact fresh-only GREEN; no masked import failure, retroactive
   RED, or source-first implementation.
6. Close full schema/table/key/FK/trigger/view/port inventories; both drivers; positive/negative/fault and
   real-parent transactions; retained Stage-1–3/Stage-2 gates; adjacent/aggregate/typecheck/diff and the
   required single-model implementation review. Freeze exact receipt and next handoff before Stage 5.

`[A]` New closure-specific executable gates must cover:

- Complete unmodified frozen R/P/A/PSE/proof/ordinary inputs plus every selected new owner; reject an omitted
  parent, NOCASE/reordered/partial key, extra schema object, TEMP/attached shadow and wrong driver result.
- B1 real genesis with NULL selectors: prepare **and commit** positive; each missing-parent and missing-late-
  guard control must fail for its intended reason. Verify `foreign_keys=1`, `recursive_triggers=1`,
  `ignore_check_constraints=0`, `defer_foreign_keys=0`, `trusted_schema=0`, and the role's exact query-only
  state before every authority transaction. A sacrificial `defer_foreign_keys=1` control must demonstrate
  that nominally immediate edges would otherwise be deferred, not count as a passing supported driver mode.
- All nine reconciliation arms and eleven rotate kinds, wrong Session/route/C/profile/binding/claim/epoch,
  wrong NULL arm, every PK/UNIQUE/partial-UNIQUE replacement conflict and sealed-child omission/addition.
- Legal lazy and FAILED-recovery insertion orders versus M-first, missing final W, one-sided owner transfer,
  stale snapshot, post-birth attachment, wrong terminal state and both recovery-table omissions.
- Scope L0 substitution/duplicate/foreign Session; candidate/allocator skip/reuse/direct increment and
  malformed proof/base tuple; structural tests do not call Stage-9 product workflows or external services.
- Explicit negative reachability: Stage-4 production exports cannot open SQL connections, mint production
  ports, call later dispatch/allocation/recovery APIs, start timers, access object storage or run compute.
  Include the Admin-terminalizing path in §4.4: no direct terminalization or facade bypass outside the exact
  sealed reconciliation insert; no Stage-4 operational route exposes that insert workflow.

## 8. Adversarial preparation review and honest handoff

`[V]` The preparation audit identified five likely false-closure mechanisms and addressed them in this
proposal: stopping at the first three parents (§3); treating the reconciliation aggregate as a leaf (§4.1);
missing rotate-view/recovery-trigger dependencies (§3.3); duplicating the lazy scope or omitting allocator
coupling (§5); and importing historical helpers or claiming schema tests as product behavior (§§2,6,7).

`[U]` No new accepted decision, runtime edit, source/test postimage application, Stage-4 completion receipt,
Stage-5 handoff or external-review PASS is produced by this packet. The historical goal-block observation
is not evidence of current review activity.

`[V]` One read-only `claude-opus-5` scope review completed on pre-repair packet
`9cde0fe9d4e12783570d0b40cbbbdcc4b3151f68fbdc0c9108639c14e4f40d6a` (356 LF / 31,282 bytes), session
`3fe287c6-951e-40b4-83bc-7b79170af8d0`, result `a6a3e7fc-6623-4a44-a9b3-9859c5165215`, with
`P0:2 P1:5 P2:8 P3:4`. Its nineteen findings are dispositioned in
`docs/reviews/internal-alpha/stage-04-transitive-parent-scope-review-20260909.md`. The reviewer accepted
the 25/17/8 inventory and found no hidden Stage-8/9 operation; it required the disclosures/ownership and
gate repairs now present. The repaired packet was not re-reviewed; no second substantive review or Fable
review was requested. The receipt separately records CLI-reported auxiliary-model usage, rather than
claiming every internal CLI call used Opus. This is not a zero-finding PASS on repaired bytes.

`[U]` Preparation and the one scope review are complete. The next retained input is Boss's exact repaired
scope whole SHA selecting these proposals and authorizing the next accepted decision plus isolated complete
annex preparation/review. The later annex whole-SHA gate remains independent and still forbids application
of every test/source postimage. No fresh annex render occurs before the scope gate.
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-mutation-v12-schema.ts (complete)

Source SHA-256: 006c07f2ffa462c8a7d9e0b82e8b115b89afba4e7d870fe068cecb19db9ab299

~~~~text
/** Final-v12 unified Session mutation parent owned by corrected Stage 4. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionMutationSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: "mutations";
  readonly sql: string;
}

function object(
  type: SessionMutationSchemaObjectV12["type"],
  name: string,
  sql: string,
): SessionMutationSchemaObjectV12 {
  return Object.freeze({ type, name, table: "mutations" as const, sql });
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const UUID_V4 = `(length(CAST(turn_id AS BLOB)) = 36
    AND turn_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]')`;

const TABLE = object("table", "mutations", `CREATE TABLE mutations (
  mutation_storage_row_id INTEGER PRIMARY KEY CHECK (mutation_storage_row_id > 0),
  turn_id TEXT COLLATE BINARY NOT NULL UNIQUE CHECK (${UUID_V4}),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
  purpose TEXT COLLATE BINARY NOT NULL CHECK (purpose IN (
    'INTERACTION_TURN', 'CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION',
    'RESUME_EVENT', 'HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE',
    'SESSION_LAZY_RECOVERY', 'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP'
  )),
  lease_verifier BLOB NOT NULL CHECK (typeof(lease_verifier) = 'blob' AND length(lease_verifier) = 32),
  admission_deployment_epoch INTEGER NOT NULL CHECK (
    typeof(admission_deployment_epoch) = 'integer' AND admission_deployment_epoch > 0
  ),
  service_principal_id TEXT COLLATE BINARY,
  actor_assertion_id TEXT COLLATE BINARY,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(trace_id) = 'text' AND length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(trace_id, char(0)) = 0
  ),
  config_version INTEGER NOT NULL CHECK (typeof(config_version) = 'integer' AND config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(configuration_digest AS BLOB)) = 64
    AND configuration_digest NOT GLOB '*[^0-9a-f]*'
  ),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(resolved_bundle_digest AS BLOB)) = 64
    AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'
  ),
  model_profile_digest TEXT COLLATE BINARY,
  route_id TEXT COLLATE BINARY,
  generation INTEGER,
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER,
  expected_lifecycle_state TEXT COLLATE BINARY,
  expected_row_version INTEGER,
  expected_previous_reconciliation_id TEXT COLLATE BINARY,
  scope_claim_id TEXT COLLATE BINARY,
  scope_claim_epoch INTEGER,
  scope_claim_scope_id TEXT COLLATE BINARY,
  scope_claim_child_ordinal INTEGER,
  ingress_source_application_id TEXT COLLATE BINARY,
  ingress_source_installation_id TEXT COLLATE BINARY,
  ingress_source_conversation_id TEXT COLLATE BINARY,
  ingress_source_event_id TEXT COLLATE BINARY,
  ingress_digest BLOB,
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN (
    'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED',
    'ABORTED_CRASH', 'FAILED', 'ABORTED', 'EXPIRED'
  )),
  phase TEXT COLLATE BINARY,
  lease_deadline_at_ms INTEGER NOT NULL CHECK (
    typeof(lease_deadline_at_ms) = 'integer' AND lease_deadline_at_ms >= 0
  ),
  transcript_base_head TEXT COLLATE BINARY,
  transcript_base_version INTEGER NOT NULL CHECK (
    typeof(transcript_base_version) = 'integer' AND transcript_base_version >= 0
  ),
  workspace_base_manifest_id TEXT COLLATE BINARY,
  workspace_base_version INTEGER NOT NULL CHECK (
    typeof(workspace_base_version) = 'integer' AND workspace_base_version >= 0
  ),
  next_sequence INTEGER NOT NULL CHECK (typeof(next_sequence) = 'integer' AND next_sequence > 0),
  committed_context_digest TEXT COLLATE BINARY CHECK (
    committed_context_digest IS NULL OR (
      length(CAST(committed_context_digest AS BLOB)) = 64
      AND committed_context_digest NOT GLOB '*[^0-9a-f]*'
    )
  ),
  started_at_ms INTEGER NOT NULL CHECK (typeof(started_at_ms) = 'integer' AND started_at_ms >= 0),
  ended_at_ms INTEGER CHECK (ended_at_ms IS NULL OR (typeof(ended_at_ms) = 'integer' AND ended_at_ms >= 0)),
  UNIQUE (org_id, agent_id, session_id, turn_id),
  UNIQUE (
    org_id, agent_id, session_id, turn_id,
    expected_lifecycle_state, expected_row_version
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, child_ordinal),
  FOREIGN KEY (
    org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) REFERENCES route_generations(
    org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(
      org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
    ),
  FOREIGN KEY (model_profile_digest)
    REFERENCES platform_authority_state_model_profile(model_profile_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertion_consumptions(assertion_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (
    org_id, agent_id, session_id,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (route_id IS NULL AND generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL)
    OR (route_id IS NOT NULL AND generation IS NOT NULL AND generation > 0
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL
      AND route_deployment_epoch > 0)
  ),
  CHECK (
    (scope_claim_id IS NULL AND scope_claim_epoch IS NULL
      AND scope_claim_scope_id IS NULL AND scope_claim_child_ordinal IS NULL)
    OR (scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL AND scope_claim_epoch > 0
      AND scope_claim_scope_id IS NOT NULL AND scope_claim_child_ordinal IS NOT NULL
      AND scope_claim_child_ordinal > 0 AND kind = 'ADMIN' AND phase = 'EXCLUSIVE'
      AND route_id IS NOT NULL AND generation IS NOT NULL
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)
  ),
  CHECK (
    (kind = 'TURN'
      AND purpose = 'INTERACTION_TURN'
      AND service_principal_id IS NULL
      AND actor_assertion_id IS NOT NULL
      AND model_profile_digest IS NOT NULL
      AND length(CAST(model_profile_digest AS BLOB)) = 64
      AND model_profile_digest NOT GLOB '*[^0-9a-f]*'
      AND ingress_source_application_id IS NOT NULL
      AND ingress_source_installation_id IS NOT NULL
      AND ingress_source_conversation_id IS NOT NULL
      AND ingress_source_event_id IS NOT NULL
      AND typeof(ingress_digest) = 'blob' AND length(ingress_digest) = 32
      AND expected_lifecycle_state IS NULL AND expected_row_version IS NULL
      AND expected_previous_reconciliation_id IS NULL
      AND scope_claim_id IS NULL AND phase IS NULL
      AND status IN (
        'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE',
        'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'
      ))
    OR
    (kind = 'ADMIN'
      AND purpose <> 'INTERACTION_TURN'
      AND service_principal_id IS NOT NULL
      AND model_profile_digest IS NULL
      AND ingress_source_application_id IS NULL
      AND ingress_source_installation_id IS NULL
      AND ingress_source_conversation_id IS NULL
      AND ingress_source_event_id IS NULL AND ingress_digest IS NULL
      AND expected_lifecycle_state IS NOT NULL AND expected_lifecycle_state IN (
        'NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED'
      )
      AND typeof(expected_row_version) = 'integer' AND expected_row_version >= 0
      AND phase IS NOT NULL AND phase = 'EXCLUSIVE'
      AND status IN ('RUNNING', 'COMMITTED', 'ABORTED', 'EXPIRED')
      AND (
        (purpose IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NOT NULL)
        OR (purpose NOT IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NULL)
      ))
  ),
  CHECK (
    (status IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NULL)
    OR (status NOT IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NOT NULL)
  ),
  CHECK (
    ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE')
      AND status = 'COMMITTED' AND committed_context_digest IS NOT NULL)
    OR (NOT ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE') AND status = 'COMMITTED')
      AND committed_context_digest IS NULL)
  )
) STRICT`);

const ACTIVE_INDEX = object("index", "one_active_mutation_per_session", `CREATE UNIQUE INDEX one_active_mutation_per_session
ON mutations(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE status IN ('RUNNING', 'COMMITTING')`);

const GUARDS = Object.freeze([
  object("trigger", "mutations_session_birth_authority", `CREATE TRIGGER mutations_session_birth_authority
BEFORE INSERT ON mutations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN platform_sessions AS session ON session.org_id IS p.org_id AND session.agent_id IS p.agent_id AND session.session_id IS p.session_id
  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
  JOIN platform_authority_state AS authority ON authority.singleton = 1
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND session.status IS 'ACTIVE' AND agent.status IS 'ACTIVE'
    AND authority.deployment_epoch IS NEW.admission_deployment_epoch
    AND p.transcript_version IS NEW.transcript_base_version AND p.committed_transcript_head IS NEW.transcript_base_head
    AND p.workspace_version IS NEW.workspace_base_version AND p.workspace_manifest_id IS NEW.workspace_base_manifest_id
    AND ((NEW.kind IS 'TURN' AND p.current_turn_id IS NEW.turn_id AND p.current_admin_operation_id IS NULL
      AND p.admission_state IS 'OPEN' AND NEW.config_version IS agent.current_config_version
      AND NEW.model_profile_digest IS authority.model_profile_digest)
    OR (NEW.kind IS 'ADMIN' AND p.current_admin_operation_id IS NEW.turn_id AND p.current_turn_id IS NULL
      AND p.row_version IS NEW.expected_row_version AND p.lifecycle_state IS NEW.expected_lifecycle_state
      AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id
      AND ((NEW.purpose IN ('CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION', 'RESUME_EVENT') AND p.admission_state IS 'OPEN')
        OR (NEW.purpose IN ('HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE', 'SESSION_LAZY_RECOVERY',
          'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP') AND p.admission_state IS 'DRAINING'))))
)
BEGIN SELECT RAISE(ABORT, 'mutation birth requires its exact current Session authority'); END`),
  object("trigger", "mutations_claim_owned_parent_running", `CREATE TRIGGER mutations_claim_owned_parent_running
BEFORE INSERT ON mutations
WHEN NEW.scope_claim_id IS NOT NULL AND (
  NEW.kind COLLATE BINARY IS NOT 'ADMIN' OR NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE'
  OR NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NOT EXISTS (
    SELECT 1 FROM fleet_scope_lifecycle_child_ref AS child
    JOIN fleet_scope_command_claim AS claim
      ON claim.claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
      AND claim.claim_epoch IS child.scope_claim_epoch
      AND claim.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
      AND claim.kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
      AND claim.claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
    JOIN route_generations AS route
      ON route.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND route.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND route.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND route.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND route.generation IS NEW.generation
      AND route.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY
      AND route.deployment_epoch IS NEW.route_deployment_epoch
      AND route.config_version IS NEW.config_version
      AND route.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY
      AND route.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY
      AND route.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
      AND route.scope_kind COLLATE BINARY IS 'FLEET'
    JOIN platform_session_execution AS execution
      ON execution.org_id COLLATE BINARY IS route.org_id COLLATE BINARY
      AND execution.agent_id COLLATE BINARY IS route.agent_id COLLATE BINARY
      AND execution.session_id COLLATE BINARY IS route.session_id COLLATE BINARY
      AND execution.row_version IS NEW.expected_row_version
      AND execution.lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY
      AND execution.last_lifecycle_reconciliation_id COLLATE BINARY
        IS NEW.expected_previous_reconciliation_id COLLATE BINARY
    JOIN platform_sessions AS session
      ON session.org_id COLLATE BINARY IS route.org_id COLLATE BINARY
      AND session.agent_id COLLATE BINARY IS route.agent_id COLLATE BINARY
      AND session.session_id COLLATE BINARY IS route.session_id COLLATE BINARY
      AND session.status COLLATE BINARY IS 'ACTIVE'
    WHERE child.scope_claim_id COLLATE BINARY IS NEW.scope_claim_id COLLATE BINARY
      AND child.scope_claim_epoch IS NEW.scope_claim_epoch
      AND child.scope_id COLLATE BINARY IS NEW.scope_claim_scope_id COLLATE BINARY
      AND child.child_ordinal IS NEW.scope_claim_child_ordinal
      AND claim.state COLLATE BINARY IS 'RUNNING'
      AND claim.owner_deployment_epoch IS (
        SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1
      )
      AND claim.lease_deadline_at_ms > ${NOW}
      AND (
        (child.child_kind COLLATE BINARY IS 'DRAIN'
          AND NEW.purpose COLLATE BINARY IN ('SCOPE_DRAIN', 'ROUTE_RETIRE', 'WORKSPACE_CAPTURE')
          AND route.state COLLATE BINARY IS 'DRAINING'
          AND execution.prepared_route_id IS NULL
          AND execution.current_route_id COLLATE BINARY IS route.route_id COLLATE BINARY
          AND execution.current_generation IS route.generation
          AND EXISTS (
            SELECT 1 FROM scope_drains AS drain
            WHERE drain.drain_id COLLATE BINARY IS child.drain_id COLLATE BINARY
              AND drain.batch_id COLLATE BINARY IS route.batch_id COLLATE BINARY
              AND drain.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
              AND drain.scope_claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
              AND drain.scope_claim_epoch IS child.scope_claim_epoch
              AND drain.scope_claim_kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
              AND drain.scope_claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
              AND drain.scope_claim_child_ordinal IS child.child_ordinal
              AND drain.scope_claim_child_kind COLLATE BINARY IS child.child_kind COLLATE BINARY
              AND drain.state COLLATE BINARY IS 'DRAINING'
          ))
        OR (child.child_kind COLLATE BINARY IS 'STARTUP_BATCH'
          AND route.state COLLATE BINARY IS 'PREPARED'
          AND execution.prepared_route_id COLLATE BINARY IS route.route_id COLLATE BINARY
          AND execution.current_route_id IS NULL AND execution.current_generation IS NULL
          AND EXISTS (
            SELECT 1 FROM route_batches AS batch
            WHERE batch.batch_id COLLATE BINARY IS child.batch_id COLLATE BINARY
              AND batch.batch_id COLLATE BINARY IS route.batch_id COLLATE BINARY
              AND batch.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
              AND batch.scope_claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
              AND batch.scope_claim_epoch IS child.scope_claim_epoch
              AND batch.scope_claim_kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
              AND batch.scope_claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
              AND batch.scope_claim_child_ordinal IS child.child_ordinal
              AND batch.scope_claim_child_kind COLLATE BINARY IS child.child_kind COLLATE BINARY
              AND ((NEW.purpose COLLATE BINARY IN ('STARTUP', 'RESTORE') AND batch.state COLLATE BINARY IS 'PREPARED')
                OR (NEW.purpose COLLATE BINARY IS 'CLEANUP' AND batch.state COLLATE BINARY IS 'CLEANING'))
          ))
      )
  )
  OR EXISTS (
    SELECT 1 FROM mutations AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.status COLLATE BINARY IN ('RUNNING', 'COMMITTING')
  )
)
BEGIN SELECT RAISE(ABORT, 'claim-owned mutation is not executable'); END`),
  object("trigger", "mutations_scope_claim_parent_immutable", `CREATE TRIGGER mutations_scope_claim_parent_immutable
BEFORE UPDATE ON mutations
WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
BEGIN SELECT RAISE(ABORT, 'mutation scope claim parent is immutable'); END`),
  object("trigger", "mutations_claim_owned_retained", `CREATE TRIGGER mutations_claim_owned_retained
BEFORE DELETE ON mutations WHEN OLD.scope_claim_id IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'claim-owned mutation is retained'); END`),
  object("trigger", "mutations_claim_owned_status_terminal", `CREATE TRIGGER mutations_claim_owned_status_terminal
BEFORE UPDATE ON mutations
WHEN OLD.scope_claim_id IS NOT NULL AND OLD.status COLLATE BINARY IN ('COMMITTED', 'ABORTED', 'EXPIRED')
  AND NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
BEGIN SELECT RAISE(ABORT, 'claim-owned terminal mutation status is immutable'); END`),
  object("trigger", "mutations_phase_exclusive_immutable", `CREATE TRIGGER mutations_phase_exclusive_immutable
BEFORE UPDATE ON mutations
WHEN NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR (OLD.kind COLLATE BINARY IS 'ADMIN' AND NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE')
BEGIN SELECT RAISE(ABORT, 'mutation Admin phase must remain EXCLUSIVE'); END`),
  object("trigger", "mutations_birth_exact", `CREATE TRIGGER mutations_birth_exact
BEFORE INSERT ON mutations
WHEN NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NEW.next_sequence IS NOT 1
  OR NEW.started_at_ms IS NOT ${NOW}
  OR NEW.ended_at_ms IS NOT NULL
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000
BEGIN SELECT RAISE(ABORT, 'mutation birth is not exact'); END`),
  object("trigger", "mutations_tree_navigation_binding_exact", `CREATE TRIGGER mutations_tree_navigation_binding_exact
BEFORE INSERT ON mutations
WHEN (NEW.kind = 'ADMIN' AND NEW.purpose = 'TREE_NAVIGATION') IS NOT (
  EXISTS (
    SELECT 1 FROM platform_tree_navigation_attempt_bindings AS binding
    WHERE binding.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND binding.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND binding.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND binding.admin_mutation_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
      AND binding.actor_assertion_id COLLATE BINARY IS NEW.actor_assertion_id COLLATE BINARY
      AND binding.origin_trace_id COLLATE BINARY IS NEW.trace_id COLLATE BINARY
  )
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation mutation binding is not exact'); END`),
  object("trigger", "mutations_no_replace", `CREATE TRIGGER mutations_no_replace
BEFORE INSERT ON mutations
WHEN EXISTS (
  SELECT 1 FROM mutations AS existing
  WHERE existing.mutation_storage_row_id IS NEW.mutation_storage_row_id
     OR existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
     OR (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
       AND existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY)
     OR (NEW.status IN ('RUNNING', 'COMMITTING')
       AND existing.status IN ('RUNNING', 'COMMITTING')
       AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'mutation occupied identity cannot be replaced'); END`),
  object("trigger", "mutations_authority_identity_immutable", `CREATE TRIGGER mutations_authority_identity_immutable
BEFORE UPDATE ON mutations
WHEN NEW.mutation_storage_row_id IS NOT OLD.mutation_storage_row_id
  OR NEW.turn_id COLLATE BINARY IS NOT OLD.turn_id COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.kind COLLATE BINARY IS NOT OLD.kind COLLATE BINARY
  OR NEW.purpose COLLATE BINARY IS NOT OLD.purpose COLLATE BINARY
  OR NEW.lease_verifier IS NOT OLD.lease_verifier
  OR NEW.admission_deployment_epoch IS NOT OLD.admission_deployment_epoch
  OR NEW.service_principal_id COLLATE BINARY IS NOT OLD.service_principal_id COLLATE BINARY
  OR NEW.actor_assertion_id COLLATE BINARY IS NOT OLD.actor_assertion_id COLLATE BINARY
  OR NEW.trace_id COLLATE BINARY IS NOT OLD.trace_id COLLATE BINARY
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest COLLATE BINARY IS NOT OLD.configuration_digest COLLATE BINARY
  OR NEW.resolved_bundle_digest COLLATE BINARY IS NOT OLD.resolved_bundle_digest COLLATE BINARY
  OR NEW.model_profile_digest COLLATE BINARY IS NOT OLD.model_profile_digest COLLATE BINARY
  OR NOT (
    OLD.kind = 'TURN' AND OLD.status = 'RUNNING'
    AND OLD.route_id IS NULL AND OLD.generation IS NULL
    AND OLD.sandbox_instance_id IS NULL AND OLD.route_deployment_epoch IS NULL
    AND NEW.route_id IS NOT NULL AND NEW.generation > 0
    AND NEW.sandbox_instance_id IS NOT NULL AND NEW.route_deployment_epoch > 0
  ) AND (
    NEW.route_id COLLATE BINARY IS NOT OLD.route_id COLLATE BINARY
    OR NEW.generation IS NOT OLD.generation
    OR NEW.sandbox_instance_id COLLATE BINARY IS NOT OLD.sandbox_instance_id COLLATE BINARY
    OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  )
  OR NEW.expected_lifecycle_state COLLATE BINARY IS NOT OLD.expected_lifecycle_state COLLATE BINARY
  OR NEW.expected_row_version IS NOT OLD.expected_row_version
  OR NEW.expected_previous_reconciliation_id COLLATE BINARY IS NOT OLD.expected_previous_reconciliation_id COLLATE BINARY
  OR NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
  OR NEW.ingress_source_application_id COLLATE BINARY IS NOT OLD.ingress_source_application_id COLLATE BINARY
  OR NEW.ingress_source_installation_id COLLATE BINARY IS NOT OLD.ingress_source_installation_id COLLATE BINARY
  OR NEW.ingress_source_conversation_id COLLATE BINARY IS NOT OLD.ingress_source_conversation_id COLLATE BINARY
  OR NEW.ingress_source_event_id COLLATE BINARY IS NOT OLD.ingress_source_event_id COLLATE BINARY
  OR NEW.ingress_digest IS NOT OLD.ingress_digest
  OR NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR NEW.transcript_base_head COLLATE BINARY IS NOT OLD.transcript_base_head COLLATE BINARY
  OR NEW.transcript_base_version IS NOT OLD.transcript_base_version
  OR NEW.workspace_base_manifest_id COLLATE BINARY IS NOT OLD.workspace_base_manifest_id COLLATE BINARY
  OR NEW.workspace_base_version IS NOT OLD.workspace_base_version
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
BEGIN SELECT RAISE(ABORT, 'mutation authority identity changed'); END`),
  object("trigger", "mutations_status_monotonic", `CREATE TRIGGER mutations_status_monotonic
BEFORE UPDATE OF status ON mutations
WHEN NOT (
  (OLD.kind = 'TURN' AND (
    (OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTING', 'ABORTED_STALE', 'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'))
    OR (OLD.status = 'COMMITTING' AND NEW.status IN ('COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED'))
  ))
  OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTED', 'ABORTED', 'EXPIRED'))
)
BEGIN SELECT RAISE(ABORT, 'mutation status transition is not legal'); END`),
  object("trigger", "mutations_terminal_fields_immutable", `CREATE TRIGGER mutations_terminal_fields_immutable
BEFORE UPDATE ON mutations
WHEN (
    NEW.status COLLATE BINARY IS OLD.status COLLATE BINARY
    AND NEW.ended_at_ms IS NOT OLD.ended_at_ms
  ) OR (
    NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
    AND (
      (NEW.status IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT NULL)
      OR (NEW.status NOT IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT ${NOW})
      OR NEW.lease_deadline_at_ms IS NOT OLD.lease_deadline_at_ms
      OR NEW.next_sequence IS NOT OLD.next_sequence
    )
  )
BEGIN SELECT RAISE(ABORT, 'mutation terminal fields are not exact'); END`),
  object("trigger", "mutations_lease_deadline_monotonic", `CREATE TRIGGER mutations_lease_deadline_monotonic
BEFORE UPDATE OF lease_deadline_at_ms ON mutations
WHEN OLD.status IS NOT 'RUNNING' OR NEW.status IS NOT OLD.status
  OR NEW.lease_deadline_at_ms <= OLD.lease_deadline_at_ms
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000
BEGIN SELECT RAISE(ABORT, 'mutation lease renewal is not monotonic database time'); END`),
  object("trigger", "mutations_terminal_context_digest_transition", `CREATE TRIGGER mutations_terminal_context_digest_transition
BEFORE UPDATE OF committed_context_digest ON mutations
WHEN NOT (
  OLD.committed_context_digest IS NULL
  AND NEW.committed_context_digest IS NOT NULL
  AND NEW.status = 'COMMITTED'
  AND ((OLD.kind = 'TURN' AND OLD.status = 'COMMITTING')
    OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND OLD.purpose = 'WORKSPACE_CAPTURE'))
)
BEGIN SELECT RAISE(ABORT, 'mutation committed context digest transition is not exact'); END`),
  object("trigger", "mutations_next_sequence_exact", `CREATE TRIGGER mutations_next_sequence_exact
BEFORE UPDATE OF next_sequence ON mutations
WHEN NEW.next_sequence <= OLD.next_sequence
  OR NOT EXISTS (
    SELECT 1 FROM platform_transcript_action_attempts AS attempt
    WHERE attempt.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
      AND attempt.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
      AND attempt.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
      AND attempt.owner_mutation_id COLLATE BINARY IS OLD.turn_id COLLATE BINARY
      AND attempt.first_mutation_sequence IS OLD.next_sequence
      AND attempt.next_mutation_sequence IS NEW.next_sequence
  )
BEGIN SELECT RAISE(ABORT, 'mutation sequence advance lacks its exact attempt seal'); END`),
  object("trigger", "mutations_retained", `CREATE TRIGGER mutations_retained
BEFORE DELETE ON mutations
BEGIN SELECT RAISE(ABORT, 'mutation is retained'); END`),
]);

export const SESSION_MUTATION_V12_SCHEMA_OBJECTS: readonly SessionMutationSchemaObjectV12[] =
  Object.freeze([TABLE, ACTIVE_INDEX, ...GUARDS]);

export const SESSION_MUTATION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-mutation-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_MUTATION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-workspace-v12-schema.ts (complete)

Source SHA-256: 280545f5ceeee91886ddcdf127816f747e07b58b27ccd1cdc5de937c4c2e6d9a

~~~~text
/**
 * Isolated Stage-4 complete Workspace declarations and local reject-only guards.
 * Candidate birth and allocator advance are structurally coupled; full cross-owner closure remains annex work.
 * No allocation, PUT, restore, publication, expiry or GC workflow is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionWorkspaceSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionWorkspaceSchemaObjectV12["type"], name: string, table: string, sql: string): SessionWorkspaceSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_WORKSPACE_V12_SCHEMA_OBJECTS: readonly SessionWorkspaceSchemaObjectV12[] = Object.freeze([
  object("table", "workspace_operations", "workspace_operations", `CREATE TABLE workspace_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(operation_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')),
  candidate_generation INTEGER CHECK (candidate_generation IS NULL OR candidate_generation >= 1),
  expected_manifest_id TEXT COLLATE BINARY,
  expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
  principal_kind TEXT COLLATE BINARY NOT NULL CHECK (principal_kind IN ('ACTOR', 'SERVICE')),
  principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  target_route_id TEXT COLLATE BINARY,
  retirement_id TEXT COLLATE BINARY,
  restore_destination_root TEXT COLLATE BINARY CHECK (restore_destination_root IS NULL OR (length(CAST(restore_destination_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_destination_root, char(0)) = 0)),
  restore_staging_root TEXT COLLATE BINARY CHECK (restore_staging_root IS NULL OR (length(CAST(restore_staging_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_staging_root, char(0)) = 0)),
  scope_kind TEXT COLLATE BINARY CHECK (scope_kind IS NULL OR (scope_kind IN ('FLEET', 'SESSION_LAZY'))),
  batch_kind TEXT COLLATE BINARY CHECK (batch_kind IS NULL OR (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY'))),
  scope_id TEXT COLLATE BINARY,
  scope_epoch INTEGER CHECK (scope_epoch IS NULL OR scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY,
  batch_member_ordinal INTEGER CHECK (batch_member_ordinal IS NULL OR batch_member_ordinal >= 0),
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version >= 1),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  startup_deployment_epoch INTEGER CHECK (startup_deployment_epoch IS NULL OR startup_deployment_epoch >= 1),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND instr(immutable_input_digest, char(0)) = 0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),
  error_code TEXT COLLATE BINARY CHECK (error_code IS NULL OR (length(CAST(error_code AS BLOB)) BETWEEN 1 AND 1024 AND instr(error_code, char(0)) = 0)),
  error_detail TEXT COLLATE BINARY CHECK (error_detail IS NULL OR (length(CAST(error_detail AS BLOB)) BETWEEN 1 AND 65536 AND instr(error_detail, char(0)) = 0)),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (operation_id),
  UNIQUE (mutation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, candidate_generation)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id, route_generation, sandbox_instance_id, startup_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)
    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND CAST(rotate_child_authority_id AS BLOB) = CAST(operation_id AS BLOB)
      AND (
        (kind COLLATE BINARY = 'CAPTURE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_CAPTURE')
        OR (kind COLLATE BINARY = 'RESTORE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_RESTORE')
      ))
    ),
  CHECK ((kind = 'CAPTURE' AND candidate_generation IS NOT NULL AND scope_kind IS NULL AND scope_id IS NULL AND scope_epoch IS NULL AND batch_kind IS NULL AND batch_id IS NULL AND batch_member_ordinal IS NULL AND target_route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND startup_deployment_epoch IS NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND restore_destination_root IS NULL AND restore_staging_root IS NULL)
    OR (kind = 'RESTORE' AND scope_kind IS NOT NULL AND scope_id IS NOT NULL AND scope_epoch IS NOT NULL AND batch_kind IS NOT NULL AND batch_id IS NOT NULL AND batch_member_ordinal IS NOT NULL AND target_route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND startup_deployment_epoch IS NOT NULL
      AND candidate_generation IS NULL AND retirement_id IS NULL AND restore_destination_root IS NOT NULL AND restore_staging_root IS NOT NULL AND restore_destination_root <> restore_staging_root
      AND ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND rotate_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND rotate_operation_id IS NULL)))),
  CHECK ((state = 'RUNNING' AND finished_at_ms IS NULL AND error_code IS NULL AND error_detail IS NULL) OR (state = 'SUCCEEDED' AND finished_at_ms IS NOT NULL AND error_code IS NULL AND error_detail IS NULL) OR (state IN ('FAILED', 'EXPIRED', 'ABORTED') AND finished_at_ms IS NOT NULL)),
  CHECK (finished_at_ms IS NULL OR finished_at_ms >= started_at_ms)
) STRICT`),
  object("trigger", "workspace_operation_no_replace", "workspace_operations", `CREATE TRIGGER workspace_operation_no_replace
BEFORE INSERT ON workspace_operations
WHEN EXISTS (SELECT 1 FROM workspace_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id AND NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_operation_identity_immutable", "workspace_operations", `CREATE TRIGGER workspace_operation_identity_immutable
BEFORE UPDATE ON workspace_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.operation_id IS NOT OLD.operation_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.kind IS NOT OLD.kind
  OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
  OR NEW.expected_workspace_revision IS NOT OLD.expected_workspace_revision
  OR NEW.principal_kind IS NOT OLD.principal_kind
  OR NEW.principal_id IS NOT OLD.principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.target_route_id IS NOT OLD.target_route_id
  OR NEW.retirement_id IS NOT OLD.retirement_id
  OR NEW.restore_destination_root IS NOT OLD.restore_destination_root
  OR NEW.restore_staging_root IS NOT OLD.restore_staging_root
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.startup_deployment_epoch IS NOT OLD.startup_deployment_epoch
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR NEW.candidate_generation IS NOT OLD.candidate_generation
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_operation_retained", "workspace_operations", `CREATE TRIGGER workspace_operation_retained
BEFORE DELETE ON workspace_operations
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_operation_storage_positive", "workspace_operations", `CREATE TRIGGER workspace_operation_storage_positive
AFTER INSERT ON workspace_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'Workspace private rowid must be positive'); END`),
  object("trigger", "workspace_operation_birth_shape", "workspace_operations", `CREATE TRIGGER workspace_operation_birth_shape
BEFORE INSERT ON workspace_operations
WHEN NEW.state <> 'RUNNING'
BEGIN SELECT RAISE(ABORT, 'Workspace operation must begin RUNNING'); END`),
  object("trigger", "workspace_operation_state_monotonic", "workspace_operations", `CREATE TRIGGER workspace_operation_state_monotonic
BEFORE UPDATE ON workspace_operations
WHEN NOT (OLD.state = 'RUNNING' AND (NEW.state = 'RUNNING' OR NEW.state IN ('SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')))
BEGIN SELECT RAISE(ABORT, 'Workspace operation cannot reopen a terminal result'); END`),
  object("table", "platform_workspace_manifest_candidates", "platform_workspace_manifest_candidates", `CREATE TABLE platform_workspace_manifest_candidates (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  manifest_generation INTEGER NOT NULL CHECK (manifest_generation >= 1),
  manifest_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(manifest_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(manifest_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  capture_operation_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY,
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER CHECK (route_deployment_epoch IS NULL OR route_deployment_epoch >= 1),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  base_manifest_id TEXT COLLATE BINARY,
  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version >= 0),
  object_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(object_key AS BLOB)) BETWEEN 1 AND 16384 AND instr(object_key, char(0)) = 0),
  bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bundle_digest AS BLOB)) = 64 AND instr(bundle_digest, char(0)) = 0 AND bundle_digest NOT GLOB '*[^0-9a-f]*'),
  bundle_byte_size INTEGER NOT NULL CHECK (bundle_byte_size BETWEEN 0 AND 1073741824),
  file_count INTEGER NOT NULL CHECK (file_count BETWEEN 0 AND 1000000),
  directory_count INTEGER NOT NULL CHECK (directory_count BETWEEN 0 AND 1000000),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BUILDING', 'READY', 'ORPHANED', 'DELETING', 'DELETED')),
  claim_secret_hash BLOB CHECK (claim_secret_hash IS NULL OR length(claim_secret_hash) = 32),
  claim_expires_at_ms INTEGER CHECK (claim_expires_at_ms IS NULL OR claim_expires_at_ms >= 0),
  deletion_secret_hash BLOB CHECK (deletion_secret_hash IS NULL OR length(deletion_secret_hash) = 32),
  deletion_claim_expires_at_ms INTEGER CHECK (deletion_claim_expires_at_ms IS NULL OR deletion_claim_expires_at_ms >= 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  ready_at_ms INTEGER CHECK (ready_at_ms IS NULL OR ready_at_ms >= 0),
  orphaned_at_ms INTEGER CHECK (orphaned_at_ms IS NULL OR orphaned_at_ms >= 0),
  deleting_at_ms INTEGER CHECK (deleting_at_ms IS NULL OR deleting_at_ms >= 0),
  deleted_at_ms INTEGER CHECK (deleted_at_ms IS NULL OR deleted_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, manifest_generation),
  UNIQUE (org_id, agent_id, session_id, manifest_id),
  UNIQUE (manifest_id),
  UNIQUE (object_key),
  UNIQUE (mutation_id),
  UNIQUE (capture_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_workspace_generation_allocators(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id, mutation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, route_generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  CHECK (file_count + directory_count <= 1000000),
  CHECK ((route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL) OR (route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)),
  CHECK (object_key = 'org/' || lower(hex(CAST(org_id AS BLOB))) || '/agent/' || lower(hex(CAST(agent_id AS BLOB))) || '/session/' || lower(hex(CAST(session_id AS BLOB))) || '/manifest-generation/' || CAST(manifest_generation AS TEXT) || '/' || bundle_digest),
  CHECK ((state = 'BUILDING' AND claim_secret_hash IS NOT NULL AND claim_expires_at_ms IS NOT NULL AND claim_expires_at_ms > created_at_ms AND ready_at_ms IS NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'READY' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND ready_at_ms IS NOT NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'ORPHANED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETING' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NOT NULL)),
  CHECK ((state = 'DELETING' AND deletion_secret_hash IS NOT NULL AND deletion_claim_expires_at_ms IS NOT NULL AND deletion_claim_expires_at_ms > deleting_at_ms) OR (state <> 'DELETING' AND deletion_secret_hash IS NULL AND deletion_claim_expires_at_ms IS NULL)),
  CHECK ((ready_at_ms IS NULL OR ready_at_ms >= created_at_ms) AND (orphaned_at_ms IS NULL OR orphaned_at_ms >= created_at_ms) AND (deleting_at_ms IS NULL OR deleting_at_ms >= orphaned_at_ms) AND (deleted_at_ms IS NULL OR deleted_at_ms >= deleting_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "workspace_candidate_no_replace", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_no_replace
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN EXISTS (SELECT 1 FROM platform_workspace_manifest_candidates AS occupied WHERE (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_generation IS NOT NULL AND occupied.manifest_generation IS NEW.manifest_generation)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.object_key IS NOT NULL AND occupied.object_key IS NEW.object_key)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_candidate_identity_immutable", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_identity_immutable
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.manifest_generation IS NOT OLD.manifest_generation
  OR NEW.manifest_id IS NOT OLD.manifest_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.capture_operation_id IS NOT OLD.capture_operation_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.base_manifest_id IS NOT OLD.base_manifest_id
  OR NEW.base_workspace_version IS NOT OLD.base_workspace_version
  OR NEW.object_key IS NOT OLD.object_key
  OR NEW.bundle_digest IS NOT OLD.bundle_digest
  OR NEW.bundle_byte_size IS NOT OLD.bundle_byte_size
  OR NEW.file_count IS NOT OLD.file_count
  OR NEW.directory_count IS NOT OLD.directory_count
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.ready_at_ms IS NOT NULL AND NEW.ready_at_ms IS NOT OLD.ready_at_ms)
  OR (OLD.orphaned_at_ms IS NOT NULL AND NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms)
  OR (OLD.deleting_at_ms IS NOT NULL AND NEW.deleting_at_ms IS NOT OLD.deleting_at_ms)
  OR (OLD.deleted_at_ms IS NOT NULL AND NEW.deleted_at_ms IS NOT OLD.deleted_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_candidate_retained", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_retained
BEFORE DELETE ON platform_workspace_manifest_candidates
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_candidate_state_monotonic", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_state_monotonic
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NOT ((OLD.state = 'BUILDING' AND NEW.state IN ('READY', 'ORPHANED')) OR (OLD.state = 'READY' AND NEW.state = 'ORPHANED') OR (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING') OR (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace candidate state cannot reopen or renew ownership'); END`),
  object("trigger", "workspace_candidate_birth_shape", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_birth_shape
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state <> 'BUILDING'
BEGIN SELECT RAISE(ABORT, 'Workspace candidate must begin BUILDING'); END`),
  object("trigger", "workspace_candidate_generation_birth", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_generation_birth
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state COLLATE BINARY IS NOT 'BUILDING'
  OR typeof(NEW.manifest_generation) <> 'integer'
  OR NEW.manifest_generation >= 9223372036854775807
  OR NEW.claim_expires_at_ms IS NULL
  OR NEW.claim_expires_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NOT EXISTS (
    SELECT 1 FROM platform_workspace_generation_allocators AS allocator
    JOIN platform_session_execution AS execution
      ON execution.org_id = allocator.org_id AND execution.agent_id = allocator.agent_id
        AND execution.session_id = allocator.session_id
    JOIN mutations AS mutation
      ON mutation.org_id = allocator.org_id AND mutation.agent_id = allocator.agent_id
        AND mutation.session_id = allocator.session_id
    JOIN workspace_operations AS capture
      ON capture.org_id = mutation.org_id AND capture.agent_id = mutation.agent_id
        AND capture.session_id = mutation.session_id AND capture.mutation_id = mutation.turn_id
    JOIN platform_authority_state AS authority ON authority.singleton = 1
    WHERE allocator.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND allocator.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND allocator.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND allocator.next_manifest_generation IS NEW.manifest_generation
      AND mutation.turn_id COLLATE BINARY IS NEW.mutation_id COLLATE BINARY
      AND mutation.status COLLATE BINARY IS 'RUNNING'
      AND mutation.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND mutation.admission_deployment_epoch IS authority.deployment_epoch
      AND NEW.deployment_epoch IS authority.deployment_epoch
      AND mutation.config_version IS NEW.config_version
      AND mutation.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY
      AND mutation.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY
      AND mutation.workspace_base_version IS NEW.base_workspace_version
      AND mutation.workspace_base_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND execution.workspace_version IS NEW.base_workspace_version
      AND execution.workspace_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND mutation.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND mutation.generation IS NEW.route_generation
      AND mutation.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY
      AND mutation.route_deployment_epoch IS NEW.route_deployment_epoch
      AND execution.current_route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND execution.current_generation IS NEW.route_generation
      AND capture.operation_id COLLATE BINARY IS NEW.capture_operation_id COLLATE BINARY
      AND capture.kind COLLATE BINARY IS 'CAPTURE' AND capture.state COLLATE BINARY IS 'RUNNING'
      AND capture.candidate_generation IS NEW.manifest_generation
      AND capture.expected_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND capture.expected_workspace_revision IS NEW.base_workspace_version
      AND capture.trace_id COLLATE BINARY IS mutation.trace_id COLLATE BINARY
      AND (
        (mutation.kind = 'TURN' AND mutation.purpose = 'INTERACTION_TURN' AND mutation.phase IS NULL
          AND execution.current_turn_id COLLATE BINARY IS mutation.turn_id COLLATE BINARY
          AND execution.current_admin_operation_id IS NULL
          AND capture.principal_kind = 'ACTOR' AND EXISTS (
            SELECT 1 FROM platform_actor_assertions AS assertion
            WHERE assertion.assertion_id COLLATE BINARY IS mutation.actor_assertion_id COLLATE BINARY
              AND assertion.org_id = mutation.org_id AND assertion.agent_id = mutation.agent_id
              AND assertion.session_id = mutation.session_id
              AND assertion.actor_id COLLATE BINARY IS capture.principal_id COLLATE BINARY
          ))
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'WORKSPACE_CAPTURE' AND mutation.phase = 'EXCLUSIVE'
          AND execution.current_admin_operation_id COLLATE BINARY IS mutation.turn_id COLLATE BINARY
          AND execution.current_turn_id IS NULL
          AND capture.principal_kind = 'SERVICE'
          AND capture.principal_id COLLATE BINARY IS mutation.service_principal_id COLLATE BINARY)
      )
  )
BEGIN SELECT RAISE(ABORT, 'Workspace candidate lacks its exact current allocation owner'); END`),
  object("trigger", "workspace_candidate_generation_advance", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_generation_advance
AFTER INSERT ON platform_workspace_manifest_candidates
BEGIN
  UPDATE platform_workspace_generation_allocators
  SET next_manifest_generation = next_manifest_generation + 1
  WHERE org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND next_manifest_generation IS NEW.manifest_generation;
  SELECT CASE WHEN changes() <> 1 THEN RAISE(ABORT, 'Workspace candidate allocation CAS lost') END;
END`),
  object("trigger", "workspace_candidate_current_proof_reverse_guard", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_current_proof_reverse_guard
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN OLD.state = 'READY' AND NEW.state <> 'READY' AND EXISTS (
  SELECT 1 FROM platform_session_execution AS execution
  JOIN platform_session_workspace_versions AS proof
    ON proof.org_id = execution.org_id AND proof.agent_id = execution.agent_id AND proof.session_id = execution.session_id
    AND proof.workspace_version = execution.workspace_version
  WHERE execution.org_id = OLD.org_id AND execution.agent_id = OLD.agent_id AND execution.session_id = OLD.session_id
    AND proof.workspace_manifest_id IS OLD.manifest_id
)
BEGIN SELECT RAISE(ABORT, 'current Workspace candidate must be detached through a newer proof first'); END`),
  object("index", "workspace_candidates_by_state", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_state ON platform_workspace_manifest_candidates(state, orphaned_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_mutation", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_mutation ON platform_workspace_manifest_candidates(mutation_id, state)`),
  object("index", "workspace_candidates_by_build_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_build_expiry ON platform_workspace_manifest_candidates(state, claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_delete_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_delete_expiry ON platform_workspace_manifest_candidates(state, deletion_claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_operations_by_state", "workspace_operations", `CREATE INDEX workspace_operations_by_state ON workspace_operations(state, started_at_ms, operation_id)`),
  object("trigger", "workspace_candidate_audit_phase", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_audit_phase
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN (NEW.ready_at_ms IS NOT OLD.ready_at_ms AND NOT (OLD.state = 'BUILDING' AND NEW.state = 'READY'))
  OR (NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms AND NOT (OLD.state IN ('BUILDING', 'READY') AND NEW.state = 'ORPHANED'))
  OR (NEW.deleting_at_ms IS NOT OLD.deleting_at_ms AND NOT (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING'))
  OR (NEW.deleted_at_ms IS NOT OLD.deleted_at_ms AND NOT (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace audit times belong to their exact state transition'); END`),
]);
export const SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-workspace-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_WORKSPACE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-retirement-v12-schema.ts (complete)

Source SHA-256: 95c54316ff6fda6f19dac989e431653d86bce32416c62ddba4b7bc867258d60f

~~~~text
/**
 * Isolated Stage-4 retirement/drain full declaration draft.
 * Claim/rotate guards retain their original sole owners. Full current-owner, exact-set and reverse
 * closure remain coupled-annex work. No capture, freeze, remove or compute-loss operation is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionRetirementSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionRetirementSchemaObjectV12["type"], name: string, table: string, sql: string): SessionRetirementSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_RETIREMENT_V12_SCHEMA_OBJECTS: readonly SessionRetirementSchemaObjectV12[] = Object.freeze([
  object("table", "scope_drains", "scope_drains", `CREATE TABLE scope_drains (
  drain_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(drain_id AS BLOB)) = 36 AND instr(drain_id, char(0)) = 0 AND drain_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET')),
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('DRAINING', 'RETIRED')),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  scope_claim_id TEXT COLLATE BINARY NOT NULL,
  scope_claim_epoch INTEGER NOT NULL CHECK (scope_claim_epoch >= 1),
  scope_claim_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_claim_kind IN ('DOWN', 'ROTATE')),
  scope_claim_shape TEXT COLLATE BINARY NOT NULL CHECK (scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE')),
  scope_claim_child_ordinal INTEGER NOT NULL CHECK (scope_claim_child_ordinal >= 1),
  scope_claim_child_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_claim_child_kind IN ('DRAIN')),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (drain_id),
  UNIQUE (scope_id, scope_epoch),
  UNIQUE (drain_id, scope_id, scope_epoch, batch_id, deployment_epoch),
  UNIQUE (drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind),
  FOREIGN KEY (scope_id, scope_kind)
    REFERENCES route_scopes(scope_id, scope_kind),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, drain_id)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, child_authority_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'DRAIN'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(drain_id AS BLOB))
    ),
  CHECK ((state = 'DRAINING' AND finished_at_ms IS NULL) OR (state = 'RETIRED' AND finished_at_ms IS NOT NULL AND finished_at_ms >= started_at_ms)),
  CHECK (lease_deadline_at_ms > started_at_ms),
  CHECK ((scope_claim_kind = 'DOWN' AND scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT') AND rotate_operation_id IS NULL) OR (scope_claim_kind = 'ROTATE' AND scope_claim_shape = 'ROTATE_ACTIVE' AND rotate_operation_id IS NOT NULL AND rotate_scope_claim_id IS scope_claim_id AND rotate_scope_claim_epoch IS scope_claim_epoch AND rotate_scope_id IS scope_id AND rotate_step_ordinal IS scope_claim_child_ordinal))
) STRICT`),
  object("trigger", "scope_drains_no_replace", "scope_drains", `CREATE TRIGGER scope_drains_no_replace
BEFORE INSERT ON scope_drains
WHEN EXISTS (SELECT 1 FROM scope_drains AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.drain_id IS NOT NULL AND occupied.drain_id IS NEW.drain_id)
  OR (NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch)
  OR (NEW.drain_id IS NOT NULL AND occupied.drain_id IS NEW.drain_id AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch)
  OR (NEW.drain_id IS NOT NULL AND occupied.drain_id IS NEW.drain_id AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_claim_id IS NOT NULL AND occupied.scope_claim_id IS NEW.scope_claim_id AND NEW.scope_claim_epoch IS NOT NULL AND occupied.scope_claim_epoch IS NEW.scope_claim_epoch AND NEW.scope_claim_kind IS NOT NULL AND occupied.scope_claim_kind IS NEW.scope_claim_kind AND NEW.scope_claim_shape IS NOT NULL AND occupied.scope_claim_shape IS NEW.scope_claim_shape AND NEW.scope_claim_child_ordinal IS NOT NULL AND occupied.scope_claim_child_ordinal IS NEW.scope_claim_child_ordinal AND NEW.scope_claim_child_kind IS NOT NULL AND occupied.scope_claim_child_kind IS NEW.scope_claim_child_kind))
BEGIN SELECT RAISE(ABORT, 'retirement occupied identity cannot be replaced'); END`),
  object("trigger", "scope_drains_storage_positive", "scope_drains", `CREATE TRIGGER scope_drains_storage_positive
AFTER INSERT ON scope_drains
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'retirement private rowid must be positive'); END`),
  object("trigger", "scope_drains_identity_immutable", "scope_drains", `CREATE TRIGGER scope_drains_identity_immutable
BEFORE UPDATE ON scope_drains
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.drain_id IS NOT OLD.drain_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'retirement source identity is immutable'); END`),
  object("trigger", "scope_drains_birth_shape", "scope_drains", `CREATE TRIGGER scope_drains_birth_shape
BEFORE INSERT ON scope_drains
WHEN NEW.state <> 'DRAINING'
BEGIN SELECT RAISE(ABORT, 'scope drain must begin DRAINING'); END`),
  object("trigger", "scope_drains_state_monotonic", "scope_drains", `CREATE TRIGGER scope_drains_state_monotonic
BEFORE UPDATE ON scope_drains
WHEN NOT (OLD.state = 'DRAINING' AND NEW.state IN ('DRAINING', 'RETIRED'))
BEGIN SELECT RAISE(ABORT, 'scope drain cannot change after terminal state'); END`),
  object("trigger", "scope_drains_lease_monotonic", "scope_drains", `CREATE TRIGGER scope_drains_lease_monotonic
BEFORE UPDATE ON scope_drains
WHEN NEW.lease_deadline_at_ms < OLD.lease_deadline_at_ms
BEGIN SELECT RAISE(ABORT, 'scope drain lease deadline cannot decrease'); END`),
  object("table", "route_retirements", "route_retirements", `CREATE TABLE route_retirements (
  retirement_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(retirement_id AS BLOB)) = 36 AND instr(retirement_id, char(0)) = 0 AND retirement_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  drain_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch >= 1),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('DRAINING', 'BOUND', 'FROZEN', 'CAPTURED', 'COMPUTE_LOST', 'REMOVED', 'CLEANED')),
  expected_manifest_id TEXT COLLATE BINARY,
  expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  container_id TEXT COLLATE BINARY CHECK (container_id IS NULL OR (length(CAST(container_id AS BLOB)) = 64 AND instr(container_id, char(0)) = 0 AND container_id NOT GLOB '*[^0-9a-f]*')),
  workspace_root TEXT COLLATE BINARY CHECK (workspace_root IS NULL OR (length(CAST(workspace_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_root, char(0)) = 0)),
  base_image_digest TEXT COLLATE BINARY CHECK (base_image_digest IS NULL OR (length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*')),
  captured_manifest_id TEXT COLLATE BINARY,
  captured_workspace_revision INTEGER CHECK (captured_workspace_revision IS NULL OR captured_workspace_revision >= 1),
  capture_operation_id TEXT COLLATE BINARY,
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR (outcome IN ('CAPTURED', 'COMPUTE_LOST'))),
  compute_lost_operation_id TEXT COLLATE BINARY CHECK (compute_lost_operation_id IS NULL OR (length(CAST(compute_lost_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(compute_lost_operation_id, char(0)) = 0)),
  compute_lost_service_principal_id TEXT COLLATE BINARY,
  compute_lost_trace_id TEXT COLLATE BINARY CHECK (compute_lost_trace_id IS NULL OR (length(CAST(compute_lost_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(compute_lost_trace_id, char(0)) = 0)),
  compute_lost_reason TEXT COLLATE BINARY CHECK (compute_lost_reason IS NULL OR (length(CAST(compute_lost_reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(compute_lost_reason, char(0)) = 0)),
  compute_lost_input_digest TEXT COLLATE BINARY CHECK (compute_lost_input_digest IS NULL OR (length(CAST(compute_lost_input_digest AS BLOB)) = 64 AND instr(compute_lost_input_digest, char(0)) = 0 AND compute_lost_input_digest NOT GLOB '*[^0-9a-f]*')),
  compute_lost_at_ms INTEGER CHECK (compute_lost_at_ms IS NULL OR compute_lost_at_ms >= 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (retirement_id),
  UNIQUE (org_id, agent_id, session_id, retirement_id),
  UNIQUE (route_id),
  UNIQUE (compute_lost_operation_id),
  UNIQUE (capture_operation_id),
  FOREIGN KEY (drain_id, scope_id, scope_epoch, batch_id, deployment_epoch)
    REFERENCES scope_drains(drain_id, scope_id, scope_epoch, batch_id, deployment_epoch),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, captured_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, captured_manifest_id)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_id),
  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (compute_lost_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'RETIREMENT'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(retirement_id AS BLOB))
    ),
  CHECK ((container_id IS NULL AND workspace_root IS NULL AND base_image_digest IS NULL) OR (container_id IS NOT NULL AND workspace_root IS NOT NULL AND base_image_digest IS NOT NULL)),
  CHECK ((state = 'DRAINING' AND container_id IS NULL) OR (state <> 'DRAINING' AND container_id IS NOT NULL)),
  CHECK ((state IN ('DRAINING', 'BOUND', 'FROZEN') AND captured_manifest_id IS NULL AND captured_workspace_revision IS NULL AND capture_operation_id IS NULL AND outcome IS NULL AND compute_lost_operation_id IS NULL AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL AND compute_lost_at_ms IS NULL)
    OR (state = 'CAPTURED' AND captured_manifest_id IS NOT NULL AND captured_workspace_revision IS NOT NULL AND capture_operation_id IS NOT NULL AND outcome IS NOT NULL AND outcome = 'CAPTURED' AND compute_lost_operation_id IS NULL AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL AND compute_lost_at_ms IS NULL)
    OR (state = 'COMPUTE_LOST' AND captured_manifest_id IS NULL AND captured_workspace_revision IS NULL AND capture_operation_id IS NULL AND outcome IS NOT NULL AND outcome = 'COMPUTE_LOST' AND compute_lost_operation_id IS NOT NULL AND compute_lost_service_principal_id IS NOT NULL AND compute_lost_trace_id IS NOT NULL AND compute_lost_reason IS NOT NULL AND compute_lost_input_digest IS NOT NULL AND compute_lost_at_ms IS NOT NULL)
    OR (state IN ('REMOVED', 'CLEANED') AND ((captured_manifest_id IS NOT NULL AND captured_workspace_revision IS NOT NULL AND capture_operation_id IS NOT NULL AND outcome IS NOT NULL AND outcome = 'CAPTURED' AND compute_lost_operation_id IS NULL AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL AND compute_lost_at_ms IS NULL) OR (captured_manifest_id IS NULL AND captured_workspace_revision IS NULL AND capture_operation_id IS NULL AND outcome IS NOT NULL AND outcome = 'COMPUTE_LOST' AND compute_lost_operation_id IS NOT NULL AND compute_lost_service_principal_id IS NOT NULL AND compute_lost_trace_id IS NOT NULL AND compute_lost_reason IS NOT NULL AND compute_lost_input_digest IS NOT NULL AND compute_lost_at_ms IS NOT NULL)))),
  CHECK (lease_deadline_at_ms > created_at_ms),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK (compute_lost_at_ms IS NULL OR (compute_lost_at_ms >= created_at_ms AND compute_lost_at_ms <= updated_at_ms))
) STRICT`),
  object("trigger", "route_retirements_no_replace", "route_retirements", `CREATE TRIGGER route_retirements_no_replace
BEFORE INSERT ON route_retirements
WHEN EXISTS (SELECT 1 FROM route_retirements AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.retirement_id IS NOT NULL AND occupied.retirement_id IS NEW.retirement_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.retirement_id IS NOT NULL AND occupied.retirement_id IS NEW.retirement_id)
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.compute_lost_operation_id IS NOT NULL AND occupied.compute_lost_operation_id IS NEW.compute_lost_operation_id)
  OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id))
BEGIN SELECT RAISE(ABORT, 'retirement occupied identity cannot be replaced'); END`),
  object("trigger", "route_retirements_storage_positive", "route_retirements", `CREATE TRIGGER route_retirements_storage_positive
AFTER INSERT ON route_retirements
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'retirement private rowid must be positive'); END`),
  object("trigger", "route_retirements_identity_immutable", "route_retirements", `CREATE TRIGGER route_retirements_identity_immutable
BEFORE UPDATE ON route_retirements
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.retirement_id IS NOT OLD.retirement_id
  OR NEW.drain_id IS NOT OLD.drain_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
  OR NEW.expected_workspace_revision IS NOT OLD.expected_workspace_revision
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
  OR (OLD.workspace_root IS NOT NULL AND NEW.workspace_root IS NOT OLD.workspace_root)
  OR (OLD.base_image_digest IS NOT NULL AND NEW.base_image_digest IS NOT OLD.base_image_digest)
  OR (OLD.captured_manifest_id IS NOT NULL AND NEW.captured_manifest_id IS NOT OLD.captured_manifest_id)
  OR (OLD.captured_workspace_revision IS NOT NULL AND NEW.captured_workspace_revision IS NOT OLD.captured_workspace_revision)
  OR (OLD.capture_operation_id IS NOT NULL AND NEW.capture_operation_id IS NOT OLD.capture_operation_id)
  OR (OLD.compute_lost_operation_id IS NOT NULL AND NEW.compute_lost_operation_id IS NOT OLD.compute_lost_operation_id)
  OR (OLD.compute_lost_service_principal_id IS NOT NULL AND NEW.compute_lost_service_principal_id IS NOT OLD.compute_lost_service_principal_id)
  OR (OLD.compute_lost_trace_id IS NOT NULL AND NEW.compute_lost_trace_id IS NOT OLD.compute_lost_trace_id)
  OR (OLD.compute_lost_reason IS NOT NULL AND NEW.compute_lost_reason IS NOT OLD.compute_lost_reason)
  OR (OLD.compute_lost_input_digest IS NOT NULL AND NEW.compute_lost_input_digest IS NOT OLD.compute_lost_input_digest)
  OR (OLD.compute_lost_at_ms IS NOT NULL AND NEW.compute_lost_at_ms IS NOT OLD.compute_lost_at_ms)
  OR (OLD.outcome IS NOT NULL AND NEW.outcome IS NOT OLD.outcome)
BEGIN SELECT RAISE(ABORT, 'retirement source identity is immutable'); END`),
  object("trigger", "route_retirements_retained", "route_retirements", `CREATE TRIGGER route_retirements_retained
BEFORE DELETE ON route_retirements
BEGIN SELECT RAISE(ABORT, 'retirement receipts are retained'); END`),
  object("trigger", "route_retirements_birth_shape", "route_retirements", `CREATE TRIGGER route_retirements_birth_shape
BEFORE INSERT ON route_retirements
WHEN NEW.state <> 'DRAINING' OR NEW.created_at_ms <> NEW.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'route retirement must begin DRAINING'); END`),
  object("trigger", "route_retirements_state_monotonic", "route_retirements", `CREATE TRIGGER route_retirements_state_monotonic
BEFORE UPDATE ON route_retirements
WHEN NOT ((OLD.state = NEW.state AND OLD.state <> 'CLEANED') OR (OLD.state = 'DRAINING' AND NEW.state = 'BOUND')
  OR (OLD.state = 'BOUND' AND NEW.state IN ('FROZEN', 'COMPUTE_LOST'))
  OR (OLD.state = 'FROZEN' AND NEW.state IN ('CAPTURED', 'COMPUTE_LOST'))
  OR (OLD.state IN ('CAPTURED', 'COMPUTE_LOST') AND NEW.state = 'REMOVED')
  OR (OLD.state = 'REMOVED' AND NEW.state = 'CLEANED'))
BEGIN SELECT RAISE(ABORT, 'route retirement cannot skip or reopen states'); END`),
  object("trigger", "route_retirements_time_monotonic", "route_retirements", `CREATE TRIGGER route_retirements_time_monotonic
BEFORE UPDATE ON route_retirements
WHEN NEW.updated_at_ms < OLD.updated_at_ms OR NEW.lease_deadline_at_ms < OLD.lease_deadline_at_ms
BEGIN SELECT RAISE(ABORT, 'retirement update time and lease cannot decrease'); END`),
  object("trigger", "route_retirements_parent_terminal_immutable", "route_retirements", `CREATE TRIGGER route_retirements_parent_terminal_immutable
BEFORE UPDATE ON route_retirements
WHEN EXISTS (SELECT 1 FROM scope_drains WHERE drain_id = OLD.drain_id AND state = 'RETIRED')
BEGIN SELECT RAISE(ABORT, 'retirement cannot change after its drain retires'); END`),
  object("trigger", "route_retirements_receipt_phase", "route_retirements", `CREATE TRIGGER route_retirements_receipt_phase
BEFORE UPDATE ON route_retirements
WHEN ((NEW.container_id IS NOT OLD.container_id OR NEW.workspace_root IS NOT OLD.workspace_root OR NEW.base_image_digest IS NOT OLD.base_image_digest) AND NOT (OLD.state = 'DRAINING' AND NEW.state = 'BOUND'))
  OR ((NEW.captured_manifest_id IS NOT OLD.captured_manifest_id OR NEW.captured_workspace_revision IS NOT OLD.captured_workspace_revision OR NEW.capture_operation_id IS NOT OLD.capture_operation_id) AND NOT (OLD.state = 'FROZEN' AND NEW.state = 'CAPTURED'))
  OR ((NEW.compute_lost_operation_id IS NOT OLD.compute_lost_operation_id OR NEW.compute_lost_service_principal_id IS NOT OLD.compute_lost_service_principal_id OR NEW.compute_lost_trace_id IS NOT OLD.compute_lost_trace_id OR NEW.compute_lost_reason IS NOT OLD.compute_lost_reason OR NEW.compute_lost_input_digest IS NOT OLD.compute_lost_input_digest OR NEW.compute_lost_at_ms IS NOT OLD.compute_lost_at_ms) AND NOT (OLD.state IN ('BOUND', 'FROZEN') AND NEW.state = 'COMPUTE_LOST'))
BEGIN SELECT RAISE(ABORT, 'retirement observations belong to their exact transition'); END`),
  object("trigger", "route_retirements_receipt_no_replace", "route_retirements", `CREATE TRIGGER route_retirements_receipt_no_replace
BEFORE UPDATE ON route_retirements
WHEN EXISTS (SELECT 1 FROM route_retirements AS occupied WHERE occupied.rowid <> OLD.rowid AND ((NEW.compute_lost_operation_id IS NOT NULL AND occupied.compute_lost_operation_id IS NEW.compute_lost_operation_id) OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id)))
BEGIN SELECT RAISE(ABORT, 'retirement observation cannot replace another receipt'); END`),
  object("index", "route_retirements_by_drain", "route_retirements", `CREATE INDEX route_retirements_by_drain ON route_retirements(drain_id, state, route_id)`),
]);
export const SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-retirement-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_RETIREMENT_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-startup-v12-schema.ts (complete)

Source SHA-256: 7a824c9be9354b9ede65a1ab4fed7f7a5bf823a25b22ac7ea8a507e9bba3a1bb

~~~~text
/**
 * Isolated Stage-4 startup physical-owner draft: five complete declarations and local reject-only guards.
 * Cross-owner birth/currentness, complete-set seals and terminal/reverse guards remain coupled-annex work.
 * Docker/Health codecs and external lifecycle operations are not provided by this fragment.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionStartupSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionStartupSchemaObjectV12["type"], name: string, table: string, sql: string): SessionStartupSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_STARTUP_V12_SCHEMA_OBJECTS: readonly SessionStartupSchemaObjectV12[] = Object.freeze([
  object("table", "prepared_route_startups", "prepared_route_startups", `CREATE TABLE prepared_route_startups (
  route_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(route_id AS BLOB)) = 36 AND instr(route_id, char(0)) = 0 AND route_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  phase TEXT COLLATE BINARY NOT NULL CHECK (phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY', 'ACTIVE', 'CLEANUP_REQUIRED', 'FAILED')),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(container_name, char(0)) = 0),
  container_id TEXT COLLATE BINARY CHECK (container_id IS NULL OR (length(CAST(container_id AS BLOB)) = 64 AND container_id NOT GLOB '*[^0-9a-f]*' AND instr(container_id, char(0)) = 0)),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY,
  sandbox_profile_digest TEXT COLLATE BINARY CHECK (sandbox_profile_digest IS NULL OR (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0)),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  host_ip TEXT COLLATE BINARY NOT NULL CHECK (host_ip IN ('127.0.0.1')),
  host_port INTEGER NOT NULL CHECK (host_port BETWEEN 1 AND 65535),
  guest_port INTEGER NOT NULL CHECK (guest_port = 9090),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  health_policy_ttl_ms INTEGER NOT NULL CHECK (health_policy_ttl_ms >= 1),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  allocation_observed_at_ms INTEGER CHECK (allocation_observed_at_ms IS NULL OR allocation_observed_at_ms >= 0),
  allocation_running INTEGER CHECK (allocation_running IS NULL OR allocation_running = 0),
  allocation_paused INTEGER CHECK (allocation_paused IS NULL OR allocation_paused = 0),
  allocation_binding_digest TEXT COLLATE BINARY CHECK (allocation_binding_digest IS NULL OR (length(CAST(allocation_binding_digest AS BLOB)) = 64 AND allocation_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(allocation_binding_digest, char(0)) = 0)),
  health_observed_at_ms INTEGER CHECK (health_observed_at_ms IS NULL OR health_observed_at_ms >= 0),
  health_deadline_at_ms INTEGER CHECK (health_deadline_at_ms IS NULL OR health_deadline_at_ms >= 0),
  health_binding_digest TEXT COLLATE BINARY CHECK (health_binding_digest IS NULL OR (length(CAST(health_binding_digest AS BLOB)) = 64 AND health_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_binding_digest, char(0)) = 0)),
  health_authenticated INTEGER CHECK (health_authenticated IS NULL OR health_authenticated = 1),
  health_observation_json TEXT COLLATE BINARY CHECK (health_observation_json IS NULL OR (length(CAST(health_observation_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(health_observation_json, char(0)) = 0)),
  health_observation_digest TEXT COLLATE BINARY CHECK (health_observation_digest IS NULL OR (length(CAST(health_observation_digest AS BLOB)) = 64 AND health_observation_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_observation_digest, char(0)) = 0)),
  health_running INTEGER CHECK (health_running IS NULL OR health_running = 1),
  health_paused INTEGER CHECK (health_paused IS NULL OR health_paused = 0),
  cleanup_reason TEXT COLLATE BINARY CHECK (cleanup_reason IS NULL OR (cleanup_reason IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (route_id),
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id),
  UNIQUE (bootstrap_mount_source),
  UNIQUE (workspace_mount_source),
  UNIQUE (container_name),
  UNIQUE (container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ROUTE'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(route_id AS BLOB))
    ),
  CHECK ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NULL AND sandbox_profile_digest IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)),
  CHECK (scope_kind = 'FLEET' OR rotate_operation_id IS NULL),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL) OR (container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL) OR (health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((phase = 'INTENDED' AND container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase = 'ALLOCATED' AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase IN ('HEALTHY', 'ACTIVE') AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND cleanup_reason IS NULL)
    OR (phase IN ('CLEANUP_REQUIRED', 'FAILED') AND cleanup_reason IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startups_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_no_replace
BEFORE INSERT ON prepared_route_startups
WHEN EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.session_lazy_startup_id IS NOT NULL AND occupied.session_lazy_startup_id IS NEW.session_lazy_startup_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.failed_recovery_operation_id IS NOT NULL AND occupied.failed_recovery_operation_id IS NEW.failed_recovery_operation_id)
  OR (NEW.bootstrap_mount_source IS NOT NULL AND occupied.bootstrap_mount_source IS NEW.bootstrap_mount_source)
  OR (NEW.workspace_mount_source IS NOT NULL AND occupied.workspace_mount_source IS NEW.workspace_mount_source)
  OR (NEW.container_name IS NOT NULL AND occupied.container_name IS NEW.container_name)
  OR (NEW.container_id IS NOT NULL AND occupied.container_id IS NEW.container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startups_storage_positive", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_storage_positive
AFTER INSERT ON prepared_route_startups
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startups_identity_immutable", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_identity_immutable
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.container_name IS NOT OLD.container_name
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.host_ip IS NOT OLD.host_ip
  OR NEW.host_port IS NOT OLD.host_port
  OR NEW.guest_port IS NOT OLD.guest_port
  OR NEW.transport IS NOT OLD.transport
  OR NEW.health_policy_ttl_ms IS NOT OLD.health_policy_ttl_ms
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
  OR (OLD.allocation_observed_at_ms IS NOT NULL AND NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms)
  OR (OLD.allocation_running IS NOT NULL AND NEW.allocation_running IS NOT OLD.allocation_running)
  OR (OLD.allocation_paused IS NOT NULL AND NEW.allocation_paused IS NOT OLD.allocation_paused)
  OR (OLD.allocation_binding_digest IS NOT NULL AND NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest)
  OR (OLD.health_deadline_at_ms IS NOT NULL AND NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  OR (OLD.health_authenticated IS NOT NULL AND NEW.health_authenticated IS NOT OLD.health_authenticated)
  OR (OLD.health_observation_json IS NOT NULL AND NEW.health_observation_json IS NOT OLD.health_observation_json)
  OR (OLD.health_observation_digest IS NOT NULL AND NEW.health_observation_digest IS NOT OLD.health_observation_digest)
  OR (OLD.health_observed_at_ms IS NOT NULL AND NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms)
  OR (OLD.health_running IS NOT NULL AND NEW.health_running IS NOT OLD.health_running)
  OR (OLD.health_paused IS NOT NULL AND NEW.health_paused IS NOT OLD.health_paused)
  OR (OLD.health_binding_digest IS NOT NULL AND NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  OR (OLD.cleanup_reason IS NOT NULL AND NEW.cleanup_reason IS NOT OLD.cleanup_reason)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startups_retained", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_retained
BEFORE DELETE ON prepared_route_startups
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startups_birth_shape", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_shape
BEFORE INSERT ON prepared_route_startups
WHEN NOT (NEW.phase = 'INTENDED' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startups_birth_source", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_source
BEFORE INSERT ON prepared_route_startups
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN route_generations AS g ON g.org_id IS p.org_id AND g.agent_id IS p.agent_id AND g.session_id IS p.session_id
  JOIN route_batches AS b ON b.batch_id IS g.batch_id
  JOIN platform_authority_state AS a ON a.singleton = 1
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND p.workspace_version IS NEW.workspace_revision AND p.workspace_manifest_id IS NEW.workspace_manifest_id
    AND g.route_id IS NEW.route_id AND g.state IS 'PREPARED' AND b.state IS 'PREPARED'
    AND a.deployment_epoch IS NEW.deployment_epoch
    AND ((NEW.scope_kind IS 'FLEET' AND EXISTS (
      SELECT 1 FROM fleet_deployment_bindings AS binding
      WHERE binding.binding_id IS b.binding_id AND binding.binding_digest IS b.binding_digest
        AND binding.publication_epoch IS b.binding_publication_epoch
        AND binding.full_image_identity IS 'sha256:' || NEW.image_digest
    )) OR (NEW.scope_kind IS 'SESSION_LAZY' AND EXISTS (
      SELECT 1 FROM platform_sandbox_profiles AS profile
      WHERE profile.sandbox_profile_id IS NEW.sandbox_profile_id AND profile.sandbox_profile_digest IS NEW.sandbox_profile_digest
        AND profile.base_image_digest IS NEW.image_digest
        AND a.active_sandbox_profile_id IS profile.sandbox_profile_id
        AND a.active_sandbox_profile_digest IS profile.sandbox_profile_digest
    )))
)
BEGIN SELECT RAISE(ABORT, 'startup birth source is not current and exact'); END`),
  object("trigger", "prepared_route_startups_allocation_clock", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_allocation_clock
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'ALLOCATED' AND (
  NEW.allocation_observed_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
  OR NEW.allocation_observed_at_ms < OLD.created_at_ms
  OR NEW.health_deadline_at_ms IS NOT min(
    (SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id IS NEW.batch_id),
    NEW.allocation_observed_at_ms + NEW.health_policy_ttl_ms)
  OR NEW.health_deadline_at_ms <= NEW.allocation_observed_at_ms
)
BEGIN SELECT RAISE(ABORT, 'allocation requires the database clock and bounded deadline'); END`),
  object("trigger", "prepared_route_startups_health_clock", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_health_clock
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'HEALTHY' AND (
  CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) > OLD.health_deadline_at_ms
  OR NEW.health_observed_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
)
BEGIN SELECT RAISE(ABORT, 'Health recording must precede its durable deadline'); END`),
  object("trigger", "prepared_route_startups_active_route", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_active_route
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'ACTIVE' AND (
  NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
  OR NOT EXISTS (
    SELECT 1 FROM route_generations AS g
    JOIN platform_session_execution AS p ON p.org_id IS g.org_id AND p.agent_id IS g.agent_id AND p.session_id IS g.session_id
    JOIN route_batches AS b ON b.batch_id IS g.batch_id
    JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
    WHERE g.route_id IS NEW.route_id AND g.state IS 'ACTIVE'
      AND p.lifecycle_state IS 'HOT' AND p.current_route_id IS g.route_id AND p.current_generation IS g.generation
      AND b.state IS 'PREPARED' AND b.prepare_expires_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND scope.state IS 'PREPARING' AND scope.current_batch_id IS b.batch_id AND scope.epoch IS b.scope_epoch
      AND NEW.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  )
)
BEGIN SELECT RAISE(ABORT, 'startup activation requires its active route and Session pointer'); END`),
  object("trigger", "prepared_route_startups_state_transition", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_state_transition
BEFORE UPDATE ON prepared_route_startups
WHEN NOT ((OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED') OR (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY')
  OR (OLD.phase = 'HEALTHY' AND NEW.phase = 'ACTIVE') OR (OLD.phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY') AND NEW.phase = 'CLEANUP_REQUIRED')
  OR (OLD.phase = 'CLEANUP_REQUIRED' AND NEW.phase = 'FAILED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_container_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_container_no_replace
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.container_id IS NOT OLD.container_id AND EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid <> OLD.rowid AND occupied.container_id = NEW.container_id)
BEGIN SELECT RAISE(ABORT, 'startup container identity cannot replace another receipt'); END`),
  object("index", "prepared_route_startups_by_host_port", "prepared_route_startups", `CREATE INDEX prepared_route_startups_by_host_port ON prepared_route_startups(host_ip, host_port)`),
  object("table", "prepared_restore_crash_recoveries", "prepared_restore_crash_recoveries", `CREATE TABLE prepared_restore_crash_recoveries (
  restore_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(restore_recovery_operation_id AS BLOB)) = 36 AND instr(restore_recovery_operation_id, char(0)) = 0 AND restore_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cleanup_cause TEXT COLLATE BINARY NOT NULL CHECK (cleanup_cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_restore_state TEXT COLLATE BINARY NOT NULL CHECK (expected_restore_state IN ('RUNNING')),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED')),
  terminal_restore_result TEXT COLLATE BINARY CHECK (terminal_restore_result IS NULL OR (terminal_restore_result IN ('FINISHED', 'TRUSTED_ABORTED'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (restore_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, restore_recovery_operation_id),
  UNIQUE (restore_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'RESTORE_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(restore_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'CLAIMED' AND terminal_restore_result IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND terminal_restore_result IS NOT NULL AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms))
) STRICT`),
  object("trigger", "prepared_restore_crash_recoveries_no_replace", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_no_replace
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.restore_operation_id IS NOT NULL AND occupied.restore_operation_id IS NEW.restore_operation_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_restore_crash_recoveries_storage_positive", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_storage_positive
AFTER INSERT ON prepared_restore_crash_recoveries
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_restore_crash_recoveries_identity_immutable", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_identity_immutable
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cleanup_cause IS NOT OLD.cleanup_cause
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.expected_restore_state IS NOT OLD.expected_restore_state
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.terminal_restore_result IS NOT NULL AND NEW.terminal_restore_result IS NOT OLD.terminal_restore_result)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_restore_crash_recoveries_retained", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_retained
BEFORE DELETE ON prepared_restore_crash_recoveries
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_restore_crash_recoveries_birth_shape", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_birth_shape
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN NOT (NEW.state = 'CLAIMED')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_restore_crash_recoveries_state_transition", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_state_transition
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NOT (OLD.state = 'CLAIMED' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("index", "prepared_restore_crash_recoveries_by_batch", "prepared_restore_crash_recoveries", `CREATE INDEX prepared_restore_crash_recoveries_by_batch ON prepared_restore_crash_recoveries(scope_id, scope_epoch, batch_id, route_id)`),
  object("table", "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_operations", `CREATE TABLE prepared_route_startup_cleanup_operations (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) = 36 AND instr(recovery_operation_id, char(0)) = 0 AND recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cause TEXT COLLATE BINARY NOT NULL CHECK (cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  terminal_restore_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(terminal_restore_set_digest AS BLOB)) = 64 AND terminal_restore_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_restore_set_digest, char(0)) = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  terminal_scope_epoch INTEGER CHECK (terminal_scope_epoch IS NULL OR terminal_scope_epoch >= 1),
  terminal_result_digest TEXT COLLATE BINARY CHECK (terminal_result_digest IS NULL OR (length(CAST(terminal_result_digest AS BLOB)) = 64 AND terminal_result_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_result_digest, char(0)) = 0)),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (recovery_operation_id),
  UNIQUE (batch_id),
  FOREIGN KEY (scope_id)
    REFERENCES route_scopes(scope_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'PREPARED_CLEANUP'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(recovery_operation_id AS BLOB))
    ),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((state = 'RUNNING' AND completed_at_ms IS NULL AND terminal_scope_epoch IS NULL AND terminal_result_digest IS NULL)
    OR (state = 'COMPLETED' AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms AND terminal_scope_epoch IS NOT NULL AND terminal_result_digest IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startup_cleanup_operations_no_replace", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id)
  OR (NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_storage_positive", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_storage_positive
AFTER INSERT ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_identity_immutable", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cause IS NOT OLD.cause
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.terminal_restore_set_digest IS NOT OLD.terminal_restore_set_digest
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
  OR (OLD.terminal_scope_epoch IS NOT NULL AND NEW.terminal_scope_epoch IS NOT OLD.terminal_scope_epoch)
  OR (OLD.terminal_result_digest IS NOT NULL AND NEW.terminal_result_digest IS NOT OLD.terminal_result_digest)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_retained", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_retained
BEFORE DELETE ON prepared_route_startup_cleanup_operations
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_birth_shape", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN NOT (NEW.state = 'RUNNING' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_state_transition", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NOT (OLD.state = 'RUNNING' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("table", "prepared_route_startup_cleanup_routes", "prepared_route_startup_cleanup_routes", `CREATE TABLE prepared_route_startup_cleanup_routes (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL,
  ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY,
  restore_recovery_operation_id TEXT COLLATE BINARY,
  restore_terminal_result TEXT COLLATE BINARY NOT NULL CHECK (restore_terminal_result IN ('NONE', 'FINISHED', 'TRUSTED_ABORTED')),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  endpoint_ref TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(endpoint_ref AS BLOB)) BETWEEN 1 AND 4096 AND instr(endpoint_ref, char(0)) = 0),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  known_container_id TEXT COLLATE BINARY CHECK (known_container_id IS NULL OR (length(CAST(known_container_id AS BLOB)) = 64 AND known_container_id NOT GLOB '*[^0-9a-f]*' AND instr(known_container_id, char(0)) = 0)),
  known_container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(known_container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(known_container_name, char(0)) = 0),
  known_host_ip TEXT COLLATE BINARY NOT NULL CHECK (known_host_ip IN ('127.0.0.1')),
  known_host_port INTEGER NOT NULL CHECK (known_host_port BETWEEN 1 AND 65535),
  known_guest_port INTEGER NOT NULL CHECK (known_guest_port = 9090),
  observed_running INTEGER CHECK (observed_running IS NULL OR observed_running IN (0, 1)),
  observed_paused INTEGER CHECK (observed_paused IS NULL OR observed_paused = 0),
  observed_container_binding_digest TEXT COLLATE BINARY CHECK (observed_container_binding_digest IS NULL OR (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0)),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'BOUND', 'COMPUTE_REMOVED', 'RESIDUE_REMOVED', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  compute_removed_at_ms INTEGER CHECK (compute_removed_at_ms IS NULL OR compute_removed_at_ms >= 0),
  residue_removed_at_ms INTEGER CHECK (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  PRIMARY KEY (recovery_operation_id, route_id),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id, route_id),
  UNIQUE (recovery_operation_id, ordinal),
  FOREIGN KEY (recovery_operation_id)
    REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_recovery_operation_id)
    REFERENCES prepared_restore_crash_recoveries(org_id, agent_id, session_id, restore_recovery_operation_id),
  CHECK (restore_terminal_result IS NOT NULL AND ((restore_terminal_result = 'NONE' AND restore_operation_id IS NULL AND restore_recovery_operation_id IS NULL)
    OR (restore_terminal_result = 'FINISHED' AND restore_operation_id IS NOT NULL)
    OR (restore_terminal_result = 'TRUSTED_ABORTED' AND restore_operation_id IS NOT NULL AND restore_recovery_operation_id IS NOT NULL))),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(known_host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL) OR (known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0)),
  CHECK ((state = 'CLAIMED' AND known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'BOUND' AND known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0 AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPUTE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'RESIDUE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NOT NULL)),
  CHECK ((compute_removed_at_ms IS NULL OR compute_removed_at_ms >= created_at_ms) AND (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= compute_removed_at_ms) AND (completed_at_ms IS NULL OR completed_at_ms >= residue_removed_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "prepared_route_startup_cleanup_routes_no_replace", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes AS occupied WHERE (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.ordinal IS NOT NULL AND occupied.ordinal IS NEW.ordinal))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_identity_immutable", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.ordinal IS NOT OLD.ordinal
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.restore_terminal_result IS NOT OLD.restore_terminal_result
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.transport IS NOT OLD.transport
  OR NEW.endpoint_ref IS NOT OLD.endpoint_ref
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.known_container_name IS NOT OLD.known_container_name
  OR NEW.known_host_ip IS NOT OLD.known_host_ip
  OR NEW.known_host_port IS NOT OLD.known_host_port
  OR NEW.known_guest_port IS NOT OLD.known_guest_port
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.known_container_id IS NOT NULL AND NEW.known_container_id IS NOT OLD.known_container_id)
  OR (OLD.observed_running IS NOT NULL AND NEW.observed_running IS NOT OLD.observed_running)
  OR (OLD.observed_paused IS NOT NULL AND NEW.observed_paused IS NOT OLD.observed_paused)
  OR (OLD.observed_container_binding_digest IS NOT NULL AND NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  OR (OLD.compute_removed_at_ms IS NOT NULL AND NEW.compute_removed_at_ms IS NOT OLD.compute_removed_at_ms)
  OR (OLD.residue_removed_at_ms IS NOT NULL AND NEW.residue_removed_at_ms IS NOT OLD.residue_removed_at_ms)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_retained", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_retained
BEFORE DELETE ON prepared_route_startup_cleanup_routes
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_birth_shape", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN NOT (NEW.state IN ('CLAIMED', 'BOUND') AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_state_transition", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NOT ((OLD.state = 'CLAIMED' AND NEW.state = 'BOUND') OR (OLD.state IN ('CLAIMED', 'BOUND') AND NEW.state = 'COMPUTE_REMOVED') OR (OLD.state = 'COMPUTE_REMOVED' AND NEW.state = 'RESIDUE_REMOVED') OR (OLD.state = 'RESIDUE_REMOVED' AND NEW.state = 'COMPLETED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_late_container_binding", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_late_container_binding
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN (NEW.known_container_id IS NOT OLD.known_container_id OR NEW.observed_running IS NOT OLD.observed_running OR NEW.observed_paused IS NOT OLD.observed_paused OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  AND NOT (OLD.state = 'CLAIMED' AND NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'cleanup may bind late compute only before removal'); END`),
  object("table", "startup_orphan_recovery", "startup_orphan_recovery", `CREATE TABLE startup_orphan_recovery (
  orphan_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(orphan_recovery_operation_id AS BLOB)) = 36 AND instr(orphan_recovery_operation_id, char(0)) = 0 AND orphan_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  expected_startup_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(expected_startup_binding_digest AS BLOB)) = 64 AND expected_startup_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(expected_startup_binding_digest, char(0)) = 0),
  observed_container_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_id AS BLOB)) = 64 AND observed_container_id NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_id, char(0)) = 0),
  observed_container_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0),
  observed_running INTEGER NOT NULL CHECK (observed_running IN (0, 1)),
  observed_paused INTEGER NOT NULL CHECK (observed_paused = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BOUND', 'REMOVED', 'ABSENT')),
  bound_at_ms INTEGER NOT NULL CHECK (bound_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (orphan_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, orphan_recovery_operation_id),
  UNIQUE (route_id, observed_container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ORPHAN_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(orphan_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'BOUND' AND finished_at_ms IS NULL) OR (state IN ('REMOVED', 'ABSENT') AND finished_at_ms IS NOT NULL AND finished_at_ms >= bound_at_ms))
) STRICT`),
  object("trigger", "startup_orphan_recovery_no_replace", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_no_replace
BEFORE INSERT ON startup_orphan_recovery
WHEN EXISTS (SELECT 1 FROM startup_orphan_recovery AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.observed_container_id IS NOT NULL AND occupied.observed_container_id IS NEW.observed_container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "startup_orphan_recovery_storage_positive", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_storage_positive
AFTER INSERT ON startup_orphan_recovery
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "startup_orphan_recovery_identity_immutable", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_identity_immutable
BEFORE UPDATE ON startup_orphan_recovery
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.orphan_recovery_operation_id IS NOT OLD.orphan_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.expected_startup_binding_digest IS NOT OLD.expected_startup_binding_digest
  OR NEW.observed_container_id IS NOT OLD.observed_container_id
  OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest
  OR NEW.observed_running IS NOT OLD.observed_running
  OR NEW.observed_paused IS NOT OLD.observed_paused
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.bound_at_ms IS NOT OLD.bound_at_ms
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "startup_orphan_recovery_retained", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_retained
BEFORE DELETE ON startup_orphan_recovery
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "startup_orphan_recovery_birth_shape", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_birth_shape
BEFORE INSERT ON startup_orphan_recovery
WHEN NOT (NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "startup_orphan_recovery_state_transition", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_state_transition
BEFORE UPDATE ON startup_orphan_recovery
WHEN NOT (OLD.state = 'BOUND' AND NEW.state IN ('REMOVED', 'ABSENT'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_observation_phase", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_observation_phase
BEFORE UPDATE ON prepared_route_startups
WHEN ((NEW.container_id IS NOT OLD.container_id OR NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms OR NEW.allocation_running IS NOT OLD.allocation_running OR NEW.allocation_paused IS NOT OLD.allocation_paused OR NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest OR NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  AND NOT (OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED'))
  OR ((NEW.health_authenticated IS NOT OLD.health_authenticated OR NEW.health_observation_json IS NOT OLD.health_observation_json OR NEW.health_observation_digest IS NOT OLD.health_observation_digest OR NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms OR NEW.health_running IS NOT OLD.health_running OR NEW.health_paused IS NOT OLD.health_paused OR NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  AND NOT (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY'))
BEGIN SELECT RAISE(ABORT, 'startup observations belong to their exact allocation or Health transition'); END`),
  object("trigger", "prepared_route_startups_timestamp_monotonic", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_timestamp_monotonic", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_timestamp_monotonic", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
]);
export const SESSION_STARTUP_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-startup-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_STARTUP_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-lifecycle-v12-schema.ts (complete)

Source SHA-256: 672e26272e829ec08b1f44914c2a64d749b198965decdfe99df8137eb27fdf75

~~~~text
/**
 * Isolated Stage-4 lifecycle physical-owner draft; five complete table declarations.
 * Birth, state/owner CAS, terminal/reverse and exact-set guards remain coupled-annex work.
 * No operational writer, takeover API, digest authority or external effect is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export interface SessionLifecycleSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionLifecycleSchemaObjectV12["type"], name: string, table: string,
  sql: string): SessionLifecycleSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}

export const SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS: readonly SessionLifecycleSchemaObjectV12[] = Object.freeze([
  object("table", "platform_session_lazy_startups", "platform_session_lazy_startups", `CREATE TABLE platform_session_lazy_startups (
  lazy_startup_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(lazy_startup_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(lazy_startup_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  turn_id TEXT COLLATE BINARY NOT NULL,
  source_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (source_lifecycle_state IN ('NEW', 'WARM', 'COLD', 'EXPIRED')),
  source_row_version INTEGER NOT NULL CHECK (source_row_version >= 0),
  restoring_row_version INTEGER NOT NULL CHECK (restoring_row_version >= 1),
  source_workspace_version INTEGER NOT NULL CHECK (source_workspace_version >= 0),
  source_workspace_manifest_id TEXT COLLATE BINARY,
  source_cwd TEXT COLLATE BINARY NOT NULL,
  source_agent_env_json TEXT COLLATE BINARY NOT NULL,
  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB)) = 64 AND source_context_digest NOT GLOB '*[^0-9a-f]*' AND instr(source_context_digest, char(0)) = 0),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*' AND instr(base_image_digest, char(0)) = 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind = 'SESSION_LAZY'),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind = 'SESSION_LAZY'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count >= 1),
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  workspace_restore_operation_id TEXT COLLATE BINARY NOT NULL,
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  current_recovery_operation_id TEXT COLLATE BINARY,
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'ATTACHED', 'RECOVERY_REQUIRED', 'RECOVERING', 'RECOVERED_SOURCE', 'RECONCILED_FAILED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  recovery_required_at_ms INTEGER CHECK (recovery_required_at_ms IS NULL OR recovery_required_at_ms >= 0),
  terminal_at_ms INTEGER CHECK (terminal_at_ms IS NULL OR terminal_at_ms >= 0),
  UNIQUE (org_id, agent_id, session_id, turn_id),
  UNIQUE (org_id, agent_id, session_id, lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, base_image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version, source_workspace_manifest_id)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version, workspace_manifest_id),
  FOREIGN KEY (org_id, agent_id, session_id, turn_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation),
  FOREIGN KEY (scope_id, scope_kind, org_id, agent_id, session_id)
    REFERENCES route_scopes(scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id, current_recovery_operation_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, lazy_startup_id, recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, lazy_startup_id)
    REFERENCES route_batches(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, workspace_restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (source_row_version < 9223372036854775807 AND restoring_row_version = source_row_version + 1),
  CHECK (declared_member_count = 1 AND batch_member_ordinal = 0),
  CHECK (
    (source_lifecycle_state IN ('NEW', 'EXPIRED') AND source_workspace_manifest_id IS NULL)
    OR (source_lifecycle_state IN ('WARM', 'COLD') AND source_workspace_manifest_id IS NOT NULL)
  ),
  CHECK (
    (state IN ('RUNNING', 'ATTACHED', 'RECOVERY_REQUIRED') AND current_recovery_operation_id IS NULL)
    OR (state IN ('RECOVERING', 'RECOVERED_SOURCE', 'RECONCILED_FAILED') AND current_recovery_operation_id IS NOT NULL)
  ),
  CHECK (
    (state = 'RUNNING' AND recovery_required_at_ms IS NULL AND terminal_at_ms IS NULL)
    OR (state = 'ATTACHED' AND recovery_required_at_ms IS NULL AND terminal_at_ms IS NOT NULL)
    OR (state IN ('RECOVERY_REQUIRED', 'RECOVERING') AND recovery_required_at_ms IS NOT NULL AND terminal_at_ms IS NULL)
    OR (state IN ('RECOVERED_SOURCE', 'RECONCILED_FAILED') AND recovery_required_at_ms IS NOT NULL AND terminal_at_ms IS NOT NULL)
  ),
  CHECK (recovery_required_at_ms IS NULL OR recovery_required_at_ms >= created_at_ms),
  CHECK (terminal_at_ms IS NULL OR (terminal_at_ms >= created_at_ms AND (recovery_required_at_ms IS NULL OR terminal_at_ms >= recovery_required_at_ms)))
) STRICT`),
  object("table", "platform_session_lazy_startup_recoveries", "platform_session_lazy_startup_recoveries", `CREATE TABLE platform_session_lazy_startup_recoveries (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(recovery_operation_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  lazy_startup_id TEXT COLLATE BINARY NOT NULL,
  source_turn_id TEXT COLLATE BINARY NOT NULL,
  admin_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_restoring_row_version INTEGER NOT NULL CHECK (expected_restoring_row_version >= 1),
  expected_prepared_route_id TEXT COLLATE BINARY NOT NULL,
  expected_route_generation INTEGER NOT NULL CHECK (expected_route_generation >= 1),
  expected_batch_id TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
  owner_epoch INTEGER NOT NULL CHECK (owner_epoch >= 1),
  owner_deployment_epoch INTEGER NOT NULL CHECK (owner_deployment_epoch >= 1),
  lease_owner_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(lease_owner_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(lease_owner_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR outcome IN ('RECOVERED_SOURCE', 'RECONCILED_FAILED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  UNIQUE (org_id, agent_id, session_id, lazy_startup_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, admin_operation_id, recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, source_turn_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, expected_prepared_route_id, expected_route_generation)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation),
  FOREIGN KEY (org_id, agent_id, session_id, expected_batch_id)
    REFERENCES route_batches(org_id, agent_id, session_id, batch_id),
  CHECK ((state = 'RUNNING' AND outcome IS NULL AND completed_at_ms IS NULL) OR (state = 'COMPLETED' AND outcome IS NOT NULL AND completed_at_ms IS NOT NULL)),
  CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms)
) STRICT`),
  object("table", "platform_session_lifecycle_reconciliations", "platform_session_lifecycle_reconciliations", `CREATE TABLE platform_session_lifecycle_reconciliations (
  reconciliation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reconciliation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(reconciliation_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  previous_reconciliation_id TEXT COLLATE BINARY,
  source_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (source_lifecycle_state IN ('RESTORING', 'FAILED')),
  source_row_version INTEGER NOT NULL CHECK (source_row_version >= 0),
  target_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (target_lifecycle_state IN ('FAILED', 'RESTORING')),
  target_row_version INTEGER NOT NULL CHECK (target_row_version >= 1),
  reason_code TEXT COLLATE BINARY NOT NULL CHECK (reason_code IN ('SESSION_LAZY_NO_HONEST_SOURCE', 'TRUSTED_RECOVERY_SOURCE_ACCEPTED')),
  declared_ref_count INTEGER NOT NULL CHECK (declared_ref_count >= 1),
  evidence_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(evidence_digest AS BLOB)) = 64 AND evidence_digest NOT GLOB '*[^0-9a-f]*' AND instr(evidence_digest, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (org_id, agent_id, session_id, reconciliation_id),
  UNIQUE (org_id, agent_id, session_id, target_row_version),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, session_id, reconciliation_id, source_lifecycle_state, source_row_version)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id, expected_lifecycle_state, expected_row_version),
  CHECK (previous_reconciliation_id IS NULL OR previous_reconciliation_id <> reconciliation_id),
  CHECK (source_row_version < 9223372036854775807 AND target_row_version = source_row_version + 1),
  CHECK (
    (source_lifecycle_state = 'RESTORING' AND target_lifecycle_state = 'FAILED' AND reason_code = 'SESSION_LAZY_NO_HONEST_SOURCE')
    OR (source_lifecycle_state = 'FAILED' AND target_lifecycle_state = 'RESTORING' AND reason_code = 'TRUSTED_RECOVERY_SOURCE_ACCEPTED')
  )
) STRICT`),
  object("table", "platform_session_lifecycle_reconciliation_refs", "platform_session_lifecycle_reconciliation_refs", `CREATE TABLE platform_session_lifecycle_reconciliation_refs (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  reconciliation_id TEXT COLLATE BINARY NOT NULL,
  ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
  evidence_kind TEXT COLLATE BINARY NOT NULL,
  observed_role TEXT COLLATE BINARY NOT NULL,
  observed_state TEXT COLLATE BINARY NOT NULL,
  child_evidence_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(child_evidence_digest AS BLOB)) = 64 AND child_evidence_digest NOT GLOB '*[^0-9a-f]*' AND instr(child_evidence_digest, char(0)) = 0),
  lazy_startup_id TEXT COLLATE BINARY,
  lazy_recovery_operation_id TEXT COLLATE BINARY,
  route_startup_route_id TEXT COLLATE BINARY,
  workspace_operation_id TEXT COLLATE BINARY,
  prepared_cleanup_operation_id TEXT COLLATE BINARY,
  prepared_cleanup_route_id TEXT COLLATE BINARY,
  restore_crash_recovery_operation_id TEXT COLLATE BINARY,
  startup_orphan_recovery_operation_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, reconciliation_id, ordinal),
  FOREIGN KEY (org_id, agent_id, session_id, reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, lazy_startup_id),
  FOREIGN KEY (org_id, agent_id, session_id, lazy_recovery_operation_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_startup_route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, prepared_cleanup_operation_id, prepared_cleanup_route_id)
    REFERENCES prepared_route_startup_cleanup_routes(org_id, agent_id, session_id, recovery_operation_id, route_id),
  FOREIGN KEY (prepared_cleanup_operation_id)
    REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_crash_recovery_operation_id)
    REFERENCES prepared_restore_crash_recoveries(org_id, agent_id, session_id, restore_recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, startup_orphan_recovery_operation_id)
    REFERENCES startup_orphan_recovery(org_id, agent_id, session_id, orphan_recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, recovery_operation_id),
  CHECK (
    (evidence_kind = 'LAZY_STARTUP' AND observed_role = 'ATTEMPT'
      AND observed_state IN ('RECONCILED_FAILED')
      AND lazy_startup_id IS NOT NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'LAZY_RECOVERY' AND observed_role = 'RECOVERY'
      AND observed_state IN ('COMPLETED:RECONCILED_FAILED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NOT NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'ROUTE_STARTUP' AND observed_role = 'ATTEMPT'
      AND observed_state IN ('FAILED', 'INTENDED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NOT NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'WORKSPACE_RESTORE' AND observed_role = 'RESTORE'
      AND observed_state IN ('SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED', 'RUNNING')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NOT NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'WORKSPACE_CAPTURE' AND observed_role = 'CAPTURE'
      AND observed_state IN ('SUCCEEDED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NOT NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'PREPARED_CLEANUP_ROUTE' AND observed_role = 'CLEANUP'
      AND observed_state IN ('COMPLETED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NOT NULL
      AND prepared_cleanup_route_id IS NOT NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'RESTORE_CRASH_RECOVERY' AND observed_role = 'RECOVERY'
      AND observed_state IN ('COMPLETED:FINISHED', 'COMPLETED:TRUSTED_ABORTED')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NOT NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'STARTUP_ORPHAN_TOMBSTONE' AND observed_role = 'ORPHAN'
      AND observed_state IN ('REMOVED', 'ABSENT')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NOT NULL
      AND failed_recovery_operation_id IS NULL)
    OR (evidence_kind = 'FAILED_RECOVERY' AND observed_role = 'RECOVERY'
      AND observed_state IN ('RUNNING')
      AND lazy_startup_id IS NULL
      AND lazy_recovery_operation_id IS NULL
      AND route_startup_route_id IS NULL
      AND workspace_operation_id IS NULL
      AND prepared_cleanup_operation_id IS NULL
      AND prepared_cleanup_route_id IS NULL
      AND restore_crash_recovery_operation_id IS NULL
      AND startup_orphan_recovery_operation_id IS NULL
      AND failed_recovery_operation_id IS NOT NULL)
  )
) STRICT, WITHOUT ROWID`),
  object("table", "platform_session_lifecycle_recovery_operations", "platform_session_lifecycle_recovery_operations", `CREATE TABLE platform_session_lifecycle_recovery_operations (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(recovery_operation_id, char(0)) = 0) PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  admin_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_failed_row_version INTEGER NOT NULL CHECK (expected_failed_row_version >= 1),
  expected_previous_reconciliation_id TEXT COLLATE BINARY NOT NULL,
  source_workspace_version INTEGER NOT NULL CHECK (source_workspace_version >= 0),
  source_workspace_manifest_id TEXT COLLATE BINARY,
  source_cwd TEXT COLLATE BINARY NOT NULL,
  source_agent_env_json TEXT COLLATE BINARY NOT NULL,
  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB)) = 64 AND source_context_digest NOT GLOB '*[^0-9a-f]*' AND instr(source_context_digest, char(0)) = 0),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND base_image_digest NOT GLOB '*[^0-9a-f]*' AND instr(base_image_digest, char(0)) = 0),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind = 'SESSION_LAZY'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind = 'FAILED_RECOVERY'),
  batch_id TEXT COLLATE BINARY NOT NULL,
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count >= 1),
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  prepared_route_id TEXT COLLATE BINARY NOT NULL,
  route_generation INTEGER NOT NULL CHECK (route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  startup_deployment_epoch INTEGER NOT NULL CHECK (startup_deployment_epoch >= 1),
  workspace_restore_operation_id TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
  owner_epoch INTEGER NOT NULL CHECK (owner_epoch >= 1),
  owner_deployment_epoch INTEGER NOT NULL CHECK (owner_deployment_epoch >= 1),
  lease_owner_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(lease_owner_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(lease_owner_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR outcome = 'RESTORED_HOT'),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, admin_operation_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, base_image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, source_workspace_version, source_workspace_manifest_id)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version, workspace_manifest_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (scope_id, scope_kind, org_id, agent_id, session_id)
    REFERENCES route_scopes(scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, recovery_operation_id)
    REFERENCES route_batches(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, workspace_restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (declared_member_count = 1 AND batch_member_ordinal = 0),
  CHECK ((state = 'RUNNING' AND outcome IS NULL AND completed_at_ms IS NULL) OR (state = 'COMPLETED' AND outcome IS NOT NULL AND outcome = 'RESTORED_HOT' AND completed_at_ms IS NOT NULL)),
  CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms)
) STRICT`),
  object("trigger", "platform_session_lazy_startups_no_replace", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_no_replace
BEFORE INSERT ON platform_session_lazy_startups
WHEN EXISTS (SELECT 1 FROM platform_session_lazy_startups AS existing WHERE
  (existing.rowid IS NEW.rowid)
  OR (existing.lazy_startup_id IS NEW.lazy_startup_id)
  OR (existing.org_id IS NEW.org_id AND existing.agent_id IS NEW.agent_id AND existing.session_id IS NEW.session_id AND existing.turn_id IS NEW.turn_id))
BEGIN SELECT RAISE(ABORT, 'lifecycle occupied identity cannot be replaced'); END`),
  object("trigger", "platform_session_lazy_startups_storage_positive", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_storage_positive
AFTER INSERT ON platform_session_lazy_startups
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'lifecycle private storage rowid must be positive'); END`),
  object("trigger", "platform_session_lazy_startups_identity_immutable", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_identity_immutable
BEFORE UPDATE ON platform_session_lazy_startups
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.lazy_startup_id IS NOT OLD.lazy_startup_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.turn_id IS NOT OLD.turn_id
  OR NEW.source_lifecycle_state IS NOT OLD.source_lifecycle_state
  OR NEW.source_row_version IS NOT OLD.source_row_version
  OR NEW.restoring_row_version IS NOT OLD.restoring_row_version
  OR NEW.source_workspace_version IS NOT OLD.source_workspace_version
  OR NEW.source_workspace_manifest_id IS NOT OLD.source_workspace_manifest_id
  OR NEW.source_cwd IS NOT OLD.source_cwd
  OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json
  OR NEW.source_context_digest IS NOT OLD.source_context_digest
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.declared_member_count IS NOT OLD.declared_member_count
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.workspace_restore_operation_id IS NOT OLD.workspace_restore_operation_id
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'lifecycle source identity is immutable'); END`),
  object("trigger", "platform_session_lazy_startups_retained", "platform_session_lazy_startups", `CREATE TRIGGER platform_session_lazy_startups_retained
BEFORE DELETE ON platform_session_lazy_startups
BEGIN SELECT RAISE(ABORT, 'lifecycle authority is retained'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_no_replace", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_no_replace
BEFORE INSERT ON platform_session_lazy_startup_recoveries
WHEN EXISTS (SELECT 1 FROM platform_session_lazy_startup_recoveries AS existing WHERE
  (existing.rowid IS NEW.rowid)
  OR (existing.recovery_operation_id IS NEW.recovery_operation_id))
BEGIN SELECT RAISE(ABORT, 'lifecycle occupied identity cannot be replaced'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_storage_positive", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_storage_positive
AFTER INSERT ON platform_session_lazy_startup_recoveries
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'lifecycle private storage rowid must be positive'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_identity_immutable", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_identity_immutable
BEFORE UPDATE ON platform_session_lazy_startup_recoveries
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.lazy_startup_id IS NOT OLD.lazy_startup_id
  OR NEW.source_turn_id IS NOT OLD.source_turn_id
  OR NEW.admin_operation_id IS NOT OLD.admin_operation_id
  OR NEW.expected_restoring_row_version IS NOT OLD.expected_restoring_row_version
  OR NEW.expected_prepared_route_id IS NOT OLD.expected_prepared_route_id
  OR NEW.expected_route_generation IS NOT OLD.expected_route_generation
  OR NEW.expected_batch_id IS NOT OLD.expected_batch_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'lifecycle source identity is immutable'); END`),
  object("trigger", "platform_session_lazy_startup_recoveries_retained", "platform_session_lazy_startup_recoveries", `CREATE TRIGGER platform_session_lazy_startup_recoveries_retained
BEFORE DELETE ON platform_session_lazy_startup_recoveries
BEGIN SELECT RAISE(ABORT, 'lifecycle authority is retained'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_no_replace", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_no_replace
BEFORE INSERT ON platform_session_lifecycle_recovery_operations
WHEN EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations AS existing WHERE
  (existing.rowid IS NEW.rowid)
  OR (existing.recovery_operation_id IS NEW.recovery_operation_id)
  OR (existing.org_id IS NEW.org_id AND existing.agent_id IS NEW.agent_id AND existing.session_id IS NEW.session_id AND existing.admin_operation_id IS NEW.admin_operation_id))
BEGIN SELECT RAISE(ABORT, 'lifecycle occupied identity cannot be replaced'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_storage_positive", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_storage_positive
AFTER INSERT ON platform_session_lifecycle_recovery_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'lifecycle private storage rowid must be positive'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_identity_immutable", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_identity_immutable
BEFORE UPDATE ON platform_session_lifecycle_recovery_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.admin_operation_id IS NOT OLD.admin_operation_id
  OR NEW.expected_failed_row_version IS NOT OLD.expected_failed_row_version
  OR NEW.expected_previous_reconciliation_id IS NOT OLD.expected_previous_reconciliation_id
  OR NEW.source_workspace_version IS NOT OLD.source_workspace_version
  OR NEW.source_workspace_manifest_id IS NOT OLD.source_workspace_manifest_id
  OR NEW.source_cwd IS NOT OLD.source_cwd
  OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json
  OR NEW.source_context_digest IS NOT OLD.source_context_digest
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.declared_member_count IS NOT OLD.declared_member_count
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.prepared_route_id IS NOT OLD.prepared_route_id
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.startup_deployment_epoch IS NOT OLD.startup_deployment_epoch
  OR NEW.workspace_restore_operation_id IS NOT OLD.workspace_restore_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'lifecycle source identity is immutable'); END`),
  object("trigger", "platform_session_lifecycle_recovery_operations_retained", "platform_session_lifecycle_recovery_operations", `CREATE TRIGGER platform_session_lifecycle_recovery_operations_retained
BEFORE DELETE ON platform_session_lifecycle_recovery_operations
BEGIN SELECT RAISE(ABORT, 'lifecycle authority is retained'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_immutable", "platform_session_lifecycle_reconciliations", `CREATE TRIGGER platform_session_lifecycle_reconciliation_immutable
BEFORE UPDATE ON platform_session_lifecycle_reconciliations
BEGIN SELECT RAISE(ABORT, 'sealed reconciliation is immutable'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_retained", "platform_session_lifecycle_reconciliations", `CREATE TRIGGER platform_session_lifecycle_reconciliation_retained
BEFORE DELETE ON platform_session_lifecycle_reconciliations
BEGIN SELECT RAISE(ABORT, 'sealed reconciliation is retained'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_ref_immutable", "platform_session_lifecycle_reconciliation_refs", `CREATE TRIGGER platform_session_lifecycle_reconciliation_ref_immutable
BEFORE UPDATE ON platform_session_lifecycle_reconciliation_refs
BEGIN SELECT RAISE(ABORT, 'reconciliation evidence is immutable'); END`),
  object("trigger", "platform_session_lifecycle_reconciliation_ref_retained", "platform_session_lifecycle_reconciliation_refs", `CREATE TRIGGER platform_session_lifecycle_reconciliation_ref_retained
BEFORE DELETE ON platform_session_lifecycle_reconciliation_refs
BEGIN SELECT RAISE(ABORT, 'reconciliation evidence is retained'); END`),
]);
export const SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-lifecycle-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-route-v12-schema.ts (complete)

Source SHA-256: c9c1dc75692f204a1cc48517c2facdd049ff7adf32d60a68d43ee11763fe77b6

~~~~text
/**
 * Isolated Stage-4 route-owner draft. Complete scope/batch/generation declarations;
 * coupled lifecycle, state and cross-owner guards must join the final annex.
 * No operational authority, connection, workflow or publisher is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export interface SessionRouteSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function object(type: SessionRouteSchemaObjectV12["type"], name: string, table: string,
  sql: string): SessionRouteSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

// Both birth checks see the already-owned claim, not a not-yet-born concrete-child ref.
// This preserves rotate's concrete-first/ref-second order and UP's deferred common-link cycle.
function currentFleetClaim(extraIdentity: string): string {
  return `EXISTS (
    SELECT 1 FROM fleet_scope_command_claim AS c
    JOIN platform_authority_state AS a ON a.singleton = 1
    WHERE c.scope_id IS NEW.scope_id AND c.state IS 'RUNNING'
      AND c.owner_deployment_epoch IS a.deployment_epoch
      AND c.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      ${extraIdentity}
      AND ((c.kind IS 'UP' AND c.claim_shape IS 'UP_FROM_IDLE'
        AND c.initial_child_kind IS 'STARTUP_BATCH' AND c.initial_child_ordinal IS 1
        AND c.initial_child_authority_id IS NEW.batch_id
        AND c.accepted_scope_epoch < 9223372036854775807
        AND NEW.scope_epoch IS c.accepted_scope_epoch + 1)
      OR (c.kind IS 'ROTATE' AND c.claim_shape IS 'ROTATE_ACTIVE' AND EXISTS (
        SELECT 1 FROM fleet_rotate_operation AS o
        WHERE o.operation_id IS c.rotate_operation_id AND o.scope_claim_id IS c.claim_id
          AND o.scope_claim_epoch IS c.claim_epoch AND o.scope_id IS c.scope_id
          AND o.scope_claim_kind IS c.kind AND o.scope_claim_shape IS c.claim_shape
          AND o.state IS 'RUNNING' AND o.executor_epoch IS c.owner_epoch
          AND o.executor_deployment_epoch IS c.owner_deployment_epoch
          AND o.executor_lease_owner_id IS c.lease_owner_id
          AND o.executor_lease_deadline_at_ms IS c.lease_deadline_at_ms
          AND o.executor_lease_verifier IS NOT c.lease_verifier
          AND o.deployment_binding_id IS NEW.binding_id
          AND o.deployment_binding_digest IS NEW.binding_digest
          AND o.deployment_binding_publication_epoch IS NEW.binding_publication_epoch
      )))
  )`;
}

// Literal, injective byte framing; B1 derives the same id, never a caller-supplied id.
// Colons cannot occur in HEX output. Fleet's existing 32-lowercase-hex namespace is disjoint.
const SESSION_SCOPE_ID = "'session-lazy:' || hex(CAST(org_id AS BLOB)) || ':' || " +
  "hex(CAST(agent_id AS BLOB)) || ':' || hex(CAST(session_id AS BLOB))";

const SCOPE_TABLE = object("table", "route_scopes", "route_scopes", `CREATE TABLE route_scopes (
  scope_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (
    length(CAST(scope_id AS BLOB)) BETWEEN 1 AND 4096 AND instr(scope_id, char(0)) = 0
  ),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  org_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  epoch INTEGER NOT NULL CHECK (epoch >= 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
  current_batch_id TEXT COLLATE BINARY,
  next_command_claim_epoch INTEGER NOT NULL CHECK (next_command_claim_epoch > 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= created_at_ms),
  UNIQUE (scope_id, scope_kind),
  UNIQUE (scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (scope_id, scope_kind, epoch, current_batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (scope_kind = 'FLEET' AND org_id IS NULL AND agent_id IS NULL AND session_id IS NULL
      AND length(CAST(scope_id AS BLOB)) = 32 AND scope_id NOT GLOB '*[^0-9a-f]*')
    OR (scope_kind = 'SESSION_LAZY' AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL
      AND scope_id = ${SESSION_SCOPE_ID} AND next_command_claim_epoch = 1)
  ),
  CHECK ((state = 'IDLE' AND current_batch_id IS NULL)
    OR (state IN ('PREPARING', 'ACTIVE', 'DRAINING') AND current_batch_id IS NOT NULL))
) STRICT`);

const SCOPE_OBJECTS = Object.freeze([
  SCOPE_TABLE,
  object("index", "one_session_local_scope", "route_scopes", `CREATE UNIQUE INDEX one_session_local_scope
ON route_scopes(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE scope_kind = 'SESSION_LAZY'`),
  object("trigger", "route_scopes_birth_exact", "route_scopes", `CREATE TRIGGER route_scopes_birth_exact
BEFORE INSERT ON route_scopes
WHEN NEW.state COLLATE BINARY IS NOT 'IDLE' OR NEW.epoch IS NOT 0
  OR NEW.current_batch_id IS NOT NULL OR NEW.next_command_claim_epoch IS NOT 1
  OR NEW.updated_at_ms IS NOT NEW.created_at_ms
BEGIN SELECT RAISE(ABORT, 'scope birth must be IDLE epoch zero with counter one'); END`),
  object("trigger", "route_scopes_no_replace", "route_scopes", `CREATE TRIGGER route_scopes_no_replace
BEFORE INSERT ON route_scopes
WHEN EXISTS (
  SELECT 1 FROM route_scopes AS existing
  WHERE existing.rowid IS NEW.rowid OR existing.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
    OR (NEW.scope_kind COLLATE BINARY IS 'SESSION_LAZY'
      AND existing.scope_kind COLLATE BINARY IS 'SESSION_LAZY'
      AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'scope occupied identity cannot be replaced'); END`),
  object("trigger", "route_scopes_storage_positive", "route_scopes", `CREATE TRIGGER route_scopes_storage_positive
AFTER INSERT ON route_scopes WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'scope private storage rowid must be positive'); END`),
  object("trigger", "route_scopes_identity_immutable", "route_scopes", `CREATE TRIGGER route_scopes_identity_immutable
BEFORE UPDATE ON route_scopes
WHEN NEW.rowid IS NOT OLD.rowid OR NEW.scope_id COLLATE BINARY IS NOT OLD.scope_id COLLATE BINARY
  OR NEW.scope_kind COLLATE BINARY IS NOT OLD.scope_kind COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'scope identity is immutable'); END`),
  object("trigger", "route_scopes_state_epoch_exact", "route_scopes", `CREATE TRIGGER route_scopes_state_epoch_exact
BEFORE UPDATE ON route_scopes
WHEN NOT (
  (NEW.state COLLATE BINARY IS OLD.state COLLATE BINARY AND NEW.epoch IS OLD.epoch
    AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
  OR (OLD.state COLLATE BINARY IS 'IDLE' AND NEW.state COLLATE BINARY IS 'PREPARING'
    AND OLD.epoch < 9223372036854775807 AND NEW.epoch IS OLD.epoch + 1
    AND OLD.current_batch_id IS NULL AND NEW.current_batch_id IS NOT NULL)
  OR (NEW.epoch IS OLD.epoch AND (
    (OLD.state COLLATE BINARY IS 'PREPARING' AND NEW.state COLLATE BINARY IS 'ACTIVE'
      AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
    OR (OLD.state COLLATE BINARY IS 'ACTIVE' AND NEW.state COLLATE BINARY IS 'DRAINING'
      AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
  ))
  OR (OLD.state COLLATE BINARY IN ('PREPARING', 'ACTIVE', 'DRAINING')
    AND NEW.state COLLATE BINARY IS 'IDLE' AND NEW.current_batch_id IS NULL
    AND OLD.epoch < 9223372036854775807 AND NEW.epoch IS OLD.epoch + 1)
)
BEGIN SELECT RAISE(ABORT, 'scope state epoch or batch transition is not exact'); END`),
  object("trigger", "route_scopes_claim_counter_monotonic", "route_scopes", `CREATE TRIGGER route_scopes_claim_counter_monotonic
BEFORE UPDATE ON route_scopes
WHEN NEW.next_command_claim_epoch IS NOT OLD.next_command_claim_epoch AND (
  OLD.scope_kind COLLATE BINARY IS NOT 'FLEET'
  OR NEW.next_command_claim_epoch <= OLD.next_command_claim_epoch
)
BEGIN SELECT RAISE(ABORT, 'scope claim counter cannot rewind or advance a Session scope'); END`),
  object("trigger", "route_scopes_time_monotonic", "route_scopes", `CREATE TRIGGER route_scopes_time_monotonic
BEFORE UPDATE ON route_scopes WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'scope timestamp cannot rewind'); END`),
  object("trigger", "route_scopes_retained", "route_scopes", `CREATE TRIGGER route_scopes_retained
BEFORE DELETE ON route_scopes
BEGIN SELECT RAISE(ABORT, 'scope authority is retained'); END`),
  object("trigger", "route_scopes_activation_batch", "route_scopes", `CREATE TRIGGER route_scopes_activation_batch
BEFORE UPDATE ON route_scopes
WHEN NEW.state IS 'ACTIVE' AND OLD.state IS NOT 'ACTIVE' AND NOT EXISTS (
  SELECT 1 FROM route_batches AS b WHERE b.batch_id IS NEW.current_batch_id
    AND b.scope_id IS NEW.scope_id AND b.scope_kind IS NEW.scope_kind AND b.scope_epoch IS NEW.epoch
    AND b.state IS 'ACTIVE'
)
BEGIN SELECT RAISE(ABORT, 'scope activation requires its complete active batch'); END`),
]);

// Full table declarations; coupled lifecycle/currentness/state guards remain annex work.
// Scope-command owns batch claim-link immutability/retention; rotate owns the two batch X guards.
const BATCH_OBJECTS = Object.freeze([
  object("table", "route_batches", "route_batches", `CREATE TABLE route_batches (
  batch_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (length(CAST(batch_id AS BLOB)) = 36 AND batch_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch > 0),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY')),
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count > 0),
  org_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  binding_id TEXT COLLATE BINARY,
  binding_digest TEXT COLLATE BINARY,
  binding_publication_epoch INTEGER CHECK (binding_publication_epoch IS NULL OR binding_publication_epoch > 0),
  batch_secret_hash BLOB NOT NULL CHECK (length(batch_secret_hash) = 32),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'DRAINING', 'RETIRED', 'SUPERSEDED', 'ABORTED')),
  prepare_expires_at_ms INTEGER NOT NULL CHECK (prepare_expires_at_ms > created_at_ms),
  route_ttl_ms INTEGER NOT NULL CHECK (route_ttl_ms > 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  activated_at_ms INTEGER CHECK (activated_at_ms IS NULL OR activated_at_ms >= created_at_ms),
  scope_claim_id TEXT COLLATE BINARY,
  scope_claim_epoch INTEGER CHECK (scope_claim_epoch IS NULL OR scope_claim_epoch > 0),
  scope_claim_kind TEXT COLLATE BINARY,
  scope_claim_shape TEXT COLLATE BINARY,
  scope_claim_child_ordinal INTEGER CHECK (scope_claim_child_ordinal IS NULL OR scope_claim_child_ordinal > 0),
  scope_claim_child_kind TEXT COLLATE BINARY,
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal > 0),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch > 0),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch > 0),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch > 0),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  UNIQUE (scope_id, scope_epoch),
  UNIQUE (scope_id, scope_kind, scope_epoch, batch_id),
  UNIQUE (org_id, agent_id, session_id, batch_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id),
  UNIQUE (batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind),
  FOREIGN KEY (scope_id, scope_kind)
    REFERENCES route_scopes(scope_id, scope_kind),
  FOREIGN KEY (scope_id, scope_kind, org_id, agent_id, session_id)
    REFERENCES route_scopes(scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (binding_id, binding_digest, binding_publication_epoch)
    REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, recovery_operation_id),
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, batch_id)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, child_authority_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (scope_kind = 'FLEET' AND batch_kind = 'FLEET'
      AND org_id IS NULL AND agent_id IS NULL AND session_id IS NULL
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL
      AND binding_id IS NOT NULL AND binding_digest IS NOT NULL AND binding_publication_epoch IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY'
      AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND declared_member_count = 1
      AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY'
      AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND declared_member_count = 1
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL)
  ),
  CHECK (
    (scope_kind = 'SESSION_LAZY' AND scope_claim_id IS NULL AND scope_claim_epoch IS NULL AND scope_claim_kind IS NULL AND scope_claim_shape IS NULL AND scope_claim_child_ordinal IS NULL AND scope_claim_child_kind IS NULL AND rotate_operation_id IS NULL AND rotate_step_ordinal IS NULL AND rotate_scope_claim_id IS NULL AND rotate_scope_claim_epoch IS NULL AND rotate_scope_id IS NULL AND rotate_scope_claim_kind IS NULL AND rotate_scope_claim_shape IS NULL AND rotate_immutable_request_digest IS NULL AND rotate_child_kind IS NULL AND rotate_child_authority_id IS NULL AND rotate_creator_executor_epoch IS NULL AND rotate_creator_deployment_epoch IS NULL AND rotate_immutable_child_digest IS NULL)
    OR (scope_kind = 'FLEET' AND scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL AND scope_claim_kind IS NOT NULL AND scope_claim_shape IS NOT NULL AND scope_claim_child_ordinal IS NOT NULL AND scope_claim_child_kind IS NOT NULL
      AND scope_claim_child_kind = 'STARTUP_BATCH' AND (
        (scope_claim_kind = 'UP' AND scope_claim_shape = 'UP_FROM_IDLE'
          AND scope_claim_child_ordinal = 1 AND rotate_operation_id IS NULL AND rotate_step_ordinal IS NULL AND rotate_scope_claim_id IS NULL AND rotate_scope_claim_epoch IS NULL AND rotate_scope_id IS NULL AND rotate_scope_claim_kind IS NULL AND rotate_scope_claim_shape IS NULL AND rotate_immutable_request_digest IS NULL AND rotate_child_kind IS NULL AND rotate_child_authority_id IS NULL AND rotate_creator_executor_epoch IS NULL AND rotate_creator_deployment_epoch IS NULL AND rotate_immutable_child_digest IS NULL)
        OR (scope_claim_kind = 'ROTATE' AND scope_claim_shape = 'ROTATE_ACTIVE'
          AND rotate_operation_id IS NOT NULL AND rotate_step_ordinal IS NOT NULL AND rotate_scope_claim_id IS NOT NULL AND rotate_scope_claim_epoch IS NOT NULL AND rotate_scope_id IS NOT NULL AND rotate_scope_claim_kind IS NOT NULL AND rotate_scope_claim_shape IS NOT NULL AND rotate_immutable_request_digest IS NOT NULL AND rotate_child_kind IS NOT NULL AND rotate_child_authority_id IS NOT NULL AND rotate_creator_executor_epoch IS NOT NULL AND rotate_creator_deployment_epoch IS NOT NULL AND rotate_immutable_child_digest IS NOT NULL
          AND rotate_scope_claim_id = scope_claim_id AND rotate_scope_claim_epoch = scope_claim_epoch
          AND rotate_scope_id = scope_id AND rotate_step_ordinal = scope_claim_child_ordinal)
      ))
  ),
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_BATCH'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(batch_id AS BLOB))
    )
) STRICT`),
  object("trigger", "route_batches_no_replace", "route_batches", `CREATE TRIGGER route_batches_no_replace
BEFORE INSERT ON route_batches
WHEN EXISTS (SELECT 1 FROM route_batches AS b WHERE b.rowid IS NEW.rowid
  OR b.batch_id IS NEW.batch_id OR (b.scope_id IS NEW.scope_id AND b.scope_epoch IS NEW.scope_epoch))
BEGIN SELECT RAISE(ABORT, 'batch occupied identity cannot be replaced'); END`),
  object("trigger", "route_batches_storage_positive", "route_batches", `CREATE TRIGGER route_batches_storage_positive
AFTER INSERT ON route_batches
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'batch private storage rowid must be positive'); END`),
  object("trigger", "route_batches_identity_immutable", "route_batches", `CREATE TRIGGER route_batches_identity_immutable
BEFORE UPDATE ON route_batches
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.declared_member_count IS NOT OLD.declared_member_count
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.binding_id IS NOT OLD.binding_id
  OR NEW.binding_digest IS NOT OLD.binding_digest
  OR NEW.binding_publication_epoch IS NOT OLD.binding_publication_epoch
  OR NEW.batch_secret_hash IS NOT OLD.batch_secret_hash
  OR NEW.prepare_expires_at_ms IS NOT OLD.prepare_expires_at_ms
  OR NEW.route_ttl_ms IS NOT OLD.route_ttl_ms
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'batch identity is immutable'); END`),
  object("trigger", "route_batches_birth_exact", "route_batches", `CREATE TRIGGER route_batches_birth_exact
BEFORE INSERT ON route_batches
WHEN NEW.state IS NOT 'PREPARED' OR NEW.activated_at_ms IS NOT NULL
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS s
    WHERE s.scope_id IS NEW.scope_id AND s.scope_kind IS NEW.scope_kind
      AND (
        (NEW.batch_kind IS 'SESSION_LAZY' AND s.state IS 'IDLE' AND s.current_batch_id IS NULL
          AND s.epoch < 9223372036854775807 AND NEW.scope_epoch IS s.epoch + 1)
        OR (NEW.batch_kind IN ('FLEET', 'FAILED_RECOVERY') AND s.state IS 'PREPARING'
          AND s.epoch IS NEW.scope_epoch AND s.current_batch_id IS NEW.batch_id)
      ))
  OR (SELECT count(*) FROM route_generations AS r WHERE r.batch_id IS NEW.batch_id) <> NEW.declared_member_count
  OR (SELECT coalesce(min(batch_member_ordinal), -1) FROM route_generations WHERE batch_id IS NEW.batch_id) <> 0
  OR (SELECT coalesce(max(batch_member_ordinal), -1) FROM route_generations WHERE batch_id IS NEW.batch_id) <> NEW.declared_member_count - 1
  OR EXISTS (SELECT 1 FROM route_generations AS r WHERE r.batch_id IS NEW.batch_id AND (
    r.scope_id IS NOT NEW.scope_id OR r.scope_kind IS NOT NEW.scope_kind OR r.scope_epoch IS NOT NEW.scope_epoch
    OR r.batch_kind IS NOT NEW.batch_kind OR r.state IS NOT 'PREPARED'
    OR r.session_lazy_startup_id IS NOT NEW.session_lazy_startup_id
    OR r.failed_recovery_operation_id IS NOT NEW.failed_recovery_operation_id
    OR r.binding_id IS NOT NEW.binding_id OR r.binding_digest IS NOT NEW.binding_digest
    OR r.binding_publication_epoch IS NOT NEW.binding_publication_epoch
    OR (NEW.scope_kind IS 'SESSION_LAZY' AND (r.org_id IS NOT NEW.org_id
      OR r.agent_id IS NOT NEW.agent_id OR r.session_id IS NOT NEW.session_id))
  ))
BEGIN SELECT RAISE(ABORT, 'batch birth requires the exact complete child-first member set'); END`),
  object("trigger", "route_batches_fleet_binding_exact", "route_batches", `CREATE TRIGGER route_batches_fleet_binding_exact
BEFORE INSERT ON route_batches
WHEN NEW.scope_kind IS 'FLEET' AND NOT EXISTS (
  SELECT 1 FROM fleet_deployment_bindings AS b JOIN platform_authority_state AS a ON a.singleton = 1
  WHERE b.binding_id IS NEW.binding_id AND b.binding_digest IS NEW.binding_digest
    AND b.publication_epoch IS NEW.binding_publication_epoch AND b.scope_id IS NEW.scope_id
    AND b.declared_member_count IS NEW.declared_member_count
    AND a.active_binding_id IS b.binding_id AND a.active_binding_digest IS b.binding_digest
    AND a.active_binding_publication_epoch IS b.publication_epoch
)
BEGIN SELECT RAISE(ABORT, 'Fleet batch requires the complete active binding'); END`),
  object("trigger", "route_batches_fleet_claim_current", "route_batches", `CREATE TRIGGER route_batches_fleet_claim_current
BEFORE INSERT ON route_batches
WHEN NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim(`AND c.claim_id IS NEW.scope_claim_id
      AND c.claim_epoch IS NEW.scope_claim_epoch AND c.kind IS NEW.scope_claim_kind
      AND c.claim_shape IS NEW.scope_claim_shape
      AND (c.kind IS 'UP' OR c.rotate_operation_id IS NEW.rotate_operation_id)`)}
BEGIN SELECT RAISE(ABORT, 'Fleet batch requires a current exact claim'); END`),
  object("trigger", "route_batches_activation_members", "route_batches", `CREATE TRIGGER route_batches_activation_members
BEFORE UPDATE ON route_batches
WHEN NEW.state IS 'ACTIVE' AND (
  OLD.state IS NOT 'PREPARED'
  OR NEW.activated_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.prepare_expires_at_ms < CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR (SELECT count(*) FROM route_generations WHERE batch_id IS NEW.batch_id) IS NOT NEW.declared_member_count
  OR EXISTS (SELECT 1 FROM route_generations AS g
    WHERE g.batch_id IS NEW.batch_id AND (g.state IS NOT 'ACTIVE' OR NOT EXISTS (
      SELECT 1 FROM prepared_route_startups AS startup
      JOIN platform_session_execution AS p ON p.org_id IS startup.org_id
        AND p.agent_id IS startup.agent_id AND p.session_id IS startup.session_id
      WHERE startup.route_id IS g.route_id AND startup.phase IS 'ACTIVE'
        AND startup.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
        AND p.lifecycle_state IS 'HOT' AND p.current_route_id IS g.route_id AND p.current_generation IS g.generation
    )))
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS scope WHERE scope.scope_id IS NEW.scope_id
    AND scope.scope_kind IS NEW.scope_kind AND scope.epoch IS NEW.scope_epoch
    AND scope.current_batch_id IS NEW.batch_id AND scope.state IS 'PREPARING')
  OR (NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim(`AND c.claim_id IS NEW.scope_claim_id
      AND c.claim_epoch IS NEW.scope_claim_epoch AND c.kind IS NEW.scope_claim_kind
      AND c.claim_shape IS NEW.scope_claim_shape`)})
)
BEGIN SELECT RAISE(ABORT, 'batch activation requires every current active member and startup'); END`),
]);

const GENERATION_OBJECTS = Object.freeze([
  object("table", "route_generations", "route_generations", `CREATE TABLE route_generations (
  route_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (length(CAST(route_id AS BLOB)) = 36 AND route_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation > 0),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_instance_id AS BLOB)) = 36 AND sandbox_instance_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  scope_kind TEXT COLLATE BINARY NOT NULL,
  batch_kind TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch > 0),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  binding_id TEXT COLLATE BINARY,
  binding_digest TEXT COLLATE BINARY,
  binding_publication_epoch INTEGER CHECK (binding_publication_epoch IS NULL OR binding_publication_epoch > 0),
  binding_member_ordinal INTEGER CHECK (binding_member_ordinal IS NULL OR binding_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY,
  sandbox_profile_digest TEXT COLLATE BINARY,
  host_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(host_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(host_id, char(0)) = 0),
  host_boot_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(host_boot_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(host_boot_id, char(0)) = 0),
  endpoint_ref TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(endpoint_ref AS BLOB)) BETWEEN 1 AND 1024 AND instr(endpoint_ref, char(0)) = 0),
  activation_secret_hash BLOB NOT NULL CHECK (length(activation_secret_hash) = 32),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('PREPARED', 'ACTIVE', 'DRAINING', 'RETIRED', 'FAILED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  published_at_ms INTEGER CHECK (published_at_ms IS NULL OR published_at_ms >= created_at_ms),
  retired_at_ms INTEGER CHECK (retired_at_ms IS NULL OR retired_at_ms >= created_at_ms),
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, route_id, generation),
  UNIQUE (org_id, agent_id, session_id, generation),
  UNIQUE (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id),
  UNIQUE (sandbox_instance_id),
  UNIQUE (host_id, host_boot_id, endpoint_ref),
  UNIQUE (batch_id, batch_member_ordinal),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (scope_id, scope_kind)
    REFERENCES route_scopes(scope_id, scope_kind),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (binding_id, binding_digest, binding_publication_epoch, binding_member_ordinal)
    REFERENCES fleet_deployment_binding_members(binding_id, binding_digest, publication_epoch, member_ordinal),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  CHECK (
    (scope_kind = 'FLEET' AND batch_kind = 'FLEET'
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NULL AND sandbox_profile_digest IS NULL
      AND binding_id IS NOT NULL AND binding_digest IS NOT NULL AND binding_publication_epoch IS NOT NULL AND binding_member_ordinal IS NOT NULL
      AND binding_member_ordinal = batch_member_ordinal)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY'
      AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND batch_member_ordinal = 0
      AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL AND binding_member_ordinal IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY'
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND batch_member_ordinal = 0
      AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL AND binding_member_ordinal IS NULL)
  )
) STRICT`),
  object("trigger", "route_generations_no_replace", "route_generations", `CREATE TRIGGER route_generations_no_replace
BEFORE INSERT ON route_generations
WHEN EXISTS (SELECT 1 FROM route_generations AS r WHERE r.rowid IS NEW.rowid
  OR r.route_id IS NEW.route_id OR r.sandbox_instance_id IS NEW.sandbox_instance_id
  OR (r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id AND r.generation IS NEW.generation)
  OR (r.host_id IS NEW.host_id AND r.host_boot_id IS NEW.host_boot_id AND r.endpoint_ref IS NEW.endpoint_ref)
  OR (r.batch_id IS NEW.batch_id AND r.batch_member_ordinal IS NEW.batch_member_ordinal))
BEGIN SELECT RAISE(ABORT, 'route occupied identity cannot be replaced'); END`),
  object("trigger", "route_generations_storage_positive", "route_generations", `CREATE TRIGGER route_generations_storage_positive
AFTER INSERT ON route_generations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'route private storage rowid must be positive'); END`),
  object("trigger", "route_generations_identity_immutable", "route_generations", `CREATE TRIGGER route_generations_identity_immutable
BEFORE UPDATE ON route_generations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.binding_id IS NOT OLD.binding_id
  OR NEW.binding_digest IS NOT OLD.binding_digest
  OR NEW.binding_publication_epoch IS NOT OLD.binding_publication_epoch
  OR NEW.binding_member_ordinal IS NOT OLD.binding_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.host_id IS NOT OLD.host_id
  OR NEW.host_boot_id IS NOT OLD.host_boot_id
  OR NEW.endpoint_ref IS NOT OLD.endpoint_ref
  OR NEW.activation_secret_hash IS NOT OLD.activation_secret_hash
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'route identity and admission evidence are immutable'); END`),
  object("trigger", "route_generations_retained", "route_generations", `CREATE TRIGGER route_generations_retained
BEFORE DELETE ON route_generations
BEGIN SELECT RAISE(ABORT, 'route generation is retained'); END`),
  object("trigger", "route_generations_birth_exact", "route_generations", `CREATE TRIGGER route_generations_birth_exact
BEFORE INSERT ON route_generations
WHEN NEW.state IS NOT 'PREPARED' OR NEW.published_at_ms IS NOT NULL OR NEW.retired_at_ms IS NOT NULL
  OR EXISTS (SELECT 1 FROM route_batches WHERE batch_id IS NEW.batch_id)
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS s WHERE s.scope_id IS NEW.scope_id
    AND s.scope_kind IS NEW.scope_kind AND (
      (NEW.batch_kind IS 'SESSION_LAZY' AND s.state IS 'IDLE' AND s.current_batch_id IS NULL
        AND s.epoch < 9223372036854775807 AND NEW.scope_epoch IS s.epoch + 1)
      OR (NEW.batch_kind IN ('FLEET', 'FAILED_RECOVERY') AND s.state IS 'PREPARING'
        AND s.epoch IS NEW.scope_epoch AND s.current_batch_id IS NEW.batch_id)
    )
    AND (NEW.scope_kind IS 'FLEET' OR (s.org_id IS NEW.org_id
      AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id)))
BEGIN SELECT RAISE(ABORT, 'route birth requires unsealed prepared batch authority'); END`),
  object("trigger", "route_generations_current_allocation", "route_generations", `CREATE TRIGGER route_generations_current_allocation
BEFORE INSERT ON route_generations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND p.next_generation IS NEW.generation
)
BEGIN SELECT RAISE(ABORT, 'route birth requires the current Session generation allocation'); END`),
  object("trigger", "route_generations_fleet_member_exact", "route_generations", `CREATE TRIGGER route_generations_fleet_member_exact
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind IS 'FLEET' AND NOT EXISTS (
  SELECT 1 FROM fleet_deployment_binding_members AS m
  WHERE m.binding_id IS NEW.binding_id AND m.binding_digest IS NEW.binding_digest
    AND m.publication_epoch IS NEW.binding_publication_epoch AND m.member_ordinal IS NEW.binding_member_ordinal
    AND m.org_id IS NEW.org_id AND m.agent_id IS NEW.agent_id AND m.session_id IS NEW.session_id
    AND m.config_version IS NEW.config_version AND m.configuration_digest IS NEW.configuration_digest
    AND m.resolved_bundle_digest IS NEW.resolved_bundle_digest
)
BEGIN SELECT RAISE(ABORT, 'Fleet route requires the exact derived Session and C member'); END`),
  object("trigger", "route_generations_profile_exact", "route_generations", `CREATE TRIGGER route_generations_profile_exact
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind IS 'SESSION_LAZY' AND NOT EXISTS (
  SELECT 1 FROM platform_authority_state AS a WHERE a.singleton = 1
    AND a.active_sandbox_profile_id IS NEW.sandbox_profile_id
    AND a.active_sandbox_profile_digest IS NEW.sandbox_profile_digest
)
BEGIN SELECT RAISE(ABORT, 'Session route requires the selected deployment profile'); END`),
  object("trigger", "route_generations_product_current", "route_generations", `CREATE TRIGGER route_generations_product_current
BEFORE INSERT ON route_generations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_sessions AS s
  JOIN platform_agents AS agent ON agent.org_id IS s.org_id AND agent.agent_id IS s.agent_id
  JOIN platform_agent_config_versions AS configuration ON configuration.org_id IS agent.org_id
    AND configuration.agent_id IS agent.agent_id AND configuration.config_version IS agent.current_config_version
  JOIN platform_authority_state AS authority ON authority.singleton = 1
  WHERE s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id
    AND s.status IS 'ACTIVE' AND agent.status IS 'ACTIVE'
    AND configuration.config_version IS NEW.config_version
    AND configuration.configuration_digest IS NEW.configuration_digest
    AND configuration.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND authority.deployment_epoch IS NEW.deployment_epoch
)
BEGIN SELECT RAISE(ABORT, 'route birth requires current product C and deployment'); END`),
  object("trigger", "route_generations_fleet_claim_current", "route_generations", `CREATE TRIGGER route_generations_fleet_claim_current
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim("")}
BEGIN SELECT RAISE(ABORT, 'Fleet route requires a current claim for this batch'); END`),
  object("trigger", "route_generations_activation_startup", "route_generations", `CREATE TRIGGER route_generations_activation_startup
BEFORE UPDATE ON route_generations
WHEN NEW.state IS 'ACTIVE' AND (
  OLD.state IS NOT 'PREPARED' OR NEW.retired_at_ms IS NOT NULL
  OR NEW.published_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NOT EXISTS (
    SELECT 1 FROM prepared_route_startups AS startup
    JOIN route_batches AS b ON b.batch_id IS startup.batch_id
    JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
    JOIN platform_session_execution AS p ON p.org_id IS startup.org_id
      AND p.agent_id IS startup.agent_id AND p.session_id IS startup.session_id
    JOIN platform_authority_state AS a ON a.singleton = 1
    JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
    JOIN platform_sessions AS session ON session.org_id IS p.org_id AND session.agent_id IS p.agent_id AND session.session_id IS p.session_id
    WHERE startup.route_id IS NEW.route_id AND startup.phase IS 'HEALTHY'
      AND startup.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND b.state IS 'PREPARED' AND b.prepare_expires_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND scope.state IS 'PREPARING' AND scope.current_batch_id IS b.batch_id AND scope.epoch IS b.scope_epoch
      AND p.lifecycle_state IS 'RESTORING' AND p.prepared_route_id IS NEW.route_id
      AND a.deployment_epoch IS NEW.deployment_epoch
      AND agent.status IS 'ACTIVE' AND session.status IS 'ACTIVE' AND agent.current_config_version IS NEW.config_version
  )
  OR (NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim("")})
)
BEGIN SELECT RAISE(ABORT, 'route activation requires its current healthy startup and prepared Session'); END`),
]);

export const SESSION_ROUTE_V12_SCHEMA_OBJECTS: readonly SessionRouteSchemaObjectV12[] =
  Object.freeze([...SCOPE_OBJECTS, ...BATCH_OBJECTS, ...GENERATION_OBJECTS]);
export const SESSION_ROUTE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-route-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_ROUTE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-authority-v12-cross-guards.ts (complete)

Source SHA-256: 47ce8910b672ddac36733b590268509b66a5b65807b40d76686f5263d6590d83

~~~~text
/**
 * Isolated cross-owner declaration draft. This owner emits no tables or operational methods.
 * The B1 late guard complements, never replaces, frozen R object 089. Remaining cross-owner
 * lifecycle/purpose/candidate guards must join the complete Stage-4 annex before application.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export const SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS = Object.freeze([
  Object.freeze({type:"trigger" as const,name:"web_session_bindings_b1_genesis_authority_complete",table:"web_session_bindings",sql:`CREATE TRIGGER web_session_bindings_b1_genesis_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1 FROM web_registry_write_operations AS operation
  JOIN platform_sessions AS session
    ON session.org_id = operation.org_id AND session.agent_id = operation.agent_id
      AND session.session_id = operation.session_id
  JOIN platform_session_transcript_versions AS transcript
    ON transcript.org_id = session.org_id AND transcript.agent_id = session.agent_id
      AND transcript.session_id = session.session_id AND transcript.transcript_version = 0
  JOIN platform_session_workspace_versions AS workspace
    ON workspace.org_id = session.org_id AND workspace.agent_id = session.agent_id
      AND workspace.session_id = session.session_id AND workspace.workspace_version = 0
  JOIN platform_session_execution AS execution
    ON execution.org_id = session.org_id AND execution.agent_id = session.agent_id
      AND execution.session_id = session.session_id
  JOIN route_scopes AS scope
    ON scope.org_id = session.org_id AND scope.agent_id = session.agent_id
      AND scope.session_id = session.session_id AND scope.scope_kind = 'SESSION_LAZY'
  JOIN platform_workspace_generation_allocators AS allocator
    ON allocator.org_id = session.org_id AND allocator.agent_id = session.agent_id
      AND allocator.session_id = session.session_id
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id = operation.audit_event_id
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.authorizing_action = 'SESSION_CREATE' AND operation.fact_kind = 'SESSION_BINDING'
    AND session.status = 'ACTIVE'
    AND session.created_by_actor_assertion_id = operation.assertion_id
    AND session.created_by_actor_id = operation.actor_id
    AND session.created_trace_id = operation.trace_id AND session.created_at_ms = operation.committed_at_ms
    AND session.created_config_version = operation.config_version
    AND session.created_configuration_digest = operation.configuration_digest
    AND session.created_resolved_bundle_digest = operation.resolved_bundle_digest
    AND transcript.committed_transcript_head IS NULL AND transcript.publication_mutation_id IS NULL
    AND workspace.workspace_manifest_id IS NULL AND workspace.workspace_state = 'ABSENT'
    AND workspace.publication_mutation_id IS NULL
    AND execution.lifecycle_state = 'NEW' AND execution.admission_state = 'OPEN'
    AND execution.prepared_route_id IS NULL AND execution.current_route_id IS NULL
    AND execution.current_generation IS NULL AND execution.next_generation = 1
    AND execution.last_lifecycle_reconciliation_id IS NULL
    AND execution.current_turn_id IS NULL AND execution.current_admin_operation_id IS NULL
    AND execution.committed_transcript_head IS NULL AND execution.transcript_version = 0
    AND execution.workspace_manifest_id IS NULL AND execution.workspace_version = 0
    AND execution.cwd = '/workspace' AND execution.agent_env_json = '{}' AND execution.row_version = 0
    AND typeof(execution.updated_at_ms) = 'integer' AND execution.updated_at_ms >= 0
    AND scope.scope_id = 'session-lazy:' || hex(CAST(session.org_id AS BLOB)) || ':' ||
      hex(CAST(session.agent_id AS BLOB)) || ':' || hex(CAST(session.session_id AS BLOB))
    AND scope.state = 'IDLE' AND scope.epoch = 0 AND scope.current_batch_id IS NULL
    AND scope.next_command_claim_epoch = 1
    AND scope.created_at_ms = operation.committed_at_ms AND scope.updated_at_ms = scope.created_at_ms
    AND allocator.next_manifest_generation = 1 AND allocator.created_at_ms = operation.committed_at_ms
    AND audit.audit_action = 'SESSION_CREATED' AND audit.write_operation_id = operation.operation_id
    AND audit.org_id = session.org_id AND audit.agent_id = session.agent_id AND audit.session_id = session.session_id
    AND audit.application_id = operation.application_id AND audit.installation_id = operation.installation_id
    AND audit.conversation_id = operation.conversation_id
    AND audit.actor_assertion_id = session.created_by_actor_assertion_id AND audit.actor_id = session.created_by_actor_id
    AND audit.trace_id = session.created_trace_id AND audit.created_at_ms = operation.committed_at_ms
    AND audit.executor_service_principal_id = operation.executor_service_principal_id
    AND audit.config_version = session.created_config_version
    AND audit.configuration_digest = session.created_configuration_digest
    AND audit.resolved_bundle_digest = session.created_resolved_bundle_digest
)
BEGIN SELECT RAISE(ABORT, 'B1 genesis authority graph is incomplete'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_prepared_route_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_prepared_route_exact
BEFORE UPDATE ON platform_session_execution
WHEN NEW.prepared_route_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
    AND g.route_id IS NEW.prepared_route_id AND g.state IS 'PREPARED' AND g.generation < NEW.next_generation
)
BEGIN SELECT RAISE(ABORT, 'prepared pointer requires its allocated PREPARED route'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_current_route_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_current_route_exact
BEFORE UPDATE ON platform_session_execution
WHEN NEW.current_route_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
    AND g.route_id IS NEW.current_route_id AND g.generation IS NEW.current_generation
    AND (g.state IS 'ACTIVE' OR (g.state IS 'DRAINING'
      AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation))
)
BEGIN SELECT RAISE(ABORT, 'current pointer requires its live exact route'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_generations_selected_state",table:"route_generations",sql:`CREATE TRIGGER route_generations_selected_state
BEFORE UPDATE ON route_generations
WHEN EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND ((p.current_route_id IS NEW.route_id AND NEW.state NOT IN ('ACTIVE', 'DRAINING'))
      OR (p.prepared_route_id IS NEW.route_id AND NEW.state NOT IN ('PREPARED', 'ACTIVE')))
)
BEGIN SELECT RAISE(ABORT, 'selected route cannot lose its live state'); END`}),
]);

export const SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT: PublicationFragment = Object.freeze({
  name:"session-authority-v12-cross-guards",
  install(sql:PublicationMutationSql):void {
    for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)sql.execute(object.sql);
  },
});
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-execution-v12-schema.ts (complete)

Source SHA-256: 953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470

~~~~text
/**
 * Markerless authority-v12 Session-execution seam.
 *
 * This fragment owns only the exact Session authority row and its local
 * structural guards. Parent authority tables, cross-authority late guards,
 * seeds, markers, the global manifest, and the production initializer belong
 * to later publication fragments.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionExecutionV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export const SESSION_EXECUTION_V12_SCHEMA_LIMITS = Object.freeze({
  cwdBytes: 4_096,
  agentEnvJsonBytes: 65_536,
  agentEnvEntries: 256,
});

export const SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL =
  "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

function schemaObject(
  type: SessionExecutionV12SchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): SessionExecutionV12SchemaObject {
  return Object.freeze({ type, name, table, sql });
}

const safeAgentEnvJsonSql = (reference: "NEW" | "agent_env_json"): string => {
  const value = reference === "NEW" ? "NEW.agent_env_json" : reference;
  return `CASE
    WHEN json_valid(${value})
      THEN CASE WHEN json_type(${value}) = 'object' THEN ${value} ELSE '{}' END
    ELSE '{}'
  END`;
};

const isAgentEnvJsonObjectSql = (reference: "NEW" | "agent_env_json"): string => {
  const value = reference === "NEW" ? "NEW.agent_env_json" : reference;
  return `CASE
    WHEN json_valid(${value}) THEN json_type(${value}) = 'object'
    ELSE 0
  END`;
};

const changedText = (column: string): string =>
  `CAST(NEW.${column} AS BLOB) IS NOT CAST(OLD.${column} AS BLOB)`;
const sameText = (column: string): string =>
  `CAST(NEW.${column} AS BLOB) IS CAST(OLD.${column} AS BLOB)`;
const changedInteger = (column: string): string => `NEW.${column} IS NOT OLD.${column}`;
const sameInteger = (column: string): string => `NEW.${column} IS OLD.${column}`;

const PAYLOAD_COMPARISONS = Object.freeze([
  ["lifecycle_state", "text"],
  ["prepared_route_id", "text"],
  ["current_route_id", "text"],
  ["current_generation", "integer"],
  ["next_generation", "integer"],
  ["admission_state", "text"],
  ["last_lifecycle_reconciliation_id", "text"],
  ["current_turn_id", "text"],
  ["current_admin_operation_id", "text"],
  ["committed_transcript_head", "text"],
  ["transcript_version", "integer"],
  ["workspace_manifest_id", "text"],
  ["workspace_version", "integer"],
  ["cwd", "text"],
  ["agent_env_json", "text"],
] as const);

const payloadUnchangedSql = PAYLOAD_COMPARISONS.map(([column, type]) =>
  type === "text" ? sameText(column) : sameInteger(column)
).join("\n      AND ");

const payloadChangedSql = PAYLOAD_COMPARISONS.map(([column, type]) =>
  type === "text" ? changedText(column) : changedInteger(column)
).join("\n      OR ");

const safeNewAgentEnvJson = safeAgentEnvJsonSql("NEW");
const selectedTranscriptProofMatchesNewSql = `EXISTS (
    SELECT 1
    FROM platform_session_transcript_versions AS proof
    WHERE proof.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND proof.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND proof.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND proof.transcript_version IS NEW.transcript_version
      AND proof.committed_transcript_head COLLATE BINARY
            IS NEW.committed_transcript_head COLLATE BINARY
  )`;
const selectedWorkspaceProofMatchesNewSql = `EXISTS (
    SELECT 1
    FROM platform_session_workspace_versions AS proof
    WHERE proof.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND proof.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND proof.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND proof.workspace_version IS NEW.workspace_version
      AND proof.workspace_manifest_id COLLATE BINARY
            IS NEW.workspace_manifest_id COLLATE BINARY
  )`;

const TABLE_OBJECTS: readonly SessionExecutionV12SchemaObject[] = Object.freeze([
  schemaObject(
    "table",
    "platform_session_execution",
    "platform_session_execution",
    `CREATE TABLE platform_session_execution (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (
    lifecycle_state IN ('NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED')
  ),
  prepared_route_id TEXT COLLATE BINARY,
  current_route_id TEXT COLLATE BINARY,
  current_generation INTEGER,
  next_generation INTEGER NOT NULL CHECK (next_generation > 0),
  admission_state TEXT COLLATE BINARY NOT NULL CHECK (admission_state IN ('OPEN', 'DRAINING')),
  last_lifecycle_reconciliation_id TEXT COLLATE BINARY,
  current_turn_id TEXT COLLATE BINARY,
  current_admin_operation_id TEXT COLLATE BINARY,
  committed_transcript_head TEXT COLLATE BINARY,
  transcript_version INTEGER NOT NULL CHECK (transcript_version >= 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_version INTEGER NOT NULL CHECK (workspace_version >= 0),
  cwd TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(cwd) = 'text'
    AND length(CAST(cwd AS BLOB)) BETWEEN 1 AND ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes}
    AND instr(cwd, char(0)) = 0
    AND (
      cwd = '/workspace'
      OR (
        substr(cwd, 1, 11) = '/workspace/'
        AND substr(cwd, -1) <> '/'
        AND instr(cwd, '//') = 0
        AND instr(cwd, '/./') = 0
        AND instr(cwd, '/../') = 0
        AND substr(cwd, -2) <> '/.'
        AND substr(cwd, -3) <> '/..'
      )
    )
  ),
  agent_env_json TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(agent_env_json) = 'text'
    AND length(CAST(agent_env_json AS BLOB)) BETWEEN 2 AND ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes}
    AND instr(agent_env_json, char(0)) = 0
    AND json_valid(agent_env_json)
    AND ${isAgentEnvJsonObjectSql("agent_env_json")}
  ),
  row_version INTEGER NOT NULL CHECK (row_version >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, prepared_route_id)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, current_route_id, current_generation)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation),
  FOREIGN KEY (org_id, agent_id, session_id, current_turn_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, current_admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, transcript_version)
    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),
  FOREIGN KEY (org_id, agent_id, session_id, transcript_version, committed_transcript_head)
    REFERENCES platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_version, workspace_manifest_id)
    REFERENCES platform_session_workspace_versions(
      org_id, agent_id, session_id, workspace_version, workspace_manifest_id
    ),
  FOREIGN KEY (org_id, agent_id, session_id, last_lifecycle_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(
      org_id, agent_id, session_id, reconciliation_id
    ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (
      lifecycle_state IN ('NEW', 'WARM', 'COLD', 'EXPIRED', 'FAILED')
      AND prepared_route_id IS NULL
      AND current_route_id IS NULL
      AND current_generation IS NULL
    )
    OR (
      lifecycle_state = 'RESTORING'
      AND prepared_route_id IS NOT NULL
      AND current_route_id IS NULL
      AND current_generation IS NULL
    )
    OR (
      lifecycle_state IN ('HOT', 'CAPTURING')
      AND prepared_route_id IS NULL
      AND current_route_id IS NOT NULL
      AND current_generation IS NOT NULL
      AND current_generation > 0
    )
  ),
  CHECK (
    prepared_route_id IS NULL
    OR current_route_id IS NULL
    OR CAST(prepared_route_id AS BLOB) <> CAST(current_route_id AS BLOB)
  ),
  CHECK (current_generation IS NULL OR next_generation > current_generation),
  CHECK (current_turn_id IS NULL OR current_admin_operation_id IS NULL),
  CHECK (
    admission_state = 'OPEN'
    OR (admission_state = 'DRAINING' AND current_turn_id IS NULL AND current_admin_operation_id IS NOT NULL)
  ),
  CHECK (lifecycle_state <> 'FAILED' OR last_lifecycle_reconciliation_id IS NOT NULL),
  CHECK (
    (transcript_version = 0 AND committed_transcript_head IS NULL)
    OR (transcript_version > 0 AND committed_transcript_head IS NOT NULL)
  ),
  CHECK (workspace_version > 0 OR workspace_manifest_id IS NULL)
) STRICT, WITHOUT ROWID`,
  ),
]);

const TRIGGER_OBJECTS: readonly SessionExecutionV12SchemaObject[] = Object.freeze([
  schemaObject(
    "trigger",
    "platform_session_execution_birth_shape",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_birth_shape
BEFORE INSERT ON platform_session_execution
WHEN NOT (
  NEW.lifecycle_state COLLATE BINARY IS 'NEW'
  AND NEW.prepared_route_id IS NULL
  AND NEW.current_route_id IS NULL
  AND NEW.current_generation IS NULL
  AND NEW.next_generation IS 1
  AND NEW.admission_state COLLATE BINARY IS 'OPEN'
  AND NEW.last_lifecycle_reconciliation_id IS NULL
  AND NEW.current_turn_id IS NULL
  AND NEW.current_admin_operation_id IS NULL
  AND NEW.committed_transcript_head IS NULL
  AND NEW.transcript_version IS 0
  AND ${selectedTranscriptProofMatchesNewSql}
  AND NEW.workspace_manifest_id IS NULL
  AND NEW.workspace_version IS 0
  AND ${selectedWorkspaceProofMatchesNewSql}
  AND NEW.cwd COLLATE BINARY IS '/workspace'
  AND NEW.agent_env_json COLLATE BINARY IS '{}'
  AND NEW.row_version IS 0
  AND NEW.updated_at_ms IS ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution birth shape mismatch');
END`,
  ),

  schemaObject(
    "trigger",
    "platform_session_execution_update_shape",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_update_shape
BEFORE UPDATE ON platform_session_execution
WHEN NOT (
  ${sameText("org_id")}
  AND ${sameText("agent_id")}
  AND ${sameText("session_id")}
  AND ${selectedTranscriptProofMatchesNewSql}
  AND ${selectedWorkspaceProofMatchesNewSql}
  AND NEW.next_generation >= OLD.next_generation
  AND NEW.transcript_version >= OLD.transcript_version
  AND NEW.workspace_version >= OLD.workspace_version
  AND (
    (
      (
        (
          OLD.lifecycle_state COLLATE BINARY IS 'RESTORING'
          AND NEW.lifecycle_state COLLATE BINARY IS 'FAILED'
        )
        OR (
          OLD.lifecycle_state COLLATE BINARY IS 'FAILED'
          AND NEW.lifecycle_state COLLATE BINARY IS 'RESTORING'
        )
      )
      AND NEW.last_lifecycle_reconciliation_id IS NOT NULL
      AND ${changedText("last_lifecycle_reconciliation_id")}
    )
    OR (
      (OLD.lifecycle_state COLLATE BINARY IS 'FAILED')
        IS (NEW.lifecycle_state COLLATE BINARY IS 'FAILED')
      AND ${sameText("last_lifecycle_reconciliation_id")}
    )
  )
  AND CASE
    WHEN ${sameText("agent_env_json")} THEN 1
    WHEN typeof(NEW.agent_env_json) <> 'text'
      OR length(CAST(NEW.agent_env_json AS BLOB)) NOT BETWEEN 2
        AND ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes}
      OR instr(NEW.agent_env_json, char(0)) <> 0
      THEN 0
    ELSE (
      ${isAgentEnvJsonObjectSql("NEW")}
      AND (SELECT COUNT(*) FROM json_each(${safeNewAgentEnvJson})) <= ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries}
      AND NOT EXISTS (
        SELECT 1
        FROM json_each(${safeNewAgentEnvJson}) AS item
        WHERE item.type COLLATE BINARY IS NOT 'text'
          OR item.key IS NULL
          OR instr(item.key, char(0)) <> 0
          OR item.value IS NULL
          OR instr(item.value, char(0)) <> 0
          OR substr(item.key, 1, 1) NOT GLOB '[A-Za-z_]'
          OR substr(item.key, 2) GLOB '*[^A-Za-z0-9_]*'
      )
      AND (
        SELECT COUNT(*) = COUNT(DISTINCT CAST(item.key AS BLOB))
        FROM json_each(${safeNewAgentEnvJson}) AS item
      )
    )
  END
  AND (
    (
      ${payloadUnchangedSql}
      AND NEW.row_version IS OLD.row_version
      AND NEW.updated_at_ms IS OLD.updated_at_ms
    )
    OR (
      (
        ${payloadChangedSql}
      )
      AND OLD.row_version < 9223372036854775807
      AND NEW.row_version IS OLD.row_version + 1
      AND NEW.updated_at_ms IS max(
        OLD.updated_at_ms,
        ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
      )
    )
  )
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution update shape mismatch');
END`,
  ),

  schemaObject(
    "trigger",
    "platform_session_execution_no_replace",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_no_replace
BEFORE INSERT ON platform_session_execution
WHEN EXISTS (
  SELECT 1
  FROM platform_session_execution
  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution cannot be replaced');
END`,
  ),

  schemaObject(
    "trigger",
    "platform_session_execution_retained",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_retained
BEFORE DELETE ON platform_session_execution
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution is retained');
END`,
  ),
]);

export const SESSION_EXECUTION_V12_SCHEMA_OBJECTS: readonly SessionExecutionV12SchemaObject[] =
  Object.freeze([...TABLE_OBJECTS, ...TRIGGER_OBJECTS]);

export const SESSION_EXECUTION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-execution-v12-schema",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_EXECUTION_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export class SessionExecutionV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SessionExecutionV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
}

function schemaScopeQuery(schemaTable: "sqlite_schema" | "sqlite_temp_schema"): {
  readonly sql: string;
  readonly bindings: readonly string[];
} {
  const names = SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map((object) => object.name);
  const placeholders = names.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE = 'platform_session_execution'
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: names,
  };
}

/**
 * Assert the exact local seam during its installation phase.
 *
 * Run this before later fragments attach cross-authority triggers. The final
 * global manifest, not this assertion, closes a completed database.
 */
export function assertSessionExecutionV12Schema(read: PublicationReadSql): void {
  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map((object) => [object.name.toLowerCase(), object]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new SessionExecutionV12SchemaError(
        `unexpected Session-execution-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new SessionExecutionV12SchemaError(
        `duplicate Session-execution-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new SessionExecutionV12SchemaError(
        `Session-execution-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = SESSION_EXECUTION_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new SessionExecutionV12SchemaError(
      `missing Session-execution-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temp = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temp.length > 0) {
    throw new SessionExecutionV12SchemaError(
      `TEMP schema shadows Session-execution-v12 ownership: ${temp.map((row) => row.name).join(", ")}`,
    );
  }
}

if (TABLE_OBJECTS.length !== 1 || TRIGGER_OBJECTS.length !== 4 || SESSION_EXECUTION_V12_SCHEMA_OBJECTS.length !== 5) {
  throw new Error("Session-execution-v12 manifest must contain exactly 1 table and 4 triggers");
}
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts (complete)

Source SHA-256: 52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc

~~~~text
/**
 * Markerless authority-v12 Session proof-ledger fragment.
 *
 * This fragment owns only the retained Transcript and Workspace version-proof
 * ledgers and their local row-level append-only guards. Proof-birth authority, parent
 * history tables, Session selector guards, the global manifest, and the
 * production initializer belong to later publication fragments.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionProofLedgerV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

interface SessionProofLedgerV12TableObject extends SessionProofLedgerV12SchemaObject {
  readonly type: "table";
}

interface SessionProofLedgerV12TriggerObject extends SessionProofLedgerV12SchemaObject {
  readonly type: "trigger";
}

function schemaObject<const Type extends SessionProofLedgerV12SchemaObject["type"]>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<SessionProofLedgerV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const TRANSCRIPT_TABLE = schemaObject(
  "table",
  "platform_session_transcript_versions",
  "platform_session_transcript_versions",
  `CREATE TABLE platform_session_transcript_versions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  transcript_version INTEGER NOT NULL CHECK (transcript_version >= 0),
  committed_transcript_head TEXT COLLATE BINARY,
  publication_mutation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, transcript_version),
  UNIQUE (
    org_id, agent_id, session_id, transcript_version, committed_transcript_head
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, publication_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, committed_transcript_head)
    REFERENCES platform_transcript_entries(org_id, agent_id, session_id, entry_id),
  CHECK (
    (
      transcript_version = 0
      AND committed_transcript_head IS NULL
      AND publication_mutation_id IS NULL
    )
    OR (
      transcript_version > 0
      AND committed_transcript_head IS NOT NULL
      AND publication_mutation_id IS NOT NULL
    )
  )
) STRICT, WITHOUT ROWID`,
);

const TRANSCRIPT_IMMUTABLE = schemaObject(
  "trigger",
  "platform_session_transcript_version_immutable",
  "platform_session_transcript_versions",
  `CREATE TRIGGER platform_session_transcript_version_immutable
BEFORE UPDATE ON platform_session_transcript_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Transcript versions are immutable');
END`,
);

const TRANSCRIPT_RETAINED = schemaObject(
  "trigger",
  "platform_session_transcript_version_retained",
  "platform_session_transcript_versions",
  `CREATE TRIGGER platform_session_transcript_version_retained
BEFORE DELETE ON platform_session_transcript_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Transcript versions are retained');
END`,
);

const TRANSCRIPT_NO_REPLACE = schemaObject(
  "trigger",
  "platform_session_transcript_version_no_replace",
  "platform_session_transcript_versions",
  `CREATE TRIGGER platform_session_transcript_version_no_replace
BEFORE INSERT ON platform_session_transcript_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_session_transcript_versions
  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND transcript_version = NEW.transcript_version
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session Transcript versions cannot be replaced');
END`,
);

const WORKSPACE_TABLE = schemaObject(
  "table",
  "platform_session_workspace_versions",
  "platform_session_workspace_versions",
  `CREATE TABLE platform_session_workspace_versions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  workspace_version INTEGER NOT NULL CHECK (workspace_version >= 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_state TEXT COLLATE BINARY NOT NULL,
  publication_mutation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, workspace_version),
  UNIQUE (
    org_id, agent_id, session_id, workspace_version, workspace_manifest_id
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, publication_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_manifest_id)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_id),
  CHECK (
    (
      workspace_version = 0
      AND workspace_manifest_id IS NULL
      AND workspace_state = 'ABSENT'
      AND publication_mutation_id IS NULL
    )
    OR (
      workspace_version > 0
      AND publication_mutation_id IS NOT NULL
      AND (
        (workspace_state = 'PRESENT' AND workspace_manifest_id IS NOT NULL)
        OR (
          workspace_state IN ('ABSENT', 'EXPIRED')
          AND workspace_manifest_id IS NULL
        )
      )
    )
  )
) STRICT, WITHOUT ROWID`,
);

const WORKSPACE_IMMUTABLE = schemaObject(
  "trigger",
  "platform_session_workspace_version_immutable",
  "platform_session_workspace_versions",
  `CREATE TRIGGER platform_session_workspace_version_immutable
BEFORE UPDATE ON platform_session_workspace_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Workspace versions are immutable');
END`,
);

const WORKSPACE_RETAINED = schemaObject(
  "trigger",
  "platform_session_workspace_version_retained",
  "platform_session_workspace_versions",
  `CREATE TRIGGER platform_session_workspace_version_retained
BEFORE DELETE ON platform_session_workspace_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Workspace versions are retained');
END`,
);

const WORKSPACE_NO_REPLACE = schemaObject(
  "trigger",
  "platform_session_workspace_version_no_replace",
  "platform_session_workspace_versions",
  `CREATE TRIGGER platform_session_workspace_version_no_replace
BEFORE INSERT ON platform_session_workspace_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_session_workspace_versions
  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND workspace_version = NEW.workspace_version
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session Workspace versions cannot be replaced');
END`,
);

type SessionProofLedgerV12ObjectInventory = readonly [
  SessionProofLedgerV12TableObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TableObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
];

export const SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS = Object.freeze([
  TRANSCRIPT_TABLE,
  TRANSCRIPT_IMMUTABLE,
  TRANSCRIPT_RETAINED,
  TRANSCRIPT_NO_REPLACE,
  WORKSPACE_TABLE,
  WORKSPACE_IMMUTABLE,
  WORKSPACE_RETAINED,
  WORKSPACE_NO_REPLACE,
]) satisfies SessionProofLedgerV12ObjectInventory;

export const SESSION_PROOF_LEDGER_V12_TABLE_NAMES: readonly string[] = Object.freeze([
  TRANSCRIPT_TABLE.name,
  WORKSPACE_TABLE.name,
]);

export const SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-proof-ledger-v12-schema",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export class SessionProofLedgerV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SessionProofLedgerV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
}

function schemaScopeQuery(schemaTable: "sqlite_schema" | "sqlite_temp_schema"): {
  readonly sql: string;
  readonly bindings: readonly string[];
} {
  const names = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map((object) => object.name);
  const tables = SESSION_PROOF_LEDGER_V12_TABLE_NAMES;
  const placeholders = (values: readonly string[]): string => values.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders(names)})
    OR tbl_name COLLATE NOCASE IN (${placeholders(tables)})
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, ...tables],
  };
}

/**
 * Assert the structurally exact proof-ledger manifest during its installation phase.
 * The installer owns creation order and tests pin its stored SQL bytes; this
 * assertion compares the completed local set using normalized SQL structure.
 *
 * Run this before later fragments attach proof-birth or other cross-authority
 * triggers to either ledger. The final global manifest, not this assertion,
 * closes a completed database.
 */
export function assertSessionProofLedgerV12Schema(read: PublicationReadSql): void {
  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new SessionProofLedgerV12SchemaError(
        `unexpected Session-proof-ledger-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new SessionProofLedgerV12SchemaError(
        `duplicate Session-proof-ledger-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new SessionProofLedgerV12SchemaError(
        `Session-proof-ledger-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new SessionProofLedgerV12SchemaError(
      `missing Session-proof-ledger-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temp = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temp.length > 0) {
    throw new SessionProofLedgerV12SchemaError(
      `TEMP schema shadows Session-proof-ledger-v12 ownership: ${temp.map((row) => row.name).join(", ")}`,
    );
  }
}
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts (complete)

Source SHA-256: f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab

~~~~text
/**
 * Markerless authority-v12 ordinary Admin mutation-purpose seam.
 *
 * This fragment owns only the retained parent-first carrier selected by
 * Decision #48 and its four local guards. The mutation-root reverse XOR,
 * purpose-specific finalizers, writers, markers, and the global manifest are
 * deliberately owned by later publication fragments.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import { bareSha256CheckSql } from "./registry-v7-schema-primitives.ts";

export interface OrdinaryAdminMutationPurposesV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

interface OrdinaryAdminMutationPurposesV12TableObject
  extends OrdinaryAdminMutationPurposesV12SchemaObject {
  readonly type: "table";
}

interface OrdinaryAdminMutationPurposesV12TriggerObject
  extends OrdinaryAdminMutationPurposesV12SchemaObject {
  readonly type: "trigger";
}

function schemaObject<
  const Type extends OrdinaryAdminMutationPurposesV12SchemaObject["type"],
>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<OrdinaryAdminMutationPurposesV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const TABLE_NAME = "platform_ordinary_admin_mutation_purposes";

const TABLE = schemaObject(
  "table",
  TABLE_NAME,
  TABLE_NAME,
  `CREATE TABLE platform_ordinary_admin_mutation_purposes (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(admin_operation_id) = 'text'
    AND length(CAST(admin_operation_id AS BLOB)) = 36
    AND instr(admin_operation_id, char(0)) = 0
    AND substr(admin_operation_id, 9, 1) = '-'
    AND substr(admin_operation_id, 14, 1) = '-'
    AND substr(admin_operation_id, 15, 1) = '4'
    AND substr(admin_operation_id, 19, 1) = '-'
    AND substr(admin_operation_id, 20, 1) IN ('8', '9', 'a', 'b')
    AND substr(admin_operation_id, 24, 1) = '-'
    AND length(CAST(replace(admin_operation_id, '-', '') AS BLOB)) = 32
    AND replace(admin_operation_id, '-', '') NOT GLOB '*[^0-9a-f]*'
  ),
  purpose TEXT COLLATE BINARY NOT NULL CHECK (
    purpose IN (
      'CONFIG_RELOAD', 'COMPACTION', 'RESUME_EVENT', 'HIBERNATE',
      'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE'
    )
  ),
  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch > 0),
  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (
    expected_lifecycle_state IN (
      'NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED'
    )
  ),
  expected_row_version INTEGER NOT NULL CHECK (expected_row_version > 0),
  expected_previous_reconciliation_id TEXT COLLATE BINARY,
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK ${bareSha256CheckSql("configuration_digest")},
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK ${bareSha256CheckSql("resolved_bundle_digest")},
  route_id TEXT COLLATE BINARY,
  generation INTEGER,
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER,
  target_config_version INTEGER,
  target_configuration_digest TEXT COLLATE BINARY,
  target_resolved_bundle_digest TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ) REFERENCES platform_agent_config_versions(
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) REFERENCES route_generations(
    org_id, agent_id, session_id,
    route_id, generation, sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (
    org_id, agent_id, target_config_version,
    target_configuration_digest, target_resolved_bundle_digest
  ) REFERENCES platform_agent_config_versions(
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (
    org_id, agent_id, session_id, expected_previous_reconciliation_id
  ) REFERENCES platform_session_lifecycle_reconciliations(
    org_id, agent_id, session_id, reconciliation_id
  ),
  CHECK (
    (
      route_id IS NULL
      AND generation IS NULL
      AND sandbox_instance_id IS NULL
      AND route_deployment_epoch IS NULL
    )
    OR (
      route_id IS NOT NULL
      AND generation IS NOT NULL
      AND generation > 0
      AND sandbox_instance_id IS NOT NULL
      AND route_deployment_epoch IS NOT NULL
      AND route_deployment_epoch > 0
    )
  ),
  CHECK (
    (
      target_config_version IS NULL
      AND target_configuration_digest IS NULL
      AND target_resolved_bundle_digest IS NULL
    )
    OR (
      purpose IN ('CONFIG_RELOAD', 'ROUTE_REPLACE')
      AND target_config_version IS NOT NULL
      AND target_config_version > 0
      AND target_configuration_digest IS NOT NULL
      AND ${bareSha256CheckSql("target_configuration_digest")}
      AND target_resolved_bundle_digest IS NOT NULL
      AND ${bareSha256CheckSql("target_resolved_bundle_digest")}
    )
  )
) STRICT, WITHOUT ROWID`,
);

const BIRTH_EXACT = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_birth_exact",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_birth_exact
BEFORE INSERT ON platform_ordinary_admin_mutation_purposes
WHEN NOT (
  EXISTS (
    SELECT 1
    FROM platform_session_execution AS session
    WHERE session.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND session.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND session.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND session.current_turn_id IS NULL
      AND session.current_admin_operation_id COLLATE BINARY
            IS NEW.admin_operation_id COLLATE BINARY
      AND session.lifecycle_state COLLATE BINARY
            IS NEW.expected_lifecycle_state COLLATE BINARY
      AND session.row_version IS NEW.expected_row_version
      AND session.last_lifecycle_reconciliation_id COLLATE BINARY
            IS NEW.expected_previous_reconciliation_id COLLATE BINARY
      AND (
        (
          NEW.purpose COLLATE BINARY IN (
            'CONFIG_RELOAD', 'COMPACTION', 'RESUME_EVENT'
          )
          AND session.admission_state COLLATE BINARY IS 'OPEN'
        )
        OR (
          NEW.purpose COLLATE BINARY IN (
            'HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE'
          )
          AND session.admission_state COLLATE BINARY IS 'DRAINING'
        )
      )
      AND session.current_route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND session.current_generation IS NEW.generation
  )
  AND EXISTS (
    SELECT 1
    FROM platform_authority_state AS authority
    WHERE authority.singleton IS 1
      AND authority.deployment_epoch IS NEW.admission_deployment_epoch
  )
  AND NOT EXISTS (
    SELECT 1
    FROM mutations AS mutation
    WHERE mutation.turn_id COLLATE BINARY = NEW.admin_operation_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purpose birth is not exact');
END`,
);

const NO_REPLACE = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_no_replace",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_no_replace
BEFORE INSERT ON platform_ordinary_admin_mutation_purposes
WHEN EXISTS (
  SELECT 1
  FROM platform_ordinary_admin_mutation_purposes AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND existing.admin_operation_id COLLATE BINARY
          = NEW.admin_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purposes cannot be replaced');
END`,
);

const IMMUTABLE = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_immutable",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_immutable
BEFORE UPDATE ON platform_ordinary_admin_mutation_purposes
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purposes are immutable');
END`,
);

const RETAINED = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_retained",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_retained
BEFORE DELETE ON platform_ordinary_admin_mutation_purposes
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purposes are retained');
END`,
);

type OrdinaryAdminMutationPurposesV12ObjectInventory = readonly [
  OrdinaryAdminMutationPurposesV12TableObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
];

export const ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS = Object.freeze([
  TABLE,
  BIRTH_EXACT,
  NO_REPLACE,
  IMMUTABLE,
  RETAINED,
]) satisfies OrdinaryAdminMutationPurposesV12ObjectInventory;

export const ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "ordinary-admin-mutation-purposes-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class OrdinaryAdminMutationPurposesV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrdinaryAdminMutationPurposesV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
}

function schemaScopeQuery(schemaTable: "sqlite_schema" | "sqlite_temp_schema"): {
  readonly sql: string;
  readonly bindings: readonly string[];
} {
  const names = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE IS ? COLLATE NOCASE
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, TABLE_NAME],
  };
}

/**
 * Assert this fragment's exact installation-phase manifest. Run before later
 * global fragments attach reverse-XOR or purpose-specific finalizer guards.
 */
export function assertOrdinaryAdminMutationPurposesV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }
  const databases = read.queryAll<{ readonly name: unknown }>(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  );
  const attached = databases.filter(
    (database) => database.name !== "main" && database.name !== "temp",
  );
  if (attached.length > 0) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      `attached schemas are outside ordinary-Admin-purpose-v12 ownership: ${attached.map((database) => JSON.stringify(database.name)).join(", ")}`,
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new OrdinaryAdminMutationPurposesV12SchemaError(
        `unexpected ordinary-Admin-purpose-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new OrdinaryAdminMutationPurposesV12SchemaError(
        `duplicate ordinary-Admin-purpose-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new OrdinaryAdminMutationPurposesV12SchemaError(
        `ordinary-Admin-purpose-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      `missing ordinary-Admin-purpose-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temporary.length > 0) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      `TEMP schema shadows ordinary-Admin-purpose-v12 ownership: ${temporary.map((row) => row.name).join(", ")}`,
    );
  }
}
~~~~

## PRIMARY SOURCE: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/src/scope-command-authority-schema-v12.ts (complete)

Source SHA-256: 211c068cfb4d92223c85440c43dd5e30069686771d5d335aad7ed613e0b45e8f

~~~~text
/**
 * The logical v12 contract says only that a scope-claim lease verifier is
 * non-null. This SQLite fragment deliberately narrows that boundary to an
 * exact 32-byte BLOB: it is a 256-bit opaque proof, never normalized as text,
 * projected outside owner-only authority, or written to logs.
 */

/** Schema installation only. Never passed to a B1/B2/B3 operational role. */
export interface AuthoritySchemaSqlV12 {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...bindings: string[]): Array<Record<string, null | number | bigint | string | Uint8Array>>;
    get(...bindings: string[]): Record<string, null | number | bigint | string | Uint8Array> | undefined;
  };
}

import {
  ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT,
  SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS,
} from "./scope-command-rotate-composition-schema-v12.ts";
import {
  compactSqlStructure,
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./platform/session-route-v12-schema.ts";

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

type SchemaObject = Readonly<{
  type: "table" | "index" | "trigger";
  name: string;
  tableName: string;
  sql: string;
}>;

const SCOPE_COMMAND_CLAIM_TABLE_SQL = `
  CREATE TABLE fleet_scope_command_claim (
    claim_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL
      CHECK (
        length(CAST(claim_id AS BLOB)) = 36
        AND instr(claim_id, char(0)) = 0
        AND substr(claim_id, 9, 1) = '-'
        AND substr(claim_id, 14, 1) = '-'
        AND substr(claim_id, 19, 1) = '-'
        AND substr(claim_id, 24, 1) = '-'
        AND length(CAST(replace(claim_id, '-', '') AS BLOB)) = 32
        AND replace(claim_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    scope_id TEXT NOT NULL
      CHECK (length(CAST(scope_id AS BLOB)) = 32
        AND instr(scope_id, char(0)) = 0
        AND scope_id NOT GLOB '*[^0-9a-f]*'),
    claim_epoch INTEGER NOT NULL CHECK (claim_epoch > 0),
    kind TEXT NOT NULL CHECK (kind IN ('UP', 'DOWN', 'ROTATE')),
    claim_shape TEXT NOT NULL CHECK (claim_shape IN (
      'UP_FROM_IDLE', 'UP_ACTIVE_ENSURE', 'DOWN_ACTIVE_DRAIN',
      'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE'
    )),
    command_id TEXT NOT NULL
      CHECK (
        length(CAST(command_id AS BLOB)) = 36
        AND instr(command_id, char(0)) = 0
        AND substr(command_id, 9, 1) = '-'
        AND substr(command_id, 14, 1) = '-'
        AND substr(command_id, 19, 1) = '-'
        AND substr(command_id, 24, 1) = '-'
        AND length(CAST(replace(command_id, '-', '') AS BLOB)) = 32
        AND replace(command_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    immutable_request_digest TEXT NOT NULL
      CHECK (length(CAST(immutable_request_digest AS BLOB)) = 64
        AND instr(immutable_request_digest, char(0)) = 0
        AND immutable_request_digest NOT GLOB '*[^0-9a-f]*'),
    accepted_scope_state TEXT NOT NULL CHECK (accepted_scope_state IN ('IDLE', 'ACTIVE')),
    accepted_scope_epoch INTEGER NOT NULL CHECK (accepted_scope_epoch >= 0),
    accepted_batch_id TEXT
      CHECK (accepted_batch_id IS NULL OR (
        length(CAST(accepted_batch_id AS BLOB)) = 36
        AND instr(accepted_batch_id, char(0)) = 0
        AND substr(accepted_batch_id, 9, 1) = '-'
        AND substr(accepted_batch_id, 14, 1) = '-'
        AND substr(accepted_batch_id, 19, 1) = '-'
        AND substr(accepted_batch_id, 24, 1) = '-'
        AND length(CAST(replace(accepted_batch_id, '-', '') AS BLOB)) = 32
        AND replace(accepted_batch_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      )),
    no_lifecycle_child_mode TEXT
      CHECK (no_lifecycle_child_mode IS NULL
        OR no_lifecycle_child_mode IN ('ACTIVE_ENSURE', 'WAITING_FOR_MUTATIONS')),
    initial_child_ordinal INTEGER CHECK (initial_child_ordinal IS NULL OR initial_child_ordinal > 0),
    initial_child_kind TEXT
      CHECK (initial_child_kind IS NULL OR initial_child_kind IN ('STARTUP_BATCH', 'DRAIN')),
    initial_child_authority_id TEXT
      CHECK (initial_child_authority_id IS NULL OR (
        length(CAST(initial_child_authority_id AS BLOB)) = 36
        AND instr(initial_child_authority_id, char(0)) = 0
        AND substr(initial_child_authority_id, 9, 1) = '-'
        AND substr(initial_child_authority_id, 14, 1) = '-'
        AND substr(initial_child_authority_id, 19, 1) = '-'
        AND substr(initial_child_authority_id, 24, 1) = '-'
        AND length(CAST(replace(initial_child_authority_id, '-', '') AS BLOB)) = 32
        AND replace(initial_child_authority_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      )),
    rotate_operation_id TEXT,
    rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal > 0),
    rotate_scope_claim_id TEXT,
    rotate_scope_claim_epoch INTEGER
      CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch > 0),
    rotate_scope_id TEXT,
    rotate_scope_claim_kind TEXT,
    rotate_scope_claim_shape TEXT,
    rotate_immutable_request_digest TEXT,
    rotate_child_kind TEXT,
    rotate_child_authority_id TEXT,
    rotate_creator_executor_epoch INTEGER
      CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch > 0),
    rotate_creator_deployment_epoch INTEGER
      CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch > 0),
    rotate_immutable_child_digest TEXT,
    created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0),
    owner_epoch INTEGER NOT NULL CHECK (owner_epoch > 0),
    owner_deployment_epoch INTEGER NOT NULL CHECK (owner_deployment_epoch > 0),
    close_turn_admission INTEGER NOT NULL CHECK (close_turn_admission = 1),
    close_non_lifecycle_admin_admission INTEGER NOT NULL
      CHECK (close_non_lifecycle_admin_admission = 1),
    lease_owner_id TEXT NOT NULL
      CHECK (length(CAST(lease_owner_id AS BLOB)) BETWEEN 1 AND 1024
        AND instr(lease_owner_id, char(0)) = 0),
    lease_verifier BLOB NOT NULL
      CHECK (typeof(lease_verifier) = 'blob' AND length(lease_verifier) = 32),
    lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
    state TEXT NOT NULL CHECK (state IN ('RUNNING', 'RELEASED')),
    release_reason TEXT CHECK (release_reason IS NULL OR release_reason IN (
      'SUCCEEDED', 'FAILED', 'EXPIRED_NO_EFFECT', 'CHILD_TERMINAL'
    )),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    released_at_ms INTEGER CHECK (released_at_ms IS NULL OR released_at_ms >= created_at_ms),
    UNIQUE (scope_id, claim_epoch),
    UNIQUE (claim_id, claim_epoch),
    UNIQUE (claim_id, claim_epoch, kind),
    UNIQUE (claim_id, claim_epoch, scope_id, kind, claim_shape),
    UNIQUE (claim_id, claim_epoch, kind, command_id, immutable_request_digest, claim_shape),
    UNIQUE (
      rotate_operation_id, claim_id, claim_epoch, scope_id, kind, claim_shape,
      immutable_request_digest
    ),
    UNIQUE (
      rotate_operation_id, claim_id, claim_epoch, owner_epoch,
      owner_deployment_epoch, lease_owner_id, lease_deadline_at_ms
    ),
    UNIQUE (kind, command_id),
    CHECK (
      (claim_shape = 'UP_FROM_IDLE' AND kind = 'UP'
        AND accepted_scope_state = 'IDLE' AND accepted_batch_id IS NULL
        AND no_lifecycle_child_mode IS NULL
        AND initial_child_ordinal IS NOT NULL AND initial_child_ordinal = 1
        AND initial_child_kind IS NOT NULL AND initial_child_kind = 'STARTUP_BATCH'
        AND initial_child_authority_id IS NOT NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'UP_ACTIVE_ENSURE' AND kind = 'UP'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NOT NULL
        AND no_lifecycle_child_mode = 'ACTIVE_ENSURE'
        AND initial_child_ordinal IS NULL AND initial_child_kind IS NULL
        AND initial_child_authority_id IS NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'DOWN_ACTIVE_DRAIN' AND kind = 'DOWN'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NULL
        AND initial_child_ordinal IS NOT NULL AND initial_child_ordinal = 1
        AND initial_child_kind IS NOT NULL AND initial_child_kind = 'DRAIN'
        AND initial_child_authority_id IS NOT NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'DOWN_ACTIVE_WAIT' AND kind = 'DOWN'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NOT NULL
        AND no_lifecycle_child_mode = 'WAITING_FOR_MUTATIONS'
        AND initial_child_ordinal IS NULL AND initial_child_kind IS NULL
        AND initial_child_authority_id IS NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'ROTATE_ACTIVE' AND kind = 'ROTATE'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NULL
        AND initial_child_ordinal IS NULL AND initial_child_kind IS NULL
        AND initial_child_authority_id IS NULL
        AND rotate_operation_id IS NOT NULL AND rotate_operation_id = command_id)
    ),
    CHECK (
      (rotate_operation_id IS NULL
        AND rotate_step_ordinal IS NULL
        AND rotate_scope_claim_id IS NULL
        AND rotate_scope_claim_epoch IS NULL
        AND rotate_scope_id IS NULL
        AND rotate_scope_claim_kind IS NULL
        AND rotate_scope_claim_shape IS NULL
        AND rotate_immutable_request_digest IS NULL
        AND rotate_child_kind IS NULL
        AND rotate_child_authority_id IS NULL
        AND rotate_creator_executor_epoch IS NULL
        AND rotate_creator_deployment_epoch IS NULL
        AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
        AND rotate_step_ordinal IS NOT NULL
        AND rotate_scope_claim_id IS NOT NULL
        AND rotate_scope_claim_epoch IS NOT NULL
        AND rotate_scope_id IS NOT NULL
        AND rotate_scope_claim_kind IS NOT NULL
        AND rotate_scope_claim_shape IS NOT NULL
        AND rotate_immutable_request_digest IS NOT NULL
        AND rotate_child_kind IS NOT NULL
        AND rotate_child_authority_id IS NOT NULL
        AND rotate_creator_executor_epoch IS NOT NULL
        AND rotate_creator_deployment_epoch IS NOT NULL
        AND rotate_immutable_child_digest IS NOT NULL
        AND rotate_step_ordinal = 1
        AND rotate_scope_claim_id = claim_id
        AND rotate_scope_claim_epoch = claim_epoch
        AND rotate_scope_id = scope_id
        AND rotate_scope_claim_kind = kind
        AND rotate_scope_claim_shape = claim_shape
        AND rotate_immutable_request_digest = immutable_request_digest
        AND rotate_child_kind = 'SCOPE_CLAIM'
        AND rotate_child_authority_id = claim_id
        AND length(CAST(rotate_immutable_child_digest AS BLOB)) = 64
        AND instr(rotate_immutable_child_digest, char(0)) = 0
        AND rotate_immutable_child_digest NOT GLOB '*[^0-9a-f]*')
    ),
    CHECK (
      (state = 'RUNNING' AND release_reason IS NULL AND released_at_ms IS NULL)
      OR
      (state = 'RELEASED' AND release_reason IS NOT NULL AND released_at_ms IS NOT NULL
        AND (
          (claim_shape IN ('UP_FROM_IDLE', 'DOWN_ACTIVE_DRAIN')
            AND release_reason = 'CHILD_TERMINAL')
          OR (claim_shape = 'DOWN_ACTIVE_WAIT'
            AND release_reason IN ('SUCCEEDED', 'FAILED', 'EXPIRED_NO_EFFECT', 'CHILD_TERMINAL'))
          OR (claim_shape = 'UP_ACTIVE_ENSURE'
            AND release_reason IN ('SUCCEEDED', 'FAILED', 'EXPIRED_NO_EFFECT'))
          OR (claim_shape = 'ROTATE_ACTIVE' AND release_reason IN ('SUCCEEDED', 'FAILED'))
        ))
    ),
    FOREIGN KEY (scope_id) REFERENCES route_scopes(scope_id),
    FOREIGN KEY (
      claim_id, claim_epoch, scope_id, kind, claim_shape,
      initial_child_ordinal, initial_child_kind, initial_child_authority_id
    ) REFERENCES fleet_scope_lifecycle_child_ref (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape,
      child_ordinal, child_kind, child_authority_id
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, claim_id, claim_epoch, scope_id, kind, claim_shape,
      immutable_request_digest
    ) REFERENCES fleet_rotate_operation (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, immutable_request_digest
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, claim_id, claim_epoch, owner_epoch,
      owner_deployment_epoch, lease_owner_id, lease_deadline_at_ms
    ) REFERENCES fleet_rotate_operation (
      operation_id, scope_claim_id, scope_claim_epoch, executor_epoch,
      executor_deployment_epoch, executor_lease_owner_id,
      executor_lease_deadline_at_ms
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id,
      rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal,
      rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest,
      rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
      rotate_immutable_child_digest
    ) REFERENCES fleet_rotate_child_ref (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal,
      child_kind, child_authority_id, immutable_request_digest,
      creator_executor_epoch, creator_deployment_epoch, immutable_child_digest
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const SCOPE_LIFECYCLE_CHILD_REF_TABLE_SQL = `
  CREATE TABLE fleet_scope_lifecycle_child_ref (
    scope_claim_id TEXT NOT NULL,
    scope_claim_epoch INTEGER NOT NULL CHECK (scope_claim_epoch > 0),
    scope_id TEXT NOT NULL,
    scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind IN ('UP', 'DOWN', 'ROTATE')),
    scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape IN (
      'UP_FROM_IDLE', 'DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE'
    )),
    child_ordinal INTEGER NOT NULL CHECK (child_ordinal > 0),
    child_kind TEXT NOT NULL CHECK (child_kind IN ('STARTUP_BATCH', 'DRAIN')),
    child_authority_id TEXT NOT NULL
      CHECK (
        length(CAST(child_authority_id AS BLOB)) = 36
        AND instr(child_authority_id, char(0)) = 0
        AND substr(child_authority_id, 9, 1) = '-'
        AND substr(child_authority_id, 14, 1) = '-'
        AND substr(child_authority_id, 19, 1) = '-'
        AND substr(child_authority_id, 24, 1) = '-'
        AND length(CAST(replace(child_authority_id, '-', '') AS BLOB)) = 32
        AND replace(child_authority_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    rotate_operation_id TEXT,
    batch_id TEXT,
    drain_id TEXT,
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    PRIMARY KEY (scope_claim_id, scope_claim_epoch, child_ordinal),
    UNIQUE (scope_claim_id, scope_claim_epoch, scope_id, child_ordinal),
    UNIQUE (child_kind, child_authority_id),
    UNIQUE (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind, child_authority_id
    ),
    CHECK (
      (child_kind = 'STARTUP_BATCH' AND batch_id IS NOT NULL
        AND batch_id = child_authority_id AND drain_id IS NULL)
      OR
      (child_kind = 'DRAIN' AND drain_id IS NOT NULL
        AND drain_id = child_authority_id AND batch_id IS NULL)
    ),
    CHECK (
      (scope_claim_shape = 'UP_FROM_IDLE' AND scope_claim_kind = 'UP'
        AND child_kind = 'STARTUP_BATCH' AND child_ordinal = 1
        AND rotate_operation_id IS NULL)
      OR
      (scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT')
        AND scope_claim_kind = 'DOWN' AND child_kind = 'DRAIN' AND child_ordinal = 1
        AND rotate_operation_id IS NULL)
      OR
      (scope_claim_shape = 'ROTATE_ACTIVE' AND scope_claim_kind = 'ROTATE'
        AND rotate_operation_id IS NOT NULL)
    ),
    FOREIGN KEY (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape
    ) REFERENCES fleet_scope_command_claim (
      claim_id, claim_epoch, scope_id, kind, claim_shape
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, child_authority_id
    ) REFERENCES fleet_rotate_child_ref (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind
    ) REFERENCES route_batches (
      batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind
    ) REFERENCES scope_drains (
      drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const ONE_RUNNING_CLAIM_INDEX_SQL = `
  CREATE UNIQUE INDEX fleet_scope_one_running_claim
  ON fleet_scope_command_claim(scope_id) WHERE state = 'RUNNING'
`;

const TRIGGER_SQL = Object.freeze({
  fleet_scope_command_claim_born_running: `
    CREATE TRIGGER fleet_scope_command_claim_born_running
    BEFORE INSERT ON fleet_scope_command_claim
    WHEN NEW.state IS NOT 'RUNNING'
    BEGIN
      SELECT RAISE(ABORT, 'scope claim must begin running');
    END
  `,
  fleet_scope_command_claim_birth_authority: `
    CREATE TRIGGER fleet_scope_command_claim_birth_authority
    BEFORE INSERT ON fleet_scope_command_claim
    WHEN NEW.owner_epoch IS NOT 1
      OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      OR NEW.lease_deadline_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      OR NOT EXISTS (
        SELECT 1 FROM route_scopes AS scope
        JOIN platform_authority_state AS authority ON authority.singleton = 1
        WHERE scope.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
          AND scope.scope_kind COLLATE BINARY IS 'FLEET'
          AND scope.next_command_claim_epoch > 1
          AND NEW.claim_epoch IS scope.next_command_claim_epoch - 1
          AND scope.state COLLATE BINARY IS NEW.accepted_scope_state COLLATE BINARY
          AND scope.epoch IS NEW.accepted_scope_epoch
          AND scope.current_batch_id COLLATE BINARY IS NEW.accepted_batch_id COLLATE BINARY
          AND NEW.created_deployment_epoch IS authority.deployment_epoch
          AND NEW.owner_deployment_epoch IS authority.deployment_epoch
      )
    BEGIN
      SELECT RAISE(ABORT, 'scope claim birth authority is not exact');
    END
  `,
  fleet_scope_command_claim_no_replace: `
    CREATE TRIGGER fleet_scope_command_claim_no_replace
    BEFORE INSERT ON fleet_scope_command_claim
    WHEN EXISTS (
      SELECT 1 FROM fleet_scope_command_claim AS occupied
      WHERE occupied.rowid IS NEW.rowid
        OR occupied.claim_id COLLATE BINARY IS NEW.claim_id COLLATE BINARY
        OR (occupied.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
          AND occupied.claim_epoch IS NEW.claim_epoch)
        OR (occupied.kind COLLATE BINARY IS NEW.kind COLLATE BINARY
          AND occupied.command_id COLLATE BINARY IS NEW.command_id COLLATE BINARY)
        OR (NEW.state = 'RUNNING' AND occupied.state = 'RUNNING'
          AND occupied.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY)
    )
    BEGIN
      SELECT RAISE(ABORT, 'scope claim replacement is forbidden');
    END
  `,
  fleet_scope_command_claim_storage_positive: `
    CREATE TRIGGER fleet_scope_command_claim_storage_positive
    AFTER INSERT ON fleet_scope_command_claim WHEN NEW.rowid <= 0
    BEGIN
      SELECT RAISE(ABORT, 'scope claim storage rowid must be positive');
    END
  `,
  fleet_scope_lifecycle_child_ref_no_replace: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_no_replace
    BEFORE INSERT ON fleet_scope_lifecycle_child_ref
    WHEN EXISTS (
      SELECT 1 FROM fleet_scope_lifecycle_child_ref AS occupied
      WHERE occupied.rowid IS NEW.rowid
        OR (occupied.scope_claim_id COLLATE BINARY IS NEW.scope_claim_id COLLATE BINARY
          AND occupied.scope_claim_epoch IS NEW.scope_claim_epoch
          AND occupied.child_ordinal IS NEW.child_ordinal)
        OR (occupied.child_kind COLLATE BINARY IS NEW.child_kind COLLATE BINARY
          AND occupied.child_authority_id COLLATE BINARY IS NEW.child_authority_id COLLATE BINARY)
    )
    BEGIN
      SELECT RAISE(ABORT, 'scope lifecycle child replacement is forbidden');
    END
  `,
  fleet_scope_lifecycle_child_ref_storage_positive: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_storage_positive
    AFTER INSERT ON fleet_scope_lifecycle_child_ref WHEN NEW.rowid <= 0
    BEGIN
      SELECT RAISE(ABORT, 'scope child storage rowid must be positive');
    END
  `,
  fleet_scope_lifecycle_child_ref_parent_running: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_parent_running
    BEFORE INSERT ON fleet_scope_lifecycle_child_ref
    WHEN NOT EXISTS (
      SELECT 1 FROM fleet_scope_command_claim c
      WHERE c.claim_id = NEW.scope_claim_id
        AND c.claim_epoch = NEW.scope_claim_epoch
        AND c.scope_id = NEW.scope_id
        AND c.kind = NEW.scope_claim_kind
        AND c.claim_shape = NEW.scope_claim_shape
        AND c.state = 'RUNNING'
    )
    BEGIN
      SELECT RAISE(ABORT, 'lifecycle child parent claim is not running');
    END
  `,
  fleet_scope_command_claim_identity_immutable: `
    CREATE TRIGGER fleet_scope_command_claim_identity_immutable
    BEFORE UPDATE ON fleet_scope_command_claim
    WHEN NEW.rowid IS NOT OLD.rowid
      OR NEW.claim_id IS NOT OLD.claim_id
      OR NEW.scope_id IS NOT OLD.scope_id
      OR NEW.claim_epoch IS NOT OLD.claim_epoch
      OR NEW.kind IS NOT OLD.kind
      OR NEW.claim_shape IS NOT OLD.claim_shape
      OR NEW.command_id IS NOT OLD.command_id
      OR NEW.immutable_request_digest IS NOT OLD.immutable_request_digest
      OR NEW.accepted_scope_state IS NOT OLD.accepted_scope_state
      OR NEW.accepted_scope_epoch IS NOT OLD.accepted_scope_epoch
      OR NEW.accepted_batch_id IS NOT OLD.accepted_batch_id
      OR NEW.no_lifecycle_child_mode IS NOT OLD.no_lifecycle_child_mode
      OR NEW.initial_child_ordinal IS NOT OLD.initial_child_ordinal
      OR NEW.initial_child_kind IS NOT OLD.initial_child_kind
      OR NEW.initial_child_authority_id IS NOT OLD.initial_child_authority_id
      OR NEW.rotate_operation_id IS NOT OLD.rotate_operation_id
      OR NEW.rotate_step_ordinal IS NOT OLD.rotate_step_ordinal
      OR NEW.rotate_scope_claim_id IS NOT OLD.rotate_scope_claim_id
      OR NEW.rotate_scope_claim_epoch IS NOT OLD.rotate_scope_claim_epoch
      OR NEW.rotate_scope_id IS NOT OLD.rotate_scope_id
      OR NEW.rotate_scope_claim_kind IS NOT OLD.rotate_scope_claim_kind
      OR NEW.rotate_scope_claim_shape IS NOT OLD.rotate_scope_claim_shape
      OR NEW.rotate_immutable_request_digest IS NOT OLD.rotate_immutable_request_digest
      OR NEW.rotate_child_kind IS NOT OLD.rotate_child_kind
      OR NEW.rotate_child_authority_id IS NOT OLD.rotate_child_authority_id
      OR NEW.rotate_creator_executor_epoch IS NOT OLD.rotate_creator_executor_epoch
      OR NEW.rotate_creator_deployment_epoch IS NOT OLD.rotate_creator_deployment_epoch
      OR NEW.rotate_immutable_child_digest IS NOT OLD.rotate_immutable_child_digest
      OR NEW.created_deployment_epoch IS NOT OLD.created_deployment_epoch
      OR NEW.close_turn_admission IS NOT OLD.close_turn_admission
      OR NEW.close_non_lifecycle_admin_admission IS NOT OLD.close_non_lifecycle_admin_admission
      OR NEW.created_at_ms IS NOT OLD.created_at_ms
    BEGIN
      SELECT RAISE(ABORT, 'scope claim identity is immutable');
    END
  `,
  fleet_scope_command_claim_released_frozen: `
    CREATE TRIGGER fleet_scope_command_claim_released_frozen
    BEFORE UPDATE ON fleet_scope_command_claim
    WHEN OLD.state = 'RELEASED'
    BEGIN
      SELECT RAISE(ABORT, 'released scope claim is frozen');
    END
  `,
  fleet_scope_command_claim_retained: `
    CREATE TRIGGER fleet_scope_command_claim_retained
    BEFORE DELETE ON fleet_scope_command_claim
    BEGIN
      SELECT RAISE(ABORT, 'scope claim is retained');
    END
  `,
  fleet_scope_lifecycle_child_ref_immutable: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_immutable
    BEFORE UPDATE ON fleet_scope_lifecycle_child_ref
    BEGIN
      SELECT RAISE(ABORT, 'scope lifecycle child ref is immutable');
    END
  `,
  fleet_scope_lifecycle_child_ref_retained: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_retained
    BEFORE DELETE ON fleet_scope_lifecycle_child_ref
    BEGIN
      SELECT RAISE(ABORT, 'scope lifecycle child ref is retained');
    END
  `,
  route_batches_scope_claim_link_immutable: `
    CREATE TRIGGER route_batches_scope_claim_link_immutable
    BEFORE UPDATE OF scope_claim_id, scope_claim_epoch, scope_claim_kind,
                     scope_claim_shape, scope_claim_child_ordinal,
                     scope_claim_child_kind
    ON route_batches
    WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
      OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
      OR NEW.scope_claim_kind COLLATE BINARY IS NOT OLD.scope_claim_kind COLLATE BINARY
      OR NEW.scope_claim_shape COLLATE BINARY IS NOT OLD.scope_claim_shape COLLATE BINARY
      OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
      OR NEW.scope_claim_child_kind COLLATE BINARY
         IS NOT OLD.scope_claim_child_kind COLLATE BINARY
    BEGIN
      SELECT RAISE(ABORT, 'route batch scope claim link is immutable');
    END
  `,
  route_batches_retained: `
    CREATE TRIGGER route_batches_retained
    BEFORE DELETE ON route_batches
    BEGIN
      SELECT RAISE(ABORT, 'route batches are retained');
    END
  `,
  scope_drains_scope_claim_link_immutable: `
    CREATE TRIGGER scope_drains_scope_claim_link_immutable
    BEFORE UPDATE OF scope_claim_id, scope_claim_epoch, scope_claim_kind,
                     scope_claim_shape, scope_claim_child_ordinal,
                     scope_claim_child_kind
    ON scope_drains
    WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
      OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
      OR NEW.scope_claim_kind COLLATE BINARY IS NOT OLD.scope_claim_kind COLLATE BINARY
      OR NEW.scope_claim_shape COLLATE BINARY IS NOT OLD.scope_claim_shape COLLATE BINARY
      OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
      OR NEW.scope_claim_child_kind COLLATE BINARY
         IS NOT OLD.scope_claim_child_kind COLLATE BINARY
    BEGIN
      SELECT RAISE(ABORT, 'scope drain claim link is immutable');
    END
  `,
  scope_drains_retained: `
    CREATE TRIGGER scope_drains_retained
    BEFORE DELETE ON scope_drains
    BEGIN
      SELECT RAISE(ABORT, 'scope drains are retained');
    END
  `,
  fleet_scope_claim_child_terminal_release: `
    CREATE TRIGGER fleet_scope_claim_child_terminal_release
    BEFORE UPDATE OF state ON fleet_scope_command_claim
    WHEN OLD.state COLLATE BINARY = 'RUNNING'
      AND NEW.state COLLATE BINARY = 'RELEASED'
      AND NEW.release_reason COLLATE BINARY = 'CHILD_TERMINAL'
      AND NOT (
        (NEW.claim_shape COLLATE BINARY = 'UP_FROM_IDLE' AND EXISTS (
          SELECT 1 FROM fleet_scope_lifecycle_child_ref l
          JOIN route_batches b
            ON b.batch_id COLLATE BINARY = l.child_authority_id COLLATE BINARY
          WHERE l.scope_claim_id COLLATE BINARY = NEW.claim_id COLLATE BINARY
            AND l.scope_claim_epoch = NEW.claim_epoch
            AND l.child_kind COLLATE BINARY = 'STARTUP_BATCH'
            AND b.state COLLATE BINARY IN ('ACTIVE', 'ABORTED')
        ))
        OR
        (NEW.claim_shape COLLATE BINARY IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT')
          AND EXISTS (
          SELECT 1 FROM fleet_scope_lifecycle_child_ref l
          JOIN scope_drains d
            ON d.drain_id COLLATE BINARY = l.child_authority_id COLLATE BINARY
          WHERE l.scope_claim_id COLLATE BINARY = NEW.claim_id COLLATE BINARY
            AND l.scope_claim_epoch = NEW.claim_epoch
            AND l.child_kind COLLATE BINARY = 'DRAIN'
            AND d.state COLLATE BINARY = 'RETIRED'
        ))
      )
    BEGIN
      SELECT RAISE(ABORT, 'linked lifecycle child is not terminal');
    END
  `,
} as const);

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze([
  {
    type: "table",
    name: "fleet_scope_command_claim",
    tableName: "fleet_scope_command_claim",
    sql: SCOPE_COMMAND_CLAIM_TABLE_SQL,
  },
  {
    type: "table",
    name: "fleet_scope_lifecycle_child_ref",
    tableName: "fleet_scope_lifecycle_child_ref",
    sql: SCOPE_LIFECYCLE_CHILD_REF_TABLE_SQL,
  },
  {
    type: "index",
    name: "fleet_scope_one_running_claim",
    tableName: "fleet_scope_command_claim",
    sql: ONE_RUNNING_CLAIM_INDEX_SQL,
  },
  ...Object.entries(TRIGGER_SQL).map(([name, sql]) => Object.freeze({
    type: "trigger" as const,
    name,
    tableName: name.startsWith("route_batches_")
      ? "route_batches"
      : name.startsWith("scope_drains_")
        ? "scope_drains"
        : name === "fleet_scope_lifecycle_child_ref_parent_running" ||
            name.startsWith("fleet_scope_lifecycle_child_ref_")
          ? "fleet_scope_lifecycle_child_ref"
          : "fleet_scope_command_claim",
    sql,
  })),
]);

export const SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES = Object.freeze(
  SCHEMA_OBJECTS.map((object) => object.name),
);

const LIFECYCLE_CHILD_MUTATION_PARENT_COLUMNS = Object.freeze([
  "scope_claim_id",
  "scope_claim_epoch",
  "scope_id",
  "child_ordinal",
] as const);

const PROTECTED_TEMP_TABLE_NAMES = Object.freeze([
  "route_scopes",
  "route_batches",
  "scope_drains",
  "fleet_rotate_operation",
  "fleet_rotate_child_ref",
  "fleet_rotate_recovery",
  "fleet_scope_claim_recovery",
  "fleet_scope_command_claim",
  "fleet_scope_lifecycle_child_ref",
]);

function assertNoTemporaryAuthorityObjects(
  database: AuthoritySchemaSqlV12,
  protectedTableNames: readonly string[],
  authorityName: string,
): void {
  if (protectedTableNames.length === 0) throw new Error(authorityName + " has no protected names");
  // The complete authority composition permits neither an auxiliary database nor any TEMP object.
  const databases = database.prepare("PRAGMA database_list").all();
  if (databases.some((row) => row.name !== "main" && row.name !== "temp") ||
      databases.filter((row) => row.name === "main").length !== 1) {
    throw new Error(authorityName + " rejects attached databases");
  }
  if (database.prepare("SELECT 1 FROM sqlite_temp_schema LIMIT 1").get() !== undefined) {
    throw new Error(authorityName + " rejects TEMP objects");
  }
}

function pragmaInteger(database: AuthoritySchemaSqlV12, pragma: string): number {
  const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
  const value = row?.[pragma];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`SQLite did not return an integer for PRAGMA ${pragma}`);
  }
  return value;
}

function assertAuthorityConnection(database: AuthoritySchemaSqlV12, requireWriter: boolean): void {
  if (pragmaInteger(database, "foreign_keys") !== 1) {
    throw new Error("schema-v12 scope-command authority requires PRAGMA foreign_keys = 1");
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error("schema-v12 scope-command authority requires PRAGMA recursive_triggers = 1");
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error("schema-v12 scope-command authority requires PRAGMA ignore_check_constraints = 0");
  }
  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
  }
  if (pragmaInteger(database, "trusted_schema") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
  }
  if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
    throw new Error("schema-v12 scope-command authority installer requires a writer connection");
  }
}

type RequiredColumn = readonly [name: string, type: "TEXT" | "INTEGER" | "BLOB", notNull: 0 | 1];

function assertRequiredColumns(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  required: readonly RequiredColumn[],
): void {
  const columns = database.prepare(
    `PRAGMA main.table_info(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly name: string;
    readonly type: string;
    readonly notnull: number;
  }>;
  for (const [name, type, notNull] of required) {
    const column = columns.find((candidate) => candidate.name === name);
    if (column === undefined || column.type.toUpperCase() !== type || column.notnull !== notNull) {
      throw new Error(`schema-v12 scope-command parent ${tableName}.${name} is incompatible`);
    }
  }
  const tables = database.prepare("PRAGMA table_list").all() as Array<{
    readonly schema: string;
    readonly name: string;
    readonly strict: number;
  }>;
  if (!tables.some((table) =>
    table.schema === "main" && table.name === tableName && table.strict === 1
  )) {
    throw new Error(`schema-v12 scope-command parent ${tableName} must be STRICT`);
  }
}

function hasUniqueColumns(database: AuthoritySchemaSqlV12, tableName: string, columns: readonly string[]): boolean {
  const indexes = database.prepare(
    `PRAGMA main.index_list(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly name: string;
    readonly unique: number;
    readonly partial: number;
  }>;
  const expectedSet = [...columns].sort();
  let hasExactOrderedBinaryKey = false;
  for (const index of indexes) {
    if (index.unique !== 1 || index.partial !== 0) continue;
    const actual = database.prepare(
      `PRAGMA main.index_xinfo(${JSON.stringify(index.name)})`,
    ).all() as Array<{
      readonly seqno: number;
      readonly name: string | null;
      readonly coll: string | null;
      readonly key: number;
    }>;
    const keyColumns = actual.filter((column) => column.key === 1)
      .sort((left, right) => left.seqno - right.seqno);
    const actualSet = keyColumns.map((column) => column.name).sort();
    const hasSameColumnSet = actualSet.length === expectedSet.length &&
      actualSet.every((name, offset) => name === expectedSet[offset]);
    if (!hasSameColumnSet) continue;
    if (keyColumns.some((column) => column.coll?.toUpperCase() !== "BINARY")) {
      return false;
    }
    if (keyColumns.every((column, offset) => column.name === columns[offset])) {
      hasExactOrderedBinaryKey = true;
    }
  }
  return hasExactOrderedBinaryKey;
}

function assertUniqueColumns(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  columns: readonly string[],
): void {
  if (!hasUniqueColumns(database, tableName, columns)) {
    throw new Error(
      `schema-v12 scope-command parent ${tableName} lacks unique (${columns.join(", ")})`,
    );
  }
}

function assertDeferredForeignKeyText(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  expectedSqlFragment: string,
): void {
  const row = database.prepare(
    "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?",
  ).get(tableName) as { readonly sql?: unknown } | undefined;
  if (
    typeof row?.sql !== "string" ||
    !compactSqlStructure(row.sql).includes(compactSqlStructure(expectedSqlFragment))
  ) {
    throw new Error(`schema-v12 scope-command parent ${tableName} lacks its deferred lifecycle FK`);
  }
}

function assertExactForeignKey(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  parentTable: string,
  mappings: readonly (readonly [from: string, to: string])[],
): void {
  const rows = database.prepare(
    `PRAGMA main.foreign_key_list(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly id: number;
    readonly seq: number;
    readonly table: string;
    readonly from: string;
    readonly to: string;
    readonly on_update: string;
    readonly on_delete: string;
  }>;
  const groups = new Map<number, typeof rows>();
  for (const row of rows) {
    if (row.table !== parentTable) continue;
    const group = groups.get(row.id) ?? [];
    group.push(row);
    groups.set(row.id, group);
  }
  const found = [...groups.values()].some((group) => {
    group.sort((left, right) => left.seq - right.seq);
    return group.length === mappings.length && group.every((row, offset) => {
      const expected = mappings[offset];
      return expected !== undefined && row.from === expected[0] && row.to === expected[1] &&
        row.on_update === "NO ACTION" && row.on_delete === "NO ACTION";
    });
  });
  if (!found) {
    throw new Error(`schema-v12 scope-command parent ${tableName} lacks its exact lifecycle FK`);
  }
}

function assertParentContracts(database: AuthoritySchemaSqlV12): void {
  assertRequiredColumns(database, "route_scopes", [
    ["scope_id", "TEXT", 1],
    ["next_command_claim_epoch", "INTEGER", 1],
  ]);
  assertUniqueColumns(database, "route_scopes", ["scope_id"]);

  // The complete owner encodes Fleet's mandatory common-child link and both
  // Session-local typed-owner arms. Nullable PRAGMA columns alone prove neither.
  const expectedBatch = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(
    (object) => object.type === "table" && object.name === "route_batches",
  );
  const actualBatch = database.prepare(
    "SELECT sql FROM main.sqlite_schema WHERE type = 'table' AND name = ?",
  ).get("route_batches");
  if (expectedBatch === undefined || typeof actualBatch?.sql !== "string" ||
      normalizeSqlStructure(actualBatch.sql) !== normalizeSqlStructure(expectedBatch.sql)) {
    throw new Error("schema-v12 scope-command route batch branch contract is not exact");
  }

  const lifecycleColumns: readonly RequiredColumn[] = [
    ["scope_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["scope_claim_child_ordinal", "INTEGER", 1],
    ["scope_claim_child_kind", "TEXT", 1],
    ["state", "TEXT", 1],
  ];
  assertRequiredColumns(database, "route_batches", [
    ["batch_id", "TEXT", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 0],
    ["scope_claim_epoch", "INTEGER", 0],
    ["scope_claim_kind", "TEXT", 0],
    ["scope_claim_shape", "TEXT", 0],
    ["scope_claim_child_ordinal", "INTEGER", 0],
    ["scope_claim_child_kind", "TEXT", 0],
    ["state", "TEXT", 1],
  ]);
  assertUniqueColumns(database, "route_batches", [
    "batch_id", "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind",
    "scope_claim_shape", "scope_claim_child_ordinal", "scope_claim_child_kind",
  ]);
  assertExactForeignKey(database, "route_batches", "fleet_scope_lifecycle_child_ref", [
    ["scope_claim_id", "scope_claim_id"],
    ["scope_claim_epoch", "scope_claim_epoch"],
    ["scope_id", "scope_id"],
    ["scope_claim_kind", "scope_claim_kind"],
    ["scope_claim_shape", "scope_claim_shape"],
    ["scope_claim_child_ordinal", "child_ordinal"],
    ["scope_claim_child_kind", "child_kind"],
    ["batch_id", "child_authority_id"],
  ]);
  assertDeferredForeignKeyText(
    database,
    "route_batches",
    `FOREIGN KEY (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, batch_id
     ) REFERENCES fleet_scope_lifecycle_child_ref (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, child_ordinal, child_kind, child_authority_id
     ) DEFERRABLE INITIALLY DEFERRED`,
  );

  assertRequiredColumns(database, "scope_drains", [
    ["drain_id", "TEXT", 1],
    ...lifecycleColumns,
  ]);
  assertUniqueColumns(database, "scope_drains", [
    "drain_id", "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind",
    "scope_claim_shape", "scope_claim_child_ordinal", "scope_claim_child_kind",
  ]);
  assertExactForeignKey(database, "scope_drains", "fleet_scope_lifecycle_child_ref", [
    ["scope_claim_id", "scope_claim_id"],
    ["scope_claim_epoch", "scope_claim_epoch"],
    ["scope_id", "scope_id"],
    ["scope_claim_kind", "scope_claim_kind"],
    ["scope_claim_shape", "scope_claim_shape"],
    ["scope_claim_child_ordinal", "child_ordinal"],
    ["scope_claim_child_kind", "child_kind"],
    ["drain_id", "child_authority_id"],
  ]);
  assertDeferredForeignKeyText(
    database,
    "scope_drains",
    `FOREIGN KEY (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, drain_id
     ) REFERENCES fleet_scope_lifecycle_child_ref (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, child_ordinal, child_kind, child_authority_id
     ) DEFERRABLE INITIALLY DEFERRED`,
  );

  assertRequiredColumns(database, "fleet_rotate_operation", [
    ["operation_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["immutable_request_digest", "TEXT", 1],
    ["executor_epoch", "INTEGER", 1],
    ["executor_deployment_epoch", "INTEGER", 1],
    ["executor_lease_owner_id", "TEXT", 1],
    ["executor_lease_deadline_at_ms", "INTEGER", 1],
  ]);
  assertUniqueColumns(database, "fleet_rotate_operation", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind",
    "scope_claim_shape", "immutable_request_digest",
  ]);
  assertUniqueColumns(database, "fleet_rotate_operation", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "executor_epoch",
    "executor_deployment_epoch", "executor_lease_owner_id", "executor_lease_deadline_at_ms",
  ]);

  assertRequiredColumns(database, "fleet_rotate_child_ref", [
    ["operation_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["step_ordinal", "INTEGER", 1],
    ["child_kind", "TEXT", 1],
    ["child_authority_id", "TEXT", 1],
    ["immutable_request_digest", "TEXT", 1],
    ["creator_executor_epoch", "INTEGER", 1],
    ["creator_deployment_epoch", "INTEGER", 1],
    ["immutable_child_digest", "TEXT", 1],
  ]);
  assertUniqueColumns(database, "fleet_rotate_child_ref", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind",
    "scope_claim_shape", "step_ordinal", "child_kind", "child_authority_id",
  ]);
  assertUniqueColumns(database, "fleet_rotate_child_ref", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind",
    "scope_claim_shape", "step_ordinal", "child_kind", "child_authority_id",
    "immutable_request_digest", "creator_executor_epoch", "creator_deployment_epoch",
    "immutable_child_digest",
  ]);
}

function assertSchemaObjects(
  database: AuthoritySchemaSqlV12,
  composition: "standalone" | "rotate" | "full",
): void {
  // This owned table is the structural parent of the final-v12 claim-owned
  // mutation link. Inspect the real SQLite key rather than trusting DDL text:
  // order and BINARY collation are part of the FK identity.
  assertUniqueColumns(
    database,
    "fleet_scope_lifecycle_child_ref",
    LIFECYCLE_CHILD_MUTATION_PARENT_COLUMNS,
  );
  const expectedSchemaObjects: readonly SchemaObject[] = composition === "standalone"
    ? SCHEMA_OBJECTS
    : composition === "rotate"
      ? [...SCHEMA_OBJECTS, ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT]
      : [
        ...SCHEMA_OBJECTS,
        ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT,
        ...SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS,
      ];
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM sqlite_schema
     WHERE name IN (${expectedSchemaObjects.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...expectedSchemaObjects.map((object) => object.name)) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
    readonly sql: string | null;
  }>;
  if (rows.length !== expectedSchemaObjects.length) {
    throw new Error("schema-v12 scope-command authority objects are missing");
  }
  const actual = new Map(rows.map((row) => [row.name, row]));
  for (const expected of expectedSchemaObjects) {
    const row = actual.get(expected.name);
    if (
      row === undefined ||
      row.type !== expected.type ||
      row.tbl_name !== expected.tableName ||
      typeof row.sql !== "string" ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new Error(`schema-v12 scope-command authority object mismatch: ${expected.name}`);
    }
  }

  const ownedTableNames = [
    "fleet_scope_command_claim",
    "fleet_scope_lifecycle_child_ref",
  ] as const;
  const auxiliary = database.prepare(
    `SELECT type, name, tbl_name
     FROM sqlite_schema
     WHERE sql IS NOT NULL
       AND type IN ('index', 'trigger')
       AND tbl_name COLLATE NOCASE IN (${ownedTableNames.map(() => "?").join(", ")})
     ORDER BY type, name`,
  ).all(...ownedTableNames) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
  }>;
  const expectedAuxiliary = expectedSchemaObjects
    .filter((object) =>
      (object.type === "index" || object.type === "trigger") &&
      ownedTableNames.some((tableName) => tableName === object.tableName)
    )
    .map((object) => `${object.type}:${object.name}:${object.tableName}`)
    .sort();
  const actualAuxiliary = auxiliary
    .map((object) => `${object.type}:${object.name}:${object.tbl_name}`)
    .sort();
  if (
    actualAuxiliary.length !== expectedAuxiliary.length ||
    actualAuxiliary.some((object, index) => object !== expectedAuxiliary[index])
  ) {
    throw new Error("schema-v12 scope-command authority has unexpected owned auxiliary objects");
  }
}

/**
 * Installs the final table/FK shapes for the schema-v12 scope-command claim and
 * common lifecycle-link slice. The caller owns clean creation of the asserted
 * parent tables. This fragment alone is not a publishable schema-v12 authority:
 * the full installer must also add the separately reviewed recovery owner/release
 * guards, mutation-admission guards, and concrete rotate authority before writing
 * the route-authority v12 migration row.
 */
export function installScopeCommandAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
  assertAuthorityConnection(database, true);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 scope-command authority",
  );
  assertParentContracts(database);
  database.exec("SAVEPOINT install_scope_command_authority_schema_v12");
  try {
    database.exec(`${SCOPE_COMMAND_CLAIM_TABLE_SQL};`);
    database.exec(`${SCOPE_LIFECYCLE_CHILD_REF_TABLE_SQL};`);
    database.exec(`${ONE_RUNNING_CLAIM_INDEX_SQL};`);
    for (const sql of Object.values(TRIGGER_SQL)) database.exec(`${sql};`);
    assertScopeCommandAuthoritySchemaV12(database);
    database.exec("RELEASE install_scope_command_authority_schema_v12");
  } catch (error) {
    try {
      database.exec("ROLLBACK TO install_scope_command_authority_schema_v12");
      database.exec("RELEASE install_scope_command_authority_schema_v12");
    } catch {
      // Preserve the installation failure. A separately terminated outer
      // transaction makes this connection the caller's responsibility.
    }
    throw error;
  }
}

/**
 * Fails closed on a wrong connection, incompatible parents, or changed owned
 * object. The rotate composition admits exactly its shared reverse guard; it
 * is not a caller-supplied auxiliary-object allowlist.
 */
export function assertScopeCommandAuthoritySchemaV12(
  database: AuthoritySchemaSqlV12,
  composition: "standalone" | "rotate" | "full" = "standalone",
): void {
  assertAuthorityConnection(database, false);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 scope-command authority",
  );
  assertParentContracts(database);
  assertSchemaObjects(database, composition);
  const violations = database.prepare("PRAGMA foreign_key_check").all();
  if (violations.length !== 0) {
    throw new Error("schema-v12 scope-command authority has foreign key violations");
  }
}
~~~~

END OF COMPLETE SEALED REVIEW INPUT. Review the proposed scope now; do not request tools.
