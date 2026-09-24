# Stage5 serialized identity/content boundary — preparation evidence

[V] Decision #68 remains accepted. This adds evidence to the complete Stage5
proposal; it selects no new material mechanism or source postimage. Historical
D0 evidence loss and the r1 REQUEST CHANGES / r2 local-disposition distinction
remain unchanged. The original goal is ACTIVE; Stage4 is complete, Stage5 is not.

## Product invariant and owner boundary

[V] Core principles §§4/6/9 separate control-plane identity and attribution from
tenant/model content. Existing pure codecs preserve this distinction: R parses
its route frame; CFG validates configuration and typed asset references; B3
validates the selected Transcript body shape. None of these pure tokens grants
database or application authorization.

[V] `stage-05-serialized-domain-probe-20260917.json`, SHA-256
`f4f70f8590fa3388b9e0bee428ea10a38cdc8ebc4f49aa19bbf1d825e1451adf`,
records nine passing checks against unchanged frozen source on Node 24.15.0:
typed Tool/Skill retention; prompt decoy exclusion; exact R route04 Agent/version/
detached inner bytes; opaque inner bytes accepted by R but invalid for CFG;
trailing-frame rejection; wrong asset-kind rejection; B3 ID-shaped text accepted
as content; extra authority-shaped body member rejected; noncanonical body order
rejected. No database or fixture parent was created. This is not intended RED,
smallest GREEN, dual-driver closure, an external review or a completed Stage gate.

## Exhaustive physical BLOB allocation

[V] `stage-05-blob-routing-ledger-20260917.json`, SHA-256
`b6ac5d2b7012fb4319c5db70d1c34722d501e6c9317397d16994edc5a6fd4039`,
accounts for each of the 51 BLOB coordinates exactly once against the frozen
1,908-column extraction. It records physical slot/source SHA, exact native column
declaration, table-constraint indexes and an individual work obligation. It uses
explicit coordinates, not a name-pattern default exclusion.

| Work category | Columns | What the count does not prove |
|---|---:|---|
| Identity lookup / authentication verifier | 5 | Successful authentication or Registry mint-domain membership |
| Lease / capability / nonce | 18 | Current authorization, lease state or recovery correctness |
| Derived digest | 11 | Correct semantic preimage or retained parent graph |
| Structured bytes / content | 17 | Complete inner codecs or semantic owner allocation |

[V] Source anchors: R frame and inspection in
`skeleton/runtime/src/platform/registry-admin-policy-v12.ts:2190` and `:2343`;
CFG canonical emission in `registry-configuration-v2.ts:343`, pure constructor
at `:733`; B3 body and source relations in
`session-transcript-action-v12-codec.ts:233` / `:322` and
`session-transcript-action-v12-operations.ts:570`. Paths without a directory in
this paragraph are under `skeleton/runtime/src/platform/`.

[V] R outer route identity positions are explicit: routes03–06 carry Agent at
value0; route08 carries Conversation at value0; routes09/0a/0b carry Conversation
at value0 and Agent at value1. Routes01/02/07 do not carry their newly minted
randomized result IDs in the outer request values. Subjects and result graphs
still retain their own attribution obligations; absence here is not exclusion
of their retained row positions.

[V] Route04 value2 contains CFG JSON with `tools.manifests[*]` and `skills[*]`.
`platform_agent_config_versions.configuration_json` is a **TEXT** projection
with the same typed reference issue, outside the 51-column BLOB count. Prompt
text is not an asset-reference path. R framing deliberately does not validate
the inner CFG semantic object: a well-framed `{}` is accepted by inspection but
rejected by the CFG constructor. Complete retained validation must join both
owners and actual ordered parent references; the pure diagnostic does not do so.

[V] The earlier A binding diagnostic remains applicable to three byte columns:
canonical payload, envelope and member assets. In addition,
`rotate-authority-schema-v12.ts:789` has explicit Fleet terminal JSON route
Agent/Session paths. Its closed key/shape checks are not proof of exact canonical
encoding, digest or matching retained route graph. The Fleet desired-request
payload is separately listed; it cannot disappear under the A binding count.

## Remaining work, not hidden exclusions

[U] Two Fleet byte fields still need complete semantic owner/body allocation,
request and terminal canonical predicates and ordered retained route/member
closure. Preserve the prior Fleet attribution proposal; P_SERVICE is parent-only.
Do not add a contribution or silently move all Fleet rows to A-local.

[U] Three B2 request/options byte fields and two B3 effect request/payload fields
retain explicit inner-grammar obligations. The inspected B3 source path bounds
request/options bytes and compares retained digests/attribution; this alone does
not prove complete B2 decoding. B3 effect operations copying a byte array likewise
do not close effect-specific payload semantics. No generic substring search or
blanket content exclusion replaces these owner predicates.

[U] Actor-list grammar/attribution and Transcript entry-reference namespaces
remain part of B3 graph closure even though arbitrary message text is not a
Registry identity source. Remaining serialized TEXT, non-table positions,
F15 referral shape, F07/F08 and atomic F18/C3 complete literal postimages still
precede material selection, the applicable single review, and implementation.

## Adversarial self-check

[R] Four tempting shortcuts are rejected: (1) matching ID bytes in message or
prompt text would create false references; (2) an envelope byte search can miss
encoded real references; (3) accepting R framing does not validate CFG content;
(4) complete BLOB enumeration does not close serialized TEXT or unknown inner
grammars. The new positive/negative codec checks cover (1)/(3), the retained
seven-check A codec diagnostic covers (2), and the explicit TEXT cross-reference
and held work rows prevent claiming (4). These are bounded diagnostics, not
proof of the future classifier's entire security boundary.

[V] All 345 Stage4 candidate runtime paths, branch, HEAD, index and 140 runtime
status entries remain pinned. No runtime/package edits, reset, clean, staging,
commit, new review, authority mint, database opener or publisher occurred.
