# Stage5 trace provenance and native grammar disposition

## Scope and exact inputs

[V] Stage4 remains COMPLETE, Stage5 preparation and the same goal remain ACTIVE.
Decision #68 is unchanged. This source pass consumes all 35 trace coordinates
previously marked context-dependent; it does not reopen D0 or select a new
runtime mechanism. The earlier 47-row context ledger remains immutable history.

[V] Exact trace ledger: `stage-05-trace-provenance-ledger-20260917.json`, SHA-256
`0de68c486c1cea12c84b7cfebc474df490e46ef1f8288e00a5032072ee014f49`.
All 35 rows retain physical slot/owner group, primary-key vector, native column,
attribution columns, complete table constraint signatures and FK rows. Twenty-
three explicitly selected relationship triggers retain their complete frozen
SQL and hashes. This is source context, not a general SQL lineage algorithm or
proof of every classifier branch. Physical owner groups do not automatically
select future provider-role ownership.

## 1. Complete partition of the 35 coordinates

| Count | Source relationship | Examples and required distinction |
|---:|---|---|
| 7 | Registry operation birth copies | actor audit, Agent/Session birth, Agent grant and three Web revision facts; retained operation/assertion/fact/audit equality |
| 1 | Registry historical prestate copy | `expected_agent_creator_trace_id` equals Agent birth trace, not current configuration publication trace |
| 4 | Actor-origin graph projections | event, Action, navigation request and attempt binding; assertion/source relationship, not necessarily current execution-owner trace |
| 2 | Actor-or-service branch attribution | `mutations.trace_id`, `workspace_operations.trace_id`; preserve purpose/principal/owner branch |
| 21 | Bounded service attribution | profile, deployment, Fleet and Session recovery/startup/retirement; independent or copied according to the exact graph, not uniformly Registry-minted |

[V] The seven Registry birth relationships are explicit in their retained
`*_birth_exact` triggers. The historical prestate equality is in
`platform_agent_config_versions_publish_agent_current` and
`registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1719–1731`.
Actor-origin relationships are explicit in event/Action/navigation birth/source
triggers. Selected startup/retirement/workspace triggers retain their typed
mutation, recovery and source relationships. Full SQL is included rather than
replacing conjunctions with the phrase "matching trace".

[V] `mutations.trace_id` and `workspace_operations.trace_id` accept bounded text;
their actor/service branches have different authority. Session recovery and
profile attribution fixtures use `lazy-recovery-test` and `seed`, respectively.
[R] Requiring every stored trace coordinate to match the Registry `trc_` grammar
would reject valid frozen service-attributed graphs. Conversely, a `trc_`-shaped
string is not sufficient evidence of the current Registry operation.

[A] Complete ACTIVE coverage must preserve these native domains while examining
applicable attempted-ID matches and reverse graph positions. It must not erase
service trace positions for lacking the Registry prefix, cast them into a new
Registry domain, or treat copied birth history as a fresh current-operation ID.
The accepted current-positive owner table and five-way evidence partition still
govern the result; string equality alone does not classify current or foreign.

## 2. Service attribution is not a proved service parent

[V] Three of the 21 bounded-service trace tables have no direct FK to
`platform_service_principals`: `fleet_rotate_operation`,
`fleet_rotate_recovery`, and `fleet_scope_claim_recovery`. Their service principal
columns do exist. The generator initially asserted that all service-attributed
tables had that FK and stopped at `fleet_rotate_operation`; this was a research
assumption failure, not an implementation defect or intended RED. The corrected
ledger retains the actual FK vectors without manufacturing new edges.

[A] Keep these graph obligations in the accepted P_SERVICE/A semantic work.
The accepted carrier/order packet requires P_SERVICE parent completeness for
every current and complete-foreign service-attributed fact. No FK, field name or
seed count substitutes for that proof. Even where a table has a service FK, the
exact relevant attribution arm (including terminal/compute-lost attribution),
retention and current/foreign graph still require checking. This pass authorizes
no DDL change, Fleet privilege or Stage8/9 implementation.

## 3. Dual-driver diagnostic, including its failed predecessor

[V] The fresh research test uses the complete frozen real-parent lazy-recovery
setup. Both Node and Better execute six nested observations each:

1. profile attribution retains the bounded non-Registry spelling `seed`;
2. service recovery and its ADMIN mutation retain `lazy-recovery-test`;
3. ingress mutation/event retain their actual actor assertion trace;
4. nonempty configuration prestate retains Agent birth trace/assertion, distinct
   from configuration publication trace/assertion;
5. nonempty retained Registry operation/assertion/audit rows agree on trace;
6. a legal coupled renewal succeeds, while the same renewal with substituted
   trace fails specifically at `lifecycle source identity is immutable`.

[V] Result r2 is **14/14**, zero failures/skips/todos, exit 0. This is twelve
nested observations plus two enclosing tests, not fourteen new semantic branches.
Foreign-key checks remain empty. Evidence:
`stage-05-trace-domain-probe-20260917-r2.json`, SHA-256
`506b272d919296e5c27e6c7201de57edcf3c510a664ebea6c25634452ca9aeff`.

[V] The initial result is retained as
`stage-05-trace-domain-probe-20260917.json`, SHA-256
`3d436a6561de911dc3512b32d2b644a0a55661563aa7bd269ebf8d221ae91ba4`:
10 passed / 4 failed (two failing assertions and their enclosing tests). A
trace-only UPDATE first hit the state/lease guard; the test incorrectly expected
the identity guard's message. The r2 successor supplies a legal coupled renewal,
preserves the failed source/result, and makes no runtime change. Neither result
is formal Stage5 intended RED/GREEN or an independently reviewed implementation.

[U] The setup uses synthetic SQL lifecycle receipts, not real external recovery,
sandbox, provider authentication or production temporal-classifier behavior.
The diagnostic regex is only an observed ID shape, not the canonical pure decoder.
Source enumeration and these observations do not prove all 35 stored-graph arms.

## 4. Carry into the full Stage5 packet

[A] Use this partition to finish exact owner-private predicates, not another
name-based candidate list. Each coordinate needs its complete correlation root,
native/NULL/state branches, current/complete-foreign/corrupt/absence behavior,
executed negative controls and any fixed PSE referral obligation. Preserve the
ten earlier prefix TRACE coordinates and Registry seed as well as the other
domain/generated/embedded positions; 35 is not the full trace or ACTIVE corpus.

[U] Fleet's nullable assertion versus target NULL and the effect-audit namespace
remain explicitly held. Prepare their recommendations with the coherent complete
F15 proposal rather than silently changing frozen behavior or asking piecemeal
spelling questions. F07/F08, F18 atomic paths/imports, C3/API/seven-provider full
postimages and affected predecessor reruns remain required. The applicable single
Opus review and material selection precede implementation and intended RED/GREEN.

[V] The adversarial check preserves distinct birth/current origins, native grammar,
service-parent proof, negative failure reason and failed diagnostic history. No
new classifier, role authority, literal selection, Stage5 receipt or later-stage
behavior is claimed. No new blocker; continue the original ACTIVE goal.
