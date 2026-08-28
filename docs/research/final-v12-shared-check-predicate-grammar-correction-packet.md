# Final-v12 shared `CHECK_PREDICATE` grammar correction packet

**Status:** `[U] CANDIDATE READY FOR INDEPENDENT CURRENT-BYTE REVIEW / BOSS EXACT-POSTIMAGE
CONFIRMATION PENDING / RESEARCH-ONLY GRAMMAR CORRECTION / DO NOT IMPLEMENT`.

On 2026-08-17, Boss selected the recommended narrow repair direction: add one generic-predicate constraint
kind without broadening the B2-specific XOR kind. That response authorizes this exact research packet to be
written and reviewed. It does not pre-accept this packet's as-yet-unreported raw-byte postimage and does not
authorize RED, implementation, tests, packages, a live decision edit, or a realized shared digest.

If accepted as one exact postimage, this packet atomically corrects the shared-interface grammar at SHA-256
`2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` and the accepted Alternative-N
branch at SHA-256 `18f5d3286806368571f8647e0dc9b99b7beac0537d5f418ef7e1fee36db59c32`.
There is no partial acceptance, implicit implementation choice, migration, compatibility spelling, or
second grammar. The two corrected inputs and their receipts remain immutable evidence; this packet becomes
the current drafting authority only after separate exact-hash acceptance.

## 1. Exact authority pins, precedence, and invalidation

Snapshot date: 2026-08-17, intentionally dirty shared worktree.

| Input | Exact SHA-256 | Role |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, evidence, confirmation, adversarial-review, and no-compatibility rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative application/platform boundary and attribution rules. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Latest accepted Decisions #51-#54. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejected authority, schema, codec, and compatibility mechanisms. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Live actor-assertion and retained-authority contract. |
| shared-interface/source-owner exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | Boss-accepted 15-group/71-slot grammar corrected here. |
| prior coupled-choice packet | `f4e6b56f8466109bdae78ae6969b8cd9a79a16c7549315f7b0923833aca3555a` | Historical exact research branch, already superseded as current drafting authority by Alternative N. |
| prior coupled-choice receipt | `402a0e04e36eab487845ca52a1c2e44607a35617f8b9cc8c97334a9400fb0f61` | Acceptance evidence that pinned the shared exact draft; history only after Alternative N. |
| Alternative-N correction packet | `18f5d3286806368571f8647e0dc9b99b7beac0537d5f418ef7e1fee36db59c32` | Current Boss-accepted whole research branch and exact two-matrix requirement. |
| Alternative-N acceptance receipt | `282417bd671a08866c6ae4d2c7cdfc629538d91bae1610eec427a7533b024eca` | Current acceptance evidence; research-only authority boundary. |
| accepted #53 exact schema draft | `36e8ff1b13adbdfe4453bd5b87f91c94840d5127a5ff31207319da7ba797449a` | Normative unchanged Agent-asset creator-scope SQL. |
| current #53 schema owner | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | Current unchanged fourteen-object asset slice. |
| current #54 schema owner | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | Current retained auth-session/Actor provenance parent. |
| successor Registry/Admin exact predecessor | `5151d8424c58849d4a02e61e4a19e1ecc8eff60f4a0b5b570d799fdd5249db01` | Candidate base-six assertion constraints and 17-table topology, subordinate where corrected. |
| #51-#53 operational exact predecessor | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | Conditional operational contract, subordinate where Alternative N changes O/A comparison. |

`[V]` All values in this table were recomputed from current raw file bytes immediately before drafting.
Authority remains core principles -> latest accepted decision -> non-conflicting live buildable spec ->
falsified exclusions -> latest Boss-accepted research branch -> separately accepted exact annex. A lower
research document cannot change #53 or #54 source bytes.

Any changed load-bearing byte invalidates only its dependent research postimage. The response is a semantic
diff, new pins, independent current-byte review, and a new Boss confirmation. It is never an alias, dual
reader, fallback, normalization waiver, or backward-compatibility path.

## 2. Proven grammar gap and smallest correction

### 2.1 The accepted requirement has no honest current tag

`[V]` The shared exact grammar currently closes `constraint_kind` to:

```text
PRIMARY_KEY | UNIQUE | FOREIGN_KEY | CHECK_XOR | REVERSE_GUARD
```

`CHECK_XOR` is further closed to semantic arm `MUTATION | STEERING_EVENT`; it belongs to the B2 consumption
table's provider/mutation XOR. `REVERSE_GUARD` requires local and remote projections plus a timing. Neither
kind can truthfully represent a local table predicate for the Alternative-N assertion scope or retained-
policy revision matrix.

`[V]` Alternative N requires the physical projection/constraint frames around `R_ASSERTION_PARTITION` to
encode both exact matrices. The `R_ASSERTION_PARENT` schema owned-payload can opaque-hash the complete table
object, but that opaque hash alone does not expose which predicate implements either matrix and cannot meet
the accepted constraint-frame requirement.

### 2.2 Rejected repairs

1. `[R]` Broadening `CHECK_XOR` would erase its exact B2 meaning and permit unrelated table predicates under
   a two-arm semantic tag.
2. `[R]` Reusing `REVERSE_GUARD` would invent a remote relation and timing for a local CHECK.
3. `[R]` Relying only on the schema object hash would leave the partition record unable to bind each required
   matrix to one exact predicate.
4. `[R]` Adding `fact_kind` or duplicate request provenance to the assertion table would change the accepted
   physical projection and select a new authority model.
5. `[R]` Writing two overlapping `INTERACTION_POLICY_MANAGE` scope clauses to make a visual count of twelve
   would not create two distinguishable SQL states; it would only duplicate one predicate arm.

The smallest correction is one new tag, exactly two uses, zero new fields, zero new records, and zero B2
changes.

## 3. Exact `CHECK_PREDICATE` wire and applicability correction

### 3.1 Closed kind and unchanged field layout

The exact `constraint_kind` vocabulary becomes:

```text
PRIMARY_KEY | UNIQUE | FOREIGN_KEY | CHECK_XOR | CHECK_PREDICATE | REVERSE_GUARD
```

The constraint-signature field order and the parent record framing remain byte-for-byte structurally
unchanged:

```text
constraint_kind
constraint_id
local_table
local_columns
remote_table
remote_columns
foreign_key_timing
semantic_arm
predicate_sql_sha256
```

The nested field layout and framing algorithm are unchanged; the validator's kind allowlist and
slot-applicability rules change exactly as specified below. The encoder uses `text` for `constraint_kind`,
`constraint_id`, `local_table`, `remote_table`, `foreign_key_timing`, and `semantic_arm`; it uses the
existing ordered identifier-vector encoding for `local_columns` and `remote_columns`; and it uses the
existing nonempty 32-raw-byte hash frame for the predicate hash. No enum ordinal, version bump, field, flag,
parser hint, normalized SQL, or hexadecimal hash text is added.

For `CHECK_PREDICATE`, validation is exactly:

- `constraint_id` and `local_table` are nonempty valid identifiers;
- `local_columns` contains 1..128 nonrepeating identifiers in exact physical-column order;
- `remote_table` is the canonical empty string and `remote_columns` is the canonical zero-entry vector;
- `foreign_key_timing` is exactly `NONE`;
- `semantic_arm` is one of the two exact literals in section 3.3; and
- `predicate_sql_sha256` is exactly 32 raw bytes and is not the all-zero vector; individual zero octets are
  valid hash bytes.

An empty, all-zero, uppercase-hex, lowercase-hex, normalized, clause-level, or full-table hash is invalid in
that field. The hash covers only the exact predicate bytes defined in section 3.4.

### 3.2 Slot-local applicability and exact constraint count

`CHECK_PREDICATE` is permitted only in slot `R_ASSERTION_PARTITION`, record kind
`ASSERTION_PARTITION`, owner group `R_ASSERTION_ACTION_OPERATION_AUDIT`, annex id
`R_ASSERTION_ACTION_OPERATION_AUDIT_V1`. Every other slot and kind, including `R_ASSERTION_PARENT`,
`B2_CONSUMPTION_TABLE`, every B2 reverse record, WRITER/REOPEN records, and all cross-guards, must reject it.

The `R_ASSERTION_PARTITION` constraint vector is narrowed from a generic `2..1,024` range to exactly eight
records in this exact order:

| Ordinal | `constraint_id` | Kind | Exact local columns | Exact remote relation/timing |
|---:|---|---|---|---|
| 0 | `platform_actor_assertions_pk` | `PRIMARY_KEY` | `assertion_id` | empty / `NONE` |
| 1 | `platform_actor_assertions_write_operation_id_uq` | `UNIQUE` | `write_operation_id` | empty / `NONE` |
| 2 | `platform_actor_assertions_auth_session_fk` | `FOREIGN_KEY` | `auth_session_id` | `web_auth_sessions(auth_session_id)` / `IMMEDIATE` |
| 3 | `platform_actor_assertions_actor_fk` | `FOREIGN_KEY` | `org_id, actor_id` | `platform_actor_identities(org_id, actor_id)` / `IMMEDIATE` |
| 4 | `platform_actor_assertions_installation_scope_fk` | `FOREIGN_KEY` | `org_id, application_id, installation_id` | `web_application_installations(org_id, application_id, installation_id)` / `IMMEDIATE` |
| 5 | `platform_actor_assertions_conversation_scope_fk` | `FOREIGN_KEY` | `org_id, application_id, installation_id, conversation_id` | `web_conversations(org_id, application_id, installation_id, conversation_id)` / `DEFERRED` |
| 6 | `platform_actor_assertions_action_target_scope_matrix` | `CHECK_PREDICATE` | section 3.3 signature 1 | empty / `NONE` |
| 7 | `platform_actor_assertions_retained_policy_revision_matrix` | `CHECK_PREDICATE` | section 3.3 signature 2 | empty / `NONE` |

All eight records have exact `local_table = platform_actor_assertions`. Commas in the local-column cells
separate ordered vector entries; parentheses in the remote-relation cells are display notation for the
remote table followed by its ordered remote-column vector.

For ordinals 0-1, semantic arm and predicate hash are empty. For ordinals 2-5, semantic arm and predicate
hash are empty and the displayed remote table/columns are nonempty. No ninth constraint, reordered base
constraint, additional CHECK kind, or duplicate representation is valid.

The `R_ASSERTION_PARENT` schema record continues to bind the complete exact schema-object vector through its
kind-specific `owned_payload_sha256`; it does not duplicate these two `CHECK_PREDICATE` signatures. The
cross-record rule in section 3.4 proves that the two partition signatures refer to the actual named CHECKs
inside that parent record's table SQL.

### 3.3 The only two permitted signatures

Signature 1 is exactly:

| Field | Exact value |
|---|---|
| `constraint_kind` | `CHECK_PREDICATE` |
| `constraint_id` | `platform_actor_assertions_action_target_scope_matrix` |
| `local_table` | `platform_actor_assertions` |
| `local_columns` | `application_id, installation_id, action, authorization_plane, conversation_id` |
| `remote_table` / `remote_columns` | empty / empty |
| `foreign_key_timing` | `NONE` |
| `semantic_arm` | `ASSERTION_ACTION_TARGET_SCOPE_MATRIX` |
| `predicate_sql_sha256` | `[A]` future nonzero raw32 hash of the exact signature-1 predicate bytes |

Signature 2 is exactly:

| Field | Exact value |
|---|---|
| `constraint_kind` | `CHECK_PREDICATE` |
| `constraint_id` | `platform_actor_assertions_retained_policy_revision_matrix` |
| `local_table` | `platform_actor_assertions` |
| `local_columns` | `action, conversation_revision, conversation_agent_revision, interaction_grant_revision` |
| `remote_table` / `remote_columns` | empty / empty |
| `foreign_key_timing` | `NONE` |
| `semantic_arm` | `ASSERTION_RETAINED_POLICY_REVISION_MATRIX` |
| `predicate_sql_sha256` | `[A]` future nonzero raw32 hash of the exact signature-2 predicate bytes |

The ordered local columns are filtered from the accepted exact physical assertion projection without
reordering. Each predicate may reference exactly its displayed local table columns and no other column,
table, subquery, or schema object; SQL operators and fixed literals are not projection columns. The ordered
list is a hash/audit projection, not a claim that a CHECK alone proves external parent/currentness facts.

### 3.4 Exact executable predicate-span binding with a closed byte lexer

The later R literal annex must supply an independent exact nonempty predicate byte string for each signature.
The exact UTF-8 bytes of the runtime table SQL bound into the `R_ASSERTION_PARENT` schema object must begin
at byte offset zero with this exact ASCII prefix:

```text
CREATE TABLE platform_actor_assertions (
```

The displayed prefix ends with the opening parenthesis; the Markdown line ending is display-only. That
parenthesis establishes table-body depth 1. Before prefix matching or lexing, any NUL byte `0x00` anywhere
in the complete runtime SQL rejects. A closed byte lexer—not a general SQL parser—then scans only that first
and sole table body and identifies executable depth-1 table elements. It has exactly five scanning states
plus one terminal state:

| State | Exact transition rule |
|---|---|
| `NORMAL` | ASCII `'`, `"`, backtick `0x60`, or `[` enters the corresponding quoted state. `--` or `/*` rejects the complete SQL string; comments are not admitted. Only in this state do `(`, `)`, and `,` affect structural depth or element splitting. |
| `SINGLE_QUOTE` | `''` is one escaped quote and stays in state; a lone `'` closes; every other byte is inert. |
| `DOUBLE_QUOTE` | `""` is one escaped double quote and stays in state; a lone `"` closes; every other byte is inert. |
| `BACKTICK` | doubled bytes `0x60 0x60` encode one escaped backtick and stay in state; a lone `0x60` closes; every other byte is inert. |
| `BRACKET` | The first `]` closes the state; there is no doubled-`]` escape. A following second `]` rejects instead of reopening or escaping; every other byte is inert. |
| `AFTER_BODY` | This terminal state consumes exactly `ASCII(" STRICT, WITHOUT ROWID")` immediately after the matching outer table `)` and then requires immediate EOF. It never resumes quote, parenthesis, comma, element, or prefix scanning. |

EOF in a quoted state, negative parenthesis depth, an absent matching outer table close, an empty depth-1
element, or any comment opener encountered in `NORMAL` rejects. Quote delimiters, parentheses, commas, and
comment-like bytes inside a quoted state are inert. The lexer recognizes as whitespace only ASCII HTAB
`0x09`, LF `0x0a`, CR `0x0d`, and SP `0x20`; the later R literal annex freezes the actual whitespace bytes.

While depth is 1 and state is `NORMAL`, a comma ends one table element and the outer matching `)` ends the
last and permanently enters `AFTER_BODY`. Parentheses in `NORMAL` increment/decrement depth; therefore commas
and close parentheses inside a nested executable expression do not split the element. The exact suffix and
immediate-EOF rule mean no semicolon, trailing whitespace, trailing token, NUL tail, second statement, or
appended no-op `CREATE TABLE IF NOT EXISTS` is legal. For each of the two exact `constraint_id` values:

1. the raw ASCII `constraint_id` bytes occur exactly once in the complete runtime table SQL, embedded in the
   complete exact prefix `ASCII("CONSTRAINT ") || ASCII(constraint_id) || ASCII(" CHECK (")`; that prefix
   also occurs exactly once and its start is the valid element offset;
2. after the element's permitted leading whitespace, that exact prefix begins the executable bytes of its
   sole depth-1 table element while the lexer is in `NORMAL`;
3. the `(` at the end of the prefix opens the CHECK expression, and the lexer captures every following raw
   byte until the matching `)` encountered in `NORMAL`, honoring nested parentheses and all four quoted
   states; and
4. after that matching CHECK close, the element contains only the permitted exact whitespace bytes before
   its depth-1 comma or the outer table close.

These rules require exactly one executable named CHECK element per id. An id or named prefix in a string,
quoted identifier, backtick identifier, bracket identifier, comment, nested expression, second element, or
other non-element position is a spoof occurrence that rejects. An unnamed equivalent cannot satisfy either
required named element; pairing it with a quoted/comment spoof still rejects. A differently spaced spelling,
token after the CHECK close, duplicate id, or byte mismatch also rejects.

`predicate_sql_bytes` is exactly the nonempty captured executable span inside the CHECK's own outer
parentheses. `predicate_sql_sha256` is exactly `SHA-256(predicate_sql_bytes)`, decoded into 32 raw bytes for
the record, and the captured bytes must equal the independent bytes supplied by the R literal annex. The
outer `CHECK (` and matching `)` bytes, constraint name, table SQL prefix/suffix, table object framing, and
source file are not part of this predicate hash. There is no trimming, whitespace folding, SQL
normalization, SQLite reserialization, AST pretty-printing, or full-SQL-parser fallback.

The parent record separately hashes the complete exact schema-object vector, including the complete runtime
table SQL, in `R_ASSERTION_PARENT.owned_payload_sha256`. The partition record carries the independently
recomputed executable-span hash. The NUL rejection, byte-offset-zero prefix, first-body-only lexer, terminal
exact suffix/EOF, exact-one element proof, captured-byte equality, and raw32 hash equality are together the
cross-record proof that both records bind the same executable predicate. A later gate must calculate both
sides independently; importing one production constant as both sides is zero credit. This research
requirement implies no new production export, predicate constant, schema API, or second SQL owner.

## 4. Exact matrix semantics and fact-discriminator cutline

### 4.1 Action/plane/target-scope matrix: 12 conceptual rows, 11 physical tuples

`N` means `application_id`, `installation_id`, and `conversation_id` are all SQL NULL. `P` means all three
are SQL non-null. Partial triples are invalid. The CHECK proves the N/P shape and exact action/plane pairing;
the four FKs and `platform_actor_assertions_birth_exact` prove byte-valid parents, provenance, target scope,
and currentness where required.

The accepted semantic matrix contains exactly these twelve conceptual rows:

| Conceptual row | Action | Fact kind, if actor-fact | Authorization plane | Scope state |
|---:|---|---|---|:---:|
| 0 | `AGENT_CREATE` | `AGENT` | `ORG_ADMIN` | N |
| 1 | `ORG_ADMIN_GRANT_MANAGE` | `ORG_GRANT_REVISION` | `ORG_ADMIN` | N |
| 2 | `AGENT_ADMIN_GRANT_MANAGE` | `AGENT_GRANT_REVISION` | `ORG_ADMIN` | N |
| 3 | `CONFIG_PUBLISH` | `CONFIGURATION` | `AGENT_ADMIN` | N |
| 4 | `ASSET_PUBLISH` | `ASSET` | `AGENT_ADMIN` | N |
| 5 | `CONVERSATION_MANAGE` | `CONVERSATION_REVISION` | `ORG_ADMIN` | P |
| 6 | `INTERACTION_POLICY_MANAGE` | `CONVERSATION_AGENT_REVISION` | `AGENT_ADMIN` | P |
| 7 | `INTERACTION_POLICY_MANAGE` | `INTERACTION_GRANT_REVISION` | `AGENT_ADMIN` | P |
| 8 | `SESSION_CREATE` | `SESSION_BINDING` | `INTERACTION` | P |
| 9 | `SESSION_MESSAGE` | none | `INTERACTION` | P |
| 10 | `SESSION_RESUME` | none | `INTERACTION` | P |
| 11 | `SESSION_TREE_NAVIGATION` | none | `INTERACTION` | P |

`[V]` Rows 6 and 7 project to the same five local signature columns because
`platform_actor_assertions` has no `fact_kind` column. The scope predicate therefore has exactly eleven
distinct, nonoverlapping physical arms: the five displayed N action/plane pairs, plus the six distinct P
action/plane pairs after the two policy rows collapse to one tuple. It must not repeat the identical policy
arm merely to print twelve SQL disjuncts.

The signature still names the complete twelve-row conceptual matrix because the joint partition owns two
distinct policy closure arms. Physical scope-state exhaustiveness is 11 tuples; conceptual actor-fact
exhaustiveness is completed by section 4.3. A test or document that claims twelve distinct local scope tuples
is wrong.

### 4.2 Retained-policy revision matrix: 12 distinct local tuples

For a revision column, `N` means SQL NULL and `P` means a positive exact selected revision. The exact allowed
local union is:

| Conceptual row | Action | Fact kind, if actor-fact | `conversation_revision` | `conversation_agent_revision` | `interaction_grant_revision` |
|---:|---|---|:---:|:---:|:---:|
| 0 | `AGENT_CREATE` | `AGENT` | N | N | N |
| 1 | `ORG_ADMIN_GRANT_MANAGE` | `ORG_GRANT_REVISION` | N | N | N |
| 2 | `AGENT_ADMIN_GRANT_MANAGE` | `AGENT_GRANT_REVISION` | N | N | N |
| 3 | `CONFIG_PUBLISH` | `CONFIGURATION` | N | N | N |
| 4 | `ASSET_PUBLISH` | `ASSET` | N | N | N |
| 5 | `CONVERSATION_MANAGE` | `CONVERSATION_REVISION` | N | N | N |
| 6 | `INTERACTION_POLICY_MANAGE` | `CONVERSATION_AGENT_REVISION` | P | N | N |
| 7 | `INTERACTION_POLICY_MANAGE` | `INTERACTION_GRANT_REVISION` | P | P | N |
| 8 | `SESSION_CREATE` | `SESSION_BINDING` | P | P | P |
| 9 | `SESSION_MESSAGE` | none | P | P | P |
| 10 | `SESSION_RESUME` | none | P | P | P |
| 11 | `SESSION_TREE_NAVIGATION` | none | P | P | P |

These are twelve distinct `(action, revision-state)` tuples. For
`INTERACTION_POLICY_MANAGE`, the local CHECK permits exactly the union `PNN | PPN`; it cannot decide which
fact kind will close the assertion. `expected_target_revision` is request-CAS prestate and must not be used
as a future-fact discriminator. `authorizing_action` is also identical for the two policy fact arms.

### 4.3 Exact per-fact closure remains trigger-owned

`platform_actor_assertions_actor_fact_close_exact` remains responsible for joining
`A.write_operation_id -> O.operation_id` and applying the exact fact discriminator:

- `O.fact_kind = 'CONVERSATION_AGENT_REVISION'` requires A's retained revision shape `PNN`; and
- `O.fact_kind = 'INTERACTION_GRANT_REVISION'` requires A's retained revision shape `PPN`.

The trigger must also retain the complete O/A/E/F reverse-total closure and every other Alternative-N
comparison. Its exact SQL/object payload and dual-driver gate vectors belong to the later R literal annex.
They are not replaced by, copied into, or prematurely hashed by this grammar packet.

The complete proof is therefore intentionally conjunctive:

```text
scope CHECK union
AND retained-revision CHECK union
AND assertion birth predicate
AND actor_fact_close_exact joined O.fact_kind predicate
AND exact actor-fact closure-arm vector
```

No local assertion column can honestly replace `O.fact_kind`. A future gate must reject each swapped policy
fact/revision pairing even though each revision shape is independently legal for the shared action.

## 5. Preserved topology, hashes, and byte ownership

This correction leaves the following values exact and unchanged:

```text
15 owner groups
71 exact slots
R_ASSERTION_B2_CONSUMPTION_V1
R_ASSERTION_PARTITION
B2_CONSUMPTION_TABLE
B2_REVERSE_RESUME_MUTATION
B2_REVERSE_STEERING_EVENT
B2_REVERSE_TREE_MUTATION
B2_REVERSE_TURN_MUTATION
```

The action enum, fact-kind enum, audit-action enum, nine closure arms, and action-partition preimage remain
unchanged. Therefore:

```text
REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046
```

`[V]` Two independent literal encoders, Node `Buffer` and Ruby binary `pack("N")`, recomputed the unchanged
1,309-byte `R_ASSERTION_PARTITION` owned-payload preimage and the same exact SHA-256:

```text
80d37559e78712307d1cadb5d54039ae24b6a8c47d8707f51d31848ad6f0c447
```

That value remains `R_ASSERTION_PARTITION.owned_payload_sha256`. The partition record itself will change
because its surrounding constraint vector gains two entries; its record digest is not the owned-payload
hash. No record digest is embedded by a peer record.

The five B2 records' semantic fields, eleven-column projection, seven table constraints, four exact reverse
guards, joint id, action-partition hash input, and B2-only `CHECK_XOR` semantics remain unchanged. This
correction adds no B2 slot, field, constraint, semantic arm, source path, or hash.

The accepted #53 exact SQL and current #53/#54 source bytes remain unchanged. Alternative N still uses
non-null `auth_session_id` for retained request provenance, all-null/all-present action-target scope, and
non-null O request application/installation. No `request_*` duplicate, installation-only hybrid, #53
replacement trigger, legacy assertion, or compatibility path is selected.

## 6. Exact impact and unresolved-byte ledger

| Item | Exact effect after this packet is accepted | Current state |
|---|---|---|
| constraint-kind vocabulary | Add only `CHECK_PREDICATE`; keep every prior tag and rule. | `[U]` awaits this packet's exact-hash acceptance. |
| `R_ASSERTION_PARTITION` constraints | Exact base six becomes exact eight in section-3.2 order. | `[A]` predicate bytes/hashes await the R literal annex. |
| `R_ASSERTION_PARTITION` owned payload | Preserve `80d37559e78712307d1cadb5d54039ae24b6a8c47d8707f51d31848ad6f0c447`. | `[V]` independently recomputed; no future choice. |
| `R_ASSERTION_PARTITION` record digest | Recompute later from the exact eight signatures and future source/root hashes. | `[A]` no value exists. |
| `R_ASSERTION_PARENT` projection/object payload | Alternative-N nullable ordinals and exact named CHECK SQL are bound by the later literal annex. | `[A]` literal table/trigger bytes and source hash do not yet exist. |
| R owner source SHA-256 | Hash exact future raw owner file bytes after literal freeze. | `[A]` no placeholder or transient hash. |
| root inventory SHA-256 | Use only the later complete canonical deployable-root inventory. | `[A]` unresolved. |
| `FINAL_V12_SHARED_INTERFACE_DIGEST_V1` | Recompute only after all 71 records and one root hash are concrete. | `[A]` unrealized; no partial value. |
| six joint slots/id | No change. | fixed by existing accepted shared branch. |
| five B2 records and `CHECK_XOR` | No change. | fixed semantically; future physical bytes remain their own annex. |
| production/test/package/live decisions | No edit or authority. | prohibited. |

`[R]` An opaque schema payload, a temporary R hash, a zero hash, prose-derived hash, normalized SQL hash, or
partial shared digest is not a substitute for any `[A]` item. The unresolved values are deliberately absent
from this packet rather than represented by a magic placeholder.

## 7. Research-only continuation order

If Boss later accepts this packet's exact SHA-256 after independent current-byte review:

1. write a separate acceptance receipt without changing this file;
2. make this packet the current grammar correction layered over the accepted Alternative-N whole branch;
3. finish and freeze the one R literal DDL/API/B7 annex, including the two exact predicate strings, raw
   predicate hashes, exact named table constraints, fact-close trigger, object hashes, source hash, and
   exhaustive dual-driver matrices;
4. independently review that frozen R postimage;
5. finish the six joint R/B2 and R/B1 records using stable peer hashes only;
6. finish the three R/Operations cross-guards against the accepted #51/#53 and stable R bytes;
7. mechanically assemble and independently cross-review the complete literal research branch; and
8. issue one later hash-pinned research confirmation packet before any request for RED or implementation.

Acceptance of this grammar packet still would not authorize a schema file, test, package script, catalog,
root entry, digest constant, initializer, opener, OIDC adapter, HTTP route, Admin UI, CLI, Connection,
credential/token/whitelist surface, Runtime composition, Stage 04, O12, Fable, deployment, security, or
product-completion claim.

## 8. Mandatory mechanical and adversarial evidence matrix

Before any later literal packet may use this grammar, its gates must include at least:

| Gate | Attack | Exact expected result |
|---|---|---|
| G1 kind closure | New kind in any slot except `R_ASSERTION_PARTITION`; a third semantic arm; broadened `CHECK_XOR`. | Reject before hashing. |
| G2 wire shape | Empty/local duplicate columns, remote data, non-`NONE` timing, empty/all-zero/hex predicate hash, extra field. | Reject before allocation or hashing. |
| G3 count/order | Omit, duplicate, reorder, or add a base/check constraint. | Require exactly the section-3.2 eight-record vector. |
| G4 signature identity | Change either id, local table, ordered local columns, or semantic arm. | Reject byte-exact comparison. |
| G5 executable parent binding | Line/block comment; named prefix or id in a single-quoted string, double-quoted identifier, backtick identifier, or bracket identifier; doubled `]]`; unnamed executable CHECK plus a spoof occurrence; zero/two named elements; spacing change; token after CHECK close; wrong predicate bytes/hash; outer-CHECK/full-clause/table hash; malformed/unclosed quote, comment, or parenthesis; appended/no-op second `CREATE`; semicolon; trailing token or whitespace; NUL tail; and a positive predicate with nested parentheses/escaped quote bytes. | Reject every spoof/malformed/mismatch/suffix case, including doubled `]]`; accept the nested positive only when the first-body lexer finds one executable depth-1 named element, its captured bytes/raw32 hash equal the independent predicate, and `AFTER_BODY` consumes the exact suffix followed by immediate EOF. |
| G6 scope positives | Exercise all 12 conceptual rows and independently map them to the 11 distinct physical tuples. | Every conceptual row passes its exact tuple; no duplicate physical SQL arm. |
| G7 scope negatives | Every known action across wrong planes; N, P, and all six partial three-field states; unknown actions. | Accept exactly the 11 physical tuples and reject every other state. |
| G8 revision positives | Exercise six `NNN`, policy `PNN`, policy `PPN`, Session-create `PPP`, and three consumable `PPP` conceptual rows. | Accept exactly the 12 distinct action/state tuples. |
| G9 revision negatives | Enumerate all eight N/P shapes per known action: reject the other seven for each one-shape action and the other six for `INTERACTION_POLICY_MANAGE`; test nonpositive present revisions; test every eight shapes for an unknown action. | Reject every state outside the exact union. |
| G10 fact discriminator | Match and swap the two policy O.fact kinds against `PNN`/`PPN`; omit O/E/F; use unrelated valid rows. | Only the exact two matched O/A/E/F aggregates commit. |
| G11 driver/trigger matrix | Node `DatabaseSync` and `better-sqlite3`, recursive triggers ON/OFF, statement and COMMIT failure. | Same accept/reject result and zero partial retained graph. |
| G12 hash independence | Two independent literal encoders for predicate, partition payload, record, and eventual shared preimage. | Exact equality without importing the owner encoder as oracle. |
| G13 B2 regression | Recompute the five unchanged B2 semantic records and `CHECK_XOR` vectors. | No semantic or count drift. |
| G14 boundary | Scan scoped diff and git paths for production/test/package/live-decision edits. | Only separately authorized later paths; this packet itself grants zero edit authority. |

The literal predicate tests must exercise the exact runtime SQL strings, not a separately rewritten
look-alike CHECK. Positive rows alone, schema installation alone, or one driver alone earn zero boundary
credit.

## 9. Adversarial P0-P3 review

### P0 — principle or authority failures attacked

1. **Application scope becomes platform provenance:** prevented by keeping non-null #54 auth-session
   provenance separate from nullable action-target scope.
2. **A research grammar edit silently changes #53/#54:** both current source hashes and #53 exact SQL remain
   pinned and unchanged.
3. **A B2-specific semantic tag becomes generic:** `CHECK_XOR` is untouched; the new kind is admitted in
   exactly one slot with two exact arms.
4. **Direction approval becomes implementation approval:** status, continuation order, and zero-credit
   boundary require a later exact packet acceptance and later literal confirmations.

### P1 — likely physical or closure failures attacked

1. **Twelve conceptual scope rows are misreported as twelve distinct SQL states:** section 4.1 records the
   exact 12-to-11 projection and forbids an overlapping duplicate arm.
2. **The shared policy action loses its fact discriminator:** the revision CHECK permits only `PNN | PPN`,
   while `actor_fact_close_exact` joins O and makes each fact-specific arm exclusive.
3. **A hash names a comment/string/quoted-identifier or appended-statement spoof instead of the installed
   table:** NUL preflight and the closed first-body lexer reject comments, malformed quoting, and doubled
   `]]`; the sole raw id/prefix must begin one executable depth-1 named CHECK element; balanced captured
   bytes must byte/hash-match the independent predicate; and terminal `AFTER_BODY` permits only the exact
   ` STRICT, WITHOUT ROWID` suffix followed by EOF.
4. **Constraint count remains open-ended:** the partition slot is narrowed to the exact base-six-plus-two
   ordered vector; every other use of the new kind rejects.
5. **Opaque payload equality is mistaken for semantic proof:** the partition exposes both predicate hashes,
   while the parent retains the complete table/trigger bytes and gates enumerate behavior.

### P2 — exactness and evidence risks

1. Predicate SQL bytes, their two hashes, the R object payload, R source hash, root hash, record digest, and
   shared digest remain `[A]`; none may be guessed from this packet.
2. The future literal gate must enforce NUL rejection, the byte-offset-zero prefix, the exact closed
   first-body executable-span lexer, and terminal suffix/EOF; it must not use `sqlite_schema.sql`, a raw
   substring alone, pretty-printed SQL, semantic equivalence, or a later appended statement.
3. The `BRACKET` state closes at the first `]`; `]]` is not an escape and must be an explicit negative
   vector rather than a borrowed rule from another quote grammar.
4. The 12-to-11 scope projection and policy fact swap are mandatory explicit vectors; a generic row-count
   assertion cannot replace them.

These are execution obligations for the next literal annex, not permission to weaken the grammar.

### P3 — deferred without weakening this correction

Exact R DDL/trigger/API/B7 bytes, B1/B2 physical bytes, P/A-local owner bytes, cross-guard bodies, complete
root catalog, source-owner closure, initializer/opener, OIDC, HTTP/UI/CLI, Connections, tokens, whitelists,
Runtime composition, Stage 04, O12, Fable, deployment, security, and product completion remain later gates.

**Self-review verdict before independent current-byte review:**
`READY_FOR_INDEPENDENT_REVIEW — P0:0 P1:0 P2:0 P3:0 / TWO [A] PREDICATE HASHES AND ALL DOWNSTREAM
SOURCE-ROOT-DIGEST BYTES EXPLICIT / RESEARCH ONLY / DO NOT IMPLEMENT`.

## 10. Sole Boss confirmation choice

After independent current-byte review, Boss may accept or reject only this packet's complete exact
postimage. Acceptance selects the one new `CHECK_PREDICATE` tag, both and only both signatures, the exact
eight-constraint partition vector, raw predicate-to-parent binding, 12-to-11 scope cutline, and trigger-owned
policy fact discriminator together. It does not select any future predicate SQL spelling or hash.

Any requested change requires a revised packet, new raw-byte hash, new independent review, and another Boss
confirmation. There is no partial branch, silent default, or backward-compatible alternative.
