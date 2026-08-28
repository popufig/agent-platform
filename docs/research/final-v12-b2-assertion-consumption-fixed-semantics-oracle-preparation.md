# Final-v12 B2 assertion-consumption fixed-semantics oracle preparation

**Status:** `[U] RESEARCH-ONLY FIXED-SEMANTICS ORACLE PREPARATION / NO PHYSICAL B2 OWNER OR SQL
SELECTION / DO NOT IMPLEMENT FROM THIS FILE.`

This preparation isolates the already accepted, non-negotiable B2 assertion-consumption semantics so a
later literal B2 annex can be tested without guessing its physical source. It adds no semantic branch. It
does not select or invent a B2 module path, table or trigger SQL, constraint/trigger identifier, API,
provider, lifecycle protocol, R peer-source hash, deployable-root entry, catalog, shared digest, initializer,
opener, marker, or product surface.

The output of this file is deliberately narrower than a shared-interface record: an exact projection oracle,
an exact seven-constraint/timing oracle, the four accepted consumer arms, a closed positive/negative matrix,
and a fail-closed ledger for fields that do not yet exist. No placeholder can turn that partial information
into `B2_CONSUMPTION_TABLE` or one of the four B2 reverse records.

## 1. Authority snapshot and precedence

Snapshot date: 2026-08-20. All hashes below were recomputed from raw current-worktree bytes before this file
was written.

| Input | SHA-256 | Effect here |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, evidence markers, Boss-confirmed material choices, no compatibility, and adversarial review. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Control-plane ownership, Agent boundary, and attribution-before-persistence. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Latest accepted Decisions #42-#47 and the Decision-#45 consumption graph. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejects mutation-only consumption, nullable-`MATCH SIMPLE` totality, and local-green inflation. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Live assertion-consumption, mutation/event, and reopen behavior. |
| prerequisite semantic packet / receipt | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` / `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Boss-accepted common R/B2 ownership and drafting authority. |
| shared-interface/source-owner exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | Boss-accepted 15-group/71-slot grammar, eleven-column B2 projection, seven constraints, and four reverse slots. |
| Alternative-N packet / receipt | `18f5d3286806368571f8647e0dc9b99b7beac0537d5f418ef7e1fee36db59c32` / `282417bd671a08866c6ae4d2c7cdfc629538d91bae1610eec427a7533b024eca` | Keeps all five B2 records unchanged while correcting R assertion target scope. |
| `CHECK_PREDICATE` packet / receipt | `720e053132de32167b3308990de4687d2c7a7ddcb24e84df8c4287d472879cc2` / `0b5354db3651a1276150c2508a46656b5066a9124217050423a5602730f12fca` | Keeps B2's distinct `CHECK_XOR`, five slots, projection, seven constraints, and four reverse guards unchanged. |
| joint/source-owner completion preparation | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | Current missing-byte ledger; explicitly leaves B2 owner/source/SQL/root bytes unresolved. |
| Registry/Admin literal-completion packet / receipt | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` / `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | Standing ordered-continuation authority; does not select B2 physical bytes. |

Authority remains core principles -> latest accepted living decision -> non-conflicting live specification ->
falsified exclusions -> latest accepted research overlays -> later separately confirmed literal annex. This
file is an oracle preparation under that chain, not a new authority level.

`[V]` The accepted overlays explicitly say that the five B2 records remain unchanged. `[R]` Consequently,
using the current working R literal draft to infer a B2 source path, trigger body, source hash, or peer hash
would reverse the dependency and is forbidden.

## 2. Product invariant and trust boundary

The invariant is one durable one-use proof for each accepted operation or event in one of the four closed
B2 consumer arms:

```text
current, authenticated, action-scoped R assertion whose action is in the three-action consumable partition
-> exactly one B2 consumption
-> exactly one permitted durable consumer graph
-> exact reverse closure before COMMIT
```

The assertion remains R-owned. B2 alone owns `platform_actor_assertion_consumptions` and its mutation/event
reverse closure. The consuming writer is trusted control-plane code after current assertion revalidation; a
caller, provider payload, model, sandbox, mutation purpose string, or row-existence guess cannot select the
assertion, consumer kind, action, Actor, trace, Session, or reverse target.

The smallest safe relation is not “assertion id plus optional foreign ids.” It is a closed sum type with two
physical arms, three permitted mutation action pairings, one permitted steering action pairing, global
assertion one-use, two independent consumer uniqueness domains, and value-exact reverse edges. This is why a
partial tuple or an unrelated otherwise-valid row must fail rather than be repaired or normalized.

## 3. Exact eleven-column projection oracle

`platform_actor_assertion_consumptions` has exactly these columns in this zero-based physical order:

| Ordinal | Column | Affinity | Collation | Nullability |
|---:|---|---|---|---|
| 0 | `assertion_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 1 | `org_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 2 | `agent_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 3 | `session_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 4 | `consumer_kind` | `TEXT` | `BINARY` | `NOT_NULL` |
| 5 | `consumer_mutation_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 6 | `consumer_source_application_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 7 | `consumer_source_installation_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 8 | `consumer_source_conversation_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 9 | `consumer_source_event_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 10 | `consumed_at_ms` | `INTEGER` | empty | `NOT_NULL` |

There is no JSON/BLOB consumer envelope, generic target id, mutable status, actor column, trace column,
operation-id alias, request id, provider digest, or compatibility column. Actor/action/trace equality is
proved through the exact R assertion and consumer graph, not by duplicating those facts into this table.
`consumed_at_ms` is sampled from authority-database time by the trusted writer; caller or Runtime wall time
cannot select it.

### 3.1 Mechanical projection framing check

The accepted shared grammar encodes one projection column as:

```text
u32be(ordinal)
|| text(column_name)
|| text(affinity)
|| text(collation)
|| text(nullability)
```

It encodes the projection as `vector(column_record_0 .. column_record_10)`, where `text` and every vector
item use the accepted four-byte big-endian length frame. Two independent literal implementations, Node
`Buffer` and Ruby `pack("N")`, produced:

```text
column count:                 11
encoded projection bytes:   662
diagnostic SHA-256:          d9a5774ba4a408d9f59f6cbe739491e8a82eddb19b21996e2dcb06bed107b1bc
```

`[V]` The equality is an audit checksum over the accepted projection encoding only. The lowercase value is
not an accepted symbol, `owned_payload_sha256`, source hash, record digest, root hash, or shared digest and
must never be placed in one of those fields. A later B2 gate must recompute the projection from literals,
not import this diagnostic checksum as its only oracle.

## 4. Exact seven-constraint and timing oracle

The table record has exactly seven semantic constraint positions in this order. `C0` through `C6` below are
document-local oracle labels only; they are not proposed SQL or constraint identifiers.

| Oracle label | Kind | Exact semantic columns/domain | Timing |
|---:|---|---|---|
| C0 | primary key | `assertion_id` | `NONE` |
| C1 | unique | exact `(org_id, agent_id, session_id, consumer_mutation_id)` | `NONE` |
| C2 | unique | exact `(org_id, agent_id, session_id, consumer_source_application_id, consumer_source_installation_id, consumer_source_conversation_id, consumer_source_event_id)` | `NONE` |
| C3 | `CHECK_XOR` | mutation id versus the complete four-field provider tuple; semantic arm exactly `MUTATION|STEERING_EVENT` | `NONE` |
| C4 | foreign key | exact retained R assertion identity and Session-scope parent | `IMMEDIATE` |
| C5 | foreign key | exact same-Session mutation parent | `IMMEDIATE` |
| C6 | foreign key | exact same-Session provider-event parent | `DEFERRED` |

The branch predicate is exact:

```text
MUTATION := consumer_kind == "MUTATION"
            AND consumer_mutation_id IS NOT NULL
            AND all four consumer_source_* fields ARE NULL

STEERING_EVENT := consumer_kind == "STEERING_EVENT"
                  AND consumer_mutation_id IS NULL
                  AND all four consumer_source_* fields ARE NOT NULL

valid row := exactly one of MUTATION or STEERING_EVENT
```

The two unique domains are independent. C1 does not substitute for C0 or C2. C2 does not prove provider
delivery uniqueness outside the exact Session; the interaction application remains responsible for mapping
one provider delivery deterministically to one Session. The later literal annex must preserve these exact
semantics without claiming a stronger cross-Session guarantee.

C4 establishes the immediate retained assertion/Session parent. The required action, Actor, and trace are
then closed by the selected arm's exact writer/reverse graph; they are not new columns in the eleven-column
consumption projection.

`[U]` The seven future physical constraint identifiers, complete local/remote column records, exact key
names, XOR predicate bytes/hash, table SQL, and trigger split are not selected. The table's accepted semantic
order and timings do not authorize an author to invent those missing bytes here.

## 5. Closed four-arm consumer matrix

These are the only accepted consumption arms:

| Arm | Durable consumer class | `consumer_kind` | Required R assertion action | Required target shape |
|---:|---|---|---|---|
| A0 | TURN attempt | `MUTATION` | `SESSION_MESSAGE` | non-null mutation id; provider tuple all null |
| A1 | `RESUME_EVENT` Admin attempt | `MUTATION` | `SESSION_RESUME` | non-null mutation id; provider tuple all null |
| A2 | `TREE_NAVIGATION` Admin attempt | `MUTATION` | `SESSION_TREE_NAVIGATION` | non-null mutation id; provider tuple all null |
| A3 | accepted steering event | `STEERING_EVENT` | `SESSION_MESSAGE` | null mutation id; provider tuple all present |

Every other Admin has a null actor assertion and no B2 consumption. An INGRESS event does not consume the
TURN assertion again: its immutable origin is proved through its M1 TURN mutation, whose A0 consumption is
the sole one-use row. A navigation Request also does not consume separately: ordinal one is consumed by its
first Admin mutation, and each later attempt consumes a fresh `SESSION_TREE_NAVIGATION` assertion through
its own Admin mutation.

The four reverse-slot semantic arms remain exactly:

| Shared slot | Exact semantic arm | Fixed reverse-guard timing |
|---|---|---|
| `B2_REVERSE_RESUME_MUTATION` | `MUTATION:SESSION_RESUME` | `DEFERRED` mutation-to-consumption totality at COMMIT |
| `B2_REVERSE_STEERING_EVENT` | `STEERING_EVENT:SESSION_MESSAGE` | `IMMEDIATE` event-birth requirement for the prior consumption |
| `B2_REVERSE_TREE_MUTATION` | `MUTATION:SESSION_TREE_NAVIGATION` | `DEFERRED` mutation-to-consumption totality at COMMIT |
| `B2_REVERSE_TURN_MUTATION` | `MUTATION:SESSION_MESSAGE` | `DEFERRED` mutation-to-consumption totality at COMMIT |

No actor-fact action, action alias, generic `ADMIN`, unknown action, future action, M2 placeholder, or
purpose-derived action belongs to this matrix. M2 remains zero-DML until its separately accepted effect
parent exists.

### 5.1 Exhaustive arm cross-product

For an operation class in `{TURN, RESUME_EVENT_ADMIN, TREE_NAVIGATION_ADMIN, STEERING_EVENT}`, an assertion
action in the three-action consumable set, a consumer kind in `{MUTATION, STEERING_EVENT}`, mutation presence
in `{N, P}`, and a four-bit provider-presence mask, there are:

```text
4 * 3 * 2 * 2 * 16 = 768 candidates
```

Independent Node and Python implementations accepted exactly these four and rejected the other 764:

```text
TURN                  MUTATION        SESSION_MESSAGE          mutation=P provider=0000
RESUME_EVENT_ADMIN    MUTATION        SESSION_RESUME           mutation=P provider=0000
TREE_NAVIGATION_ADMIN MUTATION        SESSION_TREE_NAVIGATION  mutation=P provider=0000
STEERING_EVENT        STEERING_EVENT  SESSION_MESSAGE          mutation=N provider=1111
```

The provider bit order is application, installation, conversation, event. This cross-product checks only
the fixed semantic matrix. It is not a substitute for literal SQL execution, parent existence, byte-domain
checks, a writer, or reverse-trigger evidence.

## 6. Statement-boundary and COMMIT-boundary oracle

The accepted timing graph is asymmetric and must remain so.

### 6.1 Mutation arm

```text
exact R assertion already exists
-> exact mutation already exists
-> insert consumption
   - assertion parent checked IMMEDIATE
   - mutation parent checked IMMEDIATE
-> mutation-to-consumption reverse edge checked DEFERRED at COMMIT
```

For M1, the broader accepted order remains:

```text
PSE owner CAS -> TURN mutation -> assertion consumption -> INGRESS + ACCEPTED event -> COMMIT
```

The event is origin evidence, not a second consumption. A missing or substituted consumption may survive
until the deferred reverse check but cannot commit. A consumption cannot precede its mutation.

### 6.2 Steering-event arm

```text
exact R assertion already exists
-> insert consumption
   - assertion parent checked IMMEDIATE
   - event parent intentionally DEFERRED
-> insert exact steering event
   - event birth immediately requires and byte-compares its consumption
-> consumption-to-event forward edge checked DEFERRED at COMMIT
```

This is the only accepted consumption-before-event cycle direction for A3. An event cannot be inserted
first; a consumption without its exact later event cannot commit. Deferral is not permission for a partial
final state.

### 6.3 Rollback and unknown `COMMIT`

A known full rollback leaves the consumption and its complete consumer graph absent. The same byte-identical
assertion may be resubmitted for the same frozen operation/source only after locked currentness,
authorization, expiry, scope, and unconsumed checks pass again. Changed input or authority requires new
authorization.

An unknown `COMMIT` freezes the submitted handle. Reopen may classify only:

- exact complete consumption plus exact complete consumer graph: committed;
- all operation-owned rows absent under the exact clean pre-state: rolled back; or
- any partial, swapped, duplicated, foreign-bound, or impossible state: corruption.

Consumption existence alone is never a committed-operation oracle and never settles an unknown external
effect.

## 7. Negative oracle

Every negative below requires the old database bytes to remain exact on statement failure or complete
transaction rollback. A later literal gate must exercise both pinned SQLite drivers and recursive triggers
ON and OFF where replacement/history closure is relevant.

### 7.1 XOR and provider tuple

Reject all of the following before a row can become durable:

1. null, empty, case-varied, aliased, or unknown `consumer_kind`;
2. `MUTATION` with a null mutation id;
3. `MUTATION` with any provider field present;
4. `STEERING_EVENT` with a non-null mutation id;
5. `STEERING_EVENT` with the provider tuple all null; and
6. either arm with both consumer targets present or neither target complete.

For A3, the exact 14 partial-provider masks are all invalid:

```text
0001 0010 0011 0100 0101 0110 0111
1000 1001 1010 1011 1100 1101 1110
```

For a mutation arm, all 15 nonzero provider masks are invalid even when the mutation id is present. No
`MATCH SIMPLE` null behavior may turn a partial tuple into an absent relationship.

### 7.2 Wrong action and consumer class

Across the three known consumable actions, the four arms have eight exact known-wrong-action combinations:
two wrong actions for each arm. Reject all eight, then reject every actor-fact action and unknown/future
action as well. Also reject:

- `SESSION_MESSAGE + MUTATION` for a RESUME or navigation Admin;
- `SESSION_RESUME` or `SESSION_TREE_NAVIGATION` for steering;
- `SESSION_RESUME` or `SESSION_TREE_NAVIGATION` for a TURN;
- any assertion on an Admin outside RESUME_EVENT or TREE_NAVIGATION; and
- a purpose string, retained Request origin, service-principal row, or caller claim substituted for the
  current required assertion.

### 7.3 Session and scope substitution

For each A0-A3 positive control, independently change `org_id`, `agent_id`, and `session_id` at every joined
edge and reject all twelve one-field scope swaps. Then reject combinations in which:

- assertion and consumption match each other but the mutation/event belongs to another Session;
- consumption and consumer match but the assertion belongs to another Session;
- two rows share opaque ids but disagree on any BINARY scope byte;
- a provider tuple is valid under another Session; or
- a globally valid mutation/event is offered through a different Session-scoped key.

No normalization, case folding, implicit Agent adoption, or provider-to-Session remapping is allowed.

### 7.4 Actor, assertion, and trace substitution

Construct at least two simultaneously valid, correctly scoped current assertions so a missing-parent error
cannot mask the attack. Reject:

- consumption of assertion A while the mutation names assertion B;
- mutation actor or trace unequal to its referenced assertion;
- INGRESS origin actor/assertion/trace unequal to its M1 mutation and consumed assertion;
- steering event `origin_actor_assertion_id` unequal to its consumption assertion;
- steering origin Actor or trace unequal to that assertion;
- ordinal-one navigation Request origin unequal to the first Admin actor/assertion/trace; and
- a later navigation attempt that reuses historical assertion/trace rather than a fresh current assertion.

Actor equality does not permit assertion substitution, and assertion equality does not permit trace
substitution. All three dimensions are independently exact.

### 7.5 Duplicate and replacement domains

Reject before SQLite conflict handling:

1. a second row with the same `assertion_id`, even if byte-identical;
2. a different assertion consuming the same exact Session+mutation target; and
3. a different assertion consuming the same exact Session+provider tuple.

Exercise plain INSERT, `REPLACE`, `INSERT OR REPLACE`, `UPDATE OR REPLACE`, conflict-update UPSERT, direct
UPDATE including same-value forms, and DELETE. The exact old row must survive with recursive triggers both
ON and OFF. Adding a future primary/UNIQUE/rowid conflict domain without extending the no-replace closure
must invalidate the aggregate gate.

The semantic relation is retained and immutable. Whether a named writer returns read-only replay for an
exact already committed request belongs to that writer's later API; it never means raw duplicate DML is
accepted.

### 7.6 Reverse-edge and transaction faults

Reject or roll back every one of these states:

- any actor-enabled TURN/RESUME/navigation mutation committed without its exact consumption;
- a mutation consumption targeting another valid mutation;
- a mutation consumption whose action does not match its consumer class;
- a steering event inserted without its exact prior consumption;
- a steering consumption committed without its exact event;
- a steering consumption targeting another valid provider event;
- an unrelated valid assertion/consumption/event offered to satisfy a reverse edge;
- an INGRESS event given its own second consumption;
- two consumption rows attempting to satisfy one consumer; and
- any failure after assertion revalidation, mutation/event birth, consumption insertion, reverse closure,
  or `COMMIT` dispatch that leaves a strict subset durable.

Run one fault before and after every eventual B2 writer statement. Known failure permits only the exact
pre-state. Unknown `COMMIT` permits only exact clean absence or exact complete post-state; partial presence
is corruption, never retryable absence or implicit repair.

## 8. The five B2 shared-record semantic skeleton

The fixed B2 shared set has exactly five slots under owner group `B2_ASSERTION_CONSUMPTION`. All five carry
joint id `R_ASSERTION_B2_CONSUMPTION_V1`, the section-3 eleven-column projection, and the raw action-partition
hash decoded from:

```text
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046
```

| Slot | Kind | Fixed semantic payload now | Not supplied here |
|---|---|---|---|
| `B2_CONSUMPTION_TABLE` | `CONSUMPTION_TABLE` | Exact projection; C0-C6 order; `CHECK_XOR` arm `MUTATION|STEERING_EVENT`; immediate assertion/mutation and deferred event timing. | Module path, exact DDL/local-guard object vector, physical constraint ids/keys/columns, XOR predicate bytes/hash, owner source hash, owned payload hash, root hash, record digest. |
| `B2_REVERSE_RESUME_MUTATION` | `CONSUMPTION_REVERSE` | One exact reverse arm `MUTATION:SESSION_RESUME`, timing `DEFERRED`. | Module path, exact parent signatures, reverse-guard id/table/columns, predicate bytes/hash, source/owned/root/record hashes. |
| `B2_REVERSE_STEERING_EVENT` | `CONSUMPTION_REVERSE` | One exact reverse arm `STEERING_EVENT:SESSION_MESSAGE`, timing `IMMEDIATE`. | Same unresolved physical/source fields. |
| `B2_REVERSE_TREE_MUTATION` | `CONSUMPTION_REVERSE` | One exact reverse arm `MUTATION:SESSION_TREE_NAVIGATION`, timing `DEFERRED`. | Same unresolved physical/source fields. |
| `B2_REVERSE_TURN_MUTATION` | `CONSUMPTION_REVERSE` | One exact reverse arm `MUTATION:SESSION_MESSAGE`, timing `DEFERRED`. | Same unresolved physical/source fields. |

The exact common action-partition preimage is 302 bytes and the joint R partition owned-payload preimage is
1,309 bytes. Independent Node and Ruby literal encoders reproduced:

```text
action-partition SHA-256:
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046

R_ASSERTION_PARTITION owned-payload SHA-256:
80d37559e78712307d1cadb5d54039ae24b6a8c47d8707f51d31848ad6f0c447
```

The second value is R-owned joint-semantics evidence. It is included only to prove that this unchanged B2
oracle uses the accepted partition input; no B2 record embeds an R record digest or R source hash.

## 9. Fail-closed realization gate

A future assembler must reject a B2 record before hashing if any field that the accepted shared grammar
requires is absent. “Absent” includes an empty value where nonempty is required, all-zero hash, zero-filled
placeholder, prose token, guessed path, predecessor path, normalized SQL, copied peer value, or a hash not
recomputed from its exact owner bytes.

### 9.1 Required unresolved fields

For every one of the five records, require at least:

- one selected repository-relative B2 `module_path` that resolves to the exact regular-file owner;
- the exact raw-file `owner_source_sha256` computed from that path after containment/realpath identity
  checks;
- the exact future `root_inventory_sha256` supplied only by the complete canonical root catalog; and
- a complete record encoding with all slot/kind applicability rules satisfied.

For `B2_CONSUMPTION_TABLE`, additionally require:

- the complete exact object vector in install order, including table and every B2-local guard SQL string;
- the exact nonzero raw32 `CHECK_XOR.predicate_sql_sha256` derived from the exact executable predicate bytes;
- all seven physical constraint signatures, including nonempty selected ids and complete ordered local and
  remote columns; and
- `owned_payload_sha256` recomputed from the exact object vector, not from this semantic table.

For each reverse record, additionally require:

- the exact two-or-more parent-key signatures required by the shared grammar;
- its one selected `REVERSE_GUARD` id and local/remote table and column vectors, plus the already fixed
  section-5 timing and exact semantic arm;
- the exact nonzero raw32 reverse predicate SQL hash; and
- `owned_payload_sha256` recomputed from the accepted consumption-reverse preimage after every field is
  concrete.

This preparation intentionally supplies none of those unresolved values. The exact B2 path, SQL, source
hashes, and physical signatures remain a later Boss-confirmed literal choice. The root inventory, catalog,
root hash, 71-record shared digest, derived digest source, and post-D closure receipt remain outside B2 and
outside this file.

### 9.2 Rejection algorithm

The later realization gate must follow this direction:

```text
accepted fixed semantics
-> selected complete B2 owner source(s)
-> extract exact DDL/guard/predicate bytes and physical signatures
-> independently hash raw source, SQL predicates, and owned payloads
-> prove source/export/object ownership and direct importer equality
-> only after the canonical root exists, inject the one exact root hash
-> encode all five complete records
```

It must not follow any of these directions:

```text
semantic prose -> guessed SQL hash
temporary source -> stable source hash
R record/source digest -> B2 peer digest
zero/TBD hash -> partial record
partial five-record set -> shared digest
future root path spelling -> root inventory hash
```

No partial record is an interface artifact. A local RED fixture may model the projection and four arms, but
it cannot be promoted into the 71-record set until every field above is real and independently reproduced.

### 9.3 Explicit missing-field negative oracle

| Mutation of an otherwise complete candidate | Required result |
|---|---|
| `module_path` absent, empty, absolute, unresolved, symlinked, or naming a predecessor/non-owner file | Reject before source hashing. |
| `owner_source_sha256` absent, empty, all zero, hex with the wrong case/length, copied from R, or unequal to the exact raw owner file | Reject before record hashing. |
| Table/reverse predicate SQL bytes absent or empty | Reject; no semantic prose fallback. |
| `predicate_sql_sha256` absent, empty, all zero, hexadecimal text instead of raw32, computed over normalized/full-clause/table SQL, or unequal to the exact executable predicate bytes | Reject before owned-payload or record hashing. |
| Object SQL/source preimage missing while an object or source hash is supplied | Reject the unsupported hash rather than trusting it. |
| One reverse record borrows another arm's predicate/hash or an R predicate/hash | Reject exact slot/arm/source mismatch. |
| Root hash absent or guessed before the complete canonical inventory exists | Do not construct the record; B2 cannot supply the root. |

The positive control is not “all fields nonempty.” It is exact path ownership, raw-source equality, exact
executable SQL-byte hashing, exact slot semantics, complete payload recomputation, and later equality with
the one canonical root. A plausible nonzero hash without its independently verified preimage still fails.

## 10. Mandatory later literal/TDD evidence

The later B2 literal annex must, without widening this file, supply and test at least:

1. exact owner path(s), complete raw source preimages, export/object ownership, and importer closure;
2. exact table/index/trigger inventory, install order, SQL string bytes, normalized installed assertions,
   TEMP/attached/database-list shadow negatives, and all source/SQL/object hashes;
3. exact physical constraint ids, local/remote key signatures, immediate/deferred timing, XOR predicate span,
   and four reverse predicate spans;
4. both pinned SQLite drivers, constraint PRAGMAs, recursive triggers ON/OFF for history attacks, statement
   and COMMIT fault injection, and zero skip/todo;
5. every positive arm plus all section-7 negatives, simultaneous-valid-row swap controls, concurrent
   one-use races, known rollback resubmission, and unknown-COMMIT absent/complete/partial classification;
6. fixed raw readers and reopen checks that compare original BINARY text/BLOB/integer values without
   `SELECT *`, dynamic SQL, driver normalization, or current-state substitution;
7. independent literal encoders for the projection, action partition, table/reverse payloads, complete
   records, and eventual shared preimage; and
8. current-byte adversarial P0-P3 and mandatory Fable review after the last byte changes.

Passing this pure semantic oracle alone earns no DDL, writer, reader, reopen, Package-AB, marker, Stage 04,
O12, deployment, security, or product credit.

## 11. Reproduction evidence

`[V]` Two independent encoder families were used:

- Node `Buffer` + `crypto.createHash`, with explicit `writeUInt32BE` framing; and
- Ruby binary strings + `pack("N")` + `Digest::SHA256`.

They independently matched all three byte-level observations:

| Observation | Node | Ruby | Result |
|---|---:|---:|---|
| action-partition preimage | 302 bytes / `2532d876...a046` | 302 bytes / `2532d876...a046` | exact match |
| R joint-semantics owned payload | 1,309 bytes / `80d37559...c447` | 1,309 bytes / `80d37559...c447` | exact match |
| B2 projection vector audit encoding | 662 bytes / `d9a5774b...b1bc` | 662 bytes / `d9a5774b...b1bc` | exact match |

`[V]` Independent Node and Python matrix evaluators enumerated 768 fixed-shape candidates, accepted exactly
four, rejected 764, enumerated all 14 partial provider masks, and rejected all eight known-wrong-action
cases. Neither implementation imported repository production constants or another evaluator.

These are research-time checks over literals. The later checked-in test must independently carry its own
literal oracle and must compare against exact production-source extraction; importing a future production
array or hash as both subject and oracle earns zero credit.

## 12. Adversarial self-review

### P0 — principle or authority failures attacked

1. **B2 steals R authority:** prevented by keeping assertion/action ownership in R and using only the fixed
   joint cutline.
2. **Provider payload selects authority:** the trusted writer selects one of four closed arms after current
   assertion revalidation; caller/provider fields are not dispatch capability.
3. **Research becomes implementation authority:** status, missing-byte ledger, and realization gate prohibit
   code, SQL, source-hash, record, or shared-digest claims.
4. **Compatibility sneaks through:** aliases, legacy action/kind spellings, partial tuples, normalization,
   migration, fallback, and dual paths all reject.

Disposition: `P0: 0 known`.

### P1 — likely integrity/recovery failures attacked

1. **Nullable XOR bypass:** all 14 partial provider masks, both/neither targets, and wrong-kind shapes reject.
2. **One-use but wrong consumer:** PK plus both independent consumer uniqueness domains and exact reverse
   equality reject substitution.
3. **Existential reverse edge:** Session, Actor, assertion, trace, action, and exact target swaps are explicit
   negatives even when every substituted parent is valid.
4. **Wrong FK timing:** mutation parent is immediate; steering event parent is deferred; mutation reverse is
   deferred; steering event birth requires consumption immediately.
5. **Unknown COMMIT guessed from one row:** only clean absence or the complete exact graph classifies;
   partial/foreign state is corruption.

Disposition: `P1: 0 known`.

### P2 — exactness and operability failures attacked

1. **Diagnostic hash mistaken for authority:** the projection checksum is explicitly unnamed and forbidden
   from every shared-record hash field.
2. **Semantic labels mistaken for SQL names:** C0-C6 and A0-A3 are explicitly document-local oracle labels.
3. **Constraint count but missing bytes:** all path/source/object/predicate/parent/root fields remain required
   and fail closed; no placeholder is emitted.
4. **Local matrix sold as DDL proof:** literal SQL, dual-driver behavior, conflicts, faults, readers, reopen,
   source ownership, and independent review remain mandatory.

Disposition: `P2: 0 known`.

### P3 — deliberately deferred without changing semantics

Physical B2 module path(s), constraint and trigger names, table/trigger SQL, object split, exact writers/
readers/reopen/API, source/importer hashes, root catalog, root/shared hashes, Package-AB composition, and all
product surfaces remain later exact-annex work.

Disposition: `P3: 0 findings in this preparation; deferred items are explicit non-findings and receive no
completion credit`.

## 13. Preparation verdict

```text
READY FOR INDEPENDENT CURRENT-BYTE REVIEW
FIXED B2 SEMANTICS ONLY
P0:0 P1:0 P2:0 P3:0
NO PHYSICAL OWNER / NO SQL / NO API / NO LIFECYCLE / NO ROOT / NO SHARED DIGEST
DO NOT IMPLEMENT FROM THIS FILE
```
