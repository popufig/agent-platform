# Stage5 configuration-reference recipient — narrow material gate

[U] **Boss authority required before selecting this additional recipient.**
Decision #69 is accepted, not reopened: PSE/R remain the only presently selected
cross-owner evidence recipients. This new finding concerns CFG's retained
asset-resolution dependency in the joint completed and ACTIVE paths. No runtime
change or new recipient is authorized by this preparation. No routine SHA
confirmation, D0 review or second-model vote is requested.

## 1. Evidence and why this is not a spelling choice

[V] The accepted successor R completion packet's owner-DAG row (line 60)
preserves configuration importing the asset resolver. Its purpose-codec boundary
(line 671) leaves configuration/resolution canonicalization with the configuration
codec plus asset resolver. The contribution/order contract requires AST before
CFG, with owner-private semantics and one snapshot. Decision #69 and its acceptance
receipt permit only PSE/R to read the respective minimum sealed evidence; they
do not name CFG as a recipient.

[V] `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts`
at 872–1023 calls the two fixed asset resolver methods and consumes more than
identity/digest: byte size, Tool name, Skill name, file count, file paths used to
count distinct directories, and allowed Tool names. It finishes the reference
pass before aggregate/name-policy rejection. The exact limits are 67,108,864
resolved bytes, 4,096 Skill files and 8,192 Skill directories (lines 108–110).

[V] `registry-agent-assets-v12-operations.ts:3113–3154` implements that resolver
with `withBetterReopenSnapshot` for DORMANT or `openClassifier`/`closeFresh` for
ACTIVE. Its selected asset verification also invokes the old independently
opening R integrity port. Thus forwarding the existing resolver does not meet
the joint snapshot requirement; the preceding publication-relation disposition
already records the separate R integrity calls.

[V] Existing source hashes:

| Source under `skeleton/runtime/src/platform/` | SHA-256 |
|---|---|
| `registry-agent-assets-v12-operations.ts` | `7d2984252c758ce8c90b4344eca2fabdb3f6da6e3b267a9f696f1f18a8df2e57` |
| `registry-agent-configuration-v12-operations.ts` | `c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6` |
| `registry-agent-configuration-v12-operations.test.ts` | `5117fdc5fd14e6dd442b30a1d2ef30f71c4a77ab7898c553687ddec78f3fd2a1` |

[V] A retained executable counterexample was rerun on pinned Node 24.15.0:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --import ./skeleton/runtime/node_modules/tsx/dist/loader.mjs --test --test-reporter=spec --test-name-pattern='configuration resolver performs Tool then Skill reference reads' skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.test.ts
```

[V] Exit 0; tests 1, pass 1, fail/cancelled/skipped/todo 0. This existing test
(line 1185) supplies genuine canonical Tool/Skill tokens through test resolver
methods, observes Tool then Skill reads, and proves an absent allowed Tool
rejects before any publication DML. It does not exercise a new same-snapshot
resolver, actual reader authentication, production composition, Better phase,
or a complete classifier. It is predecessor evidence, not intended Stage5 RED
or GREEN. No test or production source was edited.

[R] A locally valid asset and a locally valid configuration can still fail
cross-reference policy. Keeping only digest/identity, returning unconditional
success after AST, or restricting supported configurations to zero references
would remove accepted functionality. Moving resolution to R would change
semantic ownership and R-last dependencies. Re-reading AST content in CFG would
duplicate AST SQL/content authority. A new CFG reader hidden under the old
`resolver` name would evade, rather than satisfy, the named-recipient restriction.

## 2. Recommended narrow scope adjustment

[A] **Permit CFG alone to authenticate and consume the minimum AST-owned
reference summaries required by its existing configuration predicate, in the
same joint snapshot.** This is an additional fixed purpose dependency, not a
generic reader. Preserve the existing AST-to-CFG direction and all accepted
Tool/Skill/configuration semantics. PSE/R retain their separately authorized
cuts; provider/root/configured/temporal/product gain no reader or decoded data.

[A] Proposed per-reference payload minimum for the complete packet:

| Fixed reference kind | Fields consumed only by CFG | Necessity |
|---|---|---|
| Tool | `assetDigest`, `byteSize`, `name` | Ordered resolved digest, resolved byte limit, built-in/manifest Tool-name collision and allowed-Tool coverage |
| Skill | `assetDigest`, `byteSize`, `fileCount`, `directoryCount`, `name`, `allowedTools` | Ordered resolved digest, resolved byte/file/directory limits, Skill-name collision and allowed-Tool coverage |

[A] Scope/Agent/asset-id/kind/reference-position provenance is retained in
the authenticated private relation, not inferred from a returned digest. Return
coordinates only if the exact receiving predicate cannot obtain them from its
genuine bound context. Do not export canonical Tool JSON, Skill body, content
bytes, file paths, run definitions, raw rows or the existing whole canonical
token. The payload rows above are a scope recommendation, not final signatures,
collection cardinality or permission for a caller-selected arbitrary lookup.

[A] Move only the intrinsic per-Skill distinct-directory count into the AST
summary calculation, preserving the current algorithm: root `.` plus every
distinct parent path, counted once within that Skill. CFG still owns the sum
and configuration-wide limit. This small computation relocation is disclosed
explicitly; asset content validation remains AST-owned and no CFG policy moves
to AST. `allowedTools` remains an immutable exact validated name sequence,
empty when absent and otherwise within the existing codec's 1..128 bound; do
not replace it by a count, digest or truncated list.

[A] The complete packet must provide all of the following, together:

1. Separate phase-exact construction/provenance for completed Better and ACTIVE
   Node; no driver union, phase cast, second opener or native work outside the
   owner. The provider's snapshot and F04 invalidation remain the sole lifetime.
2. CFG-issued private recipient authority usable only inside its actual semantic
   validation, with AST-owned exact issuer/factory/evidence/operation/reference/
   recipient/F04 checks. It is not a root-constructed general reader capability.
3. Exact current/reference/foreign selection coverage in the AST-before-CFG
   schedule. Prove every reference needed later is included; no all-database
   cache, arbitrary hard cap, missing-reference success, lazy second semantic
   contribution or implicit rescan. Exact SQL/selection still requires literals.
4. Fresh immutable minimum summaries, no owner-private alias, and no consumption
   flag that destroys R's later independent evidence. A per-reference summary
   is not a new-current publication or a final durable class.
5. Narrow explicit type/value source edges and semantic F16 annex accounting
   inside the complete F18 vector. Do not infer a peer-import wildcard from the
   preserved dependency direction or count a semantic reader as NO_SLOT.
6. Distinguish ordinary standalone writer/preflight resolver duties from the
   joint completed/ACTIVE path. Preserve the former's legitimate authority and
   remove all old separately opening calls from the latter; no compatibility
   alias or fallback from the new graph to the old implementation.
7. One complete Stage5 source/test packet and its single applicable Claude
   review; then delegated exact selection, intended RED and smallest fresh-only
   GREEN. This scope permission would not itself approve any postimage.

## 3. Alternatives and adversarial gates

[A] Recommendation is the narrow CFG recipient. Keeping strictly PSE/R-only
requires a separately authorized semantic redesign: for example transferring
configuration resolution to R, or a new opaque command protocol with CFG-private
targets. Those change ownership/order or add a different cross-owner execution
authority; neither is an ordinary implementation detail or an approved fallback.
No such alternative is selected here. Dropping supported references or using
separate snapshots is not an acceptable alternative.

[A] The full packet must include positive Tool/Skill resolution and failures
for wrong org/Agent/asset/kind/ordinal; missing/duplicate/reordered references;
wrong factory/recipient/F04 and stale evidence; Tool/Skill name collisions;
missing allowed Tools; exact byte/file/directory limits and overflow; immutable
summary isolation; complete foreign/reference-only graphs; and source/runtime
proof that provider/root cannot read and that no old opener is reached.
Preserve complete-reference-before-policy error precedence. These are future
test requirements, not claims that the new boundary has passed.

[V] Adversarial preparation checked five possible authority bypasses: renaming a
reader as resolver; lending R authority to CFG; moving CFG semantics to R;
copying foreign SQL; and replacing summaries with whole canonical assets. None
is included in the recommendation. No core principle change is proposed.

## 4. Approval and continuation

[U] First material-gate observation for this newly established CFG recipient
scope. The original goal remains ACTIVE, not complete or newly BLOCKED. Await
only the new recipient/computation-relocation authority; do not re-request #69,
D0 or a routine SHA. No external review or diagnostic process is running.

[A] Suggested Boss authorization: allow CFG to obtain only necessary AST asset
reference summaries through a fixed authenticated same-snapshot interface;
preserve AST content ownership, CFG resolution policy, PSE/R existing rights and
provider/root non-disclosure; include the explicit intrinsic directory-count
relocation and all restrictions above in the complete Stage5 packet's single
review. Continue the original goal without routine SHA confirmations.

[V] Preparation preservation check: all 345 frozen runtime files match; branch
`feat/assistant-ui-agent-messaging`, HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, index
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`,
140-record runtime status
`2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d`
remain unchanged. No reset, clean, staging, commit, runtime edit or independent
review was performed. Stage4 remains complete; Stage5 remains incomplete.
