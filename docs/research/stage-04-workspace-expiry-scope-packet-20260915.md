# Stage 4 — Workspace expiry and ordinary lifecycle authority correction

## 1. Status, authority and invariant

`[V]` Boss's latest instruction, "其余按你的建议继续", authorizes preparation of the
recommended correction. The original goal 01a062c5-41af-7450-9d72-399d28075ad8 now reports
ACTIVE. No replacement goal or routine digest confirmation is needed. This is a proposed
material scope, not an ACCEPTED decision, literal implementation annex or Stage-4 receipt.

`[V]` The control plane owns Session execution, Workspace retention and expiry. The
sandbox, a model, a caller clock, or possession of a purpose string cannot authorize a
write. Session identity and the full Transcript outlive expired Workspace files. The
invariants are core-principles §§2, 4, 8 and 10; durable-store §4.2; lifecycle's COLD-to-
EXPIRED row. Stage 9 owns the operational scheduler/byte deletion, not missing Stage-4
physical authority. Decisions #62, #65 and #66 remain binding.

`[V]` Preserved branch: feat/assistant-ui-agent-messaging; HEAD:
0d6c56d9bf17a468300880ee98086d32f1b72a3d; index SHA-256:
405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b.
The repository's 261 runtime files remain the preimplementation baseline. The complete
338-file repair candidate is frozen at
/tmp/agent-platform-stage4-commit-keys-lifecycle-20260914/skeleton/runtime.
Its r2 annex SHA is 17f59e69eb8ce271ac40eefe112f62c8c8983d4ae047ba9878be3dfd8e659dd5.
Neither that isolate nor either earlier reviewed isolate is edited by this proposal.

## 2. Verified gap and current-source inventory

`[R]` stage-04-ordinary-expiry-scope-probe-20260914-r2.json records two intended missing-
exception failures after actual Fleet DOWN/loss settlement and claim release. Both native
drivers COMMIT an ownerless COLD-to-EXPIRED PSE update while Workspace remains ABSENT.
The first syntax-failing probe is not RED evidence. The 2,288-test aggregate excludes this
probe and cannot establish expiry closure.

`[V]` Decisions #47/#48 freeze seven ordinary purposes and the 19-column, five-object
platform_ordinary_admin_mutation_purposes carrier. WORKSPACE_EXPIRE is absent. The current
mutation root and ordinary birth contracts likewise do not select it. Adding it is a
material discriminator change, not an alias for RESTORE, ROUTE_RETIRE or COMPACTION.

`[V]` In the frozen candidate, session-proof-ledger-v12-schema.ts:121–153 supplies a
seven-column immutable Workspace proof with no timestamp. PSE selects its version and
manifest; its general updated_at_ms is not a Workspace-use clock. workspace_operations
has started_at_ms and finished_at_ms (session-workspace-v12-schema.ts:40–41); mutation
timestamps are started_at_ms and ended_at_ms (session-mutation-v12-schema.ts:105–106).
None is an accepted complete last-use policy. A MIN/MAX over historical rows would
require an independently selected set of qualifying events, not merely available columns.

`[V]` Historical control-plane-authority.ts:8991–9012 refreshes retention at publication;
9091–9110 refreshes it at successful PRESENT restore; 9154–9190 checks the deadline and
atomically detaches/orphans. Its WORKSPACE_RETENTION_MS is exactly 2,592,000,000 ms.
These are inspected historical facts, not a fresh-v12 fallback or selected clock contract.

`[V]` The current candidate's workspace_candidate_current_proof_reverse_guard
(session-workspace-v12-schema.ts:401–413) forbids orphaning the currently selected READY
candidate. Therefore the legal expiry transaction must select its newer detached proof
before orphaning the old candidate. "Orphan first" cannot be the literal positive schedule.

`[V]` Candidate allocation currently accepts only INTERACTION_TURN and claim-owned
WORKSPACE_CAPTURE (same file:371–387). HOT-to-CAPTURING currently requires the exact Fleet
claim/retirement graph (session-authority-v12-cross-guards.ts:26–52). This is not ordinary
HIBERNATE authority. Decision #48 explicitly leaves purpose-specific finalizers open.
Section 7 inventories that distinction instead of claiming the ordinary path is built.

## 3. Recommended material choices

`[A]` E1: add WORKSPACE_EXPIRE as an eighth ordinary Admin purpose, SERVICE only, with
all four claim links null. It uses the existing ordinary parent, not a new generic
purpose table, a Fleet child, a W CAPTURE/RESTORE operation, or another mutation root.
Its admission state is DRAINING, lifecycle is COLD, and both route tuples and target C
are null. Product Session and Agent must be ACTIVE; source C must be current under the
same authority transaction. No running scope claim may overlap this admission. Keep
the currently selected conservative scope exclusion until a different targeted relation
is explicitly selected; do not infer overlap from an incomplete membership list.

`[A]` E2: make retention a narrowly attributed PSE fact, not another Workspace selector.
Append these two nullable physical columns to PSE, in this order:

```text
workspace_last_used_at_ms INTEGER
workspace_last_use_mutation_id TEXT COLLATE BINARY
```

`[A]` The pair is both null or both non-null. Genesis is null/null. Non-null time is a
nonnegative INTEGER; the id has the exact mutation-id domain and a Session-scoped FK
to mutations(Session,turn_id), initially deferred solely for the existing PSE-before-M
admission order. No default, time mirror, expires_at column, new table, rowid or index
is selected. A non-null pair is never erased, including on expiry or A-local restore.
PRESENT requires a non-null pair. The manifest pointer remains solely the existing
Workspace proof/PSE projection. Neither column grants mutation authority.

`[A]` Define "use" for this proposal explicitly, rather than silently importing the
historical approximation: an admitted route-attached Turn, attachment of a newly
activated route to its current lazy Turn, current-owner route-attached Turn terminal
settlement, successful durable publication, or successful restore/activation. These are
control-plane acceptance events, not a claim to observe a guest's last read. A Turn
admitted without a route does not count until actual attachment. A route-attached Turn
counts even if no later tool call occurs or its outcome is a valid current-owner failure.
An expired/stale writer does not count. Failed startup/capture, lease renewal, unknown-
commit inspection, model-only work without a route, configuration/Transcript maintenance,
archive, GC, expiry itself and mere elapsed time do not count.

`[A]` A qualifying transition writes both columns in that same PSE CAS, attributing the
exact current mutation, and sets time to max(old non-null time, database-now), or database-
now for the first use. Standalone timestamp edits, timestamp-only heartbeats and caller
time bindings are rejected. Publication/restore touches require their exact successful
source graph and committed terminal outcome at COMMIT; neither a failed W nor an inserted
but unselected proof refreshes retention. Whole-Fleet activation attributes each Session's
own successful RESTORE M, not the global claim or a different member. The exact legal
transition guards must prove the event in both directions; a writer convention is not
enough. No new data-changing schema trigger is proposed.

`[A]` Due means database-now >= last_used and database-now - last_used >= 2,592,000,000,
with INTEGER arithmetic and exact equality admitted. Use the already selected authority
database-clock expression, not JavaScript Date.now, tenant time or a test-only production
clock adapter. Subtraction avoids adding a duration past the integer range. A backwards
clock jump delays expiry and cannot decrease the retained time. A forward jump has the
same trusted authority-clock assumption as existing leases; this packet does not invent
a monotonic cross-deployment clock. A-local restore preserves the pair; current epoch
still fences every expiry attempt. Clock-quality production guarantees remain unproved.

`[A]` E3: append two fields to the ordinary parent, in this exact order:
expected_workspace_last_used_at_ms INTEGER and
expected_workspace_last_use_mutation_id TEXT COLLATE BINARY. They are non-null exactly
for WORKSPACE_EXPIRE, null for all seven other purposes. Add one immediate same-Session
FK for the present last-use M. Parent birth compares both fields to the post-CAS PSE.
This explicitly changes #48 from 19 to 21 columns and adds that one conditional parent;
the existing PK and five local-object identities remain. No new conflict domain is added.
The exact current Workspace version/manifest are already M's base fields; compare them
to PSE/proof at M birth and expiry settlement rather than adding another copied selector.

`[A]` E4: only a PRESENT Workspace with a non-null current READY manifest may expire.
ABSENT never becomes EXPIRED just because a COLD Session exists. Already EXPIRED is not
another expiry mutation. HOT, CAPTURING, RESTORING, FAILED, WARM and NEW reject expiry;
eligible WARM cache disposal must first complete its separately authorized COLD transition.
No warning/pinning policy, archive bypass or implicit undelete is selected.

## 4. Exact admission and success transaction order

`[A]` Admission has the existing authority/Session lock order and one transaction:

1. Check singleton A/current deployment, service namespace and authenticated service
   assertion, ACTIVE product/current C, no conflicting scope claim, COLD/OPEN, no Turn,
   Admin, current route, prepared route or unresolved recovery blocker; verify PRESENT
   current proof/READY candidate and the exact due pair.
2. CAS PSE to DRAINING with pre-minted Admin id and row_version + 1; retain all Workspace,
   retention, Transcript/context/configuration/route facts and COLD lifecycle.
3. Insert the ordinary expiry parent while M is globally absent; capture its exact
   post-CAS row version, A, C and retention pair. Then insert the one RUNNING SERVICE
   expiry M with current database-clock lease and exact base Workspace/Transcript.
4. COMMIT only the complete owner/parent/root graph. Every proper prefix must fail COMMIT.

`[A]` Success is a separate single transaction, with no external action inside it:

1. Revalidate current A, service, ACTIVE/current C, lease, same exact owner, COLD/DRAINING,
   base proof/candidate, retention snapshot and due time; reject a stale snapshot even
   when its old time is also due. The admitted root is not a permanent expiry capability.
2. Insert exactly base_workspace_version + 1 EXPIRED proof, null manifest, publisher M.
   Birth proves this exact current expiry graph; no ABSENT/EXPIRED proof may be fabricated
   by another purpose. Version overflow fails closed; no skipped/reused version.
3. CAS PSE to that proof, null manifest and EXPIRED, increment row version and retain the
   last-use pair. Keep the exact Admin owner while performing the remaining settlement.
   Transcript version/head, cwd/env, current C, product identity and route-null shape remain.
4. Change the former current READY candidate to ORPHANED with database-clock orphaned_at_ms.
   It must be the M base manifest in that Session, not an arbitrary old candidate. No
   object-store deletion or grace-period bypass occurs here.
5. Clear PSE's Admin owner and reopen admission; terminalize M as COMMITTED with its exact
   terminal time. Final cross-guards prove steps 2–5 as one complete graph at COMMIT.

`[A]` #66's bounded generated projections/UNIQUE/deferred-FK technique supplies the
necessary bidirectional commit obligations in existing owners. Proposed semantic edges:
live expiry M -> exact PSE owner; committed expiry M -> its retained EXPIRED proof;
expiry proof -> committed expiry M; expiry M commit -> exact detached PSE and orphaned
base candidate; COLD-to-EXPIRED PSE -> exact current expiry M/proof. State guards prove
nullable manifest equality with IS and explicit state/id checks, never a MATCH SIMPLE
FK containing NULL. Historical committed M/proofs must not permanently require the PSE
to remain EXPIRED or the candidate to remain ORPHANED; later restore/publication/GC stays
legal. Exact generated-column/key/FK names and literal SQL require the complete annex and
its mechanical inventory, not an invented object-count promise in this scope document.

## 5. Failure, concurrency and recovery

`[A]` A failure before terminal transaction COMMIT rolls the whole transaction back;
the admitted owner may remain RUNNING until the existing exact abort/expiry cleanup
protocol settles it. Abort cannot leave an EXPIRED proof, detached selector or orphaned
former-current candidate. A stale A epoch/expired lease cannot publish expiry or refresh
retention. Replacement means a fresh admitted id after honest owner settlement, never
reopening M or adopting another operation's parent. No special WORKSPACE_EXPIRE takeover
owner, second recovery table or seventh data-changing trigger is selected.

`[A]` A Turn/restore/publication which wins admission or refreshes use first defeats the
stale expiry snapshot. Expiry which wins first blocks competing owners and commits all
expiry effects or none. Retry after unknown COMMIT must later inspect the retained exact
proof/M identity; Stage 4 supplies those identities but does not implement Stage-5/6
classification. Restored deployment A fences old roots without rewriting retained use
attribution. GC may subsequently traverse ORPHANED -> DELETING -> DELETED under its own
grace/claim protocol; retained expiry history must allow every legal subsequent step.

## 6. Alternatives and reason for recommendation

`[A]` Prefer E1–E4 over purpose overloading, an unbounded MAX history scan, a second
workspace_session_state selector, a generic nullable purpose mega-row, or a new per-use
event ledger. Two PSE fields retain the authoritative time and attribution without
duplicating Workspace version selection. Two parent snapshot fields make the expiry
admission immutable and race-checkable. This is a proposed minimal mechanism, not an
empirical proof that no smaller schema exists.

`[A]` The historical publication/restore-only definition is a simpler alternative but
does not account for a long-lived route's later admitted usage before compute loss.
Starting a fresh 30-day period whenever COLD is entered would instead count inactivity/
compute loss as use. Neither alternative is silently selected. The user-visible policy
in E2 is a material choice and must be presented with the final recommendation.

## 7. Ordinary lifecycle interaction inventory — no hidden completion claim

`[V/A]` The following distinguishes existing accepted identities from proposed expiry
effects. A named ordinary purpose is not proof that its complete lifecycle finalizer is
already accepted or implemented. The one scope review must attack this inventory as well.

| Purpose / path | Retention effect proposed here | Required authority boundary |
|---|---|---|
| CONFIG_RELOAD | none | Current C change is not Workspace use; cannot expire or capture |
| COMPACTION | none | Transcript-only authority cannot edit Workspace/retention |
| RESUME_EVENT | none by itself | Only subsequent actual route attachment/use qualifies |
| HIBERNATE | successful publication only | Ordinary parent cannot stand in for claim-owned CAPTURE/retirement |
| ordinary RESTORE | successful authorized restore/activation only | Not lazy/FAILED/Fleet parent substitution |
| ROUTE_REPLACE | successful authorized restore/activation only | Exact new route/C/source required; not an expiry alias |
| ROUTE_RETIRE | none by itself | Retirement/loss alone does not refresh retained use |
| WORKSPACE_EXPIRE | preserve pair | Exact E1–E4 only, null claim/route/target C |
| lazy / FAILED recovery | successful route attachment/activation only | Their existing typed R/L/W/M graph remains mandatory |
| Fleet capture / restore | successful per-Session publication/activation only | #65 claim/common-child/six-parent graph unchanged |
| failed capture / compute loss / cleanup | preserve pair | #65's unchanged last durable checkpoint is not newly published data |
| WARM cache disposal | preserve pair | No byte publication and no expiration shortcut |

`[U]` Ordinary HIBERNATE, ordinary stable-source RESTORE/ROUTE_REPLACE and WARM cache
disposal still require a purpose-specific positive/recovery ownership audit. This packet
does not select a new Session-local drain/capture topology or quietly reinterpret an
ordinary operation as Fleet. It must not be labeled a complete Stage-4 authority solution
until that audit either identifies the already accepted exact graph or places the complete
necessary material extension in this same recommendation. Negative-only disabling cannot
count as implementing an accepted lifecycle path. This is a scope-completeness obligation,
not permission to move missing physical parents to Stage 8/9.

## 8. Required evidence and implementation sequence

`[A]` Freeze a complete locally repaired scope after the single read-only claude-opus-5
review and disposition. Any unresolved material semantics stay visible for Boss's one
consolidated selection. Then record the accepted decision/spec supersessions, fork a fresh
isolated successor from the immutable r2 checkpoint, and render all affected source/test/
config/tooling literal postimages. No production source is applied from this scope packet.

`[A]` Exact touched-owner inventory includes PSE schema/genesis/B1 decoding, ordinary parent,
mutation root, Workspace/proof cross-guards, route/activation/Turn terminal touch sites,
declaration/layout tests, package/TypeScript literal manifests, complete physical manifest
generator and independent contract oracle. Frozen local table assertions must be explicitly
superseded where columns change. R/P/A sources do not change. No opener/provider/B4/root
publisher, byte-store adapter, expiry scheduler or Stage-8/9 public API is introduced.

`[A]` Required real-parent dual-driver positive and negative matrix:

- Each qualifying use event and every named non-use; absent/genesis, first publication,
  same-millisecond use, backwards clock, huge integer bounds and exact 30-day equality.
- Due PRESENT COLD succeeds; all other lifecycle/Workspace states, premature deadline,
  forged last-use id/time, stale snapshot, another Session/Agent/C/service fail.
- Every admission/success statement prefix, omitted/reordered write and reverse direction;
  null-helper attacks and explicit COMMIT, not voluntary ROLLBACK as a passing assertion.
- Expiry versus use/restore/archive/claim admission, lease expiry and A-local restore;
  failed/aborted expiry leaves the old PRESENT proof/candidate current and retained.
- Historical M/proof/parent PK/UNIQUE/rowid/REPLACE/UPSERT attacks with recursion OFF;
  retain Session/Transcript; restore after expiry, later publication, repeated expiry
  with a fresh id, and old-candidate GC all have complete positive histories.
- All ordinary lifecycle paths in §7 have an explicit disposition and exact positive
  source or an honestly retained material blocker; aggregate count cannot hide omissions.

`[A]` Preserve the existing independent behavioral RED. Prove each new intended failure
before its smallest fresh-only GREEN; syntax/import/fixture rejection is not RED credit.
Then close targeted/negative/dual-driver/adjacent/aggregate/typecheck/diff and independent
manifest gates, and the complete literal-annex single-model review policy. No claim that
scope review is source review, or locally repaired bytes are externally re-reviewed PASS.
Only actual closure permits the Stage-4 receipt, updated live plans and Stage-5 handoff.

## 9. Adversarial pre-review

`[U]` Five highest-risk areas for the independent reviewer: (1) missed/overbroad last-use
events or an attribute-only PSE update; (2) scope overlap and stale-C/A/lease bypass;
(3) NULL/deferred-key escape or a partial expiry COMMIT; (4) retained expiry history that
blocks legitimate later restore/GC; (5) ordinary lifecycle paths still lacking a selected
positive owner. No one of these is discharged by the current green aggregate. This scope
is deliberately NOT implementation-ready while §7's audit remains incomplete.
