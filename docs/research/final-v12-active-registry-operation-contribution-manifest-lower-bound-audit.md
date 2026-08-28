# Final-v12 ACTIVE Registry-operation contribution-manifest lower-bound audit

Status: research-only / decision-neutral ACTIVE-manifest audit / semantic lower bound only / physical
manifest not closed / no implementation authority / STOPPED.

`[M]` This audit enumerates the eleven accepted Registry/Admin write-route families and derives the minimum
semantic owner coverage needed to classify one submitted handle after an ambiguous writer completion. It
separates current-operation facts, random-id owner/reverse positions, and graph-completeness parents. It does
not select a carrier, API, SQL, DTO, path, source, hash, root, shared-record realization, result spelling,
runtime order, or implementation.

`[M]` The unaccepted native-snapshot topology packet at SHA `f1adc3f7...d2cd` is not authority here. This
audit neither accepts it nor relies on its candidate topology. The accepted eleven-route semantics and the
reviewed owner oracles are sufficient to derive the lower bound below; the physical manifest remains open.

`[M]` Only `[M]`, `[C]`, and `[A]` are evidence labels in this file. `[M]` identifies accepted authority or a
mechanical consequence of pinned bytes; `[C]` identifies a candidate lower-bound formulation for later
confirmation; `[A]` identifies an unresolved physical or ownership-placement gate. Symbolic names in this
file are analysis notation, never proposed program identifiers.

## 1. First-principles result

`[M]` The classifier question is not “did this route's own final row appear?” It is whether one complete
snapshot proves exactly one of these mutually exclusive durable states over every handle-bound random-id
owner/reverse position and all closure needed to validate an occupant:

1. every required position is clean absent;
2. the exact current operation is complete, exclusive, and reverse-total;
3. the current operation is absent, at least one required position is occupied, and every occupant belongs
   exclusively to complete internally valid foreign graphs;
4. a partial, mixed, duplicated, swapped, wrongly correlated, malformed, or impossible state exists; or
5. no complete snapshot was obtained, so no database-state class exists.

`[M]` All eleven accepted routes mint `WRITE_OPERATION`, `ACTOR_ASSERTION`, `ACTOR_AUDIT_EVENT`, and `TRACE`
ids. Consequently, every route shares one cross-family collision core even when its current fact owner is R,
the configuration purpose owner, the asset purpose owner, or B1. Operation-specificity remains real: five
additional random-id domain kinds occur on five routes: Agent on `01`, Tool-manifest version on `05`, Skill
version on `06`, conversation on `07`, and Session on `0b`. The exact current graph also differs by route.

`[M]` B3 is not the current writer for any of the eleven Registry routes and owns none of their random ids.
It is nevertheless a semantic reverse-position/foreign-completeness participant for all eleven: every route
mints an assertion id and a trace id, while the accepted B3 Action projection retains
`origin_actor_assertion_id` and `origin_trace_id` and closes them against retained source evidence. Ignoring
those B3 positions could misclassify a B3-only partial/malformed reverse occupation as clean absence, or
accept an incomplete foreign graph as a complete collision.

`[A]` That B3 conclusion closes semantic membership only. B3's physical Action, source, seal, entry, proof,
effect, statement, raw-observation, and classifier bytes do not exist. Therefore no route has a physically
closed B3 contribution today.

`[A]` The earliest B3 hard blocker is semantic-byte closure, before DDL or a carrier can be selected. The
reviewed B3 oracle withholds the complete `entry_plan_digest` preimage because the complete item/field/vector
order, count/ordinal representation, and general plan-local parent/reference representation are not frozen.
The independently reproduced `entry_content_digest` goldens prove individual entry bodies only; they cannot
prove a complete Action plan, first-plan seal, attempt seal, or foreign B3 graph. Because B3 participates in
all eleven manifests, this one gap blocks physical realization of every route's complete foreign classifier.

## 2. Current-byte evidence pins

`[M]` Snapshot date: 2026-08-21. These identities were recomputed from raw current-worktree bytes. They are
documentation inputs only and select no future source or implementation hash.

| Label | Input | SHA-256 | LF / bytes | Use in this audit |
|---|---|---|---:|---|
| `[M]` | `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4,381 | process, confirmation, no-compatibility, and review rules |
| `[M]` | `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | owner, state, trust, and evidence boundaries |
| `[M]` | `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | 5,737 / 444,845 | accepted final-v12 semantics |
| `[M]` | `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 | rejected partial, mixed-state, and unknown-COMMIT shortcuts |
| `[M]` | `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 | current cross-owner semantic graph |
| `[M]` | prerequisite semantic packet / receipt | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` / `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | 649 / 48,916; 46 / 3,595 | accepted U2/U6/U7/U8/U11-U14 semantics |
| `[M]` | Registry/Admin literal-completion packet / receipt | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` / `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | 1,351 / 82,844; 69 / 3,791 | accepted eleven routes, random-id kinds/order, owner direction |
| `[A]` | R profile/four-way oracle | `75865b9db1b5b22647e2e8b32313a4716194af237186a5a5a6ce54c3ec0d0215` | 640 / 37,108 | reviewed complete-snapshot partition and owner firewall |
| `[A]` | B1 Session-genesis oracle | `6d2c56ee041cbf053b453830cec9ae4dac754c1b977f7caf3269cac86bc2e079` | 490 / 31,768 | reviewed ten-node current/foreign/corrupt partition |
| `[A]` | B2 assertion-consumption oracle | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | 592 / 33,331 | reviewed consumable partition and four consumer arms |
| `[A]` | B3 Action/Transcript oracle | `9623fe5268c95d5c874a77906b70784f62e02682574c3d56e57f48bc2f3843f3` | 812 / 51,793 | reviewed B3 semantic projection and physical gaps |
| `[A]` | A-local v4 gap oracle | `6edc78720934bb751d4b2d82192ce7cdb32d525f8afdbd424d2f032032caf01f` | 515 / 40,925 | reviewed binding/restore semantic boundary and missing physical bytes |
| `[A]` | P profile/model gap oracle | `1ee2f22dcafa1f950489686e143f42e772c6418342c2633cb1ad661b7feefdb2` | 595 / 36,825 | reviewed predecessor parent obligations and physical gaps |
| `[A]` | C-fork contribution/order preparation | `c8089aff2090376dfd93d8cc00568ec33203d7814860c7235390c3423697503a` | 602 / 46,959 | unaccepted STOPPED/reviewed analysis input; no manifest selection or authority |

`[M]` Load-bearing coordinates include umbrella U2 at lines 153-181, U6 at lines 227-262, U7-U9 at lines
264-313, U11-U14 at lines 337-413; the accepted route/random-id tables at completion-packet lines 585-653 and
905-944; R's complete-snapshot partition at oracle lines 81-115 and 254-325; B1's classifier at lines
110-180 and complete Web/Session/C correlations at lines 212-231; B2's owner/projection/matrix at lines 44-85
and 159-187; B3's accepted Action projection in the living spec at lines 6690-6755; purpose Agent/asset
positions in the living spec at lines 455-525 and 640-648; A-local member and trace positions there at lines
3740-3791, 2640-2679, and 3848-3854; and P profile trace/service attribution at decisions lines 2921-2949.

## 3. Vocabulary and owner-coverage notation

`[M]` A **random-id position** is an owning or reverse-reference position in the same random-id domain. A
position can be absent, belong to the exact current graph, belong to a foreign graph, or be partial/mixed.

`[M]` A **closure parent** is not itself a collision position merely because an operation graph references it.
For example, the deployment service-principal seed is a mandatory parent of Registry attribution, but the
service-principal id is not one of the submitted handle's random ids.

`[C]` The audit uses these semantic coverage symbols:

```text
R     R-local O/A/E plus R-owned fact and owner/reverse positions
CFG   configuration-purpose fact, C/reference, and purpose-local positions
AST   asset-purpose fact, child/parent/content, and purpose-local positions
B1    Session-genesis and other B1 owner/reverse positions and graph closure
B2    consumable assertion, consumption, mutation/event/navigation positions and reverse closure
B3    Action/source/attempt/entry/proof/effect positions and reverse closure
A     A-local singleton/binding/member/restore positions and closure
PP    P sandbox-profile parent and its creation-attribution positions
PM    P singleton model-profile parent, when a selected foreign mutation/Action graph requires it
PS    P service-principal seed parent required by service-attributed Registry and imported facts
```

`[M]` These are semantic coverage obligations, not a selected runtime node list. A later accepted coverage map
may prove that one owner contribution discharges an imported parent without adding a separate invocation. It
may not omit the semantic obligation, duplicate its owner, or move another owner's SQL into the classifier.

## 4. Accepted eleven-route inventory

`[M]` The route tags, names, actions, and random draws below are accepted bytes. All rows contain the common
four-domain core `WRITE_OPERATION -> ACTOR_ASSERTION -> ACTOR_AUDIT_EVENT -> TRACE`, with any extra target id
inserted at the accepted position shown in the source draw schedule.

| Tag | Named route | Actor-fact action | Extra random domain | Current semantic graph owner(s) |
|---:|---|---|---|---|
| `[M] 01` | create Agent | `AGENT_CREATE` | Agent | R owns O/A/E and Agent fact |
| `[M] 02` | set organization-admin grant | `ORG_ADMIN_GRANT_MANAGE` | none | R owns O/A/E and selector/revision fact |
| `[M] 03` | set Agent-admin grant | `AGENT_ADMIN_GRANT_MANAGE` | none | R owns O/A/E and Agent-scoped selector/revision fact |
| `[M] 04` | publish configuration | `CONFIG_PUBLISH` | none; version is a dense successor | R owns O/A/E; CFG owns complete C/reference fact; AST verifies referenced assets |
| `[M] 05` | publish Tool manifest | `ASSET_PUBLISH` | Tool-manifest version | R owns O/A/E; AST owns Tool child/parent/content fact |
| `[M] 06` | publish Skill version | `ASSET_PUBLISH` | Skill version | R owns O/A/E; AST owns Skill child/parent/content fact |
| `[M] 07` | create conversation | `CONVERSATION_MANAGE` | conversation | R owns O/A/E and conversation selector/revision fact |
| `[M] 08` | set conversation status | `CONVERSATION_MANAGE` | none | R owns O/A/E and conversation selector-CAS/revision fact |
| `[M] 09` | set conversation-Agent membership | `INTERACTION_POLICY_MANAGE` | none | R owns O/A/E and membership selector/revision fact |
| `[M] 0a` | set interaction grant | `INTERACTION_POLICY_MANAGE` | none | R owns O/A/E and interaction-grant selector/revision fact |
| `[M] 0b` | create Session | `SESSION_CREATE` | Session | R owns O/A/product Session/E/Web fact and C parents; B1 owns the complete ten-node transaction/classifier with binding last |

`[M]` Routes `05` and `06` share one action but not a route tag, target kind, request domain, random target-id
kind, or complete fact graph. Routes `07` and `08` likewise share one action but remain distinct birth and CAS
families. The eleven named route families map to eight distinct actor-fact action values. Merging routes by
shared action would destroy exact current-handle comparison.

## 5. Common random-id collision core

### 5.1 Why each semantic owner enters

| Label | Coverage | Current-position applicability | Collision/reverse applicability for every route | Physical status |
|---|---|---|---|---|
| `[M]` | R | current O/A/E for all eleven; complete R-local fact for seven R routes and the R-owned portion of three purpose routes plus B1 route `0b` | common O/A/E/trace ids can belong to any complete R actor-fact graph; R also owns local owner/reverse positions | R exact literal/classifier bytes remain unfinished |
| `[M]` | CFG | current for `04`; current-C closure for `0b` | a common random id can belong to a foreign configuration publication; a foreign graph is not complete without its purpose-owned C/reference facts | purpose SQL exists only as conditional predecessor bytes; contribution/carrier absent |
| `[M]` | AST | current for `05/06`; referenced-asset closure for `04` and exact-C closure for `0b` | a common random id can belong to a foreign asset publication; asset parent/content completeness remains owner-private | purpose contribution/carrier absent |
| `[M]` | B1 | current complete ten-node graph only for `0b` | a common random id can belong to a foreign Session-genesis/B1 graph; the `0b` Session id also has B1 owner/reverse positions | semantic oracle exists; physical selector/DDL/SQL/carrier absent |
| `[M]` | B2 | never a current actor-fact Registry graph; exact current actor-fact A must have no B2 consumption | the candidate assertion/trace can belong to a foreign consumable assertion plus one of four B2 consumer arms; B2 must prove absence or complete consumer/reverse closure | semantic oracle exists; physical owner/DDL/SQL/carrier absent |
| `[M]` | B3 | never a current Registry graph | accepted Action facts retain assertion and trace reverse positions; B3 must prove their absence or validate every present B3 graph needed for foreign completeness | semantic projection exists; physical graph/classifier/carrier absent |
| `[M]` | A | never a current Registry graph | A-local retained binding/restore attribution carries trace positions; Agent/asset/Session member references add route-specific reverse positions | final v4 DDL/rows/reader/classifier/carrier absent |
| `[M]` | PP | never a current Registry graph | fresh profile creation retains trace attribution; its position must not be ignored when the candidate trace is classified | parent DDL, fields, reader/classifier/carrier absent |
| `[M]` | PS | graph-completeness parent for every service-attributed current and foreign Registry fact; not a handle random-id position | a purported complete foreign R/purpose/B1/Admin fact is incomplete when its service-attribution parent is absent, mismatched, or malformed | seed local seam exists; joint-session coverage placement absent |
| `[A]` | PM | no direct current Registry fact | required when the candidate trace/assertion selects a foreign B2/B3 graph whose owner mutation is a Turn and whose complete closure therefore includes the singleton model-profile parent | exact P model codec/parent API and coverage placement absent |

`[M]` B2 and B3 inclusion does not violate the disjoint assertion partition. The current Registry assertion is
an actor-fact assertion and therefore must have no B2 consumption or B3 Action use. The same candidate id may,
however, already belong to a foreign consumable assertion/consumer/Action graph. The classifier must observe
both possibilities before it can distinguish exact-current, complete-foreign, and corruption.

`[M]` PS is deliberately classified as a parent verifier, not a random-id scanner. PP and A enter the
random-id side only for accepted trace or other route-specific reverse positions; their broader semantic
graphs remain separately owned.

### 5.2 Operation-specific extra random domains

| Label | Route | Extra domain | Additional owner/reverse coverage beyond the common core |
|---|---|---|---|
| `[M]` | `01` create Agent | Agent | all R Agent owner/reverse positions; CFG/AST, B1, B2, B3, and A rows or complete graphs that retain the Agent identity; exact PP/PM/PS parents only when selected by a complete occupant graph |
| `[M]` | `05/06` asset publication | Tool/Skill asset version | AST parent/child/content owner positions; CFG outgoing-reference positions; A binding-member asset positions; any complete imported parent graph selected by those facts |
| `[M]` | `07` create conversation | conversation | R conversation owner/reverse positions; B1 Web-scope/complete-genesis closure; B2 event/navigation positions; B3 retained-source reverse positions |
| `[M]` | `0b` create Session | Session | R product/Web owner/reverse positions; complete B1 graph; B2 mutation/event/navigation positions; B3 Action/Transcript/proof/effect positions; A binding-member positions |

`[M]` Routes `02/03/04/08/09/0a` add no random target id. Their retained target/prestate is still part of
exact-current and route-specific clean-absence refinement; it does not become an additional random-id domain.

## 6. Per-route semantic manifest lower bound

`[C]` Let `K` denote the common semantic coverage set:

```text
K = R + CFG + AST + B1 + B2 + B3 + A + PP + PS + conditionally PM
```

`[M]` `K` does not mean every owner performs a global reopen for every invocation. It means every listed owner
has at least one applicable current, collision, reverse-position, or foreign-closure obligation because all
routes share the four common random ids. Each contribution must be restricted to the operation's fixed ids,
positions, and required closure. Unrelated rows or a whole-store success boolean are inadmissible.

`[M]` The next matrix expands `K` without pretending that every obligation is a direct random-id scan:

```text
C       exact-current contribution owned or verified by this semantic owner
D(x)    confirmed semantic owning/reverse position for random-id domain x; no physical placement implied
F       owner-private completion needed when a candidate id selects a foreign graph
P       non-random graph-parent integrity check
E(x)    semantic position or graph-closure coverage for the route's extra random-id domain x
COND    required only when the selected complete foreign branch contains that parent
```

`[M]` `core` below means the four submitted Registry domains O/A/E/trace. A purpose or B1 `F` cell says its
private graph must close a foreign graph selected through those ids; it does not assert that every core id is
stored directly by that owner. B3 `D(A/trace)` is a retained reverse-reference obligation, never ownership of
a Registry-minted id. PS `P` is only a parent check and is never `D` or `E`.

| Route | R | Purpose: CFG/AST | B1 | B2 | B3 | A-local | Applicable P obligations |
|---|---|---|---|---|---|---|---|
| `[C] 01` | `C + D(core) + E(Agent) + F` | `F + E(Agent)` | `F + E(Agent)` | `D(A/trace) + F + E(Agent)` | `D(A/trace) + F + E(Agent)` | `D(trace) + F + E(Agent)` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 02` | `C + D(core) + F` | `F` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 03` | `C + D(core) + F` | `F` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 04` | `C + D(core) + F` | `C(CFG + AST reference closure) + F` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 05` | `C + D(core) + F` | `C(AST Tool) + F + E(Tool version)` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F + E(Tool version)` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 06` | `C + D(core) + F` | `C(AST Skill) + F + E(Skill version)` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F + E(Skill version)` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 07` | `C + D(core) + E(conversation) + F` | `F` | `F + E(conversation)` | `D(A/trace) + F + E(conversation)` | `D(A/trace) + F + E(conversation)` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 08` | `C + D(core) + F` | `F` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 09` | `C + D(core) + F` | `F` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 0a` | `C + D(core) + F` | `F` | `F` | `D(A/trace) + F` | `D(A/trace) + F` | `D(trace) + F` | `PP D(trace)+F; PS P; PM COND` |
| `[C] 0b` | `C + D(core) + E(Session) + F` | `C(CFG/AST exact-C closure) + F` | `C + F + E(Session)` | `D(A/trace) + F + E(Session)` | `D(A/trace) + F + E(Session)` | `D(trace) + F + E(Session)` | `PP D(trace)+F; PS P; PM COND` |

`[A]` Every cell above is a confirmed semantic lower bound, not proof of a complete physical position list.
`D`, `F`, `P`, and `E` describe different obligations and must not be collapsed into one generic collision
boolean. The unresolved exhaustive position inventory may add coverage; it may not subtract a confirmed cell.

| Label | Route | Exact current graph lower bound | Collision/reverse lower bound | B3 disposition |
|---|---|---|---|---|
| `[C]` | `01` create Agent | R O/A/E/Agent + PS parent | `K` plus Agent-domain R/CFG/AST/B1/B2/B3/A coverage | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `02` set organization grant | R O/A/E/selector/revision + PS parent | `K` common core | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `03` set Agent grant | R O/A/E/Agent selector/revision + PS parent | `K` common core | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `04` publish configuration | R O/A/E + CFG complete C/reference + AST referenced-asset closure + PS parent | `K`; no random configuration-version domain | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `05` publish Tool manifest | R O/A/E + AST complete Tool graph + PS parent | `K` plus Tool-version AST/CFG/A coverage | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `06` publish Skill version | R O/A/E + AST complete Skill graph + PS parent | `K` plus Skill-version AST/CFG/A coverage | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `07` create conversation | R O/A/E/conversation birth + PS parent | `K` plus conversation-domain R/B1/B2/B3 coverage | **included** for both common and conversation-source reverse coverage; physical unresolved |
| `[C]` | `08` set conversation status | R O/A/E/conversation CAS/revision + PS parent | `K` common core | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `09` set conversation-Agent membership | R O/A/E/membership selector/revision + PS parent | `K` common core | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `0a` set interaction grant | R O/A/E/interaction selector/revision + PS parent | `K` common core | **included** for common assertion/trace reverse absence and foreign completeness; physical unresolved |
| `[C]` | `0b` create Session | R O/A/product Session/E/Web + B1 complete ten-node graph + CFG/AST exact-C closure + PS parent | `K` plus Session-domain B1/B2/B3/A reverse coverage | **included** for common assertion/trace and Session-scoped reverse coverage; physical unresolved |

`[M]` There is no B3-excluded Registry route under the accepted eleven-route draw schedule because no route
omits both assertion and trace. B3 would be excluded only from a future operation whose complete manifest
proved no B3-owned/reverse position and no B3 closure path. No such accepted operation exists here.

`[A]` The table is not a selected invocation list. The later exact coverage packet must decide, with owner
evidence, whether A/PP/PM/PS obligations are discharged inside an existing owner-private contribution or are
separate fixed contributions. It must also prove there are no additional owners or reverse positions in the
final physical graph. Until then `K` is a semantic lower bound, not a complete physical manifest.

## 7. Five-state classification and unknown-COMMIT preservation

| Label | Complete observation predicate | Durable-state meaning | Allowed consequence after ambiguous `COMMIT` |
|---|---|---|---|
| `[M]` | every required current/collision/reverse position is absent and the exact operation-owned prestate is complete | clean absence / exact rollback candidate | route-specific clean-absence refinement may produce exact rollback, asset content convergence/collision, or configuration revision outcome; retry still requires a separate current authorized gate |
| `[M]` | the current route's entire graph is present, exclusive, intrinsically valid, and forward/reverse-total | exact current completion | durable outcome may be exact committed; later disclosure still requires fresh authorization and route-specific receipt reconstruction |
| `[M]` | no current fragment; at least one required position is occupied; every occupant belongs exclusively to complete internally valid foreign graphs; every other position absent | complete foreign collision | non-disclosing id collision; old handle is not retried or redrawn; prepare a new handle through the separate authorized path |
| `[M]` | any partial, mixed, duplicate, cross-splice, malformed native value, missing parent/reverse, impossible correlation, or wrong-current owner/correlation outside a complete foreign graph in a complete snapshot | corrupt stored state | fail closed with zero repair, normalization, foreign disclosure, or semantic-conflict coercion |
| `[M]` | any required open/prepare/bind/step/cardinality/I/O/snapshot read did not complete | no complete snapshot | emit no database-state class; after ambiguous `COMMIT`, `COMMIT_OUTCOME_UNKNOWN` remains the primary outcome |

`[M]` No-complete-snapshot is not stored corruption and not a fifth durable database-state value. Conversely,
once one complete snapshot exists, malformed or incomplete stored state cannot be relabeled availability
failure. A required cleanup failure after complete observation may suppress outward success but cannot rewrite
the durable class.

`[M]` `COMMIT_OUTCOME_UNKNOWN` remains primary until exact current completion, exact rollback, complete foreign
collision, or corruption is established from a complete snapshot under the operation's accepted taxonomy. A
close, cleanup, or availability error is subordinate evidence; it cannot replace the unknown durable outcome
or manufacture success.

## 8. Missing physical evidence that prevents closure

`[A]` The semantic lower bound cannot become a physical manifest until all of these are frozen and reviewed:

1. one exhaustive per-random-domain inventory of every owning and reverse-reference position in R, CFG, AST,
   B1, B2, B3, A, and applicable P state, including native storage class, cardinality, and graph grouping;
2. final accepted R/CFG/AST physical position and classifier evidence, plus exact B1, B2, B3, A, PP, and PM
   relations, constraints, guards, source owners, readers, and complete graph classifiers; current semantic
   oracles and conditional drafts are not substitutes;
3. before item 2 can close B3, one Boss-confirmed complete `entry_plan_digest` preimage and independent
   goldens covering exact item/field/vector order, count/ordinal bytes, presence/length frames, and
   root/external/plan-local reference representation; entry-content goldens alone earn zero plan/classifier
   credit;
4. an exact obligation-to-owner-to-contribution coverage map proving where PS and other imported parents are
   checked, with no missing or duplicate owner and no foreign SQL transfer;
5. operation-scoped owner-private evidence sufficient to distinguish absence, exact current, complete foreign,
   and corruption without raw rows, generic booleans, counts, or digests;
6. a same-material-snapshot lifecycle carrier for all required contributions, plus terminal role invalidation,
   transaction end, close, cleanup, and stable primary/subordinate failure behavior;
7. the true semantic join owner for each route, an exact fixed manifest and total order after evidence-flow
   edges are known, and skip/double/reorder/reentry negatives;
8. complete dual-driver raw-row and interleaving fixtures that inject current/foreign/partial occupation at
   every final position and prove one complete old or new snapshot, never a mixed assembly; and
9. exact unknown-COMMIT, process-loss, cleanup-failure, disclosure/retry, and stable failure-object tests for
   every route-specific refinement.

`[A]` The current R conditional literal draft's eight scanner labels and local position table are useful gap
evidence but are not accepted final authority and omit final B3/A/P positions. They cannot close item 1 by
being copied into this audit.

## 9. Adversarial oracle lower bound

| Label | Attack | Required result |
|---|---|---|
| `[C]` | skip B3 for any accepted route, then place the candidate assertion or trace only in a malformed B3 reverse graph | corruption, never clean absence or complete foreign collision |
| `[C]` | report B3 local success without complete Action/source/seal/entry/proof/effect closure required by the occupied graph | corruption; no digest/count shortcut |
| `[C]` | treat PS existence as a random-id collision position or let it authenticate the caller | reject the classifier design; PS is a parent-integrity obligation only |
| `[C]` | omit CFG/AST/B1 because the current route is R-owned | reject; a common random id may belong to a complete foreign purpose/B1 graph |
| `[C]` | treat actor-fact assertion as B2-consumable or ignore a foreign consumable assertion's B2 graph | corruption; the partitions remain disjoint and B2 absence/closure is explicit |
| `[C]` | classify clean absence from only O or from R-local scans while A/PP/B3 reverse positions are unread | no complete snapshot / manifest incomplete; never rollback |
| `[C]` | exact current graph plus one complete foreign position | corruption, not current completion and not collision |
| `[C]` | two complete foreign graphs occupy disjoint ids with no current/partial/mixed position | complete foreign collision, without disclosing either graph |
| `[C]` | one complete and one partial foreign graph occupy different ids | corruption |
| `[C]` | read contributions from independent snapshots around a concurrent commit | never success; require one complete old/new snapshot or no complete snapshot |
| `[C]` | read failure after ambiguous `COMMIT` is mapped to corruption, rollback, or generic unavailable | preserve `COMMIT_OUTCOME_UNKNOWN` primary; no durable class |
| `[C]` | cleanup failure replaces an established durable class or permits outward success | preserve durable class as primary evidence and suppress success under the later cleanup contract |

## 10. Self-adversarial review and disposition

`[M]` This audit was attacked against the five most likely failure modes:

1. **Current owner confused with collision owner.** The route table separately records the current graph and
   the common foreign/reverse lower bound. CFG/AST/B1/B2/B3/A/P are not called current writers where they are
   only collision or closure participants.
2. **B3 omitted because it mints no Registry id.** B3 inclusion follows from accepted assertion/trace reverse
   positions, not id ownership. Its lack of physical bytes is preserved as an explicit blocker.
3. **PS parent laundered into a collision scanner.** PS is explicitly a graph-completeness parent and never a
   handle random-id position or authentication result.
4. **Semantic coverage sold as a runtime list.** `K` is a lower-bound obligation set. Exact contribution
   placement, evidence, order, carrier, and implementation remain unselected.
5. **Availability sold as corruption or rollback.** No-complete-snapshot emits no database-state verdict and
   preserves ambiguous `COMMIT_OUTCOME_UNKNOWN`; complete malformed observations remain corruption.

`[M]` Artifact-integrity disposition after self-review: P0: 0 known; P1: 0 known; P2: 0 known; P3: 0 known.

`[A]` Subject-matter closure is not PASS. Open physical-gate disposition: P0: 0 identified contradictions;
P1: 0 identified invariant conflicts; P2: 5 coupled blockers (B3 plan preimage, position inventory,
owner-coverage placement, same-snapshot carrier, semantic join/evidence); P3: 4 downstream exact-evidence
families (literal sources, dual-driver fixtures, fault/recovery matrix, integration/root/shared closure).
These are explicit missing evidence, not artifact findings.

`[M]` Freeze disposition: STOPPED / ELEVEN-ROUTE SEMANTIC MANIFEST LOWER BOUND ONLY / B3 SEMANTICALLY INCLUDED
FOR ALL ELEVEN AND PHYSICALLY UNRESOLVED / NO TOPOLOGY ACCEPTANCE / NO API / NO SQL / NO DTO / NO PATH /
NO SOURCE OR HASH / NO ROOT OR SHARED REALIZATION / NO IMPLEMENTATION.

`[M]` The final raw-file SHA-256, LF count, and byte count are reported externally after the last byte is
frozen. They are not embedded because a whole-file hash would be self-referential.
