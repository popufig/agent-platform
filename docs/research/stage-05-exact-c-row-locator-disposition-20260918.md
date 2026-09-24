# Stage5 exact-C row locators — all physical arms, bounded real-parent evidence

[A] Literal packet input, not route discovery, semantic classifier, new recipient
grant or F18 source selection. A fixed lookup for an already selected row does
not decide whether that row belongs to an attempted operation's closure.

## Frozen literal coverage

[V] `stage-05-exact-c-row-locators-20260918.json` prints 22 complete SELECT
literals for all 22 direct five-coordinate C arms in 21 frozen tables. Each
prints its source paths, exact row-key bind order/types, source-to-C column
mapping and ten-coordinate native projection. Tables include A binding members,
B mutation roots, six claim-purpose parents, ordinary Admin current/target C,
Session birth, lifecycle/startup/recovery, workspace candidate/operation,
prepared/cleanup/orphan records, routes and retirements.

[V] The offline renderer uses explicit row identities, checks them against
non-partial UNIQUE indexes in the pinned census, and checks column mappings
against the pinned entrance ledger. Mutations use the logical composite
`org_id, agent_id, session_id, turn_id`, never the physical storage rowid.
It generates no runtime dispatch, graph traversal, caller table parameter,
authority registry or semantic predicate. Physical owner paths remain preimage
evidence, not selected semantic code ownership.

[V] Text row-key binds are UTF-8 BLOBs; integer keys remain bigint. Every
projection retains org, Agent, version and both digests without joining a C
parent away. Session uses `created_*`; ordinary Admin's target uses `target_*`,
separate from its current C. Only that target arm is marked nullable in this
input. The final purpose owner must distinguish all-NULL, all-present and
partial-NULL arms using its discriminant/constraints, not discard rows.

## Executed verification

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --import ./skeleton/runtime/node_modules/tsx/dist/loader.mjs --test --test-reporter=spec docs/research/.stage-05-exact-c-row-locators-20260918.test.ts
```

[V] Exit 0; 10 tests/pass; zero failed/cancelled/skipped/todo. Both drivers use
the unchanged complete frozen-parent `createOrdinaryCarrierGraphForTestV12`.
All 22 unchanged queries prepare and execute with NULL binds against that full
composition. This establishes schema/query compatibility and empty selection,
NOT real-row or semantic coverage for all 22 arms.

[V] Real-row positive coverage is exactly two tables/three arms: mutation C,
ordinary Admin current C and ordinary Admin target C. A complete physically
admitted Admin root/parent has current v2 and target v1; each query preserves
its respective key/digests, and mutation C equals the parent current C. This
is physical carrier selection evidence, not authority to activate an older
configuration or an implementation of future CONFIG_RELOAD behavior.

[V] Each of four row-key coordinates independently excludes a wrong key for
all three arms. A second Session's COMPACTION parent has no target: the target
query returns one row with three explicit NULL coordinates, distinct from a
missing row. The strict required-C decoder rejects that row, requiring explicit
optional-arm handling rather than silently substituting current C. Both
committed temporary graphs retain empty foreign-key checks.

[V] Renderer replay exactly equals the JSON bytes. Exact SHA-256:

- Renderer: `fc931f8331d767d2eda9b85e488b958cd9537b1fe26a9bfa6c3bf68547e36268`.
- Literal JSON: `7da4db7fc995bdea6325e5d165973ade1b94e0a8e18830170ec44cd19ec28333`.
- Tests: `f6c82f171459cd0100f285d32368b520191af44da5c9406afc91e3cd4311716a`.

## Adversarial boundaries and next complete-packet step

1. [U] Physical FK-arm coverage is not transitive selection totality. The fixed
   per-route path from each attempted identity/embedded reference to these row
   keys remains required, including missing-parent and corrupt-key observations.
2. [U] Known-row lookups cannot be turned into AST-owned copies of all A/B/R
   semantics. Freeze the complete owner/path/import/read-direction vector and
   AST-before-CFG selection together; no unapproved A/B-to-AST decoded reader,
   early/late R semantic pass, generic traversal or peer rescan is added.
3. [U] Compiling 22 queries does not prove their active nullable arms, lifecycle
   or foreign-graph predicates. The 19 arms without positive real rows still
   need applicable owner-backed coverage; optional target partial-NULL and
   discriminator rules also require integrated negative controls.
4. [U] These parent fixtures have zero Tool/Skill refs. Nonzero reference closure,
   authenticated CFG summaries, immutable ownership, F04/phase isolation and
   provider/root non-disclosure are still full-packet duties.
5. [U] No formal Stage5 RED/GREEN, external review, typecheck, aggregate or
   completion credit is claimed. These literals are not applied to runtime.

[A] Next integrate route-to-row discovery and exact source ownership across the
already printed R/C/reference/22-arm fragments, including serialized A inputs.
Do not repeat the FK census or treat more empty preparations as semantic
progress. Then finish the complete F15/F16/F18 source/test package for its one
applicable Claude review. #70 remains accepted; no routine confirmation needed.

[V] All 345 frozen runtime files, branch/HEAD/index and 140-record runtime status
remain unchanged. No reset, clean, staging, commit or unrelated overwrite. The
original Stage1–16 goal remains ACTIVE; Stage5 is still preparation.
