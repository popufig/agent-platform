# Stage5 common-ID operation and direct-C locators

[A] Complete-packet preparation, not production authority or final source
placement. The R-local and CFG-local queries below remain distinct logical
owners even though this research fragment stores them together. In particular,
this is NOT permission for AST to read R-owned rows or run R semantics early.

## Fixed query and binding behavior

[V] `.stage-05-common-operation-locator-20260918.mjs` contains two literal SELECTs:

- `commonOperationLocator`: four BLOB binds, in operation/assertion/audit/trace
  order. It examines fifteen R operation positions, plus three assertion and
  four audit positions correlated by retained `write_operation_id`. It selects
  candidate operation rows without a fact-kind, request-org or graph-count cap.
  `EXISTS` avoids multiplying a row when several positions match; it does not
  establish a valid O/A/E graph. Direct operation matches do not require any
  assertion/audit parent to exist.
- `directConfigurationLocator`: assertion and trace BLOB binds, selecting the
  configuration's own creator/trace positions independently of R row presence.
  The projection is the prior exact-C ten-coordinate shape, usable with its
  strict private decoder; no current-version substitution occurs.

[V] The operation projection has twenty native coordinates for ten fields:
operation id, org, Agent, fact kind, Session, configuration version, both C
digests, retained previous current version and config-fact assertion. Nullable
arms are preserved rather than coerced or silently discarded. These are private
candidate observations, NOT the ten-field authenticated CFG-to-R publication
projection from the separate publication-relation proposal.

[V] Source anchors in `skeleton/runtime/src/platform/`:
`registry-admin-policy-v12-schema.ts:63,163,241` supplies the retained O/A/E
positions; the closed arm matrix also retains fact pointers equal to the root
id in valid rows. `registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1665`
checks the prior configuration, expected Agent creator assertion and creator
trace rather than equating them to the attempted publication's identities.
`registry-configuration-c-v12-schema.ts:90` retains C creator and trace.
These inspected owner predicates, not FK reachability alone, inform this draft.

## Executed controls

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --import ./skeleton/runtime/node_modules/tsx/dist/loader.mjs --test --test-reporter=spec docs/research/.stage-05-common-operation-locator-20260918.test.ts
```

[V] Result: exit 0, six tests/pass, zero fail/cancelled/skipped/todo; three groups
per driver. Each complete-parent group creates two actual configurations and
two actual Sessions using the unchanged frozen helper. For each of their four
operation records, each common seed independently selects the exact record.
Four seeds chosen from four different records select all four, not one graph.
The test follows their exact C keys/digests and retained previous-C key. Direct
C creator/trace queries independently select each version and jointly both.
No attempted seed yields no candidate, and final foreign-key checks are empty.

[V] Separate explicit in-memory projection VIEW controls exercise all fifteen
operation positions one at a time, with malformed fact kind and absent O/A/E
parents; each row remains observable. Five non-redundant assertion/audit reverse
positions likewise select the retained operation. The two child
`write_operation_id` positions are also present in the literal but equal the
root operation id for these correlations: no claim of an independently
distinguishable branch test is made for them.

[V] The final projection control has no R tables at all. A direct C observation
matching both creator and trace is returned once, and its NULL version is then
rejected by the strict decoder. A missing R parent cannot erase this exhibited
malformed child observation. These VIEWs are not parent fixtures, admitted
corrupt databases or valid owner graphs.

[V] Exact SHA-256:

- Literal: `28d48e4769da09f52290dc1b7f9483c2703d301994fa47d676f9b15fe038a8ce`.
- Tests: `bb44bccc8e1a8558b78ba682be12f8126e4061d45fd22da605c5936c91843c6c`.

## Adversarial constraints for integration

1. [U] The operation selector starts at existing operation rows. An orphan
   assertion/audit with no such row still requires its owner's direct-position
   corruption proof; a successful empty result is not whole-graph absence.
2. [U] No complete operation decoder/arm validation is supplied here. Final
   code must retain malformed NULL/type/discriminant observations and exact
   R/CFG/AST ownership, not treat these projected values as authenticated facts.
3. [U] Four real operation records are not four independently authorized foreign
   tenants. The measured multiple-record selection does not prove cross-tenant
   non-disclosure, complete foreign-graph classification or mixed-state rules.
4. [U] The complete-parent configurations have zero asset refs. Nonzero siblings,
   content validation and CFG summary authority still need integrated proof.
   This does not select zero-reference-only implementation as a substitute.
5. [U] A/B purpose, route, restore, lifecycle, prepared and embedded/serialized
   paths remain outside these R/C entry queries. They need the fixed transitive
   locator plan and full atomic F18 source ownership, with AST-before-CFG,
   R-last, no generic closure scanner, peer rescan, second pass or second opener.

[A] Next complete those remaining owner-specific exact-C arms and integrate the
source-approved selection with the full F15/F16/F18 packet. Do not keep adding
R/C-only examples as substitutes for that remaining source work. Full literals,
one applicable Claude review, delegated byte selection and formal RED/GREEN
still precede runtime implementation. #70's scope remains accepted; provider/
root unreadable. No new routine confirmation or material choice is requested.
