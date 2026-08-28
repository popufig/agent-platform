# Final-v12 B3 Transcript/Action-plan fixed-semantics independent-oracle and gap preparation

**Status:** `[U] RESEARCH-ONLY FIXED-SEMANTICS ORACLE / GAP PREPARATION — DO NOT IMPLEMENT.`

This artifact isolates the already accepted B3 Transcript codec, Action classification, plan-totality,
producer-attribution, and effect/outbox semantics. It independently reproduces exact
`entry_content_digest` vectors and exercises canonical/raw, graph, limit, and replay negatives. It does not
select or invent a physical B3 relation, table or column layout, DDL, constraint or trigger, SQL statement,
writer/reader/reopen API, installed-pi fork path or source, producer-evidence carrier, effect/broker/provider,
module path, owner source, deployable root, catalog, source/root/shared hash, product route, or compatibility
surface.

The boundary is deliberately asymmetric:

1. the accepted `TranscriptEntryV1` body projection and `entry_content_digest` preimage are complete enough
   to emit exact independent goldens;
2. the Action-kind, ordered-plan, parent/reference/tool-link, two-seal, and digest-not-authority semantics are
   complete enough for a semantic oracle and negative matrix; but
3. the complete `entry_plan_digest` preimage is not frozen. Its domain, ordinal sensitivity, and
   presence/length-framing principles are accepted, while the complete ordered field encoding, integer
   representation, and general cross-attempt representation of plan-local parent/new-entry references are
   not. The last issue is dormant in the six admitted first-day shapes because none makes a later ordinal a
   child of a new control entry, but the first two issues alone prevent an exact current plan preimage.
   Therefore this file emits no final plan hash golden.

That last absence is a blocker, not an invitation to choose a plausible encoding.

Snapshot: 2026-08-21. Existing paths cited below identify evidence inspected in this snapshot. They do not
select a final B3 owner or deployable path.

## 1. Outcome

The narrow result is:

1. **The fixed entry codec is independently reproducible.** Scratch Node, Python, and Ruby encoders with no
   repository imports produced byte-identical JCS bodies, framing lengths, complete digest preimages, and 24
   exact entry-content observations: 17 closed variant/role coverage vectors plus seven absent/null/Unicode/
   negative-zero edge vectors.
2. **Canonical reopen and graph rejection are independently reproducible.** Three implementations agreed on
   fatal UTF-8 plus exact re-encode, native/tagged undefined and sparse-array behavior, the complete six-arm
   first-day Action matrix, order/parent/reference/tool-link cases, byte-exact replay, and fixed numeric
   bounds.
3. **The Action publication surface remains exactly four kinds.** Codec support for 11 entry variants and
   seven message roles does not authorize the other variants or roles to be stored by a first-day Action.
4. **Digest equality remains non-authoritative.** Same-attempt replay requires the complete seal, row set,
   interval, ordinals, and invariant bytes. Cross-owner reuse is only the separately eligible navigation
   branch. Ingress M2 remains zero-DML, steering remains non-replayable across owners, and Runtime output gets
   a new Action.
5. **No final plan digest is claimed.** Two load-bearing plan-preimage choices remain absent from accepted
   authority, so hashing a guessed preimage would create a new decision.
6. **No physical choice is made.** Action/seal/entry/proof DDL, the producer parent and pi fork source, effect
   intent/audit/outbox storage and broker, all operations, and all path/source/root artifacts remain future
   exact-annex work.

## 2. Authority snapshot and precedence

All SHA-256 values in this table were recomputed from raw current-worktree bytes before this artifact was
written. They are snapshot evidence, not future owner-source, root-inventory, record, shared-interface, or
manifest hash selections.

| Input | Current raw SHA-256 | Effect here |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, no unilateral material choice, no compatibility, and adversarial review. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Control-plane ownership, Agent boundary, attribution before persistence, and fail-closed authority. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Accepted Decisions #41, #45, #47, and the later physical-direction revisions. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejects digest-only identity, entry-only attribution, mutable history, partial closure, and local-green inflation. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Live Action, entry codec, stage/finish/abort, pi facade, effect, reopen, and mandatory-gate semantics. |
| `docs/specs/resume-taint-attribution.md` | `08e696cbf10920562a74cf489c60826e0a48cb8b6434081ba51924058c6fa205` | Attribution and resume/taint cutline; no implicit authority transfer. |
| prerequisite semantic packet / receipt | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` / `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Boss-accepted U14 separate first-plan header, per-attempt seal, private pi producer fact, and intent-as-outbox semantics; research drafting only. |
| prerequisite sequencing packet | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | B3 scope, later exact operations, independent oracles, and no local completion credit. |
| shared-interface exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | Four still-unwritten B3 shared-record recommendations; not physical owner/API claims. |
| joint source-owner completion preparation | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | Current B3 path/source/SQL/API/root missing-byte ledger. |

Authority remains core principles -> latest accepted living decision -> non-conflicting live specification ->
falsified exclusions -> exact Boss-accepted research overlay -> later separately confirmed literal annex.
This file is below that chain. It does not revise it.

`[V]` The installed declaration evidence inspected for this snapshot reports
`@earendil-works/pi-agent-core` version `0.80.10` and exposes the exact 11 variants and seven roles below.
The installed declaration/module location is evidence only; it is not selected as the final fork, package,
source owner, or deployable root.

## 3. Fixed semantic inventory

### 3.1 Closed Action surface

The accepted first-day matrix is exactly:

| Action kind | Author and retained source | Exact ordered plan | Round / stable input |
|---|---|---|---|
| `TURN_INGRESS_USER` | ACTOR; exact retained interaction event | exactly one `message:user` | positive round; stable input digest required |
| `TURN_STEERING_USER` | ACTOR; exact retained interaction event | exactly one `message:user` | positive round; stable input digest required |
| `TURN_RUNTIME_OUTPUT` | Session Agent; exact retained Runtime-producer evidence | exactly one `message:assistant` or one `message:toolResult` | positive round; stable input digest absent |
| `ADMIN_TREE_NAVIGATION` | ACTOR; exact retained navigation Request | ordinal 1 `leaf`; ordinal 2 `branch_summary` iff retained caller summary is non-empty | round zero; stable input digest required |

There is no `OTHER`. Explicit `bashExecution`, custom messages, compaction, model/thinking/tool changes,
labels, Session metadata, and all other codec-supported variants fail Action classification until another
kind and source matrix is accepted.

The Action is ownerless, immutable, and retained. It has no owner mutation, publication visibility, or
lifecycle state. Its id contract is `tac_` followed by the unpadded base64url encoding of 16 random bytes,
exactly 22 characters. That accepts an external grammar, not a physical column, CHECK, table, index, or id
factory path.

ACTOR contributors are exactly the origin actor. AGENT Runtime contributors are the byte-sorted,
duplicate-free union of already persisted ACTOR Actions with a complete attempt under the same mutation and
round no greater than the output round. The accepted representation is JCS UTF-8, capped at 256 actor ids and
7,425 bytes under the current actor grammar; overflow rejects. A normalized contributor child remains future
physical work.

### 3.2 Closed `TranscriptEntryV1` and message-role sets

The accepted entry variants are exactly:

```text
message | thinking_level_change | model_change | active_tools_change | compaction |
branch_summary | custom | custom_message | label | session_info | leaf
```

The accepted message roles are exactly:

```text
user | assistant | toolResult | bashExecution | custom | branchSummary | compactionSummary
```

Unknown, aliased, case-varied, or declaration-merged variants, roles, and content discriminators fail before
Action classification or storage.

SQL logically owns these nine typed fields in this digest order:

```text
entry_id
parent_entry_id
entry_type
entry_timestamp
message_role
custom_type
leaf_target_entry_id
label_target_entry_id
compaction_first_kept_entry_id
```

`entry_timestamp` is exact 24-byte canonical UTC-millisecond ISO text. It is semantic/display time, never
lease, mutation order, publication order, or authority-database time.

The typed-null matrix is exact:

| Selected entry | Role | Custom type | Leaf target | Label target | Compaction first-kept |
|---|---|---|---|---|---|
| `message:custom` | `custom` | non-null | null | null | null |
| other allowed `message` | selected non-null role | null | null | null | null |
| entry `custom` / `custom_message` | null | non-null | null | null | null |
| `leaf` | null | null | nullable | null | null |
| `label` | null | null | null | non-null | null |
| `compaction` | null | null | null | null | non-null |
| every other allowed entry | null | null | null | null | null |

Every disabled typed field is null. `custom_type` is 1..128 ASCII bytes.

### 3.3 Exact canonical bodies

`canonical_body_bytes` is JCS/RFC-8785 UTF-8 containing only the remaining fields:

| Entry | Exact body members |
|---|---|
| `message` | selected role body without `role` and, for custom, without `customType` |
| `thinking_level_change` | `{thinkingLevel}` |
| `model_change` | `{provider,modelId}` |
| `active_tools_change` | `{activeToolNames}` |
| `compaction` | `{summary,tokensBefore,details?,fromHook?}` |
| `branch_summary` | `{summary,details?,fromHook?}`; `fromId` is derived |
| `custom` | `{data?}` |
| `custom_message` | `{content,display,details?}` |
| `label` | `{label?}` |
| `session_info` | `{name?}` |
| `leaf` | `{}` |

Message bodies are exact:

| Role | Exact body members |
|---|---|
| `user` | `{content,timestamp}` |
| `assistant` | `{content,api,provider,model,responseModel?,responseId?,diagnostics?,usage,stopReason,errorMessage?,timestamp}` |
| `toolResult` | `{toolCallId,toolName,content,details?,addedToolNames?,isError,timestamp}` |
| `bashExecution` | `{command,output,exitCode?,cancelled,truncated,fullOutputPath?,timestamp,excludeFromContext?}` |
| `custom` | `{content,display,details?,timestamp}` |
| `branchSummary` | `{summary,fromId,timestamp}` |
| `compactionSummary` | `{summary,tokensBefore,timestamp}` |

Known optional enumerable `undefined` normalizes to absent. `null` is distinct. Required-but-undefined pi
fields such as absent `label` and `exitCode` are reconstructed explicitly. Opaque JSON rejects undefined,
holes, accessors, Proxy, symbols, BigInt, non-finite numbers, and lone surrogates. Arrays are dense. `-0`
canonicalizes to `0`. Unicode is not normalized.

### 3.4 Exact accepted limits

```text
MAX_COMPLETE_ENTRY_BYTES = 16,777,216
MAX_TYPED_ENVELOPE_BYTES =     16,384
MAX_CANONICAL_BODY_BYTES = 16,760,832
```

The envelope includes the entry digest domain, typed values, null/presence tags, length prefixes, and body
frame, but not the body payload. The structural caps are depth 64, 100,000 total values/containers, 100,000
total object members plus array elements, 1,024 UTF-8 bytes per object key, 128 ASCII bytes per discriminator,
and nested numeric timestamps that are safe nonnegative integers no greater than
8,640,000,000,000,000.

The cap values are fixed. The current authority does not define whether the root is depth zero or one, nor a
complete counter-increment algorithm for “values/containers.” A production traversal and exact depth/count
boundary vector would choose those missing semantics, so this artifact tests only precomputed counter tuples
against the accepted caps and leaves traversal accounting unresolved.

## 4. Independent-oracle method

Three scratch implementations ran from the repository root and emitted no file:

- Node `v24.15.0`, using `Buffer`, `TextDecoder` with fatal UTF-8 and BOM preservation,
  `crypto.createHash`, explicit UTF-16 key ordering, and explicit `u64be` framing;
- Python `3.12.7`, using raw `bytes`, `struct.pack(">Q")`, `hashlib.sha256`, an independent UTF-16BE key
  sort, and a separate canonical encoder for the integer-only corpus; and
- Ruby `2.6.10`, using binary strings, `pack("Q>")`, `Digest::SHA256`, an independent UTF-16BE key sort,
  and a separate canonical encoder.

No implementation imported a repository source, installed codec, production constant, research vector, or
another implementation. The corpus intentionally uses integers except for the explicit `-0` edge. Full
RFC-8785 IEEE-754 number conformance remains a mandatory later gate rather than an unsupported claim here.

The exact entry digest oracle is:

```text
domain = ASCII("agent-platform/transcript-entry/v1") || 0x00

frame(null)  = 0x00
frame(bytes) = 0x01 || u64be(byte_length) || bytes

preimage = domain
        || frame(entry_id UTF-8)
        || frame(parent_entry_id UTF-8 or null)
        || frame(entry_type UTF-8)
        || frame(entry_timestamp UTF-8)
        || frame(message_role UTF-8 or null)
        || frame(custom_type UTF-8 or null)
        || frame(leaf_target_entry_id UTF-8 or null)
        || frame(label_target_entry_id UTF-8 or null)
        || frame(compaction_first_kept_entry_id UTF-8 or null)
        || frame(canonical_body_bytes)              # always non-null

entry_content_digest = SHA256(preimage)
```

The resulting 32-byte digest is drift evidence only. A later writer/replay/reopen gate must recompute it and
also compare every original typed and body byte.

## 5. Exact entry-content golden corpus

### 5.1 Typed-field fixture convention

The `oracle_*` values below are document-local digest-field literals. They do not claim a final entry-id or
reference grammar.

- `entry_id` is `oracle_` plus the lowercase vector label.
- `parent_entry_id` is null for `M_USER` and `E_BRANCH`; it is `oracle_parent` otherwise.
- every `entry_timestamp` is `2026-08-20T01:02:03.004Z`.
- role/custom-type mappings and typed references are:

| Label | Entry type | Message role | Custom type | One enabled typed reference |
|---|---|---|---|---|
| `M_USER` | `message` | `user` | null | none |
| `M_ASSISTANT` | `message` | `assistant` | null | none |
| `M_TOOL_RESULT` | `message` | `toolResult` | null | none |
| `M_BASH` | `message` | `bashExecution` | null | none |
| `M_CUSTOM` | `message` | `custom` | `notice` | none |
| `M_BRANCH_SUMMARY` | `message` | `branchSummary` | null | none |
| `M_COMPACTION_SUMMARY` | `message` | `compactionSummary` | null | none |
| `E_THINKING` | `thinking_level_change` | null | null | none |
| `E_MODEL` | `model_change` | null | null | none |
| `E_TOOLS` | `active_tools_change` | null | null | none |
| `E_COMPACTION` | `compaction` | null | null | first-kept `oracle_keep` |
| `E_BRANCH` | `branch_summary` | null | null | none; derived `fromId = "root"` |
| `E_CUSTOM` | `custom` | null | `meta` | none |
| `E_CUSTOM_MESSAGE` | `custom_message` | null | `panel` | none |
| `E_LABEL` | `label` | null | null | label target `oracle_target` |
| `E_SESSION` | `session_info` | null | null | none |
| `E_LEAF` | `leaf` | null | null | leaf target `oracle_target` |

All unlisted typed references are null.

The exact canonical body JSON Lines, in frozen vector order, are:

```text
M_USER	{"content":"hi","timestamp":0}
M_ASSISTANT	{"api":"openai-responses","content":[{"arguments":{"q":"x"},"id":"call_1","name":"lookup","type":"toolCall"}],"model":"gpt-test","provider":"openai","stopReason":"toolUse","timestamp":1,"usage":{"cacheRead":0,"cacheWrite":0,"cost":{"cacheRead":0,"cacheWrite":0,"input":0,"output":0,"total":0},"input":1,"output":2,"totalTokens":3}}
M_TOOL_RESULT	{"content":[{"text":"ok","type":"text"}],"isError":false,"timestamp":2,"toolCallId":"call_1","toolName":"lookup"}
M_BASH	{"cancelled":false,"command":"pwd","output":"/w\n","timestamp":3,"truncated":false}
M_CUSTOM	{"content":"notice","display":true,"timestamp":4}
M_BRANCH_SUMMARY	{"fromId":"root","summary":"branch","timestamp":5}
M_COMPACTION_SUMMARY	{"summary":"compact","timestamp":6,"tokensBefore":12}
E_THINKING	{"thinkingLevel":"medium"}
E_MODEL	{"modelId":"gpt-test","provider":"openai"}
E_TOOLS	{"activeToolNames":["lookup","shell"]}
E_COMPACTION	{"summary":"older","tokensBefore":20}
E_BRANCH	{"summary":"back"}
E_CUSTOM	{"data":null}
E_CUSTOM_MESSAGE	{"content":"ui","display":false}
E_LABEL	{}
E_SESSION	{}
E_LEAF	{}
```

The `api`, `provider`, and model strings are inert body-vector literals. They select no deployment provider,
model, client, configuration, or authorization fact.

### 5.2 Frozen lengths and digests

“Envelope” is the complete preimage length excluding the canonical body payload. “Complete” is the entire
digest preimage length, including the body.

| Label | Body bytes | Envelope bytes | Complete bytes | `entry_content_digest` hex |
|---|---:|---:|---:|---|
| `M_USER` | 30 | 133 | 163 | `159096db9d8701501184639c47c2c4416b875d5ea2a71ee5091638fb76d6ed43` |
| `M_ASSISTANT` | 331 | 164 | 495 | `1246795a52b3eebbe43b764d84f4154c0817c17cec1d6b14a7c9e9b46f387bf9` |
| `M_TOOL_RESULT` | 113 | 167 | 280 | `cfb6227d593385d591fa5627880095bd41157da1e65647d72b4c07f034fab96f` |
| `M_BASH` | 83 | 163 | 246 | `af4a7ac402654f0da4cdd546e612fccc4f27df881cfdf8947369ec8a0b1df840` |
| `M_CUSTOM` | 49 | 172 | 221 | `e9cb3ac9179ca0cd06b9e29fe3852b90a8e00701b10e81ec52d94275893e1879` |
| `M_BRANCH_SUMMARY` | 50 | 173 | 223 | `260107423c111b513261d9fdbf0456b811984d4348ce7ddabf2aa325f2dd726c` |
| `M_COMPACTION_SUMMARY` | 53 | 181 | 234 | `a7607fe82bdb5ecce434d721057a1541dc5035cb10f2609dfd8474e06bf3a216` |
| `E_THINKING` | 26 | 160 | 186 | `50ae260a700ace698d8a5b8cd6cea9c1acc907beb39ad9d2afee100a9ea3696a` |
| `E_MODEL` | 42 | 148 | 190 | `6b2733284a0576e0a64e6a789b14c94d9366ef5e60f64cfaf2e6ee809185397f` |
| `E_TOOLS` | 38 | 155 | 193 | `c58d185eb30e67aae5a8999b10f51b059e6913a2850d12229d68667d85abb150` |
| `E_COMPACTION` | 37 | 170 | 207 | `1469cf62dcefb941f60fda2172ccfb4b7e83737c3eafbea044fdc8962a3cf346` |
| `E_BRANCH` | 18 | 130 | 148 | `9c45250c7f87913c135de0079c40a8dcc6c9829faf5f03e32a6ba8239bd49b9d` |
| `E_CUSTOM` | 13 | 155 | 168 | `b1d1b3087129fc4a180398f45a0443b00d00c53ad7141df2a4e95312e850f14d` |
| `E_CUSTOM_MESSAGE` | 32 | 172 | 204 | `b9b1d5c4bc0ca3722b7335ebe72cecdfae186ad80313f86fc3fb5c9196632af0` |
| `E_LABEL` | 2 | 162 | 164 | `d2e8c38e9d18693b805bb286a69f80b5065f700e0160c6e0f85ac33f3f4e769d` |
| `E_SESSION` | 2 | 150 | 152 | `097e32d4dc1d1d087caac64ae787c51194edce10aba6a75c457f93ed346e4c79` |
| `E_LEAF` | 2 | 160 | 162 | `46a2c37d42aba66015d6263614a4acc0ad18b9fd46eefac02e09e90ff29bf444` |

For diagnostic transcription control only, encode each row as
`label TAB body_bytes TAB envelope_bytes TAB complete_bytes TAB digest_hex TAB body LF` in the order above.
The result is exactly 2,416 bytes with SHA-256
`023c90a4c68809d00f141daccf1012644cfd0f5d8422595b9964196edf224504`.
This unnamed checksum is not an Action plan digest, source hash, owner hash, root hash, record hash, shared
digest, or production constant. A future test must recompute the 17 rows rather than trusting this checksum.

### 5.3 Absent, null, Unicode, and negative-zero edge goldens

These use the same typed fields as `M_USER` or `E_CUSTOM` above.

| Probe | Exact canonical body | Bytes | Exact digest hex | Required relation |
|---|---|---:|---|---|
| `U_NFC` | `{"content":"é","timestamp":0}` | 30 | `9d218886c74cbf058a67eb7391d0263b92a626c5b526c9cae7d4547421d19d4c` | canonical and distinct |
| `U_NFD` | `{"content":"é","timestamp":0}` | 31 | `8afe14cd90f1d87f9e77066677ad4eaecc809e36ca1ad3b0f3ffa19932c19a4d` | canonical and distinct; no normalization |
| `C_ABSENT` | `{}` | 2 | `61b49f24a6ca4c32852c9b3c6a3c11e3612f66e7d76c3aa237db589b061bf3cd` | known optional undefined normalizes here |
| `C_NULL` | `{"data":null}` | 13 | `b1d1b3087129fc4a180398f45a0443b00d00c53ad7141df2a4e95312e850f14d` | distinct from absent |
| `C_DENSE_NULL` | `{"data":[null]}` | 15 | `7e27c649434faf539be129220a05e9f843d5023e4f161aabc0331431a12c7675` | dense null element is valid |
| `C_NEGZERO` | `{"data":0}` | 10 | `5e2f8701c2ea0f34edf5fe8bc58a3894ecde3b4765e98569dbbdcd7c16b17d15` | input `-0` canonicalizes to `0` |
| `C_ZERO` | `{"data":0}` | 10 | `5e2f8701c2ea0f34edf5fe8bc58a3894ecde3b4765e98569dbbdcd7c16b17d15` | exact equality with negative-zero canonical form |

## 6. Canonical/raw and JavaScript-shape negative oracle

### 6.1 Raw native-BLOB reopen

The reopen oracle performs this direction only:

```text
original native BLOB bytes
-> fatal UTF-8 decode without silently discarding BOM
-> JSON parse
-> exact closed semantic validation
-> exact JCS reconstruction
-> byte-for-byte comparison with the original BLOB
```

Five positive raw user bodies were accepted: exact ASCII, an exactly escaped newline, NFC content, NFD
content, and an unescaped slash. The following 17 mutations all rejected:

| IDs | Mutation |
|---|---|
| `RAW-N01..04` | insignificant whitespace; member reorder; ASCII `\u0068` escape; trailing newline |
| `RAW-N05..06` | UTF-8 BOM; duplicate `content` key whose last value otherwise matches |
| `RAW-N07..09` | retained numeric spellings `-0`, `0.0`, and `0e0` for timestamp zero |
| `RAW-N10` | escaped slash `\/` where JCS emits `/` |
| `RAW-N11..12` | invalid UTF-8; JSON escape producing a lone high surrogate |
| `RAW-N13..14` | unknown top-level member; nested `role` cross-type pollution |
| `RAW-N15..17` | missing timestamp; null required content; timestamp above 8,640,000,000,000,000 |

A parser accepting duplicate keys is not by itself a failure: exact reconstruction still differs and rejects.
A Node `TextDecoder` with its default BOM behavior can silently remove the BOM before comparison; the scratch
oracle found this and corrected the diagnostic decoder to preserve it. A future implementation may use a
different fatal decoder, but it must compare against the original native BLOB rather than a normalized
string.

### 6.2 Undefined, null, sparse, and opaque values

The Node oracle used native JavaScript values, property descriptors, `util.types.isProxy`, symbol keys,
BigInt, and actual array holes. Python and Ruby independently evaluated the same abstract cases with explicit
`UNDEFINED`, `HOLE`, `ACCESSOR`, `PROXY`, and invalid-number/surrogate sentinels.

Six positives all accepted:

1. omitted custom `data`;
2. enumerable known-optional custom `data: undefined`, normalized to absent;
3. custom `data: null`, retained as null;
4. custom `data: [null]`, retained as a dense array;
5. known-optional custom-message `details: undefined`, normalized to absent; and
6. required-but-undefined bash `exitCode`, omitted canonically and reconstructed explicitly.

Sixteen negatives all rejected:

1. required user `content: undefined`;
2. opaque `{x: undefined}`;
3. dense `[undefined]`;
4. a one-element sparse array;
5. a deleted leading/trailing array slot;
6. an enumerable accessor;
7. a Proxy;
8. a symbol key;
9. a symbol value;
10. BigInt;
11. NaN;
12. Infinity;
13. a lone high surrogate;
14. a lone low surrogate;
15. an unknown top-level custom-entry member; and
16. null for required custom-message `display`.

Only schema-designated optional top-level fields normalize undefined. Encountering undefined inside a
designated opaque subtree or array always rejects.

## 7. Action and ordered-plan semantic oracle

### 7.1 Closed first-day shape/source classification product

The independent classifiers exhaustively evaluated this document-local set of shape/source/round/input
dimensions:

```text
4 Action kinds
* 2 authors (ACTOR | AGENT)
* 4 retained source classes (ingress event | steering event | Runtime-producer | navigation)
* 18 plan shapes (the 17 section-5 classes plus leaf+branch_summary)
* 2 retained-summary states (absent/non-empty)
* 2 round classes (zero/positive)
* 2 stable-input-digest presence states
= 4,608 candidates
```

The source, summary, round, and input labels are oracle dimensions only, not proposed enums, columns, API
parameters, or schemas. Exactly six candidates accepted and 4,602 rejected:

```text
TURN_INGRESS_USER       ACTOR INGRESS_EVENT      M_USER          no-summary POSITIVE input-present
TURN_STEERING_USER      ACTOR STEERING_EVENT     M_USER          no-summary POSITIVE input-present
TURN_RUNTIME_OUTPUT     AGENT RUNTIME_PRODUCER   M_ASSISTANT     no-summary POSITIVE input-absent
TURN_RUNTIME_OUTPUT     AGENT RUNTIME_PRODUCER   M_TOOL_RESULT   no-summary POSITIVE input-absent
ADMIN_TREE_NAVIGATION   ACTOR NAVIGATION         E_LEAF          no-summary ZERO     input-present
ADMIN_TREE_NAVIGATION   ACTOR NAVIGATION         E_LEAF_BRANCH   non-empty ZERO      input-present
```

This product deliberately denies Action authority to the 15 other single-entry codec classes. It does not
freeze the still-open per-kind `action_input_digest` JCS schemas or domains.

### 7.2 Order, parent, reference, and tool-link graph

The graph oracle starts from an earlier-visible same-Session chain containing a user entry, an assistant with
tool call `(tc1, lookup)`, a side branch, and independent foreign-Session entries. It then checks complete
plans in ordinal order:

```text
parent == current replay-derived semantic head
non-null ref == earlier-visible same-Session non-self entry
leaf advances expected semantic head to resolved target, not to the leaf control entry
non-leaf advances expected semantic head to its new entry id
branch_summary.fromId == parent or "root"
branchSummary-message.fromId == "root" or earlier-visible same-Session id
compaction first-kept lies on the parent's ancestor path
toolResult (id, name) resolves together to an earlier retained assistant tool call
```

Six positive controls accepted: root ingress, steering on an existing head, Runtime assistant, Runtime tool
result, navigation to root without summary, and navigation to an earlier target with the exact retained
summary.

The 25 negative dispositions are grouped below. Some combined cases intentionally fail more than one gate;
their count is rejection evidence, not proof of an eventual error-code ordering.

| IDs | Mismatch |
|---|---|
| `GRAPH-N01..04` | reversed navigation entries; ordinal zero; ordinal gap; duplicate ordinal |
| `GRAPH-N05..07` | first parent is not current head; branch parent is leaf control id; branch parent remains old head |
| `GRAPH-N08..10` | leaf target self; future target; foreign-Session target |
| `GRAPH-N11..14` | future label target; compaction first-kept on a side branch; derived branch `fromId` mismatch; message branch `fromId` future |
| `GRAPH-N15..18` | missing tool-call id; correct id/wrong name; future tool call; foreign-Session tool call |
| `GRAPH-N19..21` | unknown role; ingress carrying assistant; Runtime Action carrying two entries |
| `GRAPH-N22..25` | retained-summary/plan mismatch; summary bytes mismatch; foreign-Session staged entry; duplicate entry id |

The later literal gate must add simultaneous-valid controls for each exact failure result once error/result
APIs are selected. This preparation selects no error spelling or precedence.

### 7.3 Accepted plan-totality semantics

Every Action has one separate Action-scoped first-plan header anchored to the first complete physical
attempt. It retains the positive count and plan digest and names that first attempt as the sole retained
source of attempt-invariant bytes; it does not duplicate bodies into another plan-entry store. Every physical
attempt has a separate immutable seal over its exact Action/owner, positive count, complete Action ordinals,
same digest, complete byte-exact plan, and contiguous owner mutation-sequence interval.

The first attempt closes the Action header and its attempt seal only after all entries exist. Later eligible
attempts reload the first complete attempt and compare every invariant byte. No entry attaches after its
applicable seal. Root `next_sequence` advances only for the exact sealed interval in the same transaction.
Count, digest, or a seal row alone never establishes completeness.

Attempt-invariant facts include ordinal, typed discriminators and references, exact semantic entry timestamp,
and canonical body. They exclude physical entry id, owner mutation, mutation sequence, visibility,
publication version, and authority-database times.

### 7.4 Why no `entry_plan_digest` hash appears here

The accepted plan domain is:

```text
ASCII("agent-platform/transcript-action-plan/v1") || 0x00
```

The authority also fixes ordinal-sensitive equality and requires explicit presence tags and length framing
for count, ordinal, and every nullable/non-null template field. It does **not** yet fix:

1. the complete ordered list of plan fields and vector/item framing;
2. the byte representation of count and ordinal inside their frames;
3. whether and how parent/reference values distinguish root, an earlier committed physical entry, and an
   entry created inside this plan; or
4. how a plan-local parent/reference is represented invariantly when an eligible later attempt must mint new
   physical entry ids.

The last two choices are dormant in the six admitted first-day shapes: each Action has one entry except
navigation, and navigation's optional branch-summary parent is the resolved pre-existing target rather than
the new leaf control entry. They still need a decision before any broader codec-supported plan could use a
new same-plan parent. More importantly for the current six shapes, the accepted text does not specify the
count/ordinal byte representation or complete vector/item and field order. Multiple plausible encodings
satisfy the current prose and produce different preimages. Therefore:

```text
final entry_plan_digest preimage: [U]
final entry_plan_digest golden:   WITHHELD
```

This is the principal semantic blocker found by this preparation. It requires an exact Boss-confirmed annex,
not an implementer default. The same rule withholds `action_input_digest` goldens because each kind's closed
schema and domain bytes remain explicitly `[U]`.

## 8. Exact bound oracle

Three independent bound evaluators agreed on 11 positive and 15 negative dispositions.

### 8.1 Complete/body/envelope arithmetic

The exact predicate over already computed byte counts is:

```text
body <= 16,760,832
AND envelope <= 16,384
AND body + envelope <= 16,777,216
```

Eight numeric tuples exercised the maxima: four valid boundary/interior tuples and four single/combined
overflow tuples. All dispositions matched. Because the two component maxima sum exactly to the complete
maximum, no tuple within both component maxima can exceed the complete maximum; the complete check remains
mandatory defense against a changed or incorrectly computed component budget.

An actual custom body with `data` equal to an ASCII string of 16,760,821 characters encodes as exactly
16,760,832 bytes:

```text
{"data":"<16,760,821 x characters>"}
```

One more character yields 16,760,833 bytes and rejects. This proves the canonical-body boundary only. It is
not SQLite/WAL/Postgres/capacity evidence and does not assert that an unresolved final typed-id envelope can
reach exactly 16,384 bytes.

### 8.2 Key, discriminator, timestamp, and precomputed counters

| Boundary | Positive controls | Negative controls |
|---|---|---|
| object key | 512 `é` = 1,024 UTF-8 bytes | 513 `é` = 1,026 bytes |
| discriminator/custom type | one ASCII byte; 128 ASCII bytes | empty; 129 ASCII bytes; non-ASCII |
| nested numeric timestamp | zero; 8,640,000,000,000,000 | negative; max+1; non-integer |
| precomputed structure counters | `(depth=64, values=100000, members=100000)` | each counter independently one above its cap |

The counter tuple does not decide how a traversal derives those three numbers. That algorithm and its exact
root-depth convention remain in the unresolved ledger.

## 9. Digest-only replay negative oracle

The replay evaluator treats these facts as independently necessary:

```text
digest equality
count equality
complete retained row set
contiguous/equal Action ordinals
byte-equal attempt-invariant fields
complete applicable seal
exact contiguous sequence interval
```

Same-owner exact replay is read-only. A different owner may reuse only a navigation Action when every earlier
attempt is fully aborted, no attempt committed, the exact retry outcome is eligible, and the retained
version/physical-head/semantic-leaf base is unchanged. It copies the complete first plan and receives a new
attempt seal/range. Ingress M2 is zero-DML until a separately accepted dispatch/effect fence exists;
steering is not cross-owner replayable; Runtime creates a new Action.

Two positive controls accepted: exact same-owner read-only replay and an exact eligible cross-owner
navigation copy. Sixteen negatives rejected:

| IDs | Mutation |
|---|---|
| `REPLAY-N01..08` | digest equal but invariant bytes differ; missing row; stored digest differs; count differs; ordinal differs; another invariant-field change; interval differs; seal missing |
| `REPLAY-N09..11` | exact cross-owner ingress; steering; Runtime output |
| `REPLAY-N12..15` | navigation prior attempt not fully aborted; committed attempt exists; base changed; terminal outcome not retry-eligible |
| `REPLAY-N16` | digest/count/seal supplied while the retained set is partial |

An exact digest collision or a deliberately substituted stored digest still cannot authorize changed bytes.
The resulting disposition is conflict or corruption according to the future operation context; this file
does not select an API error taxonomy.

## 10. Installed-pi and Runtime-producer cutline

The installed 0.80.10 declarations confirm the 11 variants, seven roles, exact message body structures, and
the required-but-undefined `label`/`exitCode` shapes used above. This does not prove the final private fork.

The accepted semantic seam changes only `handleAgentEvent`:

1. immediately before prompt, trusted dispatcher state starts at round zero;
2. each `turn_start` increments the trusted round exactly once before any message append in that round;
3. only the `message_end` call to `session.appendMessage(event.message)` is wrapped in a private single-use
   frame;
4. the frame contains an unforgeable object-identity token, exact message object, pre-call canonical snapshot,
   positive round, single-use state, and exact trusted dispatcher context;
5. storage consumes it once and rejects missing, reused, wrong-object, mutated-snapshot, detached, or
   wrong-dispatcher frames before DML; and
6. the Action-staging transaction mints one narrow retained Runtime-producer evidence parent only after that
   consumption.

Role, author strings, stack inspection, ambient context, service namespace, service-principal seed, mutation
service text, and Turn-level attribution bags are not producer evidence. Raw Harness, Session, storage,
subscriber, hook, model, tool, provider, and execution-environment capabilities do not escape the private
facade.

The exact fork package/module/path, patch source, source owner, private token/frame type, dispatcher API,
retained producer relation, columns, guards, writer, installation/pinning mechanism, importer closure, and
deployable root remain unresolved. This artifact selects none of them.

## 11. Effect intent, audit, and outbox cutline

The accepted semantic branch is:

```text
one retained effect intent == transactional outbox authority
separate append-only audit == broker/provider observation history
```

For deferred effects, trusted work creates a retained `PENDING` intent under the current Turn. Finish may
move only eligible deferred intents `PENDING -> DISPATCHABLE` in the same transaction as Transcript,
Workspace/context, proof, PSE, and Turn publication. A trusted broker dispatches only dispatchable intent.
Where supported, the stable effect id is the provider idempotency key.

For synchronous effects, intent precedes dispatch, current authority is revalidated immediately before
dispatch, and finish requires an allowed terminal or explicit `UNKNOWN` audit state. Abort makes only
undispatched owned pending intent nondispatchable. It never deletes intent/audit history, fabricates a
provider result, or cancels an already committed dispatchable intent. Late provider outcomes remain
append-only audit and cannot mutate current Transcript/Workspace state.

There is no third queue authority, synchronous-only shortcut, generic exactly-once claim, or M2 enablement.
The exact effect identity, logical operation vocabulary, physical state spelling, request/result/audit
codecs and domains, intent/audit relations, columns, keys, guards, broker claims, audit order, provider
mapping, idempotency support, credentials/egress boundary, APIs, SQL, and reopen reconciliation remain
unresolved.

## 12. Fail-closed physical and source-choice ledger

Every row below is required later and deliberately absent here. An empty value, zero hash, prose token,
current preview path, guessed SQL, normalized equivalent, copied source digest, or plausible placeholder does
not close a row.

| Closure area | Fixed semantic boundary | Still unresolved; no selection here |
|---|---|---|
| Action identity/source | Ownerless retained Action; exact four kinds; `tac_` external grammar; source/author/round/contributor matrix. | Physical relation/table name and split, full columns/order/affinities/collations/defaults, keys/FKs, id CHECK/factory, source-parent joins, immutability/retention/no-replace guards, object count, indexes, DDL and SQL. |
| First-plan header | One separate retained Action-scoped header anchored to the first complete physical attempt; no duplicated body store. | Relation/table/column names, exact key and first-attempt selector, count/digest carrier, reverse edge/timing, attach-after-seal guard, statement order, object inventory, DDL/SQL. |
| Per-attempt seal | One immutable seal per exact Session/Action/owner; complete ordinals, bytes, count/digest, interval and root advance. | Relation/table/column names/order, key/FKs, interval fields, entry-to-future-seal direction, allocator guards, conflict domains, trigger names/bodies, statement order, DDL/SQL. |
| Transcript entries | Ordinary STRICT named-rowid behavior, four logical uniqueness interfaces, typed/body/digest semantics and visibility transitions. | Exact full physical column order and names, affinities/collations/defaults, ID/ref bounds and grammars, partial-key implementation, every CHECK/FK/timing/index, no-replace/immutable/retained/publication/abort trigger inventory and SQL, object count. |
| Proof/selector publication | Complete sealed attempts publish through immutable proof and selected PSE version; physical proof head differs from semantic leaf. | B3-owned proof-birth, selector-reverse, selected-candidate, Action/source and entry-publication guards; exact columns/keys/trigger SQL, writer order, imported-ledger integration, unknown-COMMIT classifier. |
| Codec owner | Exact 11/7 JCS codec, raw native-BLOB reopen, limits and entry-content digest. | Sole module/source owner, exports and capability boundary, parser/JCS implementation, full IEEE-754 oracle, traversal depth/count algorithm, exact error results, reader/reconstructor path, source/importer closure. |
| Plan digest | Domain, ordinal sensitivity, attempt-invariant semantic set, presence/length framing. | Complete ordered preimage, count/ordinal byte representation, vector/item framing, root/external/plan-local reference representation, final independent plan hashes. |
| Action input/contributors | Input required for interaction/navigation and absent for Runtime; contributors bounded canonical JCS. | Per-kind closed input schemas/domain bytes/goldens, retained exact-byte carrier/reader, contributor normalized child if any, physical search/FK strategy, writer/reopen implementation. |
| Interaction/navigation source links | Retained exact sources; navigation one/two-entry mapping and unchanged-base retry. | Final physical source/binding/result relation links consumed by B3, exact retryable-infrastructure abort spelling, physical late guards, B3 bind/result types, SQL/API integration. |
| Runtime producer | Only exact consumed private frame mints retained evidence; namespace/role is not proof. | Producer relation name/schema/columns/order/keys/FKs/guards, evidence id and lifetime, writer, exact link to Action/attempt/mutation, reopen behavior. |
| Installed pi | One-method semantic fork, private single-use frame, exact round behavior and facade states. | Fork package/module/path/source/patch owner, package pin and build/install mechanism, token/frame/dispatcher interfaces, storage consumption API, detached-child revocation implementation, source/importer/root hashes. |
| Effect intent/outbox | One retained intent is outbox; finish/abort transitions and no M2 widening. | Physical relation/table and complete columns/order/keys/guards, effect id grammar, request codec/domain/bounds, state spellings, ownership/source links, writer/claim/finish/abort SQL and APIs. |
| Effect audit/broker | Separate append-only attempt and terminal/late/unknown history; honest remote uncertainty. | Audit relation/schema/order/id, payload/result codecs/domains, broker claim/fence protocol, provider/idempotency mappings, credentials/egress, dispatch/reconcile APIs, guards/SQL/readers/reopen. |
| Operations | Stage, same-attempt replay, eligible navigation copy, committed/mutation-visible readers, finish, navigation finalization, abort, and full reconstruction semantics. | Exact exported operation names/signatures, capability types, bind/result/error taxonomies, SQL and lock/statement order, fault/unknown-COMMIT classifiers, fixed readers and reopen code. Names in living specs/shared drafts remain semantic or research labels, not selected APIs. |
| Paths and sources | B3 eventually owns four shared records and participates in coupled Package AB review. | Every B3 module path, raw owner source, export/operation postimage, owner/importer/root set, source hash, owned payload/record/root/shared hash, canonical root catalog, global manifest, derived source, support artifacts. |
| Deployment/product | No raw capability or historical owner remains deployable; exact reopen precedes use. | Final deployable-root allowlist, composition and factory wiring, initializer/opener/worker roots, package launchers, HTTP/UI/CLI/product routes, marker/global publication integration, capacity evidence. |
| Compatibility | Fresh-v12 only. | Nothing: no migration, alias, dual reader/writer, fallback, repair, predecessor schema/domain, or compatibility API is authorized. |

The ledger ends the design work. This preparation does not rank candidates, suggest paths/tables/names, or
write pseudo-DDL for any unresolved row.

## 13. Mandatory later exact-annex and RED-first evidence

A later B3 literal annex must, without widening this preparation, supply at least:

1. an exact Boss-confirmed plan preimage including count/ordinal encoding and invariant plan-local reference
   representation, followed by independent Node plus non-Node goldens and collision/substitution negatives;
2. exact per-kind Action-input schemas/domains/bytes and contributor vectors;
3. complete Action/header/attempt/entry/effect/audit DDL and object install order, every physical column and
   key, immediate/deferred edge, trigger SQL, conflict domain, and normalized installed assertion;
4. exact producer-evidence and installed-pi fork source, private frame API, capability closure, package pin,
   wrong-object/reuse/mutation/detached-child/wrong-dispatcher negatives, and real-Harness round/queue tests;
5. exact effect request/result/audit codecs, intent/outbox and broker APIs, deferred/synchronous/late/UNKNOWN
   matrices, provider-limit documentation, and proof that ordinary effect authority does not enable M2;
6. fixed stage/replay/read/finish/navigation/abort/reconstruct operations with exact binds/results/errors,
   raw native-BLOB readers, fatal decode, semantic replay, both seals, complete intervals and zero repair;
7. both pinned SQLite drivers, recursive triggers ON/OFF history attacks, TEMP/attached/shadow checks,
   statement/COMMIT fault injection, concurrent Action/range/proof/effect races, and unknown-COMMIT exact
   pre/post/corruption classification;
8. 16-MiB row/WAL/backup and production-shaped Postgres capacity evidence, not just the pure bound oracle;
9. exact owner/importer/deployable-root closure and all four complete B3 shared records only after real source
   bytes exist; and
10. current-byte aggregate, typecheck, independent P0-P3, mandatory Fable, and zero skip/todo review after
    the last byte changes.

Passing this research oracle earns no DDL, writer, reader, reopen, effect, installed-pi, Package-AB, root,
shared-digest, marker, Stage 04, O12, deployment, security, or product credit.

## 14. Executed evidence and frozen counts

All scratch processes exited zero. Logical cases are counted once, not multiplied by three runtimes.

| Corpus | Positive | Negative | Node | Python | Ruby | Honest boundary |
|---|---:|---:|---|---|---|---|
| 17 variant/role body+entry digests | 17 | 0 | exact | exact | exact | Exact accepted entry-content formula over document-local typed literals. |
| absent/null/Unicode/negative-zero edge goldens | 7 | 0 | exact | exact | exact | Canonical/body digest edges only. |
| raw native-BLOB reopen | 5 | 17 | all expected | all expected | all expected | Pure fatal-decode/semantic/re-encode oracle; no database reader. |
| undefined/sparse/opaque graphs | 6 | 16 | native JS | tagged AST | tagged AST | Same semantic dispositions; only Node exercised native JS descriptors/holes/Proxy. |
| Action classification cross-product | 6 | 4,602 | all expected | all expected | all expected | Fixed first-day semantic surface only. |
| order/parent/reference/tool-link graph | 6 | 25 | all expected | all expected | all expected | In-memory graph; no retained database/proof integration. |
| digest-only replay | 2 | 16 | all expected | all expected | all expected | Semantic equality/eligibility only; no operation API or transaction. |
| exact bound probes | 11 | 15 | all expected | all expected | all expected | Precomputed counters and byte arithmetic; no traversal convention or capacity claim. |
| **Total** | **60** | **4,691** | **all expected** | **all expected** | **all expected** | **Research corpus only.** |

The 17-line entry manifest is 2,416 bytes with the diagnostic checksum in §5.2. All three encoders matched
every individual body byte length, envelope length, complete preimage length, and content digest. Node and
Python independently matched the diagnostic manifest checksum; Ruby matched every constituent row.

No production import cross-check was run because no accepted final B3 codec owner exists. Comparing against a
predecessor implementation would risk promoting it into authority.

## 15. Frozen readiness findings and adversarial self-review

### 15.1 Implementation-readiness severity ledger

These counts are frozen for this artifact. They are unresolved blockers/gaps, not decisions silently made by
the oracle.

| Severity | Count | Frozen findings |
|---|---:|---|
| P0 | 7 | complete plan field/vector/count/ordinal preimage absent; Action-input schemas/domains absent; physical Action/two-seal/entry/proof DDL and guards absent; retained producer parent and final pi fork absent; effect intent/audit/outbox and broker absent; fixed operations/readers/reopen absent; owner path/source/root/shared closure absent |
| P1 | 6 | entry-id/ref grammar and traversal accounting incomplete; exhaustive installed-pi nested codec/error closure absent; exact navigation retryable-infrastructure outcome absent; effect request/result/audit/provider mapping absent; proof/selector/unknown-COMMIT physical integration absent; dual-driver/race/crash/capacity evidence absent |
| P2 | 5 | Node default BOM stripping is a trap; duplicate/noncanonical number acceptance requires original-byte re-encode; this integer corpus is not full RFC-8785 float evidence; native Proxy/accessor/sparse rejection still needs selected-runtime integration; 16-MiB arithmetic is not storage/WAL capacity evidence |
| P3 | 2 | authority line coordinates and installed declarations may drift; scratch oracle source is intentionally ephemeral and must become independent checked-in tests only after literal choices |

No readiness severity is waived. P0/P1 items require exact future choices and bytes; P2/P3 items require
explicit disposition and evidence in the same later contract.

### 15.2 Attack of this artifact

Before freeze, this artifact was attacked on the most likely failure modes:

1. **Invent a plan hash from partial prose.** The attack found missing integer/field/reference representation.
   All final plan preimages and hashes were removed and the gap was promoted to P0.
2. **Let codec support widen Action authority.** The 4,608-case product accepts exactly six shapes and rejects
   all other codec classes.
3. **Treat a digest or seal as replay authority.** The replay corpus changes invariant bytes under an equal
   digest and supplies digest/count/seal with a partial set; both reject.
4. **Promote installed paths, pi bytes, or provider literals.** Installed declarations and body literals are
   labeled diagnostic evidence; every physical fork/provider/path/source choice remains in §12.
5. **Sell pure-oracle green as implementation closure.** §12 and §13 retain every DDL, writer, reader,
   reopen, effect, source/root, race, crash, and capacity gate with zero completion credit.

After those corrections, unresolved **artifact-integrity** findings are
`P0=0, P1=0, P2=0, P3=0`. This does not change the nonzero implementation-readiness ledger.

## 16. Preparation verdict and freeze boundary

```text
READY FOR INDEPENDENT CURRENT-BYTE REVIEW
FIXED B3 ENTRY-CONTENT + ACTION/PLAN SEMANTICS ONLY
60 POSITIVE / 4,691 NEGATIVE LOGICAL CASES
IMPLEMENTATION READINESS: P0:7 P1:6 P2:5 P3:2
ARTIFACT INTEGRITY:     P0:0 P1:0 P2:0 P3:0
NO FINAL PLAN HASH / NO ACTION-INPUT HASH
NO PHYSICAL DDL / NO SQL / NO API / NO PI FORK / NO EFFECT BROKER
NO OWNER PATH / NO SOURCE HASH / NO ROOT / NO SHARED DIGEST
NO COMPATIBILITY
DO NOT IMPLEMENT FROM THIS FILE
```

The exact entry bodies, typed fixture convention, content-digest outputs, lengths, vector counts, and P0-P3
ledgers in this file are frozen research evidence. The file's raw SHA-256, LF line count, and byte count are
reported externally after the final write to avoid a self-referential embedded hash.
