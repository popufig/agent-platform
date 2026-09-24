# Stage5 ordinary-owner F04 consumer authentication — narrow scope proposal

[U] PROPOSED / BOSS MATERIAL-SCOPE INPUT PENDING / NO NEW EXPORT IMPLEMENTED.
This is a newly evidenced gap in ordinary-owner construction preparation, not
a reason to restart D0 or reopen Decisions #69–#71. The original Stage1–16 goal
remains unfinished. Do not describe the seven diagnostic cases as production
exploitation, formal intended RED, complete owner authentication or review PASS.

## 1. Invariant and observed gap

[V] The accepted frame packet §3 gives R sole ownership of the private F04
lifetime/acceptor/invalidator records. The joint provider alone imports its pair
creator and creates one pair per native joint session. Ordinary owners receive
the lifetime and acceptor, not the invalidator or a private-map reader. Each
owner must reject forged, wrong-pair or invalidated halves before native work.
The retained F03 proposal also requires exact factory, role, phase and expected
pair validation without a second ACCEPTED state.

[R] A supplied `acceptor.assertJointSessionLifetimeActive(lifetime)` returning
normally does not prove that R's actual method ran. A frozen forged acceptor
can return normally for a forged lifetime or a genuine already-invalidated
lifetime. Adding a call to the supplied lifetime method does not authenticate
two forged halves. TypeScript compatibility, frozen descriptors or comparing
the supplied objects to records originally populated from those same inputs
does not fix first admission.

[V] `.stage-05-f04-consumer-auth-gap-20260921.test.mjs` executes seven bounded
controls against the unchanged frozen F04 implementation and the proposed
dynamic-call consumer. Genuine method calls reject bad halves. Counterfeit
implementations reach only a simulated continuation counter; no database is
dispatched. A test-only function within the instrumented R module checks the
actual private maps and rejects the same impostors without invoking supplied
getters/methods. This witness establishes the authentication distinction; it is
not an accepted export or permission for another owner to read R maps.

## 2. Recommended narrow extension for the complete Stage5 packet

[A] Add one fixed R-owned, synchronous, read-only authentication function in
the eventual sole R API source. Proposed signature:

```ts
export function assertRegistryJointDatabaseSessionLifetimePairActiveV12(
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void;
```

[A] The full literal body must look up both exact identities in R's existing
private maps, require the same record and require its single state to be ACTIVE.
It must not invoke either supplied method or getter, return a record/token/value,
mint anything, mutate state, retain a new record, accept a raw connection or
inspect a business row. Preserve all four existing F04 interfaces, factory
signature, instance methods, provider-only creator import and one pair per
session. The invalidator remains provider-private and irreversible.

[A] Fixed ordinary owner sources import this function directly from the sole
R API source for construction/assertion/use gates. Their own factory/role/phase
and expected-pair checks remain mandatory. R-local code uses its private helper
without a reverse owner import. Exact consumers, import order and type/value
edges must be enumerated atomically in F18, not granted to all source files by
this proposal. No new provider input, construction identity, registrar, callback
or acquisition position is introduced.

[A] This changes the closed source/API surface: supplement the frame packet's
§3 declaration block and §8 seam-import vector only for this read-only proof
entry, plus the current F03 recommendation's genuine-pair invocation mechanism.
It does not change F04's state model or invent runtime caller-stack proof. A
caller substituting an entire other genuine ACTIVE pair still requires the
independent expected-operation/provider source proof; authenticity is not
knowledge of an undisclosed caller context.

[A] Include the exact declaration's F16 construction-only disposition and all
ten applicable proofs; do not infer NO_SLOT from `void`. If its actual use
fails that gate, include the explicit promotion in the same complete annex.
Affected R predecessor and source/import gates must be rerun with the complete
fresh generation. Preserve frozen inputs; no alias, adapter, second factory,
fallback, partial runtime patch or repeated independent model review is added.

## 3. Alternatives and why they are not recommended

- [R] Calling both supplied methods: executed counterfeit-pair counterexample.
- [R] Checking frozen shape or a local map filled from the same unverified
  inputs: authenticates structure/local reuse, not R issuance.
- [A] Let each owner mint a temporary pair to capture a trusted implementation:
  violates the retained sole-importer/one-pair rule and adds unnecessary authority.
- [A] Inject a verifier callback or new token through every constructor:
  requires a new trust/delivery mechanism and still needs first-origin proof.
- [A] Move all owner constructors into R to access its maps: breaks sole-owner
  responsibility and is much larger than one fixed read-only function.

## 4. Execution boundary

[U] Boss has been asked whether to include the recommended extension in the
complete Stage5 packet. No acceptance or Decision #72 is recorded here. Until
scope is accepted, do not alter the frozen F04 generation, add this production
export/import or claim ordinary-owner phase construction is authenticated.
The full source/test packet still needs the single applicable Opus review and
all formal implementation gates. Routine SHA confirmation remains delegated;
this question concerns a new API/source authority boundary, not a digest.

[V] Runtime345/repository preservation is checked by the appended diagnostic
receipt. The preceding PSE key-coverage and intrinsic results remain valid at
their stated scope. No external review or native task is kept running here.
