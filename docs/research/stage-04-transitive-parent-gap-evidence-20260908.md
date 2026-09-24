# Stage 04 transitive physical-parent gap — measured evidence

**Status:** `[V] REPRODUCED ON BOTH DRIVERS / [U] NEW MATERIAL SCOPE DIRECTION REQUIRED.`

This note selects no schema, owner path, compatibility mechanism or Stage-order change. It records why the
currently confirmed Stage-4 physical cut cannot yet satisfy its mandatory real-parent row-level tests.

## 1. Authority and unchanged inputs

`[V]` Branch is `feat/assistant-ui-agent-messaging`; HEAD remains
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`. Decision #59 accepts exactly three added schema owners and four
relations (mutation, interaction event, navigation Request and attempt binding). Its confirmed scope packet
remains SHA-256 `7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac` (312 LF / 20,229 bytes).
See `docs/decisions.md:6177` and correction packet sections 3.1–3.2.

`[V]` The frozen imported schemas still have their accepted raw-source identities:

| Owner | SHA-256 |
|---|---|
| `session-execution-v12-schema.ts` | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` |
| `session-proof-ledger-v12-schema.ts` | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` |
| `ordinary-admin-mutation-purposes-v12-schema.ts` | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` |

`[V]` The last source/test candidate before this finding was annex SHA-256
`56a22ae831a83c690c30f90f43448162f76fa8fd9145e3563a242fe5237ea4f8` (7,837 LF / 430,907 bytes).
Its 124/124 drafting tests do not establish real-parent composition. This note does not change any of its
24 implementation/test postimages; a later status-only annex render may change the document hash.

## 2. Exact missing physical edges

`[V]` Installing every current R publication fragment, all three frozen imported PSE/proof/ordinary
fragments, the candidate B1/B2/B3 fragments, all three Decision-#59 parent fragments and the frozen model
profile leaves these five child-to-parent edges unresolved:

| Child | Absent referenced relation | Frozen source evidence |
|---|---|---|
| `platform_session_execution` | `route_generations` | `session-execution-v12-schema.ts:167`, `:169` |
| `platform_session_execution` | `platform_session_lifecycle_reconciliations` | `session-execution-v12-schema.ts:189` |
| `platform_session_workspace_versions` | `platform_workspace_manifest_candidates` | `session-proof-ledger-v12-schema.ts:138` |
| `platform_ordinary_admin_mutation_purposes` | `route_generations` | `ordinary-admin-mutation-purposes-v12-schema.ts:109` |
| `platform_ordinary_admin_mutation_purposes` | `platform_session_lifecycle_reconciliations` | `ordinary-admin-mutation-purposes-v12-schema.ts:123` |

`[V]` Production-source inspection finds no fresh standalone owner for these three relations in the
current input set. `route_generations` is created by the historical `control-plane-authority.ts:1411`;
the other matches are references or local test fixtures. Decision #59 explicitly excludes that historical
composition. The existing PSE/proof local tests use shortened parent declarations and cannot supply
production-parent credit.

## 3. Dual-driver prepare-time reproduction

`[V]` The diagnostic is [.stage-04-transitive-parent-probe.mts](.stage-04-transitive-parent-probe.mts),
SHA-256 `71016955b13288e2ca8c631c02390e9aef977f502e35c6537a5126f8d3f845b1`.
It is isolated diagnostic tooling, not an annex postimage or production opener. Each driver opens one
in-memory database, installs complete owner fragments unchanged and prepares EXPLAIN INSERT statements.
It neither inserts data nor invents missing parent tables. The explicit candidate-root path is intentional;
there is no fallback to repository implementation paths.

Run from `/tmp/agent-platform-stage4-annex-20260908-01/runtime-full`:

```sh
npm exec --yes --package=node@24.15.0 -- node --import tsx /Users/simon/Documents/code/agent-platform/docs/research/.stage-04-transitive-parent-probe.mts
```

`[V]` Both `node:sqlite` and `better-sqlite3` report `PRAGMA foreign_keys = 1`, the same five missing edges,
and `total_changes() = 0`. Their exact results are:

| Probe | `node:sqlite` | `better-sqlite3` |
|---|---|---|
| Fresh `NEW` PSE, every optional owner/route/reconciliation selector NULL | `no such table: main.platform_session_lifecycle_reconciliations` | same |
| Workspace version-zero `ABSENT` proof, manifest and publisher NULL | `no such table: main.platform_workspace_manifest_candidates` | same |

`[R]` Nullable genesis selectors do not make these parent relations unnecessary: both failures happen
during statement preparation, before inserts, parent-row lookup or trigger execution. DDL inventory green
therefore cannot substitute for executable genesis evidence.

## 4. Material boundary and recommendation

`[V]` Current Stage 4 requires real-parent, fresh-only dual-driver closure before Stage 5. Stages 8–9 retain
Fleet route composition, Workspace candidate durability and lifecycle behavior
(`docs/implementation-stage-execution-plan.md:385`, `:409`). Decision #59's exact three-owner/four-relation
cut does not authorize three additional physical parents or their transitive dependencies.

`[R]` None of the following closes the gap within current authority: shortened fixture parents; importing
the historical control plane; dropping FKs; disabling FK enforcement; treating NULL as a prepare-time
exemption; crediting only schema inventory; or silently bringing later Stage work forward.

`[A]` Recommended next authorization: prepare a supplemental material-scope packet that enumerates the
complete transitive physical-parent dependency closure and proposes a bounded physical-schema/behavior
split. The packet must not merely add these three names and leave their own dependencies unresolved.
Keep Stage-8/9 product writers, dispatch, Fleet operations and lifecycle/Workspace behavior in their existing
Stages. Select no new DDL, owner paths or implementation postimages until that material direction is
confirmed through the retained decision/whole-SHA process.

`[U]` Boss direction is required before widening the accepted scope. This evidence note is not that packet
and confirming its evidence hash would not authorize new schemas. No Decision #60 has been recorded;
Decision #59 and its confirmed SHA remain unchanged. The sole annex review has not been consumed.
