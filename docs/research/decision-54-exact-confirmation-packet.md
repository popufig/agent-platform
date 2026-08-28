# Decision #54 unified exact confirmation packet: identity-ingress schema and crypto-v2

**Status:** `[U] EXACT CONFIRMATION REQUIRED — DO NOT IMPLEMENT.` This is the sole current confirmation
surface for Decision #54. It is not an accepted decision, production specification, implementation result,
or permission to edit schema/crypto code, package scripts, or living documentation. Accepted text belongs in
`docs/decisions.md` only after Boss confirms the complete exact branch below.

## 1. Sole authority, supersession, and immutable inputs

This packet supersedes the status, choices, counts, API, vectors, implementation scope, and
implementation-credit wording in
[`decision-54-identity-ingress-preparation-packet.md`](decision-54-identity-ingress-preparation-packet.md).
That preparation packet is retained only as `[R]` direction-setting and refuted-proposal evidence. In
particular, its stale “pending Decision #52” status, candidate rather than exact object descriptions,
incomplete crypto vectors, ambiguous ACTIVE-Actor FK wording, and statement that Boss must choose a concrete
secret adapter are not current authority.

The complete recommended branch has two normative exact inputs:

| Input | SHA-256 | Authority |
| --- | --- | --- |
| [`decision-54-exact-schema-draft.md`](decision-54-exact-schema-draft.md) | `0808b002674742c1852f637e3ea2b29b652ad3eb1347a5a13e3636782ea54cd0` | Every schema object, SQL byte, column, key, FK, trigger, error, fragment/assertion API, exact production import allowlist, external interface, and dual-driver matrix. |
| [`decision-54-exact-crypto-draft.md`](decision-54-exact-crypto-draft.md) | `fa6eb6640d43ef090ccaa19abfc66e0a2e0d25e6d06f59f193749d57480f5c86` | Every key-schedule/framing byte, public API, capability/provenance rule, output shape, bounded-before-encode resource rule, reachable-buffer clearing boundary, error precedence, exact production import allowlist, vector, and pure gate. |

The bounded implementation sequence is pinned separately at
[`decision-54-implementation-blueprint.md`](decision-54-implementation-blueprint.md), SHA-256
`47f6c2362b88c1edd51e353a45f674d30f9cf7bdcbecc802db1d12eba918dcc7`. The blueprint is normative only for
the TDD work-package order, source-ownership/import exclusions, adjacent regressions, independent review,
documentation sequence, and zero-credit boundary. It is not a third source of schema, crypto, API, vector,
or error semantics.

If wording in the preparation packet or blueprint conflicts with this packet or either exact draft, this
packet controls status, scope, supersession, and confirmation; the two hash-pinned exact drafts control their
respective schema and crypto bytes. Any byte change to either exact draft or the blueprint requires a new
SHA-256, current-byte adversarial review, and a new Boss confirmation before implementation may begin. The
future accepted Decision #54 record must also pin this complete confirmation packet at its then-current
SHA-256.

## 2. One recommended branch, not a menu of unresolved choices

Boss is asked to accept or reject one complete coupled branch. No implementer may choose among alternatives:

1. use one exact 32-byte deployment-owned root, captured into the exact one-use opaque token in the crypto
   draft, and derive the four exact RFC 5869 HKDF-SHA256 domains;
2. use no key id, previous key, fallback, dual read/write, online rotation, repair, or legacy domain; a changed
   key fails closed and Alpha key replacement requires full reprovision;
3. store raw 32-byte HMAC-v2 installation verifier, provider lookup, session-token digest, and CSRF digest,
   never the root, derived keys, raw provider subject, raw token, raw CSRF, or a text digest alias;
4. store exact bounded BINARY GROUP/ROLE subject spelling without normalization or HMAC, derive issuer from
   the sealed auth-session parent, and omit issuer from child rows;
5. use an independently generated, session-bound CSRF value with a distinct key/message domain and no UNIQUE
   conflict domain; it is verified only after one session row is selected;
6. freeze exactly the four-table/eighteen-object local schema in section 3, with child subjects born first and
   the auth-session parent born last as the completeness seal; and
7. implement only the one pure crypto module and one markerless local schema fragment in sections 3–5.

The concrete Vault/KMS, inherited-file-descriptor, protected-file, environment, or other sealed-source
adapter is a deployment input outside Decision #54. This branch freezes only the exact 32-byte opaque capture
boundary. It neither selects nor implements an adapter. An adapter requiring key ids, multiple roots,
database-wrapped keys, online rotation, or different capture semantics would require a later Boss decision
and revised exact bytes.

This branch retains accepted Decision #33's rule that a provider identity lifetime must be positive and no
greater than 900,000 ms; a longer claim rejects rather than being silently clamped. It also relies on
Decision #49's BINARY service-principal parent interface and Decision #52's composition-private verified
identity boundary. Decision #54 does not reopen those accepted semantics.

## 3. Exact local physical schema branch

**Recommended:** accept the complete exact contents of the hash-pinned schema draft in section 1.

The local surface is exactly four `STRICT, WITHOUT ROWID` tables followed by fourteen triggers, with no
application-owned index, installed in this order:

1. `web_application_installations`
2. `platform_actor_identities`
3. `web_auth_session_subjects`
4. `web_auth_sessions`
5. `web_application_installations_no_replace`
6. `web_application_installations_immutable`
7. `web_application_installations_retained`
8. `platform_actor_identities_no_replace`
9. `platform_actor_identities_revoke_only`
10. `platform_actor_identities_retained`
11. `web_auth_session_subjects_no_replace`
12. `web_auth_session_subjects_immutable`
13. `web_auth_session_subjects_retained`
14. `web_auth_sessions_no_replace`
15. `web_auth_sessions_revoke_only`
16. `web_auth_sessions_retained`
17. `web_auth_sessions_actor_scope`
18. `web_auth_sessions_subjects_complete`

The exact counts are therefore `4 + 14 = 18`, not a candidate count. The exact table column counts are
`7 / 12 / 6 / 21`, and the semantic PK/UNIQUE domain counts are `2 / 2 / 1 / 4` in the same table order.
Every SQL fence length and SHA-256, the complete manifest digest, normalized DDL, BINARY collation, CHECK,
PK/UNIQUE tuple, FK mapping/timing, trigger predicate/message, statement-time expression, conflict/history
classification, and assertion attack is owned by the schema draft rather than restated approximately here.

The auth-session FK to Actor is exactly `(org_id, actor_id)` against the retained Actor primary key. It does
not place `ACTIVE` or issuer in the FK. Object 17 separately requires an exact ACTIVE Actor and byte-equal
issuer at auth-session birth; every later operational authentication read must recheck current Actor status
and issuer. This permits terminal Actor revocation without violating retained session FKs. The preparation
packet's “FK to exact ACTIVE Actor identity interface” wording is superseded.

The exact future production module and adjacent gates are:

```text
skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts
skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.test.ts
skeleton/runtime/src/platform/registry-identity-ingress-v12-schema-cross-driver.test.ts
named gate: registry-identity-ingress-v12-schema
```

The module's complete public surface is exactly
`RegistryIdentityIngressV12SchemaObject`,
`RegistryIdentityIngressV12TableObject`,
`RegistryIdentityIngressV12TriggerObject`,
`RegistryIdentityIngressV12ObjectInventory`,
`REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS`,
`REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT`,
`RegistryIdentityIngressV12SchemaError`, and
`assertRegistryIdentityIngressV12Schema`. The inventory, object records, and fragment are frozen. The
fragment is markerless and owns no transaction. Its complete source boundary is the exact runtime
`normalizeSqlStructure` import followed by the exact type-only `PublicationFragment`,
`PublicationMutationSql`, and `PublicationReadSql` import declaration pinned in the schema draft; it has no
other static, dynamic, aliased, CommonJS, driver, historical Registry owner, crypto, operational writer/reader,
marker, initializer, or global-catalog import.

The sole unowned fixture interface is Decision #49's
`platform_service_principals(service_principal_id)` BINARY primary key. Fixture existence proves attribution
spelling only, never caller authentication, exact-one seed, initializer completion, or global publication.

## 4. Exact pure identity-ingress crypto-v2 branch

**Recommended:** accept the complete exact contents of the hash-pinned crypto draft in section 1.

The pure module is exactly:

```text
skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts
skeleton/runtime/src/platform/identity-ingress-crypto-v2.test.ts
named gate: identity-ingress-crypto-v2
```

It owns the exact one-use root capture API, six-way
installation-publisher/installation-verifier/identity-callback/callback-material/request/request-material
capability split, factory-private provenance, frozen null-prototype runtime shapes, owned byte copies,
intrinsic hardening, nine-code semantic error surface, exact diagnostic paths and precedence, and no
root/derived-key export. Its production import surface is exactly `node:buffer`, `node:crypto`, and
`node:util` with the precise named bindings and order in the crypto draft; there is no local, dynamic,
aliased, filesystem, process, network, SQL, Registry, publication, OIDC, HTTP, or Runtime import. The exact
export list, input records, property descriptors, field order, and failure behavior are the crypto draft's
API; the preparation packet's capability sketch is superseded.

The exact key schedule uses one 32-byte root, one salt, four HKDF info strings, and four independently framed
HMAC messages for installation verifier, provider-subject lookup, session-token digest, and session-bound
CSRF. Browser credentials are the canonical exact `was2_` 48-byte and `csrf2_` 49-byte ASCII spellings. Raw
session and CSRF values come from separate exact 32-byte CSPRNG calls. Credential decoding performs strict
prefix/length/alphabet checks and byte-exact decode/re-encode before HMAC.

The crypto draft's two complete vectors are normative in full: inputs, derived keys, complete message hex and
lengths, HMAC outputs, and canonical credentials. They replace every vector, output, message-length, and
“complete message hex remains required” statement in the preparation packet, even where an earlier measured
value happens to match. The future checked-in test must carry its own reference HKDF/HMAC/framing encoder and
must not use production constants or helpers as its oracle.

This pure module owns zero SQLite objects and zero SQL. Its installation-publisher and verifier capabilities
do not implement an initializer or opener; its callback/material/request capabilities do not implement a SQL
writer, SQL reader, login callback, HTTP route, cookie, or authorization policy.

## 5. Source ownership, TDD order, and required evidence

After Boss confirmation, and not before, the hash-pinned blueprint authorizes this bounded sequence:

1. land the accepted Decision #54 hash boundary in `docs/decisions.md` and mark the preparation packet as
   superseded `[R]` without deleting historical evidence;
2. write the independent pure-crypto tests RED before implementing the exact crypto module;
3. write the exact local Node and complete two-driver schema tests RED before implementing the markerless
   schema fragment and local assertion;
4. extend the existing inode-aware, esbuild-resolved `registry-v7-replacement-exclusion.test.ts` owner gate,
   using the blueprint's every-entry closure, two historical DDL owners, bare/config/loader resolution, copied-
   DDL and copied-crypto controls, closed non-import loader TCB, and exact two-driver/two-recursive-mode rollback
   evidence to prove that historical Registry-v7 identity and the successor schema cannot coexist in an allowed
   bundle or successful database installation and that no Worker, child-process, VM, module hook, or synthetic
   payload, programmatic tsx/REPL/inspector/test/cluster loader, CommonJS internal loader, or inherited child
   preload, SQLite extension loader, host-capable dependency, or non-TS copied-owner asset creates an unlisted
   identity owner;
5. update only the exact test-source `better-sqlite3` allowlist and package scripts required by the two named
   gates, including the blueprint-pinned `--experimental-import-meta-resolve` values for both scripts that run
   the owner gate; and
6. run all named, source-owner, adjacent publication/schema/codec/Web-boundary/Registry, typecheck, diff, and
   independent current-byte review gates required by the blueprint.

The schema corpus runs in both `node:sqlite` and `better-sqlite3`, under both recursive-trigger settings. It
must freeze all SQL bytes and physical structure; child-first/parent-last completeness; deferred and immediate
FK timing; Actor ACTIVE/issuer and later revocation behavior; Decision #33 time bounds; every PK/UNIQUE
INSERT/REPLACE/IGNORE/UPSERT spelling; immutable/revoke-only/retained history; local assertion shadow and
attachment attacks; exact before/after bytes; and opposite-order historical replacement rollback.

The crypto corpus must independently reproduce every exact vector byte, attack each salt/info/domain/framing
field and credential alias, freeze all public shapes and error precedence, reject hostile byte views and
forged/cross-factory/cross-module tokens, prove fresh owned copies and separate randomness, and exercise
current-key success with missing/changed/previous-key refusal. It must also prove that every oversized or
malformed bounded text value rejects before TextEncoder, cryptography, or size-dependent allocation.
Deterministic randomness and intrinsic failure/count evidence use only the blueprint's serial, descriptor-
restored, `syncBuiltinESMExports` pre-import fresh-module harness; production source rewriting, a data-URL
surrogate, or a production test hook/dependency-injection surface is not authorized.

A green gate is bounded local evidence only. Every P0–P3 independent-review finding must be fixed and the
complete relevant corpus rerun. Mandatory current-byte Fable review remains a separate requirement and may
not be replaced by an internal review or the disposable research probes below.

## 6. Explicitly excluded work and zero credit

Confirmation would authorize TDD implementation only of:

- the exact pure `identity-ingress-crypto-v2` module and its pure independent gate;
- the exact markerless four-table/eighteen-object local schema fragment, local schema assertion, and complete
  Node/two-driver gates; and
- the narrow package-script, test-only driver allowlist, source-owner/replacement gate, adjacent regression,
  independent-review, and evidence-documentation changes required to prove those two local slices.

It does **not** freeze or authorize:

- any SQL reader or writer, identifier/installation/Actor/session minting transaction, randomness carrier,
  idempotency rule, mutation capability, or operational Registry integration;
- any OIDC provider adapter or validation implementation, login-state store, callback/login/logout/refresh
  route, HTTP handler, cookie, Origin check, or browser authentication response;
- any concrete secret-source adapter, initializer, completed reopen/opener, verifier-backed installation
  adoption, global manifest/catalog integration, marker, seed composition, publisher, or unknown-COMMIT
  classifier;
- conversation state, Agent allowlist/white list, interaction or administrator grants, actor assertions or
  assertion consumption, Agent/configuration publication, Session/binding, policy/action audit, retained
  reverse-totality carrier, or authorization writer/reader;
- Admin API, CLI authentication, PAT/service-account protocol, Connection or token management, Agent/Skill
  administration UI, any other Web UI, Runtime invocation, or end-to-end user-visible login experience;
- migration, compatibility view, alias, fallback, legacy import, dual reader/writer, or co-installation with
  historical Registry-v7 identity objects; or
- Stage 04, O12, production readiness, release, scale, distributed recovery, or product-completion credit.

The schema draft's authentication-assertion section freezes minimum future invariants only; it is not an
operational TypeScript API and grants zero reader/writer/route credit. The crypto capability names likewise
do not prove that any initializer, opener, callback, request handler, or policy consumer exists. A
service-principal FK remains attribution vocabulary, not caller identity. A markerless fragment is not a
published control plane, and a valid HMAC is not an authenticated or authorized request.

No historical Registry identity/session table, text/unkeyed digest, organization-only auth namespace,
repeated child issuer, mutable repair path, old reader/writer, or compatibility behavior may be copied into
the new modules. Fresh final-v12 is the only target.

## 7. Measured research evidence, not implementation evidence

The following current-draft evidence has been independently re-extracted but grants zero implementation or
product credit:

- all eighteen schema fence payload lengths and SHA-256 values match the schema draft, and their manifest
  digest is `f96285591de26f83641ce7d85828c1bd82a842a45fa990751c20c81488a9f091`;
- the eighteen statements install and roll back to zero under Node SQLite 3.51.3 and
  better-sqlite3/SQLite 3.53.4;
- both drivers agree on `7 / 12 / 6 / 21` columns, `2 / 2 / 1 / 4` semantic index domains, FK mappings,
  `STRICT`/`WITHOUT ROWID`, selected ACTIVE/issuer, completeness, time, replacement, and revocation probes;
  and
- independent Node and Python encoders agree with the crypto draft's two complete vectors.

These are disposable research checks against Markdown proposal bytes. Only future checked-in production
code, independent tests, complete adjacent gates, and current-byte review can establish the bounded local
implementation evidence authorized after confirmation.

## 8. Adversarial review and exact confirmation request

The most likely failure modes were attacked before presenting this packet:

1. **Competing authority:** the old preparation packet left seven choices and incomplete vectors. It is
   explicitly superseded for status, choice, count, API, vector, scope, and credit claims by this sole
   hash-pinned surface.
2. **Secret-adapter smuggling:** treating a concrete adapter as a schema/crypto choice would expand this
   decision into deployment and reopen work. Only the exact opaque 32-byte capture boundary is frozen.
3. **Revocation-blocking Actor FK:** putting status or issuer in the retained FK would prevent Actor
   revocation. The exact two-column FK plus birth trigger and future current-read obligation close the
   intended boundary.
4. **Self-authored oracle or partial claim set:** production crypto helpers cannot generate expected vectors,
   and an auth-session parent cannot precede or later accept its GROUP/ROLE children.
5. **Local-to-product credit inflation:** every writer, reader, OIDC route, initializer/reopen path, policy,
   UI, global publisher, Stage 04, and O12 claim remains explicitly zero.
6. **Historical or copied co-ownership:** direct, transitive, alias, symlink, hardlink, copied DDL/crypto
   signature, non-import Worker/child-process/VM/module/data loader, and opposite-order database composition
   gates must reject a mixed Registry-v7/successor owner or any second crypto authority.

Current proposal disposition, before Boss confirmation:

- P0: 0 known contradiction;
- P1: 0 hidden blocker after the exact schema/crypto corrections;
- P2: 1 explicit Boss confirmation remains—the complete coupled recommended branch; there is no internal
  implementation choice or alternative branch in this packet; and
- P3: 0 known current editorial, hash, SQL, API, or vector defect, subject to final independent current-hash
  review of this packet.

**Verdict:** `READY_FOR_BOSS_EXACT_CONFIRMATION / DO_NOT IMPLEMENT`.

The one requested decision is: confirm the complete recommended hash-pinned branch in sections 2–5 as
Decision #54, and authorize only the bounded landing and future TDD evidence described in section 6.
