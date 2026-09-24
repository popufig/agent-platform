# Corrected Stage 3 material-choice packet — P parents and A-local v4 durability

**Status:** `[U] MATERIAL POSTIMAGE REVIEWED ONCE; FINDINGS REPAIRED — WHOLE-SHA BOSS CONFIRMATION PENDING.`

This packet records Boss's authorization to use the recommended isolation-first design. It is a
material choice, not implementation authority. No source, test, package, schema marker, root record,
shared digest, initializer, opener, provider, or product surface is changed by this packet. The packet
must receive one independent high-effort `claude-opus-5` read-only review and then an explicit Boss
whole-SHA confirmation before any intended RED, GREEN, or implementation byte is written.

## 1. Authority and frozen inputs

The authority order is: `docs/core-principles.md`, latest accepted Decisions (especially #45, #57 and
#58), the relevant buildable specifications, falsified mechanisms, frozen Stage 1 and Stage 2 outputs,
then this separately confirmed exact packet. A lower source cannot reopen a higher rule. No compatibility,
alias, migration, fallback, predecessor digest, fixture parent, second opener, or partial publisher is
permitted.

| Input | SHA-256 | Use |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, boundary and no-compatibility rules |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative trust/ownership boundary |
| `docs/decisions.md` | `08ee91fc5afcc7f93cbf1eeb7edfa9febb52109c224da512e6fed6ac475ada57` | Decisions #45, #57 and #58 |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejected V3, dual-authority and raw-capability mechanisms |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | P profile/model and v4 authority contract |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | Durable file/restore boundary; stale V3 wording at lines 286/297 is explicitly superseded by Decision #45 |
| `docs/specs/lifecycle.md` | `a8d95b40e1200174450ef3f4372f2f447bd8d4abd412c00d73421767655e4f05` | Session/sandbox lifecycle boundary |
| `docs/specs/resume-taint-attribution.md` | `08e696cbf10920562a74cf489c60826e0a48cb8b6434081ba51924058c6fa205` | Restore attribution and fencing |
| `docs/specs/rpc-executionenv.md` | `f674cd2e8ebcf3a1aef3064e8b7df99162121e726954a1387cdba1af828a7625` | Host/sandbox capability cutline |
| `docs/specs/sandbox-engine.md` | `dcdcdbabc8ce549ef82f2ce9b0795e5c75640f249204e0aba4655b5db969dfb2` | Sandbox isolation requirements |
| `docs/handoffs/stage-02-to-stage-03-20260904.md` | `c28b3d62b9ebbe366e48a987b127c9da9aa6c190d96fbdc2cff66ad60989c875` | Frozen Stage 2 predecessor output |
| `docs/handoffs/stage-03-checkpoint-20260904.md` | current checkpoint, hash recorded in the handoff itself | Retained Stage 3 material gate; deliberately not a packet input to avoid a circular hash |
| `docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` | `4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809` | Stage 2 receipt and gate evidence |

The branch is `feat/assistant-ui-agent-messaging`; the frozen predecessor commit is
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`. The working tree is intentionally preserved as-is.

The stale `durable-store.md` v3/v2-only wording is a live-document drift, not a selected mechanism. The
accepted v4-only rule in Decision #45 and `route-turn-authority.md` has precedence; repairing that wording
is a separate documentation action after this Stage and cannot authorize a compatibility reader here.

## 2. Recommended material selection

The recommendation is the smallest design that makes substitution structurally impossible at the trust
boundary. The deployment profile is parsed once by a trusted owner; all authority rows and the model
client receive the same sealed value. A-local canonical bytes are the only binding content authority;
the named file is an inactive cache, and the database commit is the only publication point. Database,
file, and repair ports are non-interchangeable, closure-private capabilities with no raw handle.

| Group | Selected material | Reason for isolation |
|---|---|---|
| P_PROFILE owner | `skeleton/runtime/src/platform/sandbox-profile-v1.ts` is replaced in-place as the sole final owner; its predecessor export surface is removed and no re-export/alias file is added | Keeps one parser/encoder and one importer closure; a second codec could disagree on confinement bytes |
| P_PROFILE API | Closure-private `createCanonicalFinalV12SandboxProfile`; package-visible `parseCanonicalFinalV12SandboxProfile` only for retained bytes | Only the trusted deployment composition can provide the seed; ids, digests and retained bytes are always derived, copied and sealed |
| P_PROFILE parser | Plain object/own data properties only; `Buffer`/plain `Uint8Array` retained bytes copied; maximum 8,192 bytes; fatal UTF-8, exact re-encode and byte comparison | Rejects accessors, proxies, hidden fields, backing-store mutation and noncanonical bytes |
| P_PROFILE parent | One immutable `platform_sandbox_profiles` row, exact profile composite keys, service-principal attribution FK, immutable/retained/no-replace triggers, and one immutable singleton selector | Exactly one deployment-owned Docker preview profile; no caller-selected image or rotation |
| P_MODEL owner | New sole owner `skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts`; predecessor `deployment-model-profile.ts` is not imported by final production code | Removes profile-id/provider substitution and makes canonical bytes explicit |
| P_MODEL provider/API | Fixed literals `crs` / `openai-responses`; a closure-private trusted loader reads deployment facts once; credentials come only from a broker bound to the sealed profile | An untrusted caller can never choose a different provider, API, endpoint or credential scope |
| P_MODEL canonical fields | `api`, `base_url`, `context_window`, `effort`, `input`, `max_tokens`, `model_id`, `provider`, `reasoning`; predecessor `profileId` is absent | Digest covers every non-secret routing/capability fact and no selector id |
| P_MODEL URL | HTTPS only, lowercase DNS host, optional canonical port, no userinfo/query/fragment, no IP literal, no dot-segment or percent-normalization; parser requires `new URL(raw).toString() === raw` | Avoids ambiguous endpoint spellings and SSRF-style authority substitution |
| A_LOCAL codec owner | New `skeleton/runtime/src/deployment-binding-v4.ts`, sole `CanonicalBindingV4` export | V3 is rejected, not converted or read; one canonical payload/envelope source |
| A_LOCAL module split | Codec, schema fragment, database port, file port, and repair port are separate owner responsibilities; only the codec/schema exports are package-visible | A file writer cannot publish DB state; a DB port cannot perform filesystem I/O; repair cannot mint a second path |
| A_LOCAL publication | Child-first derived members, parent-last binding row, then guarded pointer commit; named file is installed first and remains non-authoritative | A parent/member/pointer subset cannot become active |
| A_LOCAL repair | Closure-private single-use permit; A validates/rebuilds exact file bytes only; B1 later owns restore attribution, DB transaction, epoch advance, fencing and classification | Prevents forged/replayed repair authority and keeps cross-SCC restore out of A-local |

The fixed provider/API is not a permission to add a provider registry. The only accepted credential input
is an opaque broker capability whose factory receives the already sealed profile and checks object identity
and digest before authentication. No API exposes a raw key, database connection, filesystem path, generic
executor, or caller-supplied model/provider tuple.

## 3. P_PROFILE exact postimage

### 3.1 Owner API

The final owner exports exactly the names below. The predecessor `createSandboxProfileV1`/parser names are
removed from the owner during implementation; callers and tests are migrated in the same no-compatibility
change, and no alias or re-export is introduced. `SandboxProfileV1Seed` and the component types below are
declared in this owner but are not package-root exports. The constructor is closure-private to the trusted
deployment composition; only the retained-byte parser is callable across the package boundary:

```ts
declare const sandboxProfileBrand: unique symbol;
export interface CanonicalFinalV12SandboxProfile {
  readonly schemaVersion: 1;
  readonly adapterKind: "DOCKER_PREVIEW";
  readonly configuredImageReference: string;
  readonly baseImageDigest: string & { readonly __bareSha256Digest: unique symbol };
  readonly resourceLimits: Readonly<SandboxResourceLimitsV1Seed>;
  readonly networkPolicy: Readonly<SandboxNetworkPolicyV1>;
  readonly guestContract: Readonly<SandboxGuestContractV1>;
  readonly resourceLimitsDigest: string & { readonly __bareSha256Digest: unique symbol };
  readonly networkPolicyDigest: string & { readonly __bareSha256Digest: unique symbol };
  readonly guestContractDigest: string & { readonly __bareSha256Digest: unique symbol };
  readonly sandboxProfileDigest: string & { readonly __bareSha256Digest: unique symbol };
  readonly sandboxProfileId: `sbp_${string}`;
  readonly canonicalProfileBytes: Buffer;
  readonly resourceLimitsObjectBytes: Buffer;
  readonly networkPolicyObjectBytes: Buffer;
  readonly guestContractObjectBytes: Buffer;
  readonly [sandboxProfileBrand]: true;
}

function createCanonicalFinalV12SandboxProfile(
  seed: SandboxProfileV1Seed,
): CanonicalFinalV12SandboxProfile;

export function parseCanonicalFinalV12SandboxProfile(
  retainedBytes: Uint8Array,
): CanonicalFinalV12SandboxProfile;
```

The returned object is frozen and every byte getter returns a fresh `Buffer`. The trusted composition reads
the deployment seed once and immediately calls the closure-private constructor; no request, Agent, Session,
Web, Runtime or sandbox caller can invoke it. Input records must have
`Object.prototype` or `null` prototype, exactly the declared enumerable data keys, no symbol/hidden keys,
no accessors and no proxy. All strings reject NUL, controls and unpaired surrogates. No package-visible
function accepts a caller-supplied id, digest, canonical byte sequence, adapter, image, network policy or
guest contract.

### 3.2 Canonical bytes and digest domains

The accepted v1 semantic contract is carried forward exactly: finite positive safe-integer limits, the
closed digest-pinned OCI image grammar, `DOCKER_PREVIEW`, loopback management, `DENY_ALL` egress and the
required guest hardening flags. Top-level key order is:

```json
{"adapter_kind":"DOCKER_PREVIEW","base_image_digest":"<64 hex>","configured_image_reference":"<closed OCI reference>","guest_contract":{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true},"network_policy":{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"},"resource_limits":{"command_duration_ms":<u64>,"cpu_millis":<u64>,"memory_bytes":<u64>,"output_bytes_max":<u64>,"pids_max":<u64>,"turn_duration_ms":<u64>,"workspace_bytes_max":<u64>,"workspace_files_max":<u64>},"schema_version":1}
```

The nested key order and minimal UTF-8 encoding are the exact order already independently reproduced in
the predecessor goldens. Component digests use their existing domain strings and the profile digest uses
`SHA256(ASCII("agent-platform/sandbox-profile/v1") || 0x00 || canonicalProfileBytes)`. All retained input
bytes are parsed, semantically reconstructed, re-encoded and compared byte-for-byte before returning.

### 3.3 Literal parent SQL

The P owner contributes the following exact table body and trigger names. The surrounding initializer owns
only statement sequencing; it must not copy or reconstruct this SQL.

```sql
CREATE TABLE platform_sandbox_profiles (
  sandbox_profile_id TEXT COLLATE BINARY PRIMARY KEY
    CHECK (typeof(sandbox_profile_id) = 'text'
      AND length(CAST(sandbox_profile_id AS BLOB)) = 68
      AND instr(sandbox_profile_id, char(0)) = 0
      AND substr(sandbox_profile_id, 1, 4) = 'sbp_'
      AND substr(sandbox_profile_id, 5) NOT GLOB '*[^0-9a-f]*'),
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(sandbox_profile_digest) = 'text'
      AND length(CAST(sandbox_profile_digest AS BLOB)) = 64
      AND instr(sandbox_profile_digest, char(0)) = 0
      AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*'),
  adapter_kind TEXT COLLATE BINARY NOT NULL CHECK (adapter_kind = 'DOCKER_PREVIEW'),
  configured_image_reference TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(configured_image_reference) = 'text'
      AND length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 327
      AND instr(configured_image_reference, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(base_image_digest) = 'text'
      AND length(CAST(base_image_digest AS BLOB)) = 64
      AND instr(base_image_digest, char(0)) = 0
      AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  resource_limits_digest TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(resource_limits_digest) = 'text'
      AND length(CAST(resource_limits_digest AS BLOB)) = 64
      AND instr(resource_limits_digest, char(0)) = 0
      AND resource_limits_digest NOT GLOB '*[^0-9a-f]*'),
  network_policy_digest TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(network_policy_digest) = 'text'
      AND length(CAST(network_policy_digest AS BLOB)) = 64
      AND instr(network_policy_digest, char(0)) = 0
      AND network_policy_digest NOT GLOB '*[^0-9a-f]*'),
  guest_contract_digest TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(guest_contract_digest) = 'text'
      AND length(CAST(guest_contract_digest AS BLOB)) = 64
      AND instr(guest_contract_digest, char(0)) = 0
      AND guest_contract_digest NOT GLOB '*[^0-9a-f]*'),
  canonical_profile_bytes BLOB NOT NULL
    CHECK (typeof(canonical_profile_bytes) = 'blob'
      AND length(canonical_profile_bytes) BETWEEN 1 AND 8192),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(created_by_service_principal_id) = 'text'
      AND length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024
      AND instr(created_by_service_principal_id, char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(created_trace_id) = 'text'
      AND length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024
      AND instr(created_trace_id, char(0)) = 0),
  created_reason TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(created_reason) = 'text'
      AND length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024
      AND instr(created_reason, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (sandbox_profile_id, sandbox_profile_digest),
  CHECK (sandbox_profile_id = 'sbp_' || sandbox_profile_digest),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id)
) STRICT;
```

The exact P-owned trigger set is `platform_sandbox_profile_singleton_birth`,
`platform_sandbox_profile_immutable`, and `platform_sandbox_profile_retained`. They reject second profile
birth, every UPDATE, every DELETE, and every `REPLACE`/conflict-update path. The A-owned singleton fragment
adds `platform_authority_sandbox_profile_selector_immutable` and its reverse exact-parent guard, because
the selector columns belong to A's complete `platform_authority_state` table. The profile is inserted before
the singleton selector in the same outer transaction. No profile rotation or dormant second row is
implemented.

## 4. P_MODEL exact postimage

### 4.1 Canonical source and API

```ts
export type CanonicalFinalV12ModelEffort = "low" | "medium" | "high";

type CanonicalFinalV12ModelSource = Readonly<{
  readonly provider: "crs";
  readonly api: "openai-responses";
  readonly baseUrl: string;
  readonly modelId: string;
  readonly effort: CanonicalFinalV12ModelEffort;
  readonly reasoning: true;
  readonly input: readonly ["text"];
  readonly contextWindow: 400_000;
  readonly maxTokens: 128_000;
}>;

declare const modelProfileBrand: unique symbol;
export interface CanonicalFinalV12ModelProfile {
  readonly source: CanonicalFinalV12ModelSource;
  readonly canonicalBytes: Buffer;
  readonly profileDigest: string & { readonly __bareSha256Digest: unique symbol };
  readonly [modelProfileBrand]: true;
}

function createCanonicalFinalV12ModelProfile(
  source: CanonicalFinalV12ModelSource,
): CanonicalFinalV12ModelProfile;

export function parseCanonicalFinalV12ModelProfile(
  retainedBytes: Uint8Array,
): CanonicalFinalV12ModelProfile;

export interface FinalV12CredentialBrokerV1<C> {
  readonly credentialFor: (profile: CanonicalFinalV12ModelProfile) => Promise<C>;
}

export function createModelClientFromFinalV12Profile<C>(
  profile: CanonicalFinalV12ModelProfile,
  broker: FinalV12CredentialBrokerV1<C>,
): Promise<FinalV12ModelClientCapability<C>>;

type FinalV12ModelClientCapability<C> = Readonly<{
  readonly complete: (input: readonly string[], credential: C) => Promise<Readonly<{ readonly text: string }>>;
}>;
```

`FinalV12ModelClientCapability` is factory-private except for the narrow completion/streaming methods
needed by the Runtime. The profile and source types carry a module-private `unique symbol` brand; the
factory additionally stores the exact object in a module-private `WeakSet` and rejects any object not
minted by the trusted loader. The loader reads deployment facts once, freezes them, calls the private
constructor, and passes that same object to the broker and client. A structurally similar object, a
digest-only lookup, a second environment read, or a caller-supplied provider/API cannot satisfy the factory.
Credentials never enter `canonicalBytes`, the digest, SQLite, logs, or the sandbox.

### 4.2 Canonical fields, URL and digest

The canonical source has exactly the nine fields below. `profileId` is deliberately absent and cannot be
reintroduced as a selector or Turn authority. The emitted key order is:

```json
{"api":"openai-responses","base_url":"https://relay.example.test/openai/v1","context_window":400000,"effort":"high","input":["text"],"max_tokens":128000,"model_id":"gpt-5.6-sol","provider":"crs","reasoning":true}
```

The URL parser accepts only `https:`; rejects credentials, query, fragment, IP literals, empty host,
control characters, unpaired surrogates, dot segments, default-port spellings, and percent escapes that
would be normalized; and requires the WHATWG serialized URL to equal the input spelling exactly. Host
labels are lowercase DNS labels of at most 63 bytes and the complete host is at most 253 bytes, with an
optional canonical decimal port. `modelId` is
trimmed non-empty well-formed UTF-8 text at most 256 bytes. Canonical bytes are minimal UTF-8 JSON,
maximum 8,192 bytes, with no extra/missing/duplicate fields. The digest is
`SHA256(ASCII("agent-platform/deployment-model-profile/v2") || 0x00 || canonicalBytes)` as bare lowercase
hex. Parsing is fatal UTF-8, exact schema validation, re-encoding and byte comparison.

### 4.3 Literal model parent

The P model owner contributes one immutable parent table. The physical singleton column
`platform_authority_state.model_profile_digest` is declared by the later A/global owner, but its value is
derived only from this P profile and has an immediate direct FK to this parent.

```sql
CREATE TABLE platform_authority_state_model_profile (
  model_profile_digest TEXT COLLATE BINARY PRIMARY KEY
    CHECK (typeof(model_profile_digest) = 'text'
      AND length(CAST(model_profile_digest AS BLOB)) = 64
      AND instr(model_profile_digest, char(0)) = 0
      AND model_profile_digest NOT GLOB '*[^0-9a-f]*'),
  canonical_model_profile_bytes BLOB NOT NULL
    CHECK (typeof(canonical_model_profile_bytes) = 'blob'
      AND length(canonical_model_profile_bytes) BETWEEN 1 AND 8192),
  provider TEXT COLLATE BINARY NOT NULL CHECK (provider = 'crs'),
  api TEXT COLLATE BINARY NOT NULL CHECK (api = 'openai-responses'),
  base_url TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(base_url) = 'text'
      AND length(CAST(base_url AS BLOB)) BETWEEN 1 AND 2048
      AND instr(base_url, char(0)) = 0),
  model_id TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(model_id) = 'text'
      AND length(CAST(model_id AS BLOB)) BETWEEN 1 AND 256
      AND instr(model_id, char(0)) = 0),
  effort TEXT COLLATE BINARY NOT NULL CHECK (effort IN ('low', 'medium', 'high')),
  reasoning INTEGER NOT NULL CHECK (reasoning = 1),
  input_kind TEXT COLLATE BINARY NOT NULL CHECK (input_kind = 'text'),
  context_window INTEGER NOT NULL CHECK (context_window = 400000),
  max_tokens INTEGER NOT NULL CHECK (max_tokens = 128000),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(created_by_service_principal_id) = 'text'
      AND length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024
      AND instr(created_by_service_principal_id, char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(created_trace_id) = 'text'
      AND length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024
      AND instr(created_trace_id, char(0)) = 0),
  created_reason TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(created_reason) = 'text'
      AND length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024
      AND instr(created_reason, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id)
) STRICT;
```

The parent has exactly three P-owned triggers: `platform_authority_state_model_profile_singleton_birth`,
`platform_authority_state_model_profile_immutable`, and `platform_authority_state_model_profile_retained`.
They enforce one row, reject every UPDATE/DELETE and every PRIMARY/UNIQUE conflict replacement. Provider,
API, URL, model, effort and fixed capability columns are reconstructed from the canonical bytes on every read;
they are projections, never an alternate authority. `reasoning` is stored as INTEGER `1` and `input_kind` as
the literal `text` solely to keep SQLite's physical projection closed. There is exactly one row in a fresh
deployment and no rotation or selector table. A test-only source factory may use an in-memory profile, but it
is not compiled or exported by the production composition root.

## 5. A_LOCAL exact v4 postimage

### 5.1 Codec and envelope

`CanonicalBindingV4` owns the accepted Decision-#45 v4 schema. The payload has exactly the live-spec key
order and fields: `configured_image_reference`, `daemon_container_port`, `document_version`,
`fleet_owner`, `full_image_identity`, `immutable_product_set_digest`, `product_members`, `scope_id`.
`document_version` is literal `4`; `daemon_container_port` is literal `9090`; `binding_id` and
`binding_digest` are absent from the payload and derived from its exact SHA-256 bytes. The member field is
`configuration_digest` (never V3 `config_digest`). The envelope has exactly
`binding_digest`, `binding_id`, `document_version`, `payload_base64` in that order.

The complete emitted payload grammar is the following minimal UTF-8 JSON (the ellipses denote values, not
optional keys):

```json
{"configured_image_reference":"<1..1024 UTF-8 bytes, no NUL>","daemon_container_port":9090,"document_version":4,"fleet_owner":"<32 lowercase hex>","full_image_identity":"sha256:<64 lowercase hex>","immutable_product_set_digest":"sha256:<64 lowercase hex>","product_members":[{"agent_id":"agt_<22 base64url characters>","agent_key":"<lowercase key>","assets":[{"asset_digest":"sha256:<64 lowercase hex>","asset_kind":"TOOL_MANIFEST","asset_ordinal":0,"asset_version_id":"tmv_<22 base64url characters>"}],"config_version":1,"configuration_digest":"sha256:<64 lowercase hex>","daemon_port":1024,"org_id":"<1..1024 UTF-8 bytes, no NUL>","resolved_bundle_digest":"sha256:<64 lowercase hex>","session_id":"ses_<22 base64url characters>","session_key":"<lowercase key>","slot_id":"<lowercase key>","slot_ordinal":0,"web_port":1025}],"scope_id":"<same 32 lowercase hex as fleet_owner>"}
```

The payload is bounded to 8 MiB and the envelope to 12 MiB before parsing. Objects are plain dense JSON
records; arrays contain 1..10,000 members and at most 10,000 assets per member. `slot_ordinal` equals the
member index; ports are integers in `1024..65535` and unique fleet-wide; asset order is declared ordinal
order with all `TOOL_MANIFEST` entries before all `SKILL` entries. Members with the same `(org_id, agent_id)`
must have identical current Configuration C and asset arrays. Canonical encoding is RFC-8785-compatible for
this integer-only schema: shortest decimal integers, exact key order above, canonical padded RFC-4648 base64,
no BOM/whitespace/trailing LF, and fatal UTF-8. The parser re-encodes and compares both payload and envelope.

```ts
declare const bindingBrand: unique symbol;
export interface CanonicalBindingV4 {
  readonly documentVersion: 4;
  readonly payload: Readonly<DeploymentBindingV4Payload>;
  readonly bindingId: `bdg_${string}`;
  readonly bindingDigest: `sha256:${string}`;
  readonly payloadBytes: Buffer;
  readonly envelopeBytes: Buffer;
  readonly [bindingBrand]: true;
}

export function createCanonicalBindingV4(
  payload: DeploymentBindingV4Payload,
): CanonicalBindingV4;

export function parseCanonicalBindingV4Envelope(
  envelopeBytes: Uint8Array,
): CanonicalBindingV4;

export function fullToBareSha256V4(value: `sha256:${string}`): string & {
  readonly __bareSha256Digest: unique symbol;
};

export function bareToFullSha256V4(value: string & {
  readonly __bareSha256Digest: unique symbol;
}): `sha256:${string}`;

export type DeploymentBindingV4Asset = Readonly<{
  readonly asset_digest: `sha256:${string}`;
  readonly asset_kind: "TOOL_MANIFEST" | "SKILL";
  readonly asset_ordinal: number;
  readonly asset_version_id: string;
}>;
export type DeploymentBindingV4ProductMember = Readonly<{
  readonly agent_id: string; readonly agent_key: string; readonly assets: readonly DeploymentBindingV4Asset[];
  readonly config_version: number; readonly configuration_digest: `sha256:${string}`;
  readonly daemon_port: number; readonly org_id: string; readonly resolved_bundle_digest: `sha256:${string}`;
  readonly session_id: string; readonly session_key: string; readonly slot_id: string;
  readonly slot_ordinal: number; readonly web_port: number;
}>;
export type DeploymentBindingV4Payload = Readonly<{
  readonly configured_image_reference: string; readonly daemon_container_port: 9090;
  readonly document_version: 4; readonly fleet_owner: string; readonly full_image_identity: `sha256:${string}`;
  readonly immutable_product_set_digest: `sha256:${string}`;
  readonly product_members: readonly DeploymentBindingV4ProductMember[]; readonly scope_id: string;
}>;
export type EmptyBindingPointerV4 = Readonly<{ readonly bindingId: null; readonly bindingDigest: null; readonly publicationEpoch: null }>;
export type ActiveBindingPointerV4 = Readonly<{ readonly bindingId: `bdg_${string}`; readonly bindingDigest: `sha256:${string}`; readonly publicationEpoch: number }>;
export type BindingAttributionV4 = Readonly<{ readonly servicePrincipalId: string; readonly traceId: string; readonly reason: string }>;
export type BindingPublicationResultV4 = Readonly<{ readonly outcome: "PUBLISHED" | "ALREADY_ACTIVE"; readonly activePointer: ActiveBindingPointerV4 }>;
export type FilePublicationResultV4 = Readonly<{ readonly outcome: "INSTALLED" | "ALREADY_PRESENT" }>;
declare const repairPermitBrand: unique symbol;
type FileRepairPermitV4 = Readonly<{ readonly [repairPermitBrand]: true }>;
type FileRepairActionV4 = Readonly<{ readonly expectedBinding: CanonicalBindingV4 }>;
type FileRepairResultV4 = Readonly<{ readonly outcome: "REPAIRED" | "ALREADY_EXACT" }>;
```

The codec rejects V3/V2 versions, aliases, caller ids/digests, noncanonical JSON/base64, duplicate or
reordered keys, sparse arrays, accessors/proxies, malformed UTF-8, over-bound payloads, mismatched member
ordinals, wrong current R/P parent facts and every derived projection mismatch. Every returned byte is
copied. `immutable_product_set_digest` hashes the exact member-array bytes; `binding_digest` hashes the
complete payload bytes. All v4 digest fields are full `sha256:<64 lowercase hex>` strings. No compatibility
reader, migration, dual write or fallback exists.

`fullToBareSha256V4` and `bareToFullSha256V4` are the one shared strict converter for every v4
full-digest/Registry bare-digest boundary. They validate the entire string, strip or add exactly one
lowercase `sha256:` prefix, reject embedded NUL/whitespace/uppercase/alternate encodings, and are the only
functions permitted to compare v4 fields with R's Configuration C, Asset or Session parents.

### 5.2 A-local owner split and capability signatures

The physical owner split is fixed to these modules:

```text
deployment-binding-v4.ts
  CanonicalBindingV4; pure v4 payload/envelope codec; no DatabaseSync/fs imports
deployment-binding-authority-v12.ts
  A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT; child-first/parent-last DB publication; no fs imports;
  replaces the historical V3 authority owner in the fresh-only production graph
deployment-binding-file-v4.ts
  ALocalFilePublicationPortV1; exact inactive-file install/read/verify only; no SQLite imports
deployment-binding-repair-v4.ts
  ALocalRepairProvenancePortV1; closure-private single-use permit and file repair dispatch only
```

The database port is not exported from the package root and has exactly these capabilities:

```ts
interface ALocalDatabasePublicationPortV1 {
  readonly beginBindingPublication: (input: {
    readonly binding: CanonicalBindingV4;
    readonly expectedPointer: EmptyBindingPointerV4 | ActiveBindingPointerV4;
    readonly attribution: BindingAttributionV4;
  }) => BindingPublicationResultV4;
  readonly readCompleteBinding: (bindingId: `bdg_${string}`) => CanonicalBindingV4;
  readonly close: () => void;
}
```

It owns one writer connection obtained by the later B1 composition, never opens a path, never accepts
SQL, never returns a raw handle, and maps operational failures to closed error codes. The file port is
separate and exactly:

```ts
interface ALocalFilePublicationPortV1 {
  readonly installExact: (binding: CanonicalBindingV4) => FilePublicationResultV4;
  readonly readAndVerifyExact: (binding: CanonicalBindingV4) => void;
}
```

It derives/validates one owner-only `bindings/<binding_id>.v4.json` path from the binding id (the caller
cannot supply a path), uses no-follow secure directory
and file checks, exclusive temporary creation, file and directory fsync, and atomic no-replace install.
The exact file is an inactive cache until the DB commit. It cannot open SQLite, choose a pointer, or mint
repair authority.

The repair port is closure-private and exactly one-use:

```ts
interface ALocalRepairProvenancePortV1 {
  readonly acceptFileRepair: (permit: FileRepairPermitV4, action: FileRepairActionV4) => FileRepairResultV4;
}
```

Only the A-local factory can mint `FileRepairPermitV4`; the permit contains an unforgeable private brand,
the exact binding digest/path, and a single consumed state. Acceptance checks object identity, path and
bytes, flips the permit before dispatch, and allows one retry only when failure occurs before filesystem
dispatch. It cannot insert `local_workspace_restore_operations`, advance deployment epoch, fence a handle,
classify unknown commit, or call B1.

The Stage-3 implementation owner gate must prove the replacement closure in one graph: no final production
import reaches `deployment-model-profile.ts`, `deployment-binding-v3.ts`, or the historical V3 branches in
`deployment-binding-authority-v12.ts`/its schema. Those predecessor files are removed from the fresh-only
production source set together with their old tests or are retained only as explicitly excluded rejected
corpus; they are never re-exported, dual-read, migrated, aliased or accepted by a v4 path. The owner gate
must enumerate direct importers and roots so the RED for a live predecessor importer is falsifiable.

### 5.3 Literal A-local schema fragment

The A-local fragment owns the complete fresh-v12 declarations below and no Package-B table. It replaces
the historical V3 declaration; it is not installed beside it.

```sql
CREATE TABLE fleet_deployment_binding_members (
  binding_id TEXT COLLATE BINARY NOT NULL,
  binding_digest TEXT COLLATE BINARY NOT NULL
    CHECK (typeof(binding_digest) = 'text' AND length(CAST(binding_digest AS BLOB)) = 71
      AND instr(binding_digest, char(0)) = 0 AND substr(binding_digest, 1, 7) = 'sha256:'
      AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
  publication_epoch INTEGER NOT NULL CHECK (publication_epoch > 0),
  member_ordinal INTEGER NOT NULL CHECK (member_ordinal >= 0),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(org_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(org_id, char(0)) = 0),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(agent_id AS BLOB)) = 26
    AND substr(agent_id, 1, 4) = 'agt_' AND instr(agent_id, char(0)) = 0),
  agent_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(agent_key AS BLOB)) BETWEEN 1 AND 16),
  session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(session_id AS BLOB)) = 26
    AND substr(session_id, 1, 4) = 'ses_' AND instr(session_id, char(0)) = 0),
  session_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(session_key AS BLOB)) BETWEEN 1 AND 16),
  slot_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(slot_id AS BLOB)) BETWEEN 1 AND 16),
  slot_ordinal INTEGER NOT NULL CHECK (slot_ordinal >= 0),
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64
    AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 71
    AND instr(resolved_bundle_digest, char(0)) = 0 AND substr(resolved_bundle_digest, 1, 7) = 'sha256:'
    AND substr(resolved_bundle_digest, 8) NOT GLOB '*[^0-9a-f]*'),
  daemon_port INTEGER NOT NULL CHECK (daemon_port BETWEEN 1024 AND 65535),
  web_port INTEGER NOT NULL CHECK (web_port BETWEEN 1024 AND 65535),
  asset_count INTEGER NOT NULL CHECK (asset_count BETWEEN 0 AND 10000),
  assets_canonical_bytes BLOB NOT NULL CHECK (length(assets_canonical_bytes) BETWEEN 2 AND 8388608),
  PRIMARY KEY (binding_id, binding_digest, publication_epoch, member_ordinal),
  UNIQUE (binding_id, binding_digest, publication_epoch, slot_ordinal),
  UNIQUE (binding_id, binding_digest, publication_epoch, org_id, agent_id, session_id),
  FOREIGN KEY (binding_id, binding_digest, publication_epoch)
    REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version,
      configuration_digest, resolved_bundle_digest)
) STRICT, WITHOUT ROWID;

CREATE TABLE fleet_deployment_bindings (
  binding_id TEXT COLLATE BINARY PRIMARY KEY
    CHECK (typeof(binding_id) = 'text' AND length(CAST(binding_id AS BLOB)) = 68
      AND instr(binding_id, char(0)) = 0 AND substr(binding_id, 1, 4) = 'bdg_'
      AND substr(binding_id, 5) NOT GLOB '*[^0-9a-f]*'),
  scope_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(scope_id AS BLOB)) = 32
    AND instr(scope_id, char(0)) = 0 AND scope_id NOT GLOB '*[^0-9a-f]*'),
  fleet_owner TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(fleet_owner AS BLOB)) = 32
    AND instr(fleet_owner, char(0)) = 0 AND fleet_owner NOT GLOB '*[^0-9a-f]*'),
  document_version INTEGER NOT NULL CHECK (document_version = 4),
  canonical_payload_bytes BLOB NOT NULL CHECK (length(canonical_payload_bytes) BETWEEN 1 AND 8388608),
  binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(binding_digest AS BLOB)) = 71
    AND instr(binding_digest, char(0)) = 0 AND substr(binding_digest, 1, 7) = 'sha256:'
    AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
  canonical_envelope_bytes BLOB NOT NULL CHECK (length(canonical_envelope_bytes) BETWEEN 1 AND 12582912),
  configured_image_reference TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 1024
    AND instr(configured_image_reference, char(0)) = 0),
  full_image_identity TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(full_image_identity AS BLOB)) = 71
    AND instr(full_image_identity, char(0)) = 0 AND substr(full_image_identity, 1, 7) = 'sha256:'
    AND substr(full_image_identity, 8) NOT GLOB '*[^0-9a-f]*'),
  immutable_product_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_product_set_digest AS BLOB)) = 71
    AND instr(immutable_product_set_digest, char(0)) = 0 AND substr(immutable_product_set_digest, 1, 7) = 'sha256:'
    AND substr(immutable_product_set_digest, 8) NOT GLOB '*[^0-9a-f]*'),
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count BETWEEN 1 AND 10000),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(created_by_service_principal_id, char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(created_trace_id, char(0)) = 0),
  created_reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024
    AND instr(created_reason, char(0)) = 0),
  created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0),
  publication_epoch INTEGER NOT NULL UNIQUE CHECK (publication_epoch > 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (binding_id, binding_digest),
  UNIQUE (binding_id, binding_digest, publication_epoch),
  CHECK (scope_id = fleet_owner),
  CHECK (substr(binding_id, 5) = substr(binding_digest, 8)),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT;

CREATE TABLE local_workspace_restore_operations (
  restore_operation_id TEXT COLLATE BINARY PRIMARY KEY CHECK (length(CAST(restore_operation_id AS BLOB)) = 36
    AND instr(restore_operation_id, char(0)) = 0 AND restore_operation_id GLOB
      '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
  canonical_backup_root TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_backup_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_backup_root, char(0)) = 0),
  canonical_target_root TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_target_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_target_root, char(0)) = 0),
  canonical_fleet_spec_path TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_fleet_spec_path AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_fleet_spec_path, char(0)) = 0),
  limits_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(limits_digest AS BLOB)) = 71 AND instr(limits_digest, char(0)) = 0 AND substr(limits_digest, 1, 7) = 'sha256:' AND substr(limits_digest, 8) NOT GLOB '*[^0-9a-f]*'),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 71 AND instr(immutable_input_digest, char(0)) = 0 AND substr(immutable_input_digest, 1, 7) = 'sha256:' AND substr(immutable_input_digest, 8) NOT GLOB '*[^0-9a-f]*'),
  expected_deployment_epoch INTEGER NOT NULL CHECK (expected_deployment_epoch > 0 AND expected_deployment_epoch < 9223372036854775807),
  claimed_deployment_epoch INTEGER NOT NULL CHECK (claimed_deployment_epoch = expected_deployment_epoch + 1),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (expected_deployment_epoch),
  FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT;

CREATE TABLE platform_authority_state (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
  model_profile_digest TEXT COLLATE BINARY NOT NULL,
  active_sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  active_sandbox_profile_digest TEXT COLLATE BINARY NOT NULL,
  active_binding_id TEXT COLLATE BINARY,
  active_binding_digest TEXT COLLATE BINARY
    CHECK (active_binding_digest IS NULL OR (length(CAST(active_binding_digest AS BLOB)) = 71
      AND instr(active_binding_digest, char(0)) = 0 AND substr(active_binding_digest, 1, 7) = 'sha256:'
      AND substr(active_binding_digest, 8) NOT GLOB '*[^0-9a-f]*')),
  active_binding_publication_epoch INTEGER CHECK (active_binding_publication_epoch IS NULL OR active_binding_publication_epoch > 0),
  next_binding_publication_epoch INTEGER NOT NULL DEFAULT 1 CHECK (next_binding_publication_epoch > 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  CHECK ((active_binding_id IS NULL AND active_binding_digest IS NULL AND active_binding_publication_epoch IS NULL)
    OR (active_binding_id IS NOT NULL AND active_binding_digest IS NOT NULL AND active_binding_publication_epoch IS NOT NULL)),
  CHECK (next_binding_publication_epoch > COALESCE(active_binding_publication_epoch, 0)),
  FOREIGN KEY (model_profile_digest) REFERENCES platform_authority_state_model_profile(model_profile_digest),
  FOREIGN KEY (active_sandbox_profile_id, active_sandbox_profile_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest),
  FOREIGN KEY (active_binding_id, active_binding_digest, active_binding_publication_epoch)
    REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
) STRICT;
```

`fleet_deployment_binding_members` is a derived projection with immediate exact FKs to Session and sealed
Configuration C, contiguous `member_ordinal`, exact placement/port fields and full asset ordinals/digests.
Its only writer receives `CanonicalBindingV4`; a projection-only insert is rejected. The parent row is
inserted last only after the owner performs the exact two-way byte/projection comparison; the trigger below
also checks declared count and the dense ordinal/unique projection. Parent, member, pointer and restore rows are immutable,
retained and protected across every PRIMARY/UNIQUE conflict domain. The singleton pointer is all-null or
all-non-null and references `(binding_id, binding_digest, publication_epoch)` exactly.

The exact A-owned trigger inventory is `fleet_deployment_binding_members_no_replace`,
`fleet_deployment_binding_members_immutable`, `fleet_deployment_binding_members_retained`,
`fleet_deployment_bindings_no_replace`, `fleet_deployment_bindings_immutable`,
`fleet_deployment_bindings_retained`, `fleet_deployment_bindings_members_complete`,
`local_workspace_restore_operation_initial_state`, `local_workspace_restore_operation_immutable`,
`local_workspace_restore_operation_retained`, and `local_workspace_restore_operation_epoch_cas`.
The last trigger performs the sole guarded `claimed = expected + 1` edge against the singleton; B1 owns the
surrounding restore transaction, attribution, epoch fencing, unknown-commit classification and completed
DB+file reopen. A owns no Package-B trigger or full restore orchestration.

The trigger bodies are literal and fail closed (the implementation may only spell-identically normalize
whitespace):

```sql
CREATE TRIGGER fleet_deployment_binding_members_no_replace BEFORE INSERT ON fleet_deployment_binding_members
WHEN EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND member_ordinal = NEW.member_ordinal)
  OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND slot_ordinal = NEW.slot_ordinal)
BEGIN SELECT RAISE(ABORT, 'binding member replacement is forbidden'); END;
CREATE TRIGGER fleet_deployment_binding_members_immutable BEFORE UPDATE ON fleet_deployment_binding_members
BEGIN SELECT RAISE(ABORT, 'binding member is immutable'); END;
CREATE TRIGGER fleet_deployment_binding_members_retained BEFORE DELETE ON fleet_deployment_binding_members
BEGIN SELECT RAISE(ABORT, 'binding member is retained'); END;
CREATE TRIGGER fleet_deployment_bindings_no_replace BEFORE INSERT ON fleet_deployment_bindings
WHEN EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id)
  OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest)
  OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE publication_epoch = NEW.publication_epoch)
BEGIN SELECT RAISE(ABORT, 'binding replacement is forbidden'); END;
CREATE TRIGGER fleet_deployment_bindings_immutable BEFORE UPDATE ON fleet_deployment_bindings
BEGIN SELECT RAISE(ABORT, 'binding is immutable'); END;
CREATE TRIGGER fleet_deployment_bindings_retained BEFORE DELETE ON fleet_deployment_bindings
BEGIN SELECT RAISE(ABORT, 'binding is retained'); END;
CREATE TRIGGER fleet_deployment_bindings_members_complete AFTER INSERT ON fleet_deployment_bindings
WHEN (SELECT count(*) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> NEW.declared_member_count
  OR (SELECT coalesce(min(member_ordinal), -1) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> 0
  OR (SELECT coalesce(max(member_ordinal), -1) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> NEW.declared_member_count - 1
BEGIN SELECT RAISE(ABORT, 'binding member projection is incomplete'); END;
CREATE TRIGGER local_workspace_restore_operation_initial_state BEFORE INSERT ON local_workspace_restore_operations
WHEN NEW.claimed_deployment_epoch <> NEW.expected_deployment_epoch + 1
BEGIN SELECT RAISE(ABORT, 'restore epoch edge is invalid'); END;
CREATE TRIGGER local_workspace_restore_operation_immutable BEFORE UPDATE ON local_workspace_restore_operations
BEGIN SELECT RAISE(ABORT, 'restore operation is immutable'); END;
CREATE TRIGGER local_workspace_restore_operation_retained BEFORE DELETE ON local_workspace_restore_operations
BEGIN SELECT RAISE(ABORT, 'restore operation is retained'); END;
CREATE TRIGGER local_workspace_restore_operation_epoch_cas AFTER INSERT ON local_workspace_restore_operations
BEGIN
  UPDATE platform_authority_state SET deployment_epoch = NEW.claimed_deployment_epoch, updated_at_ms = NEW.created_at_ms
    WHERE singleton = 1 AND deployment_epoch = NEW.expected_deployment_epoch;
  SELECT CASE WHEN changes() <> 1 THEN RAISE(ABORT, 'restore deployment epoch CAS lost') END;
END;
CREATE TRIGGER platform_authority_sandbox_profile_selector_immutable
BEFORE UPDATE OF active_sandbox_profile_id, active_sandbox_profile_digest ON platform_authority_state
WHEN OLD.active_sandbox_profile_id IS NOT NEW.active_sandbox_profile_id
  OR OLD.active_sandbox_profile_digest IS NOT NEW.active_sandbox_profile_digest
BEGIN SELECT RAISE(ABORT, 'sandbox profile selector is immutable'); END;
```

The model-parent trigger bodies are the same immutable/retained/no-replace form with the model-parent
table/name substituted. P's profile and model rows are inserted before the singleton and are then immutable;
the singleton selector and model digest are validated by the A fragment under the same outer transaction.

### 5.4 Publication and recovery order

The only permitted fresh publication sequence is:

1. validate P/R parents and build one `CanonicalBindingV4` in memory;
2. install or exact-reuse the owner-only v4 envelope file;
3. under one writer transaction, insert derived members child-first;
4. insert the immutable binding parent last and prove two-way member sealing;
5. publish the singleton pointer and publication epoch in the same guarded commit.

Any file-only state is inactive and retryable only after revalidating the observed empty singleton. A
parent/member/pointer subset, byte-different file, missing file behind committed authority, stale pointer,
or unknown DB outcome is fatal to A-local and is classified by B1's later restore protocol. No external
filesystem call occurs inside the DB transaction.

## 6. Isolation and non-escalation proof obligations

The intended RED suite must fail before implementation on each of these conditions, then the smallest
fresh-only GREEN must prove the corrected boundary:

1. P model object and model client are built from different sources or a digest-only lookup;
2. caller supplies provider/API/model/base URL, profile id, image, selector or credential scope;
3. retained P/A bytes are mutated after construction or contain a hidden/accessor/proxy field;
4. V3/V2 binding, alias, migration, fallback or `config_digest` enters the v4 parser;
5. file port opens SQLite, database port performs filesystem I/O, repair permit is forged/replayed/reentered,
   or a raw handle/SQL executor escapes;
6. member-only, parent-only, pointer-only, projection-only, second-profile or reactivation states commit;
7. file installation is treated as publication, a DB transaction performs filesystem I/O, or an unknown
   commit is guessed from a thrown error;
8. a P/A importer reaches B1/B2/B3, a historical codec remains in final production closure, or a second
   opener/provider/partial publisher is reachable.

The package must then close targeted, negative, dual-driver (where applicable), adjacent, aggregate,
typecheck, diff, one-`claude-opus-5` review and source-owner/root gates. Stage 3 receives no product,
initializer, opener, global classifier, Package-B or O12 credit from this packet alone.

## 7. Review and confirmation gate

The exact packet SHA-256 is derived only after this file and every literal postimage above are stable. Run
one read-only high-effort Claude Code review with the canonical CLI identifier `--model claude-opus-5` and
record the returned canonical model, session, findings and disposition. Do not run a Fable or a second
model/review pass. Ordinary documentation findings from that one pass may be repaired mechanically in this
packet before confirmation; the review receipt must preserve the reviewed pre-repair SHA and the exact
repair list, and must not claim that the post-repair bytes were re-reviewed.

After a clean review, stop for Boss's explicit whole-SHA confirmation. That confirmation is the only
authority to proceed to intended RED, smallest fresh-only GREEN, implementation, completion receipt and
Stage-3-to-Stage-4 handoff. Until then this document remains `[U]` research material and no implementation
byte may change.
