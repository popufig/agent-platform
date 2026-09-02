# Stage-order dependency-cycle correction confirmation packet

- **Prepared:** 2026-09-02
- **Branch / implementation HEAD:** `feat/assistant-ui-agent-messaging` /
  `96c58ca27f76a09da3f522cdd62cf1cf167eb092`
- **Implementation tree:** `b3e1a1d04512693dfe3b7b9a758615244498c696`
- **Status:** `[C] REVIEW CANDIDATE / NO RECEIPT / NO IMPLEMENTATION AUTHORITY`
- **Compatibility:** none; no alias, migration, fallback, legacy reader, dual path or placeholder is selected

This packet corrects a dependency cycle in the current execution-stage plan. It is a planning and authority-
ordering candidate only. Review PASS, prose approval, a partial identifier, a short hash, or the existence of
this file does not select it. Only Boss's explicit confirmation of this file's complete final SHA-256 selects
the indivisible tuple in section 5. Until then, the current accepted Stage plan remains the authority and no
production, test, package, manifest, root, digest, decision or spec byte is authorized by this packet.

## 1. First-principles problem

A Stage must end in one executable, falsifiable capability whose inputs already exist. The current Stage 1
does not meet that rule. It asks for exact global-classifier declarations before the physical owner evidence
needed to enumerate those declarations exists:

```text
current Stage 1
  -> exhaustive ACTIVE physical manifest
     -> exact B1/B2/B3/A/P owner and reverse-position bytes
  -> F15 referral arity and R final-join surface
     -> exhaustive ACTIVE physical manifest
  -> atomic F18 source/path/value/import vector
     -> every owner-local source and construction-factory path
  -> exact PI-A-R plus configured static-dispatch declarations
     -> F15 final-join surface and complete F18

but current execution order places
  A/P physical owner bytes in Stage 3
  B1/B2/B3 physical owner bytes in Stage 4
```

Calling the eleven-route semantic lower bound an “exhaustive physical manifest” would hide the dependency;
it would not satisfy it. Guessing F15 arity, an owner source path, a root hash, or a B2 reverse-parent
signature would create a false postimage. The correction therefore moves only the global joint-provider /
classifier closure after its physical inputs while keeping the R-local owner slice first.

## 2. Exact current inputs

| Input | Repository-relative path | SHA-256 | LF / bytes | Current role |
|---|---|---|---:|---|
| execution-stage plan | `docs/implementation-stage-execution-plan.md` | `678d6dad5e9e6d6678c23c57ac475027f0d9b4bb8c8398d1ab484230c81d6611` | 567 / 31,531 | current accepted Stage 0–15 ordering; contains the cycle corrected here |
| remaining implementation plan | `docs/remaining-implementation-plan.md` | `ffbfbe97bc5a12a846706910200c827746e4ddebfa94fbe3f8b6ca50eba9df4b` | 613 / 48,687 | current detailed work inventory |
| remaining-plan handoff | `docs/remaining-plan-handoff.md` | `25070d2c0d253c11e4711c4804e1dea6773eb8ee5b85f911ee0750eed448e826` | 998 / 77,275 | current transition evidence and retained gates |
| accepted D0 packet | `docs/research/final-v12-r-configured-classifier-static-dispatch-topology-confirmation-packet-20260901.md` | `a16ebb21fc1dc968602e60f964a9e39d99ea7fc9adebe3808bb537308f61fd91` | 414 / 33,307 | selected S01–S12 topology and old research continuation |
| D0 acceptance receipt | `docs/research/final-v12-r-configured-classifier-static-dispatch-topology-acceptance-receipt-20260902.md` | `962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d` | 61 / 3,355 | Boss's exact D0 selection |
| ACTIVE manifest lower-bound audit | `docs/research/final-v12-active-registry-operation-contribution-manifest-lower-bound-audit.md` | `08f5b13f670aab586ff0437d26b8a03c5987f786121422a76616a105abc7e015` | 345 / 33,344 | eleven-route semantic lower bound; physical closure explicitly stopped |
| owner-contract choice preparation | `docs/research/final-v12-joint-provider-owner-contract-physical-postimage-choice-preparation.md` | `f3b7b975c69ac8fe51a5aeedb9b898fe1ebfbb5e23df806ec85a169d77073437` | 969 / 78,001 | F01–F18 dependency and owner-source constraints |
| accepted B0 PI-A-R packet | `docs/research/final-v12-r-pi-a-r-outer-factory-provenance-confirmation-packet.md` | `e7268ec6f40ba28911f1549178bafea18d20bb49f067cabfd918d529d2dbf50e` | 452 / 32,985 | exact prerequisite order and F18 atomicity |
| accepted R literal-completion choice | `docs/research/successor-registry-admin-literal-completion-choice-packet.md` | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | 1,351 / 82,844 | full raw-postimage annex shape and R-local surface |
| R literal-completion receipt | `docs/research/successor-registry-admin-literal-completion-choice-acceptance-receipt.md` | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | 69 / 3,791 | accepted one-annex boundary superseded only as stated in SO03 |
| B2 fixed-semantics oracle | `docs/research/final-v12-b2-assertion-consumption-fixed-semantics-oracle-preparation.md` | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | 592 / 33,331 | five semantic records, eleven columns and four consumer arms; no physical bytes |
| accepted physical/root prerequisite | `docs/research/final-v12-physical-source-b3-root-prerequisite-confirmation-packet.md` | `80f261cd98c0da1bbd92284ddf739bbdb07b8b485a4527bfc1847c34db2665c6` | 569 / 35,039 | accepted physical-source/B3/root prerequisites |
| root catalog/post-D preparation | `docs/research/final-v12-root-catalog-gate-and-red-postimage-choice-preparation.md` | `c35fdd92dce27bd4d97eb190f51dc3e1b99e01c7ef9483e00f707af6887f55bc` | 358 / 21,961 | `[A]` research-only candidate; diagnostic dependency order and unresolved RG1–RG8 forks, no authority |
| Stage-0 -> Stage-1 handoff | `docs/handoffs/stage-00-to-stage-01-20260902.md` | `dc8598a94f41ad62bcfd81bea0c72017959b49c5376bad1e19970aabacf0ee66` | 184 / 10,754 | exact historical handoff whose old Stage-1 objective is superseded here, not edited |
| Stage-0 worktree inventory | `docs/handoffs/stage-00-to-stage-01-worktree-inventory-20260902.md` | `56c22178cd20ceac2b6143e24240f2f2783ce0f96b8fca28d004475692120c03` | 91 / 12,339 | exact dirty/untracked input inventory |

`[V]` The two current planning documents whose D0-time preimages were overwritten remain current-byte
inputs here, not reconstructed D0 evidence. This packet does not claim that their current hashes reproduce
the older hashes printed in D0.

`[V]` The header's tree is `HEAD^{tree}` only; it does not contain the working-tree inputs above. At this
snapshot the execution-stage plan, remaining implementation plan, D0 packet, D0 receipt, Stage-0 handoff and
Stage-0 inventory are untracked; the remaining-plan handoff is tracked and modified. Their hashes are
reproducible current-byte evidence, not Git durability. The checkpoint for this packet must preserve this
exact disclosure and a fresh `git status --short`; no clean/reset operation is authorized.

### 2.1 Current R implementation split that constrains Stage ownership

| Current path | SHA-256 | LF / bytes | Corrected-stage disposition |
|---|---|---:|---|
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3,147 / 177,925 | Stage 1 exact schema generation |
| `skeleton/runtime/src/platform/registry-admin-policy-v12.ts` | `b02d168e2eb28355532cf8a2d606d12e46599ac5543c174c05461eccb7741902` | 5,547 / 209,995 | Stage 1 exact pure/canonical API generation; Stage 5 may extend only through its own whole-SHA postimage |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-production-assembly.ts` | `952c2725c06ed4bf9102202a0f329313639451ffba7c8facbb4199103cd73399` | 956 / 45,473 | Stage 5 assembly/configured-role owner candidate; current placement is not final authority |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-agent-create-sqlite.ts` | `b0650450c0ae3bcd1f37aca66611cddaba958c15627d8ec4202283ef4d165684` | 1,291 / 55,479 | Stage 5 complete R SQLite implementation closure |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-session-create-sqlite.ts` | `1653480a9521b32c6a832d6ccbd0f72ddab48629b11e79ebf37a6dcce084ed10` | 1,863 / 92,497 | Stage 5 complete R SQLite implementation closure |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-policy-grants-sqlite.ts` | `e95af2fb6e2f082e84fbdba33815184966c709680f86b589e895b259251abf62` | 1,892 / 95,664 | Stage 5 complete R SQLite implementation closure |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts` | `3b183e10b2eb9a13cffe8b2344c5a568f3af14702c9bd8dd3cf3828f6d0d9b61` | 2,537 / 131,766 | Stage 5 complete R SQLite implementation closure |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-live-reader-sqlite.ts` | `3b87b693c48de613e70be8f12ed184ac1e4be7084801fc34e5fc0c0d30029922` | 1,990 / 79,262 | Stage 5 complete R SQLite implementation closure |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-local-reopen-sqlite.ts` | `a38a43809d0321132f7f766f80eef66c9e2346b349c6e0f7883d0c2ce1c5ffd9` | 1,012 / 39,030 | Stage 5 complete R SQLite implementation closure after Stage-2 cross-guards |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts` | `ac5ac6da734f75d44b49a6288341c3cff65aa6b32067c931ba3e0dbdf093d0f3` | 1,968 / 69,906 | Stage 5 seventh R SQLite provider; complete integrity-port implementation closure |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts` | `5911b1963a48f8886a87eb292208d67ef9423482bba667b4279eed5320849f75` | 132 / 4,764 | Stage 2 full cross-owner aggregate-reopen generation |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-publication-contribution.ts` | `70256936c48bfc167ad8b5fd585368928376075da2e3ca5c80ed70b5b5d9564c` | 407 / 17,226 | Stage 5 stable R publication-contribution contract consumed by reopen and Stage 6 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-production-runtime.ts` | `7366a7bfa95a5a21f84ac0c3725c977d44656f65718de5b810b5012717467a09` | 949 / 35,604 | Stage 6 production runtime/core publication composition |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-local-kernel.ts` | `91597c27970280de3b7ecce9f6b7b65f6ce332aeac0b8610e67b52e08dcc71f1` | 642 / 22,088 | Stage 6 sole core local-kernel opener/seed/publication owner |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-dev-preview.ts` | `d8e820552e095f32a7d530b4bba3f7afa710b00fa9d3042b58deea52d27adc65` | 751 / 25,795 | Stage 6 explicit nonproduction preview harness classification; Stage 10 proves product negative reachability and selects retain-or-delete disposition |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-mainline-test-support.ts` | `d4d8fdf2992c7708d1a30938bde277e62a2c059225131a58597cdc1361840a1c` | 290 / 9,570 | Stage 6 nonproduction mainline test adapter; no production root/opener credit |

`[V]` This current split is diagnostic input, not implementation credit or a final F18 vector. Stage 1 opens
databases only inside nonproduction dual-driver tests to execute the schema/pure API gates; it creates no
production opener, writer, reader, reopen implementation or assembly. Stage 5 owns the only future complete
R concrete provider/assembly/opener closure and must render the API extension, publication-contribution,
assembly and all seven SQLite provider files—plus every retained, changed, added or removed R file in that
closure. Stage 6 owns production runtime/local-kernel and the two explicitly nonproduction harness/support
files. The preview remains outside every product root; Stage 10 either retains it only as separately invoked
nonproduction code with executable negative reachability or deletes it, without alias/fallback.

`[V]` All sixteen section-2.1 paths are tracked. Fifteen are clean at the printed identities;
`registry-admin-policy-v12-local-reopen-sqlite.ts` is tracked and modified at the printed
`a38a4380...5ffd9` working-tree identity (HEAD has different bytes). Thus `HEAD^{tree}` does not reproduce
that one source row. The packet checkpoint must preserve this exact source-state disclosure and hash before
any operation that could replace working-tree bytes.

### 2.2 Cross-family inputs and known direct consumers

| Current path | SHA-256 | LF / bytes | Corrected-stage/input rule |
|---|---|---:|---|
| `skeleton/runtime/src/sqlite-schema-sql.ts` | `e8793c4a7aa0eb2f01794a3b4a7ec09cefe9ff6799fb3d87b7198abbf337c8aa` | 355 / 11,257 | Stage-1 value input for exact SQL normalization; freeze its runtime contract with the schema generation |
| `skeleton/runtime/src/platform/control-plane-publication-kernel.ts` | `f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874` | 1,434 / 43,358 | Stage-1 type-only input and Stage-5 publication-contribution input; later publisher work must preserve or supersede affected earlier generations |
| `skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts` | `f00b0eaf0d63baf7585da76a1b43b41e2d138e4cbaa8e60244b3e81a49fe0e0f` | 86 / 2,852 | Stage-5 publication-contribution input; Stage 6 consumes the frozen catalog contract |
| `skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts` | `7d2984252c758ce8c90b4344eca2fabdb3f6da6e3b267a9f696f1f18a8df2e57` | 3,411 / 132,393 | Stage-2 owner and aggregate-glue input; direct R-API consumer |
| `skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts` | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | 685 / 24,972 | accepted Stage-2 publication-contribution input |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts` | `c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6` | 2,986 / 114,626 | Stage-2 owner and aggregate-glue input; direct R-API consumer |
| `skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts` | `bd79e8b07857e5d3a556f29ac2977d56d34f0f6916cdbc7c367d36c5d4549a5d` | 477 / 18,210 | modified Stage-2 publication-contribution input; printed identity is working-tree evidence |
| `skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts` | `5be17db86a8b7306d61ee429828bf739440d02dcaf8b42cbf6134d26b820f675` | 208 / 30,038 | Stage-2 cross-guard/publication/reopen input |
| `skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts` | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | 882 / 31,748 | frozen physical schema input to Stage 5; Stage-7 operational work preserves it or supersedes/reruns affected Stage 5 |
| `skeleton/runtime/src/platform/service-principal-namespace-v12-schema.ts` | `1daa5968d5a0126306564c8b705efa79560c02e333be1dc271747cca30bb8483` | 250 / 8,146 | frozen namespace/publication input to Stage 5 and Stage 6 |
| `skeleton/runtime/src/platform/service-principal-seed-v1.ts` | `580f2fef7051c2f1fdf3f052548845c2099ca553e285e0f9ded51ab319c78b32` | 345 / 10,847 | Stage-6 seed/local-kernel input |
| `skeleton/runtime/src/platform/sqlite-control-plane.ts` | `3b60f55b232c573c0cea59985f08b7f30b02af78ebb18446a5203b9aa5556e2e` | 576 / 21,591 | Stage-6 production-runtime/local-kernel path-admission input |
| `skeleton/runtime/src/platform/registry-model-only-message-preview-v12.ts` | `d9b5947af93196249f179da7ca41fb87de1838e10ce9c983ba598546c37d92dc` | 1,998 / 90,446 | type-only direct R-API importer with no runtime R edge and current nonproduct preview surface; Stage 10 applies the same retain-or-delete/product-negative-reachability gate as the R-family preview |
| `skeleton/runtime/src/registry-web-message-service.ts` | `ba0a5ef34578dcfd8b2daa26eb117ee1bd15b6e53923107a8c27205c95c5485e` | 1,139 / 41,007 | S0-05-frozen R-API/model-preview value consumer whose production-runtime edge is type-only and erased; audited nonproduct source whose exact owner boundary Stage 10 preserves or whole-SHA supersedes |
| `skeleton/runtime/src/registry-web-server.ts` | `f486207d5e34320e2274c1005c95834b8e781e320ff9b9411a261be1829d7523` | 1,618 / 53,572 | current R-API value consumer whose production-runtime edge is type-only and erased; Web preview server and Stage-10 product-composition input |
| `skeleton/runtime/src/web.ts` | `6d40eef10311e7354658a7e4da62f63cb355b074fe661aacec62359a478a8b21` | 164 / 6,460 | current dev-preview value consumer, package `web` entry and audited nonproduct source; Stage 10 replaces product reachability or retains only separate nonproduct invocation |
| `skeleton/runtime/src/platform/registry-v7-replacement-exclusion.test.ts` | `c2ab9081c6e15a458f340d7666a092b71a5c7e2ff7dc7d3ff020e2d11aacde04` | 2,177 / 92,954 | executable audited-nonproduct four-member SHA oracle and Stage-10 retain/delete/supersession gate |

`[V]` The two Stage-1 imports above are deliberately different: `sqlite-schema-sql.ts` is a runtime value edge;
the publication-kernel edge is type-only and erases from the Stage-1 runtime graph. All section-2.2 files are
tracked. `registry-configuration-c-v12-schema.ts` is modified at its printed working-tree identity; the other
sixteen are clean. The executable oracle's audited nonproduct set is exactly R dev preview, model-only preview,
Web message service and `web.ts`; the Web server is an additional direct R-API consumer. Among non-test source,
`registry-admin-policy-v12-local-kernel.ts` is the sole value importer of the production-runtime module. These
rows are pinned inputs/known consumers, not a final F18 or root/importer inventory.
Stage 6 still must independently discover the complete repository-wide importer/launch set under its
separately confirmed RG grammar.

`[A]` A frozen generation closes both directions: changing one of its declared input contracts or one of its
frozen exports/direct-import rules later requires an explicit whole-SHA supersession and rerun of every
affected earlier-stage gate before the descendant change. This includes the Stage-1 SQL normalizer and
publication types, the Stage-5 identity/namespace/publication inputs, B1/tag `0b`, and the R publication
fragment. It also covers both halves of S0-05: the unique production configuration-v2 publication consumer
`registry-agent-configuration-v12-operations.ts` and the frozen Web-message consumer, plus the four-member
audited-nonproduct SHA oracle. A downstream root/digest recomputation alone is not a substitute.

## 3. Independently reproduced blockers

### 3.1 Exhaustive ACTIVE manifest

The ACTIVE audit freezes only the eleven-route semantic lower bound. Its section 8 requires, before physical
closure, the complete R/CFG/AST/B1/B2/B3/A/P position inventory, exact relations/constraints/guards/source
owners, the complete B3 `entry_plan_digest` preimage, per-owner evidence, one same-snapshot carrier, the final
join/evidence order and dual-driver fault schedules. Its final disposition is explicitly:

```text
[M] Freeze disposition: STOPPED / ELEVEN-ROUTE SEMANTIC MANIFEST LOWER BOUND ONLY / B3 SEMANTICALLY INCLUDED
FOR ALL ELEVEN AND PHYSICALLY UNRESOLVED / NO TOPOLOGY ACCEPTANCE / NO API / NO SQL / NO DTO / NO PATH /
NO SOURCE OR HASH / NO ROOT OR SHARED REALIZATION / NO IMPLEMENTATION.
```

Therefore Stage 1 may cite the semantic lower bound and five-state taxonomy only as retained non-authority.
The owner set remains exactly `R + CFG + AST + B1 + B2 + B3 + A + PP + PS + conditionally PM`; this packet
does not make conditional PM unconditional, select a topology or promote that set to a physical manifest.

### 3.2 F14/F15 and PI-A-R

F14 remains an unselected fork over exact role/factory/value names and the Better raw-construction signature;
the owner-contract preparation records only a one-`void`-residual-role direction and leaves SQL/rows to its
owner postimage. F15 is also unselected. The same preparation states that no honest ACTIVE PSE signature,
referral arity, property order, SQL, statement count or source body exists before the exhaustive physical
manifest. Every F01–F18 row remains for the Stage-5 whole-SHA choice.

B0 then states that exact PI-A-R cannot be a compilable declaration until owner-factory types, final-join
inputs, ACTIVE membership, F15 referral/evidence arity, R final-join types and complete F18 are closed. An
empty interface, `unknown`, a prose member list or a guessed `n`-method role is not declaration closure.

### 3.3 F18

F18 is one atomic vector covering P_SERVICE, P_PROFILE, A, B1, B2, B3, AST, CFG and every owner-local
construction-factory source. Every row requires exact repository-relative contract, literal, factory-contract
and sole factory-value paths plus every permitted and prohibited type/value edge. Current missing owner bytes
make a complete vector impossible. Freezing only an R coordinate, an inferred family path, or a wildcard would
violate F18 atomicity.

### 3.4 B2 and the global root hash

The B2 oracle fixes only semantics. Each of its five future records still requires an exact owner source,
source hash, complete physical signatures and the one canonical `root_inventory_sha256`. Each reverse record
also requires its exact parent-key signatures and predicate bytes. B2 may not self-supply, guess, zero-fill or
copy a peer root hash.

The research-only root-catalog/post-D preparation records this recommended dependency order:

```text
freeze semantic sources + ordinary RED/tests + exact composition source
-> hash every source and independently discover direct importers
-> independently discover and classify every launch surface
-> freeze canonical root/nonproduction/authority-owner catalog
-> root_inventory_sha256
-> materialize every resulting shared record in accepted order
-> two independent encoders reproduce shared digest D
-> render the zero-import digest artifact and hash it
-> freeze exactly six support roles, the sole gate launcher, and the sole probe helper
-> post-D source-closure receipt
-> final manifest pins root hash, D, digest-source hash, and receipt hash
```

`[A]` The quoted preparation is not accepted authority. Its RG1–RG8 forks, including the unresolved target-
specific probe-helper coordinate/build/audit contract, remain unselected. Stage 6 owns separate independently
reviewed whole-SHA gates for the complete root-catalog branch and RG8 target packet before it may use this
ordering or claim root/shared/post-D closure. This planning packet assigns those gates to a Stage; it selects
no RG branch, helper coordinate, support-role vector, source, root, digest or manifest byte.

The current Stage 4 cannot close `HOLD-OP-01`/`HOLD-OP-04` before the configured provider and one exact core
composition/root exist. After its retained RG gates are confirmed, Stage 6 can close one complete core-
publication snapshot after Stages 1–5. Any later source/import/package/root change restarts the confirmed
sequence at its earliest affected step and produces a fresh publication; Stage 10, Stage 11 and Stage 15 have
explicit recomputation gates below. No predecessor digest, placeholder artifact, online migration or
compatibility reopen is permitted.

## 4. Recommended corrected stage chain

```text
Stage 0   authority/tooling/security baseline                         COMPLETE
  -> Stage 1   R schema + canonical/pure authority API core
  -> Stage 2   Operations + Configuration + Assets + cross-guards
  -> Stage 3   P parent + A-local v4 durability
  -> Stage 4   B1/B2/B3 physical parents and position manifest
  -> Stage 5   joint session + configured provider + global classifier seam
  -> Stage 6   core publisher/initializer/reopen + seed/root/shared/post-D closure
  -> Stage 7   identity/OIDC/authorization/admin owner slice
  -> Stage 8   Action + Transcript + Navigation + full Turn/O12 owner slice
  -> Stage 9   Workspace + Fleet + lifecycle/resource owner slice
  -> Stage 10  Web product + exact product composition + fresh root/shared/Docker integration
  -> Stage 11  Firecracker/O10 Internal Alpha
  -> Stage 12  production credential/egress/effect broker
  -> Stage 13  production object CAS + physical GC
  -> Stage 14  production/off-host backup + restore
  -> Stage 15  Postgres O12 + cross-host recovery
  -> Stage 16  measured scale + production promotion
```

This is seventeen Stages numbered 0–16. The extra Stage is not a progress-report category. It isolates the
joint-provider/global-classifier cut whose complete declaration genuinely depends on Stages 1–4.

Stage 6 publishes one complete core graph, including the exact configured-admission and first-administrator
GROUP seeds, sealed root-secret capture, marker, existing-only reopen and the complete root/shared/post-D
artifacts for that exact source/root snapshot. It is not a partial publisher. Stages 7–9 consume that real
publication and create no synthetic production actor, fixture parent, second opener or alternate publisher.
Stage 10 supersedes or reuses the existing audited preview/Web sources only through their exact Stage-10
postimages, adds the sole product composition, then mechanically recomputes every changed catalog/digest
descendant and publishes a fresh database before Docker integration. Stage 11 repeats that
fresh-publication/recomputation rule for a changed Firecracker root; Stage 15 does the same for its fresh
Postgres graph. Any other later source/import/package/root change follows the same rule. No Stage edits an old
publication in place or treats a predecessor root/digest as compatible.

## 5. Indivisible SO01–SO10 selection

One explicit confirmation of this packet's complete final SHA-256 selects all and only this tuple:

| ID | Selection |
|---|---|
| `SO01` | accept the dependency-cycle findings in section 3; reject semantic-lower-bound-as-physical-closure and every guessed/placeholder byte |
| `SO02` | preserve D0 S01–S12's static-dispatch topology, ownership, provenance, one-way import edge and twelve-gate RED requirements; supersede only the execution timing/order that places global closure before required physical owner bytes |
| `SO03` | replace the accepted single R-annex acceptance boundary with three explicit generational gates: Stage 1 freezes the complete schema/API generation, Stage 2 freezes the full cross-owner aggregate-reopen file after exact Asset/Configuration reopen ports, and Stage 5 freezes the complete concrete R SQLite/assembly/configured generation and any whole-file API extension; select section 2.2's bidirectional input/export/direct-import freeze and affected-gate supersession/rerun rule for every generation; source ownership and full-literal requirements remain |
| `SO04` | make Stage 4 the first point that freezes the exhaustive ACTIVE physical position manifest and real B1/B2/B3 assertion-consumption parent/signature/predicate bytes; the five B2 shared-record encodings and their root-hash fields remain absent until Stage 6; no global classifier or publisher enters Stage 4 |
| `SO05` | make Stage 5 the separately reviewed complete F01–F18/D0 choice and implementation point: resolve every owner-contract row, the entire C3 §5.2 assembly/configured-role declaration block, R publication contribution, seven SQLite providers, R final join, atomic F18, exact PI-A-R and method-specific configured-to-R dispatch; close ACTIVE-audit section-8 items 7–9 with the exact final-join/evidence order, dual-driver interleaving fixtures and unknown-COMMIT failure schedules; exercise all D0 §8 twelve RED gates with mandatory AST and runtime evidence |
| `SO06` | make Stage 6 own one complete core publisher/initializer/existing-only-reopen snapshot with exact GROUP seeds/root-secret; first obtain separate whole-SHA confirmation of the complete root-catalog RG branch and RG8 target packet, then close the confirmed source/import/root catalog, shared records/digest, zero-import/support-role/gate/helper/post-D/final-manifest sequence |
| `SO07` | make Stages 7–9 consume the real Stage-6 publication for identity, Action/Turn and Workspace/Fleet; Stage 10 supersedes/reuses the complete existing audited preview/Web consumer set, adds sole product composition, recomputes from the earliest changed catalog step and creates a fresh exact publication before integrated milestone-slice-4 and Docker-preview credit |
| `SO08` | shift former Stages 10–15 to Stages 11–16 and update every prerequisite and in-text Stage reference through the exact mapping in section 8; Stage 11 Firecracker and Stage 15 Postgres always fresh-publish and recompute changed root/shared descendants |
| `SO09` | preserve full raw UTF-8 literal postimages where required, every independent whole-SHA gate, new-session handoff protocol, intended-reason RED-before-GREEN and Opus/Fable current-byte review |
| `SO10` | preserve the no-compatibility boundary: no alias, migration, fallback, predecessor digest, online upgrade, fixture parent, second opener, partial publisher or in-place repair is authorized |

`[A]` This planning packet selects no F01–F18 contract branch and no final declaration/source location. Those
material choices remain one complete Stage-5 choice surface: it must select or reject every required row,
justify every signature/import proof and receive its own independent review plus explicit whole-SHA Boss
confirmation. Current file placement is diagnostic evidence only.

`[A]` SO03 explicitly supersedes C2's “one acceptance boundary” selection, C3 §5.2's same-boundary sentence
for aggregate glue, and the matching R literal-completion receipt statement. It does not weaken full raw
postimages or change source ownership. “Complete” now means every byte of that Stage generation: Stage 1's
whole R API file is exact for Stage 1, and Stage 5 may extend that same file only in its separately reviewed
whole-file postimage. A Stage-4/5 need to change a frozen Stage-1 declaration—including the B1 Session-genesis
port/tag `0b` semantic boundary—requires a new explicit whole-SHA supersession and rerun of every affected
Stage-1 gate before the change; the same rule covers every frozen Stage-1 export consumed later, including the
R publication fragment. No compatibility alias or silent drift is allowed.

`[A]` SO09 deliberately does not replace full literal postimages with a diff-only or hash-list shortcut.
Large annexes remain reviewable by exact file identity, independent reconstruction and mechanical equality;
their size is not permission to weaken the already accepted literal-postimage requirement. Review may split a
frozen annex into deterministic byte ranges for model/context feasibility only when two independent extractors
reassemble those unchanged ranges to the one whole-annex SHA before and after every review; any byte change
invalidates every affected range review and the whole-annex confirmation identity.

## 6. Corrected Stage 1 exact implementation steps

### Problem solved

The R owner has one exact, dual-driver schema plus canonical/pure authority API core: schema installation and
validation, random-id/canonical-request codecs, pure capability/provenance rules and the fixed public semantic
contracts are executable and falsifiable. This Stage claims no concrete writer, reader, reopen implementation,
assembly, production opener, global classifier, cross-owner aggregate reopen, publisher or B physical parent.

### Prerequisite

Completed Stage 0, accepted R-local semantic authorities and explicit whole-SHA confirmation of this packet.

### Ordered work

1. start a fresh conversation; rehash this packet and exact Stage-0/D0/current-planning inputs, then write a
   separate acceptance receipt that records Boss's exact confirmation without changing this packet;
2. append the next sequential `docs/decisions.md` entry with the packet/receipt identities, dependency-cycle
   reasoning, SO01–SO10 outcome and preserved C2/C3 reversal history; then apply section 8 completely: rewrite
   the execution-stage plan's dependency chain, every affected Stage
   definition, all old-to-new cross-references and current-transition section; rewrite every affected Stage
   reference/MUST-stop row in `docs/remaining-implementation-plan.md`; update the remaining-plan handoff; then
   write a new correction checkpoint that explicitly supersedes the old Stage-0 -> Stage-1 bootstrap
   objective; do not edit the immutable historical handoff or accepted research packet bytes;
3. inventory the exact schema/pure-API production and test surface; separate already-green current evidence
   from missing exact schema, codec, provenance, error-order and dual-driver negatives, and record every
   concrete implementation file deferred by section 2.1;
4. render the required complete raw UTF-8 postimages for
   `registry-admin-policy-v12-schema.ts` and `registry-admin-policy-v12.ts`, plus exact intended-reason RED
   test/package bytes; the full `registry-admin-policy-v12-aggregate-reopen.ts` postimage moves intact to the
   Stage-2 annex after its Asset/Configuration reopen-port inputs are frozen;
5. bind SHA-256, LF and byte counts, source/import ownership and an explicit absence ledger for PI-A-R,
   concrete writer/reader/reopen/assembly/openers, configured static dispatch, cross-owner aggregate reopen,
   B2 physical parents, F01–F18, global roots/shared records and publication; pin the current B1 Session-
   genesis/tag-`0b` semantic declarations as Stage-1 inputs with the SO03 supersession rule;
6. run independent Opus 5/high and Fable 5/high adversarial review on the frozen annex; repair every reproduced
   P0/P1/P2 and cheap P3, then restart exact review after any byte change;
7. write `docs/handoffs/stage-01-checkpoint-YYYYMMDD.md`, stop for the retained whole-SHA literal-postimage
   confirmation, and resume Stage 1 in another fresh conversation;
8. write/run the intended-reason RED against the frozen pre-GREEN bytes;
9. implement the smallest fresh-only schema/pure-API postimage; and
10. run targeted schema/codec/canonical/provenance/error tests, schema execution on both SQLite drivers,
    adjacent semantic/typecheck/diff gates and exact current-byte Opus/Fable review; database opens remain
    test-only adapters and earn no production-opener credit.

### Exit

The exact Stage-1 schema/API generation is implemented; RED failed for the intended reason; every named
GREEN/negative, dual-driver schema, adjacent semantic and typecheck gate passes with zero skip/todo; reviews
have no unresolved P0/P1/P2; an exact completion receipt and Stage-1-to-Stage-2 handoff exist. No concrete
writer/reader/reopen/assembly/opener, global-classifier, cross-owner aggregate-reopen or B2 credit is claimed.

### Exact Stage 1 `/goal` objective after confirmation

`[V]` The current goal-service record remains `blocked` and unfinished; the available agent tool exposes no
resume/reset operation and creating a replacement is rejected while it exists. Do not falsely complete it.
After Boss confirms this packet, Boss must use the product-side `/goal` control to resume or clear/reset the
old record. The fresh conversation must request that action, must not create a replacement or mark the old
record complete, must record the event in the checkpoint/receipt, and then must establish the new Stage-1 goal
using exactly this objective:

```text
Complete corrected Stage 1 from the Boss-confirmed stage-order dependency-cycle packet: freeze and review the
complete two-file Stage-1 R schema/canonical-pure-API generation and intended-reason RED bytes; stop at the
retained whole-SHA postimage confirmation; after confirmation implement only that fresh schema/pure-API core
and close targeted, dual-driver-schema, adjacent-semantic, typecheck, diff, Opus and Fable gates. Do not
implement a concrete writer/reader/reopen/assembly/opener, Stage 2, cross-owner aggregate reopen, configured/
global classifier, PI-A-R, B physical parents, F01–F18, global roots/shared records, publisher or compatibility.
```

## 7. Corrected Stages 2–10 boundaries

| Stage | Executable output | Explicitly deferred |
|---:|---|---|
| 2 | complete owner-level Operations/Configuration/Assets APIs, cross-guards and the full Asset/Configuration/R aggregate-reopen glue against frozen R contracts; exact nonproduction driver adapters exercise the owner APIs | production R assembly/opener, `HOLD-OP-01/04`, global classifier and publisher/root/shared closure; no production opener or partial publisher |
| 3 | exact P sandbox/model-profile parent plus fresh-v12 A-local durability/backup/restore | B parents, global classifier, publisher/root/shared closure |
| 4 | real B1/B2/B3 parent owners, exact B2 consumption/reverse parent/signature/predicate physical bytes and complete ACTIVE physical position manifest | all five B2 shared-record encodings/root-hash fields, F15/F18/PI-A-R, global classifier and publisher/root/shared closure |
| 5 | one joint session, all F01–F18 choices, the complete section-2.1 R API-extension/publication-contribution/assembly/seven-SQLite-provider closure, PSE, configured provider and method-specific R static-dispatch/final-join vertical slice; all D0 §8 twelve RED gates have mandatory AST+runtime evidence | core publisher/root/shared closure; no second configured-role zero-argument mint, no second PI-A-R raw-taking inner, partial publisher or product root |
| 6 | unique complete core publisher/initializer/existing-only reopen with production runtime and the sole filesystem-backed core local-kernel opener plus GROUP seeds/root-secret; classify preview/mainline support as nonproduction; retained separate whole-SHA gates first select the full RG1–RG7 catalog branch and RG8 target contract, after which this Stage closes the confirmed root/importer/shared/digest/support/gate/helper/post-D/final-manifest sequence | identity/OIDC operational composition and later product roots |
| 7 | real identity/OIDC/auth-session/policy/admin vertical slice with exact group-parent, denial/revocation/audit and product-composition negative-reachability behavior against Stage 6; if source/import/root bytes change, recompute confirmed descendants and fresh-publish before exit | Action/Turn, Workspace/Fleet and Web/product composition; no second opener/publisher |
| 8 | Action/Transcript/Navigation/full-Turn/O12 vertical slice with generation fencing and exact storage/execution separation against Stage 6–7; if source/import/root bytes change, recompute confirmed descendants and fresh-publish before exit | Workspace/Fleet and Web/product composition; no second opener/publisher |
| 9 | Workspace/Fleet/lifecycle/resource vertical slice with crash/ABA/restore/bounded-admission gates against Stage 6–8; if source/import/root bytes change, recompute confirmed descendants and fresh-publish before exit | Web/product composition; no second opener/publisher |
| 10 | complete Web/API/UX, sole product composition, exact four-member audited-nonproduct preview set plus Web-server consumer retain/delete/supersession and product-negative-reachability proof, updated SHA-oracle gate, recomputed exact product root/shared/post-D closure, fresh publication, integrated milestone slice 4 and Docker preview | Firecracker and production-only stages; no predecessor digest or compatibility reopen |

Every Stage retains its own material-input and whole-SHA stops. Each completed Stage writes its exact receipt
and handoff, ends its bounded `/goal`, and the next Stage starts in a fresh conversation. A checkpoint stop
inside a Stage also writes a handoff and resumes that same Stage in a fresh conversation after confirmation.

Stages 1–4 create no production opener and no publisher; dual-driver database opens are nonproduction test
adapters only. Stage 5 owns the configured-role zero-argument mint seam and R's single route-bound PI-A-R
raw-taking inner; configured receives no raw/session-construction capability. Stage 5 creates no publisher.
Stage 6 owns the sole filesystem-backed core database initializer/existing-only opener and first complete
publisher. Stages 7–10 consume those distinct exact authorities. After Stage 6's RG packets are
confirmed, any Stage changing an upstream source/import/package/root byte reruns that confirmed construction
sequence from the earliest affected step and fresh-publishes; it never updates a predecessor database in place.

## 8. Supersession ledger

If confirmed, this packet supersedes only these planning/order statements:

1. `docs/implementation-stage-execution-plan.md` section 3's Stage 1–15 chain;
2. that plan's Stage 1 problem/order/deliverable/exit and exact `/goal`, plus the historical Stage-0 -> Stage-1
   handoff's old objective/bootstrap; the old handoff stays immutable and a new correction checkpoint is the
   only current bootstrap after confirmation;
3. C2's selected one-annex/one-acceptance-boundary property, C3 §5.2's same-boundary aggregate-glue sentence,
   and the R literal-completion receipt's matching statement: source ownership and full raw postimages remain,
   but schema/API freeze as the Stage-1 generation, aggregate glue freezes in Stage 2 after its two foreign
   reopen-port inputs, and the complete concrete R/assembly/API-extension generation freezes in Stage 5;
4. that plan's Stage 4 step/exit claim that `HOLD-OP-01/04` can close before the configured-provider/core-
   composition source exists: the first exact core snapshot closes in Stage 6 and later changed snapshots
   recompute at their owning Stage;
5. every affected Stage 2–15 definition, prerequisite and in-text Stage-number reference—including the old
   Stage-2/Stage-4 `HOLD-OP-01/04` references—according to the exact mapping below;
6. every affected Stage reference and MUST-stop row in `docs/remaining-implementation-plan.md`, especially
   section 5's current Boss-decision table: initializer gates move 5→6, identity prerequisites 5/6→6/7,
   Firecracker/O10 and O7 references move 10/15→11/16, production streams move 11–15→12–16, and the old
   Stage-1 physical/global-classifier rows split through Stages 1/4/5; and
7. D0 section 9's continuation timing only, as stated in SO02/SO05.

| Former scope | Corrected owner |
|---|---|
| Stage 0 | Stage 0 unchanged |
| Stage 1 R-local + joint-B2/global classifier | Stage 1 schema/canonical-pure API only; Stage 2 cross-owner aggregate glue; Stage 4 B2 parent/signature/predicate bytes and physical manifest; Stage 5 R publication-contribution/assembly/seven-SQLite/API extension plus joint-B2/global classifier; Stage 6 materializes root-bound B2 shared records |
| Stage 2 Operations/Configuration/Assets | Stage 2, plus aggregate-reopen glue; OP-01/04 move to Stage 6 and later changed-snapshot recomputations |
| Stage 3 P/A | Stage 3 unchanged |
| Stage 4 B parents/graph/OP-01/04 | Stage 4 B physical graph; Stage 6 first complete core root/shared closure; Stage 10 changed product-root recomputation |
| Stage 5 publisher/initializer/reopen | Stage 6 production-runtime/local-kernel complete core publication plus nonproduction preview/support classification; Stage 10 fresh product publication after changed roots |
| Stage 6 identity/OIDC/admin | Stage 7 after Stage-6 GROUP seeds/root-secret/publication |
| Stage 7 Action/Transcript/Navigation/full Turn/O12 | Stage 8 |
| Stage 8 Workspace/Fleet/lifecycle plus milestone slice 4 | Stage 9 owner slice; milestone slice 4 moves to Stage 10 integrated exit |
| Stage 9 Web/Docker | Stage 10 Web/product composition, all four audited-nonproduct preview sources plus Web-server consumer/oracle disposition and negative reachability, fresh product publication and Docker exit |
| Stages 10–15 | Stages 11–16 respectively; every prerequisite and prose reference shifts through this mapping, while former “Stage-10 O7” becomes corrected “Stage-11 O7” |

The former Stage-5 initializer retained gates—parent-directory ownership, `O_CREAT`/`fchmod` contention,
`CONTENDED_WAL_PREFLIGHT` retry and `INSECURE_STATE_PATH` disposition—move intact to corrected Stage 6. Its
OIDC group mapping, deployment inputs and sealed root-secret prerequisites also remain intact. Corrected
Stage 11 retains Firecracker O10; corrected Stage 15's fresh Postgres publication always recomputes its own
changed source/root/shared descendants before opening and never reuses the SQLite product digest.

It does not supersede Decision #56's S0-00–S0-12 selections, D0 S01–S12 topology, any accepted R/B2 semantic
byte, F04/F11/F12/B0 provenance and lifetime facts, physical owner boundaries, no-compatibility rules, test
oracles, C3 §5.2 declaration ownership or retained independent confirmation gates. It supersedes only C3's
bundle timing/acceptance boundary, not the declaration/import DAG. Stage 5 must follow C3 or present a
complete, separately reviewed whole-SHA supersession for that entire declaration block; this packet does not
decide it piecemeal. The research-only root-catalog preparation remains unselected and supplies no
construction authority until the Stage-6 RG packets are separately confirmed.

## 9. Mandatory review and acceptance boundary

Before this packet can be presented for selection:

1. recompute every section-2, section-2.1 and section-2.2 identity plus the packet's own SHA-256/LF/byte count;
2. obtain Opus 5/high and independent Fable 5/high read-only adversarial reviews of the exact same bytes;
3. repair every reproduced P0/P1/P2 and cheap P3, then rerun both reviews on any changed bytes;
4. write a review record and a Stage-1 checkpoint handoff that pin this exact packet; and
5. request one explicit full-SHA confirmation selecting SO01–SO10 exactly as recommended.

Confirmation authorizes only the planning supersessions and corrected Stage-1 research/RED/implementation
sequence printed here. It is not the later Stage-1 schema/API literal-postimage confirmation, D0 implementation receipt,
step-2 confirmation, A-local confirmation, Package-B confirmation, Stage-5 global-classifier confirmation,
Stage-6 RG1–RG7/root-catalog confirmation, RG8 target confirmation or any later source/postimage confirmation.
Each remains an independent review and whole-SHA gate.

## 10. Self-adversarial review before independent review

1. **Cycle hidden by renaming.** Rejected: Stage 1 explicitly excludes concrete R implementations, global
   classifier/F15/F18/PI-A-R; Stage 5 cannot begin before the Stage-4 physical manifest exists.
2. **Aggregate glue points backward.** Rejected: Stage 1 contains only R-local schema/API; the full cross-owner
   aggregate glue moves to Stage 2 after its exact Asset/Configuration reopen ports.
3. **Identity precedes its GROUP/root-secret parent.** Rejected: Stage 6 fully publishes the core graph/seeds;
   Stage 7 runs real identity against that publication and no fixture parent.
4. **Research root choices treated as authority.** Rejected: Stage 6 must first confirm complete RG1–RG7 and
   RG8 packets; only then may it follow their selected catalog/post-D order. Later changed snapshots recompute
   from the earliest affected step and fresh-publish.
5. **Contract choices smuggled into planning.** Rejected: F01–F18 and the entire C3 assembly declaration block
   remain the separately reviewed Stage-5 choice; current placement grants no authority.
6. **D0 RED orphaned.** Rejected: Stage 5 explicitly owns all twelve D0 §8 gates and both AST/runtime evidence.
7. **Concrete R file omitted.** Rejected: section 2.1 enumerates all sixteen non-test-named R-family source/
   support files, including seven SQLite providers, aggregate glue, publication contribution, local kernel,
   preview and mainline support, with exact stage disposition.
8. **B1/publication export later drift.** Rejected: Stage 1 freezes the semantic/export generation; any later
   declaration change requires a new whole-SHA supersession and rerun of affected Stage-1 evidence.
9. **B2 record/root cycle.** Rejected: Stage 4 freezes only physical parent/signature/predicate bytes; all five
   root-bound shared-record encodings remain absent until Stage 6's separately confirmed RG closure.
10. **Cross-family input or consumer omitted.** Rejected: section 2.2 pins every current local cross-family
    input of the sixteen R files, every current non-test direct R-API consumer, the complete four-member
    audited-nonproduct preview set, Web-server consumer and executable SHA oracle; it distinguishes value/type
    edges and applies bidirectional supersession/rerun rules. Stage 6 still performs repository-wide discovery.
11. **Secondary plan keeps stale Stage gates.** Rejected: section 6 and the ledger require a complete rewrite
    of the remaining implementation plan's MUST-stop table as well as the execution plan/handoff.
12. **Blocked goal falsely completed/replaced.** Rejected: section 6 preserves the unfinished blocked record,
    requires Boss to use the product-side `/goal` control to resume or clear/reset it, forbids the agent from
    creating a replacement or marking it complete and records the reset event in the fresh conversation.
13. **Accepted reversal omitted from decision history.** Rejected: after confirmation, section 6 requires the
    next sequential `docs/decisions.md` entry with reasoning, exact packet/receipt and preserved C2/C3 history.
14. **Dirty/untracked inputs presented as tree durability.** Rejected: sections 2/2.1/2.2 separate `HEAD^{tree}` from
    current-byte evidence, pin the exact historical handoff/inventory and forbid destructive cleanup.
15. **Large-annex review weakened.** Rejected: SO09 preserves full literal postimages, independent reconstruction,
    exact equality and restart-on-change.

Current self-review disposition: P0: 0 known; P1: 0 known; P2: 0 known; P3: 0 known. Independent review is
still mandatory and this statement is not a PASS.

## 11. Exact confirmation text to be emitted only after review PASS

```text
Confirm the reviewed stage-order dependency-cycle correction packet at SHA-256 <complete-64-hex-sha256>.
Select SO01 through SO10 exactly as recommended. This confirms only the planning/order supersessions and the
corrected Stage-1 sequence. The Stage-1 schema/API literal postimage, Stage-2, A-local, Package-B, Stage-5 classifier and
Stage-6 root-catalog/RG8 packets plus all later source/postimage packets still require their own independent
review and explicit whole-SHA confirmation.
```
