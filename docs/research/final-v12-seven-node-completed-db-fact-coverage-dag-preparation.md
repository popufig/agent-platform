# Final-v12 seven-node completed-database fact coverage and DAG preparation

Status: `[A]` research-only / decision-neutral fact-coverage audit / no topology, order, API, SQL, path,
source, hash, or implementation choice / not a completion verdict.

This preparation answers one narrow question: what is the minimum known semantic coverage needed for a
completed-database conjunction across `P_PROFILE`, `P_SERVICE`, A, `R*`, B1, B2, and B3, including the
imported PSE, proof-ledger, and ordinary-purpose row classes? It assigns each known fact atom to one semantic
verifier owner, or records the atom as unresolved. It does not accept the unreceipted native-snapshot packet,
choose an outer invocation order, or turn shared-record order into runtime authority.

The evidence labels are closed:

- `[M]` is accepted authority or a mechanical consequence of the pinned inputs;
- `[C]` is a decision-neutral minimum recommendation or conditional branch; and
- `[A]` is analysis, diagnostic structure, or an unresolved item.

No other evidence label is used.

## 1. Result

`[M]` The seven explicit semantic owners are a lower bound, not a complete realized verifier set:

```text
P_PROFILE  P_SERVICE  A  R*  B1  B2  B3
```

`[M]` `R*` is the already selected outwardly atomic composite whose only proved internal runtime order is:

```text
asset verification -> configuration/reference verification -> R-common actor-fact verification
```

`[M]` Current authority proves no outer runtime edge among the seven nodes. Foreign keys, parent birth,
durable write order, source imports, the 15-group shared grammar, and shared-record digest order do not order
read-only completed verifiers.

`[M]` Three apparent extra database groups do not mechanically create three extra runtime nodes:

1. the model-profile database parent is the A-owned singleton column itself, so its database predicate is
   nested in A while the P model codec/source/client provenance remains a non-database gate;
2. the imported proof-ledger intrinsic rows and proof-child/publication closure are B3-owned, while B1 owns
   the Session-genesis use of the two genesis proof rows plus the intrinsic Workspace-candidate parent that
   the Workspace proof selects; and
3. the imported ordinary-purpose row and mutation-root XOR/reverse closure are B2-owned.

`[A]` The imported PSE cannot yet be nested wholesale without hiding ownership. Accepted authority assigns
its lifecycle/route projection to B1, its mutation-owner projection to B2, and its proof/selector projection
to B3, but it does not name one owner for the full-row raw validator, cross-field update-shape predicate,
retention/no-replace aggregate, or completed PSE contribution. That is a real coverage fork, not an order
choice.

`[A]` Therefore the fact taxonomy below is complete as an audit ledger—every known atom is either uniquely
owned or explicitly unresolved—but the minimum completed-database semantic conjunction is **not closed**.
It must not receive a pass verdict.

## 2. Current-byte authority boundary

`[M]` The analysis was derived from these 21 current raw files. Hashes are documentation pins only; they
select no future owner source or root.

| Input | SHA-256 | Role in this audit |
|---|---|---|
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | trust and owner boundary |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | accepted durable semantics |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | rejected shortcuts |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | live row, parent, reverse, and recovery semantics |
| prerequisite semantic packet / receipt | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` / `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | accepted U2, U6, U11-U14 ownership |
| coupled-choice packet / receipt | `f4e6b56f8466109bdae78ae6969b8cd9a79a16c7549315f7b0923833aca3555a` / `402a0e04e36eab487845ca52a1c2e44607a35617f8b9cc8c97334a9400fb0f61` | accepted conditional 71-record grammar only |
| shared-interface exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | group/slot/build vocabulary, not runtime order |
| Registry/Admin completion packet / receipt | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` / `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | accepted C9 `R*` inner orchestration |
| P preparation | `1ee2f22dcafa1f950489686e143f42e772c6418342c2633cb1ad661b7feefdb2` | reviewed profile/model fact and gap inventory |
| A preparation | `6edc78720934bb751d4b2d82192ce7cdb32d525f8afdbd424d2f032032caf01f` | reviewed singleton/binding/restore ownership |
| R preparation | `75865b9db1b5b22647e2e8b32313a4716194af237186a5a5a6ce54c3ec0d0215` | reviewed raw profile/classifier and owner firewall |
| B1 preparation | `6d2c56ee041cbf053b453830cec9ae4dac754c1b977f7caf3269cac86bc2e079` | reviewed ten-node genesis oracle |
| B2 preparation | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | reviewed consumption/reverse oracle |
| B3 preparation | `9623fe5268c95d5c874a77906b70784f62e02682574c3d56e57f48bc2f3843f3` | reviewed Action/Transcript/proof/effect oracle and gaps |
| imported PSE source | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | exact one-table/four-trigger local fragment |
| imported proof source | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | exact two-table/six-trigger local fragment |
| imported ordinary source | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | exact one-table/four-trigger local fragment |
| predecessor C preparation | `c8089aff2090376dfd93d8cc00568ec33203d7814860c7235390c3423697503a` | four-node lower bound and unresolved predecessor warning |

`[M]` The unreceipted file whose current hash begins `f1adc3f7` is not an accepted input. None of its provider,
carrier, order, API, SQL, path, or error choices is used here.

`[M]` Load-bearing semantic coordinates are: sandbox profile and selector at
`docs/specs/route-turn-authority.md:1209-1305`; A singleton/model/binding/restore at
`docs/specs/route-turn-authority.md:2633-2688` and `3713-4054`; service seed and consumer rule at
`docs/decisions.md:2932-2954`; U12-U14 at
`docs/research/final-v12-prerequisite-semantic-confirmation-packet.md:360-438`; Package-B B1/B2/B3
boundaries at `docs/research/mutation-route-final-v12-prerequisite-sequencing-packet.md:260-403`; C9 at
`docs/research/successor-registry-admin-literal-completion-choice-packet.md:527-583`; B1 genesis ownership at
the B1 preparation lines 52-108 and 209-241; B2 constraints and reverse arms at the B2 preparation lines
102-187 and 212-372; B3 proof/plan/effect boundaries at the B3 preparation lines 464-550 and 628-705; and
the complete imported local objects in the three pinned source files themselves.

## 3. Fact and ownership rules

`[M]` A fact atom is the smallest invariant for which one semantic owner can be named without also granting
it another owner's implementation authority. The audit distinguishes:

| Fact kind | Meaning | Ownership rule |
|---|---|---|
| intrinsic row | native storage class, value, shape, cardinality, immutable identity, legal state | row's accepted semantic owner |
| child-to-parent correlation | one child names the exact retained parent, including scope and bytes | child semantic owner; parent owner proves only the parent |
| reverse or totality obligation | an owner row cannot be complete without exact children or consumer | owner of the operation/row whose write the reverse guard authorizes |
| cross-operation correlation | independently valid rows form the exact operation graph | operation/classifier owner |
| parent token | retained fact consumed by another owner | parent owner validates parent; consumer validates its exact edge |
| source/build/codec gate | exact source, manifest, SQL, codec, import, or deployable-root evidence | outside the completed database predicate unless it also reads retained semantic bytes |

`[M]` Two verifiers may read the same row from one snapshot while owning disjoint predicates. That is not
duplicate ownership. It becomes a duplicate only when both claim the same intrinsic or correlation atom.

`[M]` A parent token never creates an invocation edge by itself. A runtime edge exists only if accepted
authority requires one contribution's completed evidence to be consumed by another contribution before that
other contribution can execute.

`[C]` A later executable matrix should assign every atom exactly one stable identifier and enforce:

```text
count(unique owner) == 1
or status == unresolved
and never both
```

`[M]` When an exact atom id reappears in a summary table and is explicitly called a cross-reference, it is
the same atom and not a second verifier assignment. A later machine-readable ledger must store the atom once
and derive all summary views from it.

### 3.1 Three evidence planes

`[M]` The word "gate" is not one bucket. The minimum audit keeps three planes distinct:

| Plane | Examples | Relationship to `Jdb` |
|---|---|---|
| session-bound semantic contribution | raw profile/seed rows, A binding graph, R facts, B1-B3 graphs | operands of the completed semantic conjunction |
| database structural/admission gate | exact schema/marker/PRAGMA/path/driver/attachment policy and final global manifest | must surround or be tied to the same admitted database state; not another row-semantic owner |
| non-database realization gate | codec/source/import/root hashes, API provenance, build closure, binding file | cannot be inferred from a green DB conjunction |

`[M]` Applying a canonical codec to original retained bytes is part of the applicable semantic contribution.
Proving the codec's source bytes, sole owner, imports, and deployable reachability is a non-database
realization gate. Confusing those two would either omit stored-byte validation or invent a runtime node from
a source record.

## 4. Top-level coverage ledger

| Domain | Database semantic owner result | Joint-session treatment | Source/build/codec treatment |
|---|---|---|---|
| sandbox profile parent | unique: `P_PROFILE` | independent node required | final codec/source/schema still need their own gates |
| service-principal namespace and seed | unique: `P_SERVICE` | independent node required | capture/seed writer/schema-source gates remain distinct |
| model-profile database parent | unique: A | safely nested in A; no `P_MODEL` DB node | P model source/codec/client provenance remains outside DB conjunction |
| singleton/binding/member/local restore | unique: A | independent A node | binding codec/file/repair/source gates remain outside DB predicate |
| asset/configuration/R-common facts | unique by inner R owners, orchestrated as `R*` | one outward atomic node | source and codec gates do not add runtime nodes |
| Session genesis and B1 route/lifecycle/recovery | unique: B1 | independent B1 node | physical B1 postimage remains missing |
| mutation/consumption/event/navigation | unique: B2 | independent B2 node | physical B2 postimage remains missing |
| Action/Transcript/proof/effect | unique: B3 | independent B3 node | physical B3 postimage and some semantic bytes remain missing |
| imported proof rows | intrinsic/proof-child publication: B3; genesis use and Workspace-candidate parent: B1 | nested under B3 plus disjoint B1 parent/graph facts | imported eight-object manifest is a source/build gate |
| imported ordinary-purpose row | unique: B2 | nested under B2 | imported five-object manifest is a source/build gate |
| imported PSE row | split facts: B1/B2/B3; holistic owner unresolved | cannot yet be nested wholesale or omitted | imported five-object manifest is a source/build gate, not a runtime answer |
| global schema/marker/catalog assertions | global publication/opener boundary, not one of the seven semantic owners | prerequisite/final aggregate gate | never inferred from a local row scan |
| B1 final binding-file recheck | unique: B1, cross-medium | outside the native DB joint session; one unordered conjunct with final `Jdb`, and both are required before capability escape | A supplies only its no-DB file helper/repair seam |

## 5. `P_PROFILE` fact matrix

| Atom | Table/row/constraint/reverse obligation | Unique semantic owner | Parent token or downstream edge | Coverage |
|---|---|---|---|---|
| `PP-01` | exactly one `platform_sandbox_profiles` row in a completed database | `P_PROFILE` | none | known |
| `PP-02` | exact id/digest/base-image tuple, adapter literal, configured image reference, component digests, canonical profile bytes, resource/network/guest values | `P_PROFILE` | validated profile seed | known semantically; physical declaration open |
| `PP-03` | fatal raw-byte decode, exact canonical reconstruction, four digest recomputations, and id formula equality | `P_PROFILE` | final P codec | known semantically; final codec owner/API open |
| `PP-04` | creation principal/trace/reason/time shape and exact service-parent correlation | `P_PROFILE` | `P_SERVICE` parent | unique child-edge owner |
| `PP-05` | singleton-birth-only, no second row, no post-singleton row, immutable, retained, and all no-replace conflict forms | `P_PROFILE` | authority-singleton existence is a guard input | known semantically; literal guards open |
| `A-03` | singleton's exact active profile selector and selector immutability | A, not `P_PROFILE` | `PP-01..03` parent | cross-reference to the A atom; no second fact |
| `PP-07` | Session-local startup/FAILED-recovery row snapshots the exact selected profile triple | B1, not `P_PROFILE` | `PP-01..03` parent plus A selector | no duplicate |

`[M]` The profile codec, source ownership, final table DDL, writer, and reader API are not completed-database
fact owners merely because they are needed to realize `PP-01..05`. They are prerequisite realization gates.

## 6. `P_SERVICE` fact matrix

| Atom | Table/row/constraint/reverse obligation | Unique semantic owner | Parent token or downstream edge | Coverage |
|---|---|---|---|---|
| `PS-01` | exactly one row in one-column `STRICT, WITHOUT ROWID` `platform_service_principals` | `P_SERVICE` | validated captured seed | known |
| `PS-02` | original native BLOB projection is 1..1024 bytes, fatal canonical UTF-8, no NUL, and byte-equal to the captured seed | `P_SERVICE` | pre-publication seed capture | known |
| `PS-03` | primary-key/exact-one, immutable, retained, no replace, no second insert | `P_SERVICE` | none | known |
| `PS-04` | exact Registry marker existence/value as part of completed publication | unresolved within the completed-session map; belongs to the global database structural/admission gate, not `P_SERVICE` | `platform_schema_migrations('registry', 7)` | outside the seven row-semantic nodes; exact cut remains open |
| `PP-04` | profile creator FK/correlation | `P_PROFILE` | service parent | cross-reference to the exact profile atom; no second fact |
| `PS-06` | A binding and local-restore creator/service correlation | A | service parent | child-owned |
| `PS-07` | R identity, asset, audit, and other R-owned service-attribution correlations | `R*` inner semantic owner for each child | service parent | child-owned |
| `PS-08` | B1 lifecycle/recovery/cleanup/orphan/restore attribution correlations | B1 | service parent | child-owned |
| `PS-09` | B2 Admin mutation and operation attribution; TURN remains null | B2 | service parent | child-owned |
| `PS-10` | any B3 effect/broker attribution that the final B3 schema actually declares | B3 | service parent | owner known; physical field set open |
| `PS-11` | Runtime-producer evidence is not service-namespace membership | B3 | separate retained producer parent | explicit exclusion |
| `PS-12` | namespace rejects every later birth once the exact Registry marker exists | `P_SERVICE` | `PS-04` marker parent | unique namespace-side seal predicate |

`[M]` `P_SERVICE` does not re-scan or reinterpret every child table. It proves the sole parent row. Each child
owner proves its own immediate exact FK and attribution correlation. Assigning all child edges again to
`P_SERVICE` would create duplicates and an unbounded global scanner.

`[M]` Seed capture, the initializer-only writer, exact namespace-source manifest, and root/import closure are
gates. The stored-row assertion in `PS-01..03` is the database contribution.

## 7. A fact matrix and safe model-parent nesting

| Atom | Table/row/constraint/reverse obligation | Unique semantic owner | Parent token | Coverage |
|---|---|---|---|---|
| `A-01` | exactly one complete `platform_authority_state(singleton=1)` row | A | global publication state | known semantically; final DDL open |
| `A-02` | positive deployment epoch and retained/no-replace singleton history | A | none | known |
| `A-03` | exact immutable sandbox-profile selector | A | `P_PROFILE` tuple | known |
| `A-04` | exact immutable BINARY UNIQUE `model_profile_digest` | A | one validated canonical P model source | known DB fact; final P source bytes open |
| `A-05` | TURN direct immediate model-digest FK and ADMIN-null arm | B2 | `A-04` parent | child-owned; not an A reverse scan |
| `A-06` | active binding triple all-null/all-non-null and exact retained parent | A | binding parent | known |
| `A-07` | positive next publication epoch, monotonic pointer publication, no reactivation, and counter exactness | A | binding parent | known |
| `A-08` | derived `fleet_deployment_binding_members` rows exactly reconstruct every ordered canonical v4 member/asset fact | A | R Session/C/asset parents | known semantically; physical projection open |
| `A-09` | member rows child-first; exact immediate Session/C parents and deferred binding parent | A | R parents and future A parent | known |
| `A-10` | retained `fleet_deployment_bindings` parent last, declared-member completeness, canonical payload/envelope reconstruction, id/digest/image/product-set equality | A | complete derived members | known semantically; exact DDL/codec open |
| `A-11` | immutable/retained/no-replace binding and member conflict closure | A | none | known semantically |
| `A-12` | `local_workspace_restore_operations` attribution/input/expected-to-claimed epoch shape and uniqueness | A | `P_SERVICE` parent | known semantically |
| `A-13` | sole exact deployment-epoch `+1` edge and restore-row reverse correlation | A | `A-12` | known |
| `B1-01` | active binding and member facts consumed by route/restore owners | B1 on each B1 child edge | A parent | cross-reference to the exact B1 child-edge family; no second fact |

`[M]` The shared label `platform_authority_state_model_profile` denotes the `A-04` singleton parent interface,
not a second table. A separate `P_MODEL` database verifier would double-own `A-04` and could disagree with
the complete singleton verifier. Nesting this database fact inside A is therefore required, not merely
permitted.

`[M]` The canonical P model source, final model codec, same-source client construction, and credential/provider
provenance remain non-database gates. A proves the retained digest only after receiving that validated source.

`[M]` A's immutable binding file is a cache/handoff, not DB authority. File validation and repair are outside
the native DB session. B1 owns the final DB-plus-file conjunction and the file-side recheck; every database
predicate remains with its semantic owner, and A owns only its local no-DB helper and repair provenance.
Accepted authority selects neither serial order between final `Jdb` and the final file recheck.

## 8. `R*` fact matrix

`[M]` The following rows remain separately owned internally even though C9 exposes one outward `R*` call.

| Atom | Table/row/constraint/reverse obligation | Inner semantic owner | Parent token or edge | Coverage |
|---|---|---|---|---|
| `R-01` | `platform_tool_manifest_version_content` exact one-row Tool body and local history guards | asset owner | Agent/asset parent | known |
| `R-02` | `platform_skill_version_files` dense ordered Skill files, raw bytes/count/size and local history guards | asset owner | Agent/asset parent | known |
| `R-03` | `platform_agent_asset_versions` exact parent identity/content idempotency/creator scope/content-complete seal | asset owner | R Agent/assertion and `P_SERVICE` | known |
| `R-04` | Tool/Skill fatal raw reconstruction and digest equality | asset owner | asset codecs | known |
| `R-05` | `platform_agent_config_asset_refs` exact kind/ordinal/id/digest rows, uniqueness, parent-deferred and asset-immediate edges | configuration owner | `R-03` asset parent | known |
| `R-06` | `platform_agent_config_versions` exact C, canonical JSON, counts, creator scope, refs-complete parent-last seal, current-pointer cross guard | configuration owner | Agent/assertion and refs | known |
| `R-07` | configuration and resolved-bundle raw reconstruction and digest equality | configuration owner | configuration codec | known |
| `R-08` | common completed-operation O, actor assertion A, typed audit E, and R-local Session/Web-binding, conversation, Agent/grant/policy, identity-ingress, and Registry-operation F intrinsic rows and retained history | R-common owner | R identity/policy parents | excludes asset/config F and the request-key-profile predicates isolated in `R-12` |
| `R-09` | common action/Actor/trace/scope reverse-totality joining O/A/E to R-local, asset, and configuration F rows | R-common owner | purpose-owner stored-fact observations | excludes B1's Session binding-last cross-SCC graph |
| `R-10` (summary cross-reference, not an atom) | named refinement view over the `R-08` Session/Web/conversation/Agent/grant/policy/identity-ingress/Registry-operation families and the `R-12` request-key-profile family | see `R-08` and `R-12`; no second verifier owner | their respective parent tokens | no second fact assignment; final literal owner postimage remains incomplete |
| `R-11` | Session-genesis cross-SCC binding-last completeness guard and the ten-node operation correlation | B1, not R-common | R-owned O/A/S/E/F rows | no duplicate |
| `R-12` | installation-bound Registry request-key profile raw cardinality/verifier/attribution state partition | R-common owner | installation and `P_SERVICE` parents | known semantics; physical role surface open |

`[M]` The only proved runtime edges are:

```text
R-01..04 asset completion
  -> R-05..07 configuration/reference completion
  -> R-08, R-09, and R-12 common completion
  -> outward R* completion
```

`[M]` The cross guards for asset-to-audit, config-to-audit, and config-to-current-Agent publication stay with
their declared R operation owners. B4 may catalog them but owns no predicate or statement.

## 9. B1 fact matrix

### 9.1 Ten-node Session-genesis partition

`[M]` B1 owns the graph correlation and binding-last classification. It does not steal intrinsic ownership
of the imported or R parent rows it writes in the one transaction.

| Genesis node | Intrinsic row owner | B1-owned atom | Parent tokens |
|---|---|---|---|
| O completed operation | R-common | exact Session-create request participation and operation edge | frozen request/Web scope |
| A actor assertion | R-common | exact current `SESSION_CREATE` participation and O/Actor/trace/C correlation | O, Actor, Web scope, C |
| S product Session | R-common | exact ACTIVE birth participation and A/O/Actor/trace/C correlation | R Agent/C |
| T0 Transcript proof | B3 | exact genesis shape and same-Session selection in this graph | imported proof table |
| W0 Workspace proof | B3 | exact genesis shape and same-Session selection in this graph | imported proof table |
| X0 PSE | holistic intrinsic owner unresolved | exact fresh PSE genesis shape and exact T0/W0 selection in this graph | PSE/proof rows |
| L0 Session-lazy scope | B1 | exact one `SESSION_LAZY`, `IDLE`, epoch-zero child | Session/profile/C |
| G0 Workspace allocator | B1 | exact same-Session allocator at one | Session |
| E `SESSION_CREATED` audit | R-common | exact graph-specific O/A/S/Actor/trace/Web/C correlation | O/A/S |
| F Web binding | R-common | exact final graph-specific Web/Session/O/A/E equality and binding-last totality | all nine predecessors |

`[M]` B1 alone rejects every strict subset, ordered prefix, cross-splice, wrong correlation, invalid foreign
substitution, and binding-with-missing-predecessor state. R-common and B3 still validate their intrinsic rows;
those predicates are disjoint.

### 9.2 Other B1 rows and edges

| Atom | Row class/constraint/reverse obligation | Unique owner | Parent tokens | Coverage |
|---|---|---|---|---|
| `B1-01` | route scopes, batches/members, route generations, prepared startups, and exact C/binding ownership | B1 | A binding and R Session/C | known semantic families; final tables/keys open |
| `PP-07` | Session-local startup/FAILED-recovery snapshot of the exact selected profile triple | B1 | `P_PROFILE` plus A selector | cross-reference to the exact profile-consumer atom; no second fact |
| `B1-02` | Session-lazy startup and takeover recovery | B1 | PSE, scope, profile, Workspace proof/candidate | known |
| `B1-03` | FAILED-boundary reconciliation refs/aggregate and lifecycle-recovery operation graph | B1 | PSE, Session, route/startup/restore | known |
| `B1-04` | Workspace allocator, candidates, restore operations, cleanup/orphan/residue receipts | B1 | Session/PSE/proof parents | known families |
| `B1-05` | claims, rotate/scope-command/executor/recovery/child-ref/release authority | B1 | A epoch/binding, R parents, PSE | known families |
| `B1-06` | B1 typed mutation-purpose parent rows | B1 | Session/PSE/route/recovery | known; B2 owns root linkage |
| `X-02/X-05/X-06/X-12` | PSE lifecycle, route, generation, admission, reconciliation, context, genesis, and Session-correlation projections | B1 | imported PSE row | cross-reference to the exact PSE atoms; no second fact |
| `B1-08` | staged-offline-restore DB transaction, handle fencing, unknown-outcome classification, and coordination of the final `Jdb` completion input | B1 coordination; each `Jdb` predicate stays with its semantic owner | A restore/epoch; all B1-B3 graphs | known owner boundary; exact manifest open; no edge to `B1-09` selected |
| `B1-09` | final exact binding-file recheck and the pre-escape `Jdb AND file` conjunction | B1 | A file helper and final `Jdb` | cross-medium and outside the joint DB node; neither `Jdb -> file` nor `file -> Jdb` selected |

## 10. B2 fact matrix

| Atom | Table/row/constraint/reverse obligation | Unique owner | Parent tokens | Coverage |
|---|---|---|---|---|
| `B2-01` | ordinary named-rowid `mutations` root, legal state/lease/route/source C/model/ingress/sequence fields | B2 | PSE, R Session/C/route, A model parent | known semantics; final physical postimage open |
| `B2-02` | five root history/status guards and route/lease/ingress/sequence/recovery/conflict-domain guards | B2 | same parents | known families |
| `B2-03` | `platform_actor_assertion_consumptions` exact eleven-column two-arm sum type | B2 | R assertion and Session | fixed semantic projection |
| `B2-04` | consumption PK, mutation-target UNIQUE, event-target UNIQUE, exact XOR, immediate assertion/mutation FKs, deferred event FK | B2 | R assertion; mutation/event children | fixed seven semantic constraints |
| `B2-05` | TURN mutation reverse totality for `SESSION_MESSAGE` | B2 | consumption | fixed deferred reverse |
| `B2-06` | RESUME mutation reverse totality for `SESSION_RESUME` | B2 | consumption | fixed deferred reverse |
| `B2-07` | navigation mutation reverse totality for `SESSION_TREE_NAVIGATION` | B2 | consumption | fixed deferred reverse |
| `B2-08` | steering-event birth requires prior consumption and consumption requires later exact event | B2 | consumption/event | fixed immediate plus deferred cycle |
| `B2-09` | `platform_interaction_events` provider tuple, Session/source ownership, queue/delivery transition, origin assertion/Actor/trace | B2 | R assertion/Session; PSE | known family |
| `B2-10` | navigation Request, per-attempt Binding, and at-most-one Result, including retry eligibility and source closure | B2 | mutation/PSE/B1 route; later B3 Action source | known family |
| `O-01..06` | imported ordinary-purpose intrinsic row, local birth/no-replace/immutable/retained constraints | B2 | PSE, A epoch, R Session/C, B1 route/reconciliation | cross-reference to the exact ordinary atoms |
| `O-07` | bounded exact-one root purpose XOR/UNION across ordinary and B1/B2 typed parents | B2 | all purpose parent rows | cross-reference to the exact reverse atom |
| `X-03/X-08` | PSE current Turn/Admin pointer, mutual exclusion, mutation-owner and admission correlation | B2 | imported PSE row | cross-reference to the exact PSE atoms |
| `B2-14` | B3 Action source link to exact retained ingress/steering/navigation source | B3, not B2 | B2 parent | child-owned downstream edge |

`[M]` Consumption existence alone never proves a consumer. Conversely a valid mutation/event/navigation row
without the applicable consumption cannot commit. All four arms remain B2-owned; there is no accepted generic
consumer node.

## 11. B3 and imported-proof fact matrix

| Atom | Table/row/constraint/reverse obligation | Unique owner | Parent tokens | Coverage |
|---|---|---|---|---|
| `B3-01` | ownerless immutable retained Action with four closed kinds and exact id/author/round/contributor shape | B3 | source edge is `B2-14` or `B3-07` | owner known; final DDL and input domains open |
| `B3-02` | one Action-scoped first-plan header anchored to first complete attempt | B3 | Action/attempt | owner known; physical relation open |
| `B3-03` | one immutable per-attempt seal over count, plan, owner, complete ordinal interval and root advance | B3 | Action/entries/mutation | owner known; physical relation open |
| `B3-04` | ordinary named-rowid Transcript entries, typed fields, raw canonical BLOB, four uniqueness interfaces, visibility and retained history | B3 | Session/Action/mutation | owner known; full physical declaration open |
| `B3-05` | `TranscriptEntryV1` fatal decode/re-encode and exact entry-content digest | B3 | B3 codec | fixed semantic formula |
| `B3-06` | complete plan equality, count, ordinals, parents/references/tool links and replay eligibility | B3 | first attempt/seals/entries | owner known; complete plan preimage unresolved |
| `B3-07` | retained Runtime-producer evidence minted only after private installed-pi frame consumption | B3 | private pi seam | owner known; physical parent/fork unresolved |
| `B3-08` | `platform_session_transcript_versions` intrinsic row, genesis/non-genesis shape, PK/UNIQUE, immutable/retained/no-replace | B3 | R Session, B2 mutation, B3 entry | unique imported-proof owner |
| `B3-09` | `platform_session_workspace_versions` intrinsic row, state/version/manifest shape, PK/UNIQUE, immutable/retained/no-replace | B3 | R Session, B2 mutation, B1 Workspace candidate | unique imported-proof owner |
| `B3-10` | proof birth, entry/candidate publication, selected-candidate, PSE selector and reverse closure | B3 | imported proofs, PSE, entries/candidates | unique reverse owner |
| `X-04/X-07/X-13` | PSE Transcript/Workspace selector tuple, reverse closure, and B3 publication/terminal transitions | B3 | imported PSE/proof rows | cross-reference to the exact PSE atoms |
| `B3-12` | retained effect intent as sole outbox authority and legal state transitions | B3 | mutation/Action/tool source | owner known; physical state vocabulary open |
| `B3-13` | append-only effect audit, attempt order, terminal/late/unknown outcomes and reconciliation | B3 | intent/provider observation | owner known; physical schema/broker open |
| B1 genesis T0/W0 edge | B1 genesis use of T0/W0 | B1, not B3 | `B3-08..09` parents | disjoint graph edge recorded in the B1 matrix |
| `B1-04` parent fact | B1 Workspace candidate intrinsic state | B1, not B3 | candidate parent for `B3-09` | cross-reference; no second fact |

`[A]` B3 ownership is known for several fact families whose complete semantic bytes are not. In particular,
the plan preimage/count/ordinal encoding, Action input domains, Runtime-producer physical parent, effect
request/result/audit domains, and complete physical proof late-guard set remain blockers. Naming B3 as owner
does not manufacture those missing predicates.

`[M]` The imported-proof constraints covered by `B3-08` and `B3-09` are exact:

| Imported proof row | Intrinsic shape and key constraints | Child-to-parent edges, all owned by B3 |
|---|---|---|
| Transcript version | nonnegative version; primary key `(org, agent, Session, version)`; alternate unique adds nullable head; version zero has null head/mutation and positive version has both non-null; immutable, retained, no replace | exact Session; publication mutation; committed Transcript entry |
| Workspace version | nonnegative version; primary key `(org, agent, Session, version)`; alternate unique adds nullable manifest; version zero is null-manifest `ABSENT` with null mutation; positive version has mutation and the exact `PRESENT`/`ABSENT`/`EXPIRED` manifest shape; immutable, retained, no replace | exact Session; publication mutation; Workspace manifest candidate |

`[M]` In the Session-genesis cut, B1 owns only the two genesis rows' participation in the ten-node graph.
B1 also retains its separately accepted Workspace-candidate/proof-parent edges, but it does not acquire the
proof tables' intrinsic key, shape, or history predicates.

## 12. Imported PSE exact split and unresolved aggregate

`[M]` The imported source contains one `platform_session_execution` table and exactly four local triggers:
birth shape, update shape, no replace, and retained. Its local source manifest is a build/schema gate. The
completed semantic row crosses three accepted operation owners.

| PSE atom | Exact field/constraint family | Semantic owner result | Reason |
|---|---|---|---|
| `X-01` | raw row identity, primary-key/cardinality domain, exact Session FK, and native representation | unresolved | the row is born in B1 but later updated by B2/B3 operations; no complete intrinsic verifier is accepted |
| `X-02` | lifecycle state, prepared/current route, generation, next generation, admission, last reconciliation | B1 | accepted route/lifecycle/recovery owner |
| `X-03` | current Turn/Admin pointer, mutual exclusion, DRAINING/root correlation | B2 | accepted mutation-root owner |
| `X-04` | Transcript version/head and Workspace version/manifest selector equality | B3 | accepted proof/selector owner |
| `X-05` | cwd and canonical environment/context | B1 | accepted Session execution/lifecycle owner |
| `X-06` | exact fresh X0 birth shape and T0/W0 selection in Session genesis | B1 | accepted ten-node graph owner |
| `X-07` | proof-selector existence and selected-proof reverse closure after later publication | B3 | accepted proof late-guard owner |
| `X-08` | current Turn/Admin pointer admission, exact mutation-root ownership, and B2-owned root transition | B2 | accepted mutation-root owner |
| `X-09` | row version/time changes exactly once when any payload field changes | unresolved | one local update predicate spans B1/B2/B3 fields |
| `X-10` | table-wide raw storage/cardinality validator, no-replace/retained history and full impossible-state classifier | unresolved | no accepted completed PSE aggregate owner |
| `X-11` | exact five-object source manifest, SQL bytes, TEMP/attached/name closure | imported source/build owner | gate, not semantic runtime owner |
| `X-12` | exact Session correlation when B1 creates/uses X0 and later lifecycle/route state | B1 | accepted genesis and lifecycle owner |
| `X-13` | B3-owned proof publication, finish, and abort transitions that change proof/context selectors or clear the exact Turn owner | B3 | accepted Action/Transcript/proof/effect operation owner |

`[A]` Two decision-neutral closures remain possible in principle:

1. partition every cross-field PSE predicate into sealed owner-specific evidence and explicitly designate one
   of B1/B2/B3 to own the residual full-row/history classifier; or
2. add one separately owned PSE semantic contribution to the joint manifest.

This preparation selects neither. Simply putting all PSE facts in B1 because B1 creates X0 would hide B2/B3
mutation and proof ownership. Putting them all in B3 because B3 publishes selectors would hide B1 lifecycle
and B2 mutation ownership. Running all three over the same `X-09`/`X-10` predicate would be duplicate
ownership.

## 13. Imported ordinary-purpose exact nesting

`[M]` The imported `platform_ordinary_admin_mutation_purposes` row is safely nested under B2 because B2 owns
the mutation root, its purpose XOR/reverse closure, and the pinned ordinary-purpose input.

| Atom | Constraint/parent | Owner |
|---|---|---|
| `O-01` | exact Session-scoped Admin operation id and closed ordinary purpose set | B2 |
| `O-02` | admission epoch, lifecycle/row-version/reconciliation prestate | B2 on the purpose child edge |
| `O-03` | source C, optional route tuple, and optional target C all-or-none/allowed-purpose shape | B2 |
| `O-04` | Session, deferred mutation, source/target C, route-generation, lifecycle-reconciliation, PSE, and A singleton parent correlations | B2 |
| `O-05` | birth requires exact current PSE owner/prestate and no existing mutation | B2 |
| `O-06` | no replace, immutable, retained | B2 |
| `O-07` | mutation root exact-one ordinary-or-typed purpose reverse closure | B2 |
| `O-08` | exact five-object imported source manifest | imported source/build owner; outside runtime conjunction |

`[M]` B1 remains the intrinsic owner of its typed purpose-parent rows and route/reconciliation parents. B2
owns only the mutation-root edge to those parents. That is the same parent/child split used throughout this
matrix.

## 14. Cross-owner parent and reverse ledger

| Parent/reverse relation | Parent intrinsic owner | Exact edge/reverse owner | Runtime edge implied? |
|---|---|---|---|
| service seed -> profile attribution | `P_SERVICE` | `P_PROFILE` | no |
| service seed -> A/R/B1/B2/B3 attribution rows | `P_SERVICE` | each child owner | no |
| profile row -> A selector | `P_PROFILE` | A | no |
| profile/A selector -> Session-local startup | `P_PROFILE` / A | B1 | no |
| model canonical source -> singleton digest | P model source gate / A parent | A | no runtime DB-node edge |
| singleton model digest -> TURN mutation | A | B2 | no |
| R Session/C/assets -> binding member | `R*` inner owners | A | no |
| A binding/member -> route/startup | A | B1 | no |
| asset parent -> config reference | asset owner | configuration owner | yes, only inside selected `R*` C9 orchestration |
| R O/A/E/F intrinsic rows -> Session-genesis graph | R-common | B1 | no outer reopen order |
| proof intrinsic rows -> Session-genesis T0/W0 use | B3 | B1 | no |
| Workspace candidate -> Workspace proof | B1 | B3 | no |
| mutation -> proof publication | B2 | B3 | no |
| entry -> Transcript proof | B3 | B3 | internal B3 only |
| proof -> PSE selector/reverse | B3 | B3 | internal B3 only |
| PSE current owner -> mutation root | PSE split | B2 | no outer order; PSE aggregate unresolved |
| ordinary/typed purpose -> mutation root exact-one | imported/B1/B2 parents | B2 | no |
| R assertion -> consumption | R-common | B2 | no |
| consumption <-> mutation/event reverse totality | B2 | B2 | internal B2 only |
| B2 interaction/navigation source -> Action | B2 | B3 | no outer reopen order |
| binding-last -> Session-genesis completeness | R binding intrinsic | B1 | internal B1 graph only |
| asset/config actor-fact reverse totality | purpose parent rows | R-common inside `R*` | selected `R*` inner order only |

`[M]` The table deliberately contains durable cycles such as B2 mutation/B3 proof/PSE selection without
creating cyclic runtime invocation. Each owner reads its facts from the same material snapshot and the final
join conjoins the results.

## 15. Minimal evidence-flow DAG

`[M]` The presently proved lower-bound DAG is:

```text
asset -> configuration -> R-common -> R*

P_PROFILE ----+
P_SERVICE ----+
A ------------+
R* -----------+--> completed database join Jdb
B1 -----------+
B2 -----------+
B3 -----------+
```

`[M]` The sole opener's path/driver/connection-policy/PRAGMA admission occurs before any session-bound
semantic capability may run. That is a lifecycle/admission edge into the common observation boundary, not an
eighth semantic verifier. The exact same-state placement of the global object manifest and both marker
assertions relative to that boundary remains `F-09`.

`[M]` Every outer node has only an edge to `Jdb`. There is no proved edge between any two outer nodes.
If the only outer nodes were these seven, every permutation would be a valid topological candidate; that
arithmetic is not a recommendation or order selection.

`[A]` The predecessor four-node list of 24 permutations is no longer a complete candidate set once
`P_PROFILE`, `P_SERVICE`, and A are admitted. It must not be reused or regenerated as a selected order before
the PSE coverage and carrier forks close.

`[A]` The graph is not yet complete because `X-01`, `X-09`, and `X-10` have no owner. If they are assigned behind one
existing node without duplicating another owner's facts, the seven-node shape can remain. If authority instead
creates a separate PSE contribution, that contribution gains its own edge to `Jdb`. The exact minimum DAG
therefore remains conditional on the PSE coverage decision.

`[M]` A shared connection/session/snapshot carrier is necessary for the conjunction but is not another
semantic predicate. Its owner, lifecycle, failure behavior, and outer call order remain material topology
choices. No accepted authority currently supplies those bytes.

`[M]` After `COMMIT` outcome classification, staged-restore capability escape requires the conjunction of
final `Jdb` and B1's final exact binding-file recheck. Accepted authority proves neither a `Jdb -> file` edge
nor a `file -> Jdb` edge. The work must be serial and non-overlapping, and no filesystem operation may occur
inside the native DB session.

`[A]` The two remaining cross-medium candidates are therefore `Jdb` then file and file then `Jdb`. Selecting
one is a Boss fork. This fork does not order the seven database nodes and supplies no evidence-carrier choice.

## 16. Nesting verdict

| Candidate nesting | Verdict | Reason |
|---|---|---|
| model DB parent inside A | required safe nesting | same singleton column and one complete A declaration |
| imported proof intrinsic verifier inside B3 | safe | B3 explicitly owns proof ledger and late proof closure |
| B1 T0/W0 genesis correlations inside B1 | safe | disjoint operation edges, not proof-row intrinsic semantics |
| imported ordinary intrinsic verifier inside B2 | safe | B2 owns ordinary input and mutation root XOR/reverse |
| `R*` inner asset/configuration/R-common composite | required | C9 preserves inner owners and exact inner order |
| entire PSE inside B1, B2, or B3 | unsafe without new authority | would hide two peer owners and leave cross-field facts ambiguous |
| `P_PROFILE` inside A | unsafe | profile table/canonical bytes are P-owned; A owns only selector/consumer edges |
| `P_SERVICE` inside any consumer | unsafe | one global parent has multiple child owners |
| A inside B1 restore | unsafe | B1 coordinates restore but A retains singleton/binding/restore-row semantics |
| B1, B2, or B3 inside another B node | unsafe | separate transaction/row/reverse owners and no authority transfer |
| imported source manifest inside Package-B build catalog | safe as a build gate only | does not discharge runtime row semantics |

## 17. Adversarial skip, double, overlap, and snapshot tests

`[C]` A later exact executable gate must include at least these families.

### 17.1 Skip tests

1. Corrupt exactly one `P_PROFILE` canonical byte while selector and all peers remain valid; skipping
   `P_PROFILE` must be the only way the faulty harness passes.
2. Change only the stored service seed bytes; every child remains parent-valid under a deliberately rebuilt
   fixture. Skipping `P_SERVICE` must be detected.
3. Corrupt one A singleton/model/binding/member/restore atom at a time while P/R/B peers remain valid.
4. Corrupt asset only, configuration only, and R-common reverse totality only; each must fail the applicable
   inner stage and prevent outward `R*` success.
5. Exercise every B1 ten-node strict subset and one-node cross-splice with all non-B1 facts valid.
6. Exercise all four B2 arms with consumption-only, consumer-only, wrong action, wrong Session, duplicate,
   and missing reverse closure.
7. Exercise B3 with a noncanonical entry, missing first-plan seal, missing attempt seal, interval gap,
   wrong source/producer/proof, and illegal intent/audit state.
8. Independently corrupt PSE lifecycle-only, mutation-pointer-only, proof-selector-only, and `X-09`/`X-10`
   holistic facts. The first three must identify B1/B2/B3 respectively; the last two must remain a hard
   unresolved-gate failure until an owner is selected.

### 17.2 Double-invocation tests

1. Invoke each outward node zero, one, and two times under a counting diagnostic wrapper. Only exactly one
   invocation may reach `Jdb`.
2. Give B4 both direct asset/configuration scanners and `R*`; reject the double scan before any row result can
   be accepted.
3. Register the same proof intrinsic predicate in B1 and B3; matrix lint must reject duplicate ownership even
   when both return success.
4. Register the service-child FK in both `P_SERVICE` and the child owner; reject the duplicate.
5. Register `model_profile_digest` as both A and a separate `P_MODEL` DB node; reject the duplicate.
6. Register PSE `X-09` or `X-10` in two owners as a workaround; reject rather than treating agreement as
   authority.

### 17.3 Overlap and substitution tests

1. Profile exact / A selector wrong, then profile wrong / A selector exact, to prove the P/A cutline.
2. Service parent exact / child attribution wrong, then service seed wrong / child correlation exact, to prove
   parent versus child ownership.
3. Proof row intrinsically corrupt but graph-correlated, then proof intrinsically valid but foreign-spliced
   into B1 genesis, to prove B3 intrinsic versus B1 graph ownership.
4. Workspace candidate valid but proof points elsewhere, then proof valid but candidate state impossible, to
   prove B1 parent versus B3 edge ownership.
5. Ordinary-purpose row valid but mutation root names a different typed parent, then root exact but ordinary
   row prestate wrong, to prove B2's complete closure.
6. B2 interaction/navigation source valid but B3 Action names a different valid source; B3 must fail.
7. R O/A/E/F rows individually valid but B1 Session graph cross-spliced; B1 must fail while R-common remains
   independently valid.
8. Give every parent a separately valid foreign row with the same apparent id but wrong BINARY scope bytes;
   the child owner must reject exact-correlation substitution.

### 17.4 Snapshot and evidence-flow tests

1. Prevent one owner from obtaining a complete raw observation; `Jdb` emits no database-state success and
   does not relabel availability failure as stored corruption.
2. Commit a writer between owner scans. A candidate carrier must prove one common material snapshot or fail;
   sequential fresh reads do not count.
3. Supply rows from two internally valid snapshots whose individual predicates all pass but whose cross-owner
   correlations never coexisted. The join must reject.
4. Shuffle source imports, shared groups, slot serialization, digest construction, and DDL installation while
   holding one accepted runtime observation constant. None may change runtime ordering.
5. Shuffle outer verifier order under a fixed complete snapshot. Until authority selects an evidence-flow
   edge, semantic disposition must remain invariant.
6. Fault carrier begin, bind, every owner read, join, cleanup, and close. No partial owner-success vector may
   escape as a completed verdict.
7. Enumerate both serial post-classification cross-medium candidates without selecting one. A later exact
   packet must test its selected order, reject the other order, reject concurrency, and prove no filesystem
   operation occurs inside the native DB session.

## 18. Unresolved fork and blocker ledger

| Id | Unresolved item | Why it blocks |
|---|---|---|
| `F-01` | holistic PSE owner for `X-01`, `X-09`, and `X-10` | seven-node coverage is not total without it |
| `F-02` | exact PSE owner-specific evidence partition if PSE remains nested | overlapping full-row validation would duplicate authority |
| `F-03` | P final profile schema/codec owner and final model source/client provenance | P and A nodes cannot be realized or source-closed |
| `F-04` | A exact v4 codec, DDL, DB/file/repair roles and physical parent signatures | A semantic owner is known but verifier bytes do not exist |
| `F-05` | B1/B2/B3 complete physical row, constraint, reverse, reader, and reopen postimages | semantic families are not executable contributions |
| `F-06` | B3 plan/input/producer/effect semantic bytes | some B3 predicates themselves remain incomplete |
| `F-07` | same-material-snapshot carrier, lifecycle, cleanup, and failure contract | independent correct scans can still observe different states |
| `F-08` | exact finite current/collision-position manifests for ACTIVE operations | completed-global coverage does not answer ACTIVE classification |
| `F-09` | global manifest/marker/opener cut relative to the joint semantic session | local semantic green cannot prove global object/marker closure |
| `F-10` | relative serial order of final `Jdb` and the final exact binding-file recheck | U13 requires both after `COMMIT` classification and before escape, but accepts neither cross-medium edge |

`[M]` `F-08` is deliberately outside the completed-global DAG. ACTIVE classification remains
operation-specific and cannot default to all seven nodes or reuse `R*` without a separately accepted
position manifest.

## 19. Adversarial review of this preparation

The audit was attacked at the five most likely failure points:

1. **Shared order became runtime order.** Correction: every shared/source/import/digest edge is kept in the
   gate column; only the accepted C9 inner sequence remains a runtime edge.
2. **One row meant one owner.** Correction: shared rows are partitioned by intrinsic, child-parent, reverse,
   and operation-graph atoms. Proof and Session-genesis ownership no longer overlap.
3. **PSE was silently assigned to B1.** Correction: accepted B1/B2/B3 projections are listed separately and
   the cross-field/full-row atoms remain unresolved.
4. **Service parent became a global child scanner.** Correction: `P_SERVICE` proves only the exact seed; every
   consumer edge belongs to its child owner.
5. **Database success became whole restore success or cross-medium order.** Correction: B1's final file
   recheck remains outside the DB joint session; final `Jdb` and file recheck are unordered conjuncts after
   `COMMIT` classification and before escape, with neither relative edge selected.

`[A]` Artifact-integrity disposition after those corrections: no known duplicate fact assignment is treated
as accepted, every known uncovered atom is explicit, and no physical choice is made. This does not resolve
the blocker ledger.

## 20. Preparation verdict

```text
FACT TAXONOMY: COVERED AS UNIQUE-OWNER OR EXPLICIT-UNRESOLVED LEDGER
PROVED OUTER RUNTIME EDGES: NONE
PROVED INNER RUNTIME EDGE: ASSET -> CONFIGURATION -> R-COMMON
SAFE NESTING: P_MODEL-DB IN A; IMPORTED PROOF IN B3; IMPORTED ORDINARY IN B2
UNSAFE/UNRESOLVED NESTING: WHOLE PSE
CROSS-MEDIUM U13 ORDER: UNRESOLVED Jdb-THEN-FILE OR FILE-THEN-Jdb; NO CONCURRENCY
COMPLETED DATABASE CONJUNCTION: NOT CLOSED
NO PASS
NO ORDER / NO API / NO SQL / NO PATH / NO SOURCE / NO HASH CHOICE
```
