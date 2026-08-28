# Final-v12 R raw-row representation and cardinality oracle preparation

**Status:** `[A] RESEARCH-ONLY, DECISION-NEUTRAL, EXECUTED INDEPENDENT NODE/PYTHON
PREPARATION / NO ARCHITECTURE, LIFECYCLE, DB-ROLE METHOD, DTO, R-LOCAL SQL, STATEMENT COUNT,
ERROR SURFACE, SOURCE POSTIMAGE, IMPLEMENTATION, FREEZE, OR CROSS-PIN / STOPPED`.

This preparation answers one narrow question: what raw-row representation, storage-class, byte-ownership,
nullability, and cardinality evidence must a later exact R database-role postimage preserve before semantic
classification, live disclosure, historical replay, or completed reopen can be trusted? It derives the
candidate-local physical inventory mechanically from the current `82af...f5c5` R schema-source fence and
combines it with the already accepted profile, four-way classifier, live, reopen, transaction, and RED
semantics. It does not choose how those obligations are exposed by a future role.

The evidence labels in this preparation are closed:

- `[M]` means accepted authority or a mechanical consequence that every later choice must preserve;
- `[C]` identifies a material exact carrier or decomposition choice that remains for explicit confirmation;
  and
- `[A]` identifies current-candidate measurement, disposable diagnostic evidence, or a document-local oracle
  token with no implementation authority.

No other evidence label is used. Counts below identify the current schema source, extracted manifest, or
diagnostic corpora only. None is a future statement, method, DTO, test, or production-object count.

## 1. First-principles boundary

`[M]` SQLite storage is untrusted input to the trusted R adapter. A declared affinity, a successful query, a
driver-created row, or a schema constraint is not permission to skip raw storage-class and complete-row
validation. Semantic interpretation begins only after one complete raw snapshot has been stepped and every
required value has been copied or range-checked.

`[M]` The raw boundary is narrower than a semantic result and broader than a decoded driver value:

- an INTEGER observation retains exact SQLite class and signed-64 value;
- a TEXT observation retains exact SQLite class and original bytes before fatal UTF-8 decoding;
- a BLOB observation retains exact SQLite class and an owned bounded byte copy; and
- NULL remains a distinct absence observation and is never coerced to empty text, empty bytes, zero, or a
  missing property.

`[M]` Driver rows, statements, result objects, error objects, database objects, buffers, and transaction-state
objects remain owner-private. They cannot be a final DTO, capability, or public result merely because a
diagnostic runtime can inspect them.

`[M]` A complete raw snapshot and an unavailable snapshot are different states. Open, prepare, bind, step, or
I/O failure before complete stepping produces no database-state verdict. Once complete rows exist, wrong
class, malformed bytes, wrong cardinality, duplicate rows, partial graphs, or impossible correlations are
stored corruption; they cannot be relabeled availability failure.

`[M]` Purpose, B1, and B2 retain their SQL ownership. This file reproduces none of their SQL and grants no R
credit for their payloads, scans, hashes, method names, or counts. The disposable SQL below uses only generic
scratch tables and cannot be promoted into R source.

`[C]` The future exact postimage still has to choose the raw carrier shape, fixed projections, bind and
projection order, 0/1/many carrier, statement decomposition, semantic error carrier, and copy boundary. This
preparation records the proof obligations and stops before that choice.

## 2. Governing current-byte snapshot

`[M]` The following files were byte-checked before the independent extractors and oracles were executed.
Counts are LF records and raw regular-file bytes.

| Input | SHA-256 | LF / bytes | Use here |
|---|---|---:|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4,381 | process, confirmation, no compatibility, adversarial review |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | trust and control-plane invariants |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | 5,737 / 444,845 | current accepted mechanisms |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 | rejected storage, transaction, and carrier shortcuts |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 | non-conflicting raw-codec, cardinality, and unknown-outcome rules |
| current R literal working annex | `82af22928bf741551a9c62edf92420994b6e94e57e6c86203860489a9337f5c5` | 11,114 / 599,858 | current R schema source only; candidate, not accepted postimage |
| R literal-SQL closure preparation | `ef1abeae2d614bf615c77c5f3cbe5ec5acfe34e8c5cb23218c53b903682a5510` | 551 / 34,006 | missing raw-row/SQL/DTO closure ledger |
| R dual-driver RED/oracle preparation | `52805fafe1e10f06ad3826d7103685943d11a0f19aadaff8355c3ce39641836a` | 901 / 56,488 | selection-independent representation/cardinality gates |
| R native-primitive preparation | `254539e38347081944b1067179fa04b5001f295dfb69b01bcf804cc9d517a176` | 1,006 / 53,447 | executed Node/Better primitive and cutline evidence |
| R profile/classifier oracle preparation | `75865b9db1b5b22647e2e8b32313a4716194af237186a5a5a6ce54c3ec0d0215` | 640 / 37,108 | complete-snapshot, profile, and four-way partitions |
| R live/reopen feasibility preparation | `534c138b82b027f9643dea56ccc5309dd4ecf3cd0e94d75903459e42926b9eba` | 654 / 47,817 | live/bootstrap/reopen cardinality obligations |

`[M]` Precedence remains core principles, the latest living accepted decision, non-conflicting live
specification, falsified exclusions, accepted research overlays, and only then an independently reviewed and
explicitly confirmed exact postimage.

`[A]` No authority conflict was found within this preparation's narrow raw-row scope. The current R annex is
still a working candidate, and the architecture/lifecycle/literal choices remain open. Candidate-relative
measurements below must be recomputed if any source byte changes.

## 3. Independent mechanical R-schema manifest

### 3.1 Extraction boundary and canonical manifest

`[A]` Node and Python independently located the source immediately after the section-12.1 opening fence and
through its terminal LF immediately before section 12.2. Neither implementation imported the other, consumed
a stored manifest, or trusted the annex's prose totals.

```text
schema-source LF:       3,144
schema-source bytes:  177,853
schema-source CR:           0
terminal LF:              yes
schema-source SHA-256: d8f8391847996b595eee724b9ca507636da4732460a362a181986882a72c5aba
```

`[A]` Each implementation then extracted the ordered schema objects, installed the exact extracted payloads in
a fresh in-memory SQLite database, used table metadata to determine effective `NOT NULL` and primary-key
positions, lexed each table body at top-level comma boundaries, and emitted one LF-terminated canonical
manifest. Names are UTF-8 hex so no delimiter, Unicode, or escaping convention can collide.

```text
SOURCE|source_bytes|source_sha256
OBJECT|object_ordinal|kind|hex(name)|hex(target)|sql_bytes|sql_sha256
COLUMN|table_object_ordinal|column_ordinal|hex(table)|hex(column)|declared_type|
       effective_not_null|primary_key_position|explicit_binary|definition_bytes|definition_sha256
CONSTRAINT|table_object_ordinal|constraint_ordinal|hex(table)|kind|definition_bytes|definition_sha256
```

`[A]` Independent results agreed byte-for-byte:

```text
manifest lines:          480
manifest bytes:       88,035
manifest columns:        247
manifest constraints:    143
manifest SHA-256: 880bb09af891eec07bea8415130e5e3d98c64191fedb96d0a884f5a2a2b14c95
```

`[M]` This manifest binds every current column definition and table constraint without copying the SQL into
this preparation. A later exact source must regenerate its own manifest; matching only these current counts
is not closure.

### 3.2 Current candidate inventory

`[A]` Both independent installations yielded exactly 89 objects: 17 tables, one explicit index, and 71
triggers. Every table is `STRICT, WITHOUT ROWID`. All 199 TEXT columns explicitly carry BINARY collation.

| Current candidate table | Columns I/T/B | Nullable | PK/U/FK/table-CHECK | Triggers |
|---|---:|---:|---:|---:|
| `web_registry_request_key_profiles` | 7 = 1/5/1 | 0 | 1/0/2/0 | 4 |
| `web_registry_write_operations` | 53 = 11/40/2 | 36 | 1/11/13/4 | 5 |
| `platform_actor_assertions` | 25 = 8/17/0 | 11 | 1/1/4/11 | 5 |
| `platform_actor_audit_events` | 26 = 3/23/0 | 17 | 1/2/4/2 | 4 |
| `platform_org_admin_action_grants` | 6 = 1/5/0 | 0 | 1/0/1/1 | 4 |
| `platform_org_admin_action_grant_revisions` | 14 = 2/12/0 | 5 | 1/3/6/1 | 4 |
| `platform_agents` | 13 = 5/8/0 | 1 | 1/2/4/1 | 4 |
| `platform_agent_admin_action_grants` | 7 = 1/6/0 | 0 | 1/0/2/1 | 4 |
| `platform_agent_admin_action_grant_revisions` | 14 = 2/12/0 | 0 | 1/3/5/0 | 4 |
| `web_conversations` | 5 = 1/4/0 | 0 | 1/0/2/0 | 4 |
| `web_conversation_revisions` | 12 = 2/10/0 | 0 | 1/3/5/0 | 4 |
| `web_conversation_agents` | 6 = 1/5/0 | 0 | 1/0/3/0 | 4 |
| `web_conversation_agent_revisions` | 13 = 2/11/0 | 0 | 1/3/5/0 | 4 |
| `web_interaction_action_grants` | 10 = 1/9/0 | 0 | 1/0/2/1 | 4 |
| `web_interaction_action_grant_revisions` | 17 = 2/15/0 | 0 | 1/3/5/0 | 4 |
| `platform_sessions` | 12 = 2/10/0 | 1 | 1/1/5/0 | 4 |
| `web_session_bindings` | 7 = 0/7/0 | 0 | 1/1/3/0 | 5 |
| **Total** | **247 = 45/199/3** | **71** | **17/33/71/22 = 143** | **71** |

`[A]` Of the 71 triggers, all are `BEFORE` triggers: 37 INSERT, 17 UPDATE, and 17 DELETE. Forty-three have a
`WHEN` predicate. The object payloads contain 950 `NEW` column references and 53 `OLD` column references as
lexical measurements; those counts are candidate diagnostics, not semantic coverage by themselves.

`[M]` The table hasher closes each current raw definition, including column CHECKs, composite CHECKs, keys,
foreign keys, and trigger payloads. It does not authorize a future adapter to infer semantic validation from
the table name, a column-name suffix, or an approximate declaration.

## 4. Complete raw storage-class obligations

### 4.1 INTEGER

`[A]` The current source has 45 INTEGER columns. Seventeen use a nonnegative signed-64 domain and 28 use a
positive signed-64 domain. Sixteen are nullable and 29 are non-null. Eleven declarations rely on STRICT
typing without repeating a column-local `typeof` term; that is not permission for a reader to accept a
non-integer native value.

`[M]` Every authority INTEGER read—including times, revisions, versions, counters, ordinals, sizes, query
counts, and affected-row evidence—must arrive as an exact integer carrier and remain `bigint` inside the R
authority boundary. The adapter validates signed-64 range and the narrower zero/positive domain before any
conversion. A JavaScript `number`, numeric string, REAL, BLOB, NULL in a non-null arm, rounded value, or
driver exception is not an integer observation.

`[M]` A bounded conversion to `number` is allowed only after a separately selected operational domain proves
the exact value is safe. It cannot become the generic internal representation, and no later string/number
round trip may be used to recover a value already rounded by a driver.

`[M]` Every authority INTEGER write binds an exact signed-64 integer after domain validation. Caller time,
floating-point arithmetic, permissive numeric coercion, and a driver-native change-count object do not satisfy
that boundary.

`[A]` The executed primitive evidence remains asymmetric: Node's default row read rejected
`9007199254740993`, Better's default row read rounded it, while per-statement exact-integer mode returned the
same bigint on both. Python's independent oracle returned an exact arbitrary-precision integer by default.
This divergence is evidence for the strict adapter boundary, not a third production driver choice.

### 4.2 TEXT and BINARY identity

`[A]` The current source has 199 TEXT columns, all explicitly BINARY; 55 are nullable. Seventy-two have a
column-local CHECK, while 127 derive additional meaning through table constraints, retained parents, and
triggers. Thirty column definitions explicitly reject NUL; other fields still require the later semantic
codec or exact parent validation rather than an invented global “all TEXT has the same grammar” rule.

`[M]` Every semantic TEXT read must preserve the original SQLite class and original bytes before decoding.
The trusted adapter performs fatal scalar UTF-8 decode, applies the exact per-field bound/grammar/parent rule,
and re-encodes for byte comparison where canonical bytes are required. It performs no replacement decoding,
BOM stripping, Unicode normalization, locale comparison, case folding, trimming, or NUL truncation.

`[M]` BINARY identity means exact bytes and the accepted SQLite BINARY order. Case variants, NFC/NFD variants,
prefixes followed by NUL, and visually equivalent strings remain distinct unless one exact field codec says
otherwise. `length(TEXT)` is never treated as raw byte length or proof that bytes after NUL do not exist.

`[M]` A driver string alone is insufficient evidence. A later fixed read must provide original class and
original bytes through a selected narrow mechanism. That mechanism and its projection aliases/order remain
`[C]`; this preparation does not choose them.

`[A]` The disposable probe stored malformed byte `80` with SQLite TEXT class. Node decoded it as replacement
character U+FFFD; Python's default text path raised `OperationalError`; both independently recovered original
raw byte `80` and storage-class bytes spelling `text`. The contradictory decoded behavior is the positive
reason the raw-byte boundary is mandatory.

### 4.3 BLOB and owned copies

`[A]` The current source has exactly three non-null BLOB columns:

| Current column | Candidate-local length domain |
|---|---:|
| `web_registry_request_key_profiles.registry_request_key_verifier` | exactly 32 bytes |
| `web_registry_write_operations.canonical_request_bytes` | 1..67,108,864 bytes |
| `web_registry_write_operations.canonical_request_digest` | exactly 32 bytes |

`[M]` Every BLOB read validates exact SQLite BLOB class and the selected per-field bound before making one
private owned copy. That copy uses ordinary fixed, non-shared, non-resizable backing. Native-view mutation,
sibling-view mutation, producer mutation, later row stepping, connection close, or caller mutation cannot
change retained bytes.

`[M]` A public or cross-owner byte getter, if a later design selects one, cannot expose the private mutable
backing. Driver Buffer/Uint8Array identity is never semantic evidence. Shared, resizable, detached,
out-of-bounds, subclass/species, or spoofed views at non-driver input boundaries reject before hash, signature,
SQL, or allocation proportional to untrusted length.

`[A]` Node returned a mutable non-Buffer `Uint8Array`; Python returned immutable `bytes`. In both independent
probes, the owned `00ff80` copy and a fresh database read remained `00ff80` after a sibling/native view was
changed to `bbff80`. The differing native types cannot be allowed to leak into a common semantic carrier.

### 4.4 NULL and correlated arms

`[A]` Effective table metadata reports 71 nullable columns: 55 TEXT and 16 INTEGER. All three BLOB columns are
non-null. Nullable fields occur only in the following current tables:

```text
web_registry_write_operations:
  agent_id, session_id, conversation_id, target_admin_action, target_interaction_action,
  subject_kind, subject_issuer, subject_id, desired_status, expected_revision, resulting_revision,
  expected_agent_current_config_version, expected_agent_next_config_version,
  expected_agent_row_version, expected_agent_display_name, expected_agent_status,
  expected_agent_creator_actor_id, expected_agent_creator_assertion_id,
  expected_agent_creator_trace_id, expected_agent_created_at_ms, expected_agent_updated_at_ms,
  config_version, configuration_digest, resolved_bundle_digest, asset_version_id, asset_kind,
  asset_digest, agent_fact_assertion_id, org_grant_fact_operation_id,
  agent_grant_fact_operation_id, config_fact_assertion_id, asset_fact_assertion_id,
  conversation_fact_operation_id, conversation_agent_fact_operation_id,
  interaction_grant_fact_operation_id, session_binding_fact_operation_id

platform_actor_assertions:
  application_id, installation_id, write_operation_id, agent_id, session_id, conversation_id,
  conversation_revision, conversation_agent_revision, interaction_grant_revision,
  expected_target_revision, expected_agent_row_version

platform_actor_audit_events:
  fact_revision, application_id, installation_id, conversation_id, agent_id, session_id,
  config_version, configuration_digest, resolved_bundle_digest, asset_version_id, asset_kind,
  asset_digest, policy_action, subject_kind, subject_issuer, subject_id, resulting_status

platform_org_admin_action_grant_revisions:
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, seeded_by_service_principal_id

platform_agents: current_config_version
platform_sessions: title
```

`[M]` Each nullable value is either exact NULL or one fully valid value of its declared storage class and
semantic domain. Empty, zero, omitted native property, `undefined`, NaN, a failed decode, and a row not stepped
are not NULL.

`[M]` Composite nullable arms must be checked as complete tuples before meaning is assigned. An all-null or
all-present matrix accepts only those two bit patterns; every partial pattern is corruption even where SQLite
`MATCH SIMPLE` would skip a composite foreign key.

`[M]` The seeded organization-grant revision arm is distinct: all actor/write attribution fields are null and
the service seed is non-null, or the complete actor/write attribution is non-null and the seed is null. The
32 possible five-bit shapes have exactly two valid document-local oracle shapes. Seeded history cannot be
decoded into an actor-authored row, and a current actor cannot replace retained seed provenance.

## 5. Cardinality and row-set obligations

### 5.1 Raw 0/1/many lattice

`[M]` Every fixed read later selected by R must declare and enforce one raw cardinality contract after complete
row stepping:

| Raw contract | 0 rows | 1 row | 2 or more rows, including byte-identical duplicates |
|---|---|---|---|
| exact one | invalid/absent branch as selected | only cardinality success | corruption |
| optional one | exact null/absence branch | only present success | corruption |
| ordered many | empty ordered stream | one-element stream | all rows retained; duplicates checked separately |

`[M]` A first-row helper, truthiness test, existence bit, `LIMIT 1`, map overwrite, `DISTINCT`, host dedupe, or
aggregate count used alone cannot satisfy the complete raw-row contract for exact-one or optional-one.
If a later explicitly selected design observes a count in the same snapshot, that count can only corroborate
cardinality; it cannot replace the complete raw rows or terminal stepping. This preparation neither selects
nor excludes that auxiliary form. Two byte-identical rows remain two raw observations.

`[M]` Row-step failure before the terminal step yields no complete snapshot and therefore no cardinality. A
required close failure after terminal stepping does not change the observed count, but it suppresses outward
success under the stable cleanup contract.

### 5.2 Accepted semantic applications

`[M]` The installation profile partition is exact: zero valid raw rows is clean absence; exactly one fully
valid row with equal verifier is same-verifier; exactly one fully valid row with different verifier is
mismatch; every malformed sole row or every result with more than one row is corrupt. Read unavailability is
outside those database-state classes.

`[M]` The current-handle classifier first requires one complete raw snapshot across every final owner and
reverse position. It then partitions clean absence, exact complete current graph, only complete internally
valid foreign graphs, and every remaining partial/mixed/impossible graph in that order. A current contributor
plus any foreign contributor is corruption, not collision. No-complete-snapshot is not a fifth class.

`[M]` Live list reads consume an ordered `0..limit+1` stream inside one current snapshot, return at most the
selected page limit, and derive a next cursor only from the retained extra-row observation. They expose no
total count, offset, or cross-page snapshot claim.

`[M]` An exact live point read must distinguish 0, 1, and more than 1. A live bootstrap must preserve separate
raw cardinalities for its one root, optional exact configuration identity, optional selected conversation,
optional exact membership, and zero-to-many ordered grant revisions. It cannot let one wide join's multiplied
rows turn a missing/duplicate root into apparent success.

`[M]` Completed reopen consumes complete ordered many-row streams and proves dense history, forward/reverse
totality, exact graph consumption, and zero unaccounted rows. Empty is valid only for a family whose accepted
genesis permits it. Duplicate identity, revision gap, swapped valid row, strict subset, orphan, or extra row
is corruption. Its public result remains only `void`.

`[M]` A write that semantically changes exactly one selector requires an immediately adjacent exactly-one
proof. Zero is stale/lost prestate, one is the only success count, more than one is corruption, and a number,
TEXT, REAL, negative integer, or stale connection register is an invalid raw carrier. A later state read
cannot repair an invalid affected-row observation.

### 5.3 Join multiplication and duplicate accounting

`[M]` Repetition of one validated logical root across a one-to-many join is not by itself a second root, but
the adapter must prove that all repeated root bytes are identical and that exactly one underlying root-source
row exists. It separately tracks each child identity and raw row ordinal.

`[M]` For two independent child dimensions, a wide join produces their Cartesian product. A later verifier
may claim source-product completeness only against independently established, same-snapshot source-bound
dimension inventories or cardinalities. Reconstructing both dimensions only from returned join rows cannot
detect that an entire dimension value was omitted.

`[A]` The document-local `J` corpus has returned rows but no independent source-bound dimension inventory.
It therefore tests only observed-dimension closure: it detects a missing combination when every involved
dimension value appears in another returned tuple, plus duplicate raw tuples and multiple observed roots.
Its `OBSERVED_DIMENSIONS_CLOSED` result grants no source-product-completeness credit. The three-row subset of
the observed two-by-two fixture is an internal hole; it is not evidence that a wholly absent dimension would
be detected.

`[M]` Duplicate raw tuples remain distinct raw observations. Nine multiplied rows with only four distinct
pairs, as in the disposable duplicate fixture, cannot be flattened to four valid observations without first
reporting the duplicate raw rows.

`[C]` A normalized multi-stream decomposition can avoid join multiplication; a fixed wide stream can retain
explicit raw cardinalities; and a hybrid can combine them. Choosing among those families changes the future
role surface and literal bytes, so this preparation records the obligation and does not select a family.

## 6. Native carrier and error boundary

`[A]` A disposable generic fixture was executed independently in Node and Python. Python is only an
independent oracle runtime; it does not replace the accepted Node/Better production assignment. Their shared
semantic intersection was:

```text
integer exact:                 9007199254740993
TEXT class bytes / raw bytes:  74657874 / 80
BINARY order:                  A, a
owned BLOB / fresh BLOB:       00ff80 / 00ff80
raw row counts:                0 / 1 / 3
duplicate rows:                1
multiplied / distinct pairs:   9 / 4
SQLite extended unique code:   2067
```

`[A]` This comparison is a prose summary, not a canonical LF payload. It intentionally has no line count,
byte count, or hash claim; the two exact driver-specific fact records remain independently reproducible.

`[A]` Native carriers deliberately differed:

| Boundary | Node v24.15.0 / SQLite 3.51.3 | Python 3.12.7 / SQLite 3.51.0 |
|---|---|---|
| large default INTEGER | `RangeError` before exact mode | exact `int` |
| exact configured INTEGER | `bigint` | `int` |
| malformed TEXT decode | U+FFFD replacement | `OperationalError` |
| BLOB | mutable `Uint8Array`, not Buffer | immutable `bytes` |
| row | null-prototype object | tuple |
| duplicate-UNIQUE error | `Error`, own `ERR_SQLITE_ERROR`, `errcode=2067` | `IntegrityError`, `sqlite_errorname=SQLITE_CONSTRAINT_UNIQUE`, code 2067 |

`[M]` Error message text, constructor name, absent property, and native row shape are not semantic inputs. A
later adapter may recognize only an explicitly selected driver-private code/property/state tuple. An unknown
or contradictory tuple fails closed. The exact native error object remains the primary failure object where
accepted cleanup semantics require identity preservation; it never crosses as a product result.

`[M]` Native transaction state is evidence only at its selected cutline. A normally returned commit primitive
is known success; a throw before native dispatch is known pre-commit; a native commit followed by an internal
throw before the called primitive returns is ambiguous; a later response failure after normal return is known
committed response loss. Raw database state observed later cannot reconstruct that caller-observation fact.

`[C]` The final raw-row carrier, cardinality union, native-code mapping, and stable failure wrapper remain one
coupled choice. This document's line formats and native fact records are oracle encodings only and cannot be
copied as final type/property names.

## 7. Independent representation/cardinality corpus

### 7.1 Corpus grammar

`[A]` Independently written Node and Python generators emitted the same document-local corpus. Neither loaded
production code, the R annex, the profile/classifier corpus, or the other generator's output. The categories
are deliberately abstract:

| Code | Cells | Diagnostic dimension |
|---|---:|---|
| `I` | 44 | integer storage class, signed/nonnegative/positive/safe bounds, bigint/safe-number distinction |
| `T` | 44 | TEXT versus wrong class, exact raw bytes, fatal UTF-8, NUL, empty/BOM/noncanonical inputs |
| `Q` | 6 | exact BINARY byte comparison controls |
| `B` | 42 | BLOB versus wrong class at exact-32 and bounded-request length boundaries |
| `C` | 15 | exact-one, optional-one, and many across 0/1/duplicate/2/3 rows |
| `N` | 8 | every three-field nullability bit pattern; only all-null/all-present valid |
| `S` | 32 | every seeded/actor five-field bit pattern; only the two closed arms valid |
| `J` | 8 | returned-row absence, duplicate/multiple-root, and observed-dimension internal-hole diagnostics only |

`[A]` Each ASCII line is LF-terminated and contains only the category, inputs, and independently computed
document-local verdict. The result agreed exactly:

```text
corpus lines:        199
corpus bytes:      4,117
corpus SHA-256: 6fc4b9f378747c614c15b92eb3674cde827578783a2c78c2a7846319e11c297d
```

`[A]` The 199-line count happens to equal the current candidate's TEXT-column count; that coincidence has no
semantic meaning. The corpus size is not a column, statement, method, DTO, or final RED count.

### 7.2 Existing independent profile/classifier corpora remain separate

`[A]` This preparation did not regenerate or replace the previously checked profile and four-way corpora. It
uses their reported identities only as separate evidence:

```text
profile corpus:   314 lines / 10,004 bytes /
                  6c2daab5c2d09e8b8e6a7565f7e0ac7962f2b3b769e517b930bd5b8d7f436277
four-way corpus: 20,736 lines / 706,296 bytes /
                  422292c1f999edbce1778c1c50e818a519b2f366385984f58c2111956923c9ce
combined:        21,050 lines / 716,300 bytes /
                  cb1aa484ab4f0f3c3d8769cbb3f6ccbece3a958542a72f4d527131e5a1e6ee94
```

`[M]` A later checked-in gate must expand all abstract positions and generic domains to every final projected
column, owner/reverse position, raw cardinality, and selected semantic bound. It must independently encode
expected outcomes rather than import these research hashes as its oracle.

## 8. Reproducible diagnostics

`[M]` The scripts below write no repository file. They read the pinned annex, use fresh in-memory databases,
and print hashes/counts. They intentionally execute the extracted current R schema only as candidate-relative
evidence and generic scratch SQL only as raw-carrier evidence.

### 8.1 Independent manifest rerun

`[A]` Run the Node and Python manifest blocks in Appendix A. Both must print exactly:

```text
lines=480 bytes=88035
sha256=880bb09af891eec07bea8415130e5e3d98c64191fedb96d0a884f5a2a2b14c95
columns=247 constraints=143 objects=89
```

`[A]` A mismatch is a failed diagnostic, not authority to repair or normalize the source.

### 8.2 Independent corpus rerun

`[A]` Run the Node and Python corpus blocks in Appendix B. Both must print exactly:

```text
lines=199 bytes=4117
sha256=6fc4b9f378747c614c15b92eb3674cde827578783a2c78c2a7846319e11c297d
I=44 T=44 Q=6 B=42 C=15 N=8 S=32 J=8
```

### 8.3 Runtime probes and current limitations

`[A]` The generic runtime probes were executed, not merely specified. Node facts had SHA-256
`e76ec69fe94cb3a0da24137885dddb3f885c5c01c3b7300a7abf6458b12c3952`; Python facts had SHA-256
`915aa3b7866e2d4d28c8c2a23f65cdb4ae6fa3e20b06c6b1f5ce4d1113eab663`. The differing hashes are expected
because runtime versions and native carrier/error descriptions are part of each fact record. Section 6
summarizes their semantic intersection without assigning it a canonical payload, count, or hash.

`[A]` No complete final projection oracle was run: final role methods, DTOs, SQL, aliases, projection order,
cardinality carriers, and statement set do not exist as accepted bytes. No final implementation or RED result
is claimed.

## 9. Material choice ledger — recorded, not selected

`[C]` The following forks remain material and are intentionally unresolved:

1. per-column class/raw-value pairs versus a closed row-level raw carrier;
2. exact-one/optional-one/many representation and whether absence is a value or a separate outcome;
3. wide join, normalized streams, or hybrid decomposition for live bootstrap and completed reopen;
4. storage-class/raw-TEXT transport and alias order;
5. owned byte type and whether any later getter returns a fresh copy;
6. native error/code/state mapping and stable primary/subordinate failure carrier;
7. row-step completion and close-attempt evidence at the no-complete-snapshot cutline; and
8. which narrowly bounded integer observations may leave bigint after validation.

`[M]` None may be chosen from driver convenience, current catalog names, the 480-line manifest, the 199-line
corpus, the current 17/1/71 inventory, or matching generic probe SQL. The exact choice must close with future
source bytes, owner, role order, binds, projections, cardinality, fault schedule, and independent review.

## 10. Minimum truthful later gates

`[M]` Before a future R raw-row surface can freeze, it must satisfy all of the following:

1. `[C]` Boss explicitly selects the architecture/lifecycle and the coupled raw-row/cardinality carrier.
2. `[M]` Independent extraction covers every selected projection column, original storage-class observation,
   raw byte/integer value, null arm, bind, cardinality, ordering key, and source hash in both directions.
3. `[M]` Every INTEGER case runs in exact mode and attacks wrong class, signed-64 boundary, narrower domain,
   unsafe-number conversion, nullability, bind, and affected-row adjacency.
4. `[M]` Every TEXT case attacks wrong class, malformed UTF-8, replacement decoding, NUL, BOM, normalization,
   case/BINARY order, byte bound, parent grammar, and raw re-encoding.
5. `[M]` Every BLOB case attacks wrong class, each length boundary, mutable/shared/resizable/detached input,
   producer/native/sibling mutation, later row step, connection close, and public getter mutation.
6. `[M]` Every read executes 0/1/many/duplicate and row-step-failure schedules; every join or stream executes
   missing, extra, duplicate, multiplication, reordered, cross-scope, and wrong-parent schedules. Any wide
   join that claims source-product completeness additionally supplies independent same-snapshot source-bound
   dimension inventories or cardinalities and attacks whole-dimension omission separately from an
   observed-dimension internal hole.
7. `[M]` Profile, classifier, live, historical replay, and completed reopen consume only complete raw
   observations and preserve their accepted state partitions and disclosure boundaries.
8. `[M]` Node and Better run the exact selected literals while preserving the production driver assignment;
   an independent oracle runtime must not become a production path.
9. `[M]` Every native error/transaction/cleanup cutline preserves exact primary identity, attempt-all order,
   terminal discard, and no semantic result on required cleanup failure.
10. `[M]` Exact current-byte pins, generated/discovered counts, zero skip/todo, owner/import closure, and an
    independent P0-P3 review are recorded after the final byte.

`[A]` Gates 1 and 2 remain open. This preparation therefore stops before method/DTO/SQL/source selection and
cannot be cited as implementation readiness.

## 11. Self-adversarial review

The five most likely failure modes were attacked before the stable stop:

1. `[A]` **Affinity masquerades as raw evidence.** Attack: trust STRICT/TEXT/INTEGER declarations or driver
   values. Control: the manifest distinguishes declared type from raw-observation obligations, and malformed
   TEXT plus large-INTEGER driver divergences demonstrate the failure.
2. `[M]` **One row hides many.** Attack: use first-row helpers or dedupe byte-identical rows. Control: every
   exact/optional-one contract requires terminal stepping; the corpus includes duplicate identical rows and
   treats their raw count as two.
3. `[M]` **Join multiplication becomes valid child count.** Attack: flatten nine rows to four pairs, ignore
   duplicate raw tuples, or infer expected dimensions only from returned rows. Control: the current `J` oracle
   tests duplicate rows and observed-dimension internal holes only and grants no source-product-completeness
   credit; gate 6 requires independent same-snapshot source-bound dimension evidence and a whole-dimension
   omission schedule before a later source may claim completeness.
4. `[M]` **Native carriers leak into semantic authority.** Attack: expose Node null-prototype rows,
   Uint8Array, error object, or Python tuple/bytes because both probes reached the same facts. Control: native
   carriers are deliberately recorded as divergent and owner-private; only copied scalar/byte observations
   reach the abstract oracle.
5. `[M]` **Diagnostic bytes become a design decision.** Attack: promote the manifest/corpus line grammar,
   generic probe SQL, counts, or hashes into final DTO/method/SQL/count. Control: every artifact is `[A]`, the
   material carrier forks remain `[C]`, and the disposition is STOPPED.

`[A]` Independent review of the prior `c67c...1f36` artifact reported P0=0, P1=0, P2=2, and P3=1: the count
sentence closed an unselected auxiliary choice too broadly, the returned-row-derived `J` dimensions could not
prove whole-dimension completeness, and the normalized semantic-intersection identity was not reproducible.
This revision narrows the count claim, downgrades `J`, adds the missing later gate, and removes the unsupported
canonical identity. This correction record is not the required independent narrow re-review of the new bytes.

`[A]` Author self-review disposition after those corrections:

```text
P0: 0 known authority or safety contradiction
P1: 0 known result-invalidating defect in the executed manifest/corpus arithmetic
P2: 0 known scope, ownership, or decision-neutrality defect
P3: 0 known editorial or reproducibility defect before independent narrow re-review
```

This is not an independent re-review and grants no production or test credit.

## 12. Stable-stop disposition

```text
STOPPED
CURRENT R SCHEMA SOURCE MECHANICALLY MANIFESTED BY INDEPENDENT NODE + PYTHON
RAW REPRESENTATION/CARDINALITY CORPUS AGREES BY INDEPENDENT NODE + PYTHON
GENERIC NATIVE CARRIER PROBES EXECUTED; DRIVER DIVERGENCES RETAINED
NO AUTHORITY CONFLICT FOUND IN THIS NARROW PREPARATION
NO ARCHITECTURE / LIFECYCLE / METHOD / DTO / R SQL / STATEMENT COUNT / ERROR SURFACE CHOSEN
NO PURPOSE / B1 / B2 SQL COPIED
NO IMPLEMENTATION / RED / FREEZE / CROSS-PIN
WAITING FOR EXPLICIT MATERIAL-CHOICE DIRECTION
```

The complete-file SHA-256, LF count, byte count, terminal-LF, CR, trailing-whitespace, label closure, and
task-owned diff are intentionally computed after the final byte and reported outside this file.

## Appendix A. Independent current-schema manifest reproducers

`[A]` Node reproducer:

```sh
node --input-type=module <<'NODE'
import fs from "node:fs";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const raw = fs.readFileSync(
  "docs/research/successor-registry-admin-literal-exact-annex-draft.md",
  "utf8",
);
const tick = String.fromCharCode(96);
const marker =
  "<!-- SOURCE_PREIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts -->\n" +
  tick.repeat(3) + "ts\n";
const start = raw.indexOf(marker) + marker.length;
const end = raw.indexOf("\n" + tick.repeat(3) + "\n\n### 12.2", start);
const source = raw.slice(start, end + 1);
const pattern = new RegExp(
  "const OBJECT_(\\d{3}) = schemaObject\\(\\n\\s+\\\"(table|index|trigger)\\\"," +
  "\\n\\s+\\\"([^\\\"]+)\\\",\\n\\s+\\\"([^\\\"]+)\\\",\\n\\s+" + tick +
  "([\\s\\S]*?)" + tick + ",\\n\\);",
  "g",
);
const objects = [];
for (let match; (match = pattern.exec(source)) !== null;) {
  objects.push({
    ordinal: Number(match[1]), type: match[2], name: match[3],
    target: match[4], sql: match[5],
  });
}
if (objects.length !== 89) throw new Error("candidate object extraction mismatch");

function splitTable(sql) {
  const body = sql.slice(sql.indexOf("(") + 1, sql.lastIndexOf(") STRICT"));
  const parts = [];
  let start = 0, depth = 0, quote = null;
  for (let index = 0; index < body.length; index += 1) {
    const char = body[index], next = body[index + 1] ?? "";
    if (quote !== null) {
      if (char === quote) {
        if (next === quote) { index += 1; continue; }
        quote = null;
      }
      continue;
    }
    if (char === "'" || char === "\"" || char === "[") quote = char === "[" ? "]" : char;
    else if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (char === "," && depth === 0) {
      parts.push(body.slice(start, index).trim()); start = index + 1;
    }
  }
  parts.push(body.slice(start).trim());
  return parts;
}

const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const hex = (value) => Buffer.from(value).toString("hex");
const db = new DatabaseSync(":memory:");
for (const object of objects) db.exec(object.sql);
const lines = [`SOURCE|${Buffer.byteLength(source)}|${hash(source)}`];
let columns = 0, constraints = 0;
for (const object of objects) {
  const sqlBytes = Buffer.from(object.sql);
  lines.push([
    "OBJECT", String(object.ordinal).padStart(3, "0"), object.type,
    hex(object.name), hex(object.target), sqlBytes.length, hash(sqlBytes),
  ].join("|"));
  if (object.type !== "table") continue;
  const metadata = new Map(
    db.prepare(`PRAGMA table_xinfo("${object.name}")`).all().map((row) => [row.name, row]),
  );
  let columnOrdinal = 0, constraintOrdinal = 0;
  for (const part of splitTable(object.sql)) {
    const column = part.match(
      /^("[^"]+"|[A-Za-z_][A-Za-z0-9_]*)\s+(TEXT|INTEGER|BLOB)\b([\s\S]*)$/,
    );
    const partBytes = Buffer.from(part);
    if (column !== null) {
      columnOrdinal += 1; columns += 1;
      const name = column[1].replaceAll('"', ""), row = metadata.get(name);
      lines.push([
        "COLUMN", String(object.ordinal).padStart(3, "0"),
        String(columnOrdinal).padStart(3, "0"), hex(object.name), hex(name), column[2],
        Number(Boolean(row.notnull)), Number(row.pk),
        Number(/\bCOLLATE BINARY\b/.test(column[3])), partBytes.length, hash(partBytes),
      ].join("|"));
    } else {
      const constraint = part.match(
        /^(?:CONSTRAINT\s+\S+\s+)?(PRIMARY KEY|UNIQUE|FOREIGN KEY|CHECK)\b/,
      );
      if (constraint === null) throw new Error("candidate constraint parse mismatch");
      constraintOrdinal += 1; constraints += 1;
      lines.push([
        "CONSTRAINT", String(object.ordinal).padStart(3, "0"),
        String(constraintOrdinal).padStart(3, "0"), hex(object.name),
        constraint[1].replaceAll(" ", "_"), partBytes.length, hash(partBytes),
      ].join("|"));
    }
  }
}
const manifest = Buffer.from(lines.join("\n") + "\n");
console.log(`lines=${lines.length} bytes=${manifest.length}`);
console.log(`sha256=${hash(manifest)}`);
console.log(`columns=${columns} constraints=${constraints} objects=${objects.length}`);
db.close();
NODE
```

`[A]` Python reproducer:

```sh
python3 - <<'PY'
from pathlib import Path
import hashlib, re, sqlite3

raw = Path("docs/research/successor-registry-admin-literal-exact-annex-draft.md").read_text()
tick = chr(96)
marker = (
    "<!-- SOURCE_PREIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts -->\n"
    + tick * 3 + "ts\n"
)
start = raw.index(marker) + len(marker)
end = raw.index("\n" + tick * 3 + "\n\n### 12.2", start)
source = raw[start:end + 1]
pattern = re.compile(
    r'const OBJECT_(\d{3}) = schemaObject\(\n\s+"(table|index|trigger)",'
    r'\n\s+"([^"]+)",\n\s+"([^"]+)",\n\s+' + tick
    + r'([\s\S]*?)' + tick + r',\n\);'
)
objects = [
    (int(m.group(1)), m.group(2), m.group(3), m.group(4), m.group(5))
    for m in pattern.finditer(source)
]
assert len(objects) == 89

def split_table(sql):
    body = sql[sql.index("(") + 1:sql.rindex(") STRICT")]
    parts, start, depth, quote, index = [], 0, 0, None, 0
    while index < len(body):
        char = body[index]
        next_char = body[index + 1] if index + 1 < len(body) else ""
        if quote:
            if char == quote:
                if next_char == quote:
                    index += 2
                    continue
                quote = None
            index += 1
            continue
        if char in "'\"[":
            quote = "]" if char == "[" else char
        elif char == "(": depth += 1
        elif char == ")": depth -= 1
        elif char == "," and depth == 0:
            parts.append(body[start:index].strip())
            start = index + 1
        index += 1
    parts.append(body[start:].strip())
    return parts

digest = lambda value: hashlib.sha256(value).hexdigest()
encode = lambda value: value.encode().hex()
db = sqlite3.connect(":memory:")
for _, _, _, _, sql in objects:
    db.execute(sql)
lines = [f"SOURCE|{len(source.encode())}|{digest(source.encode())}"]
columns = constraints = 0
for ordinal, kind, name, target, sql in objects:
    sql_bytes = sql.encode()
    lines.append(
        f"OBJECT|{ordinal:03d}|{kind}|{encode(name)}|{encode(target)}|"
        f"{len(sql_bytes)}|{digest(sql_bytes)}"
    )
    if kind != "table":
        continue
    metadata = {row[1]: row for row in db.execute(f'PRAGMA table_xinfo("{name}")')}
    column_ordinal = constraint_ordinal = 0
    for part in split_table(sql):
        column = re.match(
            r'^("[^"]+"|[A-Za-z_][A-Za-z0-9_]*)\s+(TEXT|INTEGER|BLOB)\b([\s\S]*)$',
            part,
        )
        part_bytes = part.encode()
        if column:
            column_ordinal += 1
            columns += 1
            column_name = column.group(1).replace('"', "")
            row = metadata[column_name]
            lines.append(
                f"COLUMN|{ordinal:03d}|{column_ordinal:03d}|{encode(name)}|"
                f"{encode(column_name)}|{column.group(2)}|{int(bool(row[3]))}|{row[5]}|"
                f"{int(bool(re.search(r'\bCOLLATE BINARY\b', column.group(3))))}|"
                f"{len(part_bytes)}|{digest(part_bytes)}"
            )
        else:
            constraint = re.match(
                r'^(?:CONSTRAINT\s+\S+\s+)?(PRIMARY KEY|UNIQUE|FOREIGN KEY|CHECK)\b',
                part,
            )
            assert constraint
            constraint_ordinal += 1
            constraints += 1
            constraint_kind = constraint.group(1).replace(" ", "_")
            lines.append(
                f"CONSTRAINT|{ordinal:03d}|{constraint_ordinal:03d}|{encode(name)}|"
                f"{constraint_kind}|{len(part_bytes)}|{digest(part_bytes)}"
            )
manifest = ("\n".join(lines) + "\n").encode()
print(f"lines={len(lines)} bytes={len(manifest)}")
print(f"sha256={digest(manifest)}")
print(f"columns={columns} constraints={constraints} objects={len(objects)}")
db.close()
PY
```

## Appendix B. Independent abstract representation/cardinality corpus reproducers

`[A]` Node reproducer:

```sh
node --input-type=module <<'NODE'
import crypto from "node:crypto";
const lines = [];
const integers = [
  ["min", -9223372036854775808n], ["neg1", -1n], ["zero", 0n], ["one", 1n],
  ["safe", 9007199254740991n], ["unsafe", 9007199254740992n],
  ["max", 9223372036854775807n],
];
for (const domain of ["S64", "N64", "P64", "SAFE"]) {
  for (const [label, value] of integers) {
    const valid = domain === "S64" || (domain === "N64" && value >= 0n) ||
      (domain === "P64" && value >= 1n) ||
      (domain === "SAFE" && value >= 0n && value <= 9007199254740991n);
    const safe = value >= -9007199254740991n && value <= 9007199254740991n;
    lines.push(["I", domain, "integer", label, Number(valid), Number(safe)].join("|"));
  }
  for (const storage of ["real", "text", "blob", "null"])
    lines.push(["I", domain, storage, "x", 0, 0].join("|"));
}
const texts = [
  ["empty", ""], ["ascii", "61"], ["upper", "41"], ["nul", "610062"],
  ["two_byte", "c3a9"], ["decomposed", "65cc81"], ["bom", "efbbbf61"],
  ["bad_lead", "80"], ["overlong", "c080"], ["surrogate", "eda080"],
  ["truncated", "e282"],
];
const decoder = new TextDecoder("utf-8", { fatal: true });
for (const storage of ["text", "blob", "integer", "null"]) {
  for (const [label, encoded] of texts) {
    const bytes = Buffer.from(encoded, "hex");
    let utf8 = 1;
    try { decoder.decode(bytes); } catch { utf8 = 0; }
    const nul = Number(bytes.includes(0));
    lines.push([
      "T", storage, label, encoded || "-", utf8, nul,
      Number(storage === "text" && utf8 === 1 && nul === 0),
    ].join("|"));
  }
}
for (const [name, left, right] of [
  ["same", "61", "61"], ["case", "41", "61"], ["prefix", "61", "6100"],
  ["composed", "c3a9", "65cc81"], ["nul", "610062", "610063"],
  ["high", "ff", "00"],
]) {
  lines.push([
    "Q", name, left, right,
    Math.sign(Buffer.compare(Buffer.from(left, "hex"), Buffer.from(right, "hex"))),
  ].join("|"));
}
for (const [domain, low, high] of [["EXACT32", 32, 32], ["REQUEST", 1, 67108864]])
  for (const storage of ["blob", "text", "null"])
    for (const length of [0, 1, 31, 32, 33, 67108864, 67108865])
      lines.push(["B", domain, storage, length,
        Number(storage === "blob" && low <= length && length <= high)].join("|"));
const rowsets = [
  ["zero", []], ["one", ["a"]], ["duplicate", ["a", "a"]],
  ["two", ["a", "b"]], ["three", ["a", "b", "c"]],
];
for (const policy of ["EXACT_ONE", "OPTIONAL_ONE", "MANY"])
  for (const [name, rows] of rowsets) {
    const valid = policy === "EXACT_ONE" ? rows.length === 1 :
      policy === "OPTIONAL_ONE" ? rows.length <= 1 : true;
    lines.push(["C", policy, name, rows.length,
      Number(new Set(rows).size !== rows.length), Number(valid)].join("|"));
  }
for (let value = 0; value < 8; value += 1) {
  const bits = value.toString(2).padStart(3, "0");
  lines.push(["N", bits, Number(bits === "000" || bits === "111")].join("|"));
}
for (let value = 0; value < 32; value += 1) {
  const bits = value.toString(2).padStart(5, "0");
  lines.push(["S", bits, Number(bits === "11110" || bits === "00001")].join("|"));
}
const joins = [
  ["none", []], ["root_only", [["r", "-", "-"]]],
  ["one", [["r", "a1", "z1"]]],
  ["a_many", [["r", "a1", "z1"], ["r", "a2", "z1"]]],
  ["cross_full", [["r", "a1", "z1"], ["r", "a1", "z2"],
    ["r", "a2", "z1"], ["r", "a2", "z2"]]],
  ["cross_missing", [["r", "a1", "z1"], ["r", "a1", "z2"],
    ["r", "a2", "z1"]]],
  ["duplicate", [["r", "a1", "z1"], ["r", "a1", "z1"]]],
  ["two_roots", [["r1", "a1", "z1"], ["r2", "a2", "z2"]]],
];
for (const [name, rows] of joins) {
  let outcome;
  if (rows.length === 0) outcome = "ABSENT";
  else if (new Set(rows.map((row) => row[0])).size !== 1) outcome = "MULTIPLE_ROOTS";
  else if (new Set(rows.map((row) => row.join("\u0000"))).size !== rows.length)
    outcome = "DUPLICATE_RAW_ROW";
  else {
    const root = rows[0][0];
    const left = [...new Set(rows.map((row) => row[1]))];
    const right = [...new Set(rows.map((row) => row[2]))];
    const expected = new Set(left.flatMap((a) => right.map((b) => [root, a, b].join("\u0000"))));
    const actual = new Set(rows.map((row) => row.join("\u0000")));
    outcome = actual.size === expected.size && [...actual].every((row) => expected.has(row))
      ? "OBSERVED_DIMENSIONS_CLOSED" : "OBSERVED_DIMENSION_INTERNAL_HOLE";
  }
  lines.push(["J", name, rows.length, outcome].join("|"));
}
const bytes = Buffer.from(lines.join("\n") + "\n");
const counts = {};
for (const line of lines) counts[line[0]] = (counts[line[0]] ?? 0) + 1;
console.log(`lines=${lines.length} bytes=${bytes.length}`);
console.log(`sha256=${crypto.createHash("sha256").update(bytes).digest("hex")}`);
console.log(Object.entries(counts).map(([key, value]) => `${key}=${value}`).join(" "));
NODE
```

`[A]` Python reproducer:

```sh
python3 - <<'PY'
import hashlib, itertools
lines = []
integers = [
    ("min", -9223372036854775808), ("neg1", -1), ("zero", 0), ("one", 1),
    ("safe", 9007199254740991), ("unsafe", 9007199254740992),
    ("max", 9223372036854775807),
]
for domain in ("S64", "N64", "P64", "SAFE"):
    for label, value in integers:
        valid = (
            domain == "S64" or (domain == "N64" and value >= 0) or
            (domain == "P64" and value >= 1) or
            (domain == "SAFE" and 0 <= value <= 9007199254740991)
        )
        safe = -9007199254740991 <= value <= 9007199254740991
        lines.append(f"I|{domain}|integer|{label}|{int(valid)}|{int(safe)}")
    for storage in ("real", "text", "blob", "null"):
        lines.append(f"I|{domain}|{storage}|x|0|0")
texts = [
    ("empty", ""), ("ascii", "61"), ("upper", "41"), ("nul", "610062"),
    ("two_byte", "c3a9"), ("decomposed", "65cc81"), ("bom", "efbbbf61"),
    ("bad_lead", "80"), ("overlong", "c080"), ("surrogate", "eda080"),
    ("truncated", "e282"),
]
for storage in ("text", "blob", "integer", "null"):
    for label, encoded in texts:
        raw = bytes.fromhex(encoded)
        try:
            raw.decode("utf-8", "strict")
            utf8 = 1
        except UnicodeDecodeError:
            utf8 = 0
        nul = int(b"\0" in raw)
        valid = int(storage == "text" and utf8 == 1 and nul == 0)
        lines.append(f"T|{storage}|{label}|{encoded or '-'}|{utf8}|{nul}|{valid}")
for name, left, right in (
    ("same", "61", "61"), ("case", "41", "61"), ("prefix", "61", "6100"),
    ("composed", "c3a9", "65cc81"), ("nul", "610062", "610063"),
    ("high", "ff", "00"),
):
    a, b = bytes.fromhex(left), bytes.fromhex(right)
    compare = (a > b) - (a < b)
    lines.append(f"Q|{name}|{left}|{right}|{compare}")
for domain, low, high in (("EXACT32", 32, 32), ("REQUEST", 1, 67108864)):
    for storage in ("blob", "text", "null"):
        for length in (0, 1, 31, 32, 33, 67108864, 67108865):
            valid = int(storage == "blob" and low <= length <= high)
            lines.append(f"B|{domain}|{storage}|{length}|{valid}")
rowsets = (
    ("zero", ()), ("one", ("a",)), ("duplicate", ("a", "a")),
    ("two", ("a", "b")), ("three", ("a", "b", "c")),
)
for policy in ("EXACT_ONE", "OPTIONAL_ONE", "MANY"):
    for name, rows in rowsets:
        valid = len(rows) == 1 if policy == "EXACT_ONE" else (
            len(rows) <= 1 if policy == "OPTIONAL_ONE" else True
        )
        lines.append(
            f"C|{policy}|{name}|{len(rows)}|{int(len(set(rows)) != len(rows))}|{int(valid)}"
        )
for bits in itertools.product("01", repeat=3):
    value = "".join(bits)
    lines.append(f"N|{value}|{int(value in ('000', '111'))}")
for bits in itertools.product("01", repeat=5):
    value = "".join(bits)
    lines.append(f"S|{value}|{int(value in ('11110', '00001'))}")
joins = (
    ("none", ()), ("root_only", (("r", "-", "-"),)),
    ("one", (("r", "a1", "z1"),)),
    ("a_many", (("r", "a1", "z1"), ("r", "a2", "z1"))),
    ("cross_full", (("r", "a1", "z1"), ("r", "a1", "z2"),
                    ("r", "a2", "z1"), ("r", "a2", "z2"))),
    ("cross_missing", (("r", "a1", "z1"), ("r", "a1", "z2"),
                       ("r", "a2", "z1"))),
    ("duplicate", (("r", "a1", "z1"), ("r", "a1", "z1"))),
    ("two_roots", (("r1", "a1", "z1"), ("r2", "a2", "z2"))),
)
for name, rows in joins:
    if not rows:
        outcome = "ABSENT"
    elif len({row[0] for row in rows}) != 1:
        outcome = "MULTIPLE_ROOTS"
    elif len(set(rows)) != len(rows):
        outcome = "DUPLICATE_RAW_ROW"
    else:
        root = next(iter({row[0] for row in rows}))
        left, right = {row[1] for row in rows}, {row[2] for row in rows}
        expected = {(root, a, b) for a in left for b in right}
        outcome = (
            "OBSERVED_DIMENSIONS_CLOSED" if set(rows) == expected
            else "OBSERVED_DIMENSION_INTERNAL_HOLE"
        )
    lines.append(f"J|{name}|{len(rows)}|{outcome}")
payload = ("\n".join(lines) + "\n").encode()
counts = {key: sum(line.startswith(key + "|") for line in lines) for key in "ITQBCNSJ"}
print(f"lines={len(lines)} bytes={len(payload)}")
print(f"sha256={hashlib.sha256(payload).hexdigest()}")
print(" ".join(f"{key}={counts[key]}" for key in "ITQBCNSJ"))
PY
```

## Appendix C. Disposable native-carrier boundary reproducers

`[A]` These blocks use only generic scratch tables. Their driver-specific fact hashes are expected to differ;
their shared semantic intersection is summarized without a canonical payload or hash in section 6.

`[A]` Node reproducer:

```sh
node --input-type=module <<'NODE'
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
const hex = (value) => Buffer.from(value).toString("hex");
const own = (value, key) => Object.hasOwn(value, key) ? value[key] : null;
const facts = { runtime: process.version, sqlite: null };
try {
  facts.sqlite = db.prepare("SELECT sqlite_version() AS v").get().v;
  db.exec("CREATE TABLE scalar(k INTEGER PRIMARY KEY,i INTEGER,t TEXT COLLATE BINARY,b BLOB,n INTEGER) STRICT");
  const source = Uint8Array.from([0, 255, 128]);
  db.prepare("INSERT INTO scalar(k,i,t,b,n) VALUES(?,?,?,?,?)")
    .run(1n, 9007199254740993n, "A", source, null);
  source[0] = 170;
  db.exec("INSERT INTO scalar(k,i,t,b,n) VALUES(2,2,CAST(X'80' AS TEXT),X'0102',NULL)");
  let defaultInteger;
  try { db.prepare("SELECT i FROM scalar WHERE k=1").get(); defaultInteger = "NO_ERROR"; }
  catch (error) { defaultInteger = `${error.constructor.name}:${own(error, "code")}`; }
  const exactStatement = db.prepare("SELECT i FROM scalar WHERE k=1");
  exactStatement.setReadBigInts(true);
  const exact = exactStatement.get().i;
  const rawStatement = db.prepare(
    "SELECT CAST(typeof(t) AS BLOB) AS tc,CAST(t AS BLOB) AS tr,t AS decoded," +
    "CAST(typeof(b) AS BLOB) AS bc,b FROM scalar WHERE k=2",
  );
  rawStatement.setReadBigInts(true);
  const raw = rawStatement.get();
  const blobStatement = db.prepare("SELECT b FROM scalar WHERE k=1");
  blobStatement.setReadBigInts(true);
  const native = blobStatement.get().b, owned = Uint8Array.from(native);
  native[0] = 187;
  const fresh = blobStatement.get().b;
  const binaryOrder = db.prepare(
    "SELECT v FROM (SELECT 'a' COLLATE BINARY AS v UNION ALL SELECT 'A') ORDER BY v COLLATE BINARY",
  ).all().map((row) => row.v).join(",");
  db.exec("CREATE TABLE card(root TEXT,child TEXT) STRICT;" +
    "INSERT INTO card VALUES('r','a'),('r','a'),('r','b'),('s','c')");
  const card = db.prepare("SELECT root,child FROM card WHERE root=? ORDER BY child COLLATE BINARY");
  const counts = ["x", "s", "r"].map((key) => card.all(key).length);
  const rootRows = card.all("r");
  const duplicates = rootRows.length - new Set(
    rootRows.map((row) => `${row.root}\u0000${row.child}`),
  ).size;
  const joined = db.prepare(
    "SELECT a.child AS a,b.child AS b FROM card a JOIN card b ON b.root=a.root " +
    "WHERE a.root='r' ORDER BY a.child,b.child",
  ).all();
  db.exec("CREATE TABLE uq(v TEXT UNIQUE) STRICT;INSERT INTO uq VALUES('x')");
  let nativeError;
  try { db.exec("INSERT INTO uq VALUES('x')"); } catch (error) { nativeError = error; }
  const row = db.prepare("SELECT 1 AS one").get();
  facts.integer = { default: defaultInteger, exact: String(exact), type: typeof exact };
  facts.text = {
    typeHex: hex(raw.tc), rawHex: hex(raw.tr),
    decodedCodePoint: raw.decoded.codePointAt(0), binaryOrder,
  };
  facts.blob = {
    nativeKind: native.constructor.name, isBuffer: Buffer.isBuffer(native),
    ownedAfterNativeMutation: hex(owned), nativeAfterMutation: hex(native), fresh: hex(fresh),
  };
  facts.cardinality = {
    zero: counts[0], one: counts[1], many: counts[2], duplicateRows: duplicates,
    multipliedRows: joined.length,
    distinctPairs: new Set(joined.map((entry) => `${entry.a}\u0000${entry.b}`)).size,
  };
  facts.error = {
    name: nativeError.constructor.name, code: own(nativeError, "code"),
    errcode: own(nativeError, "errcode"), errstr: own(nativeError, "errstr"),
  };
  facts.rowCarrier = { nullPrototype: Object.getPrototypeOf(row) === null, keys: Object.keys(row) };
} finally { db.close(); }
const canonical = JSON.stringify(facts);
console.log(JSON.stringify(facts, null, 2));
console.log(`facts_sha256=${crypto.createHash("sha256").update(canonical).digest("hex")}`);
NODE
```

`[A]` Python reproducer:

```sh
python3 - <<'PY'
import hashlib, json, sqlite3, sys
db = sqlite3.connect(":memory:")
facts = {"runtime": sys.version.split()[0], "sqlite": sqlite3.sqlite_version}
try:
    db.execute(
        "CREATE TABLE scalar(k INTEGER PRIMARY KEY,i INTEGER,t TEXT COLLATE BINARY,b BLOB,n INTEGER) STRICT"
    )
    source = bytearray((0, 255, 128))
    db.execute(
        "INSERT INTO scalar(k,i,t,b,n) VALUES(?,?,?,?,?)",
        (1, 9007199254740993, "A", source, None),
    )
    source[0] = 170
    db.executescript("INSERT INTO scalar(k,i,t,b,n) VALUES(2,2,CAST(X'80' AS TEXT),X'0102',NULL);")
    exact = db.execute("SELECT i FROM scalar WHERE k=1").fetchone()[0]
    try:
        db.execute("SELECT t FROM scalar WHERE k=2").fetchone()
        decoded = "NO_ERROR"
    except Exception as error:
        decoded = error.__class__.__name__
    raw = db.execute(
        "SELECT CAST(typeof(t) AS BLOB),CAST(t AS BLOB),CAST(typeof(b) AS BLOB),b "
        "FROM scalar WHERE k=2"
    ).fetchone()
    native = db.execute("SELECT b FROM scalar WHERE k=1").fetchone()[0]
    owned, sibling = bytearray(native), bytearray(native)
    sibling[0] = 187
    fresh = db.execute("SELECT b FROM scalar WHERE k=1").fetchone()[0]
    binary_order = ",".join(
        row[0] for row in db.execute(
            "SELECT v FROM (SELECT 'a' COLLATE BINARY AS v UNION ALL SELECT 'A') "
            "ORDER BY v COLLATE BINARY"
        )
    )
    db.executescript(
        "CREATE TABLE card(root TEXT,child TEXT) STRICT;"
        "INSERT INTO card VALUES('r','a'),('r','a'),('r','b'),('s','c');"
    )
    rows = lambda key: list(db.execute(
        "SELECT root,child FROM card WHERE root=? ORDER BY child COLLATE BINARY", (key,)
    ))
    counts = [len(rows(key)) for key in ("x", "s", "r")]
    root_rows = rows("r")
    duplicates = len(root_rows) - len(set(root_rows))
    joined = list(db.execute(
        "SELECT a.child,b.child FROM card a JOIN card b ON b.root=a.root "
        "WHERE a.root='r' ORDER BY a.child,b.child"
    ))
    db.executescript("CREATE TABLE uq(v TEXT UNIQUE) STRICT;INSERT INTO uq VALUES('x');")
    try:
        db.execute("INSERT INTO uq VALUES('x')")
        native_error = None
    except Exception as error:
        native_error = error
    row = db.execute("SELECT 1 AS one").fetchone()
    facts["integer"] = {"default": "exact", "exact": str(exact), "type": type(exact).__name__}
    facts["text"] = {
        "typeHex": raw[0].hex(), "rawHex": raw[1].hex(),
        "decoded": decoded, "binaryOrder": binary_order,
    }
    facts["blob"] = {
        "nativeKind": type(native).__name__, "immutable": isinstance(native, bytes),
        "ownedAfterSiblingMutation": owned.hex(), "siblingAfterMutation": sibling.hex(),
        "fresh": fresh.hex(),
    }
    facts["cardinality"] = {
        "zero": counts[0], "one": counts[1], "many": counts[2],
        "duplicateRows": duplicates, "multipliedRows": len(joined),
        "distinctPairs": len(set(joined)),
    }
    facts["error"] = {
        "name": native_error.__class__.__name__,
        "sqlite_errorcode": getattr(native_error, "sqlite_errorcode", None),
        "sqlite_errorname": getattr(native_error, "sqlite_errorname", None),
    }
    facts["rowCarrier"] = {"kind": type(row).__name__, "length": len(row)}
finally:
    db.close()
canonical = json.dumps(facts, separators=(",", ":"), ensure_ascii=True)
print(json.dumps(facts, indent=2))
print(f"facts_sha256={hashlib.sha256(canonical.encode()).hexdigest()}")
PY
```
