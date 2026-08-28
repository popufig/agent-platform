# Final-v12 P sandbox/model-profile independent golden and gap preparation

**Status:** `[U] RESEARCH-ONLY GAP PREPARATION — DO NOT IMPLEMENT.` This artifact independently reproduces
the current `sandbox-profile-v1` grammar, bytes, and content digests; records a diagnostic golden for the
current predecessor deployment-model profile; traces the current singleton/client/Turn flow; and enumerates
the still-missing decisions required before the two final-v12 P records can be realized. It is not an accepted
decision, implementation authority, schema annex, path selection, source-owner receipt, root catalog, shared
interface digest, initializer, opener, provider selection, lifecycle selection, or compatibility grant.

Snapshot: 2026-08-20. All paths below identify evidence read in this snapshot. A current path is not thereby
selected as a final owner path. The requested strings `CanonicalFinalV12SandboxProfile` and
`CanonicalFinalV12ModelProfile` are unresolved shared-record interface labels here, not permission to create
exports with those spellings.

## 1. Outcome

The narrow result is:

1. **Current sandbox canonicalization is independently reproducible.** A Node scratch grammar encoder with no
   repository imports reproduced the production golden's four bytes/digest boundaries, three positive
   profiles, and 36 negative or noncanonical cases. A second Ruby literal-byte/domain encoder reproduced S0's
   four boundaries and predecessor-model M0. A separate production-importing cross-check matched all three
   profile digests.
2. **That does not complete final P sandbox ownership.** The current codec is concrete, but the final physical
   owner/export/API, `platform_sandbox_profiles` literal DDL, guards, attribution parents, singleton-owner
   split, provider boundary, importer closure, and final owner source are not selected.
3. **The current deployment-model profile is predecessor evidence only.** Its current bytes and digest can be
   independently reproduced, but its `profileId`, CRS/OpenAI-Responses literals, WHATWG URL normalization,
   public structural object, environment loader, and digest domain have not been accepted as the final model
   codec.
4. **The current product root has a useful one-call flow but not an authority-closed one.** `web.ts` loads one
   profile and passes it to `createRelayFleetModels`; however, the server accepts three public structural
   fields independently and checks only `model.id === modelProfile.modelId`. The historical authority writer
   still accepts caller-supplied profile id/digest. There is no implemented singleton-derived, same-validated-
   value, factory-proven client/authority bridge.
5. **No final choice is made here.** In particular, this artifact does not choose final paths, source bytes or
   hashes, root/shared hashes, DDL/guard SQL, model field set, provider/API, credential adapter, public/private
   API, provisioning lifecycle, or any compatibility behavior.

## 2. Authority cutline

### 2.1 Already accepted semantics

The following are inputs, not questions reopened by this artifact:

- One sealed deployment-owned model profile is outside Agent configuration. Runtime refuses missing/invalid
  source; every Turn records only its immutable digest; credentials remain outside the sandbox and canonical
  source. Fresh v12 has no profile id alternative or in-place model-profile rotation
  (`docs/decisions.md:1633-1645`).
- The model digest is the immutable byte-exact BINARY UNIQUE
  `platform_authority_state(singleton = 1).model_profile_digest`; initializer, completed reopen, operational
  opener, Runtime, and model client must agree on one validated canonical source. TURN has an immediate direct
  FK; ADMIN is null; there is no separate model selector, catalog row, alias, or compatibility path
  (`docs/specs/route-turn-authority.md:3237-3255`).
- Fresh publication inserts exactly one immutable deployment-owned sandbox profile before the singleton,
  selects it immutably, and exposes no rotation API. Its sole adapter is `DOCKER_PREVIEW`; the caller cannot
  choose image or confinement profile (`docs/decisions.md:2622-2635`).
- The sandbox seed supplies exactly a digest-pinned image and finite resource limits. Network/guest facts,
  four digests, and `sbp_<digest>` are derived; fresh attribution is separate; completed reopen recomputes and
  byte-compares with zero repair (`docs/decisions.md:2921-2935`).
- The shared-interface preparation assigns exactly two unresolved records to each P group:
  `P_PROFILE_CODEC`/`P_PROFILE_PARENT` and `P_MODEL_CODEC`/`P_MODEL_PARENT`. Their current labels are
  `CanonicalFinalV12SandboxProfile`, `platform_sandbox_profiles`,
  `CanonicalFinalV12ModelProfile`, and `platform_authority_state_model_profile`
  (`docs/research/final-v12-joint-source-owner-completion-preparation.md:306-313`). That research inventory
  does not select their source paths or source hashes.

### 2.2 Still explicitly unfrozen

The specification intentionally leaves literal `platform_authority_state` declaration SQL/order and the
model-parent UNIQUE conflict domain unfrozen (`docs/specs/route-turn-authority.md:2640-2662,3249-3255`). The
shared owner draft still marks both P groups `[A] BLOCKED` because their final owner paths, exports, and source
hashes are absent (`docs/research/final-v12-shared-interface-owner-gate-exact-draft.md:1291-1308`).
Those boundaries remain open here.

## 3. Independent-oracle method

The primary independent scratch oracle was executed from the repository root with Node `v24.15.0`. It
imported only `node:assert/strict`, `node:crypto`, and `node:net`; it imported no production module, test
fixture, production constant, research constant, or generated artifact. The script hard-coded and separately
implemented:

- exact seed/record key closure and positive-safe-integer validation;
- well-formed-Unicode and byte bounds;
- the registry/port/repository/digest-pinned image grammar;
- the four minimal JSON encoders in their declared key order;
- fatal UTF-8 decode, exact fixed-value validation, semantic reconstruction, and byte-for-byte canonical
  comparison; and
- `SHA-256(ASCII(domain) || 0x00 || exact_object_bytes)`.

It emitted no file. A second process imported the current production factories only after the independent
expected values existed and compared three sandbox digests plus two predecessor-model digests. This keeps the
oracle independent while still detecting transcription disagreement with current code.

A second scratch encoder used Ruby `Digest::SHA256`, separately assembled S0's resource, network, guest, and
profile strings plus M0's predecessor-model string from literals, and asserted all five byte lengths and
domain-separated digests. It imported no repository source. The Ruby check is a second byte/hash oracle; the
Node oracle remains the independently implemented grammar/rejection oracle.

## 4. Current `sandbox-profile-v1` canonical contract

This section independently verifies the current implementation against the already accepted final-v12
sandbox semantic and canonical-output contract. The semantic image/resource contract, canonical output key
order and minimal UTF-8 bytes, fixed network/guest values, four digest domains and formulas, bare digests,
and `sbp_` identity are not Boss choices. Section 9 leaves only the physical owner and implementation
surfaces that the accepted authority does not freeze.

### 4.1 Semantic input and image grammar

The semantic seed is one exact data record whose prototype is `Object.prototype` or `null`, with only:

```text
configuredImageReference
resourceLimits
```

`resourceLimits` is another such exact data record with these camel-case input keys:

```text
commandDurationMs
cpuMillis
memoryBytes
outputBytesMax
pidsMax
turnDurationMs
workspaceBytesMax
workspaceFilesMax
```

Every value is a number, positive, a JSON safe integer, and not `-0`. Missing/extra/symbol/accessor/
non-enumerable fields, arrays, class instances, and proxies reject in the current implementation.

The configured image spelling is exactly:

```text
<registry>[:<port>]/<repository>@sha256:<64 lowercase hex>
```

The image name before `@` is visible ASCII and at most 255 bytes. The registry is a lowercase DNS hostname of
at most 253 bytes. A single label requires an explicit port. Labels are 1..63 bytes and match
`[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?`. A port is canonical decimal `1..65535` without leading zero. Raw IPv4,
IPv4-shaped, and IPv6 literals reject. The repository is one or more slash-separated components matching
`[a-z0-9]+(?:(?:[._]|__|-+)[a-z0-9]+)*`. Tags, default/implicit registries, a second `@`, NUL, whitespace,
Unicode, empty/dot components, uppercase, and alternate digest spellings reject.

### 4.2 Exact object bytes and order

The resource-limit output keys are exactly, in order:

```text
command_duration_ms
cpu_millis
memory_bytes
output_bytes_max
pids_max
turn_duration_ms
workspace_bytes_max
workspace_files_max
```

The two invariant nested objects are exactly:

```json
{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"}
```

```json
{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true}
```

The profile emits exact minimal UTF-8 JSON in this order:

```text
adapter_kind
base_image_digest
configured_image_reference
guest_contract
network_policy
resource_limits
schema_version
```

The fixed values are `DOCKER_PREVIEW` and integer `1`. No insignificant whitespace, alternate escape,
exponent spelling, reordered key, duplicate key, or additional field is canonical. Retained bytes are accepted
only after fatal UTF-8 decode, semantic revalidation, reconstruction, and exact byte equality. The current
parser accepts a plain `Buffer` or plain `Uint8Array`, copies it, and bounds it to 1..8,192 bytes; whether that
container surface is the final API remains open.

The identities are:

```text
resource_limits_digest =
  SHA256(ASCII("agent-platform/sandbox-resource-limits/v1") || 0x00 || resource_limits_object_bytes)
network_policy_digest =
  SHA256(ASCII("agent-platform/sandbox-network-policy/v1") || 0x00 || network_policy_object_bytes)
guest_contract_digest =
  SHA256(ASCII("agent-platform/sandbox-guest-contract/v1") || 0x00 || guest_contract_object_bytes)
sandbox_profile_digest =
  SHA256(ASCII("agent-platform/sandbox-profile/v1") || 0x00 || canonical_profile_bytes)
sandbox_profile_id = "sbp_" || sandbox_profile_digest
```

All four stored digest strings are exactly 64 lowercase hexadecimal characters.

## 5. Independent sandbox goldens

### 5.1 S0 — production-fixture reproduction

Input:

```text
configured image = registry.example/agent-runtime@sha256:<64 "a" bytes>
limits = 30000, 1000, 536870912, 1048576, 256, 120000, 1073741824, 100000
         in section-4.1 input-key order
```

Exact resource bytes (202 UTF-8 bytes):

```json
{"command_duration_ms":30000,"cpu_millis":1000,"memory_bytes":536870912,"output_bytes_max":1048576,"pids_max":256,"turn_duration_ms":120000,"workspace_bytes_max":1073741824,"workspace_files_max":100000}
```

Exact profile bytes (753 UTF-8 bytes):

```json
{"adapter_kind":"DOCKER_PREVIEW","base_image_digest":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","configured_image_reference":"registry.example/agent-runtime@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","guest_contract":{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true},"network_policy":{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"},"resource_limits":{"command_duration_ms":30000,"cpu_millis":1000,"memory_bytes":536870912,"output_bytes_max":1048576,"pids_max":256,"turn_duration_ms":120000,"workspace_bytes_max":1073741824,"workspace_files_max":100000},"schema_version":1}
```

Exact lengths and digests:

| Object | UTF-8 bytes | Bare SHA-256 |
|---|---:|---|
| resource limits | 202 | `1b544dd94ca29402ad10beb8afb015177688dfece86c1d523a41a2d308792b5f` |
| network policy | 66 | `8703568d099dde1c4bb550e6995f2c6277f6e33ac5fdc0a1a067dd5ff67b6b73` |
| guest contract | 157 | `6ca63ecb5259c23b63236aa0f5a3761ab4e2d177892b4edd95d8954228e23d5f` |
| complete profile | 753 | `812acbb4e34c903dd773d900a572b9b914ff448ff3829a65828892d93424a0fc` |

Therefore the current S0 id is
`sbp_812acbb4e34c903dd773d900a572b9b914ff448ff3829a65828892d93424a0fc`.

### 5.2 Boundary goldens

`H253` below is exactly
`"a"*63 + "." + "b"*63 + "." + "c"*63 + "." + "d"*61`.

| ID | Exact differentiating input | Resource/profile bytes | Resource digest | Profile digest |
|---|---|---:|---|---|
| S1 | image `registry.example:65535/team/agent__runtime--v1.release@sha256:<64 b>`; S0 limits except `workspaceBytesMax = 9007199254740991` | 208 / 783 | `f049f5a1c3babda69b794893a35b9509896e2817d0b845621cfa4571ef23ef5c` | `9c7bdf5e91dc376e22138bba41d041bcc8e20450a389f4f33fc4165e6d82d1fb` |
| S2 | image `H253/r@sha256:<64 c>`; all eight limits `1`; image-name length exactly 255 | 160 / 936 | `8d797ffe99a98b419ee5ded8867b6055611837e79d1b5ca3c44d74833359d18d` | `32e2a36bd9ca6667086e3703afb9f745ee6216cf37e74b0718ab669af551eba7` |

S1 and S2 retain the same network and guest bytes/digests as S0. All three independently encoded profile
digests matched the current production factory in a separate five-vector cross-check.

### 5.3 Negative and canonicalization vectors

The scratch oracle rejected all 36 vectors below. `<a64>` means exactly 64 lowercase `a` characters.

| IDs | Mutation set | Expected disposition |
|---|---|---|
| N-I01..17 | no digest suffix; uppercase digest; single-label registry without port; raw IPv4; bracketed IPv6; uppercase hostname; hostname underscore; port `0`; port `01`; port `65536`; doubled repository slash; uppercase repository; repository tag before digest; 256-byte image name; second `@`; embedded NUL; unpaired UTF-16 surrogate | reject image before encoding |
| N-L01..10 | replace `pidsMax` with `0`, `-0`, `-1`, `1.5`, `9007199254740992`, `NaN`, `Infinity`, string `"1"`, `null`, or `1n` | reject resource limit before encoding |
| N-C01 | prefix one ASCII space to S0 bytes | reject exact-byte comparison |
| N-C02 | append LF to S0 bytes | reject exact-byte comparison |
| N-C03 | replace the first `r` in `registry` with JSON escape `\u0072` | semantic value equal; reject nonminimal escape |
| N-C04 | spell `command_duration_ms` as `3e4` | semantic integer equal; reject nonminimal number |
| N-C05 | duplicate `schema_version` with equal value | reject duplicate/noncanonical bytes |
| N-C06 | move `schema_version` to the first top-level position | reject key order |
| N-C07 | change asserted `base_image_digest` to `<b64>` while the configured image retains `<a64>` | reject derived-value mismatch |
| N-C08 | prepend UTF-8 BOM bytes `ef bb bf` | reject BOM before JSON acceptance |
| N-C09 | bytes `7b 22 c3 28 22 7d` | reject malformed UTF-8 |

The production suite additionally covers missing/extra fixed fields, wrong network/guest values, proxied or
accessor seeds, plain-byte-container restrictions, empty/oversized input, non-Distribution paths, and
defensive-copy behavior. These are current-code facts, not a substitute for final owner/DDL/provider tests.

## 6. Current deployment-model profile: diagnostic golden only

Nothing in this section selects final model-profile bytes, a final digest domain, a provider, or an API. It
exists to make the predecessor/final delta reviewable.

### 6.1 Current predecessor grammar

The current factory accepts exactly `profileId`, `baseUrl`, `modelId`, and `effort` by enumerable key name.
`profileId` matches `[A-Za-z0-9][A-Za-z0-9._-]{0,127}`. `modelId` is trimmed, nonempty, well-formed Unicode,
control-free, and at most 256 UTF-8 bytes. `baseUrl` is similarly clean and at most 2,048 bytes, then is parsed
and normalized by WHATWG `URL`; only HTTP(S) without credentials, query, or fragment survives. `effort` is
`low | medium | high`.

The current content keys are inserted in this order:

```text
api, baseUrl, contextWindow, effort, input, maxTokens, modelId, profileId, provider, reasoning
```

The derived values are currently `openai-responses`, `400000`, `["text"]`, `128000`, `crs`, and `true`. The
digest is currently:

```text
SHA256(ASCII("agent-platform/deployment-model-profile/v1") || 0x00 || JSON.stringify(content))
```

The factory returns a frozen object and frozen input tuple, but exposes neither retained canonical bytes nor
a retained-byte parser.

### 6.2 M0 current-only golden

Input:

```text
profileId = alpha-crs-gpt56-v1
baseUrl   = https://relay.example.test/openai/v1
modelId   = gpt-5.6-sol
effort    = high
```

Current exact JSON bytes (241 UTF-8 bytes):

```json
{"api":"openai-responses","baseUrl":"https://relay.example.test/openai/v1","contextWindow":400000,"effort":"high","input":["text"],"maxTokens":128000,"modelId":"gpt-5.6-sol","profileId":"alpha-crs-gpt56-v1","provider":"crs","reasoning":true}
```

Current-only digest:

```text
9131c413f1deeb324c456b86b21fde7888b734e12ac26d6896360ece1476d1cf
```

### 6.3 M1 normalization witness

Current input `HTTPS://Relay.Example.Test:443/openai/../v1` normalizes to
`https://relay.example.test/v1`. With `profileId = "p"`, `modelId = "m"`, and `effort = "low"`, the current
206-byte content digest is:

```text
3f288aad20ce00b07676a21cdabd7dff1cf76bbecf9b914674d361120d68815e
```

This witness is deliberately not a recommendation. Final bytes must explicitly choose normalization versus
canonical-input rejection; inheriting ambient WHATWG behavior silently would be an unconfirmed byte choice.

### 6.4 Adversarial current-input probe

A separate runtime probe established that the current factory accepts all of:

- an input whose enumerable `profileId` is an accessor, executing its getter once;
- a proxy over an otherwise valid input, executing five `get` traps;
- a non-enumerable extra `apiKey` property; and
- an enumerable symbol-keyed extra property.

All four probes produced the same digest as ordinary M1 input. This is consistent with the current use of
`Object.getPrototypeOf`, `Object.keys`, and direct property reads (`deployment-model-profile.ts:76-105`). It
does not prove digest error, because the values read were deterministic; it proves that current input closure
is weaker than the sandbox codec's plain-data/no-proxy/no-accessor boundary. Final acceptance behavior is a
Boss choice, not silently inferred here.

## 7. Singleton/client/Turn data-flow inspection

### 7.1 Current flow

```text
AGENT_MODEL_PROFILE_ID + CRS_BASE_URL + AGENT_MODEL + AGENT_EFFORT
    -> loadDeploymentModelProfile()
    -> createDeploymentModelProfile()
    -> public frozen structural DeploymentModelProfile { fields, profileDigest }
    -> web.ts calls createRelayFleetModels(profile)
         -> constructs Model from profile
         -> constructs CRS provider from profile.baseUrl + separately loaded CRS_API_KEY
         -> returns public { models, model, modelProfile }
    -> createFleetServer(options)
         -> checks only model.id === modelProfile.modelId

separate historical path:
caller -> beginTurn(..., modelProfileId, modelProfileDigest, leaseTtlMs)
       -> validates digest spelling only
       -> stores caller pair in historical mutations row
```

The production `web.ts` path does call the loader once and spreads the coupled helper result
(`web.ts:47-60`). That is useful predecessor evidence. It is not an unforgeable invariant:

- `DeploymentModelProfile` is a public structural interface and `createDeploymentModelProfile` is public
  (`deployment-model-profile.ts:5-24,76-105`);
- `FleetServerModels` exposes three independently replaceable structural fields
  (`fleet-server.ts:1141-1147`);
- the exported helper returns an ordinary `{ models, model, modelProfile }` object
  (`fleet-server.ts:1217-1232`); and
- `createFleetServer` verifies only model-id equality, not provider registry, base URL, API implementation,
  canonical bytes, digest, source provenance, or same-factory identity (`fleet-server.ts:1251-1277`).

The current historical authority DDL also retains `model_profile_id` and lacks a direct singleton FK
(`control-plane-authority.ts:1490-1535`). `beginTurn` receives both id and digest from its caller, plus a caller
TTL (`control-plane-authority.ts:7093-7103`), and the writer checks only the digest's lowercase-hex spelling
before persistence (`control-plane-authority.ts:7532-7546`). This is exactly the predecessor shape superseded
by Decisions #45-#47, not a partial final implementation to wrap.

### 7.2 Required final direction, without choosing an API

```text
one sealed non-secret deployment source
    -> one exact parser/canonicalizer invocation
    -> one validated in-memory canonical value with closed provenance
         +-> exact canonical bytes -> digest -> fresh singleton publication
         +-> same value -----------> actual model-client/provider construction
         +-> same value/digest ----> completed reopen and every existing-only opener

separate credential broker --------------------------------> provider authentication only
singleton.model_profile_digest -> internal TURN writer -> immediate direct FK child
ADMIN -----------------------------------------------------> null model_profile_digest
```

No second environment read, independent default, alternate parser, mutable alias, caller digest, profile-id
lookup, digest-only client lookup, or credential-selected provider/model may enter this graph. The missing
factory capability/API bytes and their owner are listed in section 9 rather than invented here.

## 8. Exact current-to-final difference ledger

| Surface | Current evidence | Accepted final semantic | Exact missing boundary |
|---|---|---|---|
| sandbox codec | Concrete v1 seed, parser, bytes, four digests, id, 12-test suite | One canonical final P codec with the already fixed semantic contract, canonical bytes, domains/formulas, and identity | Final owner/export/provenance/error/container surface, JS input hardening, and the retained-byte parser bound; the accepted semantic/output bytes are not reopened |
| sandbox parent | Only conceptual spec plus reusable digest/id SQL check helper; no production `platform_sandbox_profiles` table found | Exactly one immutable retained profile, inserted before singleton, with attribution parents and an immutable selector relationship | Literal columns/order/types/collations/CHECKs/keys/FKs/defaults; guard split/names/order; writer/read/reopen API and owner |
| sandbox provider path | Current Docker-preview consumers use separately evolved fleet/workspace code | Sole final adapter remains `DOCKER_PREVIEW`; selected profile controls Session-local materialization | Exact provider/factory boundary from verified profile to resolve/pull/create/inspect/startup receipt and failure lifecycle |
| model codec | Current environment-derived predecessor JSON with `profileId`, CRS/OpenAI literals, URL normalization, and one digest | One canonical non-secret source; digest only is authoritative; no profile-id alternative | Final field set, exact keys/order/encoding/bounds/domain/version/parser; provider/API status; retained bytes and provenance |
| model client | Current Web calls one helper, but bundle and profile are public structural objects | Actual client must derive from the same validated in-memory source as singleton digest | Factory-private identity/capability shape, credential injection boundary, client/provider equality checks, sole composition owner |
| model parent | No final singleton column in current production authority; historical mutation stores id/digest | Singleton digest is immutable retained BINARY UNIQUE direct parent; no separate profile row/selector | Exact singleton declaration/UNIQUE/no-replace SQL, P versus A-local ownership boundary, opener/reopen assertions |
| Turn attribution | Historical public `beginTurn` accepts id/digest/TTL | Internal Turn writer copies exact singleton digest; ADMIN null; immediate FK | Final writer signature, read-under-lock statement, FK declaration/order, root CHECKs and reverse guards |
| source closure | Current modules and tests exist in a dirty development tree | One physical owner per P record and exact importer/root closure | Final paths, exports, source bytes/hashes, importer allowsets, deployable-root membership, record payloads and shared digest |

The research label `platform_authority_state_model_profile` must not be mistaken for a second table. Accepted
semantics require the singleton column itself to be the model parent. Which physical source owns the P record
describing that parent versus the A-local source owning the complete singleton declaration is still an exact
owner-boundary question.

## 9. Boss choices required before an exact P annex

Each item below changes code, DDL, byte identity, provider behavior, or source ownership. None is selected in
this artifact.

### 9.1 P sandbox codec and owner API

1. Carry forward without modification the accepted semantic image/resource contract, canonical output key
   order and minimal bytes, fixed network/guest values, four digest domains/formulas, bare digests, and
   `sbp_` identity. Select only the still-open retained-byte parser bound, byte container/copy/error surface,
   and implementation hardening. S0–S2 are derived independent verification vectors, not candidate authority
   to promote or replace.
2. Select the sole physical source path and exact export inventory for the final sandbox codec. Current
   `skeleton/runtime/src/platform/sandbox-profile-v1.ts` is evidence only, not a selected final path.
3. Select the final closed-provenance object/factory/parser API, byte-return container, copy semantics, error
   codes/paths, and whether every current proxy/accessor/realm/backing-store rule is part of the contract.
4. Select the exact writer/read/reopen interface between canonical profile, parent row, singleton selector,
   and the Docker-preview provider. This includes what is factory-private and what can cross package
   boundaries.

### 9.2 Sandbox parent DDL and guards

5. Freeze one literal `platform_sandbox_profiles` declaration: physical column order, affinities, BINARY
   collations, byte-length/NUL/hex/image/id CHECKs, both accepted composite keys, attribution FKs, timestamp
   representation, and every default.
6. Freeze exact INSERT/UPDATE/DELETE/REPLACE/UPSERT closure: second-profile/post-publication birth guard,
   content/identity immutability, retention, no-replace coverage for every PRIMARY/UNIQUE conflict domain, and
   selector reverse guards under recursive triggers ON and OFF.
7. Freeze creation and reopen statement order: service attribution parent first, profile, singleton selector,
   exact-empty retry/unknown-COMMIT classification, and zero-DML completed reopen. Exact object and statement
   names remain open.

### 9.3 P model canonical contract

8. Select the final semantic field set. In particular, decide whether predecessor `profileId` is absent from
   canonical bytes, retained only as non-authoritative display data, or represented some other explicitly
   non-selector way; it cannot return as Turn/root authority.
9. Select which provider, API, endpoint, model, effort/reasoning/input/context/token facts are fixed literals,
   deployment source fields, or excluded. Current `crs`/`openai-responses` and numeric capability values are
   not promoted by this artifact.
10. Select exact text/URL canonicalization: accepted schemes, host/port/path grammar, bounds, Unicode policy,
    percent/default-port/dot-segment/trailing-slash handling, normalization versus rejection, and secret/query/
    fragment exclusion.
11. Freeze exact canonical key order, minimal encoding, digest domain/version/framing, maximum byte size,
    retained-byte parser, independent golden/error vectors, and closed error taxonomy.
12. Select the sole physical owner path and exact export/API inventory for the model codec. Current
    `deployment-model-profile.ts` is predecessor evidence only.

### 9.4 Same-source client, singleton parent, and opener APIs

13. Select the closed-provenance factory shape that makes it impossible to independently substitute canonical
    profile, model object, provider registry, or API adapter while satisfying a structural TypeScript type.
14. Select the credential-broker injection point and prove it can authenticate only the provider/model already
    fixed by the canonical value. This item does not choose a provider or credential technology.
15. Freeze the complete singleton declaration owner split: how `P_MODEL_PARENT` describes the exact parent and
    how A-local owns the one full `platform_authority_state` DDL without copied columns, constraints, or guards.
16. Freeze exact initializer, completed-reopen, existing-only opener, Runtime, Web, and internal-Turn APIs and
    failure results. Every path must consume the same canonical value/digest and expose no surface before
    comparison succeeds.
17. Freeze literal singleton and Turn DDL/guards: BINARY bare-digest CHECK, exact UNIQUE conflict domain,
    immutable/retained/no-replace coverage, TURN-non-null/ADMIN-null XOR, immediate direct FK, read-under-lock
    source, and absence of id/catalog/selector/fallback.

### 9.5 Owner and publication closure

18. Select the P owner paths only in an exact postimage that also fixes exports, owner/importer sets, allowed
    roots, and the P/A-local/B1-B4 dependency direction. No path candidate is offered here.
19. After all owner bytes exist, derive—not guess—the owner source hashes, root inventory hash, two P record
    payloads, and complete shared-interface digest. This artifact intentionally publishes none of them.
20. Select any provisioning/reprovisioning/provider lifecycle API only in its own exact packet. Accepted
    no-in-place-rotation and no-compatibility semantics do not choose those physical bytes.

## 10. Executed evidence

All commands completed on 2026-08-20 from `skeleton/runtime` unless stated otherwise. Both independent scratch
encoders ran from the repository root.

| Evidence | Result | Honest boundary |
|---|---:|---|
| `node --import tsx --test src/platform/sandbox-profile-v1.test.ts` | 12/12 pass; 0 fail/skip/todo | Current codec unit behavior only |
| `node --import tsx --test src/deployment-model-profile.test.ts` | 2/2 pass; 0 fail/skip/todo | Current predecessor profile only; no exact golden or singleton/client closure in that suite |
| `npm run --silent fresh-v12-schema-root` | 43/43 pass; 0 fail/skip/todo | Current catalog/primitives/sandbox local root only; no final P parent/model/A-local composition |
| `npm run --silent typecheck` | exit 0 | Current TypeScript graph only; structural typing is not provenance |
| independent sandbox oracle | 3 positives; 17 image, 10 limit, 9 canonicalization negatives; all expected | No repository imports; exact current grammar/content only |
| independent Ruby byte encoder | S0 resource/network/guest/profile and current-only M0 lengths/digests reproduced | No repository imports; second language byte/hash oracle only |
| independent predecessor-model encoder | M0 and M1 reproduced | Diagnostic current bytes only; zero final-model authority |
| production cross-check | 3 sandbox + 2 predecessor-model digests matched | Agreement with current factories, not oracle independence by itself |
| adversarial model-input probe | accessor accepted/read once; proxy accepted/read five times; non-enumerable and symbol extras accepted | Current input-closure observation; no final API decision |

There is no executed evidence here for literal `platform_sandbox_profiles` DDL, singleton model parent,
no-replace/recursive-trigger closure, both-driver parent installation, initializer unknown-COMMIT handling,
completed opener, same-source client provenance, internal Turn FK, owner/importer closure, final roots, shared
digest, provider lifecycle, Stage 04, O12, deployment, or product.

## 11. Required RED-first gate after choices

An implementation packet can claim local P completion only after its exact accepted postimage supplies at
least these controls:

1. independent final sandbox and final model encoders that import no production constants;
2. exact positive, boundary, negative, noncanonical, malformed UTF-8, proxy/accessor, copy/mutation, retained-
   byte, cross-factory, and wrong-domain vectors;
3. both SQLite drivers installing and asserting byte-identical parent/singleton/Turn declarations, with every
   object, column, key, collation, CHECK, FK timing, index, trigger, and conflict domain mutated independently;
4. recursive triggers ON/OFF no-replace, immutable, retained, second-birth, selector/reverse, TURN/ADMIN, and
   raw-SQL bypass matrices;
5. one source value producing both the published digest and actual client, with second-read, second-parser,
   mutable alias, forged structural bundle, credential-selected profile, digest-only lookup, and mixed-factory
   controls;
6. fresh, retry, fault-after-each-statement, unknown-COMMIT, completed zero-DML reopen, existing-only opener,
   and source-mismatch matrices;
7. exact owner/importer/root closure proving no historical codec/DDL/writer/opener/provider path remains
   deployable; and
8. complete current-byte aggregate, typecheck, independent P0-P3, and Fable review with zero skip/todo after
   the last byte change.

No dual reader, alias, compatibility table/view, fallback domain, migration, repair branch, or historical
profile-id path may be added unless Boss explicitly changes the accepted no-compatibility decision.

## 12. Frozen readiness findings and self-adversarial review

### 12.1 Implementation-readiness severity ledger

These counts are intentionally frozen for this artifact. They are blockers/gaps discovered by the research,
not defects silently resolved by prose.

| Severity | Count | Frozen findings |
|---|---:|---|
| P0 | 4 | final model codec absent; same-source client provenance not closed; literal parent/singleton/Turn DDL and guards absent; final owner paths/exports/source closure absent |
| P1 | 6 | model field/provider/API/URL choices open; final sandbox API/provenance surface open; initializer/opener/reopen API open; historical Turn still accepts caller id/digest/TTL; sandbox provider/lifecycle boundary open; no integrated dual-driver/reopen evidence |
| P2 | 4 | current model accepts accessor/proxy/hidden-extra inputs; current model exposes no retained canonical bytes/parser; final error/bound taxonomy open; sandbox byte-container edge contract is not independently exhaustive |
| P3 | 2 | evidence line coordinates may drift with later source edits; the current official model suite has no exact byte/digest golden |

No implementation-readiness severity is waived. P0/P1 items require Boss choices and exact future bytes; P2/P3
items require explicit disposition and tests in that same future contract.

### 12.2 Attack of this artifact

Before freeze, the artifact was attacked on the five most likely failure modes:

1. **Accidentally promote the predecessor model golden.** Corrected by labeling every M vector current-only and
   keeping provider/API/domain/field decisions open.
2. **Mistake current paths or shared labels for final owners/exports.** Corrected by an explicit non-selection
   rule and no proposed path.
3. **Confuse content digests with owner/root/shared hashes.** Corrected by publishing only independently
   reproduced canonical-content digests and withholding all authority source/root/shared values.
4. **Treat one production call chain or a frozen TypeScript object as same-source provenance.** Corrected by
   tracing public structural substitution and the model-id-only server check.
5. **Inflate local green tests into final parent/product evidence.** Corrected by the honest-boundary column and
   explicit absent-evidence list.

After those corrections, unresolved **artifact-integrity** findings are `P0=0, P1=0, P2=0, P3=0`. This does
not alter the frozen implementation-readiness ledger above.

## 13. Freeze boundary

The exact canonical-content bytes, lengths, digests, vector counts, evidence counts, and P0-P3 ledgers in this
file are frozen research evidence. The file's raw SHA-256, LF line count, and byte count are reported
externally after the final write to avoid a self-referential embedded hash.

No P owner-source hash, deployable-root inventory hash, shared-interface digest, final manifest digest, or
final source postimage exists in this artifact. An empty, zero, partial, current-file, or prose-derived value
for any of them is invalid.
