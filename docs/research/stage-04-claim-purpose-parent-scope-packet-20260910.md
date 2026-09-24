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
