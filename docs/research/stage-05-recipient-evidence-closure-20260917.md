# Stage5 recipient evidence closure under Decision #69

[V] Authority is Decision #69 and
`stage-05-evidence-consumer-acceptance-receipt-20260917.md`. The recipient scope
is selected, not pending. This document allocates the exact remaining proof
obligations to the complete Stage5 packet. It is not a replacement scope packet,
selected ABI, runtime postimage, review PASS or executed RED/GREEN result.

## 1. Ownership and fixed recipient edges

[V] The accepted carrier/order packet §7 requires ten ordered semantic
contributors. R's own observation stays R-local; the other nine feed its final
join. B1/B2/B3 additionally supply the correlations needed by PSE. Decision #69
permits minimum authenticated projections only at these recipient boundaries.

| Edge | Issuing semantic owner | Authorized recipient | Required information purpose, not a selected DTO |
|---|---|---|---|
| ER01 | P_SERVICE | Same-session R join | [V] Completeness of service parents required by the current/foreign facts |
| ER02 | P_PROFILE | Same-session R join | [V] Route-fixed trace/profile absence, foreign/corruption and parent closure |
| ER03 | A, including conditional P_MODEL | Same-session R join | [V] A-local trace/Agent/asset/Session reverse closure and selected model parent |
| ER04 | AST | Same-session R join | [V] Route-fixed current/reference, foreign and reverse closure |
| ER05 | CFG | Same-session R join | [V] Route-fixed current, foreign and reverse closure, after AST |
| ER06 | B1 | Same-session R join | [V] Route-0b current graph and all route-fixed foreign/reverse closure |
| ER07 | B2 | Same-session R join | [V] Assertion-consumer absent/foreign/corrupt closure; never Registry-current |
| ER08 | B3 | Same-session R join | [V] Action/Transcript/proof/effect closure on every one of the eleven routes |
| ER09 | PSE ACTIVE | Same-session R join | [V] Operation-scoped predicate, including route-0b current where applicable |
| EP01 | B1 | Same-session PSE ACTIVE | [V] B1-owned Session correlations needed by PSE's selected predicate |
| EP02 | B2 | Same-session PSE ACTIVE | [V] B2-owned mutation/consumer correlations needed by that predicate |
| EP03 | B3 | Same-session PSE ACTIVE | [V] B3-owned Action/Transcript/proof/effect correlations needed by that predicate |

[V] These are twelve logical recipient edges, **not twelve methods, twelve
objects, twelve slots, or a three-referral ABI**. Per-edge projection arity and
fields require the complete position-to-predicate closure. No reader edge to
joint provider, root, configured orchestration, temporal orchestration, product
code or another semantic peer is authorized. PSE does not acquire PS/PP/A/AST/CFG
readers by analogy. R does not acquire a generic cross-owner resolver.

## 2. Current observations are not the new projections

[V] At the frozen runtime preimage:

| Owner | Existing private observation/source | Why it cannot be forwarded wholesale |
|---|---|---|
| B1 | `session-genesis-v12.ts:146–150`: request, classification and nullable stored result; temporal storage at line 510 | [V] The request/result contains more than the narrowly authorized correlation. Existing three-way genesis classification does not itself enumerate complete foreign closure. |
| B2 | `assertion-consumption-v12.ts:280–283,380–398`: mutation and steering-event counts; temporal storage at line 348 | [V] Counts validate their own representation but do not supply authenticated per-operation Session correlation or prove all foreign graphs. |
| B3 | `session-transcript-action-v12-operations.ts:78–84,966–984`: five counts plus a local first-plan totality check; temporal storage at line 1033 | [V] Count/first-plan consistency does not establish exact retained payload semantics, foreign closure or PSE field relations. |

[V] The prior map audit remains authoritative for its bounded claim: those
three temporal maps have set/has uses, no observation consumer. B1's separate
`classifySessionGenesisV12` observation map reader is a different map and a
different public local API; do not falsely claim that the whole B1 module has
no readers. Preserve existing local credit without using it as global closure.

## 3. Minimum-field admission record required in the full literal packet

[A] Every proposed projection field must have one concrete record containing:
issuer edge; exact field/type; frozen table/position or owner-local derivation;
the exact receiving predicate/expression that uses it; permitted routes; exact
issuer/factory/F04/operation/recipient binding; and tests that distinguish a
necessary field from an unnecessary disclosure. A field with no consumer
expression is omitted. Do not add optional whole rows to cover an unresolved
predicate, export complete stored requests/results, or substitute raw identities
for source-provenance checks.

[A] Authentication and projection occur inside the issuing owner before any
return/disclosure. The complete source must identify who issues each recipient
identity and how the owner rejects forged/wrong recipient identities without
trusting a caller-provided boolean, brand, role name or replacement verifier.
The same valid evidence object is not sufficient authority to read it.

[A] F18 must show the exact issuer/reader/recipient construction edges and
private-map ownership. A source import allowlist alone does not make a leaked
reader safe. A reader callable plus authentication material available together
to provider/root violates #69 even if normal orchestration never calls it.
Do not select a new peer-implementation import exception, shared map, registrar,
late-bind cell or eighth R main input as an undocumented wiring convenience.

[A] If origin of a first genuine composed pair can only be established by the
fixed construction source, identify that source guarantee and execute a source
mutant. Do not promise runtime caller-stack authentication. Subsequent wrong
factory/session/operation/evidence substitutions remain runtime negatives.

## 4. Required positive and adversarial allocations

[A] Run each applicable row against every concrete recipient edge after its
literal interface exists; bind it to named tests in the full source/test annex.
These are **unexecuted obligations**, not current test results.

| ID | Control | Required observable result |
|---|---|---|
| EC01 | Genuine issuer/evidence/recipient/F04/operation tuple | Exact permitted minimum projection; issuing owner's validation has completed |
| EC02 | Copy or forge evidence object, including matching nominal fields | Reject before any evidence disclosure or final class |
| EC03 | Proxy evidence or recipient, accessor-bearing/counterfeit shell | Reject without attacker callback execution or disclosure |
| EC04 | Swap a genuine issuing factory from the same owner | Reject mismatched provenance |
| EC05 | Swap a genuine F04 session or operation within the same Agent | Reject; Agent equality does not erase session/operation binding |
| EC06 | Cross-Agent or cross-organization substitution | Reject; no widening by supplied identifiers |
| EC07 | Supply PSE recipient to an R-only edge or vice versa | Reject before projection access |
| EC08 | Provider/root invokes an escaped candidate reader using only its reachable values | Cannot authenticate or obtain projection; source escape control also fails |
| EC09 | Read before evidence is sealed or before its required semantic predecessor | Protocol failure, no database class |
| EC10 | Read after F04 invalidation or terminal cleanup | Reject before owner SQL, map disclosure or dispatch |
| EC11 | B-owner evidence used by PSE, then by R at the authorized later cut | Both authorized uses remain valid; the first does not destroy the second's proof |
| EC12 | Required slot omitted, duplicated, wrong-owner or out of order | No database class; preserve original `COMMIT_OUTCOME_UNKNOWN` |
| EC13 | Complete read observes stored wrong correlation | Stored-corruption evidence, not mislabeled transport failure |
| EC14 | Owner read/storage/cardinality/referral failure despite another corrupt/current observation | No global class from incomplete evidence; preserve UNKNOWN primary |
| EC15 | Exact-current owner set for each of eleven routes; all other owners absent | Exact-current completion only with all required parents complete |
| EC16 | All required positions absent with exact operation prestate | Clean absence |
| EC17 | No current, some foreign, all remaining slots absent/complete foreign | Non-disclosing foreign collision, all parent/foreign checks retained |
| EC18 | Complete evidence containing mixed current/foreign, partial or malformed state | Corrupt stored state; never count-based completion |
| EC19 | Extra field appended to a projection or serialized through logs/errors/results | Exact-surface/non-escape control rejects the disclosure |
| EC20 | Reader/evidence DTO labeled construction-private without semantic accounting | F16 rejects automatic NO_SLOT; explicit shared annex/slot disposition required |
| EC21 | Replace origin source with first otherwise-genuine foreign composition | Source/dataflow mutant fails; no fictitious runtime-origin claim |
| EC22 | Evidence/authentication failure followed by rollback/close failures | Original primary preserved; ordered cleanup failures remain private |

[A] EC11 does not select reusable readers or a second lifetime. The full literal
protocol must state read multiplicity and distinguish the PSE and R uses while
retaining the one accepted shared F04 invalidation mechanism. A global consumed
bit that invalidates R's later proof is invalid; adding a general replayable
decoder is not the repair.

## 5. Integration and remaining gates

[V] F15 scope is closed by #69. Exact projection fields, authenticated source
construction, F16 shared accounting, atomic F18 and all source/test postimages
remain unclosed. Fleet/domain and Stage8/12 pure protocol prerequisites are not
accepted by this document. No Stage8/9 behavior is advanced.

[A] Fold these edges and EC01–EC22 into the complete Stage5 packet alongside
F01–F14/F16–F18, C3 and #68's replacement duty. Freeze and run the applicable
single Claude Opus review on the complete literals, then perform delegated byte
selection and intended-reason RED before smallest fresh-only GREEN. No separate
partial scope review, second model vote, repeated D0 or routine Boss SHA request.

[V] This preparation adds no runtime source, foreign table reader, compatibility
path, alias, migration, fallback, second opener or partial publisher.
