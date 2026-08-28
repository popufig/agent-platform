# Decision #52 implementation blueprint

**Status:** `[U] PREPARATION ONLY — BLOCKED ON BOSS CONFIRMATION OF DECISION #52.` This document records a
mechanical landing plan. It is not an accepted API, implementation result, test result, or authorization to
change product code.

## 1. Work package A: composition-private verified Web capabilities

### Exact source migration

1. Rewrite `skeleton/runtime/src/platform/verified-web-identity.ts` around
   `createVerifiedWebIdentityPair`. Each factory call owns one closure-private `WeakSet<object>` and returns
   frozen issuer/acceptor objects whose arrow-method closures do not depend on `this`.
2. Rewrite `skeleton/runtime/src/platform/verified-web-interaction.ts` the same way. The two modules never
   share a set, brand, pair id, or acceptor.
3. Delete `WebIdentityBoundary`, `WebInteractionBoundary`, `requireVerifiedWebIdentity`, and
   `requireVerifiedWebInteractionContext`. Do not add deprecated aliases, overloads, structural fallback, or
   a global default pair.
4. Add a narrow factory-owned identity-callback facade exposing only actor provisioning and Web-auth-session
   issuance. It receives the identity acceptor; each call accepts before attribution-derived HMAC work, id or
   trace generation, or SQL. The broad Administration facade no longer exposes those two methods.
5. Require the interaction acceptor when opening the Web facade. Each of
   `listSelectableAgents`, `createSession`, `listSessions`, `openSession`, `authorizeSessionMessage`,
   `authorizeSessionUpload`, `authorizeSessionDownload`, `authorizeSessionStatus`, `authorizeSessionResume`,
   `authorizeSessionAbort`, `authorizeSessionRestore`, and `archiveSession` accepts the supplied capability
   before browser-selector validation, trace/id generation, or Registry SQL. Failure maps to
   `UNAUTHENTICATED` and runs no SQL statement.
6. The rig and tests create exactly one identity pair and one interaction pair per composition and issue all
   values through those issuers. A second pair remains a negative control. Synthetic verifiers remain test or
   rig only and never enter a product composition.

The immediate implementation keeps the current reusable interaction semantic payload; the accepted
installation field belongs to the later final identity-policy physical packet. The per-delivery event pair
and delivery handle are separately deferred to the `SESSION_MESSAGE` decision.

### TDD order

1. Replace unit imports with the proposed pair APIs and first record RED failures for missing exports.
2. Add same-pair positives and structural, copied, Proxy, cross-pair, cross-kind, destructured-method,
   duplicated-module, and post-mutation negatives.
3. Add table-driven wrong-pair tests for both identity consumers and the twelve interaction consumers named
   above. Each uses SQL tracing plus complete before/after database bytes to prove both zero statements and
   zero mutation.
4. Add same-pair controls proving database-time identity expiry, revocation, conversation/Agent allowlist,
   action grant, and Session binding checks still execute after provenance acceptance.
5. Update Registry, rig, asset, recovery, and Web-authorization fixtures only after the negative controls are
   RED for the current module-global implementation.

### Expected files and gates

```text
skeleton/runtime/src/platform/verified-web-identity.ts
skeleton/runtime/src/platform/verified-web-identity.test.ts
skeleton/runtime/src/platform/verified-web-interaction.ts
skeleton/runtime/src/platform/verified-web-interaction.test.ts
skeleton/runtime/src/platform/registry.ts
skeleton/runtime/src/platform/registry.test.ts
skeleton/runtime/src/platform/web-authorization.test.ts
skeleton/runtime/src/platform/agent-assets.test.ts
skeleton/runtime/src/platform/policy-recovery.test.ts
skeleton/runtime/src/rig-product-bootstrap.ts
skeleton/runtime/package.json
```

```sh
npm run --silent verified-web-boundaries
npm run --silent platform-registry
npm run --silent typecheck
```

No green predecessor Registry test grants final-v12 Registry, identity-policy, initializer, or product credit.

## 2. Work package D: pure configuration-v2 codec

### Exact module boundary

Create `skeleton/runtime/src/platform/registry-configuration-v2.ts`. It may import only standard cryptographic
and safe-inspection primitives plus the schema-v1 semantic type/validator. It must not import
`registry.ts`, either historical Registry fragment, SQL, a database driver, a marker, or publication code.

The module implements exactly the API/error surface and byte contract in the Decision #52 confirmation
packet. Caller capture precedes any transaction. The pure resolved token is not a complete C token and no
future SQL writer may accept it directly.

Implementation primitives are deliberately small:

- exact Proxy-free plain-object and dense-array snapshots;
- a dedicated scalar-aware JSON string encoder and fixed schema-specific object emitter;
- `u32be` with explicit `0..0xffffffff` checks;
- lowercase-hex-to-owned-raw32 decoding;
- an independent closure-private set for each token type;
- owned, frozen semantic/reference snapshots and copy-only byte accessors;
- `TextDecoder("utf-8", { fatal: true, ignoreBOM: true })`, exact re-encoding, and canonical-byte comparison on
  stored reads;
- SHA-256 over the exact messages, never over a caller digest projection.

### Independent tests

Create `skeleton/runtime/src/platform/registry-configuration-v2.test.ts`. The test file carries its own small
reference encoder and hard-coded semantic inputs, canonical JSON hex, complete message hex, lengths, and
digests for all three accepted vectors; it must not call production framing helpers to calculate expected
bytes.

The minimum matrix mutates every framed field independently: both domains and NUL separators, schema,
lengths, counts, kind section, ordinal, id length/id bytes, and raw32 digest. It covers reference counts
0/128/129; duplicate/missing/extra/reordered/wrong-kind/wrong-prefix/cross-token reference sets; BOM,
malformed UTF-8, noncanonical escape/key/whitespace forms, NFC/NFD distinction, and U+2028/U+2029/U+FEFF;
Proxy/accessor/symbol/sparse/extra/coercion; shared/resizable/detached/offset/pooled byte views; caller
post-capture mutation; token copy/clone/foreign-module forgery; and all four exact error codes.

Add the named gate:

```json
"registry-configuration-v2": "node --import tsx --test src/platform/registry-configuration-v2.test.ts"
```

Run it with `typecheck`, `registry-configuration-c-v12-schema`, `verified-web-boundaries`, and the publication
foundation. This module creates zero SQLite objects and supplies zero writer, pointer, audit, reopen,
initializer, marker, product, Stage 04, or O12 credit.

## 3. Delivery and adversarial review

After Boss confirmation:

1. land Decision #52 in `docs/decisions.md` and synchronize living boundaries;
2. execute both TDD work packages independently;
3. run the named, adjacent, type, diff, whitespace, and source-owner gates;
4. independently attack the final bytes, especially cross-pair issuance, consumer wiring, JSON/reference
   mismatch, and accidental Registry/SQL imports;
5. fix every P0–P3 finding before recording a local verdict;
6. keep the complete goal active and proceed to the separately confirmed asset and identity-policy physical
   packets.
