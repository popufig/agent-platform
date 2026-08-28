# Final-v12 B1 Session-genesis ten-node fixed-semantics independent-oracle gap preparation

**Status:** `[U] RESEARCH-ONLY FIXED-SEMANTICS ORACLE / NO B1 PHYSICAL OWNER, EXPORT, API, SQL,
ROLE, REOPEN, ROOT, OR SHARED-DIGEST SELECTION / DO NOT IMPLEMENT FROM THIS FILE.`

This preparation isolates the already accepted B1 Session-genesis semantics so a later exact B1 postimage
can be tested without borrowing its expected answers from that postimage. It adds no semantic branch. It
defines one document-local ten-node model, exhaustive presence and cross-splice classifiers, positive
goldens, a negative matrix, and an unknown-`COMMIT` semantic oracle. It deliberately supplies none of the
physical B1 bytes needed to implement those semantics.

The goal is smaller than a B1 design: prove what any future design must accept or reject while leaving every
still-material physical choice open for Boss confirmation.

## 1. Authority snapshot and evidence boundary

Snapshot date: 2026-08-21. All hashes below were recomputed from raw current-worktree bytes before this file
was written.

| Input | SHA-256 | Effect here |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, evidence markers, no implicit compatibility, and adversarial review. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Control-plane ownership and attribution-before-persistence. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Accepted fresh-v12 Session, proof, PSE, publisher, and ownership decisions. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejects partial authority, latest-row inference, nullable-parent shortcuts, repair, and local-green inflation. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Non-conflicting Session genesis, proof, PSE, scope, allocator, audit, and binding-last contract. |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | Workspace generation allocator identity is distinct from the Session execution row and begins at one. |
| prerequisite semantic packet / receipt | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` / `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Boss-accepted U12 one-way R-to-B1 ownership and exact ten-node binding-last order. |
| joint/source-owner completion preparation | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | Current three-record B1 responsibility and missing-byte ledger; explicitly leaves the B1 physical postimage open. |
| mutation/route prerequisite sequencing packet | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | Pinned Package-B inputs, genesis child meanings, fixed reopen semantics, and future fault obligations. |
| Registry/Admin literal-completion packet / receipt | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` / `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | Standing ordered-continuation authority; does not make a working R draft or missing B1 source stable. |

Authority remains core principles -> latest accepted living decision -> non-conflicting live specification ->
falsified exclusions -> accepted research overlays. This file is a research oracle below that chain.

### 1.1 The three pinned Package-B inputs

| Existing input | Raw-source SHA-256 | Lines / bytes | Exact evidence used here |
|---|---|---:|---|
| `skeleton/runtime/src/platform/session-execution-v12-schema.ts` | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | 488 / 18,015 | Fresh PSE local shape and exact proof selectors. |
| `skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts` | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | 333 / 11,572 | Exact Transcript and Workspace genesis-proof shapes. |
| `skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts` | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | 402 / 14,347 | Package-B input identity and a negative boundary: it supplies no Session-genesis node, parent, role, SQL, or classifier fact. |

`[V]` These are existing raw source pins, not new B1 source choices. Their local headers disclaim final
parents, late guards, writers, readers, reopen, and global composition. `[R]` A later B1 owner may import the
pinned interfaces but may not copy their SQL or treat their local green tests as B1 completion.

No current Registry/Admin implementation source hash appears in this file. A working R literal draft is
transient and cannot be promoted into B1 evidence. No B1 source hash, root-inventory hash, 71-record shared
digest, or compatibility identity is computed here.

## 2. Fixed ownership and one-way trust boundary

The already accepted direction is:

```text
R authenticates, authorizes, canonicalizes, and issues one private request capability
  -> R calls one injected private B1 Session-genesis port
  -> B1 consumes that request capability
  -> B1 alone revalidates locked authority and owns every cross-SCC write,
     the transaction, outcome classification, and exact reopen
```

R owns the product Session/Web tables, their table-local guards, public authentication/authorization and
request preparation, and the C/asset parents. R owns no Session-genesis SQL, transaction coordinator, raw
database handle, or B1 classifier. B1 never calls R's public facade and exposes no public Web API. R receives
no B1 connection, statement, transaction, opener, or raw handle.

The reusable issuer/acceptor/port roles and the sole one-use issued request are accepted semantic roles.
Their physical exports, provider-provenance mechanism, factory/property order, lifetime and disposal rules,
branding or token bytes, errors, and source owner remain `[U]`. This file names no B1 API.

## 3. Document-local ten-node oracle

`N0` through `N9` are diagnostic labels only. They are not proposed exports, table aliases, SQL identifiers,
record slots, or production enum values.

| Node | Fixed order | Accepted semantic fact |
|---:|---|---|
| `N0` | completed-operation declaration `O` | Exact completed-operation declaration for the frozen Session-create request. |
| `N1` | actor assertion `A` | Exact verified, current, action-scoped `SESSION_CREATE` assertion correlated to O, Actor, trace, Web scope, Session, and C. |
| `N2` | product Session `S` | Exact immutable product Session birth in `ACTIVE`, correlated to A/O, Actor, trace, Session identity, and C; it is not complete before N9. |
| `N3` | Transcript genesis `T0` | Same-Session version `0`, null committed head, and null publication mutation. |
| `N4` | Workspace genesis `W0` | Same-Session version `0`, null manifest, state `ABSENT`, and null publication mutation. |
| `N5` | fresh PSE `X0` | Same-Session fresh execution row selecting T0/W0 exactly. |
| `N6` | Session-local lazy scope `L0` | The one exact same-Session `SESSION_LAZY` scope in `IDLE` at epoch `0`. |
| `N7` | Workspace allocator `G0` | The one exact same-Session Workspace-generation allocator at `1`. |
| `N8` | audit `E` | Exact `SESSION_CREATED` audit correlated to O/A/S, Actor, trace, Web scope, Session, and C. |
| `N9` | Web binding `F` | Exact Web-to-Session binding, inserted last and accepted only after the complete preceding graph exists. |

The exact committed order is therefore:

```text
N0 O -> N1 A -> N2 S -> N3 T0 -> N4 W0 -> N5 X0
     -> N6 L0 -> N7 G0 -> N8 E -> N9 F last
```

`[V]` The PSE pin fixes X0's local birth shape: `NEW`, no prepared/current route or generation, next route
generation `1`, admission `OPEN`, no current Turn/Admin or lifecycle-reconciliation selector, Transcript
version `0` with null head, Workspace version `0` with null manifest, cwd `/workspace`, environment `{}`,
row version `0`, and authority-database time. Its birth guard requires exact selected same-Session T0 and W0.

`[V]` The proof pin fixes T0 and W0 exactly as stated above and retains them immutably. `[R]` The pinned
ordinary-purpose fragment contributes zero nodes to this graph. It cannot be inferred to define L0, G0,
their parents, or a B1 role merely because it is the third pinned Package-B input.

The physical parent/key declarations for L0 and G0 remain open. This oracle fixes only their accepted
Session-local meaning, initial state/value, position, and correlation.

## 4. Exact presence classifier

For one frozen request, let `p = p0...p9`, where `pi = 1` means the exact expected Ni semantic node is
present and `pi = 0` means it is absent. Bits are written in N0-to-N9 order. An occupant of a relevant target
or conflict domain with wrong native bytes is neither `0` nor `1`; it exits this exact-current-graph
projection and enters the ordered collision/corruption classifier in section 4.3. The future physical selector
and conflict-domain SQL remain unresolved.

The document-local presence classification is exhaustive only after the observation has been projected onto
the exact current-handle nodes:

```text
0000000000 -> CLEAN_PRESTATE
1111111111 -> FULL_PRESENCE_CANDIDATE
every other mask -> STRICT_SUBSET_CORRUPTION
```

`FULL_PRESENCE_CANDIDATE` becomes a complete post-state only after every intrinsic shape and correlation in
section 6 passes. Presence alone never establishes commitment.

There are exactly `2^10 = 1,024` masks:

| Class | Count | Required semantic disposition |
|---|---:|---|
| exact clean pre-state | 1 | Eligible only as exact operation-owned absence; it does not itself authorize retry. |
| exact full-presence candidate | 1 | Accept only if the complete correlation oracle also passes. |
| strict subset | 1,022 | Fatal corruption on durable reopen or unknown-`COMMIT` classification. |

### 4.1 Ordered prefixes are transaction-local, never durable alternatives

The nine nonempty proper ordered prefixes are:

```text
1000000000 1100000000 1110000000 1111000000 1111100000
1111110000 1111111000 1111111100 1111111110
```

They may exist only transiently inside the still-open transaction. A known failure rolls the complete
transaction back to `0000000000`. If any prefix is visible as durable authority after reopen, it is one of
the 1,022 corrupt strict subsets, not a resumable checkpoint. The other 1,013 strict subsets are non-prefix
states and are equally corrupt.

### 4.2 Binding-last partition

Fixing N9 exposes two equal negative halves:

| N9 and predecessors | Count | Disposition |
|---|---:|---|
| `F=1` with at least one of N0-N8 absent | 511 | Corrupt; a binding cannot heal or imply a predecessor. |
| `F=0` with at least one of N0-N8 present | 511 | Corrupt; this includes the nine-node ordered prefix. |
| `F=0` and all N0-N8 absent | 1 | Clean candidate. |
| `F=1` and all N0-N8 present | 1 | Full-presence candidate; correlations still mandatory. |

This is why F is the sole final gate rather than a useful row-existence shortcut.

### 4.3 Global random-id resolution precedes the current-graph projection

The complete classifier order is fixed and mutually exclusive:

1. every current-handle random id and every exact current graph position is clean absent;
2. the exact current-handle graph is complete and internally valid under all section-6 correlations;
3. set 2 did not match, no exact current-handle graph fragment is present, every noncolliding current-handle
   id and exact-current position is clean absent, at least one current-handle random id collides, and every
   colliding id belongs to a complete internally valid foreign graph; or
4. every remaining partial, mixed, impossible, wrong-correlation, or complete-raw-snapshot observation whose
   native storage class/value fails the closed validator.

Set 3 is `ID_COLLISION`, not stored corruption. It discloses no foreign bytes or claims, permits no retry of
the old handle, and requires a newly prepared handle. Set 4 is corruption. The 1,024-mask diagnostic is the
exhaustive truth table for sets 1, 2, and current-graph strict subsets; it deliberately does not encode the
separate foreign-graph lookup needed to distinguish sets 3 and 4.

## 5. Independent diagnostic truth-table golden

The research-only presence preimage has 1,024 LF-terminated UTF-8 lines in ascending binary-mask order.
Each line is exactly:

```text
<ten ASCII bits>|<document-local class><LF>
```

The classes are exactly `CLEAN_PRESTATE`, `STRICT_SUBSET_CORRUPTION`, and
`FULL_PRESENCE_CANDIDATE` as defined in section 4. The resulting audit-only observation is:

```text
lines:              1,024
bytes:             36,853
diagnostic SHA-256: 4fb592ec637dc893bd43094a564b3782001de22612b142e05dbbc5d61026e7fc
```

Independent Node `Buffer`, Python `bytes`, and Ruby binary-string implementations reproduced the same
line count, byte count, hash, and class counts without importing repository production constants or one
another's output.

`[V]` This digest names only the research truth-table encoding. It is not a B1 source hash, SQL hash,
owned-payload hash, root hash, interface-record digest, or shared digest and must never be placed in one of
those fields. A future test must reproduce the literals independently rather than import this file as both
subject and oracle.

## 6. Complete-post-state correlation oracle

Let `graph alpha` be the exact graph described by the frozen request. `1111111111` is complete only when all
of these semantic predicates pass on original native stored values:

1. **Operation/action:** O and A name the same exact operation; A is the exact current verified
   `SESSION_CREATE` authorization for this request.
2. **Attribution:** A, S, E, and F preserve the exact required assertion, Actor, trace, and creation-operation
   correlations. Actor equality does not permit assertion substitution, and assertion equality does not
   permit trace substitution.
3. **Session scope:** S, T0, W0, X0, L0, G0, E, and F use the same exact organization, Agent, and Session
   identity. No globally valid foreign row substitutes for a Session-scoped parent.
4. **Web scope:** O, A, E, and F agree on the exact accepted application, installation, and conversation
   scope and its locked current authorization facts.
5. **Configuration:** A, S, E, and F close over the same exact C identity and accepted raw
   digest boundary; an equivalent-looking or later C is not the same parent.
6. **Transcript genesis:** T0 has the exact N3 genesis shape; X0 selects that exact same-Session version and
   nullable head.
7. **Workspace genesis:** W0 has the exact N4 genesis shape; X0 selects that exact same-Session version and
   nullable manifest.
8. **Fresh execution:** X0 has the exact N5 fresh shape and no foreign owner, route, proof, or lifecycle
   selector.
9. **Local children:** L0 is the exact same-Session `SESSION_LAZY` `IDLE`/epoch-zero child and G0 is the exact
   same-Session allocator-at-one child. Their future physical parent signatures must prove, not assume, this.
10. **Audit and final binding:** E is exactly `SESSION_CREATED` and equals O/A/S on required operation,
    assertion, Actor, trace, Session, Web, and C facts. F equals the frozen Web/Session/O/A/E facts and is
    accepted only after all N0-N8 are exact.

All ten nodes present with any failed predicate is `WRONG_CORRELATION_CORRUPTION`. No normalization,
case folding, latest-row choice, equivalent digest spelling, implicit adoption, or compatibility rule repairs
it. This describes a mixed or wrong-correlated current graph, not a complete internally valid foreign graph
found through a colliding handle-bound random id. The label is document-local and does not choose a production
error enum.

## 7. Cross-splice and wrong-correlation oracle

Construct two independently valid complete graphs, alpha and beta, whose operation, assertion, Actor, trace,
Session, Web scope, and C correlation values are deliberately distinct. For a ten-bit selection mask `q`,
construct the classifier observation by taking Ni from beta when `qi=1` and from alpha when `qi=0`.

- `q=0000000000` is the unmodified alpha positive control.
- `q=1111111111` is the unmodified beta control, not a cross-splice.
- Every one of the other `2^10 - 2 = 1,022` observations is a nontrivial cross-splice and must classify as
  corruption, even though every selected row is individually valid in its source graph and all ten node
  positions are populated.

This fixture may splice read-side observations from two complete databases or two isolated valid graphs; it
does not claim that foreign keys permit a mixed graph to commit. Its purpose is to prove that the classifier
compares value-exact correlations rather than counting rows or accepting independently valid parents.

The research-only cross-splice diagnostic contains masks `0000000001` through `1111111110` in ascending
binary order, each encoded as:

```text
<ten ASCII bits>|CROSS_SPLICE_CORRUPTION<LF>
```

Independent Node, Python, and Ruby implementations reproduced:

```text
lines:              1,022
bytes:             35,770
diagnostic SHA-256: cebb66f952c5a711c87afe122580982c5fbabbeb0fb572bcf8d9e34a44628d63
```

The ten one-node swaps are the minimum named subset of that exhaustive matrix; all ten must fail. This
diagnostic hash has the same non-authoritative restrictions as section 5.

### 7.1 Complete-foreign-collision control

Build one independently valid beta graph whose canonical request and stable claims differ from alpha, but
which deliberately owns at least one alpha handle-bound random id. All rows and reverse bindings needed to
prove beta are complete and internally valid; every other alpha-bound id is either clean absent or, if it
collides, also belongs to a complete internally valid foreign graph. The classifier must return
`ID_COLLISION`, disclose none of beta, reject reuse of alpha's handle, and require a newly prepared handle.

Replacing only one alpha node with a beta node is not this control: that is a mixed current graph and remains
one of the 1,022 corrupt cross-splices. A partial beta graph, two incompatible foreign fragments, or any
colliding id whose owner/reverse graph is incomplete is corruption rather than `ID_COLLISION`.

### 7.2 Ten focused all-present negatives

For every row below, keep all ten positions populated and use a simultaneously valid beta control whenever
a substitution is needed. Required disposition is corruption, not absence, replay, or repair.

| Negative | One independently varied correlation | Required observation |
|---:|---|---|
| `C0` | A names beta's otherwise valid operation rather than O. | All present; O/A operation edge fails. |
| `C1` | A is valid but has the wrong action/current Web authorization for alpha. | All present; authorization edge fails. |
| `C2` | S uses beta's valid creation assertion, Actor, trace, Session, or C fact. | All present; creation edge fails. |
| `C3` | T0 is beta's valid proof or changes version/head/publisher away from exact genesis. | All present; Transcript edge fails. |
| `C4` | W0 is beta's valid proof or changes version/manifest/state/publisher away from exact genesis. | All present; Workspace edge fails. |
| `C5` | X0 is a valid fresh row for beta or selects a different valid proof tuple. | All present; PSE selector edge fails. |
| `C6` | L0 is a valid scope for beta or has the wrong kind/state/epoch. | All present; lazy-scope edge fails. |
| `C7` | G0 is a valid allocator for beta or is not the same-Session initial value one. | All present; allocator edge fails. |
| `C8` | E is a valid `SESSION_CREATED` row for beta or differs on assertion/Actor/trace/C. | All present; audit edge fails. |
| `C9` | F is a valid binding for beta or differs on Web/Session/O/A/E closure. | All present; binding-last edge fails. |

`C0` through `C9` are document-local test labels, not SQL constraint names. A later physical gate must also
test every individual native comparison selected by the exact B1 postimage; this table does not choose its
columns, statements, or errors.

## 8. Golden and negative classification matrix

| Golden | Observation | Expected semantic class |
|---:|---|---|
| `B1P0` | Exact target-owned N0-N9 absence; no target/conflict occupant with wrong bytes. | clean pre-state |
| `B1P1` | `1111111111` plus every section-6 correlation exact. | complete binding-last post-state |
| `B1P2` | `1000000000`. | corrupt strict ordered prefix |
| `B1P3` | `1111111110`, all predecessors exact but F absent. | corrupt binding-missing strict subset |
| `B1P4` | `0000000001`, F present alone. | corrupt predecessor-missing strict subset |
| `B1P5` | `1010101010`. | corrupt non-prefix strict subset |
| `B1P6` | All ten present; exactly N3 comes from beta. | corrupt cross-splice |
| `B1P7` | All ten present; E differs only in trace. | corrupt wrong correlation |
| `B1P8` | All ten present; F is individually valid but names beta's conversation or audit. | corrupt wrong final binding |
| `B1P9` | Expected exact node absent, but its conflict domain contains a partial, mixed, or impossible occupant. | corrupt stored state, never clean absence |
| `B1P10` | No current-graph fragment exists; every noncolliding current id/position is clean absent; at least one handle-bound random id belongs to a complete internally valid foreign graph and every other collision is likewise complete. | `ID_COLLISION`; no foreign disclosure; new handle required |

Additional mandatory negative families are:

1. every one of the 1,022 strict presence subsets;
2. every one of the 1,022 nontrivial alpha/beta node splices;
3. all ten one-node swaps and every focused `C0`-`C9` correlation mutation;
4. each intrinsically malformed genesis fact: wrong assertion action/currentness, non-`ACTIVE` S, non-genesis
   T0/W0, non-fresh X0, non-`SESSION_LAZY` or non-`IDLE`/nonzero L0, non-one G0, wrong audit action, or F not
   last/complete;
5. every valid foreign Session, operation, assertion, Actor, trace, Web scope, C, proof, audit, or binding
   substituted at an exact edge; and
6. any duplicate, impossible, replacement-produced, or raw-obtained target value/shape that the later physical
   schema can expose but the closed native-value validator rejects.

The matrix is semantic. It does not select how many SQL statements implement a node, which statement detects
a negative, or the error bytes returned.

## 9. Known rollback and unknown-`COMMIT` oracle

For a writer admitted from the exact `B1P0` clean pre-state, a known pre-commit or failed-commit rollback must
reopen as exact `B1P0`. It may not preserve an ordered prefix as progress. A collision or corruption observed
before writer admission is not erased by this rollback rule. Reuse of the same request after known rollback
still requires fresh locked currentness, authorization, expiry, prestate, and unconsumed revalidation;
`B1P0` alone is not permission to retry.

After a process/connection loss leaves `COMMIT` outcome unknown, the submitted handle and its frozen
comparison values cannot be reused for a blind second write. On a fresh exact-complete read:

| Reopened observation | Document-local semantic verdict |
|---|---|
| exact `B1P0` clean pre-state | rolled back |
| exact `B1P1` complete binding-last post-state | committed |
| no current fragment, every noncollision clean absent, and complete internally valid foreign collision under at least one handle-bound random id | `ID_COLLISION`; disclose nothing; prepare a new handle |
| any strict subset | corruption |
| all present but cross-spliced or wrong-correlated | corruption |
| partial/mixed occupant, duplicate, impossible shape, or binding not proving every predecessor | corruption |
| complete raw snapshot obtained, but any native storage class/value fails validation | corruption |

These verdict words are prose, not selected B1 result/error/export names. Once one complete raw snapshot has
been obtained, failure of any closed native-value/shape/correlation validation is set-4 corruption. If a
connection, I/O, driver, or fixed-read failure prevents the future classifier from obtaining that complete
snapshot at all, this oracle authorizes no database-state verdict; the document-local outcome remains still
unknown and the operation fails closed. The exact operational result/error bytes for that read failure remain
`[U]`.

The classifier is closure-private and non-disclosing. Only a separately authorized path may decide whether
an exactly rolled-back request is eligible for revalidation and retry. A committed classification proceeds
to the later complete reopen before any Session capability is returned.

## 10. Explicitly unresolved B1 postimage

This preparation intentionally leaves every item below open:

- B1 physical owner module path or paths, raw source preimage, export placement and complete API signatures,
  factory/property order, and source hash;
- exact B1 role/provider provenance, capability/token bytes, lifetime/disposal rules, and production
  composition wiring;
- every locked revalidation, collision scan, INSERT, classifier, and reopen SQL string; statement names and
  order below the accepted ten-node semantic order; bind encodings; native result projections; row-count
  rules; and error/result bytes;
- the physical parent tables, keys, columns, FK timing, and guard ownership for `SESSION_LAZY` L0 and the
  Workspace allocator G0;
- the complete external binding-last guard SQL/source allocation and exact physical collision domains;
- exact known-failure and unknown-`COMMIT` fault-injection points, driver exception mapping, process-kill
  schedule, classifier connection role, raw reopen queries, and completed-reopen bytes;
- B1 direct importers, package owner catalog, production-root reachability, root inventory, root hash, all
  B1 shared-record payloads/digests, and the complete shared-interface digest; and
- any migration, legacy reader/writer, alias, fallback, dual path, or compatibility surface. None is selected
  or authorized here.

The current R implementation remains deliberately unpinned. A later stable R postimage must be accepted on
its own authority before B1 can freeze source/API equality. No physical value may be filled with a transient
R hash, predecessor path, copied SQL, zero hash, placeholder, or this file's diagnostic hashes.

The accepted shared grammar already fixes exactly three B1 shared-record operation labels:
`classifySessionGenesisV12`, `B1SessionGenesisRoleV12`, and `writeSessionGenesisV12`. They are not evidence
that a physical export, API signature, source path, or implementation exists, but they are not reopened by
the unresolved ledger.

## 11. Mandatory later realization gates

A future exact B1 annex must preserve this oracle and add, without deriving expected answers from production
constants:

1. one Boss-confirmed physical owner/export/API postimage and complete raw source freeze;
2. exact locked prestate/authorization queries, all node writes, bind/result/error bytes, binding-last guard,
   classifier, and zero-write completed reopen;
3. both pinned SQLite drivers, required PRAGMAs, original native-value reads, BINARY parent equality, fixed
   columns, qualified main-schema objects, and TEMP/attached/database-list shadow rejection;
4. fault before and after every actual writer statement and at COMMIT dispatch/response, with a writer
   admitted from `B1P0` reopening only `B1P0` after known failure and unknown outcome classifying only exact
   `B1P0`, exact `B1P1`, complete foreign collision, corruption, or still unknown in the accepted order;
5. every section-8 negative, simultaneous-valid alpha/beta controls, process races for operation/assertion/
   Session identity, and no blind retry or result disclosure;
6. exact source-owner/importer/root closure and later B1 record/root/shared-digest assembly only after all
   source bytes are stable; and
7. independent current-byte P0-P3 and mandatory Fable review after the final byte change.

Passing this semantic oracle earns no DDL, writer, role, API, opener, marker, Package-AB, Stage, O12,
deployment, security, or product-completion credit.

## 12. Adversarial self-review

### P0 — authority and trust failures attacked

1. **Dual Session-genesis owner:** R remains authentication/preparation and parent owner; B1 alone owns the
   cross-SCC transaction and reopen, with no callback or raw-handle cycle.
2. **Research prose becomes implementation authority:** status and the unresolved ledger prohibit physical
   exports, path, API, SQL, source, root, or digest claims.
3. **Transient R pin sneaks in:** no current R source hash or working-draft byte is cited.
4. **Compatibility widens authority:** this file defines no migration, alias, fallback, or dual behavior.

Disposition: `P0: 0 known`.

### P1 — integrity and recovery failures attacked

1. **Binding existence substitutes for completeness:** 511 F-present/missing-predecessor masks and C9 reject.
2. **Ordered prefix treated as resumable:** all nine prefixes remain corrupt if durable; known failure requires
   exact all-absent rollback.
3. **All-present row count substitutes for equality:** all 1,022 cross-splices and C0-C9 reject despite ten
   individually populated positions.
4. **Foreign valid node satisfies an edge:** simultaneous alpha/beta controls require exact operation,
   assertion, Actor, trace, Session, Web, C, proof, audit, and binding correlation.
5. **Unknown COMMIT triggers blind retry:** the handle freezes; only exact clean absence or exact complete
   binding-last graph classifies as rolled back/committed; complete foreign collision classifies separately
   as `ID_COLLISION`; every remaining stored state is corruption, and retry remains separately authorized.

Disposition: `P1: 0 known`.

### P2 — exactness and evidence failures attacked

1. **Binary-mask arithmetic drifts:** three independent language families agree on 1,024 total, 1/1/1,022,
   9 prefixes, 1,013 non-prefixes, and the two 511 binding partitions.
2. **Cross-splice sampling misses cases:** the exhaustive 1,022 nontrivial alpha/beta selections supplement
   the ten named one-node swaps.
3. **Diagnostic hash is promoted:** both checksums are explicitly research-only and forbidden from B1/source/
   root/shared fields.
4. **Pinned ordinary input invents B1 semantics:** it is explicitly a zero-node negative boundary.
5. **Local pinned inputs imply global completion:** all three pins retain their own stated local-only limits.

Disposition: `P2: 0 known`.

### P3 — deliberate gaps attacked

Physical B1 exports/owner source, SQL/binds/results/errors, L0/G0 parent signatures, role/provider/lifetime,
fault and reopen bytes, stable R postimage, import/root catalog, B1 record bytes, and root/shared hashes remain
explicitly unresolved. No gap is filled by a default, placeholder, transient hash, or compatibility branch.

Disposition: `P3: 0 findings in this preparation; all deferred items remain explicit non-findings and receive
no completion credit`.

## 13. Preparation verdict and freeze rule

```text
READY FOR INDEPENDENT CURRENT-BYTE REVIEW
FIXED B1 TEN-NODE SEMANTICS AND CLASSIFIER ORACLE ONLY
P0:0 P1:0 P2:0 P3:0
NO B1 EXPORT / NO B1 OWNER PATH / NO SQL / NO API / NO ROLE BYTES
NO L0 OR G0 PHYSICAL PARENT / NO REOPEN BYTES / NO ROOT / NO SHARED DIGEST
DO NOT IMPLEMENT FROM THIS FILE
```

The final raw-file SHA-256, LF line count, and byte count are computed and reported only after the last byte
of this artifact is frozen. They are intentionally not embedded into the artifact, because an in-file hash
of the complete file would be self-referential.
