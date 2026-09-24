# Stage5 minimum recipient projections — complete logical proposal

[A] **Proposal for the full F15/F16/F18 declaration and literal packet.**
Decision #69 has accepted recipient-only minimum disclosure; it has not selected
these representations, source coordinates or carrier arity. No runtime postimage
is applied here. This document proposes the actual information crossing each of
the twelve recipient edges, not a public generic evidence interface or an
independent scope-only review packet.

## 1. Facts retained inside each owner

[V] The accepted classifier orders PS, PP, A, AST, CFG, B1, B2, B3, PSE and R;
each owner completes its fixed applicable position/parent/foreign-graph checks.
The provider sequences and transports opaque evidence. R alone joins semantic
facts; configured alone owns the durable class frame. These boundaries remain.

[A] Keep each raw row, statement, native result, count vector, request/result,
byte payload, canonical reconstruction and complete position observation inside
its issuing owner. Evidence authentication is distinct from its decoded minimum:
the owner-private record binds issuer/factory, evidence, operation, F04 and the
exact PSE or R recipient. A matching `state` string or scope tuple never grants
authority. There is no structural cast, caller-supplied route or verifier.

## 2. Nine R-only projections: one owner-local fact each

[A] Recommend one immutable scalar fact per R recipient edge. The spellings
below are proposed logical values, not shared exported enum identifiers. Each
edge has a different nominal evidence identity, fixed reader and exact private
owner provenance; no generic evidence base, union-dispatch reader or dictionary
of contributors is added.

| Edge | Required R-only minimum | Meaning of a successful non-corrupt read |
|---|---|---|
| ER01 PS | `PARENT_COMPLETE` or `STORED_CORRUPT` | Sole required parent/seed facts validated; no Registry random-ID occupancy is inferred from the service row |
| ER02 PP | `NO_OCCUPANCY`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | Exact required profile/parent validation plus all route-fixed trace/profile positions completed |
| ER03 A | `NO_OCCUPANCY`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | Exact A/model parent validation and applicable trace/Agent/asset/Session reverse work completed |
| ER04 AST | `NO_OCCUPANCY`, `EXACT_CURRENT_ASSET`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | All applicable asset positions and the route's required referenced-asset closure completed |
| ER05 CFG | `NO_OCCUPANCY`, `EXACT_CURRENT_CONFIGURATION`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | All applicable configuration positions and required exact retained C closure completed |
| ER06 B1 | `NO_OCCUPANCY`, `EXACT_CURRENT_GENESIS`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | All applicable genesis/lifecycle/route/recovery/reverse predicates completed |
| ER07 B2 | `NO_OCCUPANCY`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | All applicable mutation/consumption/event/navigation/purpose predicates completed; never Registry current |
| ER08 B3 | `NO_OCCUPANCY`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | All applicable Action/Transcript/proof/effect/reverse predicates completed on every route |
| ER09 PSE | `NO_OCCUPANCY`, `EXACT_CURRENT_PSE`, `COMPLETE_FOREIGN`, `STORED_CORRUPT` | The selected operation-scoped residual and every authenticated B-owner referral completed; no table-wide X10 claim |

[A] `NO_OCCUPANCY` means **no occupancy of this operation's applicable attempted
identity positions**, with required parent/reference predicates satisfied. It
does not mean the owner's tables are empty. `COMPLETE_FOREIGN` means no current
projection and every applicable occupant belongs to a complete foreign graph.
Mixed current/foreign or partial graph state yields `STORED_CORRUPT` within that
owner, never two individually successful facts merged into completion.

[A] Do not export an extra `parentsValid` flag when successful sealing already
requires the exact parent checks: that would carry a second redundant fact and
permit inconsistent combinations. Corrupt parent/reference observations fold
into that owner's corrupt fact. Inability to complete a required read/referral
produces **no sealed evidence**, not an `UNKNOWN` scalar, a false boolean, an empty
success record or an invented foreign classification.

[A] Method-private route binding limits current states: AST current only for
05/06; CFG current only for 04; B1/PSE current only for 0b. The fixed R reader
authenticates that binding and rejects a state impossible for its route before
the final join. No new route argument or maximal nullable projection is added.

[U] One scalar is sufficient only if the complete predicate ledger proves every
required cross-owner correlation at its assigned owner before sealing. The
proposal must not erase a relation that R still has to compare: if the final
join has such a necessary correlation, add its exact minimum authenticated
coordinates to the R projection and update this proposal before selection.
Independent local success labels alone are not a proof against cross-splicing.
The full relation-to-validator map, not the convenience of a small enum, decides
whether this proposed compression is sound.

### 2.1 Reference-complete is not a newly current fact

[V] Carrier/order §7 calls for AST reference closure on 04 and AST/CFG exact-C
closure on 0b. The PSE native-projection diagnostic also observes valid service/
configuration parents with no Session/PSE row. Existing parents therefore cannot
be interpreted as newly current attempted-operation facts.

[A] Under the proposed encoding, required reference closure is a precondition
of a successfully sealed AST/CFG fact. In the exact-current branch on route 04,
AST has `NO_OCCUPANCY` with its required reference proof complete, while CFG has
`EXACT_CURRENT_CONFIGURATION`. On 0b, AST/CFG have `NO_OCCUPANCY` with exact-C
reference closure, and B1/PSE have their exact-current facts. This is a proposed
encoding/refinement of the accepted owner contribution table, not permission to
omit AST/CFG or weaken any accepted parent/current predicate.

| Route | Newly current owner facts required by this proposed encoding | Also required |
|---|---|---|
| 01/02/03/07/08/09/0a | R-local exact current | PS parent complete; all other attempted positions absent after their required validation |
| 04 | R-local exact current + CFG exact current | AST reference closure, PS parent complete, other attempted positions absent |
| 05/06 | R-local exact current + AST exact current | PS parent complete, other attempted positions absent |
| 0b | R-local exact current + B1 exact current + PSE exact current | AST/CFG exact-C reference closure, PS parent complete, other attempted positions absent |

[A] Clean absence additionally requires R's exact operation prestate. The foreign
branch requires at least one complete foreign occupancy, no current occupancy
and every other attempted position absent/complete foreign, with all parents
complete. Any missing evidence prevents a class even if another owner already
reported corruption. The original UNKNOWN primary and configured terminal rules
remain unchanged. No contributor returns R's durable classification.

## 3. Three PSE-only projections: exact Session correlation scopes

[A] Recommend that each B-owner's authenticated PSE reader reveal only the
distinct relevant composite Session scopes needed for PSE's own residual. Each
scope has exactly three immutable primitive-string coordinates in order:

| Proposed field | Source | Necessary receiving operation |
|---|---|---|
| `orgId` | issuing owner's fully decoded exact correlated Session scope | first BINARY/BLOB-bound key of the PSE-local read; no assumption that a foreign occupant shares the current request organization |
| `agentId` | the same correlated scope | second key; Agent remains the principal boundary and cannot be inferred from a same-spelled Session id |
| `sessionId` | the same correlated scope | third key; prevents an Agent-wide read from collapsing multiple relevant Sessions |

[A] Each string must be the owner's already validated original canonical
identity, not a freshly guessed key, lossy cast, normalized spelling, arbitrary
caller argument or substring match. Immutable strings avoid exposing mutable
byte buffers; the exact PSE statement re-encodes them for byte-equality binding.
Where a receiving expression can use genuine private context instead, remove
the redundant coordinate rather than disclosing it merely for convenience.
The final literal packet must prove this minimum against its actual source.

[V] New bounded source evidence is in
`stage-05-recipient-projection-source-check-20260917.json`, generated by
`.stage-05-recipient-projection-source-check-20260917.mjs`. TypeScript 5.9.3
extracts the exact existing asset/configuration occupancy statements (lines 408
and 482): both have five BINARY attempted-ID comparisons and no `org_id` filter.
The R `platform_sessions` declaration at line 562 has composite primary key
`(org_id, agent_id, session_id)`, not `UNIQUE(session_id)`. Therefore these sources
do not justify replacing every referred organization/Agent with the current
request scope. This does not prove that arbitrary duplicate Session ids can be
committed under all other guards, or grant any product caller foreign disclosure.

[A] No lifecycle labels, current Turn/Admin pointers, proof selectors, context,
Workspace-use times, mutation rows or B-owner classification counts cross to
PSE. Those semantics are validated inside B1/B2/B3; PSE's fixed query reads only
its own row and applies its residual. PSE does not repeat foreign predicates.
For a complete owner read with irreparably malformed correlation, that owner's
R-only corrupt fact remains required; it must not fabricate a well-formed scope
to make a PSE query possible. The full literal protocol must bind this case to
its exact residual/empty-scope obligation rather than silently skipping work.

### 3.1 Fixed contributors versus variable stored scope data

[V] The existing two-Session diagnostic proves two different PSE rows may share
one Agent. Its executed query mutant that drops only the Session predicate
returns both rows. The accepted route-01 draw schedule includes AGENT; thus the
physical possibility of multiple Session rows under an occupied candidate Agent
cannot be encoded as one guessed Session per B-owner. This observation does not
prove the complete owner foreign classifier or select a referral signature.

[A] Recommend the owner-aggregate family **subject to its totality proof**:
provider transports exactly the three different nominal B-owner evidence
identities. Only authenticated PSE may decode each owner's finite collection
of relevant Session scopes. Variable collection cardinality reflects stored
data, never a variable set of semantic contributors or a caller-selected route.
Every stored scope has the same exact three-coordinate schema; no tag/value
union, optional field, handler, callback or dynamic SQL is in a collection.

[A] The complete F15 packet must explicitly account for this recipient-only
data collection under #69 and distinguish it from the prohibited dynamic
contributor/referral-vector authority. This document does not silently waive
the predecessor list restriction or deem the three-aggregate ABI already chosen.
If its totality/order proof fails, finish the already retained fixed-position
or route-role alternative in the full packet; do not ship both or use a fallback.

[A] Before sealing an aggregate, the owner completes its entire frozen
applicable position vector. It may deduplicate scope keys only **after** checking
all source positions and retaining its private coverage/order evidence. Equal
keys from B1 and B2/B3 do not erase any owner's separate proof. PSE may merge
equal authenticated keys for its own residual query, but must authenticate and
consume all required producer aggregates first. No arbitrary maximum or
truncation may turn an unchecked suffix into successful evidence.

[A] Preserve a deterministic BINARY-byte tuple order for collections; never use
locale sorting, ambiguous concatenation or a digest as identity. The complete
source/tests must reject duplicate/sparse/accessor/proxy/wrong-factory/session
collections and detect an omitted physical-position contribution before class
escape. These are still literal/provenance/coverage obligations, not tests
already passed by the one-row native query experiment.

## 4. Complete logical information-flow accounting

[A] EP01/EP02/EP03 each reveal their own necessary Session scope data only to
PSE. ER01–ER09 each reveal the one corresponding owner-local fact only to R.
PSE never gains the R-only fact reader for B1/B2/B3; R never gains a B-owner
Session-list reader. Root/provider/configured/temporal/product get neither
projection. A producer evidence identity may support the two distinct permitted
uses without one consuming away the other; one shared F04 invalidation remains.

[A] Each read is a separate fixed owner API, with direct static permitted
consumer edges printed in F18. Neutral recipient authority declarations may
reside upstream in the R API family as proposed previously, but owner evidence
maps/SQL/decoders do not move there. Exact recipient issuance, private records,
owner factory binding and new narrow read-import exceptions must be literalized
together. No generic dispatcher, evidence registry, callback, eighth R main input,
provider-exposed reader or second connection is authorized by this proposal.

[A] F16 must give the semantic readers/projections/PSE operations explicit
annex/slot accounting. They transport identifiers or owner facts and fail the
automatic construction-private proof; an opaque transport object is not a
NO_SLOT exemption. Do not force them into IMPORTED_PSE_SCHEMA or preserve a
15-group/71-slot claim without the required full derivation/supersession.

## 5. Remaining exact closure and next work

[U] Required before choosing these representations in the complete packet:

1. All relevant physical positions and non-table/serialized predicates map to
   exactly one complete owner-local validator, including retained Fleet/protocol
   questions; no scope collection is sealed from a partial vector.
2. Every necessary scope/correlation field has a real receiving expression;
   every omitted field has a proof that its predicate stays owner-local or uses
   genuine recipient-private context. Resolve malformed-scope and empty-scope
   cases explicitly without losing stored-corruption versus no-evidence semantics.
3. The proposed R facts reproduce all accepted current/absence/foreign/corrupt/
   no-evidence cases across all eleven routes, including reference-only owners,
   without parent-presence misclassification, lost cross-owner correlations or
   global UNKNOWN shortcuts. Expand a projection if its real R predicate requires
   more than the proposed scalar; do not drop the predicate.
4. Full F18 source/import/recipient issuance and F16 shared grammar disposition
   are printed together with all F01–F18/C3 source/test postimages.
5. One applicable Claude review, ordinary repairs and delegated exact byte
   selection precede intended-reason RED, smallest fresh-only GREEN and all
   remaining predecessor/Stage5 gates.

[V] No new Boss scope input is requested here. This is the concrete recommended
projection branch for continued full-packet preparation, not an implementation
or a claim that outstanding material/semantic gates disappeared. Original goal
remains ACTIVE; no Stage6/8/9/12 behavior is pulled forward.
