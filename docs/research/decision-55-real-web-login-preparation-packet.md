# Decision #55 preparation packet: shortest real OIDC/Web-auth vertical slice

**Status:** `[U] RESEARCH-ONLY PREPARATION — DO NOT IMPLEMENT.` This packet derives the smallest real Web
authentication slice that can follow the hash-pinned Decision #54 proposal. It is not an accepted decision,
an exact SQL/API specification, an implementation authorization, a production route, or product-completion
evidence. Decision #54 itself remains subject to its own exact Boss confirmation and implementation gates.

This file changes no production source, package dependency, living decision, milestone, or buildable spec.
Every proposed name and byte below remains `[A]` until Boss confirms one exact follow-up packet.

## 1. Evidence and authority boundary

- `[V]` Core principles make identity and audit control-plane facts, require attribution before persistence or
  external side effects, and forbid caller-supplied identity from becoming authority
  (`docs/core-principles.md:65-80,102-130,164-172`).
- `[V]` Decision #52 already accepts one organization/application, OIDC Authorization Code plus PKCE `S256`,
  separate admission and administrator GROUPs, a single-use server-owned login transaction, a fresh Strict
  product cookie, exact Origin, session-bound CSRF, and immediate local revocation/expiry checks
  (`docs/decisions.md:5209-5261`).
- `[V]` The #54 exact package proposes only a pure crypto module and a markerless four-table/eighteen-object
  fragment. It explicitly grants zero SQL writer/reader, OIDC, HTTP, cookie, initializer, reopen, marker, UI,
  policy, or product credit (`decision-54-exact-confirmation-packet.md:214-250`).
- `[V][R]` The current package has no OIDC dependency (`skeleton/runtime/package.json:39-52`). The existing
  `platform/registry.ts` identity/session methods use the historical namespace, old digest, parent-first
  session shape, separate transactions, and historical audit. Its own facade says it is not the final-v12
  OIDC contract (`skeleton/runtime/src/platform/registry.ts:1838-2011,5727-5731`). It is evidence to attack,
  not code to reuse.
- `[V][R]` Current Fleet Web accepts a missing Origin and relies on a boot control token
  (`skeleton/runtime/src/fleet-server.ts:1364-1382`). That is not Decision #52's exact-Origin plus
  session-bound-CSRF browser contract and cannot be wrapped as the new authentication layer.

`[V]` Relevant external protocol baselines are
[OpenID Connect Core 1.0 errata set 2](https://openid.net/specs/openid-connect-core-1_0.html),
[RFC 7636](https://www.rfc-editor.org/rfc/rfc7636.html), and
[RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html). They require exact issuer/audience/nonce validation,
transaction-specific PKCE, `S256`, redirect protection, and CSRF/mix-up defenses. A library passing those
protocol checks does not establish this platform's admission, Actor, auth-session, initializer, or revocation
invariants.

## 2. Smallest honest outcome

The slice ends at **authenticated Web identity**, not at Agent authorization:

```text
GET /auth/login
  -> one private pending OIDC transaction
  -> provider Authorization Code + PKCE S256
GET /auth/callback
  -> consume cookie/state exactly once before token exchange
  -> validate provider response and mint a Decision-#52 VerifiedWebIdentity
  -> require admission GROUP
  -> one atomic optional-Actor + subject-children + auth-session-parent write
  -> set fresh product-session and CSRF cookies only after known COMMIT/exact reopen
GET /auth/session
  -> authenticate current session/Actor/issuer/expiry and return a minimal status projection
POST /auth/logout
  -> exact Origin + selected-session CSRF
  -> one terminal local auth-session revocation CAS
  -> clear both product cookies
```

This is the shortest slice with an observable positive control: a real provider login yields a cookie that
survives a Web-process restart, `/auth/session` proves current authentication, and logout immediately makes
the same credential unusable. A redirect-only callback without a current-session read is not Web-session
evidence. A synthetic verifier is not real OIDC evidence.

## 3. Recommended coupled branch for Boss confirmation

The recommendation is one branch, not implementer-selected options.

### 3.1 Provider and protocol profile

1. Pin one reviewed `openid-client` v6 release as the sole OIDC/JOSE implementation; do not implement JWT,
   JWK, Discovery, or OAuth response validation locally. The exact version and lockfile digest must be
   current-byte reviewed at confirmation time. `[V]` As of this research pass on 2026-08-14, the current
   published [npm release](https://www.npmjs.com/package/openid-client) is `6.8.4`; that observation is not a
   dependency authorization.
2. Support exactly one deployment-pinned HTTPS issuer, client id, public origin, callback URI, and response
   mode `query`; request exactly `response_type=code` and `scope=openid`. No implicit/hybrid/device/CIBA,
   refresh token, `offline_access`, userinfo merge, dynamic registration, multi-issuer, or caller-selected
   scope exists.
3. Use PKCE `S256`, `state`, and OIDC `nonce` on every login. The callback transaction binds the exact issuer,
   client, redirect URI, origin, code verifier, state, nonce, trace, and post-login path. Exact cookie/state
   validation and atomic consumption happen before the token endpoint call.
4. Accept identity only from a signature-validated ID Token whose `iss`, `aud`, applicable `azp`, `nonce`,
   integer `iat`, integer `exp`, subject, GROUP array, and optional ROLE array pass the closed adapter profile.
   `alg=none`, symmetric ID-token signing, missing/duplicate/wrong-type claims, distributed/aggregated claims,
   and provider-specific group-overage indirection fail closed.
5. Derive Decision #52's provider issue/expiry from ID-token `iat`/`exp`. The exact positive provider lifetime
   must be no greater than 900,000 ms; any longer ID token is rejected, not clamped. The selected real
   provider/registration must prove that this is configurable and that the required GROUP snapshot is present
   in the validated token.
6. The configured admission GROUP must be in the exact GROUP array. Administrator GROUP membership alone is
   not admission. This slice does not seed or consume administrator authority.
7. Discovery, token, and JWKS fetches use one trusted outbound adapter with finite timeout/body/concurrency
   limits, no ambient proxy/environment credentials, no unrestricted redirects, and an exact deployment
   endpoint-origin allowlist. Tenant configuration cannot influence any URL.
8. Use a server-side confidential client only if Boss selects its exact client-auth method and sealed secret
   source. The no-secret public-client profile is a different provider registration and may not be silently
   substituted. PKCE remains mandatory in either case.

### 3.2 Pending login transaction

The recommended Alpha store is process-local and owns zero SQLite objects. Restart drops pending logins and
their callbacks fail closed; a user starts a new login. It never stores an ID/access/refresh token.

Each `/auth/login` call independently generates 32 CSPRNG bytes for the cookie handle, `state`, nonce, and
PKCE verifier source, plus a trusted `trc_` trace before the redirect. The store owns exact copied values,
one validated same-origin post-login path, a monotonic expiry no later than ten minutes, and a one-use state.
An existing pending cookie is invalidated before a replacement is minted. Expired entries are reclaimed;
live entries are never evicted to admit a new entry. A finite configured capacity has no unlimited default;
capacity returns `503` before setting a cookie or redirecting.

The browser receives only one `__Host-` transaction cookie containing the opaque handle. It is
`HttpOnly; Secure; SameSite=Lax; Path=/`, has no `Domain`, and contains neither state, nonce, PKCE verifier,
return URL, organization, issuer, nor client id. Callback parameter and cookie duplicates reject; there is no
first/last-wins parser. A consumed/replayed/expired/cross-cookie state causes zero token calls, zero crypto-v2
calls, and zero SQL.

### 3.3 One atomic identity/session writer

Do not port historical `provisionActorIdentity()` followed by `issueWebAuthSession()`. The successor has one
named callback writer and one transaction:

1. accept the matching Decision #52 `VerifiedWebIdentity` capability;
2. require the configured admission GROUP;
3. only then derive the #54 provider lookup and mint candidate Actor/auth-session ids;
4. `BEGIN IMMEDIATE` on the existing-only operational `node:sqlite` connection;
5. resolve one exact `(org_id, issuer, provider_subject_lookup_v2)` Actor; insert a fresh ACTIVE Actor only if
   absent, and reject a retained REVOKED match;
6. insert exact GROUP/ROLE subject children first;
7. insert the auth-session parent last with raw token/CSRF digests, exact counts, provider issue/expiry,
   database-derived birth/effective expiry, service-principal attribution, trace, status ACTIVE, and version 1;
8. re-read and byte-verify the complete new graph inside the transaction; and
9. COMMIT, then and only then release `was2_` and `csrf2_` credentials to the HTTP response.

The fixed writer gets only the matching identity acceptor, #54 `identityCallback`/`callbackMaterial`
capabilities, a factory-private trusted service context, a trusted id/trace issuer, and a scoped SQL mutation
facade. The HTTP handler never receives SQL, the service-principal selector, root/derived keys, digest bytes,
or installation-publisher capability. Browser/callback fields never select organization, application,
installation, Actor, auth-session id, service principal, time, or digest.

An error before COMMIT rolls back and returns no credential. If COMMIT dispatch has an unknown result while
the process still owns both browser credentials, a fresh existing-only connection may classify only exact
absence or the byte-exact complete retained graph identified by the known namespace, Actor, auth-session id,
both digests, subjects, claims, attribution, and trace. Credentials are returned only for exact completion.
Process loss after commit but before response may strand one unusable ACTIVE row until expiry; raw credentials
are never written for later recovery. Callback retry remains refused because the OIDC transaction was
consumed before token exchange.

### 3.4 Current request reader and private authentication capability

Malformed or noncanonical `was2_` credentials reject in #54 crypto before SQL. A well-formed selector drives
one fixed raw-byte read under the composition-owned `(org_id, application_id, installation_id)` namespace.
The reader requires exactly one row and rechecks in one snapshot:

- auth session ACTIVE;
- Actor ACTIVE;
- byte-equal retained issuer binding;
- database time strictly before both effective and provider expiry;
- exact installation ownership; and
- raw-BLOB/fatal-UTF-8/domain validation of every semantic text used.

Success returns a frozen, composition-private opaque authenticated-session capability. A separate matching
material acceptor may reveal only the exact Actor/auth-session/namespace needed by a trusted downstream
consumer. It exposes neither cookies, provider subject, root/key/digest bytes, nor a serializable brand.
Failure maps missing, malformed, mismatched, expired, revoked, wrong-key, and corrupt external requests to one
indistinguishable unauthenticated HTTP result; stored corruption is still fatal operator evidence internally.

`GET /auth/session` is the only consumer in this slice. Its proposed success body is the fixed no-store JSON
projection `{ "authenticated": true, "actorId": <id>, "expiresAtMs": <integer> }`; failure is one generic
`401` projection with no Actor/session/provider distinction. It never returns GROUP/ROLE membership.

### 3.5 Session-bound CSRF and local logout

The recommended transport sets a second `__Host-` CSRF cookie containing the canonical `csrf2_` value. It is
`Secure; SameSite=Strict; Path=/`, has no `Domain`, and is deliberately readable by same-origin JavaScript.
The bearer `was2_` cookie is `HttpOnly; Secure; SameSite=Strict; Path=/`, has no `Domain`, and is never readable
by JavaScript. Both are browser-session cookies; the database remains the expiry authority.

Every state-changing route must first require a byte-exact deployment public `Origin`; missing Origin is not
accepted. It then requires one exact CSRF header spelling whose value equals the CSRF cookie byte-for-byte,
and finally uses #54's session-bound HMAC against the selected row. The server sends no credentialed CORS
permission. SameSite and Origin are depth; the independently stored CSRF digest is the application check.

`POST /auth/logout` performs no provider/end-session redirect. For an exact current session, Origin, and CSRF,
it rechecks currentness inside `BEGIN IMMEDIATE`, executes the one allowed ACTIVE/version-n to
REVOKED/version-n+1 CAS with the deployment service principal, fresh trusted trace, and database revocation
time, verifies the row, and commits. It then clears transaction, bearer, and CSRF cookies. A replay or an
already unusable session performs zero DML and may return the same no-content/clear-cookie response; an Origin
or CSRF failure is one generic `403` and performs zero DML. Provider RP-initiated, front-channel, and
back-channel logout remain outside this slice.

### 3.6 Durable audit boundary

Recommended minimum: the retained #54 Actor/auth-session rows are the only durable login audit facts in this
slice. They already carry exact Actor/session identity, issuer, provider/effective time bounds, status/version,
creation service/trace/database time, and terminal revocation service/trace/database time. A second generic
event row would duplicate the success/revocation authority unless its complete reverse-totality contract is
accepted with the final audit schema.

Login starts, provider denial, malformed callbacks, and failed authentication may produce bounded structured
operational telemetry without raw code, state, nonce, PKCE verifier, ID/access/refresh token, cookie, subject,
or digest. They do not create durable platform denial audit. Whether compliance requires a distinct retained
`LOGIN_SUCCEEDED`/`LOGOUT` event stream is a Boss decision and, if selected, expands this slice into an exact
audit-table/schema/writer/reopen package before implementation.

## 4. Physical publication, initializer, and reopen dependencies

A markerless #54 database must never serve these routes. The real vertical slice has the following hard
dependency order:

```text
accepted + implemented #54 local schema/crypto
-> exact OIDC deployment-profile codec/seal decision
-> fixed identity writer/current reader/logout writer
-> final-v12 global object manifest and provider/admin bootstrap parents
-> initializeControlPlaneV12 fresh publication
-> exact-complete zero-write operational reopen
-> OIDC/Web composition and HTTPS listener
```

### 4.1 Fresh publication must own

- secure path/WAL/FULL/constraint setup and the one outer `better-sqlite3` publication transaction;
- Decision #49/#50 exact-one deployment service-principal seed before every #54 attribution FK;
- one sealed 32-byte identity-ingress root captured before `BEGIN` through the separately selected production
  source adapter;
- #54's eighteen objects;
- one random `ins_` installation id and exact installation verifier row, inserted once with database time;
- a retained canonical seal for every authority-affecting non-secret OIDC deployment input: issuer, client id,
  public/callback origin, response profile, claim mapping, allowed signing algorithms, endpoint-origin
  allowlist, admission GROUP, administrator GROUP, and bounded timing/capacity policy;
- the separately accepted administrator seed/grant graph required by Decision #52, even though this auth-only
  route does not consume it;
- the compile-time global manifest, exact initial/reverse graph assertions, `registry:7` marker, and final
  `route-turn-authority:12` marker in the accepted order; and
- unknown-COMMIT recovery that accepts only exact empty or exact complete state.

The #54 installation table has no column that can seal all OIDC profile inputs. Boss must therefore confirm
where that canonical profile seal lives: a new exact retained table/fragment is recommended; adding an
unreviewed digest column to another accepted table or trusting mutable startup variables is not. Its exact
canonical bytes/domain, physical SQL, conflict/history guards, secret exclusion, initializer order, and
reopen comparison require a separate exact draft.

The OIDC client credential, if the confidential profile is selected, remains an external operational secret
and never enters SQLite or the canonical non-secret profile bytes. Boss must separately select its client-auth
method, source adapter, startup validation, and rotation semantics. It cannot be read from ambient process
environment because repository evidence already refutes runtime environment scrubbing as secret protection.

### 4.2 Completed operational reopen must prove before listening

- existing owner-only path, WAL/FULL, safe constraint PRAGMAs, exact two-marker set, global schema manifest,
  empty TEMP/attachments, FK/integrity checks, and every required initial/reverse relation;
- byte-exact deployment organization/application and canonical OIDC profile seal;
- exactly one well-formed installation, adopted from the database rather than regenerated;
- constant-time #54 installation-verifier match under the current captured root;
- exact service-principal and administrator seed bytes;
- raw-byte/fatal-UTF-8 validation of every opaque text it adopts; and
- zero DML, schema repair, marker creation, secret fallback, prior key, migration, or legacy lookup.

Only after the publisher connection is closed and the `node:sqlite` opener has passed may the OIDC adapter
fetch discovery/JWKS and the HTTPS listener bind. Missing/changed root, provider profile, required client
credential, issuer metadata, or installation is a startup failure, not a degraded anonymous mode.

## 5. Exact API/capability dependencies to freeze next

The follow-up exact packet must freeze names, imports, shapes, error codes, and ownership for these five
surfaces; this preparation freezes only their separation:

1. **Pending login pair:** login-start issuer plus callback consumer; consumed transaction is opaque,
   factory-private, one-use, and cannot be structurally forged.
2. **OIDC trusted verifier:** consumes only the matching transaction capability and implements
   `TrustedWebIdentityVerifier<Evidence>`; it receives no identity acceptor, SQL, crypto-v2 capability, or
   service context.
3. **Callback completion writer:** accepts the matching VerifiedWebIdentity first and owns one atomic
   Actor/session transaction through the narrow #54 callback capabilities.
4. **Request authenticator:** cookie selector -> fixed current read -> opaque authenticated-session capability;
   state-change verification additionally consumes Origin and CSRF without exposing the stored digest.
5. **Logout writer and HTTP router:** logout accepts only the matching authenticated-state-change capability;
   the router owns exact cookie/header/route/status/security-header serialization but no database or key.

No generic `authenticate(any claims)`, raw digest query, public constructor, serialized capability, ambient
AsyncLocalStorage authority, caller-provided service/trace/time, or shared module-global provenance set is
allowed.

## 6. TDD evidence required before any real-login claim

### 6.1 Pure/provider and pending-transaction RED gates

- exact authorization URL fields, four independent randomness calls, PKCE `S256` challenge, nonce/state, and
  no secret/provider subject in URL/cookie/log;
- opaque transaction capability provenance, cookie/state constant-time match, one-use concurrency, expiry,
  replacement, finite capacity, restart loss, and open-redirect/path alias attacks;
- a local HTTPS test OP with independently signed keys: positive code flow plus wrong signature/kid/alg,
  issuer, audience/azp, nonce, issue/expiry, over-15-minute lifetime, GROUP/ROLE type/count, admin-only,
  missing/duplicate parameter, mix-up, code replay, token/JWKS timeout/redirect/oversize, and key rotation;
- prove invalid cookie/state is consumed/rejected before the first token fetch and that ID/access/refresh
  tokens are neither persisted nor returned.

### 6.2 Writer/reader/logout RED gates

- wrong identity pair/admission GROUP rejects before HMAC, random id, SQL, or DML, with instrumented counters;
- one transaction proves optional Actor birth, existing ACTIVE Actor reuse, retained REVOKED refusal,
  child-first/parent-last exact subject seal, raw BLOB digests, database time, attribution, and complete
  rollback after every statement;
- concurrent same-provider callbacks produce one Actor and independent sessions; every id/digest conflict,
  constraint error, pre-COMMIT failure, known/unknown COMMIT, response-loss, and process-loss boundary has an
  exact disposition;
- malformed credential zero-SQL, exact selector query, raw/fatal text read, ACTIVE Actor/session, issuer,
  installation, effective/provider expiry, Actor/session revocation, changed root, and stored corruption;
- CSRF is checked only after one session is selected; cross-session/org/application/installation/id, token/
  CSRF swap, header/cookie mismatch, missing/malformed/mismatched values, stale row version, logout replay,
  and concurrent logout all preserve exact before/after bytes;
- finite Actor/auth-session retention caps and pending-login capacity go red before unbounded permanent growth.

Operational writers/readers run only on `node:sqlite`. The publisher/reopen handoff gate still executes the
full behaviour through both pinned SQLite families in their accepted sequential roles; a friendly fixture is
not global publication evidence.

### 6.3 Initializer/reopen and HTTP RED gates

- fresh publication, failure after every object/seed/marker, concurrent initializer, mismatched inputs,
  unknown COMMIT, exact-complete reopen, zero-write reopen, and no listener before reopen;
- changed/missing root, org/application, OIDC profile seal, service/admin seed, extra/missing installation,
  schema drift, marker-only/partial/mixed historical database, TEMP/attachment, and malformed UTF-8 all fail
  closed with no repair;
- real HTTPS journey: login redirect -> callback cookie swap -> `/auth/session` success -> Web-process restart
  -> `/auth/session` success -> exact-CSRF logout -> old credential failure;
- callback restart loses only the pending login; callback replay/cross-cookie state and HTTP disconnect after
  commit do not mint a second session or expose credentials;
- exact `Secure`/`HttpOnly`/`SameSite`/`Path`/no-`Domain` cookies, duplicate-cookie refusal, no-store/referrer/
  CSP headers, exact Origin including missing-Origin rejection, no credentialed CORS, bounded URL/headers, and
  generic browser errors with no identity/session oracle;
- provider expiry and local Actor/session revocation become effective on the next request without process
  restart or cached authorization.

### 6.4 Ownership, replacement, and real-provider gates

- an every-entry resolved bundle/source-owner gate proves the new Web composition imports no historical
  `platform/registry.ts` identity writer, Registry-v7 identity DDL, `rig-product-bootstrap.ts`, `control-auth`,
  Fleet boot token, old token/digest domains, compatibility alias, or second OIDC/JOSE implementation;
- copied historical SQL/writer signatures and old `wat_`/text-digest/org-only session shapes are mandatory RED
  controls, not grep-only assurances;
- one deployment smoke gate runs against the selected real provider/registration and proves ≤15-minute signed
  identity lifetime, exact GROUP claim, real PKCE/code redemption, callback, restart, and local logout;
- typecheck, exact dependency/lockfile diff, all #52/#54/global publication regressions, independent current-byte
  P0-P3 review, and mandatory Fable review pass on the final bytes.

## 7. Explicit exclusions and zero credit

This identity-only slice contains no Web UI page and grants no credit for:

- Agent lifecycle, Agent list/read/create, Agent configuration/version/diff/publish/rollback, model profile UI;
- Tool/Skill upload/catalog/version/bind/unbind, CLI, or administration UI;
- Agent whitelist/allowlist, conversation parent, interaction ACTOR/GROUP/ROLE grants, administrator APIs,
  invitation, ordinary actor provisioning, or policy editor;
- Connections, OAuth connection catalog, secret vault, credential projection, broker, egress, or rotation;
- PATs, service accounts, API tokens, scopes, expiry/revoke UI, or management CLI authentication;
- platform Session create/list/open/resume, Transcript, messages, model calls, Workspace, upload/download,
  sandbox allocation, Runtime, or audit search/export;
- refresh tokens, provider userinfo, federated/RP-initiated/front/back-channel logout, multi-org/multi-issuer,
  HA login transactions, or provider failover; or
- migration, legacy Registry import, dual read/write, alias, fallback, repair, historical cookie acceptance,
  old token/domain support, Stage 04, O12, Internal Alpha, production, or scale completion.

Those capabilities follow the accepted chain only after current identity is real. No later UI or CLI may
reuse the browser cookie as its authentication protocol; CLI remains the separate future PAT/service-account
design.

## 8. Boss choices that must be explicit

Before an exact Decision #55 draft or any implementation, Boss must confirm:

1. the concrete real issuer/client registration and proof that signed ID tokens carry the exact GROUP snapshot
   with positive lifetime no greater than 15 minutes;
2. the exact pinned OIDC library/version, allowed signing algorithms, discovery/endpoint-origin profile, and
   whether RFC 9207 response `iss` is mandatory in addition to the validated ID-token issuer;
3. public client versus one exact confidential client-auth method, plus the concrete sealed client-secret
   adapter/rotation rule if confidential;
4. the concrete production adapter for #54's exact 32-byte root;
5. the exact retained OIDC deployment-profile seal location and canonical bytes/domain;
6. process-local pending login with restart loss, plus its TTL, URL/header/provider-response limits and finite
   capacity;
7. direct trusted public-origin/TLS topology, including whether any reverse proxy is trusted and how its
   identity is established without trusting forwarding headers;
8. exact route names, cookie/header names, post-login-path allowlist, status/body mapping, and readable CSRF
   cookie transport;
9. local-only logout, idempotent unusable-session behavior, and no provider logout in this slice;
10. retained #54 rows as the complete durable login audit for now versus adding a separate exact auth-event
    graph; and
11. finite retained Actor/auth-session admission limits and the failure behavior at each limit.

The recommended answer is to accept sections 3-7 as one branch, with the concrete provider, capacities,
secret adapters, and byte-level profile/API/SQL package supplied for a second exact confirmation. None of
these may be guessed by the implementer.

## 9. Adversarial review

The proposal was attacked against the current principles, accepted Decisions #33/#37/#38/#45/#49/#50/#52,
the #54 exact package, and the falsified-mechanism catalog.

1. **Historical-code temptation:** old methods have similar names and passing tests but store the wrong
   namespace/digest/time/audit shape and split one callback across transactions. The successor imports none of
   them and the owner gate must demonstrate failure if copied.
2. **Markerless route:** local #54 shape and HMAC tests do not authorize an HTTP listener. Full global
   initializer and exact-complete reopen precede bind.
3. **Provider incompatibility:** any over-15-minute ID token or absent GROUP claim makes the selected direct
   `iat`/`exp` adapter profile incompatible with Decision #33. A real provider gate is a precondition, not a
   post-implementation surprise.
4. **Callback replay/unknown commit:** transaction consumption precedes token exchange; browser credentials
   leave only after known commit/exact reopen. Process loss may strand a short-lived row but cannot replay the
   code or recover a secret from SQLite.
5. **CSRF theatre:** SameSite or Origin alone is not credited. Exact Origin, header/cookie equality, and the
   selected-session #54 HMAC are all required; missing Origin fails.
6. **Mutable deployment authority:** changing issuer/client/claim mapping/group/origin after restart could
   widen login without a row change. The recommended retained canonical profile seal and reopen comparison
   close that path.
7. **Secret smuggling:** root/client credentials never enter DB, cookies, logs, ambient environment, tenant
   configuration, or sandbox state; concrete source adapters remain explicit Boss choices.
8. **Permanent growth:** #54 rows are retained. Pending, Actor, and auth-session capacity must be finite and
   tested before exposure; expiry alone is not storage reclamation.
9. **Audit duplication:** retained rows already prove successful issue/revoke. A second event stream is not
   called “logging” and slipped in without exact reverse-totality/reopen semantics.
10. **Scope inflation:** an authenticated Actor is not authorized for any Agent. No allowlist, grant, Admin,
    Agent, Session, model, CLI, Connection, token-management, or UI claim follows from this pass.

Current research disposition:

- **P0: 0 known** principle contradiction in the recommended boundary.
- **P1: 3 open feasibility gates:** real provider ≤15-minute GROUP-bearing tokens; the full global
  initializer/manifest/reopen needed before HTTP; and finite retained identity/session capacity.
- **P2: 11 Boss choices** listed in section 8; none is implementation-authorized.
- **P3: 0 known** current editorial/scope defect after the adversarial pass.

**Verdict:** `READY_FOR_EXACT-DRAFTING_AFTER_BOSS_CHOICES — DO_NOT IMPLEMENT`.
