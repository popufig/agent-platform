# Stage5 F15 domain dispositions — complete recommendations for two held questions

## Status and decision boundary

[V] The original goal remains ACTIVE. Stage4 is complete; Stage5 is in preparation.
Decision #68 accepts replacement D0 and authorizes the complete Stage5 proposal,
not unprinted F15/F18 declarations or implementation. These two recommendations
replace the previous lack of a recommendation; they do NOT record new acceptance.
No routine SHA question or second D0 review is requested.

[V] The frozen 345-file runtime, branch, HEAD and index remain unchanged. This
document distinguishes physical admission, accepted target semantics, a proposed
disposition and the future tests needed to prove it. It adds no new authority,
schema, alias, compatibility branch, opener or Stage8/9 behavior.

## D-FLEET: nullable physical assertion is not an authorization contract

### Evidence and conflict to resolve explicitly

[V] `docs/specs/route-turn-authority.md:3073` lists
`fleet_rotate_operation.actor_assertion_id` as NULL. The frozen column in
`rotate-authority-schema-v12.ts:80–82` instead permits NULL or nonempty bounded
text; its immutable guard retains whichever value was inserted. Neither an FK
nor an assertion-consumption relation gives that field actor authorization.

[V] The earlier accepted rotate prose in `docs/decisions.md:1938–1940` says
"attributed service principal/actor and trace". That broad phrase is not a complete
actor action, entitlement, consumable partition or assertion protocol. Decision
#65's bounded Fleet transition owners authorize exact physical dependencies and
service-only claim Admin roots, not a new general actor-to-Fleet authorization
surface. The NULL target versus nullable preimage is therefore surfaced here,
not resolved by silently choosing a convenient paragraph.

[V] A fresh diagnostic copy of the complete real-parent Fleet helper changes
only operation attribution inputs. On both native drivers, all four variants
commit the operation/key, exact scope claim and first child, followed by the
preflight/second child, with empty FK checks:

| Variant | Measured physical result |
|---|---|
| NULL assertion + seeded service | admitted control |
| existing Registry actor-fact assertion + seeded service | admitted; assertion exists, remains unconsumed |
| nonexistent `asn_`-shaped assertion + seeded service | admitted; no matching assertion row |
| NULL assertion + nonexistent service spelling | admitted; no matching service seed |

[V] Evidence: `stage-05-fleet-attribution-probe-20260917.json`, SHA-256
`8fc822fae85a178e2eef7f6dd37dda84606198c24b130a764a36c7f337a94733`,
**8/8**, zero failed/skipped/todo, exit 0. Exact source changes and commands are
recorded. The legacy abbreviated rotate fixtures were not used. These are
committed physical prefixes, not full terminal rotate graphs, authenticated
controllers, valid completed-store semantics or evidence of an external exploit.

### Recommended complete disposition

[A] **Recommend the explicit service-attributed v1 target:** in a selected Fleet
graph, require `actor_assertion_id IS NULL`; prove its service identity against
the sole exact retained seed through P_SERVICE's parent-integrity obligation.
Any non-NULL assertion is an invalid stored Fleet arm, regardless of whether its
bytes name a genuine, expired, foreign, unconsumed or nonexistent Registry
assertion. An unseeded service is an incomplete parent, not a valid collision.
Neither field can authenticate a caller or grant execution.

[A] Keep current Stage5 physical bytes frozen unless a separately explicit full
postimage supersession is selected. The proposed semantic reader rejects invalid
selected graphs; it does not rewrite old rows, invent a consume action, normalize
an assertion to NULL or repair a service name. Completed-store validation and
ACTIVE operation-scoped validation remain distinct: do not globally scan
unrelated Fleet rows merely to classify one Registry operation.

[A] Allocation must be explicit in the complete owner map: the fixed contribution
that owns the selected Fleet graph validates the NULL/discriminant/retention
predicate; P_SERVICE validates its exact service parent. The provider/R may not
read the Fleet row or decode this result. This paragraph does not silently assign
every Fleet relation to A-local or mint an eleventh contribution. The full F18
owner extension and affected predecessor supersession must name the actual body.

[A] Reject alternatives: accepting any non-NULL string as attribution has no
complete authorization definition; consuming a generic Registry assertion grants
new Fleet authority and needs a separately designed action/policy; adding only an
FK would neither define that action nor enforce the NULL target. A global schema
patch now would also bypass the full literal/supersession gate.

[U] This is a material recommendation for the coherent full packet, not an
implemented guard or accepted narrowing. The conflicting broad prose and the
physical preimage must remain visible in that packet's exact supersession text.

## D-EFFECT-AUDIT: local effect event identity is not Registry actor-audit identity

### Evidence and semantic distinction

[V] `route-turn-authority.md:7206–7222` separates effect dispatch intent from
append-only provider-observation audit; late results remain recordable after the
execution generation becomes stale. The retained logical event belongs to an
effect. This is different from a Registry actor-fact audit of a write operation.

[V] The full frozen `session-effect-outbox-v12-operations.ts` passes a nonempty
NUL-free caller-supplied `auditEventId` into its exact scoped effect statement.
The physical effect audit key is `(org_id,agent_id,session_id,effect_id,audit_sequence)`
with local `UNIQUE(audit_event_id)` and an exact effect FK. It has no Registry
audit FK, Registry mint call or `aud_` grammar. The earlier complete-real-parent
92/92 diagnostic retains the same actual Registry audit bytes in both tables:
`stage-05-effect-audit-domain-probe-20260917.json`, SHA-256
`59ac04cbc22400e6a156c4d0b0f878ae54515ee3dd74d828d2e5e5869aa44eeb`.

[V] The accepted semantic lower-bound analysis distinguishes same-domain owner/
reverse positions from closure parents (`final-v12-active-registry-operation-
contribution-manifest-lower-bound-audit.md:86–96`). Its B3 common collision entry
is assertion/trace reverse coverage, not ownership of Registry-minted audit IDs.
Its historical missing-physical status is not the current Stage4 status and is
not evidence that the entire final physical manifest is now closed.

### Recommended complete disposition

[A] **Recommend separate direct identity domains.** Do not add
`platform_effect_audit_events.audit_event_id` as a direct Registry
`ACTOR_AUDIT_EVENT` collision position solely because both columns say audit or
the bytes overlap. Preserve the effect-local unique event identity and complete
effect/source/owner/service/payload/sequence semantics when that graph is selected
through an actual applicable Agent, Session, assertion, trace or reverse path.
B3 remains mandatory on all eleven Registry routes; this removes no accepted
B3 contribution or selected graph obligation.

[A] Do not add a new prefix, byte-disjointness requirement, global cross-table
UNIQUE, alias or remapping layer. Do not drop late audit because the current
generation is stale, and do not let an audit receipt authorize dispatch. The
provider transports only the accepted opaque B3 contribution; it never receives
an audit-ID bag or decodes the effect payload.

[A] Reject the merged-domain alternative: it adds an unstated cross-domain
collision constraint and would conflate a provider observation with a Registry
actor-fact identity. Reject blanket exclusion of effect graphs: B3 closure still
requires their exact stored proof when selected by genuine identity relations.

[U] This source-backed recommendation still needs the complete F15 manifest,
applicable independent review and material selection. The 92/92 overlap probe
alone does not prove the recommended classifier outcome.

## Required future literal test allocation

| Case | Expected under the proposal; not yet executed as Stage5 classifier tests |
|---|---|
| selected complete Fleet graph, NULL actor and exact service seed | evaluate complete owner graph normally; not automatically current |
| selected Fleet graph with existing/nonexistent/foreign non-NULL assertion | stored-corrupt after complete observation, never borrowed actor authority |
| selected Fleet graph with missing/malformed/wrong service parent | stored-corrupt after complete observation; PS is not a collision scanner |
| unrelated Fleet row outside operation scope | no whole-store ACTIVE shortcut; completed validator retains its separate obligation |
| only effect-local event bytes equal submitted Registry audit ID | no direct audit-domain collision or current evidence from that equality |
| exact current Registry graph plus unrelated equal-byte effect event | no false mixed-domain corruption from the event spelling alone |
| effect graph selected by true assertion/trace/Agent/Session path is partial | stored-corrupt, never excluded by direct audit-domain distinction |
| effect graph is complete foreign and late audit is retained | owner validates accepted late-audit semantics; no dispatch/currentness grant |
| any required read/role/parent evidence fails | no database-state class; retain original UNKNOWN rather than inventing corruption |

[A] Every row requires positive, negative and dual-driver evidence from the
selected complete literal generation. Ordinary diagnostic passes above are not
substitutes. Finish explicit Fleet semantic-owner allocation, remaining typed
serialized positions and full per-owner predicates before final F15 referral
arity, F07/F08 and atomic F18/C3 source/test freeze. One applicable Opus review,
material selection, intended RED and fresh-only GREEN still precede implementation.

[V] Adversarial disposition: physical admission is not authority; existing
assertions are not automatically consumable; PS is never a random-ID scanner;
separate direct audit domains do not waive B3 closure; no partial packet is sold
as the complete Stage5 plan. No new blocker requires Boss input at this checkpoint.
