# Stage5 message/navigation pure-contract recommendation

## Status and exact boundary

[A] Candidate addition to the ONE complete Stage5 material packet, not an
accepted protocol, a new decision, a runtime postimage or permission to move
Stage8 delivery/navigation behavior forward. Decisions #41/#42/#52 and the
explicit Stage8 codec/handle/physical-source gates remain. #62 delegates routine
SHA selection, not these material choices. Do not ask for encoding spellings
one at a time or infer acceptance from the executable research body below.

[V] The source obligation is stronger than JSON shape: #41 requires the first
user append to byte-match verified ingress and subsequent user appends to
byte-match the consumed steering context. #42 requires typed navigation target,
options and summary to reconstruct from retained request bytes. #52 retains
the separate per-delivery request codec/domain and one-use server handle gate.
`session-transcript-action-v12-codec.ts:233–282` currently validates top-level
message members but not complete content/usage/diagnostic nested shapes.

## 1. Concrete admitted-message nested grammar

[A] Add a pure, owner-private predicate AFTER existing B3 native-byte digest,
fatal UTF-8, exact JCS re-encoding and bounded graph validation. Its input is
owned canonical data, not an arbitrary caller object or new raw reader. Reuse
the installed pi data vocabulary without importing provider execution modules.

[V] `.stage-05-message-body-contract-draft-20260920.ts` prints that candidate
body. The current test file strictly typechecks it and compares actual installed
declaration members in `@earendil-works/pi-ai/dist/types.d.ts` and
`dist/utils/diagnostics.d.ts`. The body has no imports or exports. The test
executes three current-codec counterexamples: user content number, assistant
empty usage object and toolResult content object all pass the old codec and
fail this candidate. These are pure shape observations, not native committed
histories, formal RED, or proof of a deployed exploit.

| Selected role | Candidate complete nested shape |
|---|---|
| user | [A] Content is an exact string or dense Text/Image array; timestamp retains the existing exact nonnegative safe UTC-millisecond numeric bound. |
| assistant | [A] Dense Text/Thinking/ToolCall content; exact complete Usage/cost object; closed five stop reasons; bounded timestamp; typed optional responseModel/responseId/errorMessage/diagnostics. |
| toolResult | [A] Exact nonempty no-NUL call id/name; dense Text/Image content; Boolean isError; timestamp; optional opaque canonical JSON details and identifier-array addedToolNames. |

[A] Text has exact type/text/optional textSignature. Thinking has exact
type/thinking/optional thinkingSignature/redacted. Image has exact type/data/
mimeType strings. ToolCall has exact type/id/name/object arguments/optional
thoughtSignature. No unknown members, merged block variants or automatic
normalization. Optional absent differs from null; the preceding codec owns
normalization of permitted source `undefined` before retained bytes exist.

[A] Usage requires input/output/cacheRead/cacheWrite/totalTokens/cost, with
optional cacheWrite1h/reasoning. Cost requires input/output/cacheRead/cacheWrite/
total. Values must be finite nonnegative numbers; do not invent integer-only
accounting or require totals to equal a guessed sum. Diagnostics require exact
type/timestamp, optional error/details; error requires string message and optional
string name/stack or string/finite-number code. Diagnostic details and ToolCall
arguments are objects; toolResult details may be any already canonical JSON.

[A] Empty text/content remains data-valid, preserving error/aborted assistant
messages and exact caller bytes. Open provider/api/model spelling remains data,
not an allowlist grant. Image data/MIME remain exact strings: this predicate
does not certify base64/image decoding, provider support or content policy.
Tools/model/config/route authority is independently pinned control-plane state.
Other four codec-supported roles and eight non-message entry variants are not
removed from the existing codec; the closed four-Action matrix still determines
which plans are admitted. This candidate adds no Action kind.

## 2. Exact interaction request recommendation

[A] Recommend retained JCS request schema `{content}`, where content uses the
user grammar above, WITHOUT role, timestamp, actor, Session, request options,
model output or execution fields. Preserve string versus block-array forms and
every byte; do not trim, concatenate text blocks, normalize Unicode or merge
intentional identical messages. Existing 16,760,832-byte retained-request bound
and canonical graph/key/depth limits apply before allocation/materialization.

[A] Recommend digest preimage:

```text
ASCII("agent-platform/interaction-request/v1") || 0x00
  || frame(event_kind UTF-8)
  || frame(org_id UTF-8) || frame(agent_id UTF-8) || frame(session_id UTF-8)
  || frame(source_application_id UTF-8) || frame(source_installation_id UTF-8)
  || frame(source_conversation_id UTF-8) || frame(source_event_id UTF-8)
  || frame(canonical_request_bytes)
frame(non-null bytes) = u64be(byteLength) || bytes
```

[A] Event kind is exactly INGRESS or STEERING; all identities use their existing
exact grammar and no normalization. SHA-256 yields 32 raw bytes. Input digest
does not include authority/semantic timestamp, mutation owner, queue ordinal,
assertion or generated output. This is a proposed literal domain/framing, NOT
selection of old fixtures' plain SHA-256. Full bytes remain conflict authority.

[A] User-entry body must have exactly the retained content plus the separately
generated valid semantic timestamp; the timestamp cannot change source equality.
Do not replace that byte comparison with a content digest. Recommend a named
pure canonical-content equality operation over genuine opaque codec tokens:
B2 issues the independently validated request-content token; B3 issues the
independently validated user-entry content token; authenticated R compares
their exact private canonical bytes without gaining a content reader. The
pure codec is not a source authority: issuer/recipient/operation/F04 evidence
must separately bind both inputs. No token alone grants execution or equality
to another scope. This is a candidate shared semantic surface requiring exact
F16/F18 declarations and tests, not an implicit new B2/B3 peer interface.

[U] Exact token/factory/equality signatures, private ownership, source placement,
all stale/forged/wrong-scope negatives and complete source-byte reconstruction
are not implemented. No shared neutral owner module or generic byte-comparison
reader is authorized by this recommendation. The Stage8 opaque delivery handle,
first-use binding, transport retry and new-intent distinction remain separate;
no endpoint, handle store, queue, prompt or replay writer is built here.

## 3. Exact navigation request recommendation

[A] Recommend retained JCS request schema `{targetEntryId,options,callerSummary}`:
target is null root or exact bounded physical entry id; callerSummary is null
or the existing nonempty, no-NUL, well-formed UTF-8 65,536-byte text. Preserve
all summary bytes, including whitespace; do not turn empty string into absence.
Recommend the closed options object `{summarize:false}`. This explicitly
represents #41's forced generation-off rule. Reject unknown option fields,
true summary generation, custom instructions, hook/subscriber selectors and
labels; they neither authorize capabilities nor silently turn into no-ops.
This recommendation is not the previously rejected claim that `{}` is an
already selected universal protocol. Its exact closed option choice remains
part of the material packet, not an implemented restriction.

[A] The stored `canonical_options_bytes` must equal the exact JCS encoding of
the embedded options, and the two typed target/summary fields must reconstruct
exactly from the same request bytes. Recommend SHA-256 over:

```text
ASCII("agent-platform/tree-navigation-request/v1") || 0x00
  || frame(org_id UTF-8) || frame(agent_id UTF-8) || frame(session_id UTF-8)
  || frame(navigation_request_id UTF-8) || frame(canonical_request_bytes)
```

[A] Use the same explicit length framing as above. Keep the random trusted
Request id, stable origin actor, original assertion/trace and accepted base
triple as independently validated source facts. Retry still compares exact
bytes AND stable actor, preserves all three base values, and never rebases.
No digest-only conflict equality or hash-derived Request id is selected.

[V] Installed pi `agent-harness.js:655–756` derives the parent for a user or
custom-message target, otherwise the target itself. The accepted spec's test
requirement at `route-turn-authority.md:9084` independently preserves that rule.
Exact requested-target equality with current semantic leaf is the separate
no-op check; a derived destination equal to the old leaf is not permission to
invent another no-op rule. Null root needs its exact platform adapter treatment;
the installed method's string argument is not itself that treatment.

[U] The frozen Stage4 navigation schema contains Request and Binding only.
Do not invent a Result table, classify a missing future carrier as a present
result, or claim the full applied/no-op workflow. Stage8's physical source graph,
Result bytes/domain/enums, stale-base disposition and exact retry-outcome matrix
remain explicit gates. Any required timing/scope change must be proposed and
accepted, not hidden inside this pure request contract. No Session clone,
summary provider, writer, publisher, dispatcher or live-Session swap is added.

## 4. Remaining integration obligations

[U] Full earlier-visible assistant call-id/name matching is still separate from
ToolCall/ToolResult shape. Neither a caller's toolName nor a provider string
grants effect authority. The complete candidate must print exact B3 selection,
visibility and duplicate/cross-branch disposition against retained source rules;
do not invent global call-id uniqueness or same-owner-only scope by assumption.

[U] Message/navigation request generation/parsing, all exact projection equality,
opaque content comparison, source digest vectors and negative tests remain to
be literalized before this proposal can be part of a review-ready full packet.
This document is not that full packet. Stage12 effect request/audit protocols
remain a separate named material dependency, not generic JSON-only payloads.
All complete source/import/recipient/failure/finite-discovery obligations and
Stage5 formal review/RED/GREEN gates remain. Continue the original goal.
