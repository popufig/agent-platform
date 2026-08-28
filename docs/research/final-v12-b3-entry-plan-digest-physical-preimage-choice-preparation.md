# Final-v12 B3 `entry_plan_digest` physical-preimage choice preparation

**Status:** `[C] STOPPED CURRENT-BYTE RESEARCH CANDIDATE / BOSS WHOLE-SHA CONFIRMATION
PENDING / DECISION PREPARATION ONLY / DO NOT IMPLEMENT`.

`[M]` Snapshot date is 2026-08-23. This file addresses one blocker only: the byte-exact,
attempt-invariant preimage for B3 `entry_plan_digest`. It does not create or select a production
source path, owner record, shared record, schema object, DDL, SQL statement, query projection, driver call,
public API, DTO, package script, test file, root entry, catalog, importer vector, manifest count, source hash,
or compatibility surface.

`[M]` Evidence labels are closed to three meanings in this file. `[M]` is an accepted or
recomputed input fact. `[C]` is a material candidate that becomes drafting authority only if Boss
confirms this file's eventual whole SHA. `[A]` is analysis, a rejected alternative, diagnostic
evidence, or a deliberately unavailable downstream byte. An unlabeled heading, table header, code fence,
mathematical symbol, or fixture name carries no independent authority.

## 1. Exact input boundary and authority status

`[M]` Every SHA-256, LF count, and regular-file byte count below was recomputed from current raw
worktree bytes before this file was created.

| Label | Input | SHA-256 | LF / bytes | Status and use here |
|---|---|---|---:|---|
| `[M]` | `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4,381 | confirmation discipline, first-principles reduction, adversarial review, and no compatibility |
| `[M]` | `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | B3 ownership, attribution-before-persistence, and fail-closed state |
| `[M]` | `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | 5,737 / 444,845 | accepted Decisions #41, #47, and attempt/codec invariants |
| `[M]` | `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 | digest-only, partial-plan, mutable-history, and local-green exclusions |
| `[M]` | `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 | non-conflicting buildable Action, entry, retry, seal, and stage semantics |
| `[M]` | `docs/research/final-v12-prerequisite-semantic-confirmation-packet.md` | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | 649 / 48,916 | accepted U14 two-seal and no-body-duplication research semantics |
| `[M]` | `docs/research/final-v12-prerequisite-semantic-acceptance-receipt.md` | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | 46 / 3,595 | exact research-only acceptance boundary for the preceding packet |
| `[A]` | `docs/research/mutation-route-final-v12-prerequisite-sequencing-packet.md` | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | 721 / 61,459 | unaccepted sequencing and independent-oracle diagnostic only |
| `[A]` | `docs/research/final-v12-b3-transcript-action-plan-fixed-semantics-independent-oracle-gap-preparation.md` | `9623fe5268c95d5c874a77906b70784f62e02682574c3d56e57f48bc2f3843f3` | 812 / 51,793 | unaccepted oracle/gap bytes; document-local fixtures and missing-choice diagnosis only |
| `[M]` | `docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md` | `99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e` | 874 / 62,421 | Boss-confirmed whole SHA; B3 semantic role is mandatory while this exact preimage remains its declared blocker |

`[M]` Boss directly confirmed the exact `99ae57ca...d92e` identity after its freeze.
There is no separate receipt. That acceptance makes its selected carrier/order semantics an input; it does
not pre-accept any byte in this file.

`[M]` Precedence remains core principles, latest accepted living decision, non-conflicting live
specification, falsified exclusions, an exact accepted research packet plus its receipt, and a later
separately confirmed overlay. The two `[A]` files above cannot promote their own recommendations.
This file re-derives every load-bearing invariant from the accepted layers and uses their fixtures only as
diagnostic controls.

`[M]` The clean authority coordinates used below are:

- `[M]` `docs/decisions.md:3632-3639` fixes the attempt-invariant versus physical field cut,
  the v1 domain, ordinal sensitivity, and explicit presence/length framing.
- `[M]` `docs/decisions.md:3689-3720` fixes the admitted v1 Action subset, typed-field
  order, typed-null matrix, and derived entry-level `branch_summary.fromId`.
- `[M]` `docs/decisions.md:3762-3775` fixes same-Session relational validation and the
  existing entry-content field order/framing precedent.
- `[M]` `docs/decisions.md:4625-4637` fixes the Action first-plan seal, per-attempt
  seal, positive complete ordinals, full-byte retry comparison, and digest-not-authority rule.
- `[M]` `docs/specs/route-turn-authority.md:5811-5825` and
  `:7890-7937` fix complete-plan staging, retry, sealed interval, and no counter reconstruction.
- `[M]` `docs/specs/route-turn-authority.md:6914-7014` fixes the typed entry/body
  boundary, exact canonical-body ownership, reference validity, and entry-digest precedent.
- `[M]` `docs/research/final-v12-prerequisite-semantic-confirmation-packet.md:402-404`,
  through its receipt, fixes separate first-plan/per-attempt seals without copying bodies into a second store.
- `[M]` `docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md:488-491`
  and `:708-722` honestly leave this physical preimage, owner-role statements, and implementation
  bytes open.

## 2. First-principles problem

`[M]` A plan digest has one narrow purpose: detect drift in the complete, positive,
ordinal-sensitive, attempt-invariant semantic plan. It is not Action identity, entry identity, owner
authority, publication authority, a completeness proof, an attempt seal, or a substitute for comparing every
retained row and byte.

`[M]` The accepted layers already force these inputs:

1. `[M]` the exact domain is ASCII
   `agent-platform/transcript-action-plan/v1` followed by one zero byte;
2. `[M]` count and ordinal are positive, the vector is ordinal-sensitive, and count, ordinal,
   nullable fields, and non-null fields use explicit presence plus length framing;
3. `[M]` each item carries ordinal, typed discriminators/references, exact 24-byte semantic
   timestamp, and exact canonical body bytes;
4. `[M]` physical entry id, owner mutation, mutation sequence, visibility, publication version,
   and database authority times are excluded;
5. `[M]` same-attempt and eligible later-attempt replay compare the complete retained plan and
   complete rows; digest/count/seal equality alone never succeeds;
6. `[M]` the current admitted Action surface remains exactly the four accepted kinds and six
   concrete shapes; codec breadth grants no additional publication right; and
7. `[M]` eligible later attempts may mint different physical entry ids while preserving every
   attempt-invariant semantic byte.

`[M]` Those facts do not mechanically determine:

- `[M]` the complete ordered plan-item field list after physical `entry_id` is removed;
- `[M]` vector and item framing;
- `[M]` the byte representation inside count and ordinal frames;
- `[M]` how null/root, an outside-plan earlier-visible reference, and a same-plan reference differ;
  or
- `[M]` how a same-plan reference remains byte-identical after physical ids are reminted.

`[A]` Therefore no unique answer follows from authority alone. Implementing any plausible codec
without a whole-SHA Boss choice would create authority by accident.

## 3. Finite material choice surface

### 3.1 Item field order

| Branch | Candidate | First-principles assessment |
|---|---|---|
| `[C] O1 — recommended` | `ordinal`, then the accepted typed-field order with physical `entry_id` removed, then `canonical_body_bytes` | smallest delta from the accepted entry-content order; disabled typed slots stay explicit and position-stable |
| `[A] O2` | discriminators first, then timestamp/references/body | unambiguous but invents a second unrelated field order |
| `[A] O3` | named tag-length-value or canonical object | extensible but adds field-name/tag registry, unknown-field policy, and another canonicalization layer |

`[C]` Under O1, the exact ten item fields are:

1. `[C]` positive ordinal;
2. `[C]` semantic parent reference;
3. `[C]` entry type;
4. `[C]` exact entry timestamp;
5. `[C]` nullable message role;
6. `[C]` nullable custom type;
7. `[C]` nullable leaf-target reference;
8. `[C]` nullable label-target reference;
9. `[C]` nullable compaction-first-kept reference; and
10. `[C]` exact canonical body bytes.

`[C]` Physical `entry_id` is absent. So are
`entry_content_digest`, owner, mutation sequence, visibility, publication, database time, and every
other physical/audit field. A digest of a digest is not a body or row comparison.

### 3.2 Vector and item framing

| Branch | Candidate | First-principles assessment |
|---|---|---|
| `[C] V1 — recommended` | domain, framed count, then exactly count non-null framed item payloads in ordinal order | count plus item lengths make the stream total and unambiguous without a redundant vector-length layer |
| `[A] V2` | additionally frame the whole item vector | safe but redundant; changes all bytes without closing a distinct ambiguity |
| `[A] V3` | count followed by unframed concatenated items | rejected because field parse errors can cross an item boundary and extra/truncated items are harder to localize |
| `[A] V4` | omit count and terminate at EOF | rejected by the accepted explicit-count and positive-totality requirement |

`[C]` The encoder consumes items already in exact ordinal order. It does not sort. An absent,
duplicate, zero, gap, reverse, or out-of-order ordinal rejects before hashing.

### 3.3 Count, ordinal, and length integers

| Branch | Candidate | First-principles assessment |
|---|---|---|
| `[C] I1 — recommended` | exact 8-byte unsigned big-endian integer inside the required non-null frame | reuses the accepted entry-digest length precedent and needs no new textual/minimal-varint rule |
| `[A] I2` | fixed 4-byte unsigned big-endian | sufficient for current 1/2 shapes but invents a narrower plan bound not accepted elsewhere |
| `[A] I3` | canonical decimal text | requires sign, zero, leading-zero, and text-length rules |
| `[A] I4` | minimal unsigned variable-length integer | compact but requires another canonical minimality grammar and a new independent oracle |

`[C]` I1 accepts only mathematical integers in `0..2^64-1`. Count and ordinal are
further required to be positive, count must equal the exact number of item frames, and ordinal at vector
position `k` must equal `k`. Current Action classification still narrows count to its
accepted one-or-two-entry shape; the numeric codec does not widen that classification.

### 3.4 Reference representation

| Branch | Candidate | First-principles assessment |
|---|---|---|
| `[A] REF-EXTERNAL-ONLY — minimum-current-shape fallback` | null/root or external exact bytes only; reject every same-plan reference | completely covers today's six admitted shapes but leaves the accepted general codec's explicit later-attempt question unresolved |
| `[C] REF-TAGGED-LOCAL — complete-codec recommendation` | nullable outer frame; present payload is one-byte kind tag plus either exact external bytes or an earlier plan ordinal | closes remint invariance without adding a stable logical id or normalizing a physical id |
| `[A] REF-FIRST-PHYSICAL` | place the first attempt's physical id in the plan | rejected because a later attempt remints that id and changes the plan bytes |
| `[A] REF-STABLE-LOGICAL` | add a new stable logical entry id | rejected because no accepted authority owns that identity, lifecycle, uniqueness, or storage |
| `[A] REF-DERIVED-PHYSICAL` | deterministically derive physical ids from the plan | rejected because it changes accepted physical identity and collision/retry semantics |
| `[A] REF-CALLER-TAGGED` | caller supplies arbitrary reference tag and bytes | rejected because callers could relabel same-plan state as external and evade canonical comparison |

`[A]` REF-EXTERNAL-ONLY is the smallest answer if Boss wants only the current six shapes.
REF-TAGGED-LOCAL is the recommended
answer for the requested complete preimage because it closes the already identified plan-local/later-attempt
hole while preserving the current Action classifier. Authority does not mechanically force
REF-TAGGED-LOCAL over REF-EXTERNAL-ONLY; Boss must choose.

### 3.5 Canonical-body references

| Branch | Candidate | First-principles assessment |
|---|---|---|
| `[C] BODY-REJECT-LOCAL — recommended` | v1 rejects any canonical-body field that refers to an entry newly created in the same plan | preserves byte-exact body invariance across physical-id remint |
| `[A] BODY-HASH-REWRITE` | silently rewrite a body physical id to a local ordinal only for plan hashing | rejected because the digest would no longer cover the exact retained canonical body |
| `[A] BODY-RAW-LOCAL` | keep a same-plan physical id in body bytes | rejected because later-attempt remint and body byte equality cannot both hold |
| `[A] BODY-DOMAIN-V2` | change the v1 canonical body projection | a possible future codec/plan-domain v2, not an allowed implementation detail in v1 |

`[M]` This conflict is dormant in the six admitted shapes. It still must be explicit:
message-role `branchSummary.fromId` is body data, while an entry-level
`branch_summary.fromId` is derived from the typed parent and excluded from body. If a future Action
tries to put a same-plan physical entry id into the message body, v1 must reject. Supporting that shape
requires a separately accepted codec/plan-domain v2 rather than a hidden normalization.

## 4. Recommended exact candidate grammar

`[C]` The symbols in this section are mathematical document notation, not selected source or API
identifiers.

`[C]` Let `U(n)` be the exact 8-byte unsigned big-endian representation of `n`.
Let framing be:

`[C]`

```text
F(NULL)  = 0x00
F(bytes) = 0x01 || U(byte_length(bytes)) || bytes
```

`[C]` A nullable semantic reference is encoded as:

`[C]`

```text
REF(NULL)              = F(NULL)
REF(EXTERNAL, raw)     = F(0x00 || raw)
REF(PLAN_LOCAL, k)     = F(0x01 || U(k))
```

`[C]` `raw` is the exact already-validated identity byte sequence of an
earlier-visible same-Session entry outside this plan. This preparation does not choose that identity's text,
BINARY, length, prefix, or storage grammar. The reference kind is produced by trusted B3 plan construction;
it is never caller-selected or inferred by permissive parsing.

`[C]` The same outer-null byte has a field-specific meaning. For parent and nullable target fields
whose accepted matrix permits root, null is root. For a typed field disabled by the accepted kind/role matrix,
null is disabled. A literal string `root`, an empty present external payload, or a present tagged
payload cannot substitute for null.

`[C]` A present external payload must contain at least one raw identity byte. A plan-local payload
is exactly one tag byte plus eight ordinal bytes and must name `1 <= k < currentOrdinal`. Unknown
tags, local zero, self, future ordinal, out-of-range ordinal, and an outside-plan identity relabeled local
all reject.

`[C]` The exact plan-item payload is:

`[C]`

```text
item =
    F(U(ordinal))
 || REF(parent)
 || F(UTF8(entry_type))
 || F(UTF8(entry_timestamp))
 || F(UTF8(message_role) or NULL)
 || F(UTF8(custom_type) or NULL)
 || REF(leaf_target)
 || REF(label_target)
 || REF(compaction_first_kept)
 || F(canonical_body_bytes)
```

`[C]` Required type, timestamp, ordinal, and body fields always use the non-null arm. Framing can
distinguish a present empty byte sequence from null, but the current canonical-body grammar requires a
nonempty JCS object and rejects empty bytes. The accepted semantic codec and typed-null matrix—not this
framing parser—decide whether a value is allowed, required, or disabled.

`[C]` The complete preimage and digest are:

`[C]`

```text
DOMAIN = ASCII("agent-platform/transcript-action-plan/v1") || 0x00

preimage =
    DOMAIN
 || F(U(item_count))
 || F(item_at_ordinal_1)
 || ...
 || F(item_at_ordinal_item_count)

entry_plan_digest = SHA256(preimage)
```

`[C]` There is no whole-vector length field and no terminator. Count and every item length make
the byte stream complete. The parser must consume exactly count items and exact EOF; it rejects a null item,
truncation, trailing bytes, or unused bytes inside an item frame.

`[C]` Semantic validation precedes hashing and repeats on reopen. Hashing arbitrary syntactically
framed bytes is not classification. In particular, the current Action kind/source/author/count matrix,
typed-null matrix, exact timestamp, exact JCS body, parent/head rule, same-Session reference rule, tool-link
rule, and size limits all remain mandatory.

## 5. Later-attempt and materialization invariants

`[C]` The conceptual first-plan digest input contains reference unions, not current physical ids for
same-plan edges. It is reconstructed from the complete retained first-attempt rows and is not a second
body/plan store. Physical row materialization is a separate operation:

| Case | First attempt | Eligible later attempt | Required plan effect |
|---|---|---|---|
| `[C] root/disabled` | null | null | identical null byte |
| `[C] external` | exact outside-plan raw id | the same exact outside-plan raw id after revalidation | identical external payload |
| `[C] plan-local` | local ordinal `k` resolves to this attempt's physical id at `k` | the same local ordinal resolves to the later attempt's newly minted physical id at `k` | identical local ordinal bytes; physical row reference may differ |
| `[C] body` | exact canonical bytes | byte-identical canonical bytes | any body change rejects |

`[C]` A same-plan identity may not be encoded as external merely because its first attempt already
has a physical spelling. Plan construction knows the complete item set and ordinals before hashing; it
classifies that edge as local. Reopen reconstructs the same union from the exact attempt rows plus ordinal
mapping and rejects external/local aliasing.

`[C]` A later attempt:

1. `[C]` reloads the first complete retained plan and its full rows before allocation;
2. `[C]` preserves count, ordinals, typed discriminators, semantic timestamp, external bytes,
   local target ordinals, and body bytes;
3. `[C]` may change only accepted physical attempt fields, including newly minted physical entry
   ids and physical references that materialize local ordinals;
4. `[C]` recomputes the candidate preimage and full byte-compares it with the first plan;
5. `[C]` separately compares every attempt row, resolves every local ordinal, and proves both
   totality seals; and
6. `[C]` receives no authority from digest equality alone.

`[M]` Under current authority, only the separately eligible navigation retry can cross owners, and
its one/two-entry shapes use root/external references rather than a local edge. REF-TAGGED-LOCAL therefore closes a dormant
codec ambiguity; it does not grant a new retry class or Action shape.

## 6. Exact candidate golden corpus

### 6.1 Fixture boundary

`[C]` The following ASCII fixture ids are document-local raw reference bytes only:
`ext_head_A` and `ext_target_A`. They do not choose a production identity grammar.
Every fixture timestamp is exact UTF-8 `2026-08-20T01:02:03.004Z`.

`[C]` These exact canonical-body bytes are reused from the independently reproduced entry corpus.
In each display line, the label and literal ` = ` delimiter are not body bytes; every byte after that
delimiter is the exact body:

`[C]`

```text
USER = {"content":"hi","timestamp":0}
ASSISTANT = {"api":"openai-responses","content":[{"arguments":{"q":"x"},"id":"call_1","name":"lookup","type":"toolCall"}],"model":"gpt-test","provider":"openai","stopReason":"toolUse","timestamp":1,"usage":{"cacheRead":0,"cacheWrite":0,"cost":{"cacheRead":0,"cacheWrite":0,"input":0,"output":0,"total":0},"input":1,"output":2,"totalTokens":3}}
TOOL_RESULT = {"content":[{"text":"ok","type":"text"}],"isError":false,"timestamp":2,"toolCallId":"call_1","toolName":"lookup"}
LEAF = {}
BRANCH_SUMMARY = {"summary":"back"}
CUSTOM_MESSAGE = {"content":"ui","display":false}
```

`[C]` The exact vector meanings are:

| Vector | Exact ordered items | Boundary |
|---|---|---|
| `[C] G1_INGRESS_ROOT` | one `message:user`; root parent; USER body | current admitted ingress-shape control |
| `[C] G2_STEERING_EXTERNAL` | one `message:user`; external parent `ext_head_A`; USER body | current admitted steering-shape control |
| `[C] G3_RUNTIME_ASSISTANT` | one `message:assistant`; external parent `ext_head_A`; ASSISTANT body | current admitted Runtime-shape control |
| `[C] G4_RUNTIME_TOOL_RESULT` | one `message:toolResult`; external parent `ext_head_A`; TOOL_RESULT body | current admitted Runtime-shape control |
| `[C] G5_NAVIGATION_ROOT_TARGET` | one `leaf`; external current-head parent `ext_head_A`, root leaf target, and LEAF body | current admitted one-entry navigation control; avoids the equal-target no-op branch |
| `[C] G6_NAVIGATION_SUMMARY` | ordinal 1 `leaf` with external parent `ext_head_A` and external leaf target `ext_target_A`; ordinal 2 `branch_summary` with external parent `ext_target_A` and BRANCH_SUMMARY body | current admitted two-entry navigation control |
| `[C] G7_CODEC_LOCAL` | ordinal 1 `message:user` with external parent; ordinal 2 `custom_message` with custom type `panel` and local parent ordinal 1 | codec/reference-only REF-TAGGED-LOCAL control; current Action classifier must reject it |

`[C]` All typed slots not named above are null. G7 proves only the proposed local-reference grammar.
It does not admit `custom_message` to a v1 Action, authorize a new Action kind, or select a producer.

### 6.2 Independent scratch method and exact results

`[M]` Two independent stdin-only scratch implementations were run from the repository root and
created no file:

- `[M]` Node `v24.15.0` used `Buffer`, explicit
  `writeBigUInt64BE`, independent concatenation/parsing, and
  `crypto.createHash("sha256")`; and
- `[M]` Python `3.12.7` used immutable `bytes`,
  `struct.pack(">Q")`, a separately written parser, and `hashlib.sha256`.

`[M]` Neither implementation imported repository source, a package codec, the other implementation,
or a generated file. Both reported a 41-byte domain and byte-identical results:

| Vector | Count | Complete preimage bytes | Item payload bytes | Candidate digest hex |
|---|---:|---:|---:|---|
| `[M] G1_INGRESS_ROOT` | 1 | 190 | 123 | `af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355` |
| `[M] G2_STEERING_EXTERNAL` | 1 | 209 | 142 | `2bd9b357869129753dd9d8e2cb9adda8890cda8a181f92d1142eca35de3efbd8` |
| `[M] G3_RUNTIME_ASSISTANT` | 1 | 515 | 448 | `69c369c5870abec1032033346081cbb38578d0dfbb337eef8d07a2ca382481ff` |
| `[M] G4_RUNTIME_TOOL_RESULT` | 1 | 298 | 231 | `691dba781586e9fb54e3a353d4988cb63a8c5cd19a5b85e9ae56ac0cafd58123` |
| `[M] G5_NAVIGATION_ROOT_TARGET` | 1 | 166 | 99 | `06f81cb83bd0f9ea8ab8213524ff49f256143261797b948e2ee8d0084ec08db5` |
| `[M] G6_NAVIGATION_SUMMARY` | 2 | 323 | 120, 127 | `116fdb455e2b95897af172e8dbf938b8a2a088b15fabffeb925a437676a67dc5` |
| `[M] G7_CODEC_LOCAL` | 2 | 368 | 142, 150 | `f40ca8df61316ae3ab1f01b3663b07e503eceef93741d5d75984e601b9ebf773` |

`[M]` The manifest joined exactly
`name<TAB>count<TAB>preimage_bytes<TAB>comma-separated_item_payload_bytes<TAB>digest<LF>`
in G1-through-G7 order. Both implementations produced manifest SHA-256
`0c1a6cbd7cc9e643e94f6c9b0c7733b9eed58353c8f50a2ec2ca63b2a3893d56`.
That hash is diagnostic evidence over this document-local candidate corpus, not a shared-record or source
manifest.

`[M]` Both implementations produced these exact complete reference encodings:

`[M]`

```text
NULL                 00
EXTERNAL ext_head_A  01000000000000000b006578745f686561645f41
PLAN_LOCAL ordinal 1 010000000000000009010000000000000001
```

`[M]` A metamorphic remint control produced the same G7 local-ordinal digest above regardless of
the physical id chosen for ordinal 1. Encoding that same local edge incorrectly as an external raw id
produced different attempt-specific diagnostics:

`[M]`

```text
PLAN_LOCAL ordinal 1  f40ca8df61316ae3ab1f01b3663b07e503eceef93741d5d75984e601b9ebf773
raw attempt_A_entry_1 ebcb025360d4ead2e39b634850a717d153613e7d7f759d095e47b0138565ddb6
raw attempt_B_entry_1 a9ad5b55036de4aabefa49cb509466109de336165731926a63fc62999488f1e7
```

`[A]` These scratch results make the candidate reproducible; they do not make it accepted or
implemented. A later production annex still needs independently reviewed checked-in bytes and full
entry/body/JCS integration tests.

## 7. Required dual-implementation negative corpus

### 7.1 Executed scratch structural controls

`[M]` The two scratch parsers independently agreed on these exact structural outcomes:

| Id | Mutation | Structural outcome |
|---|---|---|
| `[M] N01` | flip one domain byte | reject `domain` |
| `[M] N02` | change framed count to null | reject count's required 8-byte integer frame |
| `[M] N03` | encode count zero | reject positive count |
| `[M] N04` | truncate final byte | reject truncated plan |
| `[M] N05` | append one trailing byte | reject non-EOF |
| `[M] N06` | reverse G6 items and renumber them 1/2 | structural parser accepts; Action semantic gate must reject wrong shape/order |
| `[M] N07` | encode second ordinal as 3 | reject ordinal mismatch |
| `[M] N08` | local ordinal 2 from item 2 | reject local self-reference |
| `[M] N09` | local ordinal 2 from item 1 | reject local future-reference |
| `[M] N10` | use reference tag `0x02` | reject unknown tag |
| `[M] N11` | use external tag with zero raw bytes | reject empty external payload |
| `[M] N12` | replace USER body with empty bytes | structural parser accepts; body/JCS semantic gate must reject |

`[M]` A separate narrow fixture-semantic evaluator in both languages agreed:

`[M]`

```text
S01_REVERSED_NAV       action-shape
S02_EMPTY_USER_BODY    body-json
S03_CODEC_LOCAL_AS_ACTION action-kind
S04_VALID_NAV          ACCEPT
S05_VALID_USER_BODY    ACCEPT
```

`[M]` The diagnostic manifest joined exactly
`name<TAB>outcome<LF>` in S01-through-S05 order; spacing in the display fence is presentational.
The five-line semantic diagnostic manifest SHA-256 was
`ce42e9931a2fbd456264e25595ce9ad4de3aa116cd574d7b433bd9ddcccefec5`
in both languages. This narrow evaluator is not claimed to be the full accepted JCS/Action oracle.

### 7.2 Confirmation-time complete negative families

`[C]` Whole-SHA confirmation selects the following corpus requirements for two later independent
implementations. Each family requires the exact positive neighbor, one-variable mutation, rejection layer,
and proof that no digest/count-only shortcut succeeds.

| Family | Mandatory cases and required disposition |
|---|---|
| `[C] DOM` | wrong domain byte, missing zero terminator, extra prefix, suffix after final item: reject before semantic use |
| `[C] VEC` | null/zero/wrong count, fewer or more frames than count, null item, item truncation, item trailing bytes, whole-plan trailing bytes: reject |
| `[C] INT` | count/ordinal wrong byte length, little-endian, decimal, variable-length, zero, duplicate, gap, overflow, or position mismatch: reject rather than normalize |
| `[C] FIELD` | omit, append, exchange, or duplicate a field; null a required field; make a disabled field present; substitute null and present-empty: reject at framing or typed semantic gate |
| `[C] ORDER` | reverse G6 without renumbering: ordinal reject; reverse and renumber: Action-shape reject; sort caller input: encoder reject rather than repair |
| `[C] REF-TAG` | unknown tag, empty external, malformed local payload, local zero/self/future/out-of-range, literal `root`, root encoded as empty present value: reject |
| `[C] REF-CANON` | same-plan edge labeled external, outside-plan edge labeled local, external id decoded/re-encoded, cross-Session or not-earlier-visible external: reject |
| `[C] BODY` | invalid UTF-8, non-JCS bytes, wrong kind/role projection, altered body, body digest substituted for body, same-plan physical id inside body: reject |
| `[C] INVARIANT` | change timestamp, discriminator, external reference, local target ordinal, item count/order, or body between attempts: full comparison rejects |
| `[C] REMINT` | change only permitted physical entry ids, owner/sequence, publication, visibility, or database time: plan bytes remain identical but complete row/seal validation still runs |
| `[C] LOCAL-REMINT` | remint ordinal-`k` physical id and resolve a local edge to it: plan bytes remain identical; encode either physical id in the plan: diagnostic digests differ and candidate rejects |
| `[C] CLASSIFIER` | present G7 or any codec-supported but unadmitted variant/role as a current Action: reject before storage |
| `[C] NAVIGATION` | make navigation ordinal 2 point to the new leaf rather than the resolved pre-existing target, add a third item, or add an implicit label: reject |
| `[C] SEAL` | matching digest/count with missing, extra, reordered, mixed-owner, wrong-range, changed-row, post-seal, or partial entry set: reject |
| `[C] REOPEN` | decoder acceptance without raw-body comparison, local-ref reconstruction, exact preimage re-encode, complete row comparison, or both totality seals: reject |

`[C]` Negative tests must assert the exact rejection boundary. A parser-positive semantic negative
such as N06 or N12 is not a false pass if and only if the mandatory semantic gate rejects before DML or
authority use. A production test that calls only the framing parser cannot claim Action or body coverage.

## 8. Owner, evidence, and lifecycle boundary

`[M]` B3 is the semantic owner of Action/Transcript/proof/effect evidence under the accepted
`99ae` carrier. This preparation narrows the digest input; it does not transfer B3 SQL, row
interpretation, source, or failure policy to the joint provider, root, B1, R, PSE, or another owner.

`[C]` The conceptual reference union and exact item vector are construction-private B3 values.
They are session-bound, attempt-bound, non-retainable outside B3 staging/reopen validation, and unavailable
as a generic callback, arbitrary byte encoder, locator, or caller-selected tagged value. These are semantic
constraints, not selected declaration names or API shape.

`[C]` B3's fixed completed/ACTIVE role may verify only its own exact Action, first-plan,
per-attempt, entry, proof, and effect facts. It may return only the already selected session-bound void
assertion behavior. The cross-owner provider may obtain and invoke that sealed role but may not receive
plan items, reference unions, canonical bodies, rows, SQL, digest helpers, or a verdict DTO, and may not
interpret this preimage.

`[C]` Root may construct and transfer the eventual fixed B3 role/factory identity only through the
already selected owner DAG. Root does not construct plan bytes, choose a reference arm, mint an ordinal,
read entries, hash caller input, open a database, or compare a seal.

`[C]` The plan digest is computed only after the complete semantic plan and all canonical bodies are
validated, before any plan-dependent DML. Reopen and eligible replay rederive and full-compare the plan from
retained owner rows. A mismatch is stored corruption/conflict under the accepted B3 operation, not a
provider-carrier failure and never a repair opportunity.

`[A]` This file does not choose whether the eventual codec is expressed as one function, a private
object, an owner role, or an inline fixed operation. It chooses only candidate bytes and invariants. That
declaration/placement fork needs an exact source-owner packet after this semantic choice is accepted.

## 9. What this candidate closes and what remains physical

`[C]` If Boss confirms the whole SHA, this file closes only:

1. `[C]` O1 exact ten-field item order;
2. `[C]` V1 domain/count/framed-item vector grammar;
3. `[C]` I1 u64be representation for length, count, ordinal, and local ordinal;
4. `[C]` REF-TAGGED-LOCAL null/external/local tagged reference grammar and canonical classification;
5. `[C]` BODY-REJECT-LOCAL prohibition on body-contained same-plan physical references in v1;
6. `[C]` exact later-attempt invariance/materialization behavior;
7. `[C]` the G1-G7 candidate goldens and their manifest; and
8. `[C]` the required dual-implementation negative families.

`[A]` The following remain deliberately unselected and cannot be inferred from confirmation:

- `[A]` production source path, contract name, function/class spelling, declaration/property order,
  importer, root construction, source-owner record, source hash, or shared record;
- `[A]` Action, first-plan, per-attempt, entry, proof, effect, or referral DDL/table/column/index/
  trigger/object bytes and counts;
- `[A]` literal SQL, binds, raw projections, decoders, statement count, transaction statements, or
  driver-specific blob handling;
- `[A]` exact physical id grammar, external-reference byte grammar, id minting, or storage type;
- `[A]` a new Action kind, producer, retry class, entry variant, message role, local-edge use case,
  or body projection;
- `[A]` `action_input_digest` preimages/goldens, physical seal preimages, or any other
  hash domain;
- `[A]` exact JCS implementation bytes, traversal counter algorithm, capacity/WAL evidence, or
  checked-in independent oracle;
- `[A]` the B3 role's physical statements, manifest position record, PSE referral arity, or global
  structural predicate; and
- `[A]` production/tests/package changes, Stage evidence, global manifest, initializer, opener,
  product wiring, deployment, or completion credit.

`[A]` REF-TAGGED-LOCAL is a complete representation choice, not evidence that any current admitted Action creates
a local edge. Before the first such Action is proposed, its producer, body projection, relational rule,
retry behavior, physical materialization, and negative corpus require their own accepted exact packet.

## 10. Atomic Boss confirmation surface

`[C]` The recommended confirmation is indivisible:

`[C]`

```text
O1 + V1 + I1 + REF-TAGGED-LOCAL + BODY-REJECT-LOCAL
+ exact grammar in section 4
+ later-attempt rules in section 5
+ G1-G7 goldens in section 6
+ negative families in section 7
+ owner and non-authority boundaries in sections 8-9
```

`[A]` There is no mechanically forced unique selection. The only materially smaller coherent branch
is REF-EXTERNAL-ONLY instead of REF-TAGGED-LOCAL: reject plan-local references entirely in v1. Boss may
choose that minimum-current-shape branch, but doing so does not close the complete-codec blocker and requires
new goldens. No other branch may be silently mixed with the recommendation.

`[C]` A valid confirmation must name this file's exact SHA/LF/byte identity after independent
current-byte review. It accepts research drafting authority only. It does not authorize implementation or
any item listed in section 9.

## 11. Adversarial self-review

`[M]` This preparation was attacked against the five most likely failure modes:

1. `[M] Accidental Action expansion.` G7 is explicitly codec/reference-only; the current four kinds
   and six shapes remain closed, and the negative corpus requires classifier rejection.
2. `[M] Physical-id leakage into invariant bytes.` Physical entry id is absent; local edges use an
   earlier ordinal; external/local aliasing rejects; the remint control demonstrates why raw local ids fail.
3. `[M] Canonical-body contradiction.` v1 explicitly rejects body-contained same-plan physical refs;
   supporting them is a future domain-v2 decision, not silent normalization.
4. `[M] Digest promoted to authority.` Every success path still requires full plan/row comparison,
   complete ordinals/range, both seals, owner predicates, and exact reopen. Count or digest never suffices.
5. `[M] Framing ambiguity or repair.` Count, item, field, integer, tag, exact EOF, and reject-without-
   sorting rules are explicit; structural-positive semantic negatives must fail at the mandatory semantic
   layer before DML.

`[M]` A final provenance scan found no direct or indirect use of the prohibited configured-role
correction chain, no production path/API/SQL/DDL selection, no source/hash/root invention, no compatibility
branch, and no claim that scratch diagnostics are implementation evidence.

## 12. STOPPED ledger

`[M]` Author self-review at freeze:

| Severity | Count | Disposition |
|---|---:|---|
| `[M] P0` | 0 | no authority, corruption, or identity blocker found in the artifact |
| `[M] P1` | 0 | no material contradiction, missing fork, or false closure claim found |
| `[M] P2` | 0 | no local consistency or reproducibility defect found |
| `[M] P3` | 0 | no editorial or hygiene defect found |

`[A]` Boss whole-SHA selection, independent current-byte review, source-owner/API/SQL/DDL choices,
and checked-in dual-oracle implementation remain staging work by design; they are not hidden behind the zero
artifact-defect ledger.

`[M]` **STOPPED.** Do not edit this file after publishing its SHA/LF/byte identity. Any change
requires a new identity, a byte-zero semantic review, and a new Boss confirmation surface.
