# Stage 4 — complete claim-owned purpose-parent supplemental scope

**Status:** `[V] SOLE SCOPE REVIEW COMPLETE: REQUEST CHANGES / LOCAL REPAIRS RECORDED / [A] MATERIAL OPTION A1–A4 PROPOSED / [U] NOT ACCEPTED OR IMPLEMENTED`.

`[V]` This is a locally repaired successor, not the externally reviewed bytes. The immutable initial
packet is `stage-04-claim-purpose-parent-scope-packet-20260910.md`, SHA-256
`0f1fb3406a8f35eee8feb5571218595235818acf287816d3c24764b4fea15d8b`.
The review receipt is `../reviews/internal-alpha/stage-04-claim-purpose-parent-scope-review-20260910.md`.
Section 10 proposes the complete material correction; it has not received a second scope review.

## 1. Authority and honest scope

`[V]` Boss authorized preparation of the complete six-purpose supplemental scope packet and one Opus
review, explicitly retaining Stage 8/9 behavior ownership and prohibiting implementation of unsettled
design. Decision #62 removes routine SHA-copy stops; it does not select the material choices below.
The original Stages 1–16 goal `01a062c5-41af-7450-9d72-399d28075ad8` is retained. Its product record reported blocked at preparation; no tool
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

`[V]` The old C-domain gate cited by the reviewer was already closed by Decision #61; restore/retention
and profile-parent closure followed under #63/#64. The current predecessor is the Stage-3 profile-parent
handoff dated 2026-09-10, SHA-256 `89d286346f81eab458a08ecd2f89a62cca61d75119f72ce92f18006f7dd1d1eb`.
`.verify-stage-03-profile-parent-key.mjs --postimages` revalidated 49 inputs/3 outputs and 27 old
restore inputs/4 unchanged A outputs. No new C-domain Boss confirmation is required. These later
decision bodies were absent from the sealed reviewer excerpts; that evidence limitation is retained.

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

`[A]` Retain six explicit typed bindings as the recommended cut, with independently named birth and
terminal predicates. This is not a proof that six is the absolute minimum table count: drain/retire
have the same column shape, and a discriminator alone is not a forbidden nullable mega-table
(Decision #48 and falsified.md:901–906 provide the counterexample). The review endorsement of
absolute six-way minimality is therefore too broad. The selected recommendation trades two similarly
shaped declarations for explicit purpose ownership; no generic admission API is proposed. Shared
generation helpers may emit exactly owned declarations, but may not copy rowid-dependent guards.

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
timing correction to Decision #47, not an ordinary SQL detail. Deferring W -> M instead would
change the FK for every ordinary/lazy/FAILED arm, not just these two claim-owned purposes.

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
nullable previous reconciliation, Transcript version proof and Workspace version proof. The last
two FKs are four-column `(org_id,agent_id,session_id,version)` references, NOT five-column
head/manifest references whose nullable member would bypass MATCH SIMPLE checking. Use existing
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
   route row has an existing DEFERRED edge to its retained batch cleanup operation. This proposal
   requires both secondary rows already committed before binding birth; the new binding-to-route
   edge remains immediate. Do not mislabel the existing transitive edge immediate.

`[A]` The capture/restore bindings additionally have the two deferred W edges specified in §5.
No new parent candidate key on an existing relation is necessary for these edges: current W already
has `UNIQUE(Session,operation_id,mutation_id)`, retirement has `UNIQUE(Session,retirement_id)`, startup
has `UNIQUE(Session,route_id)`, and cleanup routes have `UNIQUE(Session,recovery_operation_id,route_id)`.
The literal annex must confirm actual PRAGMA keys/collations and all transitive references on both
drivers before claiming this recommendation executable.

## 4. Six complete admission families

`[A]` Binding birth: product Agent/Session ACTIVE; admission epoch equals current A deployment; no
TURN owner; exact pending PSE Admin id, post-CAS row version/lifecycle/previous reconciliation, base
Transcript/Workspace pair and DRAINING admission; exact current unexpired RUNNING claim reached
through the typed secondary and earlier-committed common child. M must be globally ABSENT.

`[A]` M birth: service-only ADMIN/EXCLUSIVE/RUNNING, all four claim fields non-null, exact current
claim and child, and one already visible compatible binding with exact snapshots. No predicate at
binding birth may demand an existing M. Claim link stays solely on M. Admission epoch is fenced
to current A; route epoch matches immutable G and may legitimately differ from admission epoch.

`[A]` Join predicates explicitly compare retirement.route_id to header.route_id and its C/scope/epoch/
batch to the common child/G; startup.route_id and its full member/G/C tuple to the header; cleanup
route.route_id to the header and recovery_operation_id to cleanup_operation_id, then its operation/
batch/startup tuple. A same-Session FK alone never proves these correlations.

`[A]` The existing common-child guard remains independently required. DRAIN binds exact DRAINING G
through PSE current route/generation and exact DRAINING drain; STARTUP_BATCH binds exact PREPARED G
through PSE prepared route, no current route, exact PREPARED batch (STARTUP/RESTORE) or CLEANING batch
(CLEANUP). It is not relaxed for an easier positive control. Current creator attribution must not be
confused with current deployment/claim owner after a restore.

| Purpose | Additional secondary precondition at birth | What a successful terminal M must prove |
|---|---|---|
| SCOPE_DRAIN | Same-route retirement belongs to exact DRAIN common child, state DRAINING or BOUND; copy exact state. PSE HOT. | The same retirement reached FROZEN, or its exact attributed COMPUTE_LOST result; no capture success, compute removal, whole-drain retirement or claim release is inferred. See §10 for transition ownership and loss settlement. |
| ROUTE_RETIRE | Same-route retirement is CAPTURED, COMPUTE_LOST or REMOVED; copy exact state. CAPTURED/COMPUTE_LOST evidence must already be complete. PSE lifecycle/pointers equal the locked admitted snapshot. | The same retirement is CLEANED, compute/residue evidence is complete and the old route is detached before its terminal state; a capture alone is not retirement, whole-drain completion or claim release. Loss settlement is the explicit new edge proposed in §10 A2. |
| WORKSPACE_CAPTURE | Same-route retirement is FROZEN with complete exact compute binding; Workspace base agrees with retirement and PSE. PSE is CAPTURING after its exclusive admission CAS. W id is pre-minted and globally absent. | Exact bound W is SUCCEEDED CAPTURE, its candidate is READY and the exact fenced Workspace/context publication completed; M has its required committed context digest. |
| RESTORE | Exact startup INTENDED, current source Workspace pair, PSE RESTORING, no compute allocation receipt. W id is pre-minted and globally absent. | Exact bound W is SUCCEEDED RESTORE for that source and destination/startup, with startup still INTENDED; no Health or activation credit. Owner clearing is conditional on §10 A1. |
| STARTUP | Exact startup INTENDED, ALLOCATED or HEALTHY, with its exact prior SUCCEEDED RESTORE W and source Workspace pair; copy phase. Prior restore M is terminal. PSE RESTORING. | Same startup HEALTHY with exact allocation/Health evidence. The proposed §10 A1 blocker and separately scope-authorized all-member activation are material choices, not an unowned PSE write or ACTIVE credit for this M. |
| CLEANUP | Exact cleanup operation RUNNING, exact same-Session cleanup route CLAIMED, BOUND, COMPUTE_REMOVED or RESIDUE_REMOVED; copy state. Startup CLEANUP_REQUIRED, batch CLEANING, no RUNNING restore W for that route. PSE RESTORING. | The exact cleanup route is COMPLETED with required removal/residue evidence. This is not by itself whole-batch cleanup or scope release. |

`[A]` These are proposed per-mutation substate gates, not statements that the operational writers exist.
In particular STARTUP may not run before successful hydration, capture may not run at merely DRAINING,
and cleanup may not bypass an unresolved restore. Actual external receipt validation stays with Stage 9.
Tests using private SQL must label their synthetic receipt data and cannot establish Docker or RPC safety.

`[A]` Root ABORTED/EXPIRED retains the immutable binding and all incomplete typed operation evidence.
It does not automatically terminalize W, delete compute, release a claim, erase an operation, or restore
a stable PSE shape. A later retry gets a fresh Admin id and binding only after the existing attempt is
terminal and the complete current typed graph again satisfies the admission matrix. A nonterminal
Workspace operation remains a blocker. Existing RESTORE recovery does not cover CAPTURE; the new
complete CAPTURE reconciliation proposed in §10 A3 requires material selection. Do not claim an
existing dedicated CAPTURE reconciler or defer its physical dependency to Stage 9. No new same-M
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
operation id, kind, Session, M, source proof and typed route/retirement. Precisely, for claim-owned
M there is exactly one binding for `(Session,M)` AND its arm literal implies `NEW.kind=CAPTURE`
IFF capture binding, `NEW.kind=RESTORE` IFF restore binding; swapping kind alone must reject. W source service/trace equals M;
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
require exactly one raw row for ADMIN and zero for TURN. Inject a literal purpose per typed arm
and compare it to M.purpose. Claim non-null IFF that row is the corresponding claim-owned arm;
claim-null excludes all six. SCOPE_DRAIN/WORKSPACE_CAPTURE/STARTUP/CLEANUP require claim non-null.
Other arms retain their own exact ordinary/navigation/lazy/FAILED topology predicates: raw count
alone does not prove recovery compatibility. Counting only compatible rows would hide an extra arm.

`[A]` The shared validation projection contains only exact Session, M id, literal purpose, lifecycle/
row-version/previous-reconciliation snapshot, source C and route tuple. The four base-proof fields
are checked separately on claim arms; they are NOT added to frozen ordinary/navigation layouts.

`[A]` Binding birth rejects any globally existing M and an occupied own PK. The arm-typed raw-count
M-birth check rejects two pending parents. Do not alter frozen ordinary parent birth/history guards
to scan the new tables: both pending rows must be resolved before their deferred M FK can COMMIT. Parent -> M FK plus M's mandatory birth comparison makes
both ends total at COMMIT. No update/delete/replacement of a binding is legal, including same-value
UPDATE, INSERT OR REPLACE, REPLACE, conflict-update UPSERT and rowid pseudo-column access attempts.
Coverage cannot depend on recursive DELETE triggers; OFF remains an unsupported-mode attack control.

`[A]` Each new relation owns its table and four local guards: `<table>_birth_exact`, `_no_replace`,
`_immutable`, `_retained`. Cross-owner XOR, W reverse equality and terminal/secondary ownership guards
belong to `session-authority-v12-cross-guards.ts`; mutation root state/history remains its existing
owner. These are reject-only guards. The complete object count includes cross guards and must be
measured after full literal generation; “six tables × five objects” is not the global manifest.
The six WITHOUT ROWID no-replace guards check only their sole PK; they contain no rowid references
and no storage-positive object. Pseudo-rowid rejection is a prepare-time negative control.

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

`[A]` The existing 25-relation #60 cut remains intact. Six bindings alone give 31 relations:
23 fresh-owned (17 existing draft declarations + six typed bindings), eight retained structural owners.
The COMPLETE successor recommendation adds the capture-recovery table in §10: 32 relations,
24 fresh-owned and eight existing. This is an explicit unaccepted scope expansion, not an inventory
already generated. The old 76-table/503-object/15-M-FK inventory is only the unchanged baseline.
There are zero additional production owner paths and no new exports granting lifecycle operations.
Only the three listed schema owners, M/cross-guard closure, associated tests, and the existing position
manifest generator/inventory need these proposed changes. Cross guards may touch route_retirements,
prepared_route_startups, prepared_route_startup_cleanup_routes, workspace_operations, PSE, scope/
batch/claim and route closure; zero new owner paths does NOT mean zero new objects on old tables.
Frozen R/P/A predecessor bytes do not change.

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
edges while preserving W -> M immediate; complete XOR/reverse/history closure and §10 A1–A4; complete #60 inventory 25 -> 32.
This packet does not authorize an unnoticed different option if review exposes a contradiction.

`[U]` Attack the five most likely failures before selecting literal work:

- Does a binding become a meaningless authorization token because its real secondary join is weak?
- Can Workspace bind the wrong operation, omit it at COMMIT, or require an impossible cyclic order?
- Do proposed birth/terminal substates accidentally forbid a necessary genuine retry or cleanup path?
- Can current-owner fences be bypassed after restore, or do they wrongly rewrite creator history?
- Can a narrower green suite hide broken ordinary/lazy/FAILED graphs or a committed partial terminal?

`[V]` The sole read-only high Opus scope review is COMPLETE, REQUEST CHANGES (P0:4/P1:6/P2:6/P3:4),
on the immutable initial packet and sealed input, not this successor. No SQL was executed by the
reviewer. Its source omissions and all original findings remain in the receipt. No second scope
review or Fable pass is requested. Literal-annex review remains a distinct unused gate.

## 10. Post-review material resolution — recommended Option A, NOT accepted

`[V]` The sole review returned REQUEST CHANGES, P0:4/P1:6/P2:6/P3:4. Its twenty findings,
counterexamples and recommendations remain immutable in the review record. Ordinary corrections in
this successor are local repairs, not an external PASS. The new material recommendation below was
developed after that review and has NOT received a second scope review. Boss's one-review rule remains.

`[R]` Neither “terminate at HEALTHY then make an unowned PSE write” nor “leave capture recovery for
Stage 9 and count a negative test as closure” is an acceptable complete solution. The first silently
changes the closed transitional ownership rules; the second moves a required physical dependency
past Stage 4. The initial reviewed packet’s six-family terminal cells and 31-relation cut are superseded
PROPOSALS wherever corrected here. Only the complete successor recommendation may feed later
literal generation after material selection; do not mix initial and successor terminal contracts.

`[V]` There is an earlier instance of the same ownership conflict: Decision #46 requires the common
Fleet child to be committed before claim-Admin birth, while that birth requires PSE's prepared/current
route pointer. Fleet batch preparation already commits RESTORING/prepared before its first RESTORE
M. Atomic RESTORE-to-STARTUP handoff alone cannot close that initial interval. The existing four
RESTORING arms in lifecycle.md and route-turn-authority.md do not include this Fleet graph. This is
accepted-spec drift requiring an explicit material correction, not permission to weaken core principles.

### A1. Derived Fleet transition blocker, never generic unowned authority

`[A]` Explicitly add one Fleet transition-ownership family to the normative PSE ownership matrix,
derived from existing retained rows rather than a new writable owner table or PSE selector:

- RESTORING/prepared/no current route: exact FLEET G/S/member, PREPARED or CLEANING batch, exact
  already-committed STARTUP_BATCH common child, its RUNNING retained scope claim, and no Turn.
- CAPTURING/current DRAINING route: exact FLEET route/retirement/drain/common DRAIN child, RUNNING
  retained scope claim, and no Turn. The exact retirement/Workspace substate must account for whether
  capture is pending, succeeded, failed, or in the new capture reconciliation below.
- Either one current RUNNING compatible claim Admin (PSE DRAINING), OR no current mutation and the
  complete typed Fleet blocker (PSE OPEN). The blocker is exclusive with lazy/FAILED recovery and
  forbids ordinary/Turn admission even when its claim lease has expired or deployment is stale.
- Retention and permission are distinct: an expired/stale RUNNING claim can retain a blocker, but
  grants zero execution authority. Only the existing claim-recovery protocol restores a current
  executable scope handle. No expired M is renewed or taken over, and no raw id is a capability.
- Leaving a blocker requires either the exact next claim-Admin admission, complete batch activation,
  complete cleanup/source restoration, or the explicit compute-loss settlement in A2. Every route,
  startup, batch, drain, retirement, claim-release and PSE reverse guard must preserve this conjunction.
  No arbitrary ownerless transitional row may COMMIT.

`[A]` This explicitly supersedes the “only lazy RECOVERY_REQUIRED may be ownerless transitional”
sentences for this bounded FLEET family. It does not add a Session waiting drain, permit two M owners,
give a scope claim access to another Agent/Session, or make a tenant/model output authority. The
control-plane claim and typed graph own the interval; “no current mutation” is not “no authority.”
No new data-changing trigger path is required: these are physical reject-only cross-owner conditions.

`[A]` STARTUP M succeeds at HEALTHY only, atomically clearing its own pointer into the exact blocker.
RESTORE M succeeds at SUCCEEDED W while startup remains INTENDED, then clears into that same exact
blocker. The later existing whole-batch activation owns ZERO new mutation roots and is authorized by
the exact current scope claim, complete ordered healthy member set and each member's retained
successful RESTORE/STARTUP provenance. It changes all N Sessions/routes/startups/batch/scope in one
transaction. Lock scope before all Session keys in canonical BINARY order; any missing, foreign,
busy, stale or partial member rolls back the whole set. It is neither a generic unleased PSE write
nor a single-route activation. Per-member success grants no batch/claim-release credit.

`[A]` Successful WORKSPACE_CAPTURE publishes its exact READY candidate/context and terminal M,
then clears into the CAPTURING Fleet blocker. ROUTE_RETIRE may subsequently acquire the exact next
Admin there. This avoids inventing a successful CAPTURING-to-HOT edge solely to split the operations.
Successful CLEANUP clears into the exact cleanup blocker until the existing complete ordered cleanup
transaction detaches all prepared pointers and restores their recorded honest source states. No generic
RESTORING-to-stable setter is added. Missing retained source evidence remains a material annex failure,
not a license to guess NEW/COLD/EXPIRED from a nullable manifest alone.

### A2. Compute loss returns only the last already durable Workspace, never fabricated capture

`[A]` Select an explicit HOT/CAPTURING -> COLD compute-loss reconciliation edge guarded by the
same-Session retained retirement's complete attributed COMPUTE_LOST receipt. The transition retains
the byte-identical current Workspace version/manifest, Transcript version/head and committed cwd/env;
it advances no Workspace proof and claims no capture or durability of unpublished volatile changes.
The operation retains the exact source/current proof and explicit loss attribution before detaching
the old route. That durable checkpoint, not a missing compute instance, is the recoverable source.

`[A]` This is a new closed lifecycle edge, NOT the normal successful-capture CAPTURING -> COLD edge
and NOT a new FAILED entry. Use the existing immutable retirement loss fields and its typed binding
as retained evidence; no new lifecycle-reconciliation aggregate arm or writable generic reason table.
The fixed predicate must require outcome COMPUTE_LOST, an exact non-null attributed loss operation,
source Session/route/C agreement, unchanged current proof/context, and terminal cleanup accounting.
No instance may be deliberately destroyed first to manufacture this exception; ordinary destruction
still follows the existing durability barrier. Actual compute-loss observation remains Stage-9-owned.

`[A]` If no exact retained durable proof/context can be established, this edge is unavailable and the
typed blocker remains. Do not fabricate a checkpoint, reuse the lazy FAILED reason, call absent compute
a successful capture, or silently discard a published candidate. This recommendation prefers a
recoverable last checkpoint over adding a new FAILED taxonomy; Boss must explicitly select it.

### A3. Complete capture-abort physical reconciliation, not a Stage-9 schema deferral

`[A]` Add exactly one retained relation `platform_workspace_capture_recoveries`, owned by the existing
`session-workspace-v12-schema.ts`. It is a typed reconciliation of a failed CAPTURE attempt, not an
Admin purpose parent, a new mutation takeover topology, or a generic Workspace recovery dispatcher.
The complete proposed #60 cut becomes 32 relations: 24 fresh-owned and eight existing structural
owners. Six purpose bindings remain six; this seventh new table is excluded from their purpose XOR.

`[A]` Recommended ordered columns:

```text
recovery_operation_id,
org_id, agent_id, session_id,
capture_operation_id, capture_admin_operation_id, retirement_id, candidate_generation,
base_workspace_version, base_workspace_manifest_id,
source_cwd, source_agent_env_json, source_context_digest,
service_principal_id, trace_id, reason, creator_deployment_epoch,
state, terminal_capture_result, terminal_lifecycle_state, created_at_ms, completed_at_ms
```

`[A]` All are NOT NULL except the nullable base manifest and three terminal fields. Form is STRICT,
WITHOUT ROWID; PK is canonical UUIDv4 `recovery_operation_id`; sole extra UNIQUE is global
`capture_operation_id` (existing W ids are global). Source identifiers retain parent BINARY domains;
candidate/deployment are positive INTEGER; base version is nonnegative; cwd/env/context use the
existing exact canonical codec and SQL backstops. No schema DEFAULT, generated field, hidden rowid,
raw lease capability, second verifier, copied claim-link tuple, or independent source-C selector.

`[A]` State is exactly CLAIMED or COMPLETED. CLAIMED requires all three terminal fields NULL;
COMPLETED requires non-null terminal_capture_result in (ABORTED, EXPIRED), terminal_lifecycle_state
in (HOT, COLD), and completed_at_ms >= created_at_ms, all database-time INTEGERs. Birth/terminal
guards prove the corresponding exact facts; nullable CHECK evaluation alone is insufficient.
The proposed candidate FK maps candidate_generation to parent manifest_generation. Source context
must equal the retained pre-capture context, not a caller-supplied replacement.

`[A]` Immediate FKs: exact Session; W `(Session,capture_operation_id,capture_admin_operation_id)`;
M `(Session,capture_admin_operation_id)`; retirement `(Session,retirement_id)`; candidate
`(Session,candidate_generation)`; Workspace proof `(Session,base_workspace_version)`; and service
principal. All exist already; no new candidate parent key is needed. Source C, the four-field common
claim link and route identity are reached through the immutable original M and capture binding, not
duplicated or inferred from the new recovery id. No new deferred edge is introduced by this table.

`[A]` Birth is CLAIMED at database time, terminal fields NULL. It requires the exact old CAPTURE W
RUNNING, the original M either already ABORTED/EXPIRED or database-time expired RUNNING, an exact
FROZEN/COMPUTE_LOST retirement, exact unpublicized BUILDING/READY candidate, unchanged base proof/
context and the matching current executable scope-claim handle. Reason is exactly
CAPTURE_OWNER_FAILURE, CAPTURE_DB_EXPIRY or DEPLOYMENT_RESTORED, with the corresponding actual
attributed cause/fence, not a caller label. A current non-expired M cannot be stolen based on process
observation. Birth fences original W publication; if original publication won first, no recovery row
is inserted and its retained exact result is read instead.

`[A]` First-creator service/trace/cause/epoch/source fields are immutable; current authority is the
existing scope claim's current owner tuple, revalidated on every recovery write. No independent
recovery lease or same-M verifier rotation exists. Claim-owner recovery may resume the retained
capture-recovery row through its same source facts, but cannot change original M identity or creator
attribution. A different recovery id cannot claim the same W; exact retry compares retained fields.

`[A]` Completion is one authority transaction: classify original M ABORTED/EXPIRED when needed,
terminalize exact W with the corresponding result, make the unpublicized candidate ORPHANED, restore
the honest HOT source when exact frozen compute remains or apply A2's COLD loss edge, clear the old
Admin pointer when present, then seal recovery COMPLETED with exact result/lifecycle/database time.
COMPLETED requires those exact terminal facts; it grants no object deletion, compute removal, claim
release or capture-publication credit. An expired-claim/stale-deployment handle cannot execute this
transaction; it must first pass the existing scope-claim recovery protocol. The original mutation
is terminalized, never taken over. New capture admission uses a fresh M/binding/W/candidate only
after this retained reconciliation closes and all current admission predicates are rechecked.

`[A]` Local no-replace covers both PK and capture-operation UNIQUE, immutable source/content guards
close all UPDATE/UPSERT identity paths, retained DELETE protection is unconditional, state permits
only CLAIMED -> COMPLETED, and cross guards prove birth/terminal exactness and old-writer fencing.
The new table and reject-only guards add no seventh schema-trigger DML path. Stage 4 freezes this
physical contract and real-parent structural fault/retry proofs. Stage 9 still implements the named
authenticated reconciler and external filesystem/compute work; negative-only retry credit is rejected.

### A4. Terminal scope and complete tests

`[A]` Per-Session SCOPE_DRAIN/ROUTE_RETIRE completion is never whole-drain completion. The existing
scope controller proves all members' exact terminal retirements and pointer shapes, changes drain
to RETIRED, and releases the claim under its accepted exact child/rotate conjunction. This is a
separate scope-authorized all-member transaction, not an unleased Session writer or a new purpose.
Keep all eight current structural owners and six existing schema-DML paths unchanged.

`[U]` Before literal freeze, extend the full structural schedules with initial Fleet intent before
first M; RESTORE->STARTUP and CAPTURE->RETIRE intervals; every terminal/owner-clear ordering; all
N-member activation/cleanup/drain fault positions and forbidden partial COMMITs; capture-recovery
birth/old-writer race/completion/resume; current/expired/restored claim control; unchanged proof/context
on loss; and disjoint lazy/FAILED/Fleet owner arms. Every final terminal order must be written with
actual complete postimages and independently falsified before implementation. An inability to prove
this proposed material contract is a real gate, not permission for a partial publisher or new fallback.

### Selection boundary

`[A]` Recommend Option A1–A4 as ONE bounded semantic/physical correction, alongside the six bindings
and the two disclosed deferred W edges. It preserves complete six-purpose scope and dependency order,
closes the missing recovery family and explicitly assigns authority during transitional intervals.
An atomic Admin-to-Admin handoff alone is not recommended: it cannot account for the already committed
initial Fleet preparation interval. Merely accepting ownerless PSE writes or deferring recovery to a
later stage is rejected. No part of Option A is claimed accepted or independently re-reviewed.

`[U]` Boss must select this real material correction before a new ACCEPTED decision or literal
implementation. Selection would update decisions.md, route-turn-authority.md and lifecycle.md together;
core-principles.md stays unchanged because no principle weakening is proposed. Full source/test annex
generation and its own single independent review still precede intended RED and fresh-only GREEN.
There is no new routine SHA-copy confirmation and no new goal. This packet/review does not complete
Stage 4 or authorize Stage-8/9 behavior.
