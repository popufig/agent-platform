# Decision #54 exact crypto draft: identity-ingress one-root/HKDF-v2 contract

**Status:** `[U] EXACT DRAFT — PENDING BOSS CONFIRMATION — DO NOT IMPLEMENT.` This research file proposes
one complete recommended crypto branch for the later Decision #54 confirmation packet. It is not an accepted
decision, production code, a live buildable spec, schema authority, or implementation credit. In particular,
it does not select a vault, KMS, inherited-file-descriptor, protected-file, environment, or other concrete
secret-source adapter. That adapter is a deployment input outside this decision.

## 1. Product invariant and exact boundary

The crypto slice has one job: turn one deployment-owned 32-byte identity-ingress root into four
domain-separated capabilities without allowing caller identity fields, noncanonical browser credentials,
or a structurally forged JavaScript object to become authority. It must support these exact operations:

1. bind the root key to one retained `(org_id, application_id, installation_id)` namespace;
2. derive a non-reversible lookup for one verified `(org_id, issuer, provider_subject)` identity;
3. issue and later select one opaque Web auth-session credential; and
4. issue and later verify a distinct session-bound CSRF credential.

The root and every derived key are process-private control-plane material. Browser credentials are selectors,
not identity claims. A successful HMAC calculation does not prove login, actor status, session currency,
expiry, revocation, allowlist, grant, Session binding, or action authorization. Those checks remain retained
control-plane/application authorities.

This draft owns **zero SQLite objects and zero SQL**. It owns no OIDC validation, HTTP route, cookie emission,
Origin check, identity/policy writer, reader, initializer, completed reopen, global manifest, marker, Admin
API/UI, CLI authentication, PAT, service account, token rotation, or compatibility path. It also does not
decide the concrete secret-source adapter, the GROUP/ROLE child schema, subject-issuer storage, or the rest of
Decision #54's physical object graph.

## 2. Recommended key schedule and lifecycle

Let `K` be one exact 32-byte deployment root. `K` must be generated as a high-entropy secret, but the pure
codec deliberately accepts every exact 32-byte value because entropy cannot be established by inspecting one
sample and the deterministic test vectors need fixed values. There is no four-independent-secret branch.

Derive four 32-byte keys using RFC 5869 HKDF-SHA256. HKDF-Extract uses `K` as IKM and the exact ASCII salt
below; four independent HKDF-Expand invocations use the same PRK and the exact ASCII `info` values below.
No string includes a terminating NUL.

```text
salt = agent-platform/identity-ingress-key-schedule/v2

info[verifier] = agent-platform/identity-ingress-key-verifier-key/v2
info[provider] = agent-platform/provider-subject-lookup-key/v2
info[token]    = agent-platform/web-auth-session-token-key/v2
info[csrf]     = agent-platform/web-auth-session-csrf-key/v2
```

The deployment composition obtains the root bytes through its separately selected sealed-source adapter and
immediately calls the capture function in section 4. Capture copies the bytes into module-private storage;
it never takes ownership of or overwrites the adapter's source view. The adapter remains responsible for the
source view's lifetime.

The captured root token is one-use. Factory creation consumes it before derivation and passes the
module-owned root copy only to the captured `hkdfSync` calls. On success, it retains only the four returned
32-byte derived-key buffers in private closures for the process lifetime and clears the module-owned root
copy. On failure, it clears that root copy and every derived-key output already returned to and owned by the
module; the token remains consumed and the deployment composition must obtain and capture the sealed root
again. Issuance clears module-owned raw-random scratch after the two credential strings and two retained
digests are complete; request parsing clears module-owned decoded-credential scratch after HMAC.

The module cannot reach or clear `hkdfSync`'s PRK, expansion block, or other native-internal temporary state,
and makes no such claim. Likewise it cannot prove erasure of immutable strings, garbage-collected copies,
runtime/native copies, or successful derived keys retained for the process lifetime. Every clearing promise
in this draft is limited to an actually reachable mutable buffer owned by this module and is defence in depth,
not a claim of cryptographic erasure.

There is no key id, previous key, fallback key, dual read, dual write, rewrap, online rotation, or legacy
domain. A missing source fails before construction. A changed root on a completed database produces the exact
`KEY_VERIFIER_MISMATCH` result before the installation id is adopted or Web requests are served. Alpha key
replacement requires deliberate full reprovision into a fresh database. Later online rotation requires a new
Boss decision and new physical/version semantics.

## 3. Exact framing and credential bytes

Define `u32be(n)` as one unsigned four-byte big-endian integer. Define:

```text
F(text)  = u32be(UTF8(text).length) || UTF8(text)
B(bytes) = u32be(bytes.length) || bytes
```

Each input string is a primitive well-formed Unicode-scalar sequence with no U+0000. Encoding uses exact
UTF-8. There is no trimming, Unicode normalization, case folding, BOM interpretation, URL decoding, or
locale processing. Each stored result is one raw 32-byte BLOB, never hexadecimal or base64 text.

```text
key_verifier_message =
  ASCII("agent-platform/identity-ingress-root-key-verifier/v2") || 00 ||
  F(org_id) || F(application_id) || F(installation_id)

provider_lookup_message =
  ASCII("agent-platform/provider-subject-lookup/v2") || 00 ||
  F(org_id) || F(issuer) || F(provider_subject)

session_token_message =
  ASCII("agent-platform/web-auth-session-token-digest/v2") || 00 ||
  F(org_id) || F(application_id) || F(installation_id) || B(raw_token_32)

csrf_message =
  ASCII("agent-platform/web-auth-session-csrf-digest/v2") || 00 ||
  F(org_id) || F(application_id) || F(installation_id) || F(auth_session_id) ||
  B(raw_csrf_32)
```

The four outputs are HMAC-SHA256 under the correspondingly named derived key. The token message intentionally
does not contain `auth_session_id`: its digest occupies the schema-global UNIQUE conflict domain and is the
pre-row selector. This is a retained collision fence, not a mathematical claim that HMAC outputs cannot
collide. The CSRF message does contain `auth_session_id` and is checked only after the selected retained row
supplies that exact id and namespace.

Given the closed limits in section 6, the maximum message sizes are exactly 2,139 bytes for the key verifier,
3,126 for provider lookup, 2,170 for the session token, and 2,199 for CSRF. An implementation must preflight
each text field as specified in section 6 and then preflight those aggregate bounds before framing. It may
stream the exact components into HMAC or allocate at most the exact preflighted message size; it must not
build an unbounded aggregate or accept a length from caller coercion.

Session and CSRF raw values are generated by two separate calls to the runtime CSPRNG, each requesting
exactly 32 bytes. They are never supplied by a caller and are never returned as raw bytes. Their only browser
spellings are:

```text
session credential = "was2_"  || base64url_unpadded(raw_token_32)  // 5 + 43 = 48 ASCII bytes
CSRF credential    = "csrf2_" || base64url_unpadded(raw_csrf_32)   // 6 + 43 = 49 ASCII bytes
```

Parsing requires the exact prefix, exact total length, and only `A-Z a-z 0-9 _ -` in the 43-character body.
The implementation decodes to exactly 32 bytes and independently re-encodes those bytes; the body must be
byte-equal to the original. This rejects `=`, alternate pad bits, standard-base64 `+`/`/`, whitespace,
percent encoding, Unicode aliases, trimming, and every other noncanonical spelling before HMAC.

## 4. Exact proposed TypeScript API

The future pure module is exactly
`skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts`. All functions below perform runtime checks even
where TypeScript gives a narrower static type.

Its complete production import surface is exactly these three runtime imports, in this order, with no type-
only or local import:

```ts
import { Buffer } from "node:buffer";
import { createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { TextEncoder, types as utilTypes } from "node:util";
```

`node:buffer` supplies the captured `Buffer` constructor/prototype and canonical base64url codec;
`node:crypto` supplies only the four named cryptographic primitives; and `node:util` supplies only the
captured UTF-8 encoder and Proxy/byte-view inspection. The module has no SQL, driver, Registry, publication,
filesystem, environment, process, network, OIDC, HTTP, Runtime, or other dependency, and no dynamic import,
`require`, `createRequire`, package alias, or fallback global lookup. Changing this import list is a contract
change rather than an implementation convenience.

```ts
declare const capturedIdentityIngressRootKeyV2Brand: unique symbol;
declare const providerSubjectLookupV2Brand: unique symbol;
declare const issuedWebAuthSessionSecretsV2Brand: unique symbol;
declare const webAuthSessionTokenSelectorV2Brand: unique symbol;

export interface CapturedIdentityIngressRootKeyV2 {
  readonly [capturedIdentityIngressRootKeyV2Brand]: true;
}

export interface ProviderSubjectLookupV2 {
  readonly [providerSubjectLookupV2Brand]: true;
}

export interface IssuedWebAuthSessionSecretsV2 {
  readonly sessionCredential: string;
  readonly csrfCredential: string;
  readonly [issuedWebAuthSessionSecretsV2Brand]: true;
}

export interface WebAuthSessionTokenSelectorV2 {
  readonly [webAuthSessionTokenSelectorV2Brand]: true;
}

export interface AcceptedProviderSubjectLookupV2 {
  readonly orgId: string;
  readonly issuer: string;
  copyLookupBytes(): Uint8Array;
}

export interface AcceptedWebAuthSessionSecretsV2 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  copyTokenDigestBytes(): Uint8Array;
  copyCsrfDigestBytes(): Uint8Array;
}

export interface AcceptedWebAuthSessionTokenSelectorV2 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  copyTokenDigestBytes(): Uint8Array;
}

export interface IdentityIngressInstallationPublisherCryptoV2 {
  keyVerifier(input: unknown): Uint8Array;
}

export interface IdentityIngressInstallationVerifierCryptoV2 {
  assertKeyVerifier(input: unknown): void;
}

export interface IdentityIngressCallbackCryptoV2 {
  providerSubjectLookup(input: unknown): ProviderSubjectLookupV2;
  issueWebAuthSession(input: unknown): IssuedWebAuthSessionSecretsV2;
}

export interface IdentityIngressCallbackMaterialV2 {
  acceptProviderSubjectLookup(input: unknown): AcceptedProviderSubjectLookupV2;
  acceptIssuedWebAuthSession(input: unknown): AcceptedWebAuthSessionSecretsV2;
}

export interface IdentityIngressRequestCryptoV2 {
  sessionTokenSelector(input: unknown): WebAuthSessionTokenSelectorV2;
  assertCsrf(input: unknown): void;
}

export interface IdentityIngressRequestMaterialV2 {
  acceptSessionTokenSelector(input: unknown): AcceptedWebAuthSessionTokenSelectorV2;
}

export type IdentityIngressCryptoV2ErrorCode =
  | "INVALID_ROOT_KEY"
  | "INVALID_ROOT_KEY_TOKEN"
  | "INVALID_INPUT"
  | "INVALID_CRYPTO_TOKEN"
  | "INVALID_SESSION_CREDENTIAL"
  | "INVALID_CSRF_CREDENTIAL"
  | "CORRUPT_STORED_CRYPTO"
  | "KEY_VERIFIER_MISMATCH"
  | "CSRF_MISMATCH";

export class IdentityIngressCryptoV2Error extends Error {
  readonly code: IdentityIngressCryptoV2ErrorCode;
  readonly path: string;

  constructor(
    code: IdentityIngressCryptoV2ErrorCode,
    path: string,
    message: string,
    options?: ErrorOptions,
  );
}

export function captureIdentityIngressRootKeyV2(
  rootKeyBytes: unknown,
): CapturedIdentityIngressRootKeyV2;

export function createIdentityIngressCryptoV2(
  rootKey: unknown,
): Readonly<{
  readonly installationPublisher: IdentityIngressInstallationPublisherCryptoV2;
  readonly installationVerifier: IdentityIngressInstallationVerifierCryptoV2;
  readonly identityCallback: IdentityIngressCallbackCryptoV2;
  readonly callbackMaterial: IdentityIngressCallbackMaterialV2;
  readonly request: IdentityIngressRequestCryptoV2;
  readonly requestMaterial: IdentityIngressRequestMaterialV2;
}>;
```

The input shapes for the six operations are exact:

```ts
// installationPublisher.keyVerifier
{ orgId, applicationId, installationId }

// installationVerifier.assertKeyVerifier
{ orgId, applicationId, installationId, storedVerifierBytes }

// identityCallback.providerSubjectLookup
{ orgId, issuer, providerSubject }

// identityCallback.issueWebAuthSession
{ orgId, applicationId, installationId, authSessionId }

// request.sessionTokenSelector
{ orgId, applicationId, installationId, sessionCredential }

// request.assertCsrf
{ orgId, applicationId, installationId, authSessionId,
  csrfCredential, storedCsrfDigestBytes }
```

`keyVerifier` returns one fresh standalone 32-byte `Uint8Array`. `assertKeyVerifier` copies and validates the
stored verifier, recomputes it, uses a constant-time 32-byte comparison, and returns only `undefined` on a
match.

`providerSubjectLookup` returns a frozen, null-prototype, zero-own-key opaque token. The matching factory-
private `callbackMaterial` acceptor returns a frozen projection with exact own keys
`orgId, issuer, copyLookupBytes`; each copy call returns a fresh standalone 32-byte `Uint8Array`.

`issueWebAuthSession` returns a frozen, null-prototype opaque token whose only runtime own keys, in order, are
`sessionCredential, csrfCredential`. Both are enumerable immutable data properties. The matching material
acceptor returns a frozen projection with the exact retained namespace and two frozen arrow-function copy
methods. It reads no public token property: factory-private `WeakMap` provenance selects the retained record.

`sessionTokenSelector` strictly parses the browser credential and returns a frozen, null-prototype,
zero-own-key opaque selector. The matching factory-private `requestMaterial` acceptor returns the exact
retained three-field namespace and a digest-copy method. A future fixed reader consumes that proven material;
it must not accept a caller-supplied digest projection.

`assertCsrf` is invoked only after a fixed reader has selected one current row and supplied its exact retained
namespace, auth-session id, and raw CSRF digest. It validates the retained digest before parsing the browser
credential, recomputes the session-bound HMAC, compares exactly 32 bytes in constant time, and returns only
`undefined` on success.

The `orgId` and `applicationId` passed to every operation are deployment-composition constants, and
`installationId` is the sole database-owned id adopted by an exact-complete opener. Request cookies, headers,
query parameters, JSON, and callback fields cannot select any of them. `providerSubjectLookup` is called only
with the exact identity returned by the matching Decision #52 identity acceptor; it never accepts provider
identity fields directly from an HTTP request.

## 5. Capability ownership and provenance

The composition root alone receives the six-capability factory result and distributes narrower objects:

| Capability | Sole intended owner | It can do | It cannot do |
|---|---|---|---|
| `installationPublisher` | fresh-v12 initializer | derive the one namespace-bound verifier for insertion | compare completed state, look up identities, issue browser secrets |
| `installationVerifier` | completed control-plane opener and Web opener | recompute and constant-time compare one retained verifier | expose verifier/key bytes or mutate the database |
| `identityCallback` | narrow callback facade, after #52 identity acceptance | derive one opaque provider lookup; issue one independent session/CSRF pair | unseal digests, verify ordinary requests, access root/derived keys |
| `callbackMaterial` | trusted identity/auth-session writer | accept only same-factory callback tokens and copy exact retained digests | derive from caller fields, issue credentials, accept cross-factory tokens |
| `request` | ordinary authenticated Web request facade | create a strict opaque session selector; compare CSRF after row selection | issue credentials, derive provider lookup, access key bytes |
| `requestMaterial` | fixed auth-session reader | accept only same-factory selector tokens and copy the exact query digest | parse arbitrary credentials, issue credentials, accept forged selectors |

The compile-time brands have no runtime symbol property. Root provenance is a module-private `WeakMap` plus a
module-private consumed set. Provider, issued-session, and selector provenance use three independent factory-
private `WeakMap`s; a token from another factory, domain, module instance, or root is invalid even when every
visible byte is identical. Spread copies, inherited wrappers, structural casts, and objects with copied public
credential strings are not tokens.

Every token, material projection, capability object, factory result, and method is frozen. Runtime-produced
records have `null` prototype. Methods are frozen arrow closures and ignore `this`, so safe detached invocation
does not widen authority. No root byte, derived key, raw random value, digest, key id, hidden string brand, or
serializable authority appears in the root/provider/selector token's keys, JSON form, or inspection surface.
The two browser credential strings are deliberately visible on the issued-session token; they are selectors
that the callback emits only after the retained write commits.

Exact successful runtime shapes are:

| Value | Prototype | Own keys in exact order |
|---|---|---|
| captured root token | `null` | none |
| factory result | `null` | `installationPublisher`, `installationVerifier`, `identityCallback`, `callbackMaterial`, `request`, `requestMaterial` |
| each capability object | `null` | exactly its methods in interface declaration order |
| provider-lookup token | `null` | none |
| accepted provider material | `null` | `orgId`, `issuer`, `copyLookupBytes` |
| issued-session token | `null` | `sessionCredential`, `csrfCredential` |
| accepted issued-session material | `null` | `orgId`, `applicationId`, `installationId`, `authSessionId`, `copyTokenDigestBytes`, `copyCsrfDigestBytes` |
| session-selector token | `null` | none |
| accepted selector material | `null` | `orgId`, `applicationId`, `installationId`, `copyTokenDigestBytes` |

Every listed field is an enumerable, non-writable, non-configurable own data property. Every method value is
also frozen. A successful operation exposes no other string or symbol key. TypeScript's declared unique-symbol
brands therefore contribute no runtime property.

## 6. Plain-data, text, byte-view, and intrinsic-hardening rules

Each operation first requires one non-Proxy exact plain-data object whose prototype is exactly
`Object.prototype` or `null`. Its own keys must be precisely the listed string keys: no symbols, extras,
missing keys, inherited keys, accessors, or non-enumerable fields. Values are captured once from own data
descriptors before validation; no caller getter, coercion, iterator, `toString`, or `valueOf` runs.

Text domains are exact:

| Field | Domain |
|---|---|
| `orgId` | primitive Unicode-scalar string, no NUL, 1..1,024 UTF-8 bytes |
| `applicationId` | primitive Unicode-scalar string, no NUL, 1..1,024 UTF-8 bytes |
| `issuer` | primitive Unicode-scalar string, no NUL, 1..1,024 UTF-8 bytes |
| `providerSubject` | primitive Unicode-scalar string, no NUL, 1..1,024 UTF-8 bytes |
| `installationId` | exact ASCII `ins_` plus 22 base64url characters; 26 bytes total |
| `authSessionId` | exact ASCII `was_` plus 22 base64url characters; 26 bytes total |

NFC and NFD remain distinct. U+FEFF, spaces, line breaks, and other non-NUL Unicode scalars remain exact input
bytes in the four bounded text fields. Boxed strings, lone UTF-16 surrogates, and over-bound UTF-8 encodings
reject before cryptography.

The four `1..1,024 UTF-8 bytes` fields use one exact allocation-bounded admission sequence after their owning
record has been captured. First require a primitive string and read its primitive UTF-16 code-unit length
once. Length `0` or greater than `1,024` rejects immediately with `INVALID_INPUT` at that field path, before
calling `TextEncoder`, HKDF, HMAC, CSPRNG, or allocating any size-dependent buffer. For a remaining value,
walk at most 1,024 code units with the module-captured `String.prototype.charCodeAt`: reject U+0000, a lone
high or low surrogate, or a malformed pair; otherwise add exactly 1 byte for U+0001..U+007F, 2 for
U+0080..U+07FF, 3 for every other non-surrogate BMP scalar, and 4 for a valid surrogate pair while consuming
both code units. Reject as soon as the running UTF-8 byte count exceeds `1,024`. Only a well-formed value
whose final count is `1..1,024` may be passed once to the captured `TextEncoder`; its bounded result must have
exactly the preflighted length. The implementation may retain only that at-most-1,024-byte owned encoding for
later aggregate framing. It performs no normalization, truncation, clamping, or replacement encoding.

The fixed ASCII `installationId` and `authSessionId` grammars are checked with bounded intrinsic-independent
code-unit loops before any encoding or cryptography; their exact 26-byte encodings cannot select an
unbounded allocation path.

All incoming root/stored BLOB values must be genuine, non-Proxy `Buffer` or prototype-exact plain
`Uint8Array` views over an intact, fixed, non-resizable, non-shared `ArrayBuffer`. DataView, another typed
array, a subclass, SharedArrayBuffer, resizable/growable backing, detached backing, proxy, accessor wrapper,
or forged prototype rejects. The view's own `byteOffset` and `byteLength` are honored through cached typed-
array intrinsics, then copied before use. Root, stored verifier, and stored CSRF digest lengths are exactly 32
bytes. Every output byte copy is a fresh prototype-exact `Uint8Array` over a new standalone fixed
`ArrayBuffer`; mutating it cannot change private state or a later copy.

The implementation captures all relevant built-in references and intrinsic getters at module evaluation:
plain-object reflection, Proxy detection, WeakMap operations, typed-array buffer/offset/length/set,
`String.prototype.charCodeAt`, TextEncoder construction/encoding, Buffer base64url encode/decode, HKDF/HMAC
update/digest, CSPRNG, and constant-time comparison. Later monkey-patching of public prototypes or
constructors must neither forge provenance nor change framing. Credential alphabet validation uses an
intrinsic-independent ASCII code-unit loop; it does not dispatch through a caller-controlled regular
expression or string method.

This is protection against post-module-load prototype mutation in the trusted realm. It is not a defence
against an attacker who can replace Node intrinsics before the control-plane module loads, import arbitrary
host code into the trusted Runtime, inspect process memory, or execute code with the control-plane process's
privileges. Those are distinct composition/host-compromise boundaries.

## 7. Closed semantic error classification and precedence

`IdentityIngressCryptoV2Error` is the only module-owned semantic error. `code` and diagnostic `path` are
normative; English `message` is not. A message never includes root bytes, derived keys, raw credentials,
digests, or full submitted secret strings. Native allocation, CSPRNG, HKDF, HMAC, or other programming/runtime
failures cross unchanged after clearing temporary owned secret buffers; no partial output token is returned.

| Code | Exact meaning |
|---|---|
| `INVALID_ROOT_KEY` | capture input is not one genuine fixed non-shared 32-byte view |
| `INVALID_ROOT_KEY_TOKEN` | factory input is forged, foreign-module, Proxy, already consumed, or not captured by this module |
| `INVALID_INPUT` | an operation object, namespace field, identifier, or non-stored semantic field violates the exact domain |
| `INVALID_CRYPTO_TOKEN` | a provider/session/selector token is forged, wrong-domain, wrong-factory, foreign-module, or a structural copy |
| `INVALID_SESSION_CREDENTIAL` | the browser session credential is not the exact canonical 48-byte `was2_` form |
| `INVALID_CSRF_CREDENTIAL` | the browser CSRF credential is not the exact canonical 49-byte `csrf2_` form |
| `CORRUPT_STORED_CRYPTO` | a retained verifier or CSRF digest is not one genuine fixed non-shared 32-byte view |
| `KEY_VERIFIER_MISMATCH` | a well-formed retained verifier differs from the recomputation for this root and exact namespace |
| `CSRF_MISMATCH` | a well-formed canonical CSRF credential does not match the retained digest for this exact session namespace |

The exact precedence is:

1. root/opaque-token provenance before inspecting any token property;
2. exact operation-object shape and snapshot;
3. text/identifier validation in the field order shown in section 4;
4. trusted retained-byte validation for `assertKeyVerifier` and `assertCsrf`;
5. browser credential canonical parsing;
6. framing/HMAC; and
7. constant-time mismatch classification.

Diagnostic paths use a closed `#`-rooted spelling, not a URI and not caller text. Invalid capture/root-token,
operation-object shape, or opaque crypto-token provenance uses `#`. A bad operation field uses exactly
`#/orgId`, `#/applicationId`, `#/installationId`, `#/issuer`, `#/providerSubject`, or `#/authSessionId` as
applicable. Stored-byte failures and verifier mismatch use `#/storedVerifierBytes` or
`#/storedCsrfDigestBytes`. Credential-format failures use `#/sessionCredential` or `#/csrfCredential`; a
well-formed CSRF mismatch also uses `#/csrfCredential`. No other path spelling is valid in this module.

The future HTTP layer must map malformed session credentials, missing rows, expired/revoked sessions, and
actor revocation to one indistinguishable unauthenticated response. It must likewise avoid exposing the
internal distinction between malformed and mismatched CSRF. These internal codes are operator/test evidence,
not an oracle promised to a browser.

## 8. Complete independently reproduced vectors

`[V]` Two encoders reproduced every key, complete message byte, output, and credential below:

- Node's `crypto.hkdfSync` plus its HMAC implementation and explicit Buffer framing; and
- a separate Python standard-library implementation that performs RFC 5869 Extract/Expand directly with
  `hmac`, uses `struct.pack(">I", n)`, and shares no production or Node helper.

### Vector A — ASCII and boundary-shaped platform ids

Inputs:

```text
root = 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f
org_id = org-alpha
application_id = app-console
installation_id = ins_AAAAAAAAAAAAAAAAAAAAAA
issuer = https://idp.example.com/tenant-a
provider_subject = 00u1abcDEF-_
auth_session_id = was_BBBBBBBBBBBBBBBBBBBBBB
raw_token_32 = 202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f
raw_csrf_32 = 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f
```

Derived keys in verifier/provider/token/CSRF order:

```text
5162f1ad7bde593044fee416ffe430e2f1e1d38fa7129c27963c1ea1654879de
41c09829aa42486696c961918f3498500c765bea0e9ab5ebb0ac67307ecaddae
a95dca88cb45eb38527ae0be3a8cf881b025307a99cf40099e41c6226ac2c8cf
48dd723c13faceba240c1683a90b3078d4e5f4c5817f93aebb1ba5420b1c9578
```

Complete message hex and lengths:

```text
key_verifier_message[111] = 6167656e742d706c6174666f726d2f6964656e746974792d696e67726573732d726f6f742d6b65792d76657269666965722f763200000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f41414141414141414141414141414141414141414141
provider_lookup_message[107] = 6167656e742d706c6174666f726d2f70726f76696465722d7375626a6563742d6c6f6f6b75702f763200000000096f72672d616c7068610000002068747470733a2f2f6964702e6578616d706c652e636f6d2f74656e616e742d610000000c303075316162634445462d5f
session_token_message[142] = 6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d746f6b656e2d6469676573742f763200000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f4141414141414141414141414141414141414141414100000020202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f
csrf_message[171] = 6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d637372662d6469676573742f763200000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f414141414141414141414141414141414141414141410000001a7761735f4242424242424242424242424242424242424242424200000020404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f
```

HMAC outputs in the same order:

```text
ca3210d334bb3f7b36930b364f803bd060e8fef3c698ae42ef4ea466cc8c0c89
c680be2169c05c586628216ba0538d56f2349322d72015a7627eae7ef4e62f8a
1e71e5b19e5ed2403dd8e3243a997d08692d2684b43ec7297b478aa4a741df5e
02d4bc8e533edaac794e02b95549042a1cccc5f1667ff2002af080e29d2b3969
```

Canonical credentials:

```text
was2_ICEiIyQlJicoKSorLC0uLzAxMjM0NTY3ODk6Ozw9Pj8
csrf2_QEFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaW1xdXl8
```

### Vector B — NFC/NFD distinction, non-ASCII, and literal U+FEFF

`org-é` contains U+00E9. `app-e\u0301` and the subject's `e\u0301` contain the distinct NFD sequence
U+0065 U+0301. The final subject scalar is a literal U+FEFF.

```text
root = fffefdfcfbfaf9f8f7f6f5f4f3f2f1f0efeeedecebeae9e8e7e6e5e4e3e2e1e0
org_id = org-é
application_id = app-e\u0301
installation_id = ins_CCCCCCCCCCCCCCCCCCCCCC
issuer = https://login.example.net/oidc
provider_subject = 用户-e\u0301-\uFEFF
auth_session_id = was_DDDDDDDDDDDDDDDDDDDDDD
raw_token_32 = 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f
raw_csrf_32 = a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf
```

Derived keys in verifier/provider/token/CSRF order:

```text
4cf12021c2542550e5a39c92f005f546dde3dda34bf3def79e07b18970aee8ff
73f4fef71c3454939f632153898c3be133886261d649aea6a4062b7b35c1607d
64ab5405ad61b38daaad9f6ed6aac5c4dd66ead35fba3a3a4aa22363add919ea
923bc95213730e587a32fff5fb0d5c6690ecffc069af17b1386a39b82792e3cf
```

Complete message hex and lengths:

```text
key_verifier_message[104] = 6167656e742d706c6174666f726d2f6964656e746974792d696e67726573732d726f6f742d6b65792d76657269666965722f763200000000066f72672dc3a9000000076170702d65cc810000001a696e735f43434343434343434343434343434343434343434343
provider_lookup_message[104] = 6167656e742d706c6174666f726d2f70726f76696465722d7375626a6563742d6c6f6f6b75702f763200000000066f72672dc3a90000001e68747470733a2f2f6c6f67696e2e6578616d706c652e6e65742f6f6964630000000ee794a8e688b72d65cc812defbbbf
session_token_message[135] = 6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d746f6b656e2d6469676573742f763200000000066f72672dc3a9000000076170702d65cc810000001a696e735f4343434343434343434343434343434343434343434300000020808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f
csrf_message[164] = 6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d637372662d6469676573742f763200000000066f72672dc3a9000000076170702d65cc810000001a696e735f434343434343434343434343434343434343434343430000001a7761735f4444444444444444444444444444444444444444444400000020a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf
```

HMAC outputs in the same order:

```text
6fbb7c33751b8b6fbb805eb0ffadd0dca6c722f11914f25baa28a283a1231910
608e79f7b8981dbc1ef66caea9e0ceedd2d2b8b850246ed2346601a33c42d592
e2cd44d3a3bb420171cccfa84b7a03101767ac0a4d4adb9b7f74dc3a2f85a841
0c4f5fac71a164bad66cda37d7e57abc43ed109f7909cf4535ed6b6cd3efaa29
```

Canonical credentials:

```text
was2_gIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp8
csrf2_oKGio6SlpqeoqaqrrK2ur7CxsrO0tba3uLm6u7y9vr8
```

## 9. Required independent implementation gates after confirmation

The future named gate is `identity-ingress-crypto-v2`. A production implementation is not accepted merely
because it reproduces the final HMAC strings. The gate must contain two encoders with no shared framing or
key-schedule helper:

1. the production module under test; and
2. an adjacent test-only reference encoder that imports no production constant/helper, spells every domain
   literal independently, performs RFC 5869 Extract/Expand explicitly through HMAC, emits `u32be` manually,
   and independently encodes/decodes base64url.

The committed vector fixture must additionally be reproducible with a second-language standard-library
script or documented command, as section 8 was. The independent TypeScript encoder and that reproduction
must agree on all eight derived keys, all eight complete message hex strings and lengths, all eight HMACs,
and all four canonical credential spellings. The production API deliberately exposes neither derived keys
nor framed messages; its black-box gate must reproduce the eight final HMACs for the supplied vector raw
values and reject every framing/domain mutation. It must not add a test export, debug getter, environment
switch, or inspectable key/message path merely to compare intermediate bytes.

At minimum, the checked-in gate must cover:

- exact export list; the exact three-import production allowlist from section 4 and zero other literal,
  dynamic, aliased, SQL/driver/Registry/OIDC imports; exact capability/result own-key order,
  null-prototype/frozen shape, detached frozen methods, and fresh byte copies;
- root byte-view matrix, exact 31/32/33 lengths, input-copy ownership, one-use/foreign/forged root tokens,
  failed-construction consumption, and no inspectable root/derived bytes;
- all four domain/info cross-product negatives, changed root, every changed namespace field, field reordering,
  missing framing NUL, wrong `u32` endian/length, NFC versus NFD, U+FEFF, NUL, lone surrogate, and UTF-8 bounds;
  for each of the four bounded text fields, exact 1/1,024-byte success and 0/1,025-byte failure plus huge ASCII,
  BMP, valid-surrogate-pair, and lone-surrogate inputs proving rejection before TextEncoder, crypto, or any
  size-dependent allocation (an isolated throwing/counting pre-import encoder is permitted only as a
  test-observation harness and is never a production dependency or supported pre-load threat model);
- provider/session/selector token domain separation, same-key separate-factory rejection, foreign-module
  rejection, spread/inherited/Proxy/structural forgery, and acceptors executing zero caller getter/coercion;
- independent 32-byte session/CSRF issuance, exact public credential shape, no raw byte output, repeated issue
  non-reuse, and independent decoding of every issued credential followed by independent digest reproduction;
- padding, alternate pad bits, 42/44-character bodies, wrong prefix/case, standard base64, `%` encoding,
  whitespace, BOM, trimming, and Unicode-alias rejection before HMAC;
- exact stored-byte positive and corrupt matrices, key/CSRF constant-time comparison dispatch, changed
  auth-session id, cross-installation/cross-application/cross-organization CSRF, and token/CSRF domain swaps;
- post-import mutation of relevant Object/Reflect/WeakMap/typed-array/TextEncoder/Buffer/HMAC prototypes and
  public constructors, proving cached intrinsic use and unchanged provenance/framing;
- exact error code/path precedence, no secret-bearing diagnostics, native CSPRNG/HKDF/HMAC failure with no
  partial token, current-key success, explicit previous-key/key-id/legacy-domain refusal, and clearing only
  the exact module-owned reachable buffers promised in section 2 without claiming access to native HKDF
  temporaries.

An end-to-end database gate remains later: it must prove raw BLOB storage, exact-complete reopen, changed-key
failure before installation adoption, fixed-reader selector use, database-time expiry/revocation, and zero
DML on malformed credentials. The pure gate cannot claim that evidence.

## 10. Boss confirmation choices and zero-credit boundary

This exact draft presents one recommended branch rather than asking Boss to choose a concrete secret source.
The later confirmation request should ask Boss to accept or reject these five coupled choices:

1. **One root:** one exact 32-byte sealed deployment root with the four exact RFC5869 domains above, not four
   independently delivered secrets.
2. **Lifecycle:** one-use capture/factory construction, no online rotation or prior key, and changed-key full-
   reprovision failure semantics.
3. **Capability topology:** the exact six-way publisher/verifier/callback/material/request/material split with
   factory-private token provenance and no root/derived-key export.
4. **Wire and data contract:** the exact four messages, limits, raw 32-byte stored BLOBs, canonical
   `was2_`/`csrf2_` spellings, independent random values, and constant-time retained comparisons.
5. **Failure contract:** the closed nine-code classification, precedence, intrinsic hardening, exact output
   shapes, and independent-encoder gates.

Acceptance of all five would authorize only the pure module and its pure gate. It would **not** authorize
Decision #54 identity DDL, writers/readers, OIDC routes, a concrete sealed-source adapter, initializer/reopen,
global publication, identity-policy/Admin UI, Stage 04, or O12. The preparation packet's subject-issuer,
GROUP/ROLE storage, table/object, audit, reverse-totality, and broader product choices remain separately open.

Current proposal disposition after adversarial review:

```text
HOLD_FOR_BOSS_CONFIRMATION — P0:0 P1:5 confirmation choices P2:0 P3:0
```

## 11. Adversarial review performed

The draft was attacked against the most likely failure modes before handoff:

1. **Secret-source smuggling.** The earlier preparation wording could be read as requiring a particular
   adapter. This draft specifies only the exact 32-byte capture boundary and explicitly leaves every concrete
   adapter outside the decision.
2. **Structurally forged digest authority.** Returning raw provider/session-selector digests directly would
   let a future writer accidentally accept caller projections. The draft instead uses factory-private opaque
   tokens plus separate material acceptors; raw copies appear only behind the narrow matching capability.
3. **Credential aliasing.** A permissive base64 decoder accepts padding and noncanonical pad bits. Exact
   prefix/length/alphabet checks plus decode-to-32 and byte-exact re-encode close those aliases.
4. **Cross-domain or cross-installation replay.** Four HKDF infos and four message domains are distinct;
   installation/application/organization frame session tokens, and the exact auth-session id additionally
   frames CSRF. Independent vector and mutation gates are required for every field/domain swap.
5. **Overclaiming erasure or authentication.** Buffer clearing is limited to reachable mutable buffers the
   module actually owns; native HKDF temporaries and runtime copies are expressly outside the guarantee. HMAC
   output is explicitly not login, status, expiry, revocation, policy, Session, or action authority.
6. **Encode-before-bound resource exhaustion.** Primitive UTF-16 length, scalar validity, NUL, and exact UTF-8
   byte count are checked in a bounded no-allocation walk before TextEncoder or cryptography; aggregate
   framing is allowed only after every component is admitted.

`[V]` The Node and independent Python reproductions agree exactly with every byte in section 8. No production
or live documentation file was changed while preparing this draft.
