# Stage5 identity-domain and PSE coverage preparation

## Status and authority

[V] Original goal `01a062c5-41af-7450-9d72-399d28075ad8` is ACTIVE again, as
observed through `get_goal`. Earlier BLOCKED statements are capture-time history.
Decision #68 already accepts replacement D0; no repeat D0 acceptance/review.
Stage4 remains COMPLETE, Stage5 IN PREPARATION, runtime/index frozen.

[V] This advances the physical predicate/referral work in
`stage-05-complete-plan-preparation-20260917.md`: every physical column has a
structural identity-domain cross-reference or explicit unresolved disposition.
Current PSE fields/parents are reconciled against inherited X-01–X-13 below.
This is NOT complete semantic coverage, selected F15 arity, atomic F18 or a
literal implementation packet. No new mechanism or runtime postimage is selected.

## 1. Reproducible structural domain map

[V] `stage-05-domain-position-map-20260917.json`, SHA-256
`a9a6452603247f7d093c750abb8c3671aed2136954ee767545e0103acbd0d12e`,
indexes all 1,908 columns in 86 frozen owner tables and all 2,178 FK column edges.
The generator verifies 345 runtime pins/index before and after. Nine domain
seeds and eleven draw schedules come from C3 §5.3 and current R table coordinates,
not inferred prefixes. Every FK-reachable coordinate retains a replayable
edge-by-edge path to its exact seed.

| Random domain | FK-equality-reachable columns | Additional name hints not proved by the FK graph |
|---|---:|---:|
| WRITE_OPERATION | 15 | 1 |
| ACTOR_ASSERTION | 21 | 2 |
| ACTOR_AUDIT_EVENT | 7 | 1 |
| TRACE | 1 | 45 |
| AGENT | 58 | 3 |
| CONVERSATION | 8 | 6 |
| SESSION | 46 | 6 |
| TOOL_MANIFEST_VERSION | 4 | 2 |
| SKILL_VERSION | 4 | 2 |

[V] Counts are not additive: Tool/Skill share physical asset-version coordinates
and require the discriminator. Across all columns, 160 have FK domain paths,
66 are disconnected name candidates, 1,097 are other TEXT requiring explicit
semantic disposition, and 585 are non-TEXT not automatically excluded. The sum
is 1,908. No field disappears for lacking an FK or recognizable name.

[A] An FK path proves a declared equality relationship only, not currentness,
row presence, foreign graph completeness, ordinal totality, nullable composite
enforcement, native representation, history or actor-fact/consumable partition.
Physical module/group ownership is not semantic contribution ownership. Do not
generate classifier SQL or public referrals directly from this graph.

[R] FK-only scanning is incomplete for obvious trace positions: only
`web_registry_write_operations.trace_id` connects to the TRACE seed. Forty-five
other trace-name candidates need explicit owner predicates, including profile/
A-local creation, actor assertion/audit, B3 origin, mutation and Session-local
recovery/retirement attribution. This refutes FK-only derivation, not an existing
Stage5 implementation. [A] Inspect generated columns, trigger comparisons,
generic targets/source keys, serialized references and expression indexes too.
An unrelated TEXT value able to spell an ID does not automatically belong to its
semantic domain. Inclusion AND exclusion need authority/owner evidence. PS stays
graph-parent integrity, never a Registry random-ID seed.

## 2. Two-driver real-parent audit-ID observation

[V] `stage-05-effect-audit-domain-probe-20260917.json`, SHA-256
`59ac04cbc22400e6a156c4d0b0f878ae54515ee3dd74d828d2e5e5869aa44eeb`,
records a diagnostic input variant of the frozen B3 cross-driver suite: 92/92
checks pass, 0 fail/skip/todo, exit 0, no stderr. Both original native drivers and
complete real R/P/A/B parents are used; all original nested controls remain.
Runtime source/test bytes and index are unchanged.

[V] The meaningful input change replaces B3's `audit-1` with an actual retained
Registry audit ID, verifies its `aud_` shape, and observes one row in each audit
table and no FK violations. That added observation is inside the existing
transaction; subsequent existing commit, graph and other-Session controls pass.
No fabricated parent, mock index or new publisher is introduced.

[V] `session-effect-outbox-v12-operations.ts:82–87,164` accepts nonempty NUL-free
text. `session-transcript-action-v12-schema.ts:277–295` declares local UNIQUE
audit-event IDs without Registry audit FK or prefix partition. [R] Table names
alone therefore do not prove byte-domain disjointness. [U] This does NOT prove
semantic domains are identical or that global classification must merge them.
F15 must explicitly assign or exclude this position with owner/authority evidence.
Do not tighten the B3 API, add a prefix or silently add a global collision rule
to hide the observation. It is not formal Stage5 RED/GREEN, and 92 checks cannot
be added to the earlier formal Stage4 aggregate.

## 3. Current PSE surface versus inherited atom ownership

[V] Current `session-execution-v12-schema.ts` was read fully. It has 23 columns,
including one generated column; 11 outgoing FK constraints / 46 component rows;
32 incoming constraints / 115 component rows from 19 tables. These are physical
counts, not referral counts. One table and four local triggers remain distinct
from cross-authority guards in other frozen owners.

[V] Accepted carrier/order and owner-contract packets retain: PSE residual
X-01/X-09/X-10; B1 X-02/X-05/X-06/X-12; B2 X-03/X-08;
B3 X-04/X-07/X-13; X-11 imported source/build. Completed PSE is table-wide
residual; ACTIVE PSE is operation-scoped, not completed X-10. The older audit's
unassigned residual is historical, superseded by the accepted separate PSE owner.

| Current columns, exhaustive exactly once | Projection responsibility / pending reconciliation |
|---|---|
| `org_id`, `agent_id`, `session_id` | [V] PSE X-01 native/key/parent identity; B1 X-12 is separate operation/Session correlation, not another full-row scan |
| `lifecycle_state`, `prepared_route_id`, `current_route_id`, `current_generation`, `next_generation`, `last_lifecycle_reconciliation_id` | [V] B1 X-02; [U] print exact new Session-local parent predicates |
| `admission_state` | [V] B1 X-02 state projection plus B2 X-03/X-08 owner/DRAINING correlation, with distinct predicates |
| `current_turn_id`, `current_admin_operation_id` | [V] B2 X-03/X-08; B3 X-13 owns its accepted finish/abort transition, not general B2 authority |
| `committed_transcript_head`, `transcript_version`, `workspace_manifest_id`, `workspace_version` | [V] B3 X-04/X-07 proof equality/existence/reverse closure; B1 X-06 is separate genesis T0/W0 |
| `cwd`, `agent_env_json` | [V] B1 X-05 canonical context; B3 X-13 retains specifically accepted publication/finish transitions |
| `row_version`, `updated_at_ms` | [V] PSE X-09 residual; general update time is NOT Workspace-use authority |
| `ownerless_restoring_session_id` | [V] generated from Session/lifecycle/owner/admission, not connected to SESSION seed by FK; [U] print B1/B2 decomposition and PSE representation check, not a new random domain |
| `workspace_last_used_at_ms`, `workspace_last_use_mutation_id` | [V] #67 retention addition with typed mutation parent; [U] print exact B1 retention/B2 mutation-parent/PSE residual allocation and temporal evidence; old X table does not supply these literals |

[A] The last two rows are required declaration work, not permission to omit
accepted #67 retention events/database-clock rules. Do not infer retention from
general update time or EXPIRED label, grant Fleet Session-local recovery
authority, or duplicate a whole-row PSE scan in every owner.

[V] Incoming references are indexed from mutations; Session lazy startup/recovery;
lifecycle reconciliation/recovery; Session route retirement/recovery/startup/
recovery; Workspace capture recovery/allocator; prepared restore crash recovery;
prepared cleanup routes/startups; route generations/retirements/scopes; startup
orphan recovery; Workspace operations. Machine evidence retains all components.
[U] Each route's selected foreign-graph duty still needs semantic discharge.

## 4. F15 consequence and next work

[A] Keep three viable families visible until coverage is complete: three owner
aggregates, fixed physical-position referrals, eleven route-role tuples. An
aggregate is smallest only when its hidden fixed position vector is proven total
and order-preserving. This graph does not prove that condition. Prefer the already
recommended owner-sealed PSE evidence return; no public id/row/count/digest/boolean
bag or dynamic route map.

1. [A] Discharge the 66 disconnected candidates against semantic domains and
   source predicates, beginning with trace and the observed audit-ID overlap.
   Record why false-positive names are excluded; do not merely delete them.
2. [A] Inspect remaining TEXT/BLOB/generated/expression and canonical embedded
   positions; close included/excluded/closure-parent dispositions for all columns
   and non-table positions. FK census alone cannot close ACTIVE-audit §8 items 1–5.
3. [A] Bind B1/B2/B3→PSE predicates/referrals to every selected route/position,
   including #67 additions, with exact storage/cardinality/current/absence/
   complete-foreign/corrupt/failed-read evidence.
4. [A] Combine F15 recommendation with F07/F08 diagnostics and complete F18/C3
   literals. Only the complete applicable packet gets its single Opus review and
   material selection before implementation. No repeated D0 review or Stage6/8/9 work.

## 5. Adversarial check

- [V] All 1,908 physical columns are accounted for, not semantically discharged.
- [V] All 45 trace-name hints stay visible instead of disappearing behind FK proof.
- [V] Real-parent/native audit-ID evidence withholds semantic domain-merger credit.
- [V] Generated PSE aliases and retention additions remain explicit work; no
  duplicate owner or copied three-referral arity is selected.
- [U] Global semantic coverage, F declarations and literal packet remain incomplete.
  Goal stays ACTIVE; this is progress, not completion or a blocked event.
