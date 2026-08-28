# Decision #55 OIDC library and provider-profile feasibility

**Status:** `[U] RESEARCH-ONLY / DO NOT IMPLEMENT.` This document narrows the library, provider, secret,
TLS, and executable-evidence questions in
[`decision-55-real-web-login-preparation-packet.md`](decision-55-real-web-login-preparation-packet.md). It
changes no production source, dependency, lockfile, accepted decision, living specification, or product
status. Every recommendation below remains subject to an exact Boss confirmation. Decision #54 remains a
separate prerequisite and is not implementation-authorized by this research.

## 1. Product invariant and trust boundary

The required result is not merely a successful OAuth redirect. The Web composition must turn one provider-
verified Authorization Code response into a short-lived `VerifiedWebIdentity` while ensuring that:

- the deployment, not Agent configuration or the browser, owns the organization, issuer, client, callback,
  algorithm, claim mapping, and network destinations;
- a caller cannot select a different issuer, callback, organization, or client;
- the authorization response, token response, and ID Token are validated before Decision #52's private
  identity issuer sees claims;
- the provider GROUP snapshot has a positive lifetime no greater than 900,000 milliseconds and is never
  silently clamped;
- no OIDC token or client credential enters SQLite, a cookie, a log, Agent configuration, a sandbox, or a
  Transcript; and
- local OIDC conformance evidence is not presented as evidence for the platform writer, initializer, reopen,
  authorization, Session, or UI surfaces.

`[V]` These ownership rules follow core principles 4, 6, and 9, accepted Decisions #33 and #52, and the
still-unaccepted #54/#55 packages. `[V][R]` The historical Registry and boot-token Web paths have the wrong
namespace and trust boundary and are not candidates for reuse.

## 2. Verified current dependency state

`[V]` At the current-byte baseline, `skeleton/runtime/package.json` has six runtime dependencies and no
OIDC, OAuth, JOSE, JWT, Passport, or Web framework dependency
(`skeleton/runtime/package.json:39-52`). The lockfile contains no `openid-client`, `oauth4webapi`, or `jose`
package. Node is `v24.15.0`, which has the Web Crypto and Fetch globals required by `openid-client` v6.

The exact inspected local baselines were:

| Input | SHA-256 |
| --- | --- |
| `skeleton/runtime/package.json` | `322c6c58e8c29cbcff57583693f940a9e2f876233086a5385870a43ae0ae3628` |
| `skeleton/runtime/package-lock.json` | `e23f17cfa8ce0509515e6650cd8a651fdc6f0007a948bde6fbc327bce90856d8` |
| `docs/decisions.md` | `d2af284da253dca9958811c1f228e5f68f85ae798b9e354f31e7ca9b1a9c6c39` |
| `docs/falsified.md` | `06fa5331d3436c4f127d91272b50a4e0a95d0b8a25bbb0a523521b581a38b1be` |
| Decision #54 confirmation packet | `32efb121d14923e49d428df45056a6589dc8780c677aca5a0b7fdd5fb1fddbce` |
| Decision #55 preparation packet | `bd70256f84c641eedda93205ef4c78ebf3c41d883dec5683a2d4c5e080ed26c6` |

`[V][R]` The #55 packet's time-sensitive statement that npm `latest` is `openid-client@6.8.4` is already
stale. A direct registry query on 2026-08-14 returned `6.8.5`, published 2026-08-11. This does **not** authorize
`6.8.5`; it proves that an exact version must be rechecked and pinned at confirmation instead of copying the
packet's observation.

The inspected candidate closure is exactly three runtime packages when a single direct dependency is added:

| Package | Role | Registry SRI | Measured tarball SHA-256 |
| --- | --- | --- | --- |
| `openid-client@6.8.5` | high-level OIDC client | `sha512-jNGC/5wnTYwCcEUe2ss0IRUmVRQcgxM0A1nLb3eX/9llqNbMWOQd2xd+qDAgfVCpA5Qh96Y1cdnkfbva6+bSdA==` | `3d665e02a4481aa6c86c2ccd0c236495913b92b1e5455aa9cfbdba9415540c29` |
| `oauth4webapi@3.8.7` | transitive OAuth/OIDC protocol engine | `sha512-4RxcKxXjuItDFZ20RRPf4YTw3kpeXJyCgJFxVzJ068A7PNJ18st2Dg90tlC1LkSDS0GecroagCLHYEIVUhCAkw==` | `1adc44cfe2239972f67fa49acdd40a4b904fd296f8ea43d1cecb5283c31934ad` |
| `jose@6.2.8` | transitive JOSE implementation | `sha512-Bsdjwm3Qsd/P0jR+BHDe3LytDfY7WBq2HmCCLIwuVRHMuEC9ae7/R474GIUdF1NgCyZjzVo/A9DOiOBtXq8ZoQ==` | `c22edc0d928beccd021eedce7fe827e760f9139acccd02deb91132a0d07d9a82` |

All three registry records expose npm signatures and SLSA provenance-attestation URLs. That observation is
not a substitute for a future `npm audit signatures`, tarball/source review, exact lockfile diff, license
inventory, and owner-closure gate on the chosen bytes.

## 3. Candidate comparison

| Candidate | What remains to implement locally | Boundary assessment | Disposition |
| --- | --- | --- | --- |
| Existing dependencies and Node standard library only | Discovery, OAuth response processing, token exchange, JWT/JWK selection, signature validation, issuer/audience/azp/nonce checks, JWKS rotation, and protocol errors | Reimplements the security protocol and creates a new unaudited authority owner | `[R]` Reject for production OIDC |
| Direct `jose` only | Almost all OAuth/OIDC behavior above except JOSE primitives | Smaller dependency count does not reduce the amount of security protocol authored locally | `[R]` Reject |
| Direct `oauth4webapi` | Composition of each standards primitive, state/nonce/PKCE wiring, metadata/client profile, and error mapping | Technically viable and exposes fine control, but materially larger misuse surface for this Alpha | `[A]` Viable fallback, not recommended |
| One exact `openid-client` v6 release | Platform-specific pending state, strict HTTP envelope, claim adapter, network caps, private provenance, SQL writers/readers, cookies, and routes | Smallest reviewed protocol surface; wraps `oauth4webapi` and `jose`; supports custom Fetch and exact client metadata | **Recommended family**, exact release unconfirmed |
| Passport or provider/framework SDK | Framework session/state/cookie behavior, hidden defaults, and additional route authority | Conflicts with the narrow composition-private capability and no-framework current server | `[R]` Reject |

**Recommendation, subject to Boss confirmation:** add one exact direct `openid-client` v6 dependency; permit
only its exact locked `oauth4webapi` and `jose` closure; production code imports only `openid-client`; use
Node standard modules for the pending-store entropy, inbound HTTPS, and bounded outbound transport. Do not
directly import `oauth4webapi` or `jose`, and do not add a second OAuth/JWT implementation. This recommendation
selects a library family, not `6.8.4`, `6.8.5`, or any future version.

## 4. Required `openid-client` wiring; defaults are insufficient

Source inspection of the `6.8.5` tarball establishes the following candidate behavior:

1. `[V]` `randomPKCECodeVerifier()`, `randomState()`, and `randomNonce()` each call Web Crypto
   `getRandomValues(new Uint8Array(32))` independently. Together with a separate Node `randomBytes(32)` for
   the opaque pending-cookie handle, they can meet #55's four-independent-randomness requirement without a
   local PKCE encoder. `calculatePKCECodeChallenge()` computes S256.
2. `[V]` `authorizationCodeGrant()` accepts exact `pkceCodeVerifier`, `expectedState`, and `expectedNonce`;
   an expected nonce also requires an ID Token. The candidate must still pass `idTokenExpected: true`
   explicitly so the intended contract is visible and frozen by tests.
3. `[V][R]` Authorization Code token-endpoint ID Tokens are **not JWS-signature verified by default**.
   Signature verification occurs only when `enableNonRepudiationChecks` is executed on the Configuration.
   The exact composition must therefore use this extension and prove a wrong-signature negative control.
4. `[V]` An exact `id_token_signed_response_alg` client-metadata string restricts the ID Token to one
   algorithm. If omitted, the lower layer accepts the provider-advertised algorithm list and otherwise
   falls back to `RS256`; that is too wide for the sealed Alpha profile.
5. `[V][R]` The library validates required `iss`, `aud`, `exp`, `iat`, and `sub` presence; audience
   membership; multi-audience `azp`; nonce; state; and expiration. Its issuer checks are not by themselves
   the platform's exact-issuer evidence: the candidate contains Microsoft discovery exceptions and an Entra
   tenant-derived expected-issuer path. The composition must independently compare discovered and signed-token
   issuers to the one sealed tenant-specific issuer. It also does not establish this platform's
   integer/safe-range conversion, 900-second lifetime, GROUP/ROLE shapes, admission GROUP, subject/text
   bounds, or future-issued rejection. The closed adapter must do those checks before returning claims to
   Decision #52's issuer.
6. `[V][R]` The lower layer uses `JSON.parse` for JOSE headers/payloads and provider JSON. It deterministically
   keeps the last duplicate member rather than rejecting it. This conflicts with #55's current research-only
   sentence requiring duplicate claims to reject, and it also affects protected headers, discovery, token,
   and JWKS documents. Section 8 makes those surfaces explicit Boss choices; RFC 7519's receiver permission
   for lexical-last claim parsing does not settle the other JSON surfaces, and no implementer may silently
   add a second parser.
7. `[V]` Authorization response `iss` is required only when discovery metadata advertises RFC 9207 support;
   when present it is always compared. If the Alpha requires response `iss` unconditionally, the outer exact
   callback parser must require one byte-equal value before token exchange.
8. `[V][R]` Passing a discovery-document URL directly disables the library's expected-issuer comparison. Even
   when passed an issuer URL, `6.8.5` permits discovery-issuer mismatches for `login.microsoftonline.com` and
   `*.b2clogin.com`, and has an Entra `tid`-derived ID-token expected-issuer path. The composition must pass the
   sealed issuer URL **and** independently require discovery metadata `issuer` to equal it before any token,
   JWKS, or client-credential request; after verification the adapter must independently require signed-token
   `iss` to equal it. Vendor exceptions are not deployment policy.
9. `[V]` The library supplies a `customFetch` hook and sends requests with `redirect: "manual"`, but it owns
   no platform-specific body, concurrency, endpoint, DNS, proxy, or telemetry limits. A trusted outbound
   adapter remains required.
10. `[V][R]` Client authentication defaults to `client_secret_post` when client-secret metadata exists.
    The composition must always pass an explicit `None()`, `ClientSecretBasic(...)`, or later-confirmed
    asymmetric method; it must never rely on this default or store the secret in client metadata.
11. `[V]` `authorizationCodeGrant()` derives its token-request `redirect_uri` from the supplied current URL.
    The router must construct that URL from the sealed callback URI plus the exact validated query, never from
    `Host`, `Forwarded`, or `X-Forwarded-*` request headers.
12. `[V][R]` The candidate Configuration has a default 30-second clock tolerance. That is protocol behavior,
    not harmless implementation detail: it changes the library's `exp`/`nbf` acceptance boundary. The exact
    composition must set the Boss-confirmed value explicitly and independently enforce Decision #33's
    no-clamp `iat`/`exp` lifetime/currentness contract in the closed adapter.
13. `[V][R]` The lower layer compares callback `state` with ordinary string inequality. That is only a
    semantic recheck, not #55's proposed constant-time cookie/state-match evidence. If retained, the pending
    boundary must first compare fixed-length canonical bytes with a Node timing-safe primitive and consume the
    transaction before any provider fetch.
14. `[V][R]` `authorizationCodeGrant()` mutates its checks object by setting `idTokenExpected` when nonce or
    max-age checks are present. The composition must pass a fresh private mutable object, never a caller-owned
    or frozen pending/profile object; an exact API-trap test must freeze the latter case.

`[V][R]` The lower-layer remote JWKS cache is policy-visible: the inspected bytes use an approximately
300-second cache age and do not refetch for a new `kid` until the cache is at least 60 seconds old; same-`kid`
replacement can remain stale for the full cache age. Provider unique-`kid`/overlap/rotation timing and exact
0/59/60/299/300-second expectations must be frozen rather than assuming immediate refetch.

`[V]` A disposable direct probe against the inspected `oauth4webapi@3.8.7` bytes supplied an `RS256` ID Token
with a deliberately bogus signature and two `iss` JSON members. Without the separate application-level
signature call, processing succeeded and returned the last issuer; its exact bounded output was
`{"defaultInvalidSignatureAccepted":true,"duplicateIssuerResolvedTo":"https://issuer.example","lifetimeSeconds":300}`.
This is attack evidence for the two required controls above, not product or conformance credit.

The corresponding closed production import/use surface should be frozen in the exact draft. It should
exclude `allowInsecureRequests`, `skipStateCheck`, implicit/hybrid/JARM, dynamic registration, PAR, device,
CIBA, refresh, userinfo, introspection, revocation, Passport, DPoP, and provider logout for this slice.

## 5. Recommended provider profile, pending concrete registration

No vendor is selected by repository evidence. A conforming registration must pass all rows below before it
can be named in Decision #55.

| Field | Closed Alpha requirement |
| --- | --- |
| Issuer | One exact, tenant-specific, canonical HTTPS issuer; no `common`, wildcard, discovery URL, query, fragment, userinfo, caller selection, library vendor exception, or tenant-derived widening; independently compare discovery and signed-token `iss` |
| Client and redirect | One exact client id and one exact HTTPS callback URI without query/fragment; provider registration allows no wildcard redirect |
| Flow | Authorization Code only; response mode `query`; no implicit/hybrid/device/CIBA |
| Scope | Exactly `openid`; the registration must emit the required GROUP snapshot without a caller-selected or additional scope |
| PKCE | `S256` on every request and enforced by the provider registration, not merely supported by the client |
| Correlation | Independent 32-byte state and nonce; exact callback state; exact ID Token nonce; one-use local transaction consumed before token exchange |
| Response issuer | Exact RFC 9207 `iss` is recommended when the provider supports it; unconditional requirement remains a Boss choice |
| ID Token signature | Asymmetric JWS; one exact configured algorithm; signature checked against the exact issuer JWKS; `none`, `HS*`, JWE, and algorithm widening reject |
| Core claims | Exact issuer; closed audience/azp profile; primitive bounded subject; safe-integer `iat` and `exp` seconds; no fractional or overflow conversion |
| Freshness | `exp > iat`; `(exp - iat) * 1000 <= 900000`; issue is not in the future; expiry is after verification; never clamp |
| Membership | One exact top-level configured GROUP claim containing a dense array of at most 128 bounded strings; optional ROLE claim has the same shape |
| Overage | No distributed/aggregated/Graph/UserInfo lookup, overage marker, nested provider-specific membership object, or partial list |
| Tokens | ID/access/refresh token bytes are neither persisted nor returned; access and unexpected refresh tokens are unused and promptly dropped |

The recommended adapter maps only exact top-level claim names selected in the sealed profile. It does not
evaluate dot paths, JSON Pointer, expressions, scripts, or provider-specific fallback chains. A provider that
cannot emit the GROUP snapshot in this form is incompatible with this slice; adding an external group lookup
would be a distinct protocol and availability/credential decision.

### 5.1 Vendor feasibility from official documentation

| Provider | Evidence relevant to this profile | Current disposition |
| --- | --- | --- |
| Keycloak | Its current administration guide documents client-enforced PKCE `S256`, protocol mappers, configurable signing algorithms, and client/realm token-lifespan controls. Current organization-membership mapping can instead produce a nested `organization` claim and require organization/custom scope, so it is not evidence for the required top-level GROUP under exactly `openid`. A legacy realm Group Membership mapper might fit, but only an exported registration and token can establish that. | `[U]` Weakly plausible; exact mapper/scope/lifetime remain unproved |
| Auth0 | Application settings expose ID Token expiration seconds, and Actions can add namespaced ID Token claims. `groups` and `roles` themselves are reserved, so a namespaced claim is required. Official custom-claim guidance also raises an audience requirement that must be reconciled with the closed `scope=openid`/audience profile. | `[U]` Plausible; requires a real Action/registration and measured token |
| Microsoft Entra ID | Tenant/app token-lifetime policies and a top-level groups claim exist. Group overage replaces the array with a distributed claim at high membership, and tenant-specific issuer/audience behavior is essential. Whether the actual tenant can issue an exact <=15-minute ID Token with an app-limited <=128 group array is unproved. | `[U]` Conditional; requires tenant-specific policy and overage-negative smoke |
| Okta | Official documentation states that ID Token lifetime is fixed at 60 minutes even for a custom authorization server. | `[R]` Incompatible with accepted Decision #33's direct `iat`/`exp` profile; local clamping is forbidden |

Relevant external baselines are [OpenID Connect Core 1.0 errata set 2](https://openid.net/specs/openid-connect-core-1_0-errata2.html),
[RFC 7519](https://www.rfc-editor.org/rfc/rfc7519.html),
[RFC 7636](https://www.rfc-editor.org/rfc/rfc7636.html),
[RFC 9207](https://www.rfc-editor.org/rfc/rfc9207.html), and
[RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html). Library behavior was inspected from the
[`openid-client`](https://github.com/panva/openid-client) package source. Provider evidence came from the
[Keycloak administration guide](https://www.keycloak.org/docs/latest/server_admin/),
[Auth0 application settings](https://auth0.com/docs/get-started/applications/application-settings),
[Auth0 custom-claim guidance](https://auth0.com/docs/secure/tokens/json-web-tokens/create-custom-claims),
[Microsoft Entra ID-token guidance](https://learn.microsoft.com/en-us/entra/identity-platform/id-tokens),
[Microsoft Entra group-claim/overage guidance](https://learn.microsoft.com/en-us/entra/identity-platform/access-token-claims-reference),
and [Okta's token-lifetime documentation](https://developer.okta.com/docs/api/openapi/okta-oauth/guides/overview).

## 6. Client authentication recommendation and secret boundary

Three profiles are materially different and cannot be substituted at implementation time:

| Profile | Secret state | Assessment |
| --- | --- | --- |
| Explicit `None()` public client plus mandatory PKCE S256 | No OIDC client credential | Smallest secret surface, but only a conditional candidate if the selected server-side Web registration supports it **and** enforces PKCE; the reviewed vendor evidence does not yet establish this profile |
| `ClientSecretBasic` confidential client plus mandatory PKCE S256 | A long-lived client secret is needed on every token exchange and remains reachable in the trusted Web process | Acceptable only after Boss chooses a concrete sealed source and replacement/restart rule |
| `PrivateKeyJwt` confidential client plus mandatory PKCE S256 | Private key/KMS authority, `kid`, assertion algorithm, and rotation are required | Stronger but materially expands the first slice; defer unless the selected provider requires it |

`client_secret_post`, `ClientSecretJwt`, ambient-environment secret loading, and a client secret embedded in
the canonical non-secret deployment profile are not recommended. The repository has measured that deleting
`process.env` does not remove startup environment bytes from `/proc`; therefore neither the OIDC credential
nor #54's independent 32-byte root may enter the process environment.

The two secrets, if a confidential client is selected, are separate authorities:

- #54 identity-ingress root: exactly 32 opaque bytes, captured once under #54's separate contract;
- OIDC client credential: provider-defined bytes used only for client authentication.

They must never share a value, key derivation, file, database column, cookie, log field, or rotation rule. A
protected file/inherited file-descriptor adapter is the smallest non-environment candidate, but exact path/
fd ownership, permission, short-read/extra-byte behavior, symlink/device checks, lifecycle, and process-
memory retention still require Boss confirmation. Vault/KMS is a different network/authentication dependency
and must not be silently introduced.

## 7. TLS and network boundary

### 7.1 Outbound provider traffic

The recommended shape is one narrow `customFetch` adapter implemented with reviewed Node HTTPS primitives,
not a second HTTP framework or an ambient proxy. It must:

- accept only the sealed discovery, token, and JWKS destinations and methods for the selected profile;
- require HTTPS, normal hostname verification, an explicitly accepted CA policy, and no
  `NODE_TLS_REJECT_UNAUTHORIZED=0`, insecure extension, client-supplied agent, or forwarding proxy;
- never follow redirects, including same-origin redirects;
- enforce endpoint-specific total timeout, response-header bytes, response-body bytes, and global/per-endpoint
  concurrency before returning a `Response` to the library;
- reject unsupported request-body types, credentials in URLs, IP literals unless explicitly selected, and
  any discovered endpoint outside the sealed origin/exact-URL profile;
- expose only bounded structured error categories and never response bodies, tokens, authorization codes,
  client credentials, subjects, or cookie values to logs; and
- permit JWKS content/key rotation within the exact trusted JWKS endpoint while keeping issuer, endpoint, and
  algorithm authority fixed.

Whether the canonical seal retains exact discovered endpoint URLs or only an exact origin allowlist is a
material authority choice. Exact URLs are the stronger recommendation because the client credential is sent
to the token endpoint; origin-only sealing permits a discovery change to redirect it to a different path.

### 7.2 Inbound browser traffic

The simplest trust topology is direct TLS on the Web process with one static public origin. If a reverse
proxy terminates TLS, the proxy-to-Web channel needs an authenticated structural boundary such as an owner-
restricted Unix socket or mutually authenticated TLS. Loopback and source IP alone are not authentication.
In either topology:

- callback and Origin comparisons use the sealed public origin, never `Host`, `Forwarded`, or
  `X-Forwarded-*`;
- forwarding headers are ignored, not normalized into authority;
- the callback URL passed to `authorizationCodeGrant()` is rebuilt from the sealed callback URI and exact
  callback query;
- callback cookie/header/query sizes are bounded before parsing; and
- `Secure` `__Host-` cookies are emitted only over the accepted TLS topology.

Certificate/private-key sourcing and rotation are deployment concerns separate from the OIDC client secret
and #54 root. They require their own exact source and startup-failure behavior before a listener may bind.

## 8. Boss confirmations required before an exact draft

The following choices materially change the code or trust boundary and must not be made by an implementer:

1. concrete provider, tenant-specific issuer, exported registration, client id, callback URI, and two real
   test actors (admitted and non-admitted; the administrator actor must match both groups);
2. exact `openid-client` v6 release and exact locked `oauth4webapi`/`jose` closure after provenance/source
   review;
3. one exact asymmetric ID Token algorithm; `RS256` is the interoperability recommendation, not an accepted
   choice;
4. public `None()` client versus one exact confidential method and, if confidential, its sealed secret
   adapter/replacement semantics;
5. exact top-level GROUP/ROLE claim names and proof that `scope=openid` emits them without UserInfo or an
   additional audience/scope;
6. exact audience/azp acceptance profile and whether RFC 9207 response `iss` is mandatory regardless of
   discovery metadata;
7. duplicate-member semantics for each separate surface: signed claims, protected JOSE headers, discovery,
   token response, and JWKS. For signed claims only, RFC 7519 permits rejection or lexical-last parsing even
   though producers must emit unique names; the recommendation is to accept the library's deterministic
   lexical-last claim result. The other surfaces require an independent Boss choice. Any strict detector
   requires separately reviewed ownership, dependency, and tests;
8. exact discovery-resolved endpoint URLs versus origin-only sealing, outbound numeric bounds, CA/DNS/IP
   policy, Web-process network concurrency, and JWKS unique-`kid`/overlap/cache/refetch policy;
9. direct TLS versus one exact authenticated reverse-proxy topology, plus certificate/key source;
10. exact clock skew/tolerance and treatment of `nbf`, multi-audience tokens, unexpected refresh tokens, and
    provider-added callback fields; and
11. the remaining #55 profile/API/capacity choices, #54 root adapter, retained profile-seal schema, global
    initializer/reopen order, and finite Actor/auth-session limits.

## 9. Exact TDD evidence package

All tests begin RED against missing product modules. No fake-provider result earns real-provider or product
credit.

### 9.1 Dependency and source-owner gates

- exact direct dependency, lockfile package/version/resolved/SRI, registry signature/provenance, license, and
  three-package closure; an unpinned range, changed tarball, second OIDC/JWT package, direct production import
  of `oauth4webapi`/`jose`, Passport, or framework SDK is RED;
- every-entry resolved import closure proves only the named OIDC adapter/composition owner reaches
  `openid-client`, and no tenant/Runtime/sandbox/Agent-config path reaches it;
- AST/source-signature gates reject `allowInsecureRequests`, `skipStateCheck`, implicit/hybrid, dynamic
  registration, refresh, UserInfo, provider logout, ambient proxy, environment-secret reads, and historical
  Web/Registry identity owners.

### 9.2 Pure profile and pending-transaction gates

- exact plain-data profile codec and canonical seal: issuer/client/callback/origin/algorithm/auth method,
  claim names, exact scope/response mode, endpoint set, and every confirmed cap; unknown keys, credentials,
  normalization aliases, HTTP URLs, fragments, wildcards, discovery URLs, multi-issuer, and legacy values
  reject;
- exactly four independent 32-byte CSPRNG calls; independent reference S256 challenge; exact authorization
  URL fields; no subject, secret, verifier, or return URL in the pending cookie/redirect/log;
- private pending capability same-pair positive plus structural/copy/proxy/reload/cross-pair negatives;
  byte-exact and constant-time fixed-length cookie/state match outside the library, one-use concurrent
  callbacks, consume-before-fetch, expiry boundary, replacement, finite-capacity `503`, restart loss, and
  post-login-path/open-redirect attacks.

### 9.3 Local independent HTTPS OP gates

Use a test-only HTTPS OP with a checked-in non-production CA/key and independently implemented Node-crypto
JWS fixture. It must not import the production adapter, `openid-client`, `oauth4webapi`, or `jose` to create
expected values.

- positive Authorization Code + exact PKCE S256 + state + nonce + signed ID Token;
- missing/duplicate/wrong callback `code`, `state`, `iss`, `error`, and cookie; cross-cookie state, mix-up,
  code replay, wrong verifier, and state consumption before the first token call;
- wrong signature, unknown/ambiguous `kid`, stale/new JWKS, key rotation, wrong/`none`/`HS*`/advertised-but-
  unsealed algorithm, undersized RSA key, malformed JOSE, JWE, and unsupported critical header;
- wrong issuer, string/array/mixed/extra audience, every azp case, wrong/missing nonce, missing ID Token,
  wrong-type subject, fractional/overflow/future/expired `iat`/`exp`, zero/negative/900/901-second lifetime;
- missing/wrong/nested/oversized GROUP, optional ROLE, 0/128/129 members, per-string UTF-8 boundaries,
  admission missing, administrator-only, distributed/aggregated/overage markers, and the confirmed duplicate-
  JSON-member behavior;
- discovery issuer mismatch including Microsoft/B2C library exceptions, signed-token tenant/`tid` issuer
  mismatch, direct `.well-known` input, missing endpoints, cross-origin/path drift, redirect, malformed/type-
  wrong/oversized discovery and JWKS, token/JWKS timeout, TLS CA/name failure, concurrency saturation, and
  new-/same-`kid` rotation at 0/59/60/299/300-second boundaries;
- instrumented proof that `enableNonRepudiationChecks` is active, one exact algorithm is configured, a fresh
  private mutable checks object is used, the trusted callback URI drives `redirect_uri`, and no ambient proxy
  or forwarding header affects authority;
- public or confidential client-auth positive/negative tests matching the selected branch, including zero
  secret bytes in URL, response, logs, exceptions, database, and browser material; and
- ID/access/refresh tokens disappear at the adapter boundary and never enter the VerifiedWebIdentity,
  persistence, telemetry, or HTTP response.

### 9.4 Real-provider gate

The selected real provider/registration must produce an opt-in, secret-safe evidence record proving:

1. exact issuer, client, redirect, response mode, scope, PKCE S256, state, nonce, response `iss` disposition,
   signature, exact algorithm, audience/azp, and one-use code redemption;
2. safe integer `iat`/`exp`, positive lifetime `<= 900000` ms, exact top-level GROUP snapshot, admission-only
   positive, admin-only negative, and both-groups administrator positive;
3. the platform adapter accepts 128 GROUP members and rejects 129 independently of provider behavior; no
   group-overage/distributed claim occurs for the admitted population; and a provider-specific overage
   boundary is exercised separately (for Entra JWTs, the documented array/overage boundary is 200/>200, not
   the platform's 128/129 boundary);
4. callback success followed by product-session current read, Web-process restart/current read, exact-CSRF
   local logout, and old-credential refusal, only after the still-pending #54/global writer/reopen chain exists;
   and
5. an evidence artifact containing no raw code, state, nonce, verifier, ID/access/refresh token, cookie,
   provider subject, client credential, HMAC input/output, or private key.

### 9.5 Regression and review gates

- Decision #52 capability and #54 authorized gates, global publication/initializer/reopen, HTTP envelope,
  typecheck, exact diff, and no-listener-before-reopen regressions;
- adversarial positive/negative/cross-profile/failure-recovery review with all P0-P3 findings fixed; and
- mandatory current-byte Fable review. Library certification and local OP tests cannot replace either the
  real-provider smoke or platform boundary tests.

## 10. Adversarial review and disposition

The result was attacked at the likely failure points:

1. **Default signature misconception.** The high-level library parses and validates token claims over TLS but
   does not verify the Authorization Code ID Token JWS by default. The recommendation now makes
   `enableNonRepudiationChecks` and a wrong-signature negative control mandatory.
2. **Algorithm widening.** Provider discovery metadata may advertise many algorithms. Exact client metadata
   pins one algorithm instead of treating the advertised set as policy.
3. **Host/proxy callback substitution.** The library derives `redirect_uri` from its supplied current URL.
   The outer router must rebuild it from the sealed callback rather than untrusted HTTP headers.
4. **Signed duplicate JSON.** The recommended library uses last-member JSON semantics. Adding an ad-hoc
   parser would increase the trusted code base for a case whose signer already owns the identity assertion;
   the exact semantic is exposed for Boss rather than hidden.
5. **Vendor marketing as evidence.** Keycloak/Auth0/Entra remain only plausible until a concrete exported
   registration produces <=15-minute, exact-array GROUP-bearing ID Tokens. Okta's measured/documented
   60-minute ID Token is explicitly incompatible rather than locally clamped.
6. **Secret consolidation.** The #54 root, OIDC client credential, and TLS private key are three independent
   authorities. None is smuggled through environment variables or the profile seal.
7. **Custom Fetch theatre.** A hook alone is not an egress boundary. Exact URL, redirect, TLS, size, timeout,
   concurrency, proxy, and telemetry behavior all require executable negatives.
8. **Scope inflation.** A valid provider login still grants no Agent, whitelist, administration, Session,
   model, Connection, token-management, CLI, or UI authority.
9. **Vendor issuer exceptions.** Library-specific Microsoft/B2C issuer conveniences are explicitly outside
   the deployment seal; independent discovery and signed-token issuer comparisons are required.
10. **Rotation assumptions.** JWKS refetch is not immediate for every `kid`/time case. The provider overlap,
    unique-`kid`, and 60/300-second cache behavior must be verified rather than described generically.
11. **Timing claim inflation.** The library's ordinary state comparison is not credited as the proposed
    constant-time pending-capability comparison; the outer boundary must own and test that operation.

Current research disposition:

- **P0: 0 known** core-principle contradiction in the recommended boundary.
- **P1: 8 open feasibility gates:** Decision #54/global publication/reopen do not yet exist; no concrete real
  provider registration has proved the <=15-minute exact GROUP profile; the trusted bounded outbound/TLS
  adapter is not frozen; #55's duplicate-claim rejection is not supplied by the recommended library; and
  finite retained Actor/auth-session admission and reclamation remain unclosed. In addition, exact issuer
  must override Microsoft/B2C library exceptions, JWKS rotation/cache policy is unclosed, and #55's proposed
  constant-time state comparison is not supplied by the library.
- **P2: 11 explicit Boss confirmations** are listed in section 8.
- **P3: 1 known stale research fact:** the #55 packet names `6.8.4` as npm latest; registry latest is now
  `6.8.5`. This must be corrected in the eventual exact packet, not converted into an automatic upgrade.

**Verdict:** `OPENID_CLIENT_V6_FAMILY_FEASIBLE / PROVIDER_AND_EXACT_BYTES_UNCONFIRMED / DO_NOT IMPLEMENT`.
