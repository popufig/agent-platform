# Decision #54 preparation packet: identity ingress and installation root

**Status:** `[R] SUPERSEDED BY ACCEPTED DECISION #54.` This preparation packet is retained only as historical
direction-setting and refuted-proposal evidence. Its status, choices, object descriptions, API sketches,
vectors, implementation scope, and credit wording are superseded by the hash-pinned exact Decision #54
confirmation packet and accepted record. It is not an implementation authority.

## 1. First-principles scope

The first durable identity unit needs to answer only four questions:

1. Which exact Web application installation owns the login?
2. Which retained Actor does the provider identity resolve to?
3. Which exact provider GROUP/ROLE snapshot accompanied one product auth session?
4. Is that auth session current, unrevoked, and cryptographically selected without accepting caller identity
   fields?

Conversation policy, Agent allowlists, grants, actor assertions, assertion consumption, Agent/configuration,
Session binding, and action-specific audit are downstream authorities. Combining them now would force
unresolved revision, audit, and reverse-totality choices into one large schema. The recommended next decision
therefore freezes only an installation/identity/auth-session slice.

## 2. Recommended local topology

Candidate scope is four `STRICT, WITHOUT ROWID` tables and eighteen application-owned objects. Every semantic
TEXT key and trigger comparison is BINARY. Child subject rows are born before their auth-session parent; the
parent is the completeness seal. This object count remains a candidate until the choices in section 4 are
confirmed.

### `web_application_installations` — four candidate objects

Recommended columns in order:

```text
org_id
application_id
installation_id
identity_ingress_key_verifier
created_by_service_principal_id
created_trace_id
created_at_ms
```

Recommended keys are
`PRIMARY KEY(org_id, application_id, installation_id)` and
`UNIQUE(org_id, application_id)`. The latter gives the first Alpha composition at most one installation for
its deployment-configured organization/application pair. An immediate service-principal FK provides
attribution vocabulary. `no_replace`, unconditional `immutable`, and `retained` guards close every history
route. `identity_ingress_key_verifier` is one raw 32-byte BLOB bound to this exact namespace by the proposed
crypto contract below. Exact-one installation, key-source matching, and deployment-input comparison remain
initializer/reopen responsibilities.

### `platform_actor_identities` — four candidate objects

Recommended columns in order:

```text
org_id
actor_id
issuer
provider_subject_lookup_v2
status
row_version
created_by_service_principal_id
created_trace_id
created_at_ms
revoked_by_service_principal_id
revoked_trace_id
revoked_at_ms
```

Recommended keys are `PRIMARY KEY(org_id, actor_id)` and
`UNIQUE(org_id, issuer, provider_subject_lookup_v2)`. Both service attribution columns have immediate
service-principal FKs when present. A `no_replace` guard explicitly covers both conflict domains. The sole
permitted UPDATE is exact `ACTIVE, row_version=n` to `REVOKED, row_version=n+1`, setting the three revocation
fields once while preserving every identity/creation byte. DELETE is always rejected. Provider claims are
not stored verbatim in this table.

### `web_auth_session_subjects` — four candidate objects, born first

The exact child namespace is not yet selected. The minimum semantic fields are:

```text
exact auth-session namespace
subject_kind = GROUP | ROLE
subject_id
```

The recommended branch includes the exact
`(org_id, application_id, installation_id, auth_session_id)` namespace and derives the subject issuer from
the sealed auth-session parent. The alternative repeats `issuer` on each child and must add an exact
parent-equality guard. This is a Boss choice because it changes columns, PK bytes, and grant joins.

The child has one composite PK, a deferred FK to the future auth-session parent, and no other UNIQUE. Its
`no_replace` guard rejects the exact PK and any insert after the parent exists; `immutable` and `retained`
reject all UPDATE/DELETE spellings. An auth-session child without its parent must fail COMMIT.

### `web_auth_sessions` — six candidate objects, born last

Recommended semantic fields are:

```text
org_id
application_id
installation_id
auth_session_id
token_digest
csrf_digest
actor_id
issuer
provider_issued_at_ms
provider_expires_at_ms
expires_at_ms
group_subject_count
role_subject_count
status
row_version
created_by_service_principal_id
created_trace_id
created_at_ms
revoked_by_service_principal_id
revoked_trace_id
revoked_at_ms
```

The application and installation fields are required: omitting them would create an installation parent that
no auth session consumes and would permit a session credential to float across two future application
compositions sharing a database.

Recommended parent interfaces are:

- PK over the exact application/installation/auth-session namespace;
- global UNIQUE `auth_session_id` and global UNIQUE `token_digest`;
- exact actor-binding UNIQUE over the full namespace plus `actor_id`, for future assertion parents;
- `csrf_digest` as a non-UNIQUE, session-bound anti-CSRF verifier; it is not a row selector;
- immediate FK to `web_application_installations`;
- immediate FK to the exact ACTIVE Actor identity interface;
- immediate service-principal FKs for creation/revocation attribution.

`actor_scope` requires the exact Actor to be ACTIVE and its issuer to equal the session issuer. The birth
guard uses database time, requires a positive provider lifetime, caps the effective session lifetime at
15 minutes, and never permits `expires_at_ms` later than the provider expiry. `subjects_complete` requires
the exact GROUP and ROLE child cardinalities to equal their declared counts. The parent `no_replace` covers
every accepted PK/UNIQUE domain. The only UPDATE is terminal revocation with exact `row_version + 1` and
immutable identity/claim/creation fields; DELETE is always rejected.

The eighteen candidate objects are therefore:

```text
4 tables
web_application_installations: no_replace, immutable, retained
platform_actor_identities: no_replace, revoke_only, retained
web_auth_session_subjects: no_replace, immutable, retained
web_auth_sessions: no_replace, revoke_only, retained, actor_scope, subjects_complete
```

Exact schema-object order, column SQL, RAISE messages, CHECK byte bounds, and normalized DDL cannot be frozen
until section 4 is decided.

## 3. OIDC transaction boundary

The pre-login OIDC transaction remains composition-owned in-memory state for the first single-process Alpha:
one-use handle, state, nonce, and PKCE verifier, all expiring within ten minutes. It owns zero SQLite objects.
A restart drops every unfinished login and fails it closed. Durable login transactions, multi-replica callback
routing, and failover are separate later product decisions.

The product auth session is different: only its server-generated opaque credential selector crosses the
browser boundary. Provider subject, groups, roles, Actor id, application, installation, and database row ids
are never accepted from callback query fields or product JSON.

## 4. Boss choices required before an exact Decision #54

1. **Root-key source.** Recommended: one exact 32-byte root key from a deployment-owned, external sealed
   source, captured into an opaque composition token. Boss must select its concrete adapter (vault/KMS,
   inherited file descriptor, protected file, or environment injection). The raw and all derived keys are
   never stored or exported. The alternative is four independently delivered secrets; it has a larger
   operational and reopen surface.
2. **Rotation.** Recommended Alpha rule: no online rotation, previous key, key id, or dual read. Missing or
   changed key fails closed and requires deliberate full reprovision. Rotation later requires a new decision.
3. **Provider-subject lookup.** Recommended: the exact HMAC-v2 bytes in section 5. An unkeyed digest or
   historical domain is rejected.
4. **GROUP/ROLE storage.** Recommended: store exact, bounded UTF-8 BINARY subject spelling; do not normalize
   or HMAC it. If confidentiality requires HMAC, it needs a separate domain/key policy and changes grant
   administration UX.
5. **Subject issuer.** Recommended: derive the sole issuer from the sealed auth-session parent and omit it
   from child rows. Alternative: repeat it and enforce byte equality. This changes the child PK/interface.
6. **CSRF verifier.** Recommended: independently generate it and use the separate session-bound domain in
   section 5. It is checked only after the product-session token selects one exact row and therefore has no
   UNIQUE conflict domain. It must never reuse the session token or token-digest domain.
7. **Slice width.** Recommended: freeze only these four tables first. Expanding Decision #54 to conversation,
   allowlist, grants, assertions, and audit is not currently buildable; it first requires choices for
   immutable revisions versus in-place CAS, per-action audit carriers, and assertion↔fact↔audit reverse
   totality.

No implementation should begin by guessing any of these choices.

## 5. Recommended identity-ingress crypto-v2 bytes

Let `K` be the exact external 32-byte root key. Derive four 32-byte keys with RFC 5869 HKDF-SHA256, using
`K` as IKM, the exact ASCII salt `agent-platform/identity-ingress-key-schedule/v2`, and one of these exact
ASCII `info` values:

```text
agent-platform/identity-ingress-key-verifier-key/v2
agent-platform/provider-subject-lookup-key/v2
agent-platform/web-auth-session-token-key/v2
agent-platform/web-auth-session-csrf-key/v2
```

No terminating NUL is included in salt or info. Define `F(text) = u32be(UTF8(text).length) || UTF8(text)` and
`B(bytes) = u32be(bytes.length) || bytes`. Every input string is a primitive, well-formed Unicode-scalar
sequence with no NUL; no trimming or normalization occurs. Every stored result is a raw 32-byte BLOB.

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
  F(org_id) || F(application_id) || F(installation_id) || F(auth_session_id) || B(raw_csrf_32)
```

Each output is HMAC-SHA256 under its corresponding derived key. The browser credentials are exact `was2_`
plus 43 canonical unpadded base64url characters for the raw session token (48 characters total), and exact
`csrf2_` plus 43 characters for the raw CSRF token (49 total). Readers strictly decode and re-encode before
HMAC; padding, URL decoding, trimming, aliases, and noncanonical spellings are rejected. Raw credentials never
enter the database.

Fresh initialization computes the namespace-bound verifier into the installation parent. Completed reopen
first proves the exact schema, exactly one installation, and exact deployment `org_id/application_id`, then
recomputes and constant-time compares the verifier using the stored installation id before adopting that id.
It generates no new random id and performs zero DML. The Web opener repeats the match before serving.

Recommended ownership is capability-narrow: the identity callback receives only provider lookup/session-issue
closures; ordinary Web request handling receives only session-token and CSRF verification closures. No
consumer receives the root or derived key bytes.

### Independently reproduced proposal vectors

Vector A uses root key bytes `00 01 ... 1f`, `org-alpha`, `app-console`, installation id `ins_` plus 22 `A`
characters, issuer `https://idp.example.com/tenant-a`, subject `00u1abcDEF-_`, auth-session id `was_` plus 22
`B` characters, raw token bytes `20 21 ... 3f`, and raw CSRF bytes `40 41 ... 5f`.

Derived verifier/provider/token/CSRF keys:

```text
5162f1ad7bde593044fee416ffe430e2f1e1d38fa7129c27963c1ea1654879de
41c09829aa42486696c961918f3498500c765bea0e9ab5ebb0ac67307ecaddae
a95dca88cb45eb38527ae0be3a8cf881b025307a99cf40099e41c6226ac2c8cf
48dd723c13faceba240c1683a90b3078d4e5f4c5817f93aebb1ba5420b1c9578
```

Message lengths are `111 / 107 / 142 / 171`; output HMACs are:

```text
ca3210d334bb3f7b36930b364f803bd060e8fef3c698ae42ef4ea466cc8c0c89
c680be2169c05c586628216ba0538d56f2349322d72015a7627eae7ef4e62f8a
1e71e5b19e5ed2403dd8e3243a997d08692d2684b43ec7297b478aa4a741df5e
02d4bc8e533edaac794e02b95549042a1cccc5f1667ff2002af080e29d2b3969
```

A second independently reproduced Unicode/NFD/U+FEFF proposal vector uses root key
`fffefdfcfbfaf9f8f7f6f5f4f3f2f1f0efeeedecebeae9e8e7e6e5e4e3e2e1e0`, `org-é`, the distinct NFD
application spelling `app-e\u0301`, installation id `ins_` plus 22 `C` characters, issuer
`https://login.example.net/oidc`, subject `用户-e\u0301-\uFEFF`, auth-session id `was_` plus 22 `D`
characters, raw token bytes `80..9f`, and raw CSRF bytes `a0..bf`. Its message lengths are
`104 / 104 / 135 / 164`; output HMACs are:

```text
6fbb7c33751b8b6fbb805eb0ffadd0dca6c722f11914f25baa28a283a1231910
608e79f7b8981dbc1ef66caea9e0ceedd2d2b8b850246ed2346601a33c42d592
e2cd44d3a3bb420171cccfa84b7a03101767ac0a4d4adb9b7f74dc3a2f85a841
0c4f5fac71a164bad66cda37d7e57abc43ed109f7909cf4535ed6b6cd3efaa29
```

Complete message hex for both vectors remains required before any exact-byte confirmation or implementation;
the reproduced inputs, lengths, and outputs are measured proposal evidence, not normative goldens.

## 6. Required gates after confirmation

- Exact object/SQL/column/PK/UNIQUE/FK/collation inventory across Node and Better SQLite; no rowid, default,
  generated, explicit-index, TEMP, attached, case-shadow, or legacy import surface.
- Child-first/parent-last cardinality tests, missing parent COMMIT failure, late subjects, missing/extra/wrong
  kind/count subjects, and all conflict forms under both recursive-trigger settings.
- Every PK/UNIQUE `INSERT`, `OR IGNORE`, `OR REPLACE`, conflict-update/do-nothing UPSERT, same-value UPDATE,
  UPDATE OR REPLACE, and DELETE, with exact before/after bytes and RAISE classification.
- Actor ACTIVE/revoked/cross-org/case/issuer attacks; every provider/effective expiry boundary using database
  time; revocation CAS, replay, stale row version, and exact immutable field attacks.
- HMAC and token/CSRF domain goldens through production and independent encoders; raw BLOB readers,
  malformed/changed key material, current and previous-key refusal, collision/cross-domain controls.
- Exact-complete reopen only after a later global packet supplies seed/key ownership, manifest, consumers,
  markers, and complete graph assertions.

## 7. Zero-credit boundary and adversarial status

This preparation excludes conversation, Agent allowlist, interaction/admin grants, actor assertions,
assertion consumption, Agent/configuration, Session/binding, policy/action audit, OIDC HTTP routes, writers,
readers, reopen, initializer, global manifest, markers, Admin API/UI, Stage 04, and O12. A
service-principal FK proves attribution spelling only, never caller identity. Historical Registry-v7 identity
and policy objects are shape evidence with zero final-v12 credit and may not be copied or co-installed.

Known failure modes found in adversarial review:

- Copying historical v7 omits installation identity, subject completeness, HMAC-v2, and full conflict closure.
- Parent-first auth-session birth permits a committed partial claim snapshot; children must be first and the
  parent last.
- Omitting application/installation from auth sessions leaves the new namespace unconsumed.
- An unfrozen HMAC/CSRF domain or key carrier makes byte-exact reopen impossible.
- Any PK/UNIQUE absent from explicit `BEFORE INSERT no_replace` leaves a REPLACE/UPSERT overwrite path.
- Capability TTL cannot substitute for database-time expiry and revocation checks.

Current proposal disposition: `HOLD_FOR_BOSS_CHOICES — P0:0 accepted-code changes; P1:7 open physical/security
choices; P2:1 future database-time integration boundary; P3:0 known editorial defects.`
