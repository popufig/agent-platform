# Stage5 PSE field and minimum-disclosure proposal

[V] Decision #69's recipient scope is accepted. This is concrete field/SQL
preparation for the complete F15/F18 packet, not a newly accepted ABI, applied
runtime postimage, full semantic classifier or independent review. Stage4's
frozen physical generation remains unchanged; the same goal is ACTIVE.

## 1. Exact PSE-local read candidate

[V] `.stage-05-pse-native-projection-20260917.mjs`, SHA-256
`6fef940b83abfc222b681856af285d82b50bc9b688ba3f30ad200949d55b928a`,
contains the ordered 23-field ledger, one fixed same-Session SELECT candidate
and a native-representation decoder. Each field has one `typeof` coordinate
and one original-value coordinate: text is projected as BLOB bytes, INTEGER
remains a signed-64 native integer, and NULL remains NULL. The result has
exactly 46 fixed coordinates; it is PSE-private input, **not an outward evidence
record** or an interface made available to provider/root/R/B1/B2/B3.

[V] The exact query targets only `platform_session_execution` and binds all
three BLOB-equality keys in order: `org_id`, `agent_id`, `session_id`. It has no
`SELECT *`, table parameter, dynamic predicate, foreign owner rescan, extra
connection or write. Complete production source must print the selected literal
SQL; the research rendering helper is not a generic runtime query mechanism.

| Ordered field | Native representation in this candidate | Separate semantic duty, not discharged by the decoder |
|---|---|---|
| org_id | non-null text bytes | [V] PSE X01 exact composite identity/Session parent |
| agent_id | non-null text bytes | [V] PSE X01; B1 operation/Session correlation is separate |
| session_id | non-null text bytes | [V] PSE X01; not a new generated-id domain |
| lifecycle_state | non-null text bytes | [V] B1 X02 lifecycle/current-route state |
| prepared_route_id | nullable text bytes | [V] B1 X02 prepared-route correlation |
| current_route_id | nullable text bytes | [V] B1 X02 selected route |
| current_generation | nullable integer | [V] B1 X02 route/generation equality |
| next_generation | non-null integer | [V] B1 X02 generation allocator |
| admission_state | non-null text bytes | [V] B1 X02 state and B2 X03/X08 mutation admission, distinct predicates |
| last_lifecycle_reconciliation_id | nullable text bytes | [V] B1 X02 exact retained reconciliation |
| current_turn_id | nullable text bytes | [V] B2 X03/X08; B3 X13 only its accepted terminal transition |
| current_admin_operation_id | nullable text bytes | [V] B2 X03/X08, not Fleet-wide authority |
| committed_transcript_head | nullable text bytes | [V] B3 X04/X07; B1 X06 only genesis T0 |
| transcript_version | non-null integer | [V] B3 X04/X07 exact proof; B1 X06 genesis |
| workspace_manifest_id | nullable text bytes | [V] B3 X04/X07 exact proof; B1 X06 genesis W0 |
| workspace_version | non-null integer | [V] B3 X04/X07 exact proof; B1 X06 genesis |
| cwd | non-null text bytes | [V] B1 X05 canonical context; B3 X13 only its accepted transition |
| agent_env_json | non-null text bytes | [V] B1 X05 canonical context; never configuration authority |
| row_version | non-null integer | [V] PSE X09 current domain/retained relations and exact transition evidence |
| updated_at_ms | non-null integer | [V] PSE X09; not Workspace-use authority |
| ownerless_restoring_session_id | nullable text bytes | [V] PSE generated representation; B1 lifecycle and B2 owner/admission semantics |
| workspace_last_used_at_ms | nullable integer | [V] PSE representation; #67 use-event/clock/expiry duties stay with their accepted owners |
| workspace_last_use_mutation_id | nullable text bytes | [V] PSE representation and B2 exact mutation parent; full permitted-event correlation remains required |

[V] Authority for the split: accepted carrier/order §7 and owner-contract §9,
the inherited X01–X13 matrix as subsequently corrected, Decision #67 and
`stage-05-construction-auth-and-pse-residual-proposal-20260917.md`. Frozen schema
SHA-256 is `95d22f8fa5212d55ab79a2a26645f85a9737a139648da3250287639d1d469505`.
The older 20-column/ten-FK spec text is explicitly a retained baseline under
its #66 override and the #67 top-level integration notice, not the current
23-column physical input. No spec or frozen schema rewrite is made here.

## 2. What may cross the evidence boundary

[A] Recommend a strict distinction between **selection/correlation evidence**
and **PSE-local row data**. A B-owner authenticates the referred Session scope
and its own completed semantic relation; PSE reads only its own selected row.
PSE does not receive the B-owner's full observation, stored request/result,
mutation row, proof row, environment, Action payload or count vector. Conversely,
PSE's 46-coordinate native projection never becomes an R projection.

[A] The explicit keyed-read candidate needs only the composite Session scope
for row selection: original `org_id`, `agent_id`, `session_id` bytes. For this
candidate all three keys are necessary (the executed controls vary each one).
This does not prove that a scope triple alone closes all F15 correlations, that
it is the only possible representation, or that every referral must export all
three keys rather than use already authenticated context. For every actual
field, the complete packet must name the receiving expression and prove why
the information is unavailable from that recipient's genuine private context.

[A] Keep issuer/factory/evidence/recipient/operation/F04 bindings in private
provenance, not self-asserted data fields such as `trusted`, `owner`, `route` or
`isCurrent`. B1/B2/B3 can refer to the same Session for different owned predicates;
the existence of an equal scope triple must not collapse those obligations,
consume away R's later proof or mint an interchangeable referral.

[U] The complete foreign-position closure must still determine all referred
Session scopes, their ordering/cardinality and the exact fixed carrier shape.
Neither the 23 local fields nor three producer names justify a three-referral
ABI. Do not introduce a caller-chosen dynamic contributor list, scan every PSE
row as a shortcut, or silently export an unbounded projection list because the
one-row query works. This is retained full-packet work, not a new #69 scope gate.

## 3. R's minimum facts must separate parents from attempted-operation facts

[V] The accepted current-positive table expressly distinguishes P_SERVICE
parent completeness, AST reference closure for route 04, AST/CFG exact-C closure
for route 0b, and newly current owner facts. Its absence/foreign branches still
require the corresponding valid prestate/parents. Existing parents are not
the same as occupancy of a freshly drawn operation/assertion/audit/trace/target.

[V] Both native-driver controls observe one real service parent and at least
one real configuration parent before either of two Session/PSE rows exists.
That observation is inside existing test setup; it proves neither the complete
ACTIVE snapshot nor a route's final clean-absence classification. It does refute
the proposed shortcut “an owner with any existing row is current/foreign.”

[A] The full R projections must therefore preserve the distinction between
successful exact parent/reference validation and attempted-operation occupancy.
Do not copy a single public four-state enum or `hasRows` boolean across every
owner. Use owner-specific minimum semantic facts and the closure-fixed route;
R alone applies the accepted final truth table. A complete read observing stored
corruption remains different from inability to obtain authenticated evidence.
Exact field spelling and encoding remain part of the complete literal packet.

## 4. Executed evidence and limits

[V] Diagnostic test file:
`.stage-05-pse-native-projection-20260917.test.ts`, SHA-256
`b3d13343de03c57a9b85bcdd8f296f747b61348a184080227e024ffc69d3f385`.
Pinned command from the repository root:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --import ./skeleton/runtime/node_modules/tsx/dist/loader.mjs --test --test-reporter=spec docs/research/.stage-05-pse-native-projection-20260917.test.ts
```

[V] Final run: exit 0; 16 tests, 16 pass, zero fail/cancelled/skipped/todo.
Node SQLite 3.51.3 and Better SQLite 3.53.4 each exercise two real Session rows.
The prior 14/14 run preceded the additional parent-presence control; its test
SHA was `eccfd944afaa44da166cb87c990a548f1b315c6ca2ff5320aad3c138c8106a0f`.
Neither run is a formal Stage5 intended RED/GREEN, aggregate or review gate.

[V] Controls cover all current native coordinates; each substituted scope key;
an executed query mutant missing Session isolation; malformed UTF-8 rejection;
preserved leading BOM bytes; rejected SQL-coerced integer output and false
storage class; both signed-64 extrema; NULL/storage mismatch; and omitted/extra
projection coordinates. Observed tables are identical before/after SELECT work,
and FKs remain clean. The extrema/BOM/invalid-byte cases are SELECT-expression
mutants, not claims that malformed stored rows committed legally.

[V] Existing complete-parent helpers are reused unchanged:

- `session-execution-v12-real-parent-test-support.ts`: `ebf4ff1020aa5c62825121ef42078c86246a3cdebc21343a7306bd61ddeac8d8`;
- `session-authority-v12-real-session-test-support.ts`: `c94a267bac6f26d1d687d1cc6849ce11f84c167c17bba2a874eb982339017722`;
- `session-genesis-v12-real-parent-test-support.ts`: `2d735e5c171abddfcea850dc29b883148bcb2b10807a45c89eee9d0b95a50a63`.

[U] These helpers retain their previously documented physical-fixture and
copied-R-graph semantic limits. Their ancestry is not proof of a completed
Stage5 semantic-positive classifier. No abbreviated parent DDL, new publisher,
schema bypass, compatibility path or runtime edit is introduced. This decoder
accepts representationally valid negative integers/BOM text deliberately;
actual domain, path, JSON, UUID, parent, lifecycle, transition, retention and
foreign-graph checks remain with their specified owners. A decoded row is not
an accepted owner evidence object.

## 5. Next exact integration

[A] Use this field/query candidate in the complete PSE literal draft; finish
the exact B-owner-to-PSE selection/correlation field records and R-only facts,
bind them to all frozen physical positions and eleven routes, then close F16
and atomic F18. Integrate the real recipient construction/reader import paths
from the authentication proposal; do not rerun its isolated model as substitute
proof. Freeze the complete source/test packet for its one applicable Claude
review before delegated byte selection and intended RED/GREEN.
