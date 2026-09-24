# Stage-3 sandbox-profile parent-key correction — complete literal packet

**Status:** [V] SINGLE REVIEW COMPLETE / LOCAL REPAIRS / [U] FORMAL IMPLEMENTATION PENDING

## Authority, invariant and smallest correction

[V] Decisions #57–#58 require frozen predecessors before dependent Stage-4 credit. Decision #62
delegates routine whole-SHA acceptance; no further digest-copy reply is required. This is a bounded
correction to an already required key, not a new material choice. The exact accepted requirement is
`docs/specs/route-turn-authority.md:1254`: the sole sandbox profile parent has
`UNIQUE (sandbox_profile_id, sandbox_profile_digest, base_image_digest)`. Its real lazy-startup and
FAILED-recovery child FKs are required at :974 and :1809. The control plane owns that exact image/profile
identity. No tenant, model, caller or independently checked two-column projection may replace it.

[V] `stage-03-sandbox-profile-parent-key-gap-20260910.md` preserves the two-driver integrated discovery:
the inventory identifies the missing key for both lifecycle declarations, while compiling (not executing)
the parent DELETE names only the FAILED-recovery child in its foreign-key mismatch. The lazy-startup edge
is inventory-derived, not a second independently named preparation error. The old complete P owner is SHA
`b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a` (592 LF / 26,196 bytes).

[V] Exactly three existing runtime paths are replaced below (one production source, two tests). Production changes by exactly one UNIQUE
declaration in `PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL`; the canonical bytes, all digest domains, public
APIs, table columns/form, existing keys and all guards remain byte-identical. The new key contains the
already unique profile id. Thus it cannot conflict with an independently admitted second profile: the
existing unconditional any-profile/singleton BEFORE INSERT, immutable BEFORE UPDATE and retained
BEFORE DELETE guards cover that conflict too. Tests exercise this claim rather than assuming DELETE
recursion protects REPLACE. No ALTER/migration is provided: only a fresh final-v12 installation consumes
the corrected declaration. No partial publisher, second opener, alias or fallback is introduced.

## Complete test ownership and limits

[V] The replacement P test installs the entire frozen R contribution, both real P owners and all current
A-local schema objects on each native driver. It seeds the real service-principal row and canonical P
values; optional real authority/model seeding distinguishes pre-selector and selected-profile retention.
All R sqlite_schema SQL bytes are compared with the whole exported R contribution, and foreign_key_check
must be empty. The exact combined R/P/A explicit-object name set is also asserted; no unexpected object
can hide behind per-R-object comparisons. No abbreviated service/singleton parent replaces production DDL.
The preimage canonical-copy case is retained. Its old miniature-parent installer case is replaced by
complete real-parent setup: Node calls both existing P installers directly, Better consumes their frozen
SQL constants without a cast, and both assert the exact six P triggers. Neither installer loses coverage.

[V] The single inline `profile_parent_key_probe` is a private test CHILD, never a fixture parent,
production owner or manifest contribution. It asks SQLite to resolve the exact three-column P interface
without importing unfinished Stage-4 owners into Stage 3. Native metadata proves all three parent keys
are BINARY/non-partial with unchanged _1/_2 autoindex mapping and appended _3; the P table stays STRICT
rowid. Controls cover exact child commit, wrong id, digest, base-image bytes and uppercase base image,
rollback/same-id retry, PK/two-column/triple UPSERT targets, every immutable column including rowid,
retained DELETE and selector retention. Every tested REPLACE form is preempted by singleton birth BEFORE
conflict resolution; these are not separately reached logical/physical conflict errors. Recursion OFF is
a deliberately unsupported-mode negative control, before/after selector birth; ON is the supported mode.
The private child's NOT NULL assertion proves only that probe declaration, not a parent-key property or
closure of MATCH SIMPLE in real lifecycle owners.
Cross-driver file reopen runs in both directions and compares retained canonical parent BLOB bytes.

[V] The isolated draft is `/tmp/agent-platform-stage3-profile-key-20260910.MT7cdi/skeleton/runtime/`.
Preparation checks on the literal bytes below: old-source RED 19 cases, 10 intended failures and 9 retained
controls; one-line-key GREEN 19/19; full `stage-03-material` 103/103; both project typechecks pass.
Logs are the sibling `profile-key-pre-review-{red,green,material,typecheck}.log` files. Initial draft
expectations were repaired before these runs: the existing immutable selector guard rejects a selector
change before FK enforcement. That initial assertion error is not intended RED evidence.

[U] These checks are preparation, not post-review repository implementation evidence. The probe is not a
complete lazy-startup or FAILED-recovery workflow. Stage 4 must consume the corrected frozen owner and
re-run its complete real-child graph after this correction's receipt. Stage-4 scope/lifecycle drafts and
their existing partial tests do not receive completion credit here. No new layout benchmark is claimed;
this reinstates the normative key without changing the accepted physical table form.

## Frozen-generation supersession and preservation

[V] Local adjacent-gate self-review found the historical `sandbox-profile-v1.test.ts` still imports the
removed `canonicalSandboxProfileV1` and `parseCanonicalSandboxProfileV1`. The actual repository baseline
`fresh-v12-schema-root` exits 1 (31 pass / one loader failure). The third literal replacement preserves all
436 lines of test cases, golden bytes and expected digests; it mechanically uses the current
`createCanonicalFinalV12SandboxProfile`, `parseCanonicalFinalV12SandboxProfile` and current
`canonicalFinalV12SandboxProfileBytes` error-path spelling. No old-name alias/export is restored and no
assertion is weakened. Isolated exact corrected `fresh-v12-schema-root` passes 43/43. This is an ordinary
test-consumer repair, not a new production mechanism. It was discovered after the two-file review input
was frozen; it is locally reviewed/validated, never claimed externally reviewed. The original two-file
review input remains byte-identical. Both test replacements precede the source implementation.

[V] The application manifest records both full preimages and replacements. Historical Stage-3, C-correction
and restore/retention packets, reviews, receipts and handoffs remain immutable. The old restore/retention
packet pins the old P owner among its 28 inputs. After this correction, its unmodified all-input verifier
is expected to reject that ONE old P input: never relabel it PASS or edit the historical packet. Verify
the other 27 old input hashes/lengths and all four applied A-local postimages unchanged, while an explicit
bounded substitution proves old P hash -> this packet's exact P postimage. This packet pins the four
current A-local source/tests and all remaining original restore inputs separately.

[U] Record an explicit predecessor-supersession decision and exact receipt after review/dispositions and
formal implementation. The Stage-4 diagnostic P_PROFILE source-closure pin becomes stale by design;
the complete Stage-4 annex owns regeneration along with its already stale A/B1 diagnostic slots. Expected
diagnostic result remains 11/13: first stale source failure moves from A_BINDING_SCHEMA to P_PROFILE,
masking (not repairing) A-local stale pins; the independent B3 Node prototype mismatch remains. The exact
manifest source and test are read-only pinned inputs to this packet. Do not
patch that manifest or claim its old isolated green while applying this correction.

[V] Preparation preserves branch `feat/assistant-ui-agent-messaging`, HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, tree
`75b2511b64465a867b94f29af500c57d0ca193a2`, parent
`96c58ca27f76a09da3f522cdd62cf1cf167eb092` and index SHA
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
All unrelated dirty/untracked files are preserved; no reset, clean, staging or commit is authorized here.

## Required review, intended RED and smallest GREEN

[V] One read-only high `claude-opus-5` review completed on preserved two-postimage input
`cb7aff75345ea41ae2dce66e39ba9a8cefc4d4d651d02127ae58fa2ee2cb6f2c` (967 LF / 55,421 bytes),
session `01369ec6-195f-4a55-b3b2-7e2537c1aa6e`, result `f6ec77c3-f704-4662-af35-dcfeec7be849`:
NOT PASS P0:0/P1:2/P2:4/P3:6. Raw verdict, rejected unavailable Write attempt, auxiliary CLI Haiku usage,
and all twelve local dispositions are preserved in the review records. No second substantive review or
Fable was requested. Repaired bytes, including the additional mechanical test-consumer repair, are not
externally re-reviewed PASS.

[U] All ordinary findings must be locally verified before implementation.
Freeze the final three-postimage packet and verify every preimage/input before applying the exact test postimages first.

[U] Formal RED must independently show, on both drivers: missing three-column candidate metadata; the private
three-column child interface probe's INSERT preparation rejects the unresolved FK; triple ON CONFLICT target cannot resolve; rollback/
retry and opposite-driver reopen schedules fail at that missing-key prerequisite. The latter schedules
share the key-resolution root cause; they are not five independently broken mechanisms. The nine existing
retention/canonical controls stay green. Missing-module, typecheck or arbitrary assertion failures do not
count. Then apply the smallest exact production postimage (one UNIQUE line) and verify the same tests green.

[U] Required affected gates: full Stage-3 material; sandbox-profile/fresh-v12-schema-root; Stage-1; Stage-2
configuration/assets/aggregate reopen; separate publication-contribution; platform-registry; SQLite
publication foundation; C and cross-guards; scope/rotate/recovery; both typechecks; diff checks. Record
the current Stage-4 diagnostic result with exact attribution, not a waiver or implementation claim.
Write the bounded completion receipt, update all three live plans and Stage-4 checkpoint, and write the
corrected Stage-3-to-4 handoff before integrating the new frozen P owner into the isolated Stage-4 graph.

## Retained authority limits

[U] Current-C/ACTIVE, the three binding publication/current-pointer guards, and model-profile selector
immutability remain Stage-6 prerequisites from Decisions #61/#63. Stage 9 owns restore filesystem and
public retry/lifecycle/resource workflows. No Stage-8/9 behavior, operational capability, global marker,
root/shared digest, schema publisher or production database opener is added by this correction.
Canonical P validation continues in its existing codec/trusted consumers; this key does not make every
independently written SQL column a cryptographically verified canonical profile. Raw DDL and unsafe
connection settings remain outside the supported authority surface. No new material issue is waived.

## Frozen predecessor inputs

| Path | SHA-256 | LF / bytes |
|---|---|---:|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4381 |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15577 |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1261 / 109576 |
| `docs/specs/route-turn-authority.md` | `a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4` | 9886 / 700434 |
| `docs/research/stage-03-material-choice-packet-20260904.md` | `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` | 754 / 52120 |
| `docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md` | `47283b7413a3831ebfa15a1924f71bff9d80a0d4d610ca93ca5d1b9411c62cc9` | 239 / 20938 |
| `docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` | `4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809` | 87 / 7627 |
| `docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md` | `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` | 89 / 5951 |
| `docs/handoffs/stage-03-to-stage-04-20260904.md` | `246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` | 46 / 2840 |
| `docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md` | `61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd` | 573 / 51870 |
| `docs/research/stage-04-frozen-a-local-c-domain-gap-20260909.md` | `86998c4ee62e49863e3f5bb66f7a0066f86476ce64c8bf39a4f2d88046457cab` | 116 / 9065 |
| `skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts` | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | 477 / 18200 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3147 / 177925 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12.ts` | `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8` | 3478 / 120410 |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts` | `c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6` | 2986 / 114626 |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.test.ts` | `5117fdc5fd14e6dd442b30a1d2ef30f71c4a77ab7898c553687ddec78f3fd2a1` | 1376 / 53308 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-publication-contribution.ts` | `70256936c48bfc167ad8b5fd585368928376075da2e3ca5c80ed70b5b5d9564c` | 407 / 17226 |
| `skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts` | `7b7cbaaf7d5918be7e5e7de39212fef3fbd25b06dc46eab3161f9ff31119fad7` | 239 / 14927 |
| `skeleton/runtime/src/deployment-binding-v4.ts` | `d07b948885a94585ccf9245ff8d6bb20030ec750e106f9158d052b479fb095dc` | 279 / 18267 |
| `skeleton/runtime/src/deployment-binding-file-v4.ts` | `c8df7477a40d895c3e6ff040c70021f0684e41f8167d0b2ff313c38f7399510f` | 101 / 5922 |
| `skeleton/runtime/src/deployment-binding-repair-v4.ts` | `fdf2c6eb0f7579fb002e5d57a4499987e9073a60bc6aa5f09bc692157e5e6298` | 42 / 2677 |
| `docs/specs/durable-store.md` | `f52ff88032604c971dcadbbbe01a0e9dbe78862aa551791988fd94d579777301` | 343 / 24185 |
| `docs/research/stage-03-c-projection-correction-literal-packet-20260910.md` | `c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37` | 1587 / 112481 |
| `docs/research/stage-03-restore-retention-gap-20260910.md` | `5f68cb07fa887d930ecd8e4fe6bf37e1daadfc190b28f235392006a87781bfce` | 132 / 9298 |
| `docs/research/stage-03-restore-retention-gap-evidence-20260910.json` | `558fc3961bc5cbe505c9817b3916cde7c48fa1855890723aa3e5d51b9d861148` | 76 / 2144 |
| `docs/reviews/internal-alpha/execution-stage-03-c-projection-correction-completion-20260910.md` | `543e10eda3082005fb68a1451f435073cef19f95d6cefd35acc1e826fc123ba1` | 153 / 11227 |
| `docs/handoffs/stage-03-c-correction-to-stage-04-20260910.md` | `4e9cc0c8e5de41bdde8645a4d4ce2851c870bec1602ff90e8330711ba94c1332` | 99 / 6608 |
| `docs/research/stage-03-restore-retention-literal-packet-20260910.md` | `28b7a2dc88f4defcd06d12c447139b583dafaac8bcd5d1ef5771b46fa972a58b` | 1819 / 133029 |
| `docs/research/stage-03-sandbox-profile-parent-key-gap-20260910.md` | `ff34a751389da7a14ef79824f8a9e97699fcdf4bbf351e9e9a8d95f77b751cf5` | 74 / 5503 |
| `docs/reviews/internal-alpha/execution-stage-03-restore-retention-correction-completion-20260910.md` | `32b6913888cf016c6df58cca7537412dad1356d3e93ffd7d9c2170c0e8fd82ce` | 136 / 9214 |
| `docs/handoffs/stage-03-restore-retention-to-stage-04-20260910.md` | `f827e68dca56d642ff012a36316be63a04e2e2af63b9dfa29eac2f7298c179f6` | 96 / 6592 |
| `skeleton/runtime/package.json` | `05e86adfa33338b2369f4c8112614650afd4ebe612a81e974991fdfa8544dc06` | 78 / 8012 |
| `skeleton/runtime/package-lock.json` | `65f192a8d12ad420c6aa3dc993a74d358b209fbe8e616558bac6e76d7c7b8fb2` | 5466 / 203118 |
| `skeleton/runtime/tsconfig.json` | `009b995fcc464aacb8c532f387a217e5417dd36bac041255b1d7b1949ba269b4` | 98 / 4947 |
| `skeleton/runtime/tsconfig.stages-03-04.json` | `5223edf4f832a1bc0a0d9b38ce488e94c1d91ffb45427713a212eeeed5759476` | 34 / 1571 |
| `skeleton/runtime/src/deployment-binding-authority-v4-schema.ts` | `606aaa4409b41f4f59cd1449bb91c722ac95050bf56d09e8933bffc74ebcf6c3` | 89 / 17172 |
| `skeleton/runtime/src/deployment-binding-v4-authority.ts` | `35bfdc44ee24c149db3950ca7293b7b571cef433f65f35aa216db5f1e2b4508a` | 186 / 14319 |
| `skeleton/runtime/src/deployment-binding-authority-v4-schema.test.ts` | `492fccd17253ff47307421a58979a3d64f7842fed2395364758a5ce0b2a4f8ad` | 82 / 7001 |
| `skeleton/runtime/src/deployment-binding-v4-authority.test.ts` | `7cfb3413b0902615c7c160f3b7a70a8ea2cc6dc2e859b7b8878ef42216280aa1` | 1272 / 78504 |
| `skeleton/runtime/src/platform/final-v12-active-position-manifest.ts` | `805a41c6fc75194d1311c6beec07d8670cd99089a0d5227f3b42671bf451ce5f` | 211 / 21861 |
| `skeleton/runtime/src/platform/final-v12-active-position-manifest.test.ts` | `e65186267418d390ec0f5f96ff744edb7e69aaed7f4113eb04c433fb1caf57f1` | 86 / 4865 |
| `skeleton/runtime/src/sqlite-schema-sql.ts` | `e8793c4a7aa0eb2f01794a3b4a7ec09cefe9ff6799fb3d87b7198abbf337c8aa` | 355 / 11257 |
| `skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts` | `f00b0eaf0d63baf7585da76a1b43b41e2d138e4cbaa8e60244b3e81a49fe0e0f` | 86 / 2852 |
| `skeleton/runtime/src/platform/control-plane-publication-kernel.ts` | `f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874` | 1434 / 43358 |
| `skeleton/runtime/src/platform/registry-v7-schema-primitives.ts` | `dfa0c4b6318d4ac69f9452a2b4fbacee3cdf403e5e6a8f6d40b54ac48eaacb4f` | 155 / 5448 |
| `skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts` | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | 685 / 24972 |
| `skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts` | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | 882 / 31748 |
| `skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts` | `5be17db86a8b7306d61ee429828bf739440d02dcaf8b42cbf6134d26b820f675` | 208 / 30038 |
| `skeleton/runtime/src/platform/service-principal-namespace-v12-schema.ts` | `1daa5968d5a0126306564c8b705efa79560c02e333be1dc271747cca30bb8483` | 250 / 8146 |

## Exact application manifest

| Runtime-relative path | Preimage SHA-256 | Postimage SHA-256 | LF / bytes |
|---|---|---|---:|
| `src/platform/sandbox-profile-v1.ts` | `b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a` | `7c124cfabcc1ebc46dfb54e824cdb3f52115b4c42cd4efa0acacf89ea728293e` | 593 / 26270 |
| `src/platform/final-v12-p-parent-schema.test.ts` | `caf5de3dfc57a39b1ae051b3ab467b40a2e93a0a158af405732c23bfbddfba4a` | `fb6546546d7333fe36b962f4c46c17caef679b0c923ec65e010c12291bd9b65e` | 217 / 14504 |
| `src/platform/sandbox-profile-v1.test.ts` | `6e1bdad8344e50b91ad1c9170da96ff047108ed126407b2d0f09f89cd5427a8a` | `e136693e1b6910c2b756db98237edb22604f99e0d771392aae7f512b3bd15a86` | 436 / 17285 |

## Literal postimage: skeleton/runtime/src/platform/sandbox-profile-v1.ts

SHA-256: `7c124cfabcc1ebc46dfb54e824cdb3f52115b4c42cd4efa0acacf89ea728293e`; LF / bytes: 593 / 26270.

````ts
import type { DatabaseSync } from "node:sqlite";
import * as crypto from "node:crypto";
import { isIP } from "node:net";
import { TextDecoder, types as utilTypes } from "node:util";

const IMAGE_NAME_MAX_BYTES = 255;
const DIGEST_PINNED_IMAGE_SUFFIX_BYTES = 8 + 64;
const CONFIGURED_IMAGE_REFERENCE_MAX_BYTES = IMAGE_NAME_MAX_BYTES + DIGEST_PINNED_IMAGE_SUFFIX_BYTES;
const CANONICAL_PROFILE_MAX_BYTES = 8 * 1_024;
const BARE_SHA256 = /^[a-f0-9]{64}$/;
const DIGEST_PINNED_IMAGE_SUFFIX = /@sha256:([a-f0-9]{64})/u;
const IPV4_SHAPED_HOSTNAME = /^\d+(?:\.\d+){3}$/;
const DNS_HOSTNAME_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const CANONICAL_PORT = /^[1-9][0-9]{0,4}$/;
const DISTRIBUTION_PATH_COMPONENT = /^[a-z0-9]+(?:(?:[._]|__|-+)[a-z0-9]+)*$/;
const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(Uint8Array.prototype) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(TYPED_ARRAY_PROTOTYPE, "byteLength")?.get;
  if (getter === undefined) throw new Error("Uint8Array intrinsic byteLength getter is unavailable");
  return getter;
})();

const RESOURCE_LIMIT_KEYS = Object.freeze([
  "commandDurationMs",
  "cpuMillis",
  "memoryBytes",
  "outputBytesMax",
  "pidsMax",
  "turnDurationMs",
  "workspaceBytesMax",
  "workspaceFilesMax",
] as const);

const PROFILE_KEYS = Object.freeze([
  "adapter_kind",
  "base_image_digest",
  "configured_image_reference",
  "guest_contract",
  "network_policy",
  "resource_limits",
  "schema_version",
] as const);

const RESOURCE_LIMIT_JSON_KEYS = Object.freeze([
  "command_duration_ms",
  "cpu_millis",
  "memory_bytes",
  "output_bytes_max",
  "pids_max",
  "turn_duration_ms",
  "workspace_bytes_max",
  "workspace_files_max",
] as const);

const NETWORK_POLICY_KEYS = Object.freeze([
  "management_transport",
  "tenant_egress",
] as const);

const GUEST_CONTRACT_KEYS = Object.freeze([
  "guest_port",
  "isolated_required",
  "network_isolated_required",
  "openat2_resolve_required",
  "root",
  "tenant_exec_hardened_required",
] as const);

const RESOURCE_LIMITS_DOMAIN = "agent-platform/sandbox-resource-limits/v1";
const NETWORK_POLICY_DOMAIN = "agent-platform/sandbox-network-policy/v1";
const GUEST_CONTRACT_DOMAIN = "agent-platform/sandbox-guest-contract/v1";
const SANDBOX_PROFILE_DOMAIN = "agent-platform/sandbox-profile/v1";

const NETWORK_POLICY_OBJECT_BYTES = Buffer.from(
  '{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"}',
  "utf8",
);
const GUEST_CONTRACT_OBJECT_BYTES = Buffer.from(
  '{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true}',
  "utf8",
);

export type BareSha256Digest = string & { readonly __bareSha256Digest: unique symbol };
export type SandboxProfileV1Id = `sbp_${string}`;

export interface SandboxResourceLimitsV1Seed {
  readonly commandDurationMs: number;
  readonly cpuMillis: number;
  readonly memoryBytes: number;
  readonly outputBytesMax: number;
  readonly pidsMax: number;
  readonly turnDurationMs: number;
  readonly workspaceBytesMax: number;
  readonly workspaceFilesMax: number;
}

export interface SandboxProfileV1Seed {
  readonly configuredImageReference: string;
  readonly resourceLimits: SandboxResourceLimitsV1Seed;
}

export interface SandboxNetworkPolicyV1 {
  readonly managementTransport: "LOOPBACK_TCP";
  readonly tenantEgress: "DENY_ALL";
}

export interface SandboxGuestContractV1 {
  readonly guestPort: 9090;
  readonly isolatedRequired: true;
  readonly networkIsolatedRequired: true;
  readonly openat2ResolveRequired: true;
  readonly root: "/";
  readonly tenantExecHardenedRequired: true;
}

export interface CanonicalSandboxProfileV1 {
  readonly schemaVersion: 1;
  readonly adapterKind: "DOCKER_PREVIEW";
  readonly configuredImageReference: string;
  readonly baseImageDigest: BareSha256Digest;
  readonly resourceLimits: SandboxResourceLimitsV1Seed;
  readonly networkPolicy: SandboxNetworkPolicyV1;
  readonly guestContract: SandboxGuestContractV1;
  readonly resourceLimitsDigest: BareSha256Digest;
  readonly networkPolicyDigest: BareSha256Digest;
  readonly guestContractDigest: BareSha256Digest;
  readonly sandboxProfileDigest: BareSha256Digest;
  readonly sandboxProfileId: SandboxProfileV1Id;
  readonly resourceLimitsObjectBytes: Buffer;
  readonly networkPolicyObjectBytes: Buffer;
  readonly guestContractObjectBytes: Buffer;
  readonly canonicalProfileBytes: Buffer;
}

export class SandboxProfileV1ValidationError extends Error {
  constructor(
    readonly path: string,
    message: string,
    options: { readonly cause?: unknown } = {},
  ) {
    super(`${path}: ${message}`, options);
    this.name = "SandboxProfileV1ValidationError";
  }
}

class VerifiedCanonicalSandboxProfileV1 implements CanonicalSandboxProfileV1 {
  readonly schemaVersion = 1 as const;
  readonly adapterKind = "DOCKER_PREVIEW" as const;
  readonly configuredImageReference: string;
  readonly baseImageDigest: BareSha256Digest;
  readonly resourceLimits: SandboxResourceLimitsV1Seed;
  readonly networkPolicy: SandboxNetworkPolicyV1;
  readonly guestContract: SandboxGuestContractV1;
  readonly resourceLimitsDigest: BareSha256Digest;
  readonly networkPolicyDigest: BareSha256Digest;
  readonly guestContractDigest: BareSha256Digest;
  readonly sandboxProfileDigest: BareSha256Digest;
  readonly sandboxProfileId: SandboxProfileV1Id;
  readonly #resourceLimitsObjectBytes: Buffer;
  readonly #networkPolicyObjectBytes: Buffer;
  readonly #guestContractObjectBytes: Buffer;
  readonly #canonicalProfileBytes: Buffer;

  constructor(input: {
    readonly configuredImageReference: string;
    readonly baseImageDigest: BareSha256Digest;
    readonly resourceLimits: SandboxResourceLimitsV1Seed;
    readonly networkPolicy: SandboxNetworkPolicyV1;
    readonly guestContract: SandboxGuestContractV1;
    readonly resourceLimitsDigest: BareSha256Digest;
    readonly networkPolicyDigest: BareSha256Digest;
    readonly guestContractDigest: BareSha256Digest;
    readonly sandboxProfileDigest: BareSha256Digest;
    readonly resourceLimitsObjectBytes: Uint8Array;
    readonly canonicalProfileBytes: Uint8Array;
  }) {
    this.configuredImageReference = input.configuredImageReference;
    this.baseImageDigest = input.baseImageDigest;
    this.resourceLimits = input.resourceLimits;
    this.networkPolicy = input.networkPolicy;
    this.guestContract = input.guestContract;
    this.resourceLimitsDigest = input.resourceLimitsDigest;
    this.networkPolicyDigest = input.networkPolicyDigest;
    this.guestContractDigest = input.guestContractDigest;
    this.sandboxProfileDigest = input.sandboxProfileDigest;
    this.sandboxProfileId = `sbp_${input.sandboxProfileDigest}`;
    this.#resourceLimitsObjectBytes = Buffer.from(input.resourceLimitsObjectBytes);
    this.#networkPolicyObjectBytes = Buffer.from(NETWORK_POLICY_OBJECT_BYTES);
    this.#guestContractObjectBytes = Buffer.from(GUEST_CONTRACT_OBJECT_BYTES);
    this.#canonicalProfileBytes = Buffer.from(input.canonicalProfileBytes);
    Object.freeze(this);
  }

  get resourceLimitsObjectBytes(): Buffer {
    return Buffer.from(this.#resourceLimitsObjectBytes);
  }

  get networkPolicyObjectBytes(): Buffer {
    return Buffer.from(this.#networkPolicyObjectBytes);
  }

  get guestContractObjectBytes(): Buffer {
    return Buffer.from(this.#guestContractObjectBytes);
  }

  get canonicalProfileBytes(): Buffer {
    return Buffer.from(this.#canonicalProfileBytes);
  }
}

function invalid(path: string, message: string, cause?: unknown): SandboxProfileV1ValidationError {
  return new SandboxProfileV1ValidationError(path, message, { cause });
}

function assertWellFormedUnicode(value: string, path: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw invalid(path, "must not contain an unpaired UTF-16 surrogate");
      }
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      throw invalid(path, "must not contain an unpaired UTF-16 surrogate");
    }
  }
}

function exactRecord(
  value: unknown,
  expectedKeys: readonly string[],
  path: string,
): Readonly<Record<string, unknown>> {
  if (
    value === null || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)
  ) {
    throw invalid(path, "must be a plain JSON object");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw invalid(path, "must be a plain JSON object");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => typeof key !== "string")) {
    throw invalid(path, "must not contain symbol keys");
  }
  const actual = (keys as string[]).sort();
  const expected = [...expectedKeys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw invalid(path, `must contain exactly ${expected.join(", ")}`);
  }

  const record: Record<string, unknown> = Object.create(null);
  for (const key of expectedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw invalid(`${path}.${key}`, "must be an enumerable JSON data property");
    }
    record[key] = descriptor.value;
  }
  return Object.freeze(record);
}

function field(record: Readonly<Record<string, unknown>>, key: string): unknown {
  return record[key];
}

function positiveSafeInteger(value: unknown, path: string): number {
  if (
    typeof value !== "number" || !Number.isSafeInteger(value) || Object.is(value, -0) || value <= 0
  ) {
    throw invalid(path, "must be a positive JSON safe integer");
  }
  return value;
}

function validatedResourceLimits(
  value: unknown,
  path: string,
  keys: typeof RESOURCE_LIMIT_KEYS | typeof RESOURCE_LIMIT_JSON_KEYS,
): SandboxResourceLimitsV1Seed {
  const record = exactRecord(value, keys, path);
  return Object.freeze({
    commandDurationMs: positiveSafeInteger(field(record, keys[0]), `${path}.${keys[0]}`),
    cpuMillis: positiveSafeInteger(field(record, keys[1]), `${path}.${keys[1]}`),
    memoryBytes: positiveSafeInteger(field(record, keys[2]), `${path}.${keys[2]}`),
    outputBytesMax: positiveSafeInteger(field(record, keys[3]), `${path}.${keys[3]}`),
    pidsMax: positiveSafeInteger(field(record, keys[4]), `${path}.${keys[4]}`),
    turnDurationMs: positiveSafeInteger(field(record, keys[5]), `${path}.${keys[5]}`),
    workspaceBytesMax: positiveSafeInteger(field(record, keys[6]), `${path}.${keys[6]}`),
    workspaceFilesMax: positiveSafeInteger(field(record, keys[7]), `${path}.${keys[7]}`),
  });
}

function validatedConfiguredImageReference(value: unknown, path: string): {
  readonly configuredImageReference: string;
  readonly baseImageDigest: BareSha256Digest;
} {
  if (typeof value !== "string") throw invalid(path, "must be a string");
  assertWellFormedUnicode(value, path);
  const byteLength = Buffer.byteLength(value, "utf8");
  if (byteLength < 1 || byteLength > CONFIGURED_IMAGE_REFERENCE_MAX_BYTES || value.includes("\0")) {
    throw invalid(
      path,
      `must contain 1..${CONFIGURED_IMAGE_REFERENCE_MAX_BYTES} UTF-8 bytes without NUL`,
    );
  }
  const match = DIGEST_PINNED_IMAGE_SUFFIX.exec(value);
  if (!match || match.index === 0 || match.index + match[0].length !== value.length) {
    throw invalid(path, "must end exactly in @sha256:<64 lowercase hex>");
  }
  const imageName = value.slice(0, match.index);
  if (!/^[\x21-\x7e]+$/.test(imageName)) {
    throw invalid(path, "image name must contain only visible ASCII bytes");
  }
  if (imageName.length > IMAGE_NAME_MAX_BYTES) {
    throw invalid(path, `image name must contain at most ${IMAGE_NAME_MAX_BYTES} ASCII bytes`);
  }
  if (imageName.includes("@")) {
    throw invalid(path, "image name must not contain a second digest selector");
  }

  const firstSlash = imageName.indexOf("/");
  if (firstSlash <= 0 || firstSlash === imageName.length - 1) {
    throw invalid(path, "image name must contain an explicit registry and repository");
  }
  const registry = imageName.slice(0, firstSlash);
  const repository = imageName.slice(firstSlash + 1);

  const firstColon = registry.indexOf(":");
  const lastColon = registry.lastIndexOf(":");
  if (firstColon !== lastColon) {
    throw invalid(path, "registry must be a DNS hostname, not an IPv6 literal");
  }
  const hostname = firstColon === -1 ? registry : registry.slice(0, firstColon);
  const port = firstColon === -1 ? undefined : registry.slice(firstColon + 1);
  if (port !== undefined) {
    if (!CANONICAL_PORT.test(port) || Number(port) > 65_535) {
      throw invalid(path, "registry port must be canonical decimal 1..65535 without a leading zero");
    }
  }
  if (hostname.length < 1 || hostname.length > 253) {
    throw invalid(path, "registry hostname must contain 1..253 ASCII bytes");
  }
  if (isIP(hostname) !== 0 || IPV4_SHAPED_HOSTNAME.test(hostname)) {
    throw invalid(path, "registry hostname must not be a raw IP literal");
  }
  const hostnameLabels = hostname.split(".");
  if (hostnameLabels.some((label) => !DNS_HOSTNAME_LABEL.test(label))) {
    throw invalid(path, "registry must contain lowercase DNS hostname labels of 1..63 bytes");
  }
  if (hostnameLabels.length === 1 && port === undefined) {
    throw invalid(path, "a single-label registry hostname requires an explicit port");
  }

  const repositoryComponents = repository.split("/");
  if (repositoryComponents.some((component) => !DISTRIBUTION_PATH_COMPONENT.test(component))) {
    throw invalid(path, "repository must contain only lowercase Docker Distribution path components");
  }
  return Object.freeze({
    configuredImageReference: value,
    baseImageDigest: match[1] as BareSha256Digest,
  });
}

function canonicalResourceLimitsBytes(limits: SandboxResourceLimitsV1Seed): Buffer {
  return Buffer.from(
    `{"command_duration_ms":${limits.commandDurationMs},"cpu_millis":${limits.cpuMillis},` +
      `"memory_bytes":${limits.memoryBytes},"output_bytes_max":${limits.outputBytesMax},` +
      `"pids_max":${limits.pidsMax},"turn_duration_ms":${limits.turnDurationMs},` +
      `"workspace_bytes_max":${limits.workspaceBytesMax},"workspace_files_max":${limits.workspaceFilesMax}}`,
    "utf8",
  );
}

function domainSeparatedSha256(domain: string, objectBytes: Uint8Array): BareSha256Digest {
  return crypto
    .createHash("sha256")
    .update(Buffer.from(domain, "ascii"))
    .update(Buffer.from([0]))
    .update(objectBytes)
    .digest("hex") as BareSha256Digest;
}

function buildCanonicalProfile(
  configuredImageReference: string,
  baseImageDigest: BareSha256Digest,
  resourceLimits: SandboxResourceLimitsV1Seed,
): CanonicalSandboxProfileV1 {
  const resourceLimitsObjectBytes = canonicalResourceLimitsBytes(resourceLimits);
  const canonicalProfileBytes = Buffer.concat([
    Buffer.from(
      `{"adapter_kind":"DOCKER_PREVIEW","base_image_digest":"${baseImageDigest}",` +
        `"configured_image_reference":"${configuredImageReference}","guest_contract":`,
      "utf8",
    ),
    GUEST_CONTRACT_OBJECT_BYTES,
    Buffer.from(',"network_policy":', "utf8"),
    NETWORK_POLICY_OBJECT_BYTES,
    Buffer.from(',"resource_limits":', "utf8"),
    resourceLimitsObjectBytes,
    Buffer.from(',"schema_version":1}', "utf8"),
  ]);
  if (canonicalProfileBytes.byteLength > CANONICAL_PROFILE_MAX_BYTES) {
    throw invalid("sandboxProfile", `canonical form exceeds ${CANONICAL_PROFILE_MAX_BYTES} bytes`);
  }

  const resourceLimitsDigest = domainSeparatedSha256(RESOURCE_LIMITS_DOMAIN, resourceLimitsObjectBytes);
  const networkPolicyDigest = domainSeparatedSha256(NETWORK_POLICY_DOMAIN, NETWORK_POLICY_OBJECT_BYTES);
  const guestContractDigest = domainSeparatedSha256(GUEST_CONTRACT_DOMAIN, GUEST_CONTRACT_OBJECT_BYTES);
  const sandboxProfileDigest = domainSeparatedSha256(SANDBOX_PROFILE_DOMAIN, canonicalProfileBytes);
  return new VerifiedCanonicalSandboxProfileV1({
    configuredImageReference,
    baseImageDigest,
    resourceLimits,
    networkPolicy: Object.freeze({
      managementTransport: "LOOPBACK_TCP",
      tenantEgress: "DENY_ALL",
    }),
    guestContract: Object.freeze({
      guestPort: 9090,
      isolatedRequired: true,
      networkIsolatedRequired: true,
      openat2ResolveRequired: true,
      root: "/",
      tenantExecHardenedRequired: true,
    }),
    resourceLimitsDigest,
    networkPolicyDigest,
    guestContractDigest,
    sandboxProfileDigest,
    resourceLimitsObjectBytes,
    canonicalProfileBytes,
  });
}

/**
 * Validate the semantic deployment seed and derive the complete immutable v1
 * profile. Adapter, network, guest, identity, and digest values are never
 * accepted from the caller.
 */
export function createCanonicalFinalV12SandboxProfile(seed: unknown): CanonicalSandboxProfileV1 {
  const root = exactRecord(seed, ["configuredImageReference", "resourceLimits"], "sandboxProfileSeed");
  const image = validatedConfiguredImageReference(
    field(root, "configuredImageReference"),
    "sandboxProfileSeed.configuredImageReference",
  );
  const resourceLimits = validatedResourceLimits(
    field(root, "resourceLimits"),
    "sandboxProfileSeed.resourceLimits",
    RESOURCE_LIMIT_KEYS,
  );
  return buildCanonicalProfile(image.configuredImageReference, image.baseImageDigest, resourceLimits);
}

function copiedCanonicalBytes(value: unknown): Buffer {
  const path = "canonicalFinalV12SandboxProfileBytes";
  if (
    value === null || typeof value !== "object" || utilTypes.isProxy(value) ||
    !utilTypes.isUint8Array(value) ||
    (Object.getPrototypeOf(value) !== Uint8Array.prototype &&
      Object.getPrototypeOf(value) !== Buffer.prototype)
  ) {
    throw invalid(path, "must be a Buffer or plain Uint8Array");
  }
  let byteLength: number;
  try {
    byteLength = Reflect.apply(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
  } catch (error) {
    throw invalid(path, "must have an intact Uint8Array backing store", error);
  }
  if (byteLength < 1 || byteLength > CANONICAL_PROFILE_MAX_BYTES) {
    throw invalid(path, `must contain 1..${CANONICAL_PROFILE_MAX_BYTES} bytes`);
  }
  const copy = new Uint8Array(byteLength);
  try {
    Uint8Array.prototype.set.call(copy, value);
  } catch (error) {
    throw invalid(path, "could not be copied from its Uint8Array backing store", error);
  }
  return Buffer.from(copy.buffer);
}

function parsedJson(bytes: Buffer): unknown {
  const path = "canonicalFinalV12SandboxProfileBytes";
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw invalid(path, "must not contain a UTF-8 BOM");
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch (error) {
    throw invalid(path, "must be well-formed UTF-8", error);
  }
  if (text.charCodeAt(0) === 0xfeff) throw invalid(path, "must not contain a Unicode BOM");
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw invalid(path, "must contain valid JSON", error);
  }
}

function assertExactFixedProfileFields(root: Readonly<Record<string, unknown>>): void {
  if (field(root, "adapter_kind") !== "DOCKER_PREVIEW") {
    throw invalid("sandboxProfile.adapter_kind", 'must equal "DOCKER_PREVIEW"');
  }
  if (field(root, "schema_version") !== 1) {
    throw invalid("sandboxProfile.schema_version", "must equal 1");
  }

  const network = exactRecord(field(root, "network_policy"), NETWORK_POLICY_KEYS, "sandboxProfile.network_policy");
  if (field(network, "management_transport") !== "LOOPBACK_TCP") {
    throw invalid("sandboxProfile.network_policy.management_transport", 'must equal "LOOPBACK_TCP"');
  }
  if (field(network, "tenant_egress") !== "DENY_ALL") {
    throw invalid("sandboxProfile.network_policy.tenant_egress", 'must equal "DENY_ALL"');
  }

  const guest = exactRecord(field(root, "guest_contract"), GUEST_CONTRACT_KEYS, "sandboxProfile.guest_contract");
  const expectedGuestValues: readonly unknown[] = [9090, true, true, true, "/", true];
  for (let index = 0; index < GUEST_CONTRACT_KEYS.length; index += 1) {
    const key = GUEST_CONTRACT_KEYS[index]!;
    if (field(guest, key) !== expectedGuestValues[index]) {
      throw invalid(`sandboxProfile.guest_contract.${key}`, "has the wrong fixed v1 value");
    }
  }
}

/**
 * Re-validate retained canonical profile bytes. Parsing is not acceptance:
 * the semantic values are re-derived and the original bytes must match the
 * exact canonical encoding byte for byte.
 */
export function parseCanonicalFinalV12SandboxProfile(value: unknown): CanonicalSandboxProfileV1 {
  const bytes = copiedCanonicalBytes(value);
  const root = exactRecord(parsedJson(bytes), PROFILE_KEYS, "sandboxProfile");
  assertExactFixedProfileFields(root);
  const image = validatedConfiguredImageReference(
    field(root, "configured_image_reference"),
    "sandboxProfile.configured_image_reference",
  );
  const assertedBaseImageDigest = field(root, "base_image_digest");
  if (typeof assertedBaseImageDigest !== "string" || !BARE_SHA256.test(assertedBaseImageDigest)) {
    throw invalid("sandboxProfile.base_image_digest", "must be 64 lowercase hexadecimal characters");
  }
  if (assertedBaseImageDigest !== image.baseImageDigest) {
    throw invalid("sandboxProfile.base_image_digest", "must equal the configured image reference digest");
  }
  const limits = validatedResourceLimits(
    field(root, "resource_limits"),
    "sandboxProfile.resource_limits",
    RESOURCE_LIMIT_JSON_KEYS,
  );
  const profile = buildCanonicalProfile(image.configuredImageReference, image.baseImageDigest, limits);
  if (!profile.canonicalProfileBytes.equals(bytes)) {
    throw invalid("canonicalFinalV12SandboxProfileBytes", "must use the exact canonical v1 encoding");
  }
  return profile;
}

export type CanonicalFinalV12SandboxProfile = CanonicalSandboxProfileV1;

export const PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL = `CREATE TABLE platform_sandbox_profiles (
  sandbox_profile_id TEXT COLLATE BINARY PRIMARY KEY CHECK (typeof(sandbox_profile_id) = 'text' AND length(CAST(sandbox_profile_id AS BLOB)) = 68 AND instr(sandbox_profile_id, char(0)) = 0 AND substr(sandbox_profile_id, 1, 4) = 'sbp_' AND substr(sandbox_profile_id, 5) NOT GLOB '*[^0-9a-f]*'),
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(sandbox_profile_digest) = 'text' AND length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND instr(sandbox_profile_digest, char(0)) = 0 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*'),
  adapter_kind TEXT COLLATE BINARY NOT NULL CHECK (adapter_kind = 'DOCKER_PREVIEW'),
  configured_image_reference TEXT COLLATE BINARY NOT NULL CHECK (typeof(configured_image_reference) = 'text' AND length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 327 AND instr(configured_image_reference, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(base_image_digest) = 'text' AND length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  resource_limits_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(resource_limits_digest) = 'text' AND length(CAST(resource_limits_digest AS BLOB)) = 64 AND instr(resource_limits_digest, char(0)) = 0 AND resource_limits_digest NOT GLOB '*[^0-9a-f]*'),
  network_policy_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(network_policy_digest) = 'text' AND length(CAST(network_policy_digest AS BLOB)) = 64 AND instr(network_policy_digest, char(0)) = 0 AND network_policy_digest NOT GLOB '*[^0-9a-f]*'),
  guest_contract_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(guest_contract_digest) = 'text' AND length(CAST(guest_contract_digest AS BLOB)) = 64 AND instr(guest_contract_digest, char(0)) = 0 AND guest_contract_digest NOT GLOB '*[^0-9a-f]*'),
  canonical_profile_bytes BLOB NOT NULL CHECK (typeof(canonical_profile_bytes) = 'blob' AND length(canonical_profile_bytes) BETWEEN 1 AND 8192),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_by_service_principal_id) = 'text' AND length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_by_service_principal_id, char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_trace_id) = 'text' AND length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_trace_id, char(0)) = 0),
  created_reason TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_reason) = 'text' AND length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_reason, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (sandbox_profile_id, sandbox_profile_digest),
  UNIQUE (sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  CHECK (sandbox_profile_id = 'sbp_' || sandbox_profile_digest),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT`;

export const PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS = Object.freeze([
  `CREATE TRIGGER platform_sandbox_profile_singleton_birth BEFORE INSERT ON platform_sandbox_profiles WHEN EXISTS (SELECT 1 FROM platform_sandbox_profiles) OR EXISTS (SELECT 1 FROM platform_authority_state WHERE singleton = 1) BEGIN SELECT RAISE(ABORT, 'sandbox profile singleton already exists'); END`,
  `CREATE TRIGGER platform_sandbox_profile_immutable BEFORE UPDATE ON platform_sandbox_profiles BEGIN SELECT RAISE(ABORT, 'sandbox profile is immutable'); END`,
  `CREATE TRIGGER platform_sandbox_profile_retained BEFORE DELETE ON platform_sandbox_profiles BEGIN SELECT RAISE(ABORT, 'sandbox profile is retained'); END`,
] as const);

export function installCanonicalFinalV12SandboxProfileSchema(database: DatabaseSync): void {
  database.exec(PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL);
  for (const trigger of PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS) database.exec(trigger);
}
````

## Literal postimage: skeleton/runtime/src/platform/final-v12-p-parent-schema.test.ts

SHA-256: `fb6546546d7333fe36b962f4c46c17caef679b0c923ec65e010c12291bd9b65e`; LF / bytes: 217 / 14504.

````ts
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./registry-admin-policy-v12-publication-contribution.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { installCanonicalFinalV12ModelProfileSchema, loadCanonicalFinalV12ModelProfile, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,
  PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { installCanonicalFinalV12SandboxProfileSchema, PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { createCanonicalFinalV12SandboxProfile, parseCanonicalFinalV12SandboxProfile } from "./sandbox-profile-v1.ts";

const sandboxSeed = {
  configuredImageReference: `registry.example/agent-runtime@sha256:${"a".repeat(64)}`,
  resourceLimits: {
    commandDurationMs: 30_000, cpuMillis: 1_000, memoryBytes: 536_870_912, outputBytesMax: 1_048_576,
    pidsMax: 256, turnDurationMs: 120_000, workspaceBytesMax: 1_073_741_824, workspaceFilesMax: 100_000,
  },
};

test("final sandbox profile derives one immutable owner value and copies retained bytes", () => {
  const profile = createCanonicalFinalV12SandboxProfile(sandboxSeed);
  const bytes = profile.canonicalProfileBytes;
  bytes.fill(0);
  assert.notEqual(profile.canonicalProfileBytes[0], 0);
  assert.deepEqual(parseCanonicalFinalV12SandboxProfile(profile.canonicalProfileBytes).sandboxProfileId, profile.sandboxProfileId);
});

const P = createCanonicalFinalV12SandboxProfile(sandboxSeed);
const SECOND = createCanonicalFinalV12SandboxProfile({...sandboxSeed,
  configuredImageReference: `registry.example/agent-runtime@sha256:${"b".repeat(64)}`});
const MODEL = loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:"https://relay.example.test/openai/v1",
  AGENT_MODEL:"gpt-5.6-sol", AGENT_EFFORT:"high"});
const SAFE = "PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; " +
  "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF";
type Driver = "node:sqlite" | "better-sqlite3";
type Native = DatabaseSync | BetterSqlite.Database;
const open = (driver:Driver,path=":memory:"):Native => {
  const db=driver==="node:sqlite"?new DatabaseSync(path):new BetterSqlite(path);
  db.exec(SAFE);return db;
};
const profileFields = ["sandbox_profile_id","sandbox_profile_digest","adapter_kind","configured_image_reference",
  "base_image_digest","resource_limits_digest","network_policy_digest","guest_contract_digest","canonical_profile_bytes",
  "created_by_service_principal_id","created_trace_id","created_reason","created_at_ms"];
function profileValues(profile=P) {
  return [profile.sandboxProfileId,profile.sandboxProfileDigest,"DOCKER_PREVIEW",profile.configuredImageReference,
    profile.baseImageDigest,profile.resourceLimitsDigest,profile.networkPolicyDigest,profile.guestContractDigest,
    profile.canonicalProfileBytes,"profile-parent-test","seed","parent-contract",0];
}
function insertProfile(db:Native,profile=P,verb="INSERT",rowid:number|null=null,suffix="") {
  const fields=rowid===null?profileFields:["rowid",...profileFields];
  const values=rowid===null?profileValues(profile):[rowid,...profileValues(profile)];
  db.prepare(`${verb} INTO platform_sandbox_profiles (${fields.join(",")}) VALUES (${fields.map(()=>"?").join(",")}) ${suffix}`)
    .run(...values);
}
function installRealParents(db:Native,authority=true) {
  db.exec("BEGIN IMMEDIATE");
  try {
    // Consume whole owners. These are not miniature service/singleton fixture parents.
    for(const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS)db.exec(object.sql);
    if(db instanceof DatabaseSync) {
      // Preserve coverage of both existing Node-typed installers without a driver cast or fixture parent.
      installCanonicalFinalV12SandboxProfileSchema(db);
      installCanonicalFinalV12ModelProfileSchema(db);
    } else {
      for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
        PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS])db.exec(sql);
    }
    for(const sql of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT)db.exec(sql);
    db.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)").run("profile-parent-test");
    insertProfile(db);
    if(authority) {
      db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(
        MODEL.profileDigest,MODEL.canonicalBytes,MODEL.source.provider,MODEL.source.api,MODEL.source.baseUrl,
        MODEL.source.modelId,MODEL.source.effort,1,"text",400000,128000,"profile-parent-test","seed","parent-contract",0);
      db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,1,?,?,?,0)")
        .run(MODEL.profileDigest,P.sandboxProfileId,P.sandboxProfileDigest);
    }
    db.exec("COMMIT");
  } catch(error) {
    try {db.exec("ROLLBACK");} catch { /* Preserve the original setup error if SQLite already aborted. */ }
    throw error;
  }
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
  for(const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS)
    assert.equal((db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(object.name) as {sql:string}).sql,object.sql);
  const pTriggerNames=[...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS]
    .map(sql=>/^CREATE TRIGGER (\w+)/u.exec(sql)![1]!);
  assert.equal(pTriggerNames.length,6);
  assert.deepEqual((db.prepare("SELECT name FROM sqlite_schema WHERE type='trigger' AND tbl_name IN ('platform_sandbox_profiles','platform_authority_state_model_profile') ORDER BY name")
    .all() as Array<{name:string}>).map(row=>row.name),pTriggerNames.sort());
  const expectedNames=[...REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS.map(object=>object.name),
    "platform_sandbox_profiles","platform_authority_state_model_profile",...pTriggerNames,
    ...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.map(sql=>/^CREATE (?:TABLE|TRIGGER|INDEX) (\w+)/u.exec(sql)![1]!)].sort();
  assert.deepEqual((db.prepare("SELECT name FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*' ORDER BY name")
    .all() as Array<{name:string}>).map(row=>row.name),expectedNames);
}
function profileSnapshot(db:Native) {
  return JSON.stringify(db.prepare("SELECT rowid,* FROM platform_sandbox_profiles ORDER BY rowid").all()
    .map(row=>({...row as object})));
}
function rejectsUnchanged(db:Native,action:()=>unknown,pattern:RegExp) {
  const before=profileSnapshot(db);
  assert.throws(action,pattern);
  assert.equal(profileSnapshot(db),before);
  assert.equal((db.prepare("SELECT count(*) AS n FROM platform_sandbox_profiles").get() as {n:number}).n,1);
}
// A private test child probes the P key; it is never a production parent, manifest or Stage-4 owner.
const PROBE = `CREATE TABLE profile_parent_key_probe (
  probe_id INTEGER PRIMARY KEY,
  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL,
  base_image_digest TEXT COLLATE BINARY NOT NULL,
  FOREIGN KEY (sandbox_profile_id,sandbox_profile_digest,base_image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id,sandbox_profile_digest,base_image_digest)
) STRICT`;
function probe(db:Native,ordinal=1,id:string=P.sandboxProfileId,digest:string=P.sandboxProfileDigest,image:string=P.baseImageDigest) {
  db.prepare("INSERT INTO profile_parent_key_probe VALUES (?,?,?,?)").run(ordinal,id,digest,image);
}

for(const driver of ["node:sqlite","better-sqlite3"] as const) {
  test(`${driver}: P has exactly its three BINARY non-partial profile candidate keys`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);
      const indexes=db.prepare("SELECT name,partial FROM pragma_index_list('platform_sandbox_profiles') WHERE [unique]=1")
        .all() as Array<{name:string;partial:number}>;
      assert.deepEqual(indexes.map(i=>i.name).sort(),[1,2,3].map(n=>`sqlite_autoindex_platform_sandbox_profiles_${n}`));
      const keys=indexes.map(i=>{
        assert.equal(i.partial,0);
        const key=(db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as
          Array<{name:string;coll:string}>).map(c=>{assert.equal(c.coll,"BINARY");return c.name;}).join(",");
        const ordinal=Number(i.name.slice(-1));
        assert.equal(key,["sandbox_profile_id","sandbox_profile_id,sandbox_profile_digest",
          "sandbox_profile_id,sandbox_profile_digest,base_image_digest"][ordinal-1]);
        return key;
      });
      assert.deepEqual(keys.sort(),["sandbox_profile_id","sandbox_profile_id,sandbox_profile_digest",
        "sandbox_profile_id,sandbox_profile_digest,base_image_digest"].sort());
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE name='platform_sandbox_profiles'").get() as object},{wr:0,strict:1});
    } finally {db.close();}
  });
  test(`${driver}: real P permits exact triple child commit and rejects each mismatching parent byte`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);db.exec(PROBE);
      db.exec("BEGIN IMMEDIATE");probe(db);db.exec("COMMIT");
      for(const [id,digest,image] of [[SECOND.sandboxProfileId,P.sandboxProfileDigest,P.baseImageDigest],
        [P.sandboxProfileId,SECOND.sandboxProfileDigest,P.baseImageDigest],
        [P.sandboxProfileId,P.sandboxProfileDigest,SECOND.baseImageDigest],
        [P.sandboxProfileId,P.sandboxProfileDigest,P.baseImageDigest.toUpperCase()]]) {
        assert.throws(()=>probe(db,2,id!,digest!,image!),/FOREIGN KEY constraint failed/u);
        assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,1);
      }
      assert.throws(()=>db.prepare("INSERT INTO profile_parent_key_probe VALUES (2,?,?,NULL)").run(P.sandboxProfileId,P.sandboxProfileDigest),/NOT NULL/u);
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
    } finally {db.close();}
  });
  for(const authority of [false,true]) for(const recursive of [0,1])
    test(`${driver}: all-domain retention with selector=${authority}, recursive=${recursive}`,()=>{
      const db=open(driver);
      try {
        installRealParents(db,authority);
        // OFF is a deliberately unsupported-mode negative control, not an operating-mode option.
        db.exec(`PRAGMA recursive_triggers=${recursive}`);
        for(const [profile,rowid] of [[P,null],[P,1],[SECOND,1],[SECOND,2]] as const)
          rejectsUnchanged(db,()=>insertProfile(db,profile,"INSERT OR REPLACE",rowid),/sandbox profile singleton already exists/u);
        for(const target of ["sandbox_profile_id","sandbox_profile_id,sandbox_profile_digest"])
          rejectsUnchanged(db,()=>insertProfile(db,P,"INSERT",null,
            `ON CONFLICT (${target}) DO UPDATE SET created_reason='rewritten'`),/sandbox profile singleton already exists/u);
        for(const column of ["rowid",...profileFields])
          rejectsUnchanged(db,()=>db.prepare(`UPDATE OR REPLACE platform_sandbox_profiles SET ${column}=${column}`).run(),/sandbox profile is immutable/u);
        rejectsUnchanged(db,()=>db.prepare("UPDATE OR REPLACE platform_sandbox_profiles SET rowid=2").run(),/sandbox profile is immutable/u);
        rejectsUnchanged(db,()=>db.prepare("DELETE FROM platform_sandbox_profiles").run(),/sandbox profile is retained/u);
        if(authority)rejectsUnchanged(db,()=>db.prepare("UPDATE platform_authority_state SET active_sandbox_profile_id=?,active_sandbox_profile_digest=? WHERE singleton=1")
          .run(SECOND.sandboxProfileId,SECOND.sandboxProfileDigest),/sandbox profile selector is immutable/u);
        assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
      } finally {db.close();}
    });
  test(`${driver}: new triple conflict target is resolved and rejected by the existing singleton guard`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);
      rejectsUnchanged(db,()=>insertProfile(db,P,"INSERT",null,
        "ON CONFLICT (sandbox_profile_id,sandbox_profile_digest,base_image_digest) DO UPDATE SET created_reason='rewritten'"),
      /sandbox profile singleton already exists/u);
    } finally {db.close();}
  });
  test(`${driver}: exact child rollback and retry preserve the retained real profile`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);db.exec(PROBE);
      const before=profileSnapshot(db);
      db.exec("BEGIN IMMEDIATE");probe(db);db.exec("ROLLBACK");
      assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,0);
      assert.equal(profileSnapshot(db),before);
      db.exec("BEGIN IMMEDIATE");probe(db);db.exec("COMMIT");
      assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,1);
      assert.equal(profileSnapshot(db),before);
    } finally {db.close();}
  });
  test(`${driver}: committed triple child survives opposite-driver reopen with unchanged canonical parent`,()=>{
    const dir=mkdtempSync(join(tmpdir(),"profile-parent-contract-")),path=join(dir,"authority.sqlite");
    let db:Native|undefined;
    try {
      db=open(driver,path);installRealParents(db);db.exec(PROBE);probe(db);db.close();db=undefined;
      db=open(driver==="node:sqlite"?"better-sqlite3":"node:sqlite",path);
      assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,1);
      const row=db.prepare("SELECT canonical_profile_bytes FROM platform_sandbox_profiles").get() as {canonical_profile_bytes:Uint8Array};
      assert.deepEqual(Buffer.from(row.canonical_profile_bytes),Buffer.from(P.canonicalProfileBytes));
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
      assert.throws(()=>probe(db!,2,P.sandboxProfileId,P.sandboxProfileDigest,SECOND.baseImageDigest),/FOREIGN KEY/u);
    } finally {db?.close();rmSync(dir,{recursive:true,force:true});}
  });
}
````

## Literal postimage: skeleton/runtime/src/platform/sandbox-profile-v1.test.ts

SHA-256: `e136693e1b6910c2b756db98237edb22604f99e0d771392aae7f512b3bd15a86`; LF / bytes: 436 / 17285.

````ts
import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import test from "node:test";
import {
  SandboxProfileV1ValidationError,
  createCanonicalFinalV12SandboxProfile,
  parseCanonicalFinalV12SandboxProfile,
} from "./sandbox-profile-v1.ts";

const IMAGE_DIGEST = "a".repeat(64);
const CONFIGURED_IMAGE_REFERENCE = `registry.example/agent-runtime@sha256:${IMAGE_DIGEST}`;
const RESOURCE_LIMITS = Object.freeze({
  commandDurationMs: 30_000,
  cpuMillis: 1_000,
  memoryBytes: 536_870_912,
  outputBytesMax: 1_048_576,
  pidsMax: 256,
  turnDurationMs: 120_000,
  workspaceBytesMax: 1_073_741_824,
  workspaceFilesMax: 100_000,
});

const RESOURCE_LIMITS_BYTES =
  '{"command_duration_ms":30000,"cpu_millis":1000,"memory_bytes":536870912,"output_bytes_max":1048576,"pids_max":256,"turn_duration_ms":120000,"workspace_bytes_max":1073741824,"workspace_files_max":100000}';
const NETWORK_POLICY_BYTES =
  '{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"}';
const GUEST_CONTRACT_BYTES =
  '{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true}';
const PROFILE_BYTES =
  `{"adapter_kind":"DOCKER_PREVIEW","base_image_digest":"${IMAGE_DIGEST}",` +
  `"configured_image_reference":"${CONFIGURED_IMAGE_REFERENCE}",` +
  `"guest_contract":${GUEST_CONTRACT_BYTES},"network_policy":${NETWORK_POLICY_BYTES},` +
  `"resource_limits":${RESOURCE_LIMITS_BYTES},"schema_version":1}`;

const EXPECTED_DIGESTS = Object.freeze({
  resourceLimits: "1b544dd94ca29402ad10beb8afb015177688dfece86c1d523a41a2d308792b5f",
  networkPolicy: "8703568d099dde1c4bb550e6995f2c6277f6e33ac5fdc0a1a067dd5ff67b6b73",
  guestContract: "6ca63ecb5259c23b63236aa0f5a3761ab4e2d177892b4edd95d8954228e23d5f",
  profile: "812acbb4e34c903dd773d900a572b9b914ff448ff3829a65828892d93424a0fc",
});

function seed(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    configuredImageReference: CONFIGURED_IMAGE_REFERENCE,
    resourceLimits: { ...RESOURCE_LIMITS },
    ...overrides,
  };
}

function rejection(action: () => unknown, path: string): void {
  assert.throws(
    action,
    (error: unknown) => error instanceof SandboxProfileV1ValidationError && error.path === path,
  );
}

function sha256WithDomain(domain: string, objectBytes: string): string {
  return crypto
    .createHash("sha256")
    .update(Buffer.from(domain, "ascii"))
    .update(Buffer.from([0]))
    .update(Buffer.from(objectBytes, "utf8"))
    .digest("hex");
}

test("createCanonicalFinalV12SandboxProfile freezes the exact v1 bytes and identities", () => {
  const profile = createCanonicalFinalV12SandboxProfile(seed());

  assert.equal(profile.schemaVersion, 1);
  assert.equal(profile.adapterKind, "DOCKER_PREVIEW");
  assert.equal(profile.configuredImageReference, CONFIGURED_IMAGE_REFERENCE);
  assert.equal(profile.baseImageDigest, IMAGE_DIGEST);
  assert.deepEqual(profile.resourceLimits, RESOURCE_LIMITS);
  assert.deepEqual(profile.networkPolicy, {
    managementTransport: "LOOPBACK_TCP",
    tenantEgress: "DENY_ALL",
  });
  assert.deepEqual(profile.guestContract, {
    guestPort: 9090,
    isolatedRequired: true,
    networkIsolatedRequired: true,
    openat2ResolveRequired: true,
    root: "/",
    tenantExecHardenedRequired: true,
  });
  assert.equal(profile.resourceLimitsObjectBytes.toString("utf8"), RESOURCE_LIMITS_BYTES);
  assert.equal(profile.networkPolicyObjectBytes.toString("utf8"), NETWORK_POLICY_BYTES);
  assert.equal(profile.guestContractObjectBytes.toString("utf8"), GUEST_CONTRACT_BYTES);
  assert.equal(profile.canonicalProfileBytes.toString("utf8"), PROFILE_BYTES);
  assert.equal(profile.resourceLimitsDigest, EXPECTED_DIGESTS.resourceLimits);
  assert.equal(profile.networkPolicyDigest, EXPECTED_DIGESTS.networkPolicy);
  assert.equal(profile.guestContractDigest, EXPECTED_DIGESTS.guestContract);
  assert.equal(profile.sandboxProfileDigest, EXPECTED_DIGESTS.profile);
  assert.equal(profile.sandboxProfileId, `sbp_${EXPECTED_DIGESTS.profile}`);
  for (const digest of [
    profile.resourceLimitsDigest,
    profile.networkPolicyDigest,
    profile.guestContractDigest,
    profile.sandboxProfileDigest,
  ]) {
    assert.match(digest, /^[a-f0-9]{64}$/);
  }
  assert.ok(Object.isFrozen(profile));
  assert.ok(Object.isFrozen(profile.resourceLimits));
  assert.ok(Object.isFrozen(profile.networkPolicy));
  assert.ok(Object.isFrozen(profile.guestContract));
});

test("all four digests use domain, NUL separator, and exact declared object bytes", () => {
  const profile = createCanonicalFinalV12SandboxProfile(seed());
  const cases = [
    ["agent-platform/sandbox-resource-limits/v1", RESOURCE_LIMITS_BYTES, profile.resourceLimitsDigest],
    ["agent-platform/sandbox-network-policy/v1", NETWORK_POLICY_BYTES, profile.networkPolicyDigest],
    ["agent-platform/sandbox-guest-contract/v1", GUEST_CONTRACT_BYTES, profile.guestContractDigest],
    ["agent-platform/sandbox-profile/v1", PROFILE_BYTES, profile.sandboxProfileDigest],
  ] as const;

  for (const [domain, bytes, actual] of cases) {
    assert.equal(actual, sha256WithDomain(domain, bytes));
    assert.notEqual(
      actual,
      crypto.createHash("sha256").update(domain, "ascii").update(bytes, "utf8").digest("hex"),
    );
    assert.notEqual(
      actual,
      crypto.createHash("sha256").update(domain, "ascii").update(bytes, "utf8").update(Buffer.from([0])).digest("hex"),
    );
  }
});

test("returned bytes are defensive copies and semantic input is snapshotted", () => {
  const mutableLimits: Record<string, number> = { ...RESOURCE_LIMITS };
  const profile = createCanonicalFinalV12SandboxProfile({
    configuredImageReference: CONFIGURED_IMAGE_REFERENCE,
    resourceLimits: mutableLimits,
  });
  mutableLimits.cpuMillis = 7;
  assert.equal(profile.resourceLimits.cpuMillis, 1_000);

  for (const read of [
    () => profile.resourceLimitsObjectBytes,
    () => profile.networkPolicyObjectBytes,
    () => profile.guestContractObjectBytes,
    () => profile.canonicalProfileBytes,
  ]) {
    const before = read();
    const expected = Buffer.from(before);
    before.fill(0);
    assert.deepEqual(read(), expected);
  }
});

test("the semantic seed accepts exactly image plus finite resource limits", () => {
  const missingImage = seed();
  delete missingImage.configuredImageReference;
  rejection(() => createCanonicalFinalV12SandboxProfile(missingImage), "sandboxProfileSeed");

  const missingLimits = seed();
  delete missingLimits.resourceLimits;
  rejection(() => createCanonicalFinalV12SandboxProfile(missingLimits), "sandboxProfileSeed");

  for (const forbidden of [
    "adapterKind",
    "networkPolicy",
    "guestContract",
    "sandboxProfileId",
    "sandboxProfileDigest",
    "attribution",
  ]) {
    rejection(() => createCanonicalFinalV12SandboxProfile({ ...seed(), [forbidden]: "caller authority" }), "sandboxProfileSeed");
  }

  const missingLimit = { ...RESOURCE_LIMITS } as Record<string, unknown>;
  delete missingLimit.pidsMax;
  rejection(
    () => createCanonicalFinalV12SandboxProfile(seed({ resourceLimits: missingLimit })),
    "sandboxProfileSeed.resourceLimits",
  );
  rejection(
    () => createCanonicalFinalV12SandboxProfile(seed({ resourceLimits: { ...RESOURCE_LIMITS, unlimited: true } })),
    "sandboxProfileSeed.resourceLimits",
  );
});

test("seed validation rejects accessors, symbols, prototypes, and proxies", () => {
  const accessor = seed();
  Object.defineProperty(accessor, "configuredImageReference", {
    enumerable: true,
    get: () => CONFIGURED_IMAGE_REFERENCE,
  });
  rejection(
    () => createCanonicalFinalV12SandboxProfile(accessor),
    "sandboxProfileSeed.configuredImageReference",
  );

  const symbol = seed();
  Object.defineProperty(symbol, Symbol("hidden"), { value: true });
  rejection(() => createCanonicalFinalV12SandboxProfile(symbol), "sandboxProfileSeed");
  rejection(() => createCanonicalFinalV12SandboxProfile(new (class { })()), "sandboxProfileSeed");
  rejection(() => createCanonicalFinalV12SandboxProfile(new Proxy(seed(), {})), "sandboxProfileSeed");

  const proxiedLimits = new Proxy({ ...RESOURCE_LIMITS }, {});
  rejection(
    () => createCanonicalFinalV12SandboxProfile(seed({ resourceLimits: proxiedLimits })),
    "sandboxProfileSeed.resourceLimits",
  );
});

test("all resource limits must be positive JSON safe integers", () => {
  const invalidValues: readonly unknown[] = [
    0,
    -0,
    -1,
    1.5,
    Number.MAX_SAFE_INTEGER + 1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    "1",
    "unlimited",
    null,
    1n,
  ];
  for (const key of Object.keys(RESOURCE_LIMITS)) {
    for (const value of invalidValues) {
      rejection(
        () => createCanonicalFinalV12SandboxProfile(seed({
          resourceLimits: { ...RESOURCE_LIMITS, [key]: value },
        })),
        `sandboxProfileSeed.resourceLimits.${key}`,
      );
    }
  }

  const maximum = createCanonicalFinalV12SandboxProfile(seed({
    resourceLimits: { ...RESOURCE_LIMITS, workspaceBytesMax: Number.MAX_SAFE_INTEGER },
  }));
  assert.equal(maximum.resourceLimits.workspaceBytesMax, Number.MAX_SAFE_INTEGER);
});

test("configured image references accept exact DNS registries, ports, paths, and maximum name bytes", () => {
  const suffix = `@sha256:${IMAGE_DIGEST}`;
  const maximumHostname = [
    "a".repeat(63),
    "b".repeat(63),
    "c".repeat(63),
    "d".repeat(61),
  ].join(".");
  assert.equal(maximumHostname.length, 253);
  const maximumName = `${maximumHostname}/r`;
  assert.equal(maximumName.length, 255);

  const validReferences = [
    `registry.example/agent-runtime${suffix}`,
    `registry.example:65535/team/agent__runtime--v1.release${suffix}`,
    `localhost:1/repository${suffix}`,
    `${maximumName}${suffix}`,
  ];
  for (const configuredImageReference of validReferences) {
    const profile = createCanonicalFinalV12SandboxProfile(seed({ configuredImageReference }));
    assert.equal(profile.configuredImageReference, configuredImageReference);
    assert.equal(profile.baseImageDigest, IMAGE_DIGEST);
    assert.equal(
      parseCanonicalFinalV12SandboxProfile(profile.canonicalProfileBytes).sandboxProfileDigest,
      profile.sandboxProfileDigest,
    );
  }
  assert.equal(Buffer.byteLength(`${maximumName}${suffix}`, "ascii"), 327);
});

test("configured image references reject mutable, non-DNS, non-Distribution, and oversized names", () => {
  const suffix = `@sha256:${IMAGE_DIGEST}`;
  const maximumHostname = [
    "a".repeat(63),
    "b".repeat(63),
    "c".repeat(63),
    "d".repeat(61),
  ].join(".");
  const invalidReferences = [
    `registry.example/agent runtime${suffix}`,
    `registry.example/agent\nruntime${suffix}`,
    `/agent-runtime${suffix}`,
    `registry.example//agent-runtime${suffix}`,
    `registry.example/agent/../runtime${suffix}`,
    `registry.example/Agent-runtime${suffix}`,
    `registry.example/agent-runtime:latest${suffix}`,
    `registry.example/agent-runtime@other${suffix}`,
    `127.0.0.1/agent-runtime${suffix}`,
    `999.999.999.999/agent-runtime${suffix}`,
    `127.0.0.1:5000/agent-runtime${suffix}`,
    `[::1]/agent-runtime${suffix}`,
    `[::1]:5000/agent-runtime${suffix}`,
    `2001:db8::1/agent-runtime${suffix}`,
    `Registry.example/agent-runtime${suffix}`,
    `-registry.example/agent-runtime${suffix}`,
    `registry-.example/agent-runtime${suffix}`,
    `registry..example/agent-runtime${suffix}`,
    `${"a".repeat(64)}.example/agent-runtime${suffix}`,
    `registry_example/agent-runtime${suffix}`,
    `localhost/agent-runtime${suffix}`,
    `localhost:0/agent-runtime${suffix}`,
    `localhost:01/agent-runtime${suffix}`,
    `localhost:65536/agent-runtime${suffix}`,
    `localhost:/agent-runtime${suffix}`,
    `localhost:+1/agent-runtime${suffix}`,
    `${maximumHostname}/rr${suffix}`,
    `registry.example/雪${suffix}`,
    `registry.example/.agent-runtime${suffix}`,
    `registry.example/agent-runtime_${suffix}`,
    `registry.example/agent-runtime${suffix}x`,
    `registry.example/agent-runtime@SHA256:${IMAGE_DIGEST}`,
    `registry.example/agent-runtime@sha256:${"A".repeat(64)}`,
    `registry.example/agent-runtime${suffix}:latest`,
    `@sha256:${IMAGE_DIGEST}`,
    `registry.example/@sha256:${IMAGE_DIGEST}`,
    `registry.example/agent-runtime\0${suffix}`,
    `registry.example/\ud800${suffix}`,
  ];
  for (const value of invalidReferences) {
    rejection(
      () => createCanonicalFinalV12SandboxProfile(seed({ configuredImageReference: value })),
      "sandboxProfileSeed.configuredImageReference",
    );
  }
});

test("parseCanonicalFinalV12SandboxProfile round-trips exact Buffer and Uint8Array bytes", () => {
  const fromBuffer = parseCanonicalFinalV12SandboxProfile(Buffer.from(PROFILE_BYTES));
  const fromArray = parseCanonicalFinalV12SandboxProfile(new Uint8Array(Buffer.from(PROFILE_BYTES)));
  assert.equal(fromBuffer.sandboxProfileId, `sbp_${EXPECTED_DIGESTS.profile}`);
  assert.equal(fromArray.sandboxProfileDigest, EXPECTED_DIGESTS.profile);
  assert.equal(fromBuffer.canonicalProfileBytes.toString("utf8"), PROFILE_BYTES);
});

test("parser rejects reordered, padded, duplicate, and nonminimal JSON", () => {
  const parsed = JSON.parse(PROFILE_BYTES) as Record<string, unknown>;
  const reordered = JSON.stringify({ schema_version: parsed.schema_version, ...parsed });
  const resourceLimits = parsed.resource_limits as Record<string, unknown>;
  const reorderedLimits = JSON.stringify({
    ...parsed,
    resource_limits: {
      workspace_files_max: resourceLimits.workspace_files_max,
      ...resourceLimits,
    },
  });
  const nonminimalConfiguredReferenceEscape = PROFILE_BYTES.replace("registry", "\\u0072egistry");
  const exponentInteger = PROFILE_BYTES.replace(
    '"command_duration_ms":30000',
    '"command_duration_ms":3e4',
  );
  const duplicateKey = PROFILE_BYTES.replace(
    '"schema_version":1}',
    '"schema_version":1,"schema_version":1}',
  );
  for (const bytes of [
    reordered,
    reorderedLimits,
    ` ${PROFILE_BYTES}`,
    `${PROFILE_BYTES}\n`,
    nonminimalConfiguredReferenceEscape,
    exponentInteger,
    duplicateKey,
  ]) {
    rejection(
      () => parseCanonicalFinalV12SandboxProfile(Buffer.from(bytes)),
      "canonicalFinalV12SandboxProfileBytes",
    );
  }
});

test("parser rejects missing, additional, and wrong derived profile values", () => {
  const mutate = (mutation: (profile: Record<string, unknown>) => void): Buffer => {
    const profile = JSON.parse(PROFILE_BYTES) as Record<string, unknown>;
    mutation(profile);
    return Buffer.from(JSON.stringify(profile));
  };

  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { delete profile.adapter_kind; })),
    "sandboxProfile",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { profile.extra = true; })),
    "sandboxProfile",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { profile.adapter_kind = "FIRECRACKER_ALPHA"; })),
    "sandboxProfile.adapter_kind",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { profile.base_image_digest = "b".repeat(64); })),
    "sandboxProfile.base_image_digest",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => {
      (profile.network_policy as Record<string, unknown>).tenant_egress = "ALLOW_ALL";
    })),
    "sandboxProfile.network_policy.tenant_egress",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => {
      (profile.guest_contract as Record<string, unknown>).guest_port = 8080;
    })),
    "sandboxProfile.guest_contract.guest_port",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(mutate((profile) => {
      (profile.resource_limits as Record<string, unknown>).pids_max = 0;
    })),
    "sandboxProfile.resource_limits.pids_max",
  );
});

test("parser rejects malformed byte containers, UTF-8, BOM, and lone surrogates", () => {
  const invalidUtf8 = Buffer.from([0x7b, 0x22, 0xc3, 0x28, 0x22, 0x7d]);
  const bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(PROFILE_BYTES)]);
  const loneSurrogate = Buffer.from(PROFILE_BYTES.replace("registry", "\\ud800registry"));
  for (const value of [invalidUtf8, bom]) {
    rejection(() => parseCanonicalFinalV12SandboxProfile(value), "canonicalFinalV12SandboxProfileBytes");
  }
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(loneSurrogate),
    "sandboxProfile.configured_image_reference",
  );

  rejection(() => parseCanonicalFinalV12SandboxProfile("not bytes"), "canonicalFinalV12SandboxProfileBytes");
  rejection(() => parseCanonicalFinalV12SandboxProfile(Buffer.alloc(0)), "canonicalFinalV12SandboxProfileBytes");
  rejection(() => parseCanonicalFinalV12SandboxProfile(new Uint16Array(4)), "canonicalFinalV12SandboxProfileBytes");
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(new Proxy(Buffer.from(PROFILE_BYTES), {})),
    "canonicalFinalV12SandboxProfileBytes",
  );
  rejection(
    () => parseCanonicalFinalV12SandboxProfile(Buffer.alloc(8 * 1_024 + 1)),
    "canonicalFinalV12SandboxProfileBytes",
  );
});
````
