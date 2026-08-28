# Decision #52 confirmation packet: final-v12 identity, policy, configuration, and first Admin slice

**Status:** `[U] PROPOSAL — PENDING BOSS CONFIRMATION.` This file is not an accepted decision, a buildable
specification, or implementation evidence. Accepted text belongs in `docs/decisions.md` only after Boss
confirms the choices below.

**Confirmation scope.** Choices A and D are exact local implementation contracts. Choice A changes only the
provenance wrapper around the current reusable identity and application/conversation context payloads; it
does not yet add `installation_id`. Choices B and C freeze final product/security semantics, including the
future application/installation/conversation context, but deliberately leave their physical
table/object/codec manifests and payload expansion for the next identity-policy packet. Choice E freezes
dependency direction only and explicitly does not accept asset DDL or digest bytes. Confirmation therefore
authorizes immediate implementation of A and D, plus documentation of B/C/E; it does not authorize an
initializer, marker, identity-policy schema, installation-aware payload implementation, asset fragment, or
UI route.
The non-normative mechanical landing plan is recorded separately in
[`decision-52-implementation-blueprint.md`](decision-52-implementation-blueprint.md).

## 1. Product invariant and first usable slice

The first final-v12 product slice must establish one durable authority chain:

```text
verified login
→ current actor and Web auth session
→ fine-grained administrator authorization
→ Agent creation
→ initial Agent-admin grant
→ zero-reference configuration publication
→ conversation/Agent allowlist and actor/group/role grant
→ authorized Agent selection
→ complete Session creation/list/open
```

It must not expose message, upload, restore, navigation, Tool/Skill publication, connection, credential, or
external-effect routes until each route's retained consumer graph exists. A Session row by itself is not a
Session, a service-principal spelling is not authentication, and a local markerless fragment is not a
published control plane.

`[V]` Current executable foundations include publication protocol gates, service namespace and exact seed
seams, configuration-C structural DDL, PSE/proof-ledger local fragments, and ordinary-Admin local DDL.
`[U]` No final Registry composition, global manifest, final marker pair, initializer, exact-complete reopen,
final identity/policy schema, or product Admin HTTP/UI exists.

## 2. Choice A — composition-private identity and interaction capabilities

### Recommended

Use two independent same-realm issuer/acceptor pairs created once by the Web product composition root for
reusable identity and interaction-context provenance:

```ts
export interface VerifiedWebIdentityIssuer<Evidence> {
  verify(evidence: Evidence): Promise<VerifiedWebIdentity>;
}

export interface VerifiedWebIdentityAcceptor {
  accept(value: unknown): VerifiedWebIdentity;
}

export function createVerifiedWebIdentityPair<Evidence>(
  verifier: TrustedWebIdentityVerifier<Evidence>,
  options: { readonly maxIdentityTtlMs: number; readonly clock?: () => number },
): Readonly<{
  readonly issuer: VerifiedWebIdentityIssuer<Evidence>;
  readonly acceptor: VerifiedWebIdentityAcceptor;
}>;

export interface VerifiedWebInteractionIssuer<Evidence> {
  verify(evidence: Evidence): VerifiedWebInteractionContext;
}

export interface VerifiedWebInteractionAcceptor {
  accept(value: unknown): VerifiedWebInteractionContext;
}

export function createVerifiedWebInteractionPair<Evidence>(
  verifier: TrustedWebInteractionVerifier<Evidence>,
): Readonly<{
  readonly issuer: VerifiedWebInteractionIssuer<Evidence>;
  readonly acceptor: VerifiedWebInteractionAcceptor;
}>;
```

Each factory owns a closure-private `WeakSet`. The provider/application adapter receives only its issuer;
the narrow identity callback or Web authority receives only the matching acceptor. The pair and methods are
frozen and do not expose a visible brand, pair id, raw token, or serializable provenance.

Delete the public `WebIdentityBoundary` and `WebInteractionBoundary` constructors, both module-global
WeakSets, and both global `require*` functions. There is no compatibility alias or fallback.

`[V]` The current global sets accept a value issued by a second rogue Boundary instance. A disposable
2026-08-12 `node --import tsx` probe against the current
`skeleton/runtime/src/platform/verified-web-{identity,interaction}.ts` modules returned
`IDENTITY_CROSS_INSTANCE_ACCEPTED` and `INTERACTION_CROSS_INSTANCE_ACCEPTED`. The probe is measured evidence,
not a checked-in gate. The reproduced cross-instance acceptance is a final-cutover blocker.

### Boundary

- The identity acceptor belongs only to a narrow identity-callback facade, not a broad Administration facade.
- The interaction acceptor belongs only to the Web authority consumers.
- Provenance does not replace database-time expiry, revocation, allowlist, grant, Session binding, or action
  revalidation.
- Alpha uses one JavaScript realm/process. Cross-process operation requires authenticated RPC and receiver
  revalidation; object identity is never serialized.
- The immediate Choice A implementation wraps the current identity claims and reusable
  `(application_id, conversation_id)` context only. Choice B's accepted installation-aware final payload is
  implemented later, atomically with its retained installation/conversation parents and consumers; there is
  no temporary optional `installation_id` or dual payload.
- Reusable interaction scope and per-delivery event evidence remain separate capabilities. The event pair,
  delivery-handle protocol, and request codec are intentionally deferred until the `SESSION_MESSAGE` packet;
  Choices A and B do not authorize event-capability code yet.

## 3. Choice B — Web namespace, authentication, and bootstrap

### Recommended

1. Use OIDC Authorization Code + PKCE `S256` through a server-side callback.
2. The first Alpha Web composition owns exactly one deployment-configured `org_id`; neither login state,
   callback query parameters, request JSON, nor route selectors may choose another organization.
   `application_id` is a composition constant. On a fresh database the initializer creates one retained
   `(org_id, application_id, installation_id)` parent with a random installation id. On completed reopen,
   `org_id` and `application_id` are exact-compared to deployment inputs while the DB-owned installation id
   is adopted only after proving exactly one well-formed row and every exact graph relationship. There is no
   new random value or caller-supplied installation selector on reopen.
3. The first product slice admits only identities whose verified issuer supplies one deployment-configured
   OIDC **GROUP** subject; ordinary invites remain `[U]`. Map the first organization administrator from a
   second deployment-configured OIDC **GROUP** subject. The administrator seed is the exact tuple
   `(org_id, issuer, subject_kind = GROUP, subject_id)` plus exactly
   `ADMIN_AGENT_LIST | ADMIN_AGENT_READ | AGENT_CREATE | CONVERSATION_MANAGE |
   ORG_ADMIN_GRANT_MANAGE | AGENT_ADMIN_GRANT_MANAGE`.
   An administrator identity must match both the admission GROUP and the administrator GROUP; the
   administrator GROUP is not an independent admission bypass.
   The initializer captures it once, writes it before policy consumers, and exact-compares every byte on
   completed reopen. A service-principal row cannot bootstrap administrator authority.
4. Persist a random actor id and use a new keyed-HMAC v2 lookup domain over `(org, issuer, subject)`; do not
   reuse legacy settings or HMAC bytes. The exact HMAC preimage, key carrier, schema columns, and opener
   comparison remain part of the next identity-policy physical packet, not Choice A/D implementation.
5. Use the exact policy namespace
   `(org_id, application_id, installation_id, conversation_id)`. The server generates and persists
   a random conversation id at conversation birth and resolves subsequent browser selectors through that
   retained mapping. Each Session binds to one exact namespace at birth and cannot be rebound.
6. A reusable interaction context contains the exact application, installation, and conversation identity.
   The later per-delivery issuer/acceptor pair will carry the full provider tuple
   `(application_id, installation_id, conversation_id, event_id)`, an owned copy of the exact canonical
   request bytes, and the raw 32-byte request digest. The digest never replaces the bytes. The server-side
   adapter generates and durably retains `event_id`. Before `SESSION_MESSAGE` is enabled, a separate Boss
   decision must freeze the canonical request codec/domain and a server-minted one-use opaque delivery
   handle: the browser may return that handle only as an untrusted selector; first submission binds its exact
   actor, Session, tuple, and bytes; a retry reuses it only for the same byte-exact submission. A second
   intentional identical message requires a fresh handle. No digest lookup merges those messages.

### OIDC transaction and product-session protocol

- A login start creates independent 32-byte CSPRNG transaction-handle, `state`, `nonce`, and PKCE-verifier
  values in a server-owned single-use transaction store. The store binds them to the exact organization,
  issuer, client, callback origin, and a validated same-origin post-login path and expires them after at most
  ten minutes.
- The pre-login cookie contains only the opaque transaction handle and is
  `HttpOnly; Secure; SameSite=Lax`; the callback requires both that cookie and byte-exact `state`, atomically
  consumes the transaction once, and rejects absent, expired, replayed, or cross-issuer state. The provider
  response must pass signature, exact issuer/audience, nonce, issue-time, and expiry validation before actor
  provisioning.
- Callback success deletes the transaction cookie and creates a new random Web-auth-session credential. It
  never upgrades or reuses a pre-login session. The product cookie is
  `HttpOnly; Secure; SameSite=Strict`; every state-changing product route additionally requires exact Origin
  and a session-bound CSRF value. Logout, local revocation, actor revocation, and provider-expiry revalidation
  are immediate authority checks; CLI authentication remains a separate later PAT/service-account protocol.

Boss must later supply the concrete issuer, client registration, callback origin, group claim name, admission
group subject, initial administrator group subject, and sealed HMAC-key source. Those deployment values
instantiate rather than change this topology.

## 4. Choice C — authorization semantics and action vocabulary

### Recommended

- Every **Web interaction** operation revalidates both gates in the same database snapshot/transaction:
  1. the Agent is ACTIVE in the current conversation allowlist; and
  2. at least one ACTIVE exact ACTOR, GROUP, or ROLE grant permits the exact action.
- An Administration operation never uses a conversation entitlement. It requires its own exact organization-
  or Agent-scoped administrator grant, a current identity/auth session, and the action-specific retained
  write graph below.
- Any matching grant authorizes. The retained explanation selects `ACTOR > GROUP > ROLE`, then the smallest
  UTF-8 byte spelling within the selected kind. There is no deny row; revocation changes status and row
  version.
- Reads (`select/list/open`) use a fixed authorized reader and do not create retained actor
  assertions. Writes mint assertions and close them through their exact durable fact/audit or mutation/event
  consumer graph.
- Platform denial creates no Agent, Session, Transcript, model request, sandbox, Workspace, or effect.
  Internal Alpha does not persist denial audit; the interaction application may keep its own minimal audit.
- The first product slice freezes only the following action matrix. Each write mints one current actor
  assertion and requires one unique retained fact plus its exact action-specific retained actor-audit row in
  the same transaction; reopen proves both directions. The later physical packet names each audit carrier;
  this wording does not alias every action to the historical administration-audit table. These Registry facts
  are not new arms of the Decision #45 mutation/steering consumption table.

| Action | Exact scope and entitlement | Durable success graph |
|---|---|---|
| `AGENT_CREATE` | organization; organization-admin grant | new Agent creator assertion + `AGENT_CREATED` actor audit |
| `AGENT_ADMIN_GRANT_MANAGE` | exact Agent; organization-admin grant | Agent-admin-grant revision CAS + grant actor audit |
| `CONFIG_PUBLISH` | exact Agent; Agent-admin `CONFIG_PUBLISH` grant | refs, sealed C parent, Agent current/next-version CAS + `CONFIG_PUBLISHED` actor audit |
| `CONVERSATION_MANAGE` | exact Web namespace; organization-admin grant | conversation revision CAS + policy audit |
| `INTERACTION_POLICY_MANAGE` | exact Web namespace and Agent; Agent-admin grant | allowlist or interaction-grant revision CAS + policy audit |
| `ORG_ADMIN_GRANT_MANAGE` | organization; organization-admin grant | organization-grant revision CAS + grant audit |
| `SESSION_CREATE` | exact Web namespace and Agent; conversation allowlist + interaction grant | complete Session genesis graph, binding last + `SESSION_CREATED` audit |

  Immediately after `AGENT_CREATE`, the initial administrator uses `AGENT_ADMIN_GRANT_MANAGE` to grant its
  same seeded GROUP exactly `CONFIG_PUBLISH | INTERACTION_POLICY_MANAGE` on that Agent; only then may the first
  zero-reference configuration and conversation policy be written.

  `ADMIN_AGENT_LIST` and `ADMIN_AGENT_READ` are organization-scoped authorized reader actions; the latter
  returns exact Agent/config/policy/grant projections only for the selected Agent. They use organization-admin
  entitlement and create no assertion. `AGENT_SELECT`, `SESSION_LIST`, and `SESSION_OPEN` are interaction
  authorized reads: they require the same interaction
  allowlist/grant revalidation but create no retained assertion. `CONFIG_ROLLBACK`, Agent update/archive,
  asset publication, message/upload/download/status/resume/abort/restore/navigation, Connections, tokens,
  and audit export remain later actions requiring their own exact matrices and Boss decisions. There is no
  generic `ADMIN` action.

## 5. Choice D — configuration-v2 codec

### Recommended canonical bytes

Keep configuration semantic schema version `1`, but replace both digest domains with codec version `2`.
After exact plain-data validation, the codec builds an owned semantic snapshot and emits keys in this exact
order:

```text
root:   policy, prompt, skills, tools
policy: agentInvocation, credentialProjection, privilegedExternalEffects, tenantNetworkEgress
tools:  builtins, manifests
```

Arrays retain declaration order. Strings contain Unicode scalar values only and are not normalized. The
emitter writes `\"`, `\\`, `\b`, `\t`, `\n`, `\f`, and `\r` for their respective JSON characters; every
other U+0000..U+001F code point uses lowercase `\u00xx`. All other scalars, including U+2028, U+2029, and a
literal U+FEFF inside a value, are emitted as their direct UTF-8 bytes. `/` is never escaped. The encoder adds
no BOM, whitespace, or final newline. An input NUL remains rejected by the schema-v1 semantic validator, and
the complete canonical JSON remains bounded to 1,048,576 UTF-8 bytes.

All integers below are unsigned four-byte big-endian values. Counts are in `0..128`; overflow, a noncanonical
64-hex digest, an invalid asset id, or a length not equal to the following byte string is rejected before
hashing.

```text
configuration_message =
  ASCII("agent-platform/agent-configuration/v2") || 0x00 ||
  u32be(schema_version = 1) ||
  u32be(configuration_json_utf8.length) || configuration_json_utf8

resolved_message =
  ASCII("agent-platform/resolved-agent-configuration/v2") || 0x00 ||
  u32be(schema_version = 1) ||
  u32be(configuration_json_utf8.length) || configuration_json_utf8 ||
  u32be(tool_count) || tool_ref* ||
  u32be(skill_count) || skill_ref*

ref =
  u32be(asset_ordinal) ||
  u32be(asset_version_id_utf8.length) || asset_version_id_utf8 ||
  raw32(asset_digest)
```

Both stored digests are lowercase hex SHA-256. The resolved digest directly hashes canonical configuration
bytes plus ordered references. It is content-only: it does not repeat org, Agent, or configuration version;
the indivisible outer C key supplies lineage. Do not hash only `configuration_digest` and do not reuse either
legacy v1 domain.

The semantic JSON and reference rows close one another exactly. `tool_count` equals
`configuration.tools.manifests.length`; `skill_count` equals `configuration.skills.length`. For each kind and
array index `i`, the only accepted reference has `asset_ordinal = i`, the exact kind-specific id prefix, and
an `asset_version_id` byte-equal to the JSON array item. Its digest is the raw 32-byte decode of the exact
lowercase digest read from the retained five-column asset parent. Built-in Tool names never produce asset
references. A duplicate, missing, extra, reordered, wrong-kind, wrong-prefix, cross-Agent, or caller-supplied
digest/reference projection is rejected.

The exact pure-codec surface is:

```ts
export interface RegistryConfigurationV2Reference {
  readonly assetOrdinal: number;
  readonly assetVersionId: string;
  readonly assetDigest: string;
}

export type RegistryConfigurationV2ErrorCode =
  | "INVALID_CONFIGURATION"
  | "INVALID_CONFIGURATION_TOKEN"
  | "INVALID_REFERENCE_SET"
  | "CORRUPT_STORED_CONFIGURATION";

export class RegistryConfigurationV2Error extends Error {
  readonly code: RegistryConfigurationV2ErrorCode;
  constructor(code: RegistryConfigurationV2ErrorCode, message: string);
}

export interface CanonicalAgentConfigurationV2 {
  readonly schemaVersion: 1;
  readonly configuration: AgentConfigurationV1;
  readonly configurationJson: string;
  readonly configurationDigest: string;
  copyConfigurationJsonBytes(): Uint8Array;
}

export interface CanonicalResolvedAgentConfigurationV2
  extends CanonicalAgentConfigurationV2 {
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
  readonly resolvedBundleDigest: string;
}

export function canonicalAgentConfigurationV2(
  input: unknown,
): CanonicalAgentConfigurationV2;

export function canonicalResolvedAgentConfigurationV2(input: Readonly<{
  configuration: CanonicalAgentConfigurationV2;
  toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  skillReferences: readonly RegistryConfigurationV2Reference[];
}>): CanonicalResolvedAgentConfigurationV2;

export function parseCanonicalResolvedAgentConfigurationV2(input: Readonly<{
  configurationJsonBytes: Uint8Array;
  toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  skillReferences: readonly RegistryConfigurationV2Reference[];
}>): CanonicalResolvedAgentConfigurationV2;
```

The module uses closure-private provenance for both canonical token types, returns frozen owned semantic and
reference snapshots, and returns a new byte copy on every byte getter. It accepts only exact plain-data
objects/dense arrays and genuine fixed non-shared byte views, without coercion or accessor/Proxy execution.
Because the resolved interface extends the configuration interface, every genuine resolved token is
registered in both provenance sets and remains valid anywhere a canonical-configuration token is required.
The resolved constructor rejects a configuration token from another module instance. The parse path first
copies bounded stored bytes, fatally decodes UTF-8 without stripping a leading U+FEFF, re-encodes byte-exact,
parses and validates schema-v1 semantics, regenerates canonical JSON, and requires exact raw-byte equality
before hashing. A stored noncanonical but semantically equivalent JSON form is corruption.

The caller-capture entry maps semantic/shape failures only to `INVALID_CONFIGURATION`; a foreign or forged
canonical token maps to `INVALID_CONFIGURATION_TOKEN`; the pure resolved constructor maps reference
shape/content disagreement to `INVALID_REFERENCE_SET`; and every raw-byte, JSON, canonicality, or reference
failure in the stored parse entry maps to `CORRUPT_STORED_CONFIGURATION`. Programming/runtime failures are
not coerced into these codes. No SQL error exists in this zero-schema pure module.

Caller JSON is captured, copied, validated, and canonicalized before `BEGIN`. Transactional preparation
accepts only the runtime-proven token, reads real asset parents, and produces another runtime-proven complete
C token. No caller supplies a digest or resolved asset projection.

### Independently checked candidate byte vectors

`[V]` A disposable independent framing implementation reproduced these proposed values on 2026-08-12.
It was run with `node` and `node:crypto` from the repository root; it is measured scratch evidence, not a
checked-in gate. These bytes become normative only after Boss confirms this choice and checked-in production
plus an independently written test hasher agree.

| Vector | Canonical JSON bytes | Configuration digest | Resolved digest |
|---|---:|---|---|
| empty prompt, zero refs | 194 | `281ac624e83d52188c1c1055444c0a79f5d349cc7fe465ef4d202377a00955f8` | `fc49bf7df51fd7666f5e92b032a0ca8277c22f2136b664c355c456d0a2029804` |
| `line\n😀`, one Tool and one Skill | 273 | `1dbe3fa1d1940548b10b9a43cd414977d9fcaed001bcbd1c3f9019f21ba124c9` | `19bfce073fb33f467ede32134fba83e4fd0618222066be90efe452d41a7049f0` |
| two Tool refs in exact A,C order | 251 | `9dfce8ca20e19a95d4ad01cc92f18ec46be4fa697e0a64dee2098373f9cf1805` | `fad0318d60343d4bbf025a005150b63e920628fc55dbfee7f904b4751d871082` |

Vector 1 semantic input and exact bytes:

```text
configuration_json={"policy":{"agentInvocation":"none","credentialProjection":"none","privilegedExternalEffects":"none","tenantNetworkEgress":"none"},"prompt":"","skills":[],"tools":{"builtins":[],"manifests":[]}}
configuration_json_hex=7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d
configuration_message_length=240
configuration_message_hex=6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000000c27b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d
resolved_message_length=257
resolved_message_hex=6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000000c27b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d0000000000000000
```

Vector 2 uses Tool id `tmv_AAAAAAAAAAAAAAAAAAAAAA` with digest byte `0x11` repeated 32 times and Skill id
`skv_BBBBBBBBBBBBBBBBBBBBBB` with digest byte `0x22` repeated 32 times:

```text
configuration_json={"policy":{"agentInvocation":"none","credentialProjection":"none","privilegedExternalEffects":"none","tenantNetworkEgress":"none"},"prompt":"line\n😀","skills":["skv_BBBBBBBBBBBBBBBBBBBBBB"],"tools":{"builtins":["read","bash"],"manifests":["tmv_AAAAAAAAAAAAAAAAAAAAAA"]}}
configuration_json_hex=7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d
configuration_message_length=319
configuration_message_hex=6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000001117b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d
resolved_message_length=468
resolved_message_hex=6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000001117b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d00000001000000000000001a746d765f41414141414141414141414141414141414141414141111111111111111111111111111111111111111111111111111111111111111100000001000000000000001a736b765f424242424242424242424242424242424242424242422222222222222222222222222222222222222222222222222222222222222222
```

Vector 3 uses Tool id A with `0x11` repeated 32 and Tool id
`tmv_CCCCCCCCCCCCCCCCCCCCCC` with `0x33` repeated 32, at ordinals zero and one respectively:

```text
configuration_json={"policy":{"agentInvocation":"none","credentialProjection":"none","privilegedExternalEffects":"none","tenantNetworkEgress":"none"},"prompt":"","skills":[],"tools":{"builtins":[],"manifests":["tmv_AAAAAAAAAAAAAAAAAAAAAA","tmv_CCCCCCCCCCCCCCCCCCCCCC"]}}
configuration_json_hex=7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d
configuration_message_length=297
configuration_message_hex=6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000000fb7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d
resolved_message_length=446
resolved_message_hex=6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000000fb7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d00000002000000000000001a746d765f414141414141414141414141414141414141414141411111111111111111111111111111111111111111111111111111111111111111000000010000001a746d765f43434343434343434343434343434343434343434343333333333333333333333333333333333333333333333333333333333333333300000000
```

As an independent field-mutation control, framing C at ordinal zero and A at ordinal one while retaining the
A,C JSON produces resolved digest
`efdb4e4dbb850e68e1e148eb005619910f674d2104db3fe732a50a3415cb8a5a`; production rejects that input before
hashing because reference ids are not byte-equal to the JSON items at their ordinals.

## 6. Choice E — asset-parent direction, deliberately not a physical freeze

### Recommended direction

Boss confirmation of this packet does **not** accept an asset DDL, object count, or Tool/Skill digest byte
domain. It accepts only the following dependency direction for a separate next physical decision:

- fresh final tables retain the semantic names `platform_agent_asset_versions`,
  `platform_tool_manifest_version_content`, and `platform_skill_version_files`;
- all three are `STRICT, WITHOUT ROWID`, and every semantic TEXT key is BINARY;
- `created_by_service_principal_id` has an immediate namespace FK, but the row is attribution only; a
  factory-owned authenticated service context performs the write and the actor assertion plus
  action-specific retained actor audit close who authorized it;
- children are born first and use a deferred exact parent edge; the parent is born last and seals exact
  content count, total bytes, and contiguous file ordinals;
- the final parent exposes a BINARY five-column candidate key
  `(org_id, agent_id, asset_version_id, asset_kind, asset_digest)` for Decision #51's immediate edge;
- identical canonical content for one Agent/kind is idempotent and produces neither a second version nor a
  second publication audit; a same digest with different exact bytes is fatal corruption/collision;
- no historical asset table is selected or co-installed with the final fragment.

The next decision must freeze, before code: exact columns and order; all bounds and CHECKs; all PK/UNIQUE
domains; all FK tuples/timing/collations; every object and installation order; every guard predicate and
RAISE result; the creator-assertion/audit/idempotency reverse closure; and the complete Tool-manifest and
Skill digest preimages with independent current-byte goldens. The current three-table/fourteen-object idea
and retention of either v1 asset domain remain `[U]` candidates, not accepted facts. This local asset slice,
when eventually implemented, will still earn zero trusted-writer, audit, global-manifest, initializer,
marker, reopen, product, Stage 04, or O12 credit until those later graphs are exact.

## 7. Implementation order after confirmation

1. Add the accepted Decision #52 and synchronize the living specification/evidence boundaries.
2. Implement both instance-private capability pairs and migrate all 2 identity plus 12 interaction
   consumers. Cross-pair denial must be zero DML.
3. In parallel, implement only the pure configuration-v2 codec and its checked-in independent goldens. It
   creates no schema object and earns no writer/publication credit.
4. Present and obtain Boss confirmation for the exact asset-parent physical packet described in section 6;
   then implement its local schema/codec/read gates without importing historical Registry bytes.
5. Freeze and implement fresh identity/auth-session, OIDC-transaction, installation/conversation, allowlist,
   interaction-grant, administrator-grant, actor-assertion, Agent, audit, policy-revision, and Session-parent
   fragments. No legacy table or DDL is copied.
6. Implement the narrow identity callback, administrator authorizer, policy writers, fixed authorized
   readers, Agent birth, zero-reference configuration publication, and their pointer/audit/reverse guards.
7. Before either final marker can exist, freeze and implement **all** accepted final-v12 authority schema:
   assertion consumption, interaction events, mutation root and typed purpose parents, route/PSE/scope,
   Action/entry/first-plan/attempt seals, allocator closure, Session genesis and binding-last closure,
   recovery/startup/Workspace graphs, all cross-topology guards, and every global conflict/transition domain.
   A product route may remain disabled, but its accepted authority objects cannot be omitted from a claimed
   final manifest.
8. Compose the complete global manifest and exact seed plan. Verify the complete Registry graph before
   `registry:7`; then verify every Registry-plus-authority object, initial row, FK, quick-check, and cross-graph
   invariant before writing `route-turn-authority:12`. Add unknown-COMMIT classification, exact-complete
   reopen, frozen final verification, and existing-only operational openers.
9. Implement conversation policy and complete Session creation/list/open with binding last, then expose the
   first same-origin `/api/v1` Admin endpoints and Agent management page only through those final openers.
10. The requested Tool/Skill product surface, Connections/Vault, three allowlist management surfaces,
    CLI/PAT/service accounts, audit UI/export, and remaining interaction routes are `[U]` later work packages.
    Each requires a separate Boss-confirmed contract before implementation; this list is a delivery backlog,
    not an already accepted authority order.

## 8. Required gates

- Capability pairs: same-pair positive; copied/proxy/structural/cross-pair/cross-kind/module-reload negatives;
  identity acceptance precedes HMAC, id generation, and SQL for actor provisioning and Web-auth-session
  issuance. Interaction acceptance precedes selector validation, trace/id generation, and SQL for exactly
  `listSelectableAgents`, `createSession`, `listSessions`, `openSession`, `authorizeSessionMessage`,
  `authorizeSessionUpload`, `authorizeSessionDownload`, `authorizeSessionStatus`, `authorizeSessionResume`,
  `authorizeSessionAbort`, `authorizeSessionRestore`, and `archiveSession`. A wrong pair produces
  `UNAUTHENTICATED`, executes zero SQL statements, and leaves exact zero DML.
- Codec: three independent hard-coded vectors; every framing field mutation; 0/128/129 references; UTF-8,
  BOM, NFC/NFD, proxy/accessor/sparse/shared/detached-buffer attacks; production and independent hashers.
- Asset physical packet (after its separate confirmation): exact object/column/key/FK/collation inventory;
  both SQLite drivers; recursive triggers on and off; every parent and child conflict spelling;
  completeness, idempotency, same-digest/different-bytes, creator/audit reverse closure, cross-Agent,
  raw-byte, TEMP, attached-schema, and rollback attacks.
- Identity/policy: expired/revoked/cross-org/cross-installation/cross-conversation/cross-Agent/case attacks;
  deterministic subject match; policy CAS races; every denial proves no product side effect.
- Writers/reopen: fixed raw-BLOB reads; pointer/audit atomicity; orphan/partial/extra graph fatal; every
  publication fault point; known rollback versus unknown COMMIT; exact-empty or exact-complete only.
- Product first slice: OIDC single-use callback/session/CSRF/origin security, Agent create/list, zero-ref
  publish, conversation and grant management, Session create/list/open, browser restart/reopen, and
  accessibility checks. Update/archive/rollback/assets and later routes enter their own gates only after
  their action matrices are accepted and implemented.

## 9. Explicit non-choices

- No backward-compatibility reader, migration, ALTER, legacy alias, dual write, or fallback.
- No historical Registry-v6/v7 facade in final HTTP handlers.
- A service-principal database row is attribution vocabulary only; callers still require the
  factory-owned authenticated service context and may never derive authentication or ownership from row
  existence or service-id equality.
- No generic administrator action.
- Browser-supplied Agent, conversation, or Session ids are untrusted selectors that may only narrow an
  already authorized result; they never grant authority. Actor, assertion, digest, policy identity, provider
  tuple, installation, and event authority are always server-derived.
- No marker write until the full final graph and exact global verification exist.
- No UI route whose final authority writer is absent.
