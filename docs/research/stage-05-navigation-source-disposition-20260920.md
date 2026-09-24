# Stage5 navigation source star: fixed inverse selection and scheduling boundary

## Result, not a new authority grant

[V] The Request-to-Action edge now has one exact B3-owned SELECT candidate:
`.stage-05-b3-navigation-source-literal-20260920.mjs`, SHA-256
`45fadb8fdf3e213e4b8961a400e164f17fa21c9bbdc4da0099f1b59c35a36651`.
It binds org, Agent, Session and navigation Request bytes independently; it
retains the complete existing Action locator projection and has no Action-kind,
visibility, state, JOIN, LIMIT or rowid filter. Its offline renderer verifies
the pinned predecessor and reproduces the literal exactly. No runtime SQL,
reader, recipient interface or public lookup API was added.

[V] Complete frozen-parent flows test three cuts on each native driver:

| Cut | Observed source relationship | Consequence for the proposed schedule |
|---|---|---|
| Request/binding admitted, Action not born | B2 binding exists; exact Request-to-Action selection is empty | [V] Absence is observed independently of the retained Request and its base/target fields; Request dependencies do not wait for Action birth. |
| Later retry binding admitted, no later-owner Action attempt | Two B2 bindings; exact later-owner B3 attempt query is empty; Request-to-Action selection returns the retained Action | [V] The latest owner's missing attempt is not evidence that the Request has no Action. |
| Later retry attempt retained | Both owners remain; direct Request-to-Action selection returns the same Action and the original first-plan owner remains among the B2 bindings | [V] Selection does not depend on origin-assertion equality or replace the first plan with the latest attempt. |

[V] The middle cut still exercises the frozen writer's actual `WRONG_OWNER`
refusal before private complete-parent SQL stages the later attempt. No Stage8
retry writer is invented. Request-to-Action selection has independent wrong-key
controls for all four coordinates, all-NULL binds and zero-DML checks at all
six cuts. Existing negative/replay/entry/producer/effect controls remain intact.

[V] Exact receipt `stage-05-navigation-source-cuts-20260920.json`, SHA-256
`61914988c9c852c8fc85eeeb5cc477c6f816567e6675a4265ace9a272adc760e`,
records 399/399 passing research records with zero fail/cancelled/skipped/todo.
Six new read-only checks amend 134 inherited test records; they are NOT six
additional test records. The other 265 records are adjacent. The command replaces
the two earlier test variants instead of running originals and copies together.
All 139 input hashes and 345 frozen runtime files match. Exact commands and raw
output are in the receipt; this is not a formal Stage5 aggregate or review.

## Why a Request is a useful fixed grouping key

[V] The frozen physical schema provides two independently checkable bounds:

- `session-tree-navigation-v12-schema.ts:97`: a scoped Admin belongs to at
  most one Request binding, through UNIQUE `(org_id,agent_id,session_id,admin_mutation_id)`.
- `session-transcript-action-v12-schema.ts:69`: a scoped Request has at most
  one retained Action, through UNIQUE `(org_id,agent_id,session_id,navigation_request_id)`.

[V] The accepted semantics in `specs/route-turn-authority.md` sections
2.5.1A–2.5.3 make the retained Request, not the latest Admin, the Action source.
Every eligible retry preserves the Request's base and original Action plan.
The tested inverse query realizes that source edge directly. This is a bounded
navigation component argument, not a proof that all B2/B3 history is one star.

[R] The proposed shortcut "no attempt under the currently selected later owner
means no retained navigation Action" fails at the middle cut. Correct form:
observe the Request's Action independently and all retained Action attempts;
absence of the later attempt remains its own observation. This does not claim
the earlier all-binding-owner search was impossible or incorrect; the direct
source edge removes its dependency on using attempts to locate the Action.

## Fixed source-star schedule for the complete proposal

[A] The following is a proposed finite schedule for a selected Request, not an
accepted production dispatch order, an eleven-route totality proof, or a new
peer-reading grant. S denotes the full org/Agent/Session tuple. Each source is
observed separately; a failed or missing parent never hides its source.

| Step | Owning source and exact inputs | Fixed local work / retained output |
|---|---|---|
| NS00 | B2 selected S + Admin, or B3 selected Action's S + Request | B2 `attemptsByMutation` provides the Request key when entering through an Admin. Preserve missing/multiple binding observations. No caller-supplied unscoped Request. |
| NS01 | B2 S + Request | `requestByKey`, `requestDependenciesByKey`, `attemptsByRequest`; retain Request target/base references and every original/later binding owner. Do not select only ordinal one or the latest owner. |
| NS02 | B3 S + Request | New `actionByNavigationRequest`, independently of whether any selected owner has a B3 attempt. Preserve empty/multiple/malformed observations without taking the first row. |
| NS03 | B3 each observed S + Action | `firstPlanByAction`, `attemptByAction`, `entryByAction`, `producerByAction`, separately. Preserve first-owner and all attempt/entry/producer owner coordinates. Source-key equality is not full Action semantics. |
| NS04 | B2 each distinct required S + owner-M | Exact mutation/purpose/C observations and inverse binding where applicable. Record whether the required navigation binding corresponds to NS01. A different Request is a wrong-correlation witness to retain, not an automatic new operation collision seed. |
| NS05 | B3 explicit entry keys from NS01 and NS03 | The closed four-reference entry candidate selects same-scope ancestors and retains missing/cyclic references plus Action/owner-M keys. It does not reclassify these parents as operation-origin hits. |

[U] NS04's precise malformed/wrong-correlation stopping rules and NS05's
additional historical Action/owner-M requirements remain part of the full
semantic/dependency program. This table does not resolve them by discarding
unexpected rows or by silently jumping back to NS00 until stable. In particular,
a referenced older navigation Action may have another Request. Its required
parent validation is not waived merely because this Request star is bounded.

[A] Separate two facts in each private source observation: why the current
operation selected this position, and which exact parent dependencies that
position requires. Scheduling de-duplication may share one native read, but
must preserve both reasons. A parent-only row cannot become current/foreign
occupancy solely because the dependency program read it; conversely its malformed
required relation cannot be ignored. The final owner evidence and R join remain
responsible for those distinctions under the accepted truth table.

## Authority, failure and source-placement obligations

[V] The new key is another necessary-field candidate for the B2-to-B3 boundary,
alongside the previously printed mutation keys. #71 still grants only named
AST/CFG minimum locator recipients; it does not grant B3 this additional decoded
Request key by implication. The test runner owns both query families solely to
observe the dependency. K01–K07 and this typed Request edge belong together in
the full F01–F18 recommendation, with explicit minimum-field and recipient proof.

[A] Keep this SELECT in B3's body, binding SQL only from its authenticated
operation-scoped source identity. Do not add B3-table SQL to B2, pass native rows
through provider/root, expose a generic Request resolver or call a second opener.
All new prepare/read/authentication fault cuts must be printed in the discovery
failure vector; this positive-control run does not prove their precedence.
Original semantic order, shared F04 invalidation and later PSE/R uses remain.

[V] No new Nav Result relation is introduced: the frozen Request/attempt schema
exports those two physical tables, not a completed future navigation-result
workflow. The broader spec's target Result semantics are not current schema or
permission to pull later behavior into Stage5.

## Adversarial check and next concrete work

- [V] Latest-owner bias: the middle cut observes an existing Action with zero
  latest-owner attempts; the new selector does not depend on that attempt.
- [V] Scope erasure: every query bind coordinate has its own negative control;
  no Agent/Session inference or source tuple normalization was added.
- [V] Evidence inflation: counts remain 399, with six amended checks explicitly
  separated from the 134 inherited records. Native retry setup limits remain.
- [U] Corrupt-component totality: valid-fixture child membership checks are
  test witnesses, not production filters or a proof of arbitrary malformed
  cross-owner closure. The full fault/correlation program remains required.
- [V] Ownership: source lookup and semantic authority are distinct; no grant,
  runtime postimage, accepted decision, external review or later-stage writer.

[A] Next literalize parent-only Action/mutation/proof requirements and their
malformed-correlation branches, integrating this fixed Request source star with
the B3-local ancestry candidate. Close the complete route/source/recipient/import
vector and remaining F01–F18 material recommendations; do not substitute another
positive Request/ancestry benchmark. Preserve the same ACTIVE goal, full annex,
single applicable Opus review and formal intended RED/GREEN ordering.
