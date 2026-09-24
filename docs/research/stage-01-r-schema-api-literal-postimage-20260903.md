# Corrected Stage 1 R schema/API literal postimage candidate

- Rendered: 2026-09-03, Asia/Shanghai
- Branch: feat/assistant-ui-agent-messaging
- HEAD: 0d6c56d9bf17a468300880ee98086d32f1b72a3d
- Status: [U] CANDIDATE / NOT FROZEN / NO IMPLEMENTATION AUTHORITY
- Scope: corrected Stage 1 only: complete R schema plus canonical/pure authority API core
- Compatibility: none; no alias, migration, fallback, predecessor digest, fixture parent, second opener or partial publisher

This candidate is prepared under Decisions #57–#58. It is not a Boss-confirmed postimage. The exact whole-SHA
confirmation gate remains open; no production source or package byte is changed by this document.

## 1. Boundary and cut

Stage 1 must provide one executable, falsifiable R schema/canonical-pure-API core. The schema file is retained
exactly from the frozen Stage-0 input. The API candidate retains the pure data contracts, canonical request,
random-id, capability/provenance and tag-0b Session-create authority through its terminal function, then stops
before the first concrete Agent-create/Policy-grant provider, writer or assembly declaration. The candidate
ends at the terminal LF of the tag-0b function; the separator blank line, the first deferred declaration
`export type RegistryAgentCreateAdmissionV12 =`, and every following byte are Stage-5-owned.

`[V]` The candidate therefore does not include a concrete writer, reader implementation, reopen implementation,
assembly, production opener, configured/global classifier, PI-A-R, B1/B2/B3 physical parent, F01–F18, root/shared
record, publisher or product route. The pure RegistryAdminPolicyReaderV12/WriterV12 interfaces are semantic
contracts only; no concrete DB role or SQL implementation is included.

## 2. Predecessor and cross-input identities

`[V]` Every identity row below whose stated byte identity is present in this checkout is independently rehashed with
`sha256sum`/`wc -l -c` on 2026-09-03; rows explicitly marked `[U]` are historical byte inputs that are not
locally reproducible.

| Input | Identity / SHA-256 | LF / bytes (if file) | Role |
|---|---|---:|---|
| current stage-order confirmation commit | 0d6c56d9bf17a468300880ee98086d32f1b72a3d | n/a (commit) | current HEAD and handoff carrier |
| Stage-0 evidence commit | 96c58ca27f76a09da3f522cdd62cf1cf167eb092 | n/a (commit) | recorded Stage-0 evidence parent |
| Stage-0 completion receipt (handoff-recorded, absent locally) | d2e1ed49711b677d1e05da852539cf5bebf8c35ec71b31c7562cbd6c91b6872a | 84 / 5,921 | `[U]` historical input; not locally reproducible |
| historical S0-09 source postimage (postimage bytes absent; path tracked; abbreviated handoff identity) | a38a4380…c5ffd9 | `[U]` bytes/complete SHA unavailable locally | uncommitted S0-09 input |
| historical S0-09 test postimage (postimage bytes absent; path tracked; abbreviated handoff identity) | c32242ee…0b64c2 | `[U]` bytes/complete SHA unavailable locally | uncommitted S0-09 input |
| historical pre-correction worktree inventory (absent locally) | 56c22178cd20ceac2b6143e24240f2f2783ce0f96b8fca28d004475692120c03 | `[U]` historical input; not locally reproducible | preserve-only anchor |
| stage-order packet | 5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12 | 509 / 50,361 | Decision #57 SO01–SO10 |
| stage-order receipt | 818b27479dea45de7eb4b9652919a9c5b8fc6ee5bacbe45ec72569672d91b11c | 85 / 4,936 | Boss selection |
| terminal packet review | e72e2d39d97fbb3234a380b754dbc0cb0cbdb65f52ae388d205ebd00ea706a75 | 128 / 8,717 | independent Opus/Fable correction review |
| selection checkpoint | 853fddd605719e41d35946b83f6a78cfa849ea9d1228f6c97aee4656bf0bbb46 | 185 / 11,998 | Boss stage-order choice |
| corrected canonical execution plan | fcd3a2259cecee006877d1f55bebfa0018652362dd7d78281365f0ff0d037ec3 | 667 / 39,821 | Stage 1–16 execution authority |
| corrected implementation inventory | 8611c7f50f0bedd4b9b75ed820c416244444a1cfeab27e4cd6e66dfe28806c11 | 627 / 51,013 | work-package inputs |
| corrected remaining-plan handoff | ad91da8e5b9e6437ef2502dc0ccb185795283eb0bc1a2268bfc1c52190c7e5a1 | 1,014 / 79,767 | persistent-goal continuation |
| accepted decision ledger through #58 | 08ee91fc5afcc7f93cbf1eeb7edfa9febb52109c224da512e6fed6ac475ada57 | 6,165 / 481,060 | accepted mechanisms |
| source handoff itself | 792e003f6428032c7aee097301416286b3f3fc823b58d15fc227bf5f7d2214b6 | 212 / 13,345 | corrected Stage-1 predecessor handoff |
| R schema source | 36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f | 3,147 / 177,925 | Stage-1 schema postimage candidate |
| current R API source (pre-cut) | b02d168e2eb28355532cf8a2d606d12e46599ac5543c174c05461eccb7741902 | 5,547 / 209,995 | current input only; later Stage-5 bytes present |
| R API candidate (through tag-0b) | 590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8 | 3,478 / 120,410 | Stage-1 pure/API postimage candidate |
| package.json candidate annex (full postimage, neither-option draft) | bcec1d1985cba840a6390260589b3c87e38af2611d5889162df0cff0050b39b6 | 97 / 11,822 | candidate gate script plus unchanged package/dependency bytes; requires A/B regeneration |
| Stage-1 boundary RED test | 26e4c5a9c525dae52a8649287111f1e9f15266bd0a5319f37b81b47b5e9767c6 | 47 / 2,412 | must-not Stage-5 boundary oracle |
| Stage-1 canonical characterization test | b9e411c0f06813cc9b89a75feca64e7d663bdc4368aa66756c3267c83269490e | 86 / 3,316 | canonical route/frozen-value/closed-error oracle |
| Stage-1 tag-0b authority test | 041ca798e62a5a4329e82a81404834bd34c48fd341ef8e857cda309ebf39a615 | 196 / 9,626 | Session-create capability/provenance/receiver/rebinding/null-title oracle |
| retained random-id test input | ca5c92cc4b6ceb3aab21700085194fcc037e5628d0baa285693020b7d2a3a32c | 123 / 3,954 | existing Stage-1 test; no postimage change |
| retained compile-surface manifest | 7045ac17a216adced79351104b2554a7362a257627da0cfb7e0b58ba4ed8c894 | 15 / 326 | current `tsconfig.json`; Option-A material input |
| sqlite SQL normalizer | e8793c4a7aa0eb2f01794a3b4a7ec09cefe9ff6799fb3d87b7198abbf337c8aa | 355 / 11,257 | frozen Stage-1 value input |
| publication-kernel types | f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874 | 1,434 / 43,358 | frozen type-only Stage-1 input |

`[V]` Repo-relative path lookup for every file identity above (commit rows are intentionally pathless): stage-order
packet = `docs/research/stage-order-dependency-cycle-correction-confirmation-packet-20260902.md`; stage-order receipt =
`docs/research/stage-order-dependency-cycle-correction-acceptance-receipt-20260902.md`; terminal packet review =
`docs/reviews/internal-alpha/stage-order-dependency-cycle-correction-20260902.md`; selection checkpoint =
`docs/handoffs/stage-order-correction-selection-checkpoint-20260902.md`; corrected canonical execution plan =
`docs/implementation-stage-execution-plan.md`; corrected implementation inventory =
`docs/remaining-implementation-plan.md`; corrected remaining-plan handoff = `docs/remaining-plan-handoff.md`;
accepted decision ledger = `docs/decisions.md`; source handoff =
`docs/handoffs/stage-00-to-corrected-stage-01-20260902.md`; R schema source and candidate =
`skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts`; current R API source and candidate =
`skeleton/runtime/src/platform/registry-admin-policy-v12.ts`; package annex = `skeleton/runtime/package.json`;
random-id test = `skeleton/runtime/src/platform/registry-admin-policy-v12-random-id.test.ts`; compile-surface
manifest = `skeleton/runtime/tsconfig.json`;
boundary test = `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts`; canonical test =
`skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts`; tag-0b test =
`skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts`; sqlite SQL normalizer =
`skeleton/runtime/src/sqlite-schema-sql.ts`; publication-kernel types =
`skeleton/runtime/src/platform/control-plane-publication-kernel.ts`; historical completion receipt =
`docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md`; historical S0-09 source/test paths =
`skeleton/runtime/src/platform/registry-admin-policy-v12-local-reopen-sqlite.ts` and its matching
`registry-admin-policy-v12-local-reopen-sqlite.test.ts`; historical worktree inventory =
`docs/handoffs/stage-00-to-stage-01-worktree-inventory-20260902.md`. The absent historical receipt and S0-09
postimages remain `[U]` (not locally rehashable).

`[V]` The B1 Session-genesis/tag-0b semantic declarations are frozen inside the R API candidate (the
590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8 byte identity). Under SO03's bidirectional
freeze rule, any Stage-4/5 change to those declarations or to any frozen Stage-1 export requires an explicit
whole-SHA supersession and rerun of every affected Stage-1 gate before the descendant generation proceeds.

`[V]` Before candidate generation the branch was at HEAD 0d6c56d9bf17a468300880ee98086d32f1b72a3d with an
empty index and no tracked, modified, or untracked paths. After generation the only untracked path is this
candidate document; the index remains empty and no existing path is modified. The checkpoint must preserve
this exact inventory and must not stage or clean unrelated work.

### 2.1 Stage-1 production/test inventory

| Surface | Current evidence | Candidate disposition |
|---|---|---|
| complete schema fragment/object inventory | `[V]` `registry-admin-policy-v12-schema.ts` and its test are present; the test executes both `node:sqlite` and `better-sqlite3` | retain exact schema bytes; rerun targeted dual-driver GREEN |
| random-id domains, entropy/view/error negatives | `[V]` `registry-admin-policy-v12-random-id.test.ts` covers nine domains, canonical encodings, view/length/backing-store negatives | retain test; rerun GREEN |
| canonical request route/frozen-value characterization | `[U]` no current dedicated inspection test | add the §3.1 characterization postimage and rerun GREEN |
| provenance and tag-0b Session-create authority | `[U]` no current caller/test exercises the retained facade | add the §3.1 tag-0b authority postimage and rerun targeted positive/negative controls |
| intended Stage-1 must-not boundary | `[U]` no current boundary oracle | add the §3.1 boundary postimage, run RED before the API cut, then GREEN after it |
| error-order and malformed canonical request negatives | `[U]` current broad consumers do not provide an isolated Stage-1 error-order oracle | keep the closed `RegistryWriterErrorV12` assertions in the new characterization tests; any additional error-order vector remains a required GREEN review gate |
| parent-dependent trigger DML | `[U]` schema source references external owner tables; no fixture parent is authorized | defer execution semantics to the owning later Stage; Stage 1 checks installation/manifest shape only |

## 3. Intended-reason RED bytes and Stage-1 characterization tests

`[V]` The current pre-GREEN API contains the concrete Stage-5 provider/assembly symbols named by the boundary
oracle. `[V]` A pre-GREEN run produced exactly one failing boundary assertion (the first marker assertion),
while the second boundary test early-returned and the canonical/tag-0b characterization tests passed. After the
frozen Stage-1 API postimage is installed, all characterization tests and the boundary oracle are expected to
pass. No test uses a guessed digest, missing module or driver-specific exception as its semantic reason.

### 3.1 Test postimage (candidate)
<!-- SOURCE_POSTIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts -->
```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

const FORBIDDEN_STAGE_5_MARKERS = [
  "RegistryAgentCreateConfiguredWriteRoleV12",
  "RegistryPolicyGrantConfiguredWriteRoleV12",
  "RegistryAgentCreateWriterV12",
  "RegistryPolicyGrantWriterV12",
  "createRegistryAgentCreateVerticalV12",
  "createRegistryPolicyGrantVerticalV12",
  "createRegistryAdminPolicyAuthorityWiringV12",
];
// Runtime value exports are a second defence derived from the source-marker sentinels.
const FORBIDDEN_STAGE_5_VALUE_EXPORTS = FORBIDDEN_STAGE_5_MARKERS.filter((marker) =>
  marker.startsWith("createRegistry"));

// These sentinels are a deliberately documented sample of the deferred surface, not a claimed closed list;
// the exact postimage SHA and terminal-export assertion provide the complete byte boundary.

function apiSource(): string {
  return readFileSync(fileURLToPath(new URL("./registry-admin-policy-v12.ts", import.meta.url)), "utf8");
}

test("Stage 1 RED rejects concrete Stage-5 R providers and assembly", async () => {
  const source = apiSource();
  const firstForbidden = FORBIDDEN_STAGE_5_MARKERS.find((marker) => source.includes(marker));
  assert.equal(firstForbidden, undefined, "Stage 1 API contains deferred Stage-5 marker: " + (firstForbidden ?? "unknown"));
  const module = await import("./registry-admin-policy-v12.ts");
  for (const name of FORBIDDEN_STAGE_5_VALUE_EXPORTS) {
    assert.equal(name in module, false, "Stage 1 API exports deferred Stage-5 symbol: " + name);
  }
});

test("Stage 1 API postimage has the required terminal pure-capability boundary", () => {
  const source = apiSource();
  // The pre-GREEN source intentionally contains deferred markers; the dedicated RED above owns that one
  // failure reason. Once those markers are gone, enforce that the terminal facade is the final export.
  if (FORBIDDEN_STAGE_5_MARKERS.some((marker) => source.includes(marker))) return;
  const terminal = "export function createRegistrySessionCreateHandleAuthorityV12(";
  const terminalStart = source.lastIndexOf(`\n${terminal}`);
  assert.notEqual(terminalStart, -1);
  const suffix = source.slice(terminalStart + 1);
  assert.equal(suffix.includes("\nexport "), false);
  assert.match(suffix, /export function createRegistrySessionCreateHandleAuthorityV12\([\s\S]*\n\}\n$/u);
});
```

<!-- SOURCE_POSTIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts -->
```ts
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import test from "node:test";

import {
  inspectCanonicalRegistryRequestV12,
  RegistryWriterErrorV12,
} from "./registry-admin-policy-v12.ts";

const CREATE_CONVERSATION_DOMAIN = Uint8Array.from(
  Buffer.from("agent-platform/registry-request/create-conversation/v1\0", "utf8"),
);
const frameText = (value: string): Uint8Array => {
  const bytes = Buffer.from(value, "utf8");
  return Uint8Array.from([
    (bytes.byteLength >>> 24) & 0xff,
    (bytes.byteLength >>> 16) & 0xff,
    (bytes.byteLength >>> 8) & 0xff,
    bytes.byteLength & 0xff,
    ...bytes,
  ]);
};
const u64 = (value: bigint): Uint8Array => Uint8Array.from([
  Number((value >> 56n) & 0xffn), Number((value >> 48n) & 0xffn),
  Number((value >> 40n) & 0xffn), Number((value >> 32n) & 0xffn),
  Number((value >> 24n) & 0xffn), Number((value >> 16n) & 0xffn),
  Number((value >> 8n) & 0xffn), Number(value & 0xffn),
]);
const frameBytes = (value: Uint8Array): Uint8Array => Uint8Array.from([
  (value.byteLength >>> 24) & 0xff,
  (value.byteLength >>> 16) & 0xff,
  (value.byteLength >>> 8) & 0xff,
  value.byteLength & 0xff,
  ...value,
]);
const CONFIGURATION_REQUEST = Uint8Array.from([
  ...Buffer.from("agent-platform/registry-request/publish-configuration/v1\0", "utf8"),
  ...frameText("agt_1111111111111111111111"), ...u64(1n), ...frameBytes(Uint8Array.of(1, 2, 3)),
]);

function expectInvalidMessage(run: () => unknown, message: string): void {
  assert.throws(run, (error: unknown) =>
    error instanceof RegistryWriterErrorV12 &&
    error.code === "INVALID_INPUT" &&
    error.message === message);
}

test("canonical request inspection returns frozen route values", () => {
  const input = Uint8Array.from(CREATE_CONVERSATION_DOMAIN);
  const result = inspectCanonicalRegistryRequestV12(input);
  assert.equal(result.routeTag, 7);
  assert.deepEqual(result.values, []);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.values), true);
  input[0] = 0;
  assert.equal(result.routeTag, 7);
});

test("canonical request inspection rejects mutation and unknown tails", () => {
  const mutatedDomain = Uint8Array.from(CREATE_CONVERSATION_DOMAIN);
  mutatedDomain[0] ^= 1;
  expectInvalidMessage(
    () => inspectCanonicalRegistryRequestV12(mutatedDomain),
    "request domain is outside the closed route set",
  );
  const unknownTail = Uint8Array.from([...CREATE_CONVERSATION_DOMAIN, 0]);
  expectInvalidMessage(
    () => inspectCanonicalRegistryRequestV12(unknownTail),
    "canonical bytes contain an unknown tail",
  );
});

test("canonical request inspection detaches byte-valued route fields", () => {
  const input = Uint8Array.from(CONFIGURATION_REQUEST);
  const result = inspectCanonicalRegistryRequestV12(input);
  assert.equal(result.routeTag, 4);
  assert.deepEqual(result.values.slice(0, 2), ["agt_1111111111111111111111", 1n]);
  const payload = result.values[2];
  assert.ok(payload instanceof Uint8Array);
  assert.deepEqual(payload, Uint8Array.of(1, 2, 3));
  input[input.length - 1] = 9;
  assert.deepEqual(payload, Uint8Array.of(1, 2, 3));
  payload[0] = 8;
  const reread = inspectCanonicalRegistryRequestV12(CONFIGURATION_REQUEST);
  assert.deepEqual(reread.values[2], Uint8Array.of(1, 2, 3));
});
```

<!-- SOURCE_POSTIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts -->
```ts
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import test from "node:test";

import {
  createRegistrySessionCreateHandleAuthorityV12,
  RegistryWriterErrorV12,
} from "./registry-admin-policy-v12.ts";

const text = (value: string): Uint8Array => Uint8Array.from(Buffer.from(value, "utf8"));
const u32 = (value: number): Uint8Array => Uint8Array.from([
  value >>> 24,
  value >>> 16,
  value >>> 8,
  value,
]);
const u64 = (value: bigint): Uint8Array => Uint8Array.from([
  Number((value >> 56n) & 0xffn), Number((value >> 48n) & 0xffn),
  Number((value >> 40n) & 0xffn), Number((value >> 32n) & 0xffn),
  Number((value >> 24n) & 0xffn), Number((value >> 16n) & 0xffn),
  Number((value >> 8n) & 0xffn), Number(value & 0xffn),
]);
const frameText = (value: string): Uint8Array => {
  const bytes = text(value);
  return Uint8Array.from([...u32(bytes.byteLength), ...bytes]);
};
const frameBytes = (value: Uint8Array): Uint8Array => Uint8Array.from([
  ...u32(value.byteLength), ...value,
]);
const optionalText = (value: string | null): Uint8Array => value === null
  ? Uint8Array.of(0)
  : Uint8Array.from([1, ...frameText(value)]);
const optionalU64 = (value: bigint | null): Uint8Array => value === null
  ? Uint8Array.of(0)
  : Uint8Array.from([1, ...u64(value)]);
const concat = (...parts: readonly Uint8Array[]): Uint8Array => Uint8Array.from(
  parts.flatMap((part) => [...part]),
);
const domain = (value: string): Uint8Array => concat(text(value), Uint8Array.of(0));
const record = (entries: readonly (readonly [string, unknown])[]): Readonly<Record<string, unknown>> => {
  const value = Object.create(null) as Record<string, unknown>;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, {
      enumerable: true,
      configurable: false,
      writable: false,
      value: entry,
    });
  }
  return Object.freeze(value);
};
const replaceRecord = (
  base: Readonly<Record<string, unknown>>,
  overrides: Readonly<Record<string, unknown>>,
): Readonly<Record<string, unknown>> => record(
  Reflect.ownKeys(base).map((key) => {
    const name = String(key);
    return [name, Object.prototype.hasOwnProperty.call(overrides, name) ? overrides[name] : base[name]] as const;
  }),
);
const id = (prefix: string, fill: string): string => `${prefix}${fill.repeat(22)}`;

const installationId = id("ins_", "A");
const conversationId = id("cnv_", "B");
const agentId = id("agt_", "C");
const sessionId = id("ses_", "D");
const request = record([
  ["orgId", "org"], ["applicationId", "app"], ["installationId", installationId],
  ["authSessionId", id("was_", "E")], ["actorId", id("act_", "F")],
  ["providerIssuer", "issuer"], ["expiresAtMs", 5_000n],
]);
const sessionInput = record([
  ["conversationId", conversationId], ["agentId", agentId], ["title", "hello"],
]);
const configurationDigest = Uint8Array.from({ length: 32 }, (_, index) => index);
const resolvedBundleDigest = Uint8Array.from({ length: 32 }, (_, index) => 255 - index);
const requestCanonicalBytes = concat(
  domain("agent-platform/registry-request/create-session/v1"),
  frameText(conversationId), frameText(agentId), optionalText("hello"),
);
const factRouteTarget = concat(
  Uint8Array.of(0x0b), frameText(conversationId), frameText(agentId), frameText(sessionId),
  optionalText("hello"), u64(1n), frameBytes(configurationDigest), frameBytes(resolvedBundleDigest),
);
const factIdentityCanonicalBytes = concat(
  domain("agent-platform/registry-fact-identity/v1"),
  frameText("svc"), frameText("app"), frameText(installationId), frameText("SESSION_CREATE"),
  frameText("ACTOR"), frameText(""), frameText(id("act_", "F")),
  u64(1n), optionalU64(1n), optionalU64(1n), optionalU64(1n), optionalU64(null), optionalU64(null),
  frameBytes(factRouteTarget),
);
const requestDigest = new Uint8Array(
  createHash("sha256").update(requestCanonicalBytes).digest(),
);
const issueInput = record([
  ["request", request], ["servicePrincipalId", "svc"], ["input", sessionInput],
  ["operationId", id("rwo_", "G")], ["assertionId", id("asn_", "H")],
  ["auditEventId", id("aud_", "I")], ["sessionId", sessionId], ["traceId", id("trc_", "J")],
  ["matchedSubjectKind", "ACTOR"], ["matchedSubjectIssuer", ""],
  ["matchedSubjectId", id("act_", "F")], ["authorizationRevision", 1n],
  ["conversationRevision", 1n], ["conversationAgentRevision", 1n],
  ["interactionGrantRevision", 1n], ["configVersion", 1n],
  ["configurationDigest", configurationDigest], ["resolvedBundleDigest", resolvedBundleDigest],
  ["issuedAtMs", 1_000n], ["expiresAtMs", 2_000n],
]);

test("tag-0b authority issues and accepts one exact Session-create capability", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(
    Uint8Array.from({ length: 32 }, (_, index) => index + 1),
  );
  assert.equal(Object.isFrozen(authority), true);
  const prepared = authority.issue(issueInput as never);
  assert.equal(Object.isFrozen(prepared), true);
  const accepted = authority.accept(prepared.operationHandle, sessionInput as never);
  assert.equal(accepted.operation.action, "SESSION_CREATE");
  assert.equal(accepted.operation.factKind, "SESSION_BINDING");
  assert.equal(accepted.conversationId, conversationId);
  assert.equal(accepted.agentId, agentId);
  assert.equal(accepted.sessionId, sessionId);
  assert.equal(accepted.title, "hello");
  assert.equal(accepted.configVersion, 1n);
  assert.deepEqual(accepted.operation.factIdentityCanonicalBytes, factIdentityCanonicalBytes);
  assert.deepEqual(accepted.operation.requestCanonicalBytes, requestCanonicalBytes);
  assert.deepEqual(accepted.operation.requestDigest, requestDigest);
  assert.deepEqual(accepted.configurationDigest, configurationDigest);
  assert.deepEqual(accepted.resolvedBundleDigest, resolvedBundleDigest);
  accepted.configurationDigest[0] = 99;
  assert.equal((authority.accept(prepared.operationHandle, sessionInput as never)).configurationDigest[0], 0);
  const nullTitleInput = record([
    ["conversationId", conversationId], ["agentId", agentId], ["title", null],
  ]);
  const nullTitlePrepared = authority.issue(replaceRecord(issueInput, { input: nullTitleInput }) as never);
  assert.equal(authority.accept(nullTitlePrepared.operationHandle, nullTitleInput as never).title, null);
});

test("tag-0b authority rejects forged receivers and binds verifier to deployment scope", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32));
  assert.throws(() => authority.issue.call(Object.create(null), issueInput as never), TypeError);
  assert.throws(() => authority.accept.call(Object.create(null), "rwh1_invalid", sessionInput as never), TypeError);
  assert.throws(
    () => authority.accept("rwh1_invalid", sessionInput as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
  const verifier = authority.registryRequestVerifier("org", "app", installationId);
  assert.deepEqual(verifier, authority.registryRequestVerifier("org", "app", installationId));
  const otherOrg = authority.registryRequestVerifier("other-org", "app", installationId);
  const otherApplication = authority.registryRequestVerifier("org", "other-app", installationId);
  const otherInstallation = authority.registryRequestVerifier("org", "app", id("ins_", "Z"));
  assert.equal(verifier.byteLength, 32);
  assert.notDeepEqual(verifier, otherOrg);
  assert.notDeepEqual(verifier, otherApplication);
  assert.notDeepEqual(verifier, otherInstallation);
  const otherSecretVerifier = createRegistrySessionCreateHandleAuthorityV12(
    new Uint8Array(32).fill(1),
  ).registryRequestVerifier("org", "app", installationId);
  assert.notDeepEqual(verifier, otherSecretVerifier);
  const prepared = authority.issue(issueInput as never);
  const otherAuthority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32).fill(1));
  assert.throws(
    () => otherAuthority.accept(prepared.operationHandle, sessionInput as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
  assert.throws(
    () => authority.accept(prepared.operationHandle.slice(0, -1), sessionInput as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
});

test("tag-0b authority rejects rebinding a handle to a different Session-create input", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32));
  const prepared = authority.issue(issueInput as never);
  const reboundInput = record([
    ["conversationId", id("cnv_", "Z")], ["agentId", agentId], ["title", "hello"],
  ]);
  const reboundAgent = record([
    ["conversationId", conversationId], ["agentId", id("agt_", "Z")], ["title", "hello"],
  ]);
  const reboundTitle = record([
    ["conversationId", conversationId], ["agentId", agentId], ["title", "other"],
  ]);
  for (const input of [reboundInput, reboundAgent, reboundTitle]) {
    assert.throws(
      () => authority.accept(prepared.operationHandle, input as never),
      (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
    );
  }
});

test("tag-0b authority reports malformed issue input as the closed writer error", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32));
  assert.throws(
    () => authority.issue(record([["request", request]]) as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
});
```

### 3.2 Full package.json postimage annex (not yet selected)

This is a complete deterministic package postimage for the candidate test set, but it is not yet a frozen
Stage-1 package identity because the §4.1 A/B disposition changes the compile/test surface. If Boss selects
the recommended fresh-only Option A, every affected script listed in §4.1, the `typecheck` compile surface,
and each transitive importer require a separate exact A-bundle postimage and SHA. If Boss selects Option B,
the boundary test itself must be superseded along with the accepted decision. In either case this annex cannot
be used as the whole-SHA package receipt until the selected alternative is rendered and rehashed.

<!-- PACKAGE_POSTIMAGE:skeleton/runtime/package.json -->
```json
{
  "name": "@agent-platform/skeleton-runtime",
  "private": true,
  "type": "module",
  "engines": {
    "node": "24.15.0"
  },
  "scripts": {
    "preinstall": "node scripts/assert-node-version.mjs",
    "typecheck": "tsc --noEmit",
    "node-package-root-agreement": "node --import tsx --test src/node-package-root-agreement.test.ts",
    "tool-execution-surface-owner": "node --import tsx --test src/tool-execution-surface-owner.test.ts",
    "walking-skeleton-gate-2": "sh scripts/run-gate-2-permission-grpc-tls.sh",
    "walking-skeleton-gate-2-linux": "sh scripts/run-gate-2-permission-grpc-tls-linux.sh",
    "conformance": "tsx src/conformance.ts",
    "control-auth": "node --import tsx src/control-auth-check.ts",
    "fleet-lifecycle": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx src/fleet-lifecycle-check.ts",
    "fleet-crash-matrix": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx src/fleet-crash-matrix.ts",
    "fleet-route-rotation": "node --import tsx src/fleet-route-rotation.ts",
    "turn-authority": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/control-plane-authority.test.ts src/fenced-session-storage.test.ts src/fleet-authority.test.ts src/turn-authority-harness.test.ts",
    "platform-registry": "node --import tsx --test src/deployment-model-profile.test.ts src/manifest-tools.test.ts src/platform/agent-assets.test.ts src/platform/agent-config-v1.test.ts src/platform/policy-recovery.test.ts src/platform/registry.test.ts src/platform/sqlite-control-plane-roles.test.ts src/platform/verified-web-identity.test.ts src/platform/verified-web-interaction.test.ts src/platform/web-authorization.test.ts src/tool-execution-surface-owner.test.ts",
    "sqlite-publication-foundation": "node --experimental-import-meta-resolve --import tsx --test src/platform/control-plane-publication-bootstrap.test.ts src/platform/control-plane-publication-kernel.test.ts src/platform/registry-v7-replacement-exclusion.test.ts src/platform/sqlite-driver-conformance.test.ts src/platform/sqlite-publication-handoff.test.ts src/platform/sqlite-control-plane-roles.test.ts",
    "fresh-v12-schema-root": "node --import tsx --test src/platform/registry-v7-schema-primitives.test.ts src/platform/control-plane-publication-catalog-v12.test.ts src/platform/sandbox-profile-v1.test.ts",
    "registry-v7-core-schema": "node --import tsx --test src/platform/registry-v7-schema-primitives.test.ts src/platform/registry-v7-core-schema.test.ts src/platform/registry-v7-core-schema-cross-driver.test.ts",
    "session-proof-ledger-v12-schema": "node --import tsx --test src/platform/session-proof-ledger-v12-schema.test.ts src/platform/session-proof-ledger-v12-schema-cross-driver.test.ts",
    "session-execution-v12-schema": "node --import tsx --test src/platform/session-execution-v12-schema.test.ts src/platform/session-execution-v12-schema-cross-driver.test.ts",
    "ordinary-admin-mutation-purposes-v12-schema": "node --import tsx --test src/platform/ordinary-admin-mutation-purposes-v12-schema.test.ts src/platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts",
    "service-principal-namespace-v12-schema": "node --import tsx --test src/platform/service-principal-namespace-v12-schema.test.ts src/platform/service-principal-namespace-v12-schema-cross-driver.test.ts",
    "service-principal-seed-v1": "node --import tsx --test src/platform/service-principal-seed-v1.test.ts",
    "registry-configuration-c-v12-schema": "node --import tsx --test src/platform/registry-configuration-c-v12-schema.test.ts src/platform/registry-configuration-c-v12-schema-cross-driver.test.ts",
    "registry-configuration-v2": "node --experimental-import-meta-resolve --import tsx --test src/platform/registry-configuration-v2.test.ts",
    "identity-ingress-crypto-v2": "node --import tsx --test src/platform/identity-ingress-crypto-v2.test.ts",
    "registry-identity-ingress-v12-schema": "node --import tsx --test src/platform/registry-identity-ingress-v12-schema.test.ts src/platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
    "registry-agent-assets-v12-schema": "node --import tsx --test src/platform/registry-agent-assets-v12-schema.test.ts src/platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
    "registry-admin-policy-v12-schema": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts",
    "registry-admin-policy-v12-random-id": "node --import tsx --test src/platform/registry-admin-policy-v12-random-id.test.ts",
    "registry-admin-policy-v12-authority-wiring": "node --import tsx --test src/platform/registry-admin-policy-v12-authority-wiring.test.ts",
    "registry-admin-policy-v12-live-reader-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-live-reader-sqlite.test.ts",
    "registry-admin-policy-v12-agent-create-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-agent-create-sqlite.test.ts",
    "registry-admin-policy-v12-policy-grants-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
    "registry-admin-policy-v12-conversation-policy-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts",
    "registry-admin-policy-v12-session-create-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-session-create-sqlite.test.ts",
    "registry-admin-policy-v12-production-assembly": "node --import tsx --test src/platform/registry-admin-policy-v12-production-assembly.test.ts",
    "registry-admin-policy-v12-aggregate-reopen": "node --import tsx --test src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts",
    "registry-admin-policy-v12-production-runtime": "node --import tsx --test src/platform/registry-admin-policy-v12-production-runtime.test.ts src/platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
    "registry-admin-policy-v12-publication-contribution": "node --import tsx --test src/platform/registry-admin-policy-v12-publication-contribution.test.ts",
    "registry-admin-policy-v12-local-kernel": "node --import tsx --test src/platform/registry-admin-policy-v12-publication-contribution.test.ts src/platform/registry-admin-policy-v12-kernel.test.ts",
    "registry-admin-policy-v12-local-reopen-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
    "registry-admin-policy-v12-stored-fact-integrity-sqlite": "node --import tsx --test src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
    "registry-admin-policy-v12-mainline": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts src/platform/registry-operations-cross-guards-v12-schema.test.ts src/platform/registry-admin-policy-v12-publication-contribution.test.ts src/platform/registry-admin-policy-v12-mainline-test-support.test.ts src/platform/registry-admin-policy-v12-kernel.test.ts src/platform/registry-admin-policy-v12-random-id.test.ts src/platform/registry-admin-policy-v12-authority-wiring.test.ts src/platform/registry-admin-policy-v12-agent-create-sqlite.test.ts src/platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts src/platform/registry-admin-policy-v12-live-reader-sqlite.test.ts src/platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts src/platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts src/platform/registry-admin-policy-v12-session-create-sqlite.test.ts src/platform/registry-admin-policy-v12-production-assembly.test.ts src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts src/platform/registry-agent-assets-v12-operations.test.ts src/platform/registry-agent-configuration-v12-operations.test.ts src/platform/registry-admin-policy-v12-production-runtime.test.ts src/platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
    "registry-operations-cross-guards-v12-schema": "node --import tsx --test src/platform/registry-operations-cross-guards-v12-schema.test.ts",
    "registry-agent-assets-v12-operations": "node --import tsx --test src/platform/registry-agent-assets-v12-operations.test.ts",
    "registry-agent-configuration-v12-operations": "node --import tsx --test src/platform/registry-agent-configuration-v12-operations.test.ts",
    "registry-agent-assets-v2": "node --import tsx --test src/platform/registry-agent-assets-v2.test.ts",
    "registry-v7-replacement-exclusion": "node --experimental-import-meta-resolve --import tsx --test src/platform/registry-v7-replacement-exclusion.test.ts",
    "verified-web-boundaries": "node --import tsx --test src/platform/verified-web-identity.test.ts src/platform/verified-web-interaction.test.ts",
    "session-context-v1": "node --import tsx --test src/platform/session-context-v1.test.ts",
    "web-authority-local": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-server-renewal.test.ts",
    "web-authority-daemon": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-server-http-authority.test.ts src/fleet-server-http-tool-authority.test.ts src/fleet-server-shutdown.test.ts",
    "workspace-durability-local": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-state-root.test.ts src/fleet-mutation-lock.test.ts src/workspace-bundle.test.ts src/workspace-durability-authority.test.ts src/workspace-durability-service.test.ts src/fleet-server-workspace-durability.test.ts",
    "workspace-durability-docker": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/docker-workspace-controller.test.ts",
    "policy": "tsx src/policy-check.ts",
    "console": "tsx src/console.ts",
    "agent": "tsx src/agent.ts",
    "registry-web-build": "vite build --config src/registry-web-app/vite.config.ts",
    "registry-web-app-test": "node --import tsx --test src/registry-web-app/src/*.test.ts",
    "registry-web-message-preview": "node --import tsx --test src/platform/registry-model-only-message-preview-v12.test.ts src/registry-web-message-adapter.test.ts src/registry-web-message-service.test.ts src/registry-web-model-runner.test.ts",
    "web": "npm run registry-web-build && tsx src/web.ts",
    "registry-web-preview": "npm run registry-web-build && node --import tsx --test src/platform/registry-admin-policy-v12-dev-preview.test.ts src/registry-web-server.test.ts",
    "mux": "tsx src/mux.ts",
    "latency": "tsx src/latency.ts",
    "registry-admin-policy-v12-stage-1": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts src/platform/registry-admin-policy-v12-random-id.test.ts src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts"
  },
  "dependencies": {
    "@assistant-ui/react": "0.15.17",
    "@earendil-works/pi-agent-core": "^0.80.10",
    "@earendil-works/pi-ai": "^0.80.10",
    "@grpc/grpc-js": "^1.14.4",
    "@grpc/proto-loader": "^0.8.1",
    "better-sqlite3": "13.0.3",
    "openai": "6.26.0",
    "react": "19.2.8",
    "react-dom": "19.2.8",
    "yaml": "2.9.0"
  },
  "devDependencies": {
    "@types/better-sqlite3": "9.6.0",
    "@types/node": "24.13.3",
    "@types/react": "19.2.18",
    "@types/react-dom": "19.2.5",
    "@vitejs/plugin-react": "6.1.1",
    "esbuild": "^0.28.1",
    "tsx": "4.23.1",
    "typescript": "7.0.2",
    "vite": "8.2.2"
  }
}
```

## 4. Explicit absence ledger

| Deferred item | Evidence/status |
|---|---|
| concrete Agent-create/Policy-grant providers and writers | [U] deferred to Stage 5; forbidden by Stage-1 RED |
| R assembly/configured roles and publication contribution | [U] deferred to Stage 5 |
| R-local SQL providers, concrete writer/reader/reopen and production opener | [U] deferred; no DB role/import in candidate |
| parent-dependent trigger DML against external tables | [U] not a Stage-1 gate; install/manifest and local trigger-shape checks only; no fixture parent or foreign Stage bytes are introduced |
| cross-owner aggregate reopen | [U] deferred to Stage 2 |
| exhaustive B1/B2/B3 physical parents/position manifest | [U] deferred to Stage 4 |
| F01–F18, PI-A-R, configured/global classifier | [U] deferred to Stage 5 |
| root/shared records, publisher, initializer, marker and production publication | [U] deferred to Stage 6 |
| compatibility alias/migration/fallback/repair/dual reader-writer | [V] prohibited by Decisions #57–#58 and core principles |

### 4.1 Stage-5 dependent-file disposition gate ([A] Boss material)

The API cut removes Stage-5 value/type exports that are currently consumed by the following tracked files.
No file is deleted, renamed, aliased or silently repaired by this candidate. Before Stage-1 GREEN, Boss must
confirm one exact disposition: either (A) remove these deferred files/tests from the Stage-1 compile/test
surface and re-render each as a later Stage-5 postimage, or (B) retain the current API bytes and explicitly
supersede the Stage-1 must-not boundary in a new accepted decision. Option A is the fresh-only recommendation;
it is a material gate because it changes the tracked compile surface and requires later whole-SHA regeneration.
The disposition must cover the complete transitive closure, not only the direct imports in the table: the
runtime chain includes `registry-admin-policy-v12-production-runtime.ts`, its two tests,
`registry-admin-policy-v12-local-kernel.ts`, `registry-admin-policy-v12-dev-preview.ts`,
`registry-web-server.ts`/`.test.ts`, `registry-web-message-service.ts`/`.test.ts`, and `web.ts`; audit and
source-shape consumers include `control-plane-publication-kernel.test.ts`, `registry-v7-replacement-exclusion.test.ts`,
`registry-configuration-v2.test.ts`, `registry-admin-policy-v12-kernel.test.ts`, and
`registry-admin-policy-v12-aggregate-reopen.test.ts`. The affected package scripts are the corresponding
`registry-admin-policy-v12-mainline`, `-production-runtime`, `-production-assembly`, `-authority-wiring`,
`-agent-create-sqlite`, `-policy-grants-sqlite`, `-conversation-policy-sqlite`, `-live-reader-sqlite`,
`-local-reopen-sqlite`, `-stored-fact-integrity-sqlite`, `-session-create-sqlite`, `-aggregate-reopen`,
`-local-kernel`, `registry-web-preview`, `registry-agent-assets-v12-operations`,
`registry-agent-configuration-v12-operations`, `registry-web-message-preview`,
`sqlite-publication-foundation`, `registry-v7-replacement-exclusion`, `registry-configuration-v2`, `web`,
`tool-execution-surface-owner`, and `platform-registry` entries (the `registry-web-build` script is unaffected),
plus the `typecheck` include of `src`. Option A's
exact removal/exclusion set therefore requires a separate `tsconfig.json`, source/test and package postimage
bundle; it cannot be inferred from this table or from a single script edit.
`[V]` For audit completeness, the full current direct-importer set is:
`platform/registry-admin-policy-v12-agent-create-sqlite.test.ts`,
`platform/registry-admin-policy-v12-agent-create-sqlite.ts`,
`platform/registry-admin-policy-v12-aggregate-reopen.test.ts`,
`platform/registry-admin-policy-v12-aggregate-reopen.ts`,
`platform/registry-admin-policy-v12-authority-wiring.test.ts`,
`platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts`,
`platform/registry-admin-policy-v12-conversation-policy-sqlite.ts`,
`platform/registry-admin-policy-v12-dev-preview.test.ts`,
`platform/registry-admin-policy-v12-dev-preview.ts`,
`platform/registry-admin-policy-v12-kernel.test.ts`,
`platform/registry-admin-policy-v12-live-reader-sqlite.test.ts`,
`platform/registry-admin-policy-v12-live-reader-sqlite.ts`,
`platform/registry-admin-policy-v12-local-kernel.ts`,
`platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts`,
`platform/registry-admin-policy-v12-local-reopen-sqlite.ts`,
`platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts`,
`platform/registry-admin-policy-v12-policy-grants-sqlite.ts`,
`platform/registry-admin-policy-v12-production-assembly.test.ts`,
`platform/registry-admin-policy-v12-production-assembly.ts`,
`platform/registry-admin-policy-v12-production-runtime-e2e.test.ts`,
`platform/registry-admin-policy-v12-production-runtime.test.ts`,
`platform/registry-admin-policy-v12-production-runtime.ts`,
`platform/registry-admin-policy-v12-random-id.test.ts`,
`platform/registry-admin-policy-v12-session-create-sqlite.test.ts`,
`platform/registry-admin-policy-v12-session-create-sqlite.ts`,
`platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts`,
`platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts`,
`platform/registry-agent-assets-v12-operations.test.ts`,
`platform/registry-agent-assets-v12-operations.ts`,
`platform/registry-agent-configuration-v12-operations.test.ts`,
`platform/registry-agent-configuration-v12-operations.ts`,
`platform/registry-model-only-message-preview-v12.test.ts`,
`platform/registry-model-only-message-preview-v12.ts`,
`registry-web-message-service.test.ts`, `registry-web-message-service.ts`,
`registry-web-server.test.ts`, and `registry-web-server.ts`. The rows above identify the cut-breaking
providers; the remaining direct importers must still be included in the selected A/B compile-surface audit.

| Current tracked consumer | Deferred symbols / reason | Stage-1 status |
|---|---|---|
| registry-admin-policy-v12-agent-create-sqlite.ts and .test.ts | Agent-create provider roles/writer/factory | [U] Stage 5 re-render |
| registry-admin-policy-v12-policy-grants-sqlite.ts and .test.ts | Policy-grant provider roles/writer/factory | [U] Stage 5 re-render |
| registry-admin-policy-v12-production-assembly.ts and .test.ts | production assembly wiring | [U] Stage 5 re-render |
| registry-admin-policy-v12-authority-wiring.test.ts | assembly value export | [U] Stage 5 re-render |
| registry-admin-policy-v12-conversation-policy-sqlite.test.ts | concrete Agent/policy vertical factories | [U] Stage 5 re-render |
| registry-admin-policy-v12-live-reader-sqlite.test.ts | Agent-create concrete writer | [U] Stage 5 re-render |
| registry-admin-policy-v12-local-reopen-sqlite.test.ts | Agent-create concrete writer | [U] Stage 5 re-render |
| registry-admin-policy-v12-session-create-sqlite.test.ts | Agent/policy vertical factories | [U] Stage 5 re-render |
| registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts | Agent-create concrete writer | [U] Stage 5 re-render |
| registry-agent-assets-v12-operations.test.ts | Agent-create concrete writer | [U] Stage 2/5 re-render |
| registry-agent-configuration-v12-operations.test.ts | Agent-create concrete writer | [U] Stage 2/5 re-render |

The current source files remain untouched in this candidate. This table is an explicit dependency inventory,
not permission to delete or modify them before the Boss gate. The transitive closure above is also an explicit
inventory; no Option-A file may be removed or excluded without its exact later-stage replacement identity.
`[U]` The S0-09 source/test postimages (`a38a4380…c5ffd9` / `c32242ee…0b64c2`) are historical working-tree-only
bytes: their tracked paths exist, but those postimage bytes are not the files at HEAD `0d6c56d9` or in the current
clean worktree, and their complete SHA-256 values are unavailable locally. Their recorded
`registry-admin-policy-v12-mainline 160/160` evidence was therefore
already non-reproducible before this candidate. The committed `96c58ca` checkpoint separately records
`registry-admin-policy-v12-mainline 159/159`, `registry-admin-policy-v12-production-runtime 15/15`, and
`typecheck PASS`; Option A would also make those committed checks non-reproducible. Decision #57 SO03 requires
an explicit supersession receipt and a fresh rerun of each affected Stage-0 evidence item after the complete A
bundle is selected; this candidate claims none of those reruns.

## 5. Review and gate protocol

Required before implementation:

1. independently rehash this candidate, both complete R source postimages, all three test postimages and the package annex;
2. run read-only Opus 5/high and independent Fable 5/high adversarial reviews, listing P0/P1/P2/P3 findings with file/line evidence and falsification tests;
3. repair every reproduced P0/P1/P2 and cheap P3, then rehash and rerun both reviews after any byte change;
4. write docs/handoffs/stage-01-checkpoint-20260903.md with exact candidate identities, review results, goal/objective, and clean-state inventory;
5. stop for Boss's explicit complete whole-SHA confirmation of the selected A/B disposition and its rendered
   package/`tsconfig.json` bundle; and
6. only after confirmation add the frozen Stage-1 test/package bytes, run the characterization tests against the pre-GREEN source (the canonical and tag-0b suites must pass, and the boundary suite must show exactly one failing RED assertion), preserve that exact boundary failure, then replace the API source with the frozen candidate and rerun the gate GREEN plus targeted schema/random-id/canonical/provenance/error, dual-driver schema, adjacent, typecheck and diff checks. Re-run the recursive source/owner audits in `control-plane-publication-kernel.test.ts`, `registry-v7-replacement-exclusion.test.ts`, `registry-configuration-v2.test.ts`, `registry-admin-policy-v12-kernel.test.ts` and `tool-execution-surface-owner.test.ts` (through their `sqlite-publication-foundation`, `registry-v7-replacement-exclusion`, `registry-configuration-v2`, `registry-admin-policy-v12-local-kernel`, `tool-execution-surface-owner` and `platform-registry` scripts) so the three new test files and package entry are explicitly accounted for.

### 5.1 Candidate-only mechanical checks

`[V]` The candidate API raw bytes were copied to an isolated temporary module and loaded with Node's
`--experimental-strip-types`. Its runtime value exports are exactly `RegistryWriterErrorV12`,
`createRegistrySessionCreateHandleAuthorityV12`, `encodeRegistryRandomIdV12`, and
`inspectCanonicalRegistryRequestV12`; no concrete provider, writer factory or assembly export is present.
`[V]` The candidate API has no runtime import other than `node:crypto`; its schema reference is type-only.
The schema postimage itself has a value import of `normalizeSqlStructure` and type-only publication-kernel
references. These checks are candidate evidence only and do not replace the required independent reviews or
Boss whole-SHA confirmation.
`[V]` The candidate API is the exact current-source prefix: the first 120,410 bytes of the current
5,547-line `registry-admin-policy-v12.ts` hash to `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8`,
and the candidate terminates at that byte boundary without editing any retained prefix byte.
The isolated `--experimental-strip-types` load is a candidate-only syntax/runtime check; the frozen package
annex runs the Stage-1 tests through `--import tsx`. These are deliberately separate loader paths and must be
reported as separate evidence.
`[V]` The same three extracted test files, paired with the candidate API/schema mirror, were also smoke-run
through the package-style `tsx --test` loader (`npm exec --yes --package tsx@4.23.1 -- tsx --test`) with 9/9
passing (boundary 2/2, canonical 3/3, tag-0b authority 4/4); this is post-cut candidate evidence, not a pre-GREEN run, and confirms the dynamic import path without
changing the repository dependency tree.

## 6. Self-adversarial review before independent review

`[V]` The candidate was attacked against the Stage-1 boundary before requesting Boss confirmation. The current
5,547-line API contains the concrete Agent-create/Policy-grant provider and production-assembly symbols that
the RED names; the candidate cut removes those bytes but leaves their tracked consumers untouched until the
separate Stage-5 disposition gate in §4.1. The schema's external-parent trigger arms are not exercised with
invented fixture tables; only fragment installation, object inventory, and source-shape checks belong here.
The package candidate is a full deterministic postimage annex, not a script fragment. The canonical test has
one valid route-7 vector plus mutation/unknown-tail negatives and a byte-valued route detachment vector; the
tag-0b test has issue/accept, receiver, verifier, cross-authority and input-rebinding controls, while the boundary test has one intended
pre-GREEN failure reason. These are candidate findings and do not waive independent Opus/Fable review or the
Boss gate.

## 7. Raw postimages

### 7.1 skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
<!-- SOURCE_POSTIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts -->
```ts
/**
 * Markerless fresh-v12 Registry/Admin policy schema fragment.
 *
 * This source owns exactly seventeen STRICT WITHOUT ROWID tables, one index,
 * seventy-one triggers, the local assertion grammar, and the closed action
 * vocabularies. It owns no opener, root adapter, product route, or peer guard.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface RegistryAdminPolicyV12SchemaObject {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export type RegistryAdminPolicyV12ObjectInventory =
  readonly RegistryAdminPolicyV12SchemaObject[];

function schemaObject(
  type: RegistryAdminPolicyV12SchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): RegistryAdminPolicyV12SchemaObject {
  const value = Object.create(null) as RegistryAdminPolicyV12SchemaObject;
  Object.defineProperties(value, {
    type: { value: type, enumerable: true },
    name: { value: name, enumerable: true },
    table: { value: table, enumerable: true },
    sql: { value: sql, enumerable: true },
  });
  return Object.freeze(value);
}

const OBJECT_001 = schemaObject(
  "table",
  "web_registry_request_key_profiles",
  "web_registry_request_key_profiles",
  `CREATE TABLE web_registry_request_key_profiles (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  registry_request_key_verifier BLOB NOT NULL CHECK (typeof(registry_request_key_verifier) = 'blob' AND length(registry_request_key_verifier) = 32),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_by_service_principal_id") = 'text' AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("created_by_service_principal_id", char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_trace_id") = 'text' AND length(CAST("created_trace_id" AS BLOB)) = 26 AND instr("created_trace_id", char(0)) = 0 AND substr("created_trace_id", 1, 4) = 'trc_' AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_002 = schemaObject(
  "table",
  "web_registry_write_operations",
  "web_registry_write_operations",
  `CREATE TABLE web_registry_write_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("operation_id") = 'text' AND length(CAST("operation_id" AS BLOB)) = 26 AND instr("operation_id", char(0)) = 0 AND substr("operation_id", 1, 4) = 'rwo_' AND substr("operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("actor_id") = 'text' AND length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  fact_kind TEXT COLLATE BINARY NOT NULL CHECK (fact_kind IN ('AGENT','ORG_GRANT_REVISION','AGENT_GRANT_REVISION','CONFIGURATION','ASSET','CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION','INTERACTION_GRANT_REVISION','SESSION_BINDING')),
  canonical_request_bytes BLOB NOT NULL CHECK (typeof(canonical_request_bytes) = 'blob' AND length(canonical_request_bytes) BETWEEN 1 AND 67108864),
  canonical_request_digest BLOB NOT NULL CHECK (typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32),
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("assertion_id" AS BLOB)) = 26 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("executor_service_principal_id") = 'text' AND length(CAST("executor_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("executor_service_principal_id", char(0)) = 0),
  issued_at_ms INTEGER NOT NULL CHECK (typeof(issued_at_ms) = 'integer' AND issued_at_ms BETWEEN 0 AND 9223372036854775807),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  committed_at_ms INTEGER NOT NULL CHECK (typeof(committed_at_ms) = 'integer' AND committed_at_ms BETWEEN 0 AND 9223372036854775807),
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  target_admin_action TEXT COLLATE BINARY,
  target_interaction_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  desired_status TEXT COLLATE BINARY CHECK (desired_status IS NULL OR desired_status IN ('ACTIVE','REVOKED')),
  expected_revision INTEGER CHECK (expected_revision IS NULL OR (typeof(expected_revision) = 'integer' AND expected_revision BETWEEN 1 AND 9223372036854775807)),
  resulting_revision INTEGER CHECK (resulting_revision IS NULL OR (typeof(resulting_revision) = 'integer' AND resulting_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_current_config_version INTEGER CHECK (expected_agent_current_config_version IS NULL OR (typeof(expected_agent_current_config_version) = 'integer' AND expected_agent_current_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_next_config_version INTEGER CHECK (expected_agent_next_config_version IS NULL OR (typeof(expected_agent_next_config_version) = 'integer' AND expected_agent_next_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_display_name TEXT COLLATE BINARY,
  expected_agent_status TEXT COLLATE BINARY CHECK (expected_agent_status IS NULL OR expected_agent_status = 'ACTIVE'),
  expected_agent_creator_actor_id TEXT COLLATE BINARY,
  expected_agent_creator_assertion_id TEXT COLLATE BINARY,
  expected_agent_creator_trace_id TEXT COLLATE BINARY,
  expected_agent_created_at_ms INTEGER CHECK (expected_agent_created_at_ms IS NULL OR (typeof(expected_agent_created_at_ms) = 'integer' AND expected_agent_created_at_ms BETWEEN 0 AND 9223372036854775807)),
  expected_agent_updated_at_ms INTEGER CHECK (expected_agent_updated_at_ms IS NULL OR (typeof(expected_agent_updated_at_ms) = 'integer' AND expected_agent_updated_at_ms BETWEEN 0 AND 9223372036854775807)),
  config_version INTEGER CHECK (config_version IS NULL OR (typeof(config_version) = 'integer' AND config_version BETWEEN 1 AND 9223372036854775807)),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY CHECK (asset_digest IS NULL OR (length(CAST(asset_digest AS BLOB)) = 64 AND instr(asset_digest, char(0)) = 0 AND asset_digest NOT GLOB '*[^0-9a-f]*')),
  agent_fact_assertion_id TEXT COLLATE BINARY,
  org_grant_fact_operation_id TEXT COLLATE BINARY,
  agent_grant_fact_operation_id TEXT COLLATE BINARY,
  config_fact_assertion_id TEXT COLLATE BINARY,
  asset_fact_assertion_id TEXT COLLATE BINARY,
  conversation_fact_operation_id TEXT COLLATE BINARY,
  conversation_agent_fact_operation_id TEXT COLLATE BINARY,
  interaction_grant_fact_operation_id TEXT COLLATE BINARY,
  session_binding_fact_operation_id TEXT COLLATE BINARY,
  PRIMARY KEY (operation_id),
  UNIQUE (assertion_id),
  UNIQUE (audit_event_id),
  UNIQUE (agent_fact_assertion_id),
  UNIQUE (org_grant_fact_operation_id),
  UNIQUE (agent_grant_fact_operation_id),
  UNIQUE (config_fact_assertion_id),
  UNIQUE (asset_fact_assertion_id),
  UNIQUE (conversation_fact_operation_id),
  UNIQUE (conversation_agent_fact_operation_id),
  UNIQUE (interaction_grant_fact_operation_id),
  UNIQUE (session_binding_fact_operation_id),
  FOREIGN KEY (org_id, application_id, installation_id, auth_session_id, actor_id) REFERENCES web_auth_sessions(org_id, application_id, installation_id, auth_session_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (assertion_id) REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_fact_assertion_id) REFERENCES platform_agents(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_grant_fact_operation_id) REFERENCES platform_org_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_grant_fact_operation_id) REFERENCES platform_agent_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (config_fact_assertion_id) REFERENCES platform_agent_config_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (asset_fact_assertion_id) REFERENCES platform_agent_asset_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_fact_operation_id) REFERENCES web_conversation_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_agent_fact_operation_id) REFERENCES web_conversation_agent_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (interaction_grant_fact_operation_id) REFERENCES web_interaction_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (session_binding_fact_operation_id) REFERENCES web_session_bindings(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (issued_at_ms <= committed_at_ms AND committed_at_ms < expires_at_ms AND expires_at_ms - issued_at_ms BETWEEN 1 AND 300000),
  CHECK (instr(actor_id, char(0)) = 0 AND instr(assertion_id, char(0)) = 0 AND instr(audit_event_id, char(0)) = 0 AND instr(trace_id, char(0)) = 0 AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0)),
  CHECK (((subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL) OR (subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND typeof(subject_issuer) = 'text' AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND typeof(subject_id) = 'text' AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0)) IS TRUE),
  CHECK (
    (fact_kind = 'AGENT' AND authorizing_action = 'AGENT_CREATE' AND agent_id IS NOT NULL AND agent_fact_assertion_id IS NOT NULL AND agent_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ORG_GRANT_REVISION' AND authorizing_action = 'ORG_ADMIN_GRANT_MANAGE' AND org_grant_fact_operation_id IS NOT NULL AND org_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'AGENT_GRANT_REVISION' AND authorizing_action = 'AGENT_ADMIN_GRANT_MANAGE' AND agent_grant_fact_operation_id IS NOT NULL AND agent_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONFIGURATION' AND authorizing_action = 'CONFIG_PUBLISH' AND config_fact_assertion_id IS NOT NULL AND config_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ASSET' AND authorizing_action = 'ASSET_PUBLISH' AND asset_fact_assertion_id IS NOT NULL AND asset_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_REVISION' AND authorizing_action = 'CONVERSATION_MANAGE' AND conversation_fact_operation_id IS NOT NULL AND conversation_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_AGENT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND conversation_agent_fact_operation_id IS NOT NULL AND conversation_agent_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'INTERACTION_GRANT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND interaction_grant_fact_operation_id IS NOT NULL AND interaction_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'SESSION_BINDING' AND authorizing_action = 'SESSION_CREATE' AND session_binding_fact_operation_id IS NOT NULL AND session_binding_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL)
  )
) STRICT, WITHOUT ROWID`,
);

const OBJECT_003 = schemaObject(
  "table",
  "platform_actor_assertions",
  "platform_actor_assertions",
  `CREATE TABLE platform_actor_assertions (
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("assertion_id") = 'text' AND length(CAST("assertion_id" AS BLOB)) = 26 AND instr("assertion_id", char(0)) = 0 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY CHECK (application_id IS NULL OR (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0)),
  installation_id TEXT COLLATE BINARY CHECK (installation_id IS NULL OR (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY CHECK (write_operation_id IS NULL OR (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  authorization_plane TEXT COLLATE BINARY NOT NULL CHECK (authorization_plane IN ('ORG_ADMIN','AGENT_ADMIN','INTERACTION')),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  matched_subject_kind TEXT COLLATE BINARY NOT NULL CHECK (matched_subject_kind IN ('ACTOR','GROUP','ROLE')),
  matched_subject_issuer TEXT COLLATE BINARY NOT NULL,
  matched_subject_id TEXT COLLATE BINARY NOT NULL,
  authorization_revision INTEGER NOT NULL CHECK (typeof(authorization_revision) = 'integer' AND authorization_revision BETWEEN 1 AND 9223372036854775807),
  conversation_revision INTEGER CHECK (conversation_revision IS NULL OR (typeof(conversation_revision) = 'integer' AND conversation_revision BETWEEN 1 AND 9223372036854775807)),
  conversation_agent_revision INTEGER CHECK (conversation_agent_revision IS NULL OR (typeof(conversation_agent_revision) = 'integer' AND conversation_agent_revision BETWEEN 1 AND 9223372036854775807)),
  interaction_grant_revision INTEGER CHECK (interaction_grant_revision IS NULL OR (typeof(interaction_grant_revision) = 'integer' AND interaction_grant_revision BETWEEN 1 AND 9223372036854775807)),
  expected_target_revision INTEGER CHECK (expected_target_revision IS NULL OR (typeof(expected_target_revision) = 'integer' AND expected_target_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (auth_session_id) REFERENCES web_auth_sessions(auth_session_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (instr(actor_id, char(0)) = 0 AND (installation_id IS NULL OR instr(installation_id, char(0)) = 0) AND (write_operation_id IS NULL OR instr(write_operation_id, char(0)) = 0) AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0) AND instr(trace_id, char(0)) = 0),
  CHECK (created_at_ms < expires_at_ms AND expires_at_ms - created_at_ms BETWEEN 1 AND 300000),
  CHECK ((matched_subject_kind = 'ACTOR' AND matched_subject_issuer = '' AND matched_subject_id = actor_id) OR (matched_subject_kind IN ('GROUP','ROLE') AND typeof(matched_subject_issuer) = 'text' AND length(CAST(matched_subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_issuer, char(0)) = 0 AND typeof(matched_subject_id) = 'text' AND length(CAST(matched_subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_id, char(0)) = 0)),
  CHECK ((action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE') AND write_operation_id IS NOT NULL) OR (action IN ('SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND write_operation_id IS NULL)),
  CONSTRAINT platform_actor_assertions_action_target_scope_matrix CHECK (
    (action = 'AGENT_CREATE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ASSET_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_CREATE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
  ),
  CONSTRAINT platform_actor_assertions_retained_policy_revision_matrix CHECK (
    (action = 'AGENT_CREATE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ASSET_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NULL)
    OR (action = 'SESSION_CREATE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
  ),
  CHECK (
    (action IN ('AGENT_CREATE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND agent_id IS NOT NULL)
    OR (action IN ('ORG_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE') AND agent_id IS NULL)
  ),
  CHECK ((action IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NOT NULL) OR (action NOT IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NULL)),
  CHECK ((action IN ('ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE')) OR expected_target_revision IS NULL),
  CHECK ((action = 'CONFIG_PUBLISH' AND expected_agent_row_version IS NOT NULL) OR (action <> 'CONFIG_PUBLISH' AND expected_agent_row_version IS NULL)),
  CHECK (authorizing_action = action)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_004 = schemaObject(
  "table",
  "platform_actor_audit_events",
  "platform_actor_audit_events",
  `CREATE TABLE platform_actor_audit_events (
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_assertion_id" AS BLOB)) = 26 AND substr("actor_assertion_id", 1, 4) = 'asn_' AND substr("actor_assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_action TEXT COLLATE BINARY NOT NULL CHECK (audit_action IN ('AGENT_CREATED','ORG_ADMIN_GRANT_CHANGED','AGENT_ADMIN_GRANT_CHANGED','CONFIG_PUBLISHED','ASSET_PUBLISHED','CONVERSATION_CHANGED','CONVERSATION_AGENT_CHANGED','INTERACTION_GRANT_CHANGED','SESSION_CREATED')),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  actor_id TEXT COLLATE BINARY NOT NULL,
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  fact_revision INTEGER CHECK (fact_revision IS NULL OR (typeof(fact_revision) = 'integer' AND fact_revision BETWEEN 1 AND 9223372036854775807)),
  application_id TEXT COLLATE BINARY,
  installation_id TEXT COLLATE BINARY,
  conversation_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version BETWEEN 1 AND 9223372036854775807),
  configuration_digest TEXT COLLATE BINARY,
  resolved_bundle_digest TEXT COLLATE BINARY,
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY,
  policy_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  resulting_status TEXT COLLATE BINARY CHECK (resulting_status IS NULL OR resulting_status IN ('ACTIVE','REVOKED')),
  PRIMARY KEY (audit_event_id),
  UNIQUE (actor_assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK (instr(audit_event_id, char(0)) = 0 AND instr(actor_assertion_id, char(0)) = 0 AND instr(write_operation_id, char(0)) = 0),
  CHECK (
    (audit_action = 'AGENT_CREATED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ORG_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'AGENT_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONFIG_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ASSET_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NOT NULL AND asset_kind IS NOT NULL AND asset_digest IS NOT NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'CONVERSATION_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONVERSATION_AGENT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'INTERACTION_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'SESSION_CREATED' AND fact_revision IS NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
  )
) STRICT, WITHOUT ROWID`,
);

const OBJECT_005 = schemaObject(
  "table",
  "platform_org_admin_action_grants",
  "platform_org_admin_action_grants",
  `CREATE TABLE platform_org_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('ADMIN_AGENT_LIST','ADMIN_AGENT_READ','AGENT_CREATE','CONVERSATION_MANAGE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_org_admin_action_grant_revisions(org_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_006 = schemaObject(
  "table",
  "platform_org_admin_action_grant_revisions",
  "platform_org_admin_action_grant_revisions",
  `CREATE TABLE platform_org_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY,
  changed_by_actor_id TEXT COLLATE BINARY,
  changed_by_actor_assertion_id TEXT COLLATE BINARY,
  changed_by_audit_event_id TEXT COLLATE BINARY,
  seeded_by_service_principal_id TEXT COLLATE BINARY,
  change_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("change_trace_id") = 'text' AND length(CAST("change_trace_id" AS BLOB)) = 26 AND instr("change_trace_id", char(0)) = 0 AND substr("change_trace_id", 1, 4) = 'trc_' AND substr("change_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_org_admin_action_grants(org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id),
  FOREIGN KEY (seeded_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK ((revision = 1 AND status = 'ACTIVE' AND write_operation_id IS NULL AND changed_by_actor_id IS NULL AND changed_by_actor_assertion_id IS NULL AND changed_by_audit_event_id IS NULL AND seeded_by_service_principal_id IS NOT NULL) OR (write_operation_id IS NOT NULL AND changed_by_actor_id IS NOT NULL AND changed_by_actor_assertion_id IS NOT NULL AND changed_by_audit_event_id IS NOT NULL AND seeded_by_service_principal_id IS NULL))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_007 = schemaObject(
  "table",
  "platform_agents",
  "platform_agents",
  `CREATE TABLE platform_agents (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  display_name TEXT COLLATE BINARY NOT NULL CHECK (typeof("display_name") = 'text' AND length(CAST("display_name" AS BLOB)) BETWEEN 1 AND 256 AND instr("display_name", char(0)) = 0),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  current_config_version INTEGER CHECK (current_config_version IS NULL OR (typeof(current_config_version) = 'integer' AND current_config_version BETWEEN 1 AND 9223372036854775807)),
  next_config_version INTEGER NOT NULL CHECK (typeof(next_config_version) = 'integer' AND next_config_version BETWEEN 1 AND 9223372036854775807),
  row_version INTEGER NOT NULL CHECK (typeof(row_version) = 'integer' AND row_version BETWEEN 1 AND 9223372036854775807),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_by_write_operation_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  updated_at_ms INTEGER NOT NULL CHECK (typeof(updated_at_ms) = 'integer' AND updated_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (created_by_write_operation_id),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (created_by_write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, agent_id, current_config_version) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((current_config_version IS NULL AND next_config_version = 1 AND row_version = 1 AND updated_at_ms = created_at_ms) OR (current_config_version IS NOT NULL AND next_config_version = current_config_version + 1 AND row_version > 1 AND updated_at_ms >= created_at_ms))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_008 = schemaObject(
  "table",
  "platform_agent_admin_action_grants",
  "platform_agent_admin_action_grants",
  `CREATE TABLE platform_agent_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('CONFIG_PUBLISH','INTERACTION_POLICY_MANAGE','ASSET_PUBLISH')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_agent_admin_action_grant_revisions(org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_009 = schemaObject(
  "table",
  "platform_agent_admin_action_grant_revisions",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TABLE platform_agent_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_agent_admin_action_grants(org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_010 = schemaObject(
  "table",
  "web_conversations",
  "web_conversations",
  `CREATE TABLE web_conversations (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("conversation_id" AS BLOB)) = 26 AND instr("conversation_id", char(0)) = 0 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, current_revision) REFERENCES web_conversation_revisions(org_id, application_id, installation_id, conversation_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_011 = schemaObject(
  "table",
  "web_conversation_revisions",
  "web_conversation_revisions",
  `CREATE TABLE web_conversation_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_012 = schemaObject(
  "table",
  "web_conversation_agents",
  "web_conversation_agents",
  `CREATE TABLE web_conversation_agents (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, current_revision) REFERENCES web_conversation_agent_revisions(org_id, application_id, installation_id, conversation_id, agent_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_013 = schemaObject(
  "table",
  "web_conversation_agent_revisions",
  "web_conversation_agent_revisions",
  `CREATE TABLE web_conversation_agent_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_014 = schemaObject(
  "table",
  "web_interaction_action_grants",
  "web_interaction_action_grants",
  `CREATE TABLE web_interaction_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_SELECT','SESSION_CREATE','SESSION_LIST','SESSION_OPEN','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES web_interaction_action_grant_revisions(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_015 = schemaObject(
  "table",
  "web_interaction_action_grant_revisions",
  "web_interaction_action_grant_revisions",
  `CREATE TABLE web_interaction_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES web_interaction_action_grants(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_016 = schemaObject(
  "table",
  "platform_sessions",
  "platform_sessions",
  `CREATE TABLE platform_sessions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("session_id" AS BLOB)) = 26 AND instr("session_id", char(0)) = 0 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  title TEXT COLLATE BINARY CHECK (title IS NULL OR (typeof("title") = 'text' AND length(CAST("title" AS BLOB)) BETWEEN 1 AND 512 AND instr("title", char(0)) = 0)),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  created_config_version INTEGER NOT NULL CHECK (created_config_version BETWEEN 1 AND 9223372036854775807),
  created_configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_configuration_digest AS BLOB)) = 64 AND instr(created_configuration_digest, char(0)) = 0 AND created_configuration_digest NOT GLOB '*[^0-9a-f]*'),
  created_resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_resolved_bundle_digest AS BLOB)) = 64 AND instr(created_resolved_bundle_digest, char(0)) = 0 AND created_resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (created_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, created_config_version, created_configuration_digest, created_resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES web_session_bindings(org_id, agent_id, session_id) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_017 = schemaObject(
  "table",
  "web_session_bindings",
  "web_session_bindings",
  `CREATE TABLE web_session_bindings (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_018 = schemaObject(
  "index",
  "web_session_bindings_conversation_agent_list",
  "web_session_bindings",
  `CREATE INDEX web_session_bindings_conversation_agent_list
ON web_session_bindings(
  org_id COLLATE BINARY ASC,
  application_id COLLATE BINARY ASC,
  installation_id COLLATE BINARY ASC,
  conversation_id COLLATE BINARY ASC,
  agent_id COLLATE BINARY ASC,
  session_id COLLATE BINARY ASC
)`,
);

const OBJECT_019 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_birth_exact",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_birth_exact
BEFORE INSERT ON web_registry_request_key_profiles
WHEN NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.created_by_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profile birth is not exact');
END`,
);

const OBJECT_020 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_no_replace",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_no_replace
BEFORE INSERT ON web_registry_request_key_profiles
WHEN EXISTS (
  SELECT 1 FROM web_registry_request_key_profiles AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles cannot be replaced');
END`,
);

const OBJECT_021 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_immutable",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_immutable
BEFORE UPDATE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are immutable');
END`,
);

const OBJECT_022 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_retained",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_retained
BEFORE DELETE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are retained');
END`,
);

const OBJECT_023 = schemaObject(
  "trigger",
  "web_registry_write_operations_birth_exact",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_birth_exact
BEFORE INSERT ON web_registry_write_operations
WHEN NEW.committed_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.committed_at_ms
    AND NEW.committed_at_ms < auth.expires_at_ms
    AND NEW.committed_at_ms < auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation birth is not exact');
END`,
);

const OBJECT_024 = schemaObject(
  "trigger",
  "web_registry_write_operations_complete_exact",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_complete_exact
BEFORE INSERT ON web_registry_write_operations
WHEN (
  (NEW.fact_kind = 'AGENT'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ORG_GRANT_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'AGENT_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONFIGURATION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND ((NEW.expected_agent_current_config_version IS NULL
          AND NEW.expected_agent_next_config_version = 1)
      OR (NEW.expected_agent_current_config_version IS NOT NULL
          AND NEW.expected_agent_current_config_version < 9223372036854775807
          AND NEW.expected_agent_next_config_version = NEW.expected_agent_current_config_version + 1))
    AND NEW.expected_agent_next_config_version IS NOT NULL
    AND NEW.expected_agent_row_version IS NOT NULL
    AND NEW.expected_agent_display_name IS NOT NULL
    AND NEW.expected_agent_status = 'ACTIVE'
    AND NEW.expected_agent_creator_actor_id IS NOT NULL
    AND NEW.expected_agent_creator_assertion_id IS NOT NULL
    AND NEW.expected_agent_creator_trace_id IS NOT NULL
    AND NEW.expected_agent_created_at_ms IS NOT NULL
    AND NEW.expected_agent_updated_at_ms IS NOT NULL
    AND NEW.config_version = NEW.expected_agent_next_config_version
    AND NEW.configuration_digest IS NOT NULL AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ASSET'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NOT NULL AND NEW.asset_kind IS NOT NULL AND NEW.asset_digest IS NOT NULL)
  OR (NEW.fact_kind = 'CONVERSATION_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IN ('ACTIVE','REVOKED')
    AND ((NEW.desired_status = 'ACTIVE'
          AND NEW.expected_revision IS NULL
          AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
          AND NEW.expected_revision < 9223372036854775807
          AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NOT NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'SESSION_BINDING'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NOT NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NOT NULL AND NEW.configuration_digest IS NOT NULL
    AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
) IS NOT TRUE
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation arm is not complete');
END`,
);

const OBJECT_025 = schemaObject(
  "trigger",
  "web_registry_write_operations_no_replace",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_no_replace
BEFORE INSERT ON web_registry_write_operations
WHEN EXISTS (
  SELECT 1 FROM web_registry_write_operations AS existing
  WHERE existing.operation_id COLLATE BINARY = NEW.operation_id COLLATE BINARY
     OR existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR (NEW.agent_fact_assertion_id IS NOT NULL AND existing.agent_fact_assertion_id COLLATE BINARY = NEW.agent_fact_assertion_id COLLATE BINARY)
     OR (NEW.org_grant_fact_operation_id IS NOT NULL AND existing.org_grant_fact_operation_id COLLATE BINARY = NEW.org_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.agent_grant_fact_operation_id IS NOT NULL AND existing.agent_grant_fact_operation_id COLLATE BINARY = NEW.agent_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.config_fact_assertion_id IS NOT NULL AND existing.config_fact_assertion_id COLLATE BINARY = NEW.config_fact_assertion_id COLLATE BINARY)
     OR (NEW.asset_fact_assertion_id IS NOT NULL AND existing.asset_fact_assertion_id COLLATE BINARY = NEW.asset_fact_assertion_id COLLATE BINARY)
     OR (NEW.conversation_fact_operation_id IS NOT NULL AND existing.conversation_fact_operation_id COLLATE BINARY = NEW.conversation_fact_operation_id COLLATE BINARY)
     OR (NEW.conversation_agent_fact_operation_id IS NOT NULL AND existing.conversation_agent_fact_operation_id COLLATE BINARY = NEW.conversation_agent_fact_operation_id COLLATE BINARY)
     OR (NEW.interaction_grant_fact_operation_id IS NOT NULL AND existing.interaction_grant_fact_operation_id COLLATE BINARY = NEW.interaction_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.session_binding_fact_operation_id IS NOT NULL AND existing.session_binding_fact_operation_id COLLATE BINARY = NEW.session_binding_fact_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations cannot be replaced');
END`,
);

const OBJECT_026 = schemaObject(
  "trigger",
  "web_registry_write_operations_immutable",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_immutable
BEFORE UPDATE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are immutable');
END`,
);

const OBJECT_027 = schemaObject(
  "trigger",
  "web_registry_write_operations_retained",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_retained
BEFORE DELETE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are retained');
END`,
);

const OBJECT_028 = schemaObject(
  "trigger",
  "platform_actor_assertions_birth_exact",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_birth_exact
BEFORE INSERT ON platform_actor_assertions
WHEN (NEW.write_operation_id IS NULL
  AND NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER))
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.created_at_ms
    AND NEW.created_at_ms < auth.expires_at_ms
    AND NEW.created_at_ms < auth.provider_expires_at_ms
    AND NEW.expires_at_ms <= auth.expires_at_ms
    AND NEW.expires_at_ms <= auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    AND (
      (NEW.application_id IS NULL AND NEW.installation_id IS NULL)
      OR (auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY)
    )
    AND (
      NEW.matched_subject_kind = 'ACTOR'
      OR EXISTS (
        SELECT 1 FROM web_auth_session_subjects AS subject
        WHERE subject.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
          AND subject.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
          AND subject.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
          AND subject.auth_session_id COLLATE BINARY = auth.auth_session_id COLLATE BINARY
          AND subject.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
          AND subject.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
          AND NEW.matched_subject_issuer COLLATE BINARY = auth.issuer COLLATE BINARY
      )
    )
)
OR NOT (
  (NEW.authorization_plane = 'ORG_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_org_admin_action_grants AS selector
    JOIN platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'AGENT_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_agent_admin_action_grants AS selector
    JOIN platform_agent_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'INTERACTION' AND EXISTS (
    SELECT 1
    FROM web_interaction_action_grants AS selector
    JOIN web_interaction_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
      AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
      AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
)
OR (NEW.conversation_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND conversation.current_revision = NEW.conversation_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.conversation_agent_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND membership.current_revision = NEW.conversation_agent_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.interaction_grant_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_interaction_action_grants AS grant_selector
  JOIN web_interaction_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = grant_selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = grant_selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = grant_selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = grant_selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = grant_selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = grant_selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = grant_selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = grant_selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = grant_selector.subject_id COLLATE BINARY
   AND revision.revision = grant_selector.current_revision
  WHERE grant_selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND grant_selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND grant_selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND grant_selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND grant_selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND grant_selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND grant_selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
    AND grant_selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
    AND grant_selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
    AND grant_selector.current_revision = NEW.interaction_grant_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertion birth is not exact');
END`,
);

const OBJECT_029 = schemaObject(
  "trigger",
  "platform_actor_assertions_actor_fact_close_exact",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_actor_fact_close_exact
BEFORE INSERT ON platform_actor_assertions
WHEN NEW.write_operation_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN web_auth_sessions AS auth
    ON auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    AND operation.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
    AND operation.authorizing_action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
    AND operation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND operation.expected_revision IS NEW.expected_target_revision
    AND operation.expected_agent_row_version IS NEW.expected_agent_row_version
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.expires_at_ms = NEW.expires_at_ms
    AND operation.committed_at_ms = NEW.created_at_ms
    AND ((NEW.application_id IS NULL AND NEW.installation_id IS NULL AND NEW.conversation_id IS NULL)
      OR (operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
          AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY))
    AND (
      (operation.fact_kind = 'AGENT' AND NEW.action = 'AGENT_CREATE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION' AND NEW.action = 'ORG_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION' AND NEW.action = 'AGENT_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONFIGURATION' AND NEW.action = 'CONFIG_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ASSET' AND NEW.action = 'ASSET_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_REVISION' AND NEW.action = 'CONVERSATION_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'SESSION_BINDING' AND NEW.action = 'SESSION_CREATE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NOT NULL)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor-fact assertion closure is not exact');
END`,
);

const OBJECT_030 = schemaObject(
  "trigger",
  "platform_actor_assertions_no_replace",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_no_replace
BEFORE INSERT ON platform_actor_assertions
WHEN EXISTS (
  SELECT 1 FROM platform_actor_assertions AS existing
  WHERE existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions cannot be replaced');
END`,
);

const OBJECT_031 = schemaObject(
  "trigger",
  "platform_actor_assertions_immutable",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_immutable
BEFORE UPDATE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are immutable');
END`,
);

const OBJECT_032 = schemaObject(
  "trigger",
  "platform_actor_assertions_retained",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_retained
BEFORE DELETE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are retained');
END`,
);

const OBJECT_033 = schemaObject(
  "trigger",
  "platform_actor_audit_events_birth_exact",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_birth_exact
BEFORE INSERT ON platform_actor_audit_events
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.executor_service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND assertion.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND (
      (operation.fact_kind = 'AGENT'
        AND NEW.audit_action = 'AGENT_CREATED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION'
        AND NEW.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION'
        AND NEW.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONFIGURATION'
        AND NEW.audit_action = 'CONFIG_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
      OR (operation.fact_kind = 'ASSET'
        AND NEW.audit_action = 'ASSET_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.asset_version_id COLLATE BINARY = operation.asset_version_id COLLATE BINARY
        AND NEW.asset_kind COLLATE BINARY = operation.asset_kind COLLATE BINARY
        AND NEW.asset_digest COLLATE BINARY = operation.asset_digest COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_REVISION'
        AND NEW.audit_action = 'CONVERSATION_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
        AND NEW.audit_action = 'CONVERSATION_AGENT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION'
        AND NEW.audit_action = 'INTERACTION_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_interaction_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'SESSION_BINDING'
        AND NEW.audit_action = 'SESSION_CREATED'
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit birth is not exact');
END`,
);

const OBJECT_034 = schemaObject(
  "trigger",
  "platform_actor_audit_events_no_replace",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_no_replace
BEFORE INSERT ON platform_actor_audit_events
WHEN EXISTS (
  SELECT 1 FROM platform_actor_audit_events AS existing
  WHERE existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR existing.actor_assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
     OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events cannot be replaced');
END`,
);

const OBJECT_035 = schemaObject(
  "trigger",
  "platform_actor_audit_events_immutable",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_immutable
BEFORE UPDATE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are immutable');
END`,
);

const OBJECT_036 = schemaObject(
  "trigger",
  "platform_actor_audit_events_retained",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_retained
BEFORE DELETE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are retained');
END`,
);

const OBJECT_037 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_birth_exact",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_birth_exact
BEFORE INSERT ON platform_org_admin_action_grants
WHEN NEW.current_revision <> 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector birth is not revision one');
END`,
);

const OBJECT_038 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_select_revision_exact",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_org_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector revision is not exact');
END`,
);

const OBJECT_039 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_no_replace",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_no_replace
BEFORE INSERT ON platform_org_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors cannot be replaced');
END`,
);

const OBJECT_040 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_retained",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_retained
BEFORE DELETE ON platform_org_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors are retained');
END`,
);

const OBJECT_041 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_birth_exact",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM platform_agents AS agent
  WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector birth is not exact');
END`,
);

const OBJECT_042 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_select_revision_exact",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_agent_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector revision is not exact');
END`,
);

const OBJECT_043 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_no_replace",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_no_replace
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors cannot be replaced');
END`,
);

const OBJECT_044 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_retained",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_retained
BEFORE DELETE ON platform_agent_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors are retained');
END`,
);

const OBJECT_045 = schemaObject(
  "trigger",
  "web_conversations_birth_exact",
  "web_conversations",
  `CREATE TRIGGER web_conversations_birth_exact
BEFORE INSERT ON web_conversations
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector birth is not exact');
END`,
);

const OBJECT_046 = schemaObject(
  "trigger",
  "web_conversations_select_revision_exact",
  "web_conversations",
  `CREATE TRIGGER web_conversations_select_revision_exact
BEFORE UPDATE ON web_conversations
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector revision is not exact');
END`,
);

const OBJECT_047 = schemaObject(
  "trigger",
  "web_conversations_no_replace",
  "web_conversations",
  `CREATE TRIGGER web_conversations_no_replace
BEFORE INSERT ON web_conversations
WHEN EXISTS (
  SELECT 1 FROM web_conversations AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors cannot be replaced');
END`,
);

const OBJECT_048 = schemaObject(
  "trigger",
  "web_conversations_retained",
  "web_conversations",
  `CREATE TRIGGER web_conversations_retained
BEFORE DELETE ON web_conversations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors are retained');
END`,
);

const OBJECT_049 = schemaObject(
  "trigger",
  "web_conversation_agents_birth_exact",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_birth_exact
BEFORE INSERT ON web_conversation_agents
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  JOIN platform_agents AS agent
    ON agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector birth is not exact');
END`,
);

const OBJECT_050 = schemaObject(
  "trigger",
  "web_conversation_agents_select_revision_exact",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_select_revision_exact
BEFORE UPDATE ON web_conversation_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector revision is not exact');
END`,
);

const OBJECT_051 = schemaObject(
  "trigger",
  "web_conversation_agents_no_replace",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_no_replace
BEFORE INSERT ON web_conversation_agents
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agents AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors cannot be replaced');
END`,
);

const OBJECT_052 = schemaObject(
  "trigger",
  "web_conversation_agents_retained",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_retained
BEFORE DELETE ON web_conversation_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors are retained');
END`,
);

const OBJECT_053 = schemaObject(
  "trigger",
  "web_interaction_action_grants_birth_exact",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_birth_exact
BEFORE INSERT ON web_interaction_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector birth is not exact');
END`,
);

const OBJECT_054 = schemaObject(
  "trigger",
  "web_interaction_action_grants_select_revision_exact",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_select_revision_exact
BEFORE UPDATE ON web_interaction_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector revision is not exact');
END`,
);

const OBJECT_055 = schemaObject(
  "trigger",
  "web_interaction_action_grants_no_replace",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_no_replace
BEFORE INSERT ON web_interaction_action_grants
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors cannot be replaced');
END`,
);

const OBJECT_056 = schemaObject(
  "trigger",
  "web_interaction_action_grants_retained",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_retained
BEFORE DELETE ON web_interaction_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors are retained');
END`,
);

const OBJECT_057 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_birth_exact",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT (
  (NEW.seeded_by_service_principal_id IS NOT NULL
    AND NEW.revision = 1 AND NEW.status = 'ACTIVE'
    AND EXISTS (SELECT 1 FROM platform_service_principals AS service WHERE service.service_principal_id COLLATE BINARY = NEW.seeded_by_service_principal_id COLLATE BINARY))
  OR (NEW.seeded_by_service_principal_id IS NULL
    AND EXISTS (
      SELECT 1
      FROM web_registry_write_operations AS operation
      JOIN platform_actor_assertions AS assertion
        ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
      JOIN platform_actor_audit_events AS audit
        ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
      WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND operation.fact_kind = 'ORG_GRANT_REVISION'
        AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
        AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND operation.resulting_revision = NEW.revision
        AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
        AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
        AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
        AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
        AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
        AND operation.committed_at_ms = NEW.changed_at_ms
        AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND assertion.action = 'ORG_ADMIN_GRANT_MANAGE'
        AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND audit.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND audit.fact_revision = NEW.revision
    )
    AND (NEW.revision = 1 OR EXISTS (
      SELECT 1 FROM platform_org_admin_action_grant_revisions AS prior
      WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
        AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND prior.revision = NEW.revision - 1
        AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
    )))
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revision birth is not exact');
END`,
);

const OBJECT_058 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_no_replace",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
    OR (NEW.changed_by_actor_assertion_id IS NOT NULL AND existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY)
    OR (NEW.changed_by_audit_event_id IS NOT NULL AND existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions cannot be replaced');
END`,
);

const OBJECT_059 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_immutable",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are immutable');
END`,
);

const OBJECT_060 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_retained",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are retained');
END`,
);

const OBJECT_061 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_birth_exact",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_ADMIN_GRANT_MANAGE'
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revision birth is not exact');
END`,
);

const OBJECT_062 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_no_replace",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions cannot be replaced');
END`,
);

const OBJECT_063 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_immutable",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are immutable');
END`,
);

const OBJECT_064 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_retained",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are retained');
END`,
);

const OBJECT_065 = schemaObject(
  "trigger",
  "web_conversation_revisions_birth_exact",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_birth_exact
BEFORE INSERT ON web_conversation_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversations AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'CONVERSATION_MANAGE'
    AND audit.audit_action = 'CONVERSATION_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revision birth is not exact');
END`,
);

const OBJECT_066 = schemaObject(
  "trigger",
  "web_conversation_revisions_no_replace",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_no_replace
BEFORE INSERT ON web_conversation_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions cannot be replaced');
END`,
);

const OBJECT_067 = schemaObject(
  "trigger",
  "web_conversation_revisions_immutable",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_immutable
BEFORE UPDATE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are immutable');
END`,
);

const OBJECT_068 = schemaObject(
  "trigger",
  "web_conversation_revisions_retained",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_retained
BEFORE DELETE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are retained');
END`,
);

const OBJECT_069 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_birth_exact",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_birth_exact
BEFORE INSERT ON web_conversation_agent_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversation_agents AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'CONVERSATION_AGENT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revision birth is not exact');
END`,
);

const OBJECT_070 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_no_replace",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_no_replace
BEFORE INSERT ON web_conversation_agent_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions cannot be replaced');
END`,
);

const OBJECT_071 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_immutable",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_immutable
BEFORE UPDATE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are immutable');
END`,
);

const OBJECT_072 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_retained",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_retained
BEFORE DELETE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are retained');
END`,
);

const OBJECT_073 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_birth_exact",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_birth_exact
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_interaction_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'INTERACTION_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revision birth is not exact');
END`,
);

const OBJECT_074 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_no_replace",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_no_replace
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions cannot be replaced');
END`,
);

const OBJECT_075 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_immutable",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_immutable
BEFORE UPDATE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are immutable');
END`,
);

const OBJECT_076 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_retained",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_retained
BEFORE DELETE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are retained');
END`,
);

const OBJECT_077 = schemaObject(
  "trigger",
  "platform_agents_birth_exact",
  "platform_agents",
  `CREATE TRIGGER platform_agents_birth_exact
BEFORE INSERT ON platform_agents
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT'
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = audit.audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.application_id IS NULL
    AND assertion.installation_id IS NULL
    AND assertion.conversation_id IS NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND audit.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_CREATED'
    AND audit.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND audit.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND audit.created_at_ms = NEW.created_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent birth is not exact');
END`,
);

const OBJECT_078 = schemaObject(
  "trigger",
  "platform_agents_update_exact",
  "platform_agents",
  `CREATE TRIGGER platform_agents_update_exact
BEFORE UPDATE ON platform_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.display_name COLLATE BINARY IS NOT OLD.display_name COLLATE BINARY
OR NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
OR NEW.created_by_actor_id COLLATE BINARY IS NOT OLD.created_by_actor_id COLLATE BINARY
OR NEW.created_by_actor_assertion_id COLLATE BINARY IS NOT OLD.created_by_actor_assertion_id COLLATE BINARY
OR NEW.created_by_write_operation_id COLLATE BINARY IS NOT OLD.created_by_write_operation_id COLLATE BINARY
OR NEW.created_trace_id COLLATE BINARY IS NOT OLD.created_trace_id COLLATE BINARY
OR NEW.created_at_ms IS NOT OLD.created_at_ms
OR OLD.next_config_version = 9223372036854775807
OR OLD.row_version = 9223372036854775807
OR NEW.current_config_version IS NOT OLD.next_config_version
OR NEW.next_config_version <> OLD.next_config_version + 1
OR NEW.row_version <> OLD.row_version + 1
OR NEW.updated_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM platform_agent_config_versions AS configuration
  WHERE configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND configuration.config_version = NEW.current_config_version
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent update is not the exact configuration CAS');
END`,
);

const OBJECT_079 = schemaObject(
  "trigger",
  "platform_agents_no_replace",
  "platform_agents",
  `CREATE TRIGGER platform_agents_no_replace
BEFORE INSERT ON platform_agents
WHEN EXISTS (
  SELECT 1 FROM platform_agents AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    OR existing.created_by_write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents cannot be replaced');
END`,
);

const OBJECT_080 = schemaObject(
  "trigger",
  "platform_agents_retained",
  "platform_agents",
  `CREATE TRIGGER platform_agents_retained
BEFORE DELETE ON platform_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents are retained');
END`,
);

const OBJECT_081 = schemaObject(
  "trigger",
  "platform_sessions_birth_exact",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_birth_exact
BEFORE INSERT ON platform_sessions
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_agent_config_versions AS configuration
    ON configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
   AND configuration.config_version = NEW.created_config_version
  WHERE operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.config_version = NEW.created_config_version
    AND operation.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND operation.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND configuration.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND configuration.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session birth is not exact');
END`,
);

const OBJECT_082 = schemaObject(
  "trigger",
  "platform_sessions_update_exact",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_update_exact
BEFORE UPDATE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are immutable in the birth-only slice');
END`,
);

const OBJECT_083 = schemaObject(
  "trigger",
  "platform_sessions_no_replace",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_no_replace
BEFORE INSERT ON platform_sessions
WHEN EXISTS (
  SELECT 1 FROM platform_sessions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions cannot be replaced');
END`,
);

const OBJECT_084 = schemaObject(
  "trigger",
  "platform_sessions_retained",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_retained
BEFORE DELETE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are retained');
END`,
);

const OBJECT_085 = schemaObject(
  "trigger",
  "web_session_bindings_birth_exact",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_birth_exact
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM platform_sessions AS session
  JOIN web_conversation_revisions AS conversation_revision
    ON conversation_revision.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND conversation_revision.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND conversation_revision.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND conversation_revision.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
  JOIN web_conversations AS conversation
    ON conversation.org_id COLLATE BINARY = conversation_revision.org_id COLLATE BINARY
   AND conversation.application_id COLLATE BINARY = conversation_revision.application_id COLLATE BINARY
   AND conversation.installation_id COLLATE BINARY = conversation_revision.installation_id COLLATE BINARY
   AND conversation.conversation_id COLLATE BINARY = conversation_revision.conversation_id COLLATE BINARY
   AND conversation.current_revision = conversation_revision.revision
  JOIN web_conversation_agents AS membership
    ON membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
   AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  JOIN web_conversation_agent_revisions AS membership_revision
    ON membership_revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND membership_revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND membership_revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND membership_revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND membership_revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND membership_revision.revision = membership.current_revision
  WHERE session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND conversation_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND membership_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session binding birth is not exact');
END`,
);

const OBJECT_086 = schemaObject(
  "trigger",
  "web_session_bindings_no_replace",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_no_replace
BEFORE INSERT ON web_session_bindings
WHEN EXISTS (
  SELECT 1 FROM web_session_bindings AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings cannot be replaced');
END`,
);

const OBJECT_087 = schemaObject(
  "trigger",
  "web_session_bindings_immutable",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_immutable
BEFORE UPDATE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are immutable');
END`,
);

const OBJECT_088 = schemaObject(
  "trigger",
  "web_session_bindings_retained",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_retained
BEFORE DELETE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are retained');
END`,
);

const OBJECT_089 = schemaObject(
  "trigger",
  "web_session_bindings_session_authority_complete",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_session_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
  JOIN platform_sessions AS session
    ON session.created_by_actor_assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND assertion.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND assertion.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'SESSION_CREATED'
    AND audit.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND audit.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND audit.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.created_by_actor_id COLLATE BINARY = assertion.actor_id COLLATE BINARY
    AND session.created_trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
    AND session.created_at_ms = operation.committed_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session authority graph is incomplete');
END`,
);

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS = Object.freeze([
  OBJECT_001,
  OBJECT_002,
  OBJECT_003,
  OBJECT_004,
  OBJECT_005,
  OBJECT_006,
  OBJECT_007,
  OBJECT_008,
  OBJECT_009,
  OBJECT_010,
  OBJECT_011,
  OBJECT_012,
  OBJECT_013,
  OBJECT_014,
  OBJECT_015,
  OBJECT_016,
  OBJECT_017,
  OBJECT_018,
  OBJECT_019,
  OBJECT_020,
  OBJECT_021,
  OBJECT_022,
  OBJECT_023,
  OBJECT_024,
  OBJECT_025,
  OBJECT_026,
  OBJECT_027,
  OBJECT_028,
  OBJECT_029,
  OBJECT_030,
  OBJECT_031,
  OBJECT_032,
  OBJECT_033,
  OBJECT_034,
  OBJECT_035,
  OBJECT_036,
  OBJECT_037,
  OBJECT_038,
  OBJECT_039,
  OBJECT_040,
  OBJECT_041,
  OBJECT_042,
  OBJECT_043,
  OBJECT_044,
  OBJECT_045,
  OBJECT_046,
  OBJECT_047,
  OBJECT_048,
  OBJECT_049,
  OBJECT_050,
  OBJECT_051,
  OBJECT_052,
  OBJECT_053,
  OBJECT_054,
  OBJECT_055,
  OBJECT_056,
  OBJECT_057,
  OBJECT_058,
  OBJECT_059,
  OBJECT_060,
  OBJECT_061,
  OBJECT_062,
  OBJECT_063,
  OBJECT_064,
  OBJECT_065,
  OBJECT_066,
  OBJECT_067,
  OBJECT_068,
  OBJECT_069,
  OBJECT_070,
  OBJECT_071,
  OBJECT_072,
  OBJECT_073,
  OBJECT_074,
  OBJECT_075,
  OBJECT_076,
  OBJECT_077,
  OBJECT_078,
  OBJECT_079,
  OBJECT_080,
  OBJECT_081,
  OBJECT_082,
  OBJECT_083,
  OBJECT_084,
  OBJECT_085,
  OBJECT_086,
  OBJECT_087,
  OBJECT_088,
  OBJECT_089,
]) satisfies RegistryAdminPolicyV12ObjectInventory;

if (REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.length !== 89) {
  throw new Error("Registry/Admin policy schema inventory must contain 89 objects");
}

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-admin-policy-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryAdminPolicyV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryAdminPolicyV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: unknown;
  readonly name: unknown;
  readonly tbl_name: unknown;
  readonly sql: unknown;
}

function requireSchemaRow(row: SqliteSchemaRow): asserts row is {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
} {
  if (
    typeof row.type !== "string" ||
    typeof row.name !== "string" ||
    typeof row.tbl_name !== "string" ||
    typeof row.sql !== "string"
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      "Registry/Admin sqlite_schema row has a non-TEXT projection",
    );
  }
}

function schemaScopeQuery(
  schemaTable: "sqlite_schema" | "sqlite_temp_schema",
): { readonly sql: string; readonly bindings: readonly string[] } {
  const names = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return Object.freeze({
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE IN (${placeholders})
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: Object.freeze([...names, ...names]),
  });
}

type QuoteState = "NORMAL" | "SINGLE" | "DOUBLE" | "BACKTICK" | "BRACKET";

const ASSERTION_TABLE_PREFIX =
  "CREATE TABLE platform_actor_assertions (";
const ASSERTION_TABLE_SUFFIX = ") STRICT, WITHOUT ROWID";

function isTableWhitespace(character: string | undefined): boolean {
  return (
    character === "\t" ||
    character === "\n" ||
    character === "\r" ||
    character === " "
  );
}

function countRawOccurrences(value: string, needle: string): number {
  let count = 0;
  let offset = 0;
  while (offset <= value.length - needle.length) {
    const found = value.indexOf(needle, offset);
    if (found === -1) break;
    count += 1;
    offset = found + needle.length;
  }
  return count;
}

function captureBalancedCheckPredicate(
  sql: string,
  predicateStart: number,
  elementEnd: number,
  name: string,
): { readonly predicate: string; readonly close: number } {
  let state: QuoteState = "NORMAL";
  let depth = 1;
  for (let index = predicateStart; index < elementEnd; index += 1) {
    const character = sql[index];
    const next = sql[index + 1];
    if (state === "NORMAL") {
      if (
        (character === "-" && next === "-") ||
        (character === "/" && next === "*")
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} source contains a comment`,
        );
      }
      if (character === "'") state = "SINGLE";
      else if (character === "\"") state = "DOUBLE";
      else if (character === "`") state = "BACKTICK";
      else if (character === "[") state = "BRACKET";
      else if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth === 0) {
          return Object.freeze({
            predicate: sql.slice(predicateStart, index),
            close: index,
          });
        }
      }
      continue;
    }
    if (state === "BRACKET") {
      if (character === "]") {
        if (next === "]") {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} source contains doubled bracket close`,
          );
        }
        state = "NORMAL";
      }
      continue;
    }
    const terminal =
      state === "SINGLE" ? "'" : state === "DOUBLE" ? "\"" : "`";
    if (character === terminal) {
      if (next === terminal) index += 1;
      else state = "NORMAL";
    }
  }
  throw new RegistryAdminPolicyV12SchemaError(
    `named CHECK ${name} has an unclosed predicate`,
  );
}

function captureNamedCheckPredicate(sql: string, name: string): string {
  if (sql.includes("\0")) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} contains a forbidden NUL byte`,
    );
  }
  if (!sql.startsWith(ASSERTION_TABLE_PREFIX)) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} table prefix is not exact`,
    );
  }
  const needle = `CONSTRAINT ${name} CHECK (`;
  if (
    countRawOccurrences(sql, name) !== 1 ||
    countRawOccurrences(sql, needle) !== 1
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} occurrence count is not exact`,
    );
  }

  let state: QuoteState = "NORMAL";
  let depth = 1;
  let elementStart = ASSERTION_TABLE_PREFIX.length;
  let predicate: string | undefined;
  let bodyClosed = false;

  const closeElement = (elementEnd: number): void => {
    let contentStart = elementStart;
    while (isTableWhitespace(sql[contentStart])) contentStart += 1;
    let contentEnd = elementEnd;
    while (
      contentEnd > contentStart &&
      isTableWhitespace(sql[contentEnd - 1])
    ) {
      contentEnd -= 1;
    }
    if (contentStart === contentEnd) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} table contains an empty element`,
      );
    }
    if (!sql.startsWith(needle, contentStart)) return;
    if (predicate !== undefined) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} occurs more than once`,
      );
    }
    const captured = captureBalancedCheckPredicate(
      sql,
      contentStart + needle.length,
      contentEnd,
      name,
    );
    if (captured.predicate.length === 0) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} predicate is empty`,
      );
    }
    for (let index = captured.close + 1; index < contentEnd; index += 1) {
      if (!isTableWhitespace(sql[index])) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} has a trailing element token`,
        );
      }
    }
    predicate = captured.predicate;
  };

  for (
    let index = ASSERTION_TABLE_PREFIX.length;
    index < sql.length;
    index += 1
  ) {
    const character = sql[index];
    const next = sql[index + 1];
    if (state === "NORMAL") {
      if (
        (character === "-" && next === "-") ||
        (character === "/" && next === "*")
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} source contains a comment`,
        );
      }
      if (character === "'") state = "SINGLE";
      else if (character === "\"") state = "DOUBLE";
      else if (character === "`") state = "BACKTICK";
      else if (character === "[") state = "BRACKET";
      else if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth < 0) {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} table body has negative depth`,
          );
        }
        if (depth === 0) {
          closeElement(index);
          if (sql.slice(index) !== ASSERTION_TABLE_SUFFIX) {
            throw new RegistryAdminPolicyV12SchemaError(
              `named CHECK ${name} table suffix or EOF is not exact`,
            );
          }
          bodyClosed = true;
          break;
        }
      } else if (character === "," && depth === 1) {
        closeElement(index);
        elementStart = index + 1;
      }
      continue;
    }
    if (state === "BRACKET") {
      if (character === "]") {
        if (next === "]") {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} source contains doubled bracket close`,
          );
        }
        state = "NORMAL";
      }
      continue;
    }
    const terminal =
      state === "SINGLE" ? "'" : state === "DOUBLE" ? "\"" : "`";
    if (character === terminal) {
      if (next === terminal) index += 1;
      else state = "NORMAL";
    }
  }
  if (!bodyClosed || state !== "NORMAL" || predicate === undefined) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} table body is malformed or missing`,
    );
  }
  return predicate;
}

const ASSERTION_TABLE = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.find(
  (object) => object.name === "platform_actor_assertions",
);
if (ASSERTION_TABLE === undefined) {
  throw new Error("platform_actor_assertions is absent from the R manifest");
}
const ACTION_SCOPE_CHECK =
  "platform_actor_assertions_action_target_scope_matrix";
const REVISION_SCOPE_CHECK =
  "platform_actor_assertions_retained_policy_revision_matrix";
const EXPECTED_ACTION_SCOPE_PREDICATE = captureNamedCheckPredicate(
  ASSERTION_TABLE.sql,
  ACTION_SCOPE_CHECK,
);
const EXPECTED_REVISION_SCOPE_PREDICATE = captureNamedCheckPredicate(
  ASSERTION_TABLE.sql,
  REVISION_SCOPE_CHECK,
);

/** Assert only this fragment's exact installation-phase bytes. */
export function assertRegistryAdminPolicyV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryAdminPolicyV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }
  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(
    tempQuery.sql,
    tempQuery.bindings,
  );
  if (temporary.length !== 0) {
    throw new RegistryAdminPolicyV12SchemaError(
      "TEMP schema shadows Registry/Admin policy ownership",
    );
  }
  const databases = read.queryAll<{ readonly name: unknown }>(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  );
  if (
    databases.length !== 2 ||
    databases[0]?.name !== "main" ||
    databases[1]?.name !== "temp"
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      "Registry/Admin policy requires exactly main and temp schemas",
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const rows = read.queryAll<SqliteSchemaRow>(
    mainQuery.sql,
    mainQuery.bindings,
  );
  const expectedByFoldedName = new Map(
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();
  for (const row of rows) {
    requireSchemaRow(row);
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined || seen.has(foldedName)) {
      throw new RegistryAdminPolicyV12SchemaError(
        `unexpected or duplicate Registry/Admin object ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryAdminPolicyV12SchemaError(
        `Registry/Admin object differs from the manifest: ${expected.name}`,
      );
    }
    if (expected.name === "platform_actor_assertions") {
      if (
        captureNamedCheckPredicate(row.sql, ACTION_SCOPE_CHECK) !==
          EXPECTED_ACTION_SCOPE_PREDICATE ||
        captureNamedCheckPredicate(row.sql, REVISION_SCOPE_CHECK) !==
          EXPECTED_REVISION_SCOPE_PREDICATE
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          "platform_actor_assertions named CHECK bytes differ",
        );
      }
    }
  }
  const missing = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length !== 0) {
    throw new RegistryAdminPolicyV12SchemaError(
      `missing Registry/Admin objects: ${missing.join(", ")}`,
    );
  }
}

export const REGISTRY_ACTOR_FACT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_MANAGE",
  "AGENT_CREATE",
  "ASSET_PUBLISH",
  "CONFIG_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "SESSION_CREATE",
] as const);

export type RegistryActorFactActionV12 =
  (typeof REGISTRY_ACTOR_FACT_ACTIONS_V12)[number];

export const REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12 = Object.freeze([
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
] as const);

export type RegistryConsumableAssertionActionV12 =
  (typeof REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12)[number];

export type RegistryAssertionActionV12 =
  | RegistryActorFactActionV12
  | RegistryConsumableAssertionActionV12;

export const REGISTRY_ACTOR_FACT_KINDS_V12 = Object.freeze([
  "AGENT",
  "AGENT_GRANT_REVISION",
  "ASSET",
  "CONFIGURATION",
  "CONVERSATION_AGENT_REVISION",
  "CONVERSATION_REVISION",
  "INTERACTION_GRANT_REVISION",
  "ORG_GRANT_REVISION",
  "SESSION_BINDING",
] as const);

export type RegistryActorFactKindV12 =
  (typeof REGISTRY_ACTOR_FACT_KINDS_V12)[number];

export const REGISTRY_ACTOR_AUDIT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_CHANGED",
  "AGENT_CREATED",
  "ASSET_PUBLISHED",
  "CONFIG_PUBLISHED",
  "CONVERSATION_AGENT_CHANGED",
  "CONVERSATION_CHANGED",
  "INTERACTION_GRANT_CHANGED",
  "ORG_ADMIN_GRANT_CHANGED",
  "SESSION_CREATED",
] as const);

export type RegistryActorAuditActionV12 =
  (typeof REGISTRY_ACTOR_AUDIT_ACTIONS_V12)[number];

export const REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
  "2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046";

```
### 7.2 skeleton/runtime/src/platform/registry-admin-policy-v12.ts (candidate cut through tag-0b)

<!-- SOURCE_POSTIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12.ts -->
```ts
import {
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type {
  RegistryActorFactActionV12,
  RegistryActorFactKindV12,
} from "./registry-admin-policy-v12-schema.ts";

const objectCreate = Object.create;
const objectDefineProperty = Object.defineProperty;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
const objectGetPrototypeOf = Object.getPrototypeOf;
const objectIsFrozen = Object.isFrozen;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const numberIsInteger = Number.isInteger;
const bigintFrom = BigInt;
const bigintToString = BigInt.prototype.toString;

const arrayPush = Array.prototype.push;
const arraySome = Array.prototype.some;
const setHas = Set.prototype.has;
const stringCharCodeAt = String.prototype.charCodeAt;
const stringIncludes = String.prototype.includes;
const stringStartsWith = String.prototype.startsWith;
const stringSlice = String.prototype.slice;
const stringIndexOf = String.prototype.indexOf;
const stringLastIndexOf = String.prototype.lastIndexOf;
const regExpTest = RegExp.prototype.test;

const intrinsicWeakMap = WeakMap;
const weakMapGet = intrinsicWeakMap.prototype.get;
const weakMapSet = intrinsicWeakMap.prototype.set;
const intrinsicWeakSet = WeakSet;
const weakSetHas = intrinsicWeakSet.prototype.has;
const weakSetAdd = intrinsicWeakSet.prototype.add;

const intrinsicUint8Array = Uint8Array;
const intrinsicUint8ArrayPrototype = intrinsicUint8Array.prototype;
const intrinsicArrayBufferPrototype = ArrayBuffer.prototype;
const intrinsicDataView = DataView;
const dataViewGetUint32 = intrinsicDataView.prototype.getUint32;
const dataViewGetBigUint64 = intrinsicDataView.prototype.getBigUint64;
const dataViewSetUint32 = intrinsicDataView.prototype.setUint32;
const dataViewSetBigUint64 = intrinsicDataView.prototype.setBigUint64;
const uint8ArrayOf = intrinsicUint8Array.of;
const uint8ArraySet = intrinsicUint8ArrayPrototype.set;

const intrinsicBuffer = Buffer;
const bufferFrom = intrinsicBuffer.from;
const bufferIsBuffer = intrinsicBuffer.isBuffer;
const bufferToString = intrinsicBuffer.prototype.toString;

const intrinsicTextEncoder = TextEncoder;
const textEncoderEncode = intrinsicTextEncoder.prototype.encode;
const intrinsicTextDecoder = TextDecoder;
const textDecoderDecode = intrinsicTextDecoder.prototype.decode;

const createHashIntrinsic = createHash;
const createHmacIntrinsic = createHmac;
const hkdfSyncIntrinsic = hkdfSync;
const randomBytesIntrinsic = randomBytes;
const timingSafeEqualIntrinsic = timingSafeEqual;

export type RegistryWriterErrorCodeV12 =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INACTIVE_PARENT"
  | "REVISION_CONFLICT"
  | "ID_COLLISION"
  | "IDEMPOTENCY_EXPIRED"
  | "INVALID_CURSOR"
  | "CURSOR_EXPIRED"
  | "CONTENT_DIGEST_COLLISION"
  | "RESOLUTION_REJECTED"
  | "VERSION_EXHAUSTED"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN"
  | "UNAVAILABLE";

const writerErrorMetadata = new intrinsicWeakMap<
  object,
  Readonly<{ readonly code: RegistryWriterErrorCodeV12; readonly message: string }>
>();

export type RegistryAssetCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "CONTENT_CONVERGED_NO_CAUSAL_PROOF"
  | "ROLLED_BACK_CONTENT_DIGEST_COLLISION"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryConfigurationCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "ROLLED_BACK_REVISION_LOST"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryAssetPublishResultV12 =
  | Readonly<{
      readonly kind: "PUBLISHED" | "REPLAYED";
      readonly operationId: string;
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: true;
    }>
  | Readonly<{
      readonly kind: "CONTENT_EXISTS";
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: false;
    }>;

export type RegistryConfigurationPublishResultV12 = Readonly<{
  readonly kind: "PUBLISHED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly agentRowVersion: string;
}>;

export type RegistryPreparedWriteResultV12 = Readonly<{
  readonly operationHandle: string;
  readonly expiresAtMs: string;
}>;

export type RegistrySessionGenesisResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export class RegistryWriterErrorV12 extends Error {
  declare readonly name: "RegistryWriterErrorV12";
  declare readonly code: RegistryWriterErrorCodeV12;
  constructor(code: RegistryWriterErrorCodeV12, message: string) {
    super(message);
    objectDefineProperty(this, "name", {
      value: "RegistryWriterErrorV12",
      enumerable: false,
      configurable: false,
      writable: false,
    });
    objectDefineProperty(this, "code", {
      value: code,
      enumerable: true,
      configurable: false,
      writable: false,
    });
    reflectApply(weakMapSet, writerErrorMetadata, [
      this,
      objectFreeze({ code, message }),
    ]);
  }
}

export type RegistryStoredAssetPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: "TOOL_MANIFEST" | "SKILL";
  readonly assetDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdByServicePrincipalId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export type RegistryStoredConfigurationPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly expectedAgentRowVersion: bigint;
  readonly agentRowVersion: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export interface RegistryAuthenticatedRequestContextV12 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly providerIssuer: string;
  readonly expiresAtMs: bigint;
}

export interface RegistryAuthenticatedRequestAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedRequestContextV12;
}

export interface RegistryAuthenticatedServiceContextV12 {
  readonly servicePrincipalId: string;
}

export interface RegistryAuthenticatedServiceAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedServiceContextV12;
}

export interface RegistryVerifiedWriteHandleComparisonV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssueRequestV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssuerV12 {
  issue(input: RegistryWriteHandleIssueRequestV12): RegistryPreparedWriteResultV12;
}

export interface RegistryVerifiedWriteHandleAcceptorV12 {
  accept(
    value: unknown,
    requestCanonicalBytes: Uint8Array,
  ): RegistryVerifiedWriteHandleComparisonV12;
}

export interface RegistryActorFactIntegrityPortV12 {
  assertExactActorFact(
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ): void;
}

export interface RegistryStoredActorFactIntegrityPortV12 {
  assertStoredAssetPublication(fact: RegistryStoredAssetPublicationFactV12): void;
  assertStoredConfigurationPublication(
    fact: RegistryStoredConfigurationPublicationFactV12,
  ): void;
}

export interface RegistryAdminPolicyLocalReopenPortV12 {
  assertAllRegistryAdminPolicyFactsExact(): void;
}

export interface RegistryStoredActorFactAggregateReopenPortV12 {
  assertAllStoredActorFactsExact(): void;
}

export interface RegistrySessionGenesisRequestV12 {
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly operation: RegistryVerifiedWriteHandleComparisonV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly title: string | null;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
}

export interface RegistrySessionGenesisRequestIssuerV12 {
  issue(input: RegistrySessionGenesisRequestV12): unknown;
}

export interface RegistrySessionGenesisRequestAcceptorV12 {
  accept(value: unknown): RegistrySessionGenesisRequestV12;
}

export interface RegistrySessionGenesisPortV12 {
  createSessionGenesis(
    requestCapability: unknown,
  ): Promise<RegistrySessionGenesisResultV12>;
}

export type RegistryLivePageInputV12 = Readonly<{
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryLivePageResultV12<T> = Readonly<{
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly pageSize: number;
  readonly consistency: "LIVE";
}>;

export type RegistryReadAdminAgentBootstrapInputV12 = Readonly<{
  readonly agentId: string;
  readonly conversationId: string | null;
}>;

export type RegistryListSelectableAgentsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryListSessionsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryOpenSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}>;

export type RegistryAuthorizeSessionMessageInputV12 = RegistryOpenSessionInputV12;

export type RegistryAdminAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly status: "ACTIVE";
  readonly currentConfigVersion: string | null;
  readonly nextConfigVersion: string;
  readonly rowVersion: string;
}>;

export type RegistryCurrentConfigurationIdentityV12 = Readonly<{
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistryAgentAdminGrantProjectionV12 = Readonly<{
  readonly targetAction: "CONFIG_PUBLISH" | "INTERACTION_POLICY_MANAGE" | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistryInteractionGrantProjectionV12 = Readonly<{
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistrySelectedConversationPolicyV12 = Readonly<{
  readonly conversationId: string;
  readonly conversationStatus: "ACTIVE" | "REVOKED";
  readonly conversationRevision: string;
  readonly membershipStatus: "ACTIVE" | "REVOKED" | null;
  readonly membershipRevision: string | null;
  readonly interactionGrants: readonly RegistryInteractionGrantProjectionV12[];
}>;

export type RegistryAdminAgentBootstrapV12 = Readonly<{
  readonly agent: RegistryAdminAgentListItemV12;
  readonly currentConfiguration: RegistryCurrentConfigurationIdentityV12 | null;
  readonly currentAgentAdminGrants: readonly RegistryAgentAdminGrantProjectionV12[];
  readonly selectedConversation: RegistrySelectedConversationPolicyV12 | null;
}>;

export type RegistrySelectableAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly currentConfigVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistrySessionListItemV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
}>;

export type RegistryOpenSessionResultV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
}>;

/**
 * Read-only current-policy evidence for the developer-preview message adapter.
 *
 * This is not a Turn assertion and cannot authorize Runtime work by itself. The
 * preview adapter retains it only as explanation evidence while its disposable
 * sidecar revalidates this method immediately before delivery.
 */
export type RegistrySessionMessageAuthorizationV12 = Readonly<{
  readonly session: RegistryOpenSessionResultV12;
  readonly action: "SESSION_MESSAGE";
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly conversationRevision: string;
  readonly conversationAgentRevision: string;
  readonly interactionGrantRevision: string;
  readonly authorizedAtMs: string;
  readonly authorityExpiresAtMs: string;
}>;

export interface RegistryAdminPolicyReaderV12 {
  listAdminAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryLivePageInputV12,
  ): RegistryLivePageResultV12<RegistryAdminAgentListItemV12>;
  readAdminAgentBootstrap(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryReadAdminAgentBootstrapInputV12,
  ): RegistryAdminAgentBootstrapV12;
  listSelectableAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSelectableAgentsInputV12,
  ): RegistryLivePageResultV12<RegistrySelectableAgentListItemV12>;
  listSessionsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSessionsInputV12,
  ): RegistryLivePageResultV12<RegistrySessionListItemV12>;
  openSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryOpenSessionInputV12,
  ): RegistryOpenSessionResultV12;
  authorizeSessionMessage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryAuthorizeSessionMessageInputV12,
  ): RegistrySessionMessageAuthorizationV12;
}

export type RegistryCreateAgentInputV12 = Readonly<{
  readonly displayName: string;
}>;

export type RegistrySetOrgAdminActionGrantInputV12 = Readonly<{
  readonly targetAction:
    | "ADMIN_AGENT_LIST"
    | "ADMIN_AGENT_READ"
    | "AGENT_CREATE"
    | "CONVERSATION_MANAGE"
    | "ORG_ADMIN_GRANT_MANAGE"
    | "AGENT_ADMIN_GRANT_MANAGE";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetAgentAdminActionGrantInputV12 = Readonly<{
  readonly agentId: string;
  readonly targetAction:
    | "CONFIG_PUBLISH"
    | "INTERACTION_POLICY_MANAGE"
    | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateWebConversationInputV12 = Readonly<Record<never, never>>;

export type RegistrySetWebConversationStatusInputV12 = Readonly<{
  readonly conversationId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string;
}>;

export type RegistrySetConversationAgentMembershipInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetInteractionActionGrantInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly title: string | null;
}>;

export type RegistryAgentCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly currentConfigVersion: null;
  readonly nextConfigVersion: "1";
  readonly rowVersion: "1";
}>;

export type RegistryConversationCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly revision: "1";
  readonly status: "ACTIVE";
}>;

export type RegistryPolicyChangeResultV12 =
  | Readonly<{
      readonly kind: "CHANGED" | "REPLAYED";
      readonly operationId: string;
      readonly revision: string;
    }>
  | Readonly<{
      readonly kind: "UNCHANGED";
      readonly currentRevision: string;
    }>;

export interface RegistryAdminPolicyWriterV12 {
  prepareCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
    operationHandle: string,
  ): RegistryAgentCreateResultV12;
  prepareSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
    operationHandle: string,
  ): RegistryConversationCreateResultV12;
  prepareSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
    operationHandle: string,
  ): Promise<RegistrySessionGenesisResultV12>;
}

type RegistryRouteTagV12 =
  | 0x01
  | 0x02
  | 0x03
  | 0x04
  | 0x05
  | 0x06
  | 0x07
  | 0x08
  | 0x09
  | 0x0a
  | 0x0b;

type RegistryCursorTagV12 = 0x01 | 0x02 | 0x03;

const INT64_MAX = 9_223_372_036_854_775_807n;
const MAX_REQUEST_BYTES = 67_108_864;
const MAX_CLAIMS_BYTES = 32_768;
const MAX_CURSOR_CLAIMS_BYTES = 2_266;
const MAX_CURSOR_CLAIMS_BASE64URL = 3_022;
const MAX_CURSOR_TOKEN_CHARACTERS = 3_071;
const textEncoder = new intrinsicTextEncoder();
const fatalTextDecoder = new intrinsicTextDecoder(
  "utf-8",
  { fatal: true, ignoreBOM: true },
);

function requireIntrinsicGetter(
  value: (() => unknown) | undefined,
  name: string,
): () => unknown {
  if (value === undefined) throw new Error(`required ${name} intrinsic is unavailable`);
  return value;
}

const typedArrayPrototype = objectGetPrototypeOf(intrinsicUint8ArrayPrototype) as object;
const typedArrayBufferGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "buffer")?.get,
  "TypedArray buffer getter",
);
const typedArrayByteLengthGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "byteLength")?.get,
  "TypedArray byteLength getter",
);
const typedArrayByteOffsetGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")?.get,
  "TypedArray byteOffset getter",
);
const arrayBufferByteLengthGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(intrinsicArrayBufferPrototype, "byteLength")?.get,
  "ArrayBuffer byteLength getter",
);
const arrayBufferResizableGetter = objectGetOwnPropertyDescriptor(
  intrinsicArrayBufferPrototype,
  "resizable",
)?.get;

const hashProbe = createHashIntrinsic("sha256");
const hashUpdate = hashProbe.update;
const hashDigest = hashProbe.digest;
reflectApply(hashDigest, hashProbe, []);
const hmacProbe = createHmacIntrinsic("sha256", new intrinsicUint8Array(0));
const hmacUpdate = hmacProbe.update;
const hmacDigest = hmacProbe.digest;
reflectApply(hmacDigest, hmacProbe, []);

function writerError(
  code: RegistryWriterErrorCodeV12,
  message: string,
): never {
  throw new RegistryWriterErrorV12(code, message);
}

function bytesOf(...values: number[]): Uint8Array {
  return reflectApply(uint8ArrayOf, intrinsicUint8Array, values) as Uint8Array;
}

function byteLengthOf(value: Uint8Array): number {
  return reflectApply(typedArrayByteLengthGetter, value, []) as number;
}

function pushValues<T>(target: T[], ...values: T[]): void {
  reflectApply(arrayPush, target, values);
}

function someValue<T>(
  values: readonly T[],
  predicate: (value: T, index: number) => boolean,
): boolean {
  return reflectApply(arraySome, values, [predicate]) as boolean;
}

function setContains<T>(values: ReadonlySet<T>, value: unknown): boolean {
  return reflectApply(setHas, values, [value]) as boolean;
}

function matches(pattern: RegExp, value: string): boolean {
  return reflectApply(regExpTest, pattern, [value]) as boolean;
}

function hasUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = reflectApply(stringCharCodeAt, value, [index]) as number;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = reflectApply(stringCharCodeAt, value, [index + 1]) as number;
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function utf8(value: string): Uint8Array {
  if (!hasUnicodeScalarText(value)) {
    writerError("INVALID_INPUT", "text contains a non-scalar surrogate");
  }
  return reflectApply(textEncoderEncode, textEncoder, [value]) as Uint8Array;
}

function requireBoundedText(
  value: unknown,
  minimum: number,
  maximum: number,
  allowNul = false,
): string {
  if (
    typeof value !== "string" ||
    value.length > maximum ||
    !hasUnicodeScalarText(value)
  ) {
    writerError("INVALID_INPUT", "text input is not canonical Unicode-scalar text");
  }
  const bytes = reflectApply(textEncoderEncode, textEncoder, [value]) as Uint8Array;
  if (
    byteLengthOf(bytes) < minimum ||
    byteLengthOf(bytes) > maximum ||
    (!allowNul && (reflectApply(stringIncludes, value, ["\0"]) as boolean))
  ) {
    writerError("INVALID_INPUT", "text input is outside its byte domain");
  }
  return value;
}

function requireUint8ArrayView(
  value: unknown,
  minimum: number,
  maximum: number,
  allowNodeBuffer: boolean,
): asserts value is Uint8Array {
  if (typeof value !== "object" || value === null) {
    writerError("INVALID_INPUT", "byte input is not an exact Uint8Array view");
  }
  let byteLength: number;
  let byteOffset: number;
  let buffer: ArrayBuffer;
  let backingByteLength: number;
  let resizable = false;
  try {
    byteLength = reflectApply(typedArrayByteLengthGetter, value, []) as number;
    byteOffset = reflectApply(typedArrayByteOffsetGetter, value, []) as number;
    buffer = reflectApply(typedArrayBufferGetter, value, []) as ArrayBuffer;
    backingByteLength = reflectApply(arrayBufferByteLengthGetter, buffer, []) as number;
    if (arrayBufferResizableGetter !== undefined) {
      resizable = reflectApply(arrayBufferResizableGetter, buffer, []) as boolean;
    }
  } catch {
    writerError("INVALID_INPUT", "byte input is detached, shared, or not a built-in view");
  }
  const exactPrototype = objectGetPrototypeOf(value) === intrinsicUint8ArrayPrototype;
  if (
    (!exactPrototype && (!allowNodeBuffer || !bufferIsBuffer(value))) ||
    objectGetPrototypeOf(buffer) !== intrinsicArrayBufferPrototype ||
    resizable ||
    byteOffset > backingByteLength ||
    byteLength > backingByteLength - byteOffset ||
    byteLength < minimum ||
    byteLength > maximum
  ) {
    writerError("INVALID_INPUT", "byte input has an invalid backing store or length");
  }
}

function exactUint8ArrayView(
  value: unknown,
  minimum: number,
  maximum: number,
): asserts value is Uint8Array {
  requireUint8ArrayView(value, minimum, maximum, false);
}

function exactOrNodeBufferView(
  value: unknown,
  minimum: number,
  maximum: number,
): asserts value is Uint8Array {
  requireUint8ArrayView(value, minimum, maximum, true);
}

function copyExactUint8ArrayUnchecked(value: Uint8Array): Uint8Array {
  try {
    const byteLength = reflectApply(
      typedArrayByteLengthGetter,
      value,
      [],
    ) as number;
    const result = new intrinsicUint8Array(byteLength);
    reflectApply(uint8ArraySet, result, [value]);
    return result;
  } catch {
    writerError("INVALID_INPUT", "byte input detached during capture");
  }
}

function byteViewsOverlap(left: Uint8Array, right: Uint8Array): boolean {
  const leftBuffer = reflectApply(typedArrayBufferGetter, left, []) as ArrayBuffer;
  const rightBuffer = reflectApply(typedArrayBufferGetter, right, []) as ArrayBuffer;
  if (leftBuffer !== rightBuffer) return false;
  const leftOffset = reflectApply(typedArrayByteOffsetGetter, left, []) as number;
  const rightOffset = reflectApply(typedArrayByteOffsetGetter, right, []) as number;
  const leftLength = reflectApply(typedArrayByteLengthGetter, left, []) as number;
  const rightLength = reflectApply(typedArrayByteLengthGetter, right, []) as number;
  return leftOffset < rightOffset + rightLength &&
    rightOffset < leftOffset + leftLength;
}

function exactUint8ArraySpan(
  value: Uint8Array,
  start: number,
  end?: number,
): Uint8Array {
  let byteLength: number;
  let buffer: ArrayBuffer;
  let byteOffset: number;
  try {
    byteLength = reflectApply(
      typedArrayByteLengthGetter,
      value,
      [],
    ) as number;
    buffer = reflectApply(typedArrayBufferGetter, value, []) as ArrayBuffer;
    byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      value,
      [],
    ) as number;
  } catch {
    writerError("INVALID_INPUT", "byte input detached during span creation");
  }
  const spanEnd = end ?? byteLength;
  if (
      !numberIsInteger(start) ||
      !numberIsInteger(spanEnd) ||
    start < 0 ||
    spanEnd < start ||
    spanEnd > byteLength
  ) {
    writerError("INVALID_INPUT", "byte span is outside the captured view");
  }
  try {
    return new intrinsicUint8Array(buffer, byteOffset + start, spanEnd - start);
  } catch {
    writerError("INVALID_INPUT", "byte input detached during span creation");
  }
}

function ownBytes(value: unknown, minimum: number, maximum: number): Uint8Array {
  exactUint8ArrayView(value, minimum, maximum);
  return copyExactUint8ArrayUnchecked(value);
}

function ownBytesOrNodeBuffer(
  value: unknown,
  minimum: number,
  maximum: number,
): Uint8Array {
  exactOrNodeBufferView(value, minimum, maximum);
  return copyExactUint8ArrayUnchecked(value);
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  const leftLength = byteLengthOf(left);
  if (leftLength !== byteLengthOf(right)) return false;
  let difference = 0;
  for (let index = 0; index < leftLength; index += 1) {
    difference |= left[index]! ^ right[index]!;
  }
  return difference === 0;
}

function u32(value: number): Uint8Array {
  if (!numberIsInteger(value) || value < 0 || value > 0xffff_ffff) {
    writerError("INVALID_INPUT", "u32 value is outside range");
  }
  const result = new intrinsicUint8Array(4);
  const buffer = reflectApply(typedArrayBufferGetter, result, []) as ArrayBuffer;
  const view = new intrinsicDataView(buffer);
  reflectApply(dataViewSetUint32, view, [0, value, false]);
  return result;
}

function u64(value: bigint): Uint8Array {
  if (value < 0n || value > INT64_MAX) {
    writerError("INVALID_INPUT", "u64 value is outside signed-64 authority range");
  }
  const result = new intrinsicUint8Array(8);
  const buffer = reflectApply(typedArrayBufferGetter, result, []) as ArrayBuffer;
  const view = new intrinsicDataView(buffer);
  reflectApply(dataViewSetBigUint64, view, [0, value, false]);
  return result;
}

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    const partLength = byteLengthOf(part);
    if (length > MAX_REQUEST_BYTES + MAX_CLAIMS_BYTES + 65_536 - partLength) {
      writerError("INVALID_INPUT", "framed byte sequence is too large");
    }
    length += partLength;
  }
  const result = new intrinsicUint8Array(length);
  let offset = 0;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    reflectApply(uint8ArraySet, result, [part, offset]);
    offset += byteLengthOf(part);
  }
  return result;
}

function frameText(value: string): Uint8Array {
  const bytes = utf8(value);
  return concatBytes([u32(byteLengthOf(bytes)), bytes]);
}

function frameBytes(value: Uint8Array): Uint8Array {
  return concatBytes([u32(byteLengthOf(value)), value]);
}

function optionalText(value: string | null): Uint8Array {
  return value === null
    ? bytesOf(0)
    : concatBytes([bytesOf(1), frameText(value)]);
}

function optionalU64(value: bigint | null): Uint8Array {
  return value === null
    ? bytesOf(0)
    : concatBytes([bytesOf(1), u64(value)]);
}

function domain(value: string): Uint8Array {
  return concatBytes([utf8(value), bytesOf(0)]);
}

function exactDataRecord(
  entries: readonly (readonly [string, unknown])[],
): Readonly<Record<string, unknown>> {
  const result = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(result);
}

function captureExactDataRecord(
  value: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" ||
    value === null ||
    objectGetPrototypeOf(value) !== null
  ) {
    writerError("INVALID_INPUT", "input must be a null-prototype data record");
  }
  if (!objectIsFrozen(value)) {
    writerError("INVALID_INPUT", "input data record must be frozen");
  }
  const descriptors = objectGetOwnPropertyDescriptors(value);
  const ownKeys = reflectOwnKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    someValue(
      ownKeys,
      (key, index) => typeof key !== "string" || key !== keys[index],
    )
  ) {
    writerError("INVALID_INPUT", "input property order or set is invalid");
  }
  const captured = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true ||
      descriptor.configurable !== false ||
      descriptor.writable !== false
    ) {
      writerError("INVALID_INPUT", "input property descriptor is invalid");
    }
    objectDefineProperty(captured, key, {
      value: descriptor.value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(captured);
}

function captureFactoryDataRecord(
  value: unknown,
  keys: readonly string[],
  label: string,
): Readonly<Record<string, unknown>> {
  if (typeof value !== "object" || value === null) {
    throw new TypeError(`${label} must be an object`);
  }
  const descriptors = objectGetOwnPropertyDescriptors(value);
  const ownKeys = reflectOwnKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    someValue(
      ownKeys,
      (key, index) => typeof key !== "string" || key !== keys[index],
    )
  ) {
    throw new TypeError(`${label} has an invalid property set or order`);
  }
  const entries: (readonly [string, unknown])[] = [];
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(`${label}.${key} must be an own enumerable data property`);
    }
    reflectApply(arrayPush, entries, [[key, descriptor.value]]);
  }
  return exactDataRecord(entries);
}

function requireCanonicalPositiveDecimal(value: unknown): bigint {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 19 ||
    !matches(/^[1-9][0-9]*$/, value)
  ) {
    writerError("INVALID_INPUT", "positive decimal input is not canonical");
  }
  const parsed = bigintFrom(value);
  if (parsed > INT64_MAX) writerError("INVALID_INPUT", "positive decimal exceeds int64");
  return parsed;
}

function requireOptionalCanonicalPositiveDecimal(value: unknown): bigint | null {
  return value === null ? null : requireCanonicalPositiveDecimal(value);
}

function requireInt64(
  value: unknown,
  minimum: bigint,
  description: string,
): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    writerError("INVALID_INPUT", `${description} is outside the signed-64 range`);
  }
  return value;
}

function requireNullableBoundedText(
  value: unknown,
  minimum: number,
  maximum: number,
): string | null {
  return value === null ? null : requireBoundedText(value, minimum, maximum);
}

function requireNullablePlatformId(
  value: unknown,
  prefix: "agt_" | "cnv_" | "ins_" | "ses_",
): string | null {
  return value === null ? null : requirePlatformId(value, prefix);
}

function requirePlatformId(
  value: unknown,
  prefix:
    | "act_"
    | "agt_"
    | "asn_"
    | "aud_"
    | "cnv_"
    | "ins_"
    | "rwo_"
    | "ses_"
    | "skv_"
    | "tmv_"
    | "trc_"
    | "was_",
): string {
  if (
    typeof value !== "string" ||
    value.length !== 26 ||
    !(reflectApply(stringStartsWith, value, [prefix]) as boolean) ||
    !matches(
      /^[A-Za-z0-9_-]{22}$/,
      reflectApply(stringSlice, value, [4]) as string,
    )
  ) {
    writerError("INVALID_INPUT", "platform id is not canonical");
  }
  return value;
}

function requireDigestHex(value: unknown): string {
  if (
    typeof value !== "string" ||
    !matches(/^[0-9a-f]{64}$/, value)
  ) {
    writerError("INVALID_INPUT", "digest text is not canonical lowercase SHA-256");
  }
  return value;
}

function decodeDigestHex(value: string): Uint8Array {
  requireDigestHex(value);
  return new intrinsicUint8Array(
    reflectApply(bufferFrom, intrinsicBuffer, [value, "hex"]) as Uint8Array,
  );
}

function sha256(value: Uint8Array): Uint8Array {
  const hash = createHashIntrinsic("sha256");
  reflectApply(hashUpdate, hash, [value]);
  return new intrinsicUint8Array(
    reflectApply(hashDigest, hash, []) as Uint8Array,
  );
}

function base64url(value: Uint8Array): string {
  const encoded = reflectApply(
    bufferFrom,
    intrinsicBuffer,
    [value],
  ) as Uint8Array;
  return reflectApply(bufferToString, encoded, ["base64url"]) as string;
}

function isAscii(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    if ((reflectApply(stringCharCodeAt, value, [index]) as number) > 0x7f) {
      return false;
    }
  }
  return true;
}

function isBase64urlRange(value: string, start: number, end: number): boolean {
  for (let index = start; index < end; index += 1) {
    const code = reflectApply(stringCharCodeAt, value, [index]) as number;
    if (
      !(
        (code >= 0x41 && code <= 0x5a) ||
        (code >= 0x61 && code <= 0x7a) ||
        (code >= 0x30 && code <= 0x39) ||
        code === 0x5f ||
        code === 0x2d
      )
    ) {
      return false;
    }
  }
  return true;
}

function decodeCanonicalBase64url(
  value: string,
  minimumBytes: number,
  maximumBytes: number,
): Uint8Array {
  if (!matches(/^[A-Za-z0-9_-]+$/, value) || value.length % 4 === 1) {
    writerError("INVALID_INPUT", "base64url segment grammar is invalid");
  }
  const decoded = new intrinsicUint8Array(
    reflectApply(bufferFrom, intrinsicBuffer, [value, "base64url"]) as Uint8Array,
  );
  const decodedLength = byteLengthOf(decoded);
  if (
    decodedLength < minimumBytes ||
    decodedLength > maximumBytes ||
    base64url(decoded) !== value
  ) {
    writerError("INVALID_INPUT", "base64url segment is not canonical or bounded");
  }
  return decoded;
}

export function encodeRegistryRandomIdV12(
  kind:
    | "WRITE_OPERATION"
    | "ACTOR_ASSERTION"
    | "ACTOR_AUDIT_EVENT"
    | "TRACE"
    | "AGENT"
    | "CONVERSATION"
    | "SESSION"
    | "TOOL_MANIFEST_VERSION"
    | "SKILL_VERSION",
  raw16: Uint8Array,
): string {
  let prefix: string;
  switch (kind as unknown) {
    case "WRITE_OPERATION": prefix = "rwo_"; break;
    case "ACTOR_ASSERTION": prefix = "asn_"; break;
    case "ACTOR_AUDIT_EVENT": prefix = "aud_"; break;
    case "TRACE": prefix = "trc_"; break;
    case "AGENT": prefix = "agt_"; break;
    case "CONVERSATION": prefix = "cnv_"; break;
    case "SESSION": prefix = "ses_"; break;
    case "TOOL_MANIFEST_VERSION": prefix = "tmv_"; break;
    case "SKILL_VERSION": prefix = "skv_"; break;
    default:
      writerError("INVALID_INPUT", "random-id kind is outside the closed set");
  }
  const bytes = ownBytesOrNodeBuffer(raw16, 16, 16);
  const result = prefix + base64url(bytes);
  if (result.length !== 26) writerError("INVALID_INPUT", "random-id encoding failed");
  return result;
}

class ByteReader {
  readonly bytes: Uint8Array;
  offset = 0;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  readByte(): number {
    if (this.offset >= byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated bytes");
    }
    return this.bytes[this.offset++]!;
  }

  readU32(): number {
    if (this.offset + 4 > byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated u32");
    }
    const buffer = reflectApply(
      typedArrayBufferGetter,
      this.bytes,
      [],
    ) as ArrayBuffer;
    const byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      this.bytes,
      [],
    ) as number;
    const view = new intrinsicDataView(
      buffer,
      byteOffset + this.offset,
      4,
    );
    const value = reflectApply(dataViewGetUint32, view, [0, false]) as number;
    this.offset += 4;
    return value;
  }

  readU64(): bigint {
    if (this.offset + 8 > byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated u64");
    }
    const buffer = reflectApply(
      typedArrayBufferGetter,
      this.bytes,
      [],
    ) as ArrayBuffer;
    const byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      this.bytes,
      [],
    ) as number;
    const view = new intrinsicDataView(
      buffer,
      byteOffset + this.offset,
      8,
    );
    const value = reflectApply(dataViewGetBigUint64, view, [0, false]) as bigint;
    this.offset += 8;
    if (value > INT64_MAX) writerError("INVALID_INPUT", "u64 exceeds int64");
    return value;
  }

  readPositiveU64(): bigint {
    const value = this.readU64();
    if (value === 0n) writerError("INVALID_INPUT", "revision/version u64 must be positive");
    return value;
  }

  readView(length: number): Uint8Array {
    if (
      !numberIsInteger(length) ||
      length < 0 ||
      this.offset + length > byteLengthOf(this.bytes)
    ) {
      writerError("INVALID_INPUT", "truncated framed bytes");
    }
    const result = exactUint8ArraySpan(
      this.bytes,
      this.offset,
      this.offset + length,
    );
    this.offset += length;
    return result;
  }

  readFrame(maximum = MAX_REQUEST_BYTES): Uint8Array {
    const length = this.readU32();
    if (length > maximum) writerError("INVALID_INPUT", "framed bytes exceed route cap");
    return this.readView(length);
  }

  readText(maximum = 1_024, minimum = 0): string {
    const bytes = this.readFrame(maximum);
    if (byteLengthOf(bytes) < minimum) {
      writerError("INVALID_INPUT", "framed text is too short");
    }
    let value: string;
    try {
      value = reflectApply(
        textDecoderDecode,
        fatalTextDecoder,
        [bytes],
      ) as string;
    } catch {
      writerError("INVALID_INPUT", "framed text is not UTF-8");
    }
    if (
      !hasUnicodeScalarText(value) ||
      (reflectApply(stringIncludes, value, ["\0"]) as boolean) ||
      !equalBytes(utf8(value), bytes)
    ) {
      writerError("INVALID_INPUT", "framed text is not canonical");
    }
    return value;
  }

  readOptionalText(maximum = 1_024, minimum = 0): string | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) writerError("INVALID_INPUT", "optional text tag is invalid");
    return this.readText(maximum, minimum);
  }

  readOptionalU64(): bigint | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) writerError("INVALID_INPUT", "optional u64 tag is invalid");
    return this.readU64();
  }

  readOptionalPositiveU64(): bigint | null {
    const value = this.readOptionalU64();
    if (value === 0n) writerError("INVALID_INPUT", "optional revision u64 must be positive");
    return value;
  }

  requireEnd(): void {
    if (this.offset !== byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "canonical bytes contain an unknown tail");
    }
  }
}

type ParsedRouteTargetV12 = Readonly<{
  readonly tag: RegistryRouteTagV12;
  readonly values: readonly unknown[];
}>;

type ParsedRequestV12 = Readonly<{
  readonly tag: RegistryRouteTagV12;
  readonly values: readonly unknown[];
  readonly encoded: Uint8Array;
}>;

export type RegistryCanonicalRequestInspectionV12 = Readonly<{
  readonly routeTag: number;
  readonly values: readonly unknown[];
}>;

type ParsedFactIdentityV12 = Readonly<{
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly authorizingAction: RegistryActorFactActionV12;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint | null;
  readonly conversationAgentRevision: bigint | null;
  readonly interactionGrantRevision: bigint | null;
  readonly expectedTargetRevision: bigint | null;
  readonly expectedAgentRowVersion: bigint | null;
  readonly routeTarget: ParsedRouteTargetV12;
}>;

type ParsedClaimsV12 = Readonly<{
  readonly routeTag: RegistryRouteTagV12;
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

const actorFactActions = new Set<RegistryActorFactActionV12>([
  "AGENT_CREATE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
  "CONFIG_PUBLISH",
  "ASSET_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "SESSION_CREATE",
]);

const actorFactKinds = new Set<RegistryActorFactKindV12>([
  "AGENT",
  "ORG_GRANT_REVISION",
  "AGENT_GRANT_REVISION",
  "CONFIGURATION",
  "ASSET",
  "CONVERSATION_REVISION",
  "CONVERSATION_AGENT_REVISION",
  "INTERACTION_GRANT_REVISION",
  "SESSION_BINDING",
]);

const orgAdminGrantTargetActions = new Set([
  "ADMIN_AGENT_LIST",
  "ADMIN_AGENT_READ",
  "AGENT_CREATE",
  "CONVERSATION_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
]);

const agentAdminGrantTargetActions = new Set([
  "CONFIG_PUBLISH",
  "INTERACTION_POLICY_MANAGE",
  "ASSET_PUBLISH",
]);

const interactionGrantTargetActions = new Set([
  "AGENT_SELECT",
  "SESSION_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
]);

function requireClosedText(
  value: unknown,
  allowed: ReadonlySet<string>,
  description: string,
): string {
  if (typeof value !== "string" || !setContains(allowed, value)) {
    writerError("INVALID_INPUT", `${description} is outside the closed set`);
  }
  return value;
}

function requireDesiredStatus(value: unknown): "ACTIVE" | "REVOKED" {
  if (value !== "ACTIVE" && value !== "REVOKED") {
    writerError("INVALID_INPUT", "desired status is outside the closed set");
  }
  return value;
}

function requireSubject(
  kind: unknown,
  issuer: unknown,
  id: unknown,
): void {
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    writerError("INVALID_INPUT", "subject kind is outside the closed set");
  }
  if (kind === "ACTOR") {
    if (issuer !== "") writerError("INVALID_INPUT", "ACTOR subject issuer must be empty");
    requirePlatformId(id, "act_");
    return;
  }
  requireBoundedText(issuer, 1, 1_024);
  requireBoundedText(id, 1, 1_024);
}

function validateRouteTarget(target: ParsedRouteTargetV12): void {
  const values = target.values;
  switch (target.tag) {
    case 0x02:
      requireClosedText(values[0], orgAdminGrantTargetActions, "organization-admin target action");
      requireSubject(values[1], values[2], values[3]);
      requireDesiredStatus(values[4]);
      break;
    case 0x03:
      requireClosedText(values[1], agentAdminGrantTargetActions, "Agent-admin target action");
      requireSubject(values[2], values[3], values[4]);
      requireDesiredStatus(values[5]);
      break;
    case 0x05:
      if (values[2] !== "TOOL_MANIFEST") {
        writerError("INVALID_INPUT", "Tool route target kind is invalid");
      }
      break;
    case 0x06:
      if (values[2] !== "SKILL") {
        writerError("INVALID_INPUT", "Skill route target kind is invalid");
      }
      break;
    case 0x08:
      requireDesiredStatus(values[1]);
      break;
    case 0x09:
      requireDesiredStatus(values[2]);
      break;
    case 0x0a:
      requireClosedText(values[2], interactionGrantTargetActions, "interaction target action");
      requireSubject(values[3], values[4], values[5]);
      requireDesiredStatus(values[6]);
      break;
    default:
      break;
  }
}

function parseRouteTarget(bytes: Uint8Array): ParsedRouteTargetV12 {
  const reader = new ByteReader(bytes);
  const tag = reader.readByte() as RegistryRouteTagV12;
  const values: unknown[] = [];
  switch (tag) {
    case 0x01:
      pushValues(values, requirePlatformId(reader.readText(26, 26), "agt_"));
      break;
    case 0x02:
      pushValues(
        values,
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x03:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x04:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readPositiveU64(),
        reader.readPositiveU64(),
        ownBytes(reader.readFrame(32), 32, 32),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    case 0x05:
    case 0x06:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        requirePlatformId(
          reader.readText(26, 26),
          tag === 0x05 ? "tmv_" : "skv_",
        ),
        reader.readText(16, 1),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    case 0x07:
      pushValues(values, requirePlatformId(reader.readText(26, 26), "cnv_"));
      break;
    case 0x08:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        reader.readText(8, 1),
        reader.readPositiveU64(),
      );
      break;
    case 0x09:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x0a:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x0b:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        requirePlatformId(reader.readText(26, 26), "ses_"),
        reader.readOptionalText(512, 1),
        reader.readPositiveU64(),
        ownBytes(reader.readFrame(32), 32, 32),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    default:
      writerError("INVALID_INPUT", "route target tag is outside the closed set");
  }
  reader.requireEnd();
  const target = objectFreeze({ tag, values: objectFreeze(values) });
  validateRouteTarget(target);
  return target;
}

function parseFactIdentity(bytes: Uint8Array): ParsedFactIdentityV12 {
  const prefix = domain("agent-platform/registry-fact-identity/v1");
  const prefixLength = byteLengthOf(prefix);
  if (
    byteLengthOf(bytes) < prefixLength ||
    !equalBytes(exactUint8ArraySpan(bytes, 0, prefixLength), prefix)
  ) {
    writerError("INVALID_INPUT", "fact identity domain is invalid");
  }
  const reader = new ByteReader(exactUint8ArraySpan(bytes, prefixLength));
  const servicePrincipalId = reader.readText(1_024, 1);
  const requestApplicationId = reader.readText(1_024, 1);
  const requestInstallationId = requirePlatformId(reader.readText(26, 26), "ins_");
  const authorizingAction = reader.readText(1_024, 1) as RegistryActorFactActionV12;
  if (!setContains(actorFactActions, authorizingAction)) {
    writerError("INVALID_INPUT", "fact identity action is invalid");
  }
  const matchedSubjectKind = reader.readText(16, 1) as "ACTOR" | "GROUP" | "ROLE";
  if (
    matchedSubjectKind !== "ACTOR" &&
    matchedSubjectKind !== "GROUP" &&
    matchedSubjectKind !== "ROLE"
  ) {
    writerError("INVALID_INPUT", "fact identity subject kind is invalid");
  }
  const matchedSubjectIssuer = reader.readText(1_024);
  const matchedSubjectId = reader.readText(1_024, 1);
  requireSubject(matchedSubjectKind, matchedSubjectIssuer, matchedSubjectId);
  const authorizationRevision = reader.readPositiveU64();
  const conversationRevision = reader.readOptionalPositiveU64();
  const conversationAgentRevision = reader.readOptionalPositiveU64();
  const interactionGrantRevision = reader.readOptionalPositiveU64();
  const expectedTargetRevision = reader.readOptionalPositiveU64();
  const expectedAgentRowVersion = reader.readOptionalPositiveU64();
  const routeTarget = parseRouteTarget(reader.readFrame(MAX_CLAIMS_BYTES));
  reader.requireEnd();
  return objectFreeze({
    servicePrincipalId,
    requestApplicationId,
    requestInstallationId,
    authorizingAction,
    matchedSubjectKind,
    matchedSubjectIssuer,
    matchedSubjectId,
    authorizationRevision,
    conversationRevision,
    conversationAgentRevision,
    interactionGrantRevision,
    expectedTargetRevision,
    expectedAgentRowVersion,
    routeTarget,
  });
}

function encodeFactIdentity(input: ParsedFactIdentityV12): Uint8Array {
  const target = encodeRouteTarget(input.routeTarget);
  return concatBytes([
    domain("agent-platform/registry-fact-identity/v1"),
    frameText(input.servicePrincipalId),
    frameText(input.requestApplicationId),
    frameText(input.requestInstallationId),
    frameText(input.authorizingAction),
    frameText(input.matchedSubjectKind),
    frameText(input.matchedSubjectIssuer),
    frameText(input.matchedSubjectId),
    u64(input.authorizationRevision),
    optionalU64(input.conversationRevision),
    optionalU64(input.conversationAgentRevision),
    optionalU64(input.interactionGrantRevision),
    optionalU64(input.expectedTargetRevision),
    optionalU64(input.expectedAgentRowVersion),
    frameBytes(target),
  ]);
}

function encodeRouteTarget(target: ParsedRouteTargetV12): Uint8Array {
  const value = target.values;
  const parts: Uint8Array[] = [bytesOf(target.tag)];
  const text = (index: number): Uint8Array => frameText(value[index] as string);
  const integer = (index: number): Uint8Array => u64(value[index] as bigint);
  const optionalInteger = (index: number): Uint8Array => optionalU64(value[index] as bigint | null);
  const bytes = (index: number): Uint8Array => frameBytes(value[index] as Uint8Array);
  switch (target.tag) {
    case 0x01: pushValues(parts, text(0)); break;
    case 0x02: pushValues(parts, text(0), text(1), text(2), text(3), text(4), optionalInteger(5)); break;
    case 0x03: pushValues(parts, text(0), text(1), text(2), text(3), text(4), text(5), optionalInteger(6)); break;
    case 0x04: pushValues(parts, text(0), integer(1), integer(2), bytes(3), bytes(4)); break;
    case 0x05:
    case 0x06: pushValues(parts, text(0), text(1), text(2), bytes(3)); break;
    case 0x07: pushValues(parts, text(0)); break;
    case 0x08: pushValues(parts, text(0), text(1), integer(2)); break;
    case 0x09: pushValues(parts, text(0), text(1), text(2), optionalInteger(3)); break;
    case 0x0a: pushValues(parts, text(0), text(1), text(2), text(3), text(4), text(5), text(6), optionalInteger(7)); break;
    case 0x0b:
      pushValues(
        parts,
        text(0),
        text(1),
        text(2),
        value[3] === null
          ? bytesOf(0)
          : concatBytes([bytesOf(1), frameText(value[3] as string)]),
        integer(4),
        bytes(5),
        bytes(6),
      );
      break;
  }
  return concatBytes(parts);
}

function parseClaims(bytes: Uint8Array): ParsedClaimsV12 {
  const reader = new ByteReader(bytes);
  if (reader.readByte() !== 1) writerError("INVALID_INPUT", "claims version is invalid");
  const routeTag = reader.readByte() as RegistryRouteTagV12;
  if (routeTag < 0x01 || routeTag > 0x0b) writerError("INVALID_INPUT", "claims route tag is invalid");
  const action = reader.readText(1_024, 1) as RegistryActorFactActionV12;
  if (!setContains(actorFactActions, action)) {
    writerError("INVALID_INPUT", "claims action is invalid");
  }
  const operationId = requirePlatformId(reader.readText(26, 26), "rwo_");
  const assertionId = requirePlatformId(reader.readText(26, 26), "asn_");
  const auditEventId = requirePlatformId(reader.readText(26, 26), "aud_");
  const factKind = reader.readText(64, 1) as RegistryActorFactKindV12;
  if (!setContains(actorFactKinds, factKind)) {
    writerError("INVALID_INPUT", "claims fact kind is invalid");
  }
  const orgId = reader.readText(1_024, 1);
  const actorId = requirePlatformId(reader.readText(26, 26), "act_");
  const authSessionId = requirePlatformId(reader.readText(26, 26), "was_");
  const applicationId = reader.readOptionalText(1_024, 1);
  const installationId = reader.readOptionalText(26, 26);
  const conversationId = reader.readOptionalText(26, 26);
  const agentId = reader.readOptionalText(26, 26);
  const sessionId = reader.readOptionalText(26, 26);
  if (conversationId !== null) requirePlatformId(conversationId, "cnv_");
  if (installationId !== null) requirePlatformId(installationId, "ins_");
  if (agentId !== null) requirePlatformId(agentId, "agt_");
  if (sessionId !== null) requirePlatformId(sessionId, "ses_");
  const factIdentityCanonicalBytes = ownBytes(reader.readFrame(MAX_CLAIMS_BYTES), 1, MAX_CLAIMS_BYTES);
  const requestDigest = ownBytes(reader.readFrame(32), 32, 32);
  const traceId = requirePlatformId(reader.readText(26, 26), "trc_");
  const issuedAtMs = reader.readU64();
  const expiresAtMs = reader.readU64();
  reader.requireEnd();
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 300_000n) {
    writerError("INVALID_INPUT", "claims expiry interval is invalid");
  }
  return objectFreeze({
    routeTag,
    action,
    operationId,
    assertionId,
    auditEventId,
    factKind,
    orgId,
    actorId,
    authSessionId,
    applicationId,
    installationId,
    conversationId,
    agentId,
    sessionId,
    factIdentityCanonicalBytes,
    requestDigest,
    traceId,
    issuedAtMs,
    expiresAtMs,
  });
}

function encodeClaims(input: ParsedClaimsV12): Uint8Array {
  return concatBytes([
    bytesOf(1, input.routeTag),
    frameText(input.action),
    frameText(input.operationId),
    frameText(input.assertionId),
    frameText(input.auditEventId),
    frameText(input.factKind),
    frameText(input.orgId),
    frameText(input.actorId),
    frameText(input.authSessionId),
    optionalText(input.applicationId),
    optionalText(input.installationId),
    optionalText(input.conversationId),
    optionalText(input.agentId),
    optionalText(input.sessionId),
    frameBytes(input.factIdentityCanonicalBytes),
    frameBytes(input.requestDigest),
    frameText(input.traceId),
    u64(input.issuedAtMs),
    u64(input.expiresAtMs),
  ]);
}

function encodeCreateAgentRequest(
  input: RegistryCreateAgentInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/create-agent/v1"),
    frameText(requireBoundedText(input.displayName, 1, 256)),
  ]);
}

function encodeSetOrgAdminGrantRequest(
  input: RegistrySetOrgAdminActionGrantInputV12,
): Uint8Array {
  const targetAction = requireClosedText(
    input.targetAction,
    orgAdminGrantTargetActions,
    "organization-admin target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  const expectedRevision = requireOptionalCanonicalPositiveDecimal(input.expectedRevision);
  return concatBytes([
    domain("agent-platform/registry-request/set-org-admin-grant/v1"),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(expectedRevision),
  ]);
}

function encodeSetAgentAdminGrantRequest(
  input: RegistrySetAgentAdminActionGrantInputV12,
): Uint8Array {
  const agentId = requirePlatformId(input.agentId, "agt_");
  const targetAction = requireClosedText(
    input.targetAction,
    agentAdminGrantTargetActions,
    "Agent-admin target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  const expectedRevision = requireOptionalCanonicalPositiveDecimal(input.expectedRevision);
  return concatBytes([
    domain("agent-platform/registry-request/set-agent-admin-grant/v1"),
    frameText(agentId),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(expectedRevision),
  ]);
}

function encodeCreateConversationRequest(): Uint8Array {
  return domain("agent-platform/registry-request/create-conversation/v1");
}

function encodeSetConversationStatusRequest(
  input: RegistrySetWebConversationStatusInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/set-conversation-status/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requireDesiredStatus(input.desiredStatus)),
    u64(requireCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeSetConversationAgentRequest(
  input: RegistrySetConversationAgentMembershipInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/set-conversation-agent/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(requireOptionalCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeSetInteractionGrantRequest(
  input: RegistrySetInteractionActionGrantInputV12,
): Uint8Array {
  const targetAction = requireClosedText(
    input.targetAction,
    interactionGrantTargetActions,
    "interaction target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  return concatBytes([
    domain("agent-platform/registry-request/set-interaction-grant/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(requireOptionalCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeCreateSessionRequest(
  input: RegistryCreateSessionInputV12,
): Uint8Array {
  const title = input.title === null
    ? null
    : requireBoundedText(input.title, 1, 512);
  return concatBytes([
    domain("agent-platform/registry-request/create-session/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    optionalText(title),
  ]);
}

const requestDomains = objectFreeze([
  "agent-platform/registry-request/create-agent/v1",
  "agent-platform/registry-request/set-org-admin-grant/v1",
  "agent-platform/registry-request/set-agent-admin-grant/v1",
  "agent-platform/registry-request/publish-configuration/v1",
  "agent-platform/registry-request/publish-tool-manifest/v2",
  "agent-platform/registry-request/publish-skill-version/v2",
  "agent-platform/registry-request/create-conversation/v1",
  "agent-platform/registry-request/set-conversation-status/v1",
  "agent-platform/registry-request/set-conversation-agent/v1",
  "agent-platform/registry-request/set-interaction-grant/v1",
  "agent-platform/registry-request/create-session/v1",
] as const);

function routeTagFromRequest(bytes: Uint8Array): RegistryRouteTagV12 {
  for (let index = 0; index < requestDomains.length; index += 1) {
    const prefix = domain(requestDomains[index]!);
    const prefixLength = byteLengthOf(prefix);
    if (
      byteLengthOf(bytes) >= prefixLength &&
      equalBytes(exactUint8ArraySpan(bytes, 0, prefixLength), prefix)
    ) {
      return (index + 1) as RegistryRouteTagV12;
    }
  }
  writerError("INVALID_INPUT", "request domain is outside the closed route set");
}

function preflightRequestCaps(
  bytes: Uint8Array,
  expectedTag: RegistryRouteTagV12,
): void {
  const tag = routeTagFromRequest(bytes);
  if (tag !== expectedTag) {
    writerError("INVALID_INPUT", "issue request does not belong to this route issuer");
  }
  const prefix = domain(requestDomains[tag - 1]!);
  const reader = new ByteReader(exactUint8ArraySpan(bytes, byteLengthOf(prefix)));
  const textFrame = (maximum: number, minimum = 0): void => {
    const value = reader.readFrame(maximum);
    if (byteLengthOf(value) < minimum) {
      writerError("INVALID_INPUT", "framed text is too short");
    }
  };
  switch (tag) {
    case 0x01: textFrame(256, 1); break;
    case 0x02:
      textFrame(1_024, 1); textFrame(16, 1); textFrame(1_024); textFrame(1_024, 1);
      textFrame(8, 1); reader.readOptionalPositiveU64();
      break;
    case 0x03:
      textFrame(26, 26); textFrame(1_024, 1); textFrame(16, 1); textFrame(1_024);
      textFrame(1_024, 1); textFrame(8, 1); reader.readOptionalPositiveU64();
      break;
    case 0x04:
      textFrame(26, 26); reader.readPositiveU64(); reader.readFrame(1_048_576);
      break;
    case 0x05:
      textFrame(26, 26); reader.readFrame(1_048_612);
      break;
    case 0x06:
      textFrame(26, 26); reader.readFrame(17_842_212);
      break;
    case 0x07:
      break;
    case 0x08:
      textFrame(26, 26); textFrame(8, 1); reader.readPositiveU64();
      break;
    case 0x09:
      textFrame(26, 26); textFrame(26, 26); textFrame(8, 1);
      reader.readOptionalPositiveU64();
      break;
    case 0x0a:
      textFrame(26, 26); textFrame(26, 26); textFrame(1_024, 1); textFrame(16, 1);
      textFrame(1_024); textFrame(1_024, 1); textFrame(8, 1);
      reader.readOptionalPositiveU64();
      break;
    case 0x0b: {
      textFrame(26, 26); textFrame(26, 26);
      const optionalTitleTag = reader.readByte();
      if (optionalTitleTag === 1) textFrame(512, 1);
      else if (optionalTitleTag !== 0) {
        writerError("INVALID_INPUT", "optional text tag is invalid");
      }
      break;
    }
  }
  reader.requireEnd();
}

function parseAndReencodeRequest(bytes: Uint8Array): ParsedRequestV12 {
  const tag = routeTagFromRequest(bytes);
  const prefix = domain(requestDomains[tag - 1]!);
  const prefixLength = byteLengthOf(prefix);
  const reader = new ByteReader(exactUint8ArraySpan(bytes, prefixLength));
  let canonicalOffset = 0;
  const requireCanonicalPart = (part: Uint8Array): void => {
    const partLength = byteLengthOf(part);
    if (
      partLength > byteLengthOf(bytes) - canonicalOffset ||
      !equalBytes(
        part,
        exactUint8ArraySpan(
          bytes,
          canonicalOffset,
          canonicalOffset + partLength,
        ),
      )
    ) {
      writerError("INVALID_INPUT", "request is not canonical");
    }
    canonicalOffset += partLength;
  };
  requireCanonicalPart(prefix);
  const values: unknown[] = [];
  const addText = (maximum: number, minimum = 0): string => {
    const value = reader.readText(maximum, minimum);
    requireCanonicalPart(frameText(value));
    pushValues(values, value);
    return value;
  };
  const addPositiveU64 = (): bigint => {
    const value = reader.readPositiveU64();
    requireCanonicalPart(u64(value));
    pushValues(values, value);
    return value;
  };
  const addOptionalPositiveU64 = (): bigint | null => {
    const value = reader.readOptionalPositiveU64();
    requireCanonicalPart(optionalU64(value));
    pushValues(values, value);
    return value;
  };
  const addBytes = (maximum: number): Uint8Array => {
    const value = reader.readFrame(maximum);
    const valueLength = byteLengthOf(value);
    requireCanonicalPart(u32(valueLength));
    canonicalOffset += valueLength;
    pushValues(values, value);
    return value;
  };
  switch (tag) {
    case 0x01: addText(256, 1); break;
    case 0x02:
      addText(1_024, 1); addText(16, 1); addText(1_024); addText(1_024, 1);
      addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x03:
      addText(26, 26); addText(1_024, 1); addText(16, 1); addText(1_024);
      addText(1_024, 1); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x04:
      addText(26, 26); addPositiveU64(); addBytes(1_048_576);
      break;
    case 0x05:
      addText(26, 26); addBytes(1_048_612);
      break;
    case 0x06:
      addText(26, 26); addBytes(17_842_212);
      break;
    case 0x07:
      break;
    case 0x08:
      addText(26, 26); addText(8, 1); addPositiveU64();
      break;
    case 0x09:
      addText(26, 26); addText(26, 26); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x0a:
      addText(26, 26); addText(26, 26); addText(1_024, 1); addText(16, 1);
      addText(1_024); addText(1_024, 1); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x0b:
      addText(26, 26); addText(26, 26);
      const title = reader.readOptionalText(512, 1);
      requireCanonicalPart(optionalText(title));
      pushValues(values, title);
      break;
  }
  reader.requireEnd();
  if (canonicalOffset !== byteLengthOf(bytes)) {
    writerError("INVALID_INPUT", "request is not canonical");
  }
  const parsed = objectFreeze({
    tag,
    values: objectFreeze(values),
    encoded: bytes,
  });
  validateParsedRequest(parsed);
  return parsed;
}

function validateParsedRequest(request: ParsedRequestV12): void {
  const values = request.values;
  switch (request.tag) {
    case 0x01:
      break;
    case 0x02:
      requireClosedText(values[0], orgAdminGrantTargetActions, "organization-admin target action");
      requireSubject(values[1], values[2], values[3]);
      requireDesiredStatus(values[4]);
      break;
    case 0x03:
      requirePlatformId(values[0], "agt_");
      requireClosedText(values[1], agentAdminGrantTargetActions, "Agent-admin target action");
      requireSubject(values[2], values[3], values[4]);
      requireDesiredStatus(values[5]);
      break;
    case 0x04:
    case 0x05:
    case 0x06:
      requirePlatformId(values[0], "agt_");
      break;
    case 0x07:
      break;
    case 0x08:
      requirePlatformId(values[0], "cnv_");
      requireDesiredStatus(values[1]);
      break;
    case 0x09:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      requireDesiredStatus(values[2]);
      break;
    case 0x0a:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      requireClosedText(values[2], interactionGrantTargetActions, "interaction target action");
      requireSubject(values[3], values[4], values[5]);
      requireDesiredStatus(values[6]);
      break;
    case 0x0b:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      break;
  }
}

/**
 * Reuses the write-authority codec when exact-complete reopen verifies retained
 * request bytes. The returned values are detached copies and carry no issuer,
 * acceptor, or database authority.
 */
export function inspectCanonicalRegistryRequestV12(
  requestCanonicalBytes: Uint8Array,
): RegistryCanonicalRequestInspectionV12 {
  exactUint8ArrayView(requestCanonicalBytes, 1, MAX_REQUEST_BYTES);
  const parsed = parseAndReencodeRequest(
    copyExactUint8ArrayUnchecked(requestCanonicalBytes),
  );
  const values: unknown[] = [];
  for (let index = 0; index < parsed.values.length; index += 1) {
    const value = parsed.values[index];
    pushValues(
      values,
      value instanceof intrinsicUint8Array
        ? copyExactUint8ArrayUnchecked(value)
        : value,
    );
  }
  return objectFreeze({
    routeTag: parsed.tag,
    values: objectFreeze(values),
  });
}

const routeActionFacts = [
    ["AGENT_CREATE", "AGENT"],
    ["ORG_ADMIN_GRANT_MANAGE", "ORG_GRANT_REVISION"],
    ["AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION"],
    ["CONFIG_PUBLISH", "CONFIGURATION"],
    ["ASSET_PUBLISH", "ASSET"],
    ["ASSET_PUBLISH", "ASSET"],
    ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
    ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
    ["INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION"],
    ["INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION"],
    ["SESSION_CREATE", "SESSION_BINDING"],
  ] as const satisfies readonly (
    readonly [RegistryActorFactActionV12, RegistryActorFactKindV12]
  )[];

function routeActionFact(
  tag: RegistryRouteTagV12,
): readonly [RegistryActorFactActionV12, RegistryActorFactKindV12] {
  return routeActionFacts[tag - 1]!;
}

function validateClaimsMatrix(
  claims: ParsedClaimsV12,
  fact: ParsedFactIdentityV12,
  request: ParsedRequestV12,
): void {
  const actionFact = routeActionFact(claims.routeTag);
  const action = actionFact[0];
  const factKind = actionFact[1];
  if (
    claims.routeTag !== request.tag ||
    claims.routeTag !== fact.routeTarget.tag ||
    claims.action !== action ||
    claims.factKind !== factKind ||
    fact.authorizingAction !== action
  ) {
    writerError("INVALID_INPUT", "route, action, fact, and target tags disagree");
  }
  const webScoped = claims.routeTag >= 0x07;
  if (
    (webScoped && (claims.applicationId === null || claims.installationId === null || claims.conversationId === null)) ||
    (!webScoped && (claims.applicationId !== null || claims.installationId !== null || claims.conversationId !== null))
  ) {
    writerError("INVALID_INPUT", "claims Web scope is invalid for the route");
  }
  if (
    webScoped &&
    (
      fact.requestApplicationId !== claims.applicationId ||
      fact.requestInstallationId !== claims.installationId
    )
  ) {
    writerError("INVALID_INPUT", "claims Web provenance does not equal the fact identity");
  }
  const agentScoped =
    claims.routeTag !== 0x02 &&
    claims.routeTag !== 0x07 &&
    claims.routeTag !== 0x08;
  if ((agentScoped && claims.agentId === null) || (!agentScoped && claims.agentId !== null)) {
    writerError("INVALID_INPUT", "claims Agent scope is invalid for the route");
  }
  if ((claims.routeTag === 0x0b) !== (claims.sessionId !== null)) {
    writerError("INVALID_INPUT", "claims Session scope is invalid for the route");
  }
  if (
    fact.matchedSubjectKind === "ACTOR" &&
    fact.matchedSubjectId !== claims.actorId
  ) {
    writerError("INVALID_INPUT", "matched ACTOR subject does not equal the claims Actor");
  }
  const revisions = [
    fact.conversationRevision !== null,
    fact.conversationAgentRevision !== null,
    fact.interactionGrantRevision !== null,
  ];
  const expectedRevisionShapes: Record<number, readonly boolean[]> = {
    0x01: [false, false, false], 0x02: [false, false, false],
    0x03: [false, false, false], 0x04: [false, false, false],
    0x05: [false, false, false], 0x06: [false, false, false],
    0x07: [false, false, false], 0x08: [false, false, false],
    0x09: [true, false, false], 0x0a: [true, true, false],
    0x0b: [true, true, true],
  };
  const expectedRevisionShape = expectedRevisionShapes[claims.routeTag];
  if (
    expectedRevisionShape === undefined ||
    someValue(
      revisions,
      (present, index) => present !== expectedRevisionShape[index],
    )
  ) {
    writerError("INVALID_INPUT", "retained policy revision shape is invalid");
  }
  if ((claims.routeTag === 0x04) !== (fact.expectedAgentRowVersion !== null)) {
    writerError("INVALID_INPUT", "expected Agent row-version shape is invalid");
  }
  const targetValues = fact.routeTarget.values;
  const expectedTargetRevision = claims.routeTag === 0x02
    ? targetValues[5]
    : claims.routeTag === 0x03
      ? targetValues[6]
      : claims.routeTag === 0x08
        ? targetValues[2]
        : claims.routeTag === 0x09
          ? targetValues[3]
          : claims.routeTag === 0x0a
            ? targetValues[7]
            : null;
  if (fact.expectedTargetRevision !== expectedTargetRevision) {
    writerError("INVALID_INPUT", "expected target revision does not equal the route target");
  }
  const expectedAgentRowVersion = claims.routeTag === 0x04
    ? targetValues[1]
    : null;
  if (fact.expectedAgentRowVersion !== expectedAgentRowVersion) {
    writerError("INVALID_INPUT", "expected Agent row version does not equal the route target");
  }

  const targetScope: readonly [unknown, unknown, unknown] = claims.routeTag === 0x01
    ? [null, targetValues[0], null]
    : claims.routeTag === 0x02
      ? [null, null, null]
      : claims.routeTag >= 0x03 && claims.routeTag <= 0x06
        ? [null, targetValues[0], null]
        : claims.routeTag === 0x07 || claims.routeTag === 0x08
          ? [targetValues[0], null, null]
          : claims.routeTag === 0x09 || claims.routeTag === 0x0a
            ? [targetValues[0], targetValues[1], null]
            : [targetValues[0], targetValues[1], targetValues[2]];
  if (
    claims.conversationId !== targetScope[0] ||
    claims.agentId !== targetScope[1] ||
    claims.sessionId !== targetScope[2]
  ) {
    writerError("INVALID_INPUT", "claims scope does not equal the route target");
  }

  const requestValues = request.values;
  const equalFieldPairs: readonly (readonly [number, number])[] = claims.routeTag === 0x02
    ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]
    : claims.routeTag === 0x03
      ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]]
      : claims.routeTag === 0x04
        ? [[0, 0], [2, 1]]
        : claims.routeTag === 0x05 || claims.routeTag === 0x06
          ? [[0, 0]]
          : claims.routeTag === 0x08
            ? [[0, 0], [1, 1], [2, 2]]
            : claims.routeTag === 0x09
              ? [[0, 0], [1, 1], [2, 2], [3, 3]]
              : claims.routeTag === 0x0a
                ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]]
                : claims.routeTag === 0x0b
                  ? [[0, 0], [1, 1], [3, 2]]
                  : [];
  for (let index = 0; index < equalFieldPairs.length; index += 1) {
    const pair = equalFieldPairs[index]!;
    const targetIndex = pair[0];
    const requestIndex = pair[1];
    if (targetValues[targetIndex] !== requestValues[requestIndex]) {
      writerError("INVALID_INPUT", "request field does not equal the route target");
    }
  }
  if (!equalBytes(encodeFactIdentity(fact), claims.factIdentityCanonicalBytes)) {
    writerError("INVALID_INPUT", "fact identity is not canonically encoded");
  }
}

type ParsedCursorClaimsV12 = Readonly<{
  readonly tag: RegistryCursorTagV12;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly pageSize: bigint;
  readonly lastBinaryId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

function validateCursorClaims(input: ParsedCursorClaimsV12): void {
  if (input.tag !== 0x01 && input.tag !== 0x02 && input.tag !== 0x03) {
    writerError("INVALID_INPUT", "cursor tag is invalid");
  }
  requireBoundedText(input.orgId, 1, 1_024);
  requireBoundedText(input.applicationId, 1, 1_024);
  requirePlatformId(input.installationId, "ins_");
  requirePlatformId(input.authSessionId, "was_");
  requirePlatformId(input.actorId, "act_");
  if (input.tag === 0x01) {
    if (input.conversationId !== null || input.agentId !== null) {
      writerError("INVALID_INPUT", "admin-Agent cursor scope must be empty");
    }
  } else {
    requirePlatformId(input.conversationId, "cnv_");
    if (input.tag === 0x02) {
      if (input.agentId !== null) {
        writerError("INVALID_INPUT", "Agent-select cursor cannot carry an Agent scope");
      }
    } else {
      requirePlatformId(input.agentId, "agt_");
    }
  }
  const pageSize = requireInt64(input.pageSize, 1n, "cursor page size");
  if (pageSize > 100n) {
    writerError("INVALID_INPUT", "cursor page size is outside 1..100");
  }
  requirePlatformId(input.lastBinaryId, input.tag === 0x03 ? "ses_" : "agt_");
  requireInt64(input.issuedAtMs, 0n, "cursor issue time");
  requireInt64(input.expiresAtMs, 0n, "cursor expiry time");
  if (
    input.issuedAtMs >= input.expiresAtMs ||
    input.expiresAtMs - input.issuedAtMs > 900_000n
  ) {
    writerError("INVALID_INPUT", "cursor expiry interval is invalid");
  }
}

function encodeCursorListScope(input: ParsedCursorClaimsV12): Uint8Array {
  switch (input.tag) {
    case 0x01:
      return new intrinsicUint8Array(0);
    case 0x02:
      return frameText(input.conversationId as string);
    case 0x03:
      return concatBytes([
        frameText(input.conversationId as string),
        frameText(input.agentId as string),
      ]);
  }
}

function encodeCursorClaims(input: ParsedCursorClaimsV12): Uint8Array {
  validateCursorClaims(input);
  const encoded = concatBytes([
    bytesOf(1, input.tag),
    frameText(input.orgId),
    frameText(input.applicationId),
    frameText(input.installationId),
    frameText(input.authSessionId),
    frameText(input.actorId),
    frameBytes(encodeCursorListScope(input)),
    u64(input.pageSize),
    frameText(input.lastBinaryId),
    u64(input.issuedAtMs),
    u64(input.expiresAtMs),
  ]);
  if (byteLengthOf(encoded) > MAX_CURSOR_CLAIMS_BYTES) {
    writerError("INVALID_INPUT", "cursor claims exceed their exact structural cap");
  }
  return encoded;
}

function parseCursorClaims(bytes: Uint8Array): ParsedCursorClaimsV12 {
  const reader = new ByteReader(bytes);
  if (reader.readByte() !== 1) writerError("INVALID_INPUT", "cursor version is invalid");
  const tag = reader.readByte() as RegistryCursorTagV12;
  if (tag < 0x01 || tag > 0x03) writerError("INVALID_INPUT", "cursor tag is invalid");
  const orgId = reader.readText(1_024, 1);
  const applicationId = reader.readText(1_024, 1);
  const installationId = requirePlatformId(reader.readText(26, 26), "ins_");
  const authSessionId = requirePlatformId(reader.readText(26, 26), "was_");
  const actorId = requirePlatformId(reader.readText(26, 26), "act_");
  const scope = new ByteReader(reader.readFrame(60));
  let conversationId: string | null = null;
  let agentId: string | null = null;
  if (tag === 0x01) {
    scope.requireEnd();
  } else {
    conversationId = requirePlatformId(scope.readText(26, 26), "cnv_");
    if (tag === 0x03) {
      agentId = requirePlatformId(scope.readText(26, 26), "agt_");
    }
    scope.requireEnd();
  }
  const pageSize = reader.readPositiveU64();
  if (pageSize > 100n) writerError("INVALID_INPUT", "cursor page size is outside 1..100");
  const lastBinaryId = requirePlatformId(
    reader.readText(26, 26),
    tag === 0x03 ? "ses_" : "agt_",
  );
  const issuedAtMs = reader.readU64();
  const expiresAtMs = reader.readU64();
  reader.requireEnd();
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 900_000n) {
    writerError("INVALID_INPUT", "cursor expiry interval is invalid");
  }
  const claims = objectFreeze({
    tag,
    orgId,
    applicationId,
    installationId,
    authSessionId,
    actorId,
    conversationId,
    agentId,
    pageSize,
    lastBinaryId,
    issuedAtMs,
    expiresAtMs,
  });
  validateCursorClaims(claims);
  if (!equalBytes(encodeCursorClaims(claims), bytes)) {
    writerError("INVALID_INPUT", "cursor claims are not canonical");
  }
  return claims;
}

function hmac(key: Uint8Array, parts: readonly Uint8Array[]): Uint8Array {
  const mac = createHmacIntrinsic("sha256", key);
  for (let index = 0; index < parts.length; index += 1) {
    reflectApply(hmacUpdate, mac, [parts[index]!]);
  }
  return new intrinsicUint8Array(
    reflectApply(hmacDigest, mac, []) as Uint8Array,
  );
}

type RegistryRequestKeysV12 = Readonly<{
  readonly verifier: Uint8Array;
  readonly write: Uint8Array;
  readonly cursor: Uint8Array;
}>;

function deriveRegistryRequestKeys(
  registryRequestRoot: Uint8Array,
): RegistryRequestKeysV12 {
  const root = ownBytes(registryRequestRoot, 32, 32);
  const salt = utf8("agent-platform/registry-request-key-schedule/v1");
  const derive = (info: string): Uint8Array => new intrinsicUint8Array(
    hkdfSyncIntrinsic("sha256", root, salt, utf8(info), 32),
  );
  return objectFreeze({
    verifier: derive("agent-platform/registry-request-key-verifier-key/v1"),
    write: derive("agent-platform/registry-write-handle-mac-key/v1"),
    cursor: derive("agent-platform/registry-live-page-cursor-mac-key/v1"),
  });
}

function registryRequestRootVerifier(
  verifierKey: Uint8Array,
  orgId: string,
  applicationId: string,
  installationId: string,
): Uint8Array {
  requireBoundedText(orgId, 1, 1_024);
  requireBoundedText(applicationId, 1, 1_024);
  requirePlatformId(installationId, "ins_");
  return hmac(verifierKey, [
    domain("agent-platform/registry-request-root-key-verifier/v1"),
    frameText(orgId),
    frameText(applicationId),
    frameText(installationId),
  ]);
}

function writeMac(
  key: Uint8Array,
  claims: Uint8Array,
  request: Uint8Array,
): Uint8Array {
  return hmac(key, [
    domain("agent-platform/registry-write-handle/v1"),
    frameBytes(claims),
    frameBytes(request),
  ]);
}

function cursorMac(key: Uint8Array, claims: Uint8Array): Uint8Array {
  return hmac(key, [
    domain("agent-platform/registry-live-page-cursor/v1"),
    frameBytes(claims),
  ]);
}

function makeWriteHandleToken(
  writeKey: Uint8Array,
  claims: Uint8Array,
  request: Uint8Array,
): string {
  return `rwh1_${base64url(claims)}.${base64url(writeMac(writeKey, claims, request))}`;
}

function makeCursorToken(
  cursorKey: Uint8Array,
  claims: Uint8Array,
): string {
  return `rcu1_${base64url(claims)}.${base64url(cursorMac(cursorKey, claims))}`;
}

type RegistryCursorBindingV12 = Readonly<{
  readonly tag: RegistryCursorTagV12;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly pageSize: bigint;
}>;

function asInvalidCursor<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    const metadata = typeof error === "object" && error !== null
      ? reflectApply(weakMapGet, writerErrorMetadata, [error]) as
          | Readonly<{
              readonly code: RegistryWriterErrorCodeV12;
              readonly message: string;
            }>
          | undefined
      : undefined;
    if (metadata?.code === "INVALID_INPUT") {
      writerError("INVALID_CURSOR", metadata.message);
    }
    throw error;
  }
}

function issueCursorToken(
  cursorKey: Uint8Array,
  claims: ParsedCursorClaimsV12,
): string {
  const canonicalClaims = encodeCursorClaims(claims);
  return makeCursorToken(cursorKey, canonicalClaims);
}

function acceptCursorToken(
  cursorKey: Uint8Array,
  value: unknown,
  binding: RegistryCursorBindingV12,
  nowMs: bigint,
): ParsedCursorClaimsV12 {
  const claims = asInvalidCursor((): ParsedCursorClaimsV12 => {
    if (
      typeof value !== "string" ||
      value.length < 51 ||
      value.length > MAX_CURSOR_TOKEN_CHARACTERS ||
      !(reflectApply(stringStartsWith, value, ["rcu1_"]) as boolean) ||
      !isAscii(value)
    ) {
      writerError("INVALID_INPUT", "cursor token preflight failed");
    }
    const dot = reflectApply(stringIndexOf, value, [".", 5]) as number;
    if (
      dot < 0 ||
      dot !== (reflectApply(stringLastIndexOf, value, ["."]) as number)
    ) {
      writerError("INVALID_INPUT", "cursor token must contain exactly one dot");
    }
    const claimsText = reflectApply(stringSlice, value, [5, dot]) as string;
    const macText = reflectApply(stringSlice, value, [dot + 1]) as string;
    if (
      claimsText.length < 2 ||
      claimsText.length > MAX_CURSOR_CLAIMS_BASE64URL ||
      macText.length !== 43
    ) {
      writerError("INVALID_INPUT", "cursor token segments are outside their caps");
    }
    const canonicalClaims = decodeCanonicalBase64url(
      claimsText,
      1,
      MAX_CURSOR_CLAIMS_BYTES,
    );
    const suppliedMac = decodeCanonicalBase64url(macText, 32, 32);
    const expectedMac = cursorMac(cursorKey, canonicalClaims);
    if (!timingSafeEqualIntrinsic(suppliedMac, expectedMac)) {
      writerError("INVALID_INPUT", "cursor MAC is invalid");
    }
    const parsed = parseCursorClaims(canonicalClaims);
    if (
      parsed.tag !== binding.tag ||
      parsed.orgId !== binding.orgId ||
      parsed.applicationId !== binding.applicationId ||
      parsed.installationId !== binding.installationId ||
      parsed.authSessionId !== binding.authSessionId ||
      parsed.actorId !== binding.actorId ||
      parsed.conversationId !== binding.conversationId ||
      parsed.agentId !== binding.agentId ||
      parsed.pageSize !== binding.pageSize
    ) {
      writerError("INVALID_INPUT", "cursor binding does not match the current list request");
    }
    return parsed;
  });
  requireInt64(nowMs, 0n, "cursor comparison time");
  if (nowMs >= claims.expiresAtMs) {
    writerError("CURSOR_EXPIRED", "cursor has expired");
  }
  return claims;
}

type CapturedIssueRequestV12 = Readonly<{
  readonly claims: ParsedClaimsV12;
  readonly request: ParsedRequestV12;
}>;

function captureIssueRequest(
  input: RegistryWriteHandleIssueRequestV12,
  routeTag: RegistryRouteTagV12,
): CapturedIssueRequestV12 {
  const keys = [
    "action", "operationId", "assertionId", "auditEventId", "factKind",
    "orgId", "actorId", "authSessionId", "applicationId", "installationId",
    "conversationId", "agentId", "sessionId", "factIdentityCanonicalBytes",
    "requestCanonicalBytes", "requestDigest", "traceId", "issuedAtMs", "expiresAtMs",
  ] as const;
  const record = captureExactDataRecord(input, keys);
  const action = record.action as RegistryActorFactActionV12;
  const factKind = record.factKind as RegistryActorFactKindV12;
  if (!setContains(actorFactActions, action)) {
    writerError("INVALID_INPUT", "issue action is invalid");
  }
  if (!setContains(actorFactKinds, factKind)) {
    writerError("INVALID_INPUT", "issue fact kind is invalid");
  }
  const operationId = requirePlatformId(record.operationId, "rwo_");
  const assertionId = requirePlatformId(record.assertionId, "asn_");
  const auditEventId = requirePlatformId(record.auditEventId, "aud_");
  const orgId = requireBoundedText(record.orgId, 1, 1_024);
  const actorId = requirePlatformId(record.actorId, "act_");
  const authSessionId = requirePlatformId(record.authSessionId, "was_");
  const applicationId = requireNullableBoundedText(record.applicationId, 1, 1_024);
  const installationId = requireNullablePlatformId(record.installationId, "ins_");
  const conversationId = requireNullablePlatformId(record.conversationId, "cnv_");
  const agentId = requireNullablePlatformId(record.agentId, "agt_");
  const sessionId = requireNullablePlatformId(record.sessionId, "ses_");
  const traceId = requirePlatformId(record.traceId, "trc_");
  const issuedAtMs = requireInt64(record.issuedAtMs, 0n, "issue time");
  const expiresAtMs = requireInt64(record.expiresAtMs, 0n, "expiry time");
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 300_000n) {
    writerError("INVALID_INPUT", "issue expiry interval is invalid");
  }
  const factIdentityView = record.factIdentityCanonicalBytes;
  const requestView = record.requestCanonicalBytes;
  const requestDigestView = record.requestDigest;
  exactUint8ArrayView(factIdentityView, 1, MAX_CLAIMS_BYTES);
  exactUint8ArrayView(requestView, 1, MAX_REQUEST_BYTES);
  exactOrNodeBufferView(requestDigestView, 32, 32);
  if (
    byteViewsOverlap(factIdentityView, requestView) ||
    byteViewsOverlap(factIdentityView, requestDigestView) ||
    byteViewsOverlap(requestView, requestDigestView)
  ) {
    writerError("INVALID_INPUT", "issue byte inputs must not alias");
  }
  preflightRequestCaps(requestView, routeTag);
  const factIdentityCanonicalBytes = copyExactUint8ArrayUnchecked(factIdentityView);
  const requestCanonicalBytes = copyExactUint8ArrayUnchecked(requestView);
  const requestDigest = copyExactUint8ArrayUnchecked(requestDigestView);
  if (!equalBytes(sha256(requestCanonicalBytes), requestDigest)) {
    writerError("INVALID_INPUT", "request digest does not match complete request bytes");
  }
  const request = parseAndReencodeRequest(requestCanonicalBytes);
  if (request.tag !== routeTag) {
    writerError("INVALID_INPUT", "issue request does not belong to this route issuer");
  }
  const fact = parseFactIdentity(factIdentityCanonicalBytes);
  const claims = objectFreeze({
    routeTag,
    action,
    operationId,
    assertionId,
    auditEventId,
    factKind,
    orgId,
    actorId,
    authSessionId,
    applicationId,
    installationId,
    conversationId,
    agentId,
    sessionId,
    factIdentityCanonicalBytes,
    requestDigest,
    traceId,
    issuedAtMs,
    expiresAtMs,
  });
  validateClaimsMatrix(claims, fact, request);
  const canonicalClaims = encodeClaims(claims);
  if (byteLengthOf(canonicalClaims) > MAX_CLAIMS_BYTES) {
    writerError("INVALID_INPUT", "canonical claims exceed the bounded token envelope");
  }
  return objectFreeze({ claims, request });
}

type ComparisonMetadataV12 = Readonly<{
  readonly routeTag: RegistryRouteTagV12;
  readonly factIdentity: ParsedFactIdentityV12;
  readonly requestCanonicalBytes: Uint8Array;
}>;

type RegistryWriteHandleAuthorityV12 = Readonly<{
  readonly createAgentIssuer: RegistryWriteHandleIssuerV12;
  readonly setOrgAdminGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly setAgentAdminGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly publishAgentConfigurationIssuer: RegistryWriteHandleIssuerV12;
  readonly publishToolManifestIssuer: RegistryWriteHandleIssuerV12;
  readonly publishSkillVersionIssuer: RegistryWriteHandleIssuerV12;
  readonly createConversationIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationStatusIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationAgentIssuer: RegistryWriteHandleIssuerV12;
  readonly setInteractionGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly createSessionIssuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly registryRequestVerifier: (
    orgId: string,
    applicationId: string,
    installationId: string,
  ) => Uint8Array;
  readonly metadataFor: (
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ) => ComparisonMetadataV12;
}>;

function makeComparisonRecord(
  claims: ParsedClaimsV12,
  requestCanonicalBytes: Uint8Array,
): RegistryVerifiedWriteHandleComparisonV12 {
  const result = objectCreate(null) as RegistryVerifiedWriteHandleComparisonV12;
  const scalarEntries: readonly (readonly [string, unknown])[] = [
    ["action", claims.action], ["operationId", claims.operationId],
    ["assertionId", claims.assertionId], ["auditEventId", claims.auditEventId],
    ["factKind", claims.factKind], ["orgId", claims.orgId], ["actorId", claims.actorId],
    ["authSessionId", claims.authSessionId], ["applicationId", claims.applicationId],
    ["installationId", claims.installationId], ["conversationId", claims.conversationId],
    ["agentId", claims.agentId], ["sessionId", claims.sessionId],
  ];
  for (let index = 0; index < scalarEntries.length; index += 1) {
    const entry = scalarEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, { value, enumerable: true });
  }
  const byteEntries: readonly (readonly [string, Uint8Array])[] = [
    ["factIdentityCanonicalBytes", claims.factIdentityCanonicalBytes],
    ["requestCanonicalBytes", requestCanonicalBytes],
    ["requestDigest", claims.requestDigest],
  ];
  for (let index = 0; index < byteEntries.length; index += 1) {
    const entry = byteEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    const owned = value;
    objectDefineProperty(result, key, {
      enumerable: true,
      get(): Uint8Array { return copyExactUint8ArrayUnchecked(owned); },
    });
  }
  const trailingEntries = [
    ["traceId", claims.traceId], ["issuedAtMs", claims.issuedAtMs],
    ["expiresAtMs", claims.expiresAtMs],
  ] as const;
  for (let index = 0; index < trailingEntries.length; index += 1) {
    const entry = trailingEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, { value, enumerable: true });
  }
  return objectFreeze(result);
}

const MAX_WRITE_HANDLE_CLAIMS_BASE64URL = 43_691;
const MAX_WRITE_HANDLE_TOKEN_CHARACTERS = 43_740;

/**
 * Builds the closure-private B7 authority used by the public Registry assembly.
 * Nothing returned here exposes the captured root or permits caller-selected
 * route dispatch: every issuer is permanently bound to one route tag.
 */
function createRegistryWriteHandleAuthorityV12(
  registryRequestRoot: Uint8Array,
): RegistryWriteHandleAuthorityV12 {
  const keys = deriveRegistryRequestKeys(registryRequestRoot);
  const comparisonMetadata = new intrinsicWeakMap<
    object,
    ComparisonMetadataV12
  >();

  const createIssuer = (
    routeTag: RegistryRouteTagV12,
  ): RegistryWriteHandleIssuerV12 => {
    const issuerBrand = new intrinsicWeakSet<object>();
    const issuer = objectCreate(null) as RegistryWriteHandleIssuerV12;
    objectDefineProperty(issuer, "issue", {
      enumerable: true,
      value: function issue(
        this: RegistryWriteHandleIssuerV12,
        input: RegistryWriteHandleIssueRequestV12,
      ): RegistryPreparedWriteResultV12 {
        if (!(reflectApply(weakSetHas, issuerBrand, [this as object]) as boolean)) {
          throw new TypeError("invalid Registry write-handle issuer receiver");
        }
        const captured = captureIssueRequest(input, routeTag);
        const canonicalClaims = encodeClaims(captured.claims);
        const result = objectCreate(null) as {
          operationHandle: string;
          expiresAtMs: string;
        };
        objectDefineProperty(result, "operationHandle", {
          enumerable: true,
          value: makeWriteHandleToken(
            keys.write,
            canonicalClaims,
            captured.request.encoded,
          ),
        });
        objectDefineProperty(result, "expiresAtMs", {
          enumerable: true,
          value: reflectApply(
            bigintToString,
            captured.claims.expiresAtMs,
            [10],
          ) as string,
        });
        return objectFreeze(result);
      },
    });
    reflectApply(weakSetAdd, issuerBrand, [issuer as object]);
    return objectFreeze(issuer);
  };

  const createAgentIssuer = createIssuer(0x01);
  const setOrgAdminGrantIssuer = createIssuer(0x02);
  const setAgentAdminGrantIssuer = createIssuer(0x03);
  const publishAgentConfigurationIssuer = createIssuer(0x04);
  const publishToolManifestIssuer = createIssuer(0x05);
  const publishSkillVersionIssuer = createIssuer(0x06);
  const createConversationIssuer = createIssuer(0x07);
  const setConversationStatusIssuer = createIssuer(0x08);
  const setConversationAgentIssuer = createIssuer(0x09);
  const setInteractionGrantIssuer = createIssuer(0x0a);
  const createSessionIssuer = createIssuer(0x0b);

  const acceptorBrand = new intrinsicWeakSet<object>();
  const acceptor = objectCreate(null) as RegistryVerifiedWriteHandleAcceptorV12;
  objectDefineProperty(acceptor, "accept", {
    enumerable: true,
    value: function accept(
      this: RegistryVerifiedWriteHandleAcceptorV12,
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      if (!(reflectApply(weakSetHas, acceptorBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry write-handle acceptor receiver");
      }
      if (
        typeof value !== "string" ||
        value.length < 51 ||
        value.length > MAX_WRITE_HANDLE_TOKEN_CHARACTERS ||
        !(reflectApply(stringStartsWith, value, ["rwh1_"]) as boolean) ||
        !isAscii(value)
      ) {
        writerError("INVALID_INPUT", "write-handle token preflight failed");
      }
      const dot = reflectApply(stringIndexOf, value, [".", 5]) as number;
      if (
        dot < 0 ||
        dot !== (reflectApply(stringLastIndexOf, value, ["."]) as number)
      ) {
        writerError("INVALID_INPUT", "write-handle token must contain exactly one dot");
      }
      const claimsTextLength = dot - 5;
      const macTextLength = value.length - dot - 1;
      if (
        claimsTextLength < 2 ||
        claimsTextLength > MAX_WRITE_HANDLE_CLAIMS_BASE64URL ||
        claimsTextLength % 4 === 1 ||
        macTextLength !== 43 ||
        !isBase64urlRange(value, 5, dot) ||
        !isBase64urlRange(value, dot + 1, value.length)
      ) {
        writerError("INVALID_INPUT", "write-handle token segments are outside their caps");
      }
      exactUint8ArrayView(requestCanonicalBytes, 1, MAX_REQUEST_BYTES);
      const routeTag = routeTagFromRequest(requestCanonicalBytes);
      preflightRequestCaps(requestCanonicalBytes, routeTag);
      const ownedRequest = copyExactUint8ArrayUnchecked(requestCanonicalBytes);
      const parsedRequest = parseAndReencodeRequest(ownedRequest);
      const claimsText = reflectApply(stringSlice, value, [5, dot]) as string;
      const macText = reflectApply(stringSlice, value, [dot + 1]) as string;
      const canonicalClaims = decodeCanonicalBase64url(
        claimsText,
        1,
        MAX_CLAIMS_BYTES,
      );
      const suppliedMac = decodeCanonicalBase64url(macText, 32, 32);
      const expectedMac = writeMac(keys.write, canonicalClaims, ownedRequest);
      if (!timingSafeEqualIntrinsic(suppliedMac, expectedMac)) {
        writerError("INVALID_INPUT", "write-handle MAC is invalid");
      }
      const claims = parseClaims(canonicalClaims);
      if (!equalBytes(encodeClaims(claims), canonicalClaims)) {
        writerError("INVALID_INPUT", "write-handle claims are not canonical");
      }
      if (
        claims.routeTag !== parsedRequest.tag ||
        !equalBytes(claims.requestDigest, sha256(ownedRequest))
      ) {
        writerError("INVALID_INPUT", "write-handle request binding is invalid");
      }
      const factIdentity = parseFactIdentity(claims.factIdentityCanonicalBytes);
      if (
        !equalBytes(
          encodeFactIdentity(factIdentity),
          claims.factIdentityCanonicalBytes,
        )
      ) {
        writerError("INVALID_INPUT", "write-handle fact identity is not canonical");
      }
      validateClaimsMatrix(claims, factIdentity, parsedRequest);

      const comparison = makeComparisonRecord(claims, ownedRequest);
      reflectApply(weakMapSet, comparisonMetadata, [
        comparison as object,
        objectFreeze({
          routeTag: claims.routeTag,
          factIdentity,
          requestCanonicalBytes: ownedRequest,
        }),
      ]);
      return comparison;
    },
  });
  reflectApply(weakSetAdd, acceptorBrand, [acceptor as object]);
  objectFreeze(acceptor);

  return objectFreeze({
    createAgentIssuer,
    setOrgAdminGrantIssuer,
    setAgentAdminGrantIssuer,
    publishAgentConfigurationIssuer,
    publishToolManifestIssuer,
    publishSkillVersionIssuer,
    createConversationIssuer,
    setConversationStatusIssuer,
    setConversationAgentIssuer,
    setInteractionGrantIssuer,
    createSessionIssuer,
    acceptor,
    registryRequestVerifier(
      orgId: string,
      applicationId: string,
      installationId: string,
    ): Uint8Array {
      return registryRequestRootVerifier(
        keys.verifier,
        orgId,
        applicationId,
        installationId,
      );
    },
    metadataFor(
      comparison: RegistryVerifiedWriteHandleComparisonV12,
    ): ComparisonMetadataV12 {
      const metadata = reflectApply(weakMapGet, comparisonMetadata, [
        comparison as object,
      ]) as ComparisonMetadataV12 | undefined;
      if (metadata === undefined) {
        throw new TypeError("comparison was not minted by this Registry authority");
      }
      return metadata;
    },
  });
}

export interface RegistrySessionCreateHandleIssueV12 {
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly servicePrincipalId: string;
  readonly input: RegistryCreateSessionInputV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly sessionId: string;
  readonly traceId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryAcceptedSessionCreateHandleV12 {
  readonly operation: RegistryVerifiedWriteHandleComparisonV12;
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly title: string | null;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
}

export interface RegistrySessionCreateHandleAuthorityV12 {
  issue(input: RegistrySessionCreateHandleIssueV12): RegistryPreparedWriteResultV12;
  accept(
    operationHandle: unknown,
    input: RegistryCreateSessionInputV12,
  ): RegistryAcceptedSessionCreateHandleV12;
  registryRequestVerifier(
    orgId: string,
    applicationId: string,
    installationId: string,
  ): Uint8Array;
}

function createRegistrySessionCreateHandleAuthorityFromSharedV12(
  authority: RegistryWriteHandleAuthorityV12,
): RegistrySessionCreateHandleAuthorityV12 {
  const issuer = authority.createSessionIssuer;
  const facade = objectCreate(null) as RegistrySessionCreateHandleAuthorityV12;

  const sessionInputBytes = (
    input: RegistryCreateSessionInputV12,
  ): Readonly<{ value: RegistryCreateSessionInputV12; bytes: Uint8Array }> => {
    const captured = captureExactDataRecord(input, ["conversationId", "agentId", "title"]);
    const value = exactDataRecord([
      ["conversationId", captured.conversationId],
      ["agentId", captured.agentId],
      ["title", captured.title],
    ]) as unknown as RegistryCreateSessionInputV12;
    return objectFreeze({ value, bytes: encodeCreateSessionRequest(value) });
  };

  objectDefineProperty(facade, "issue", {
    enumerable: true,
    value: function issue(
      this: RegistrySessionCreateHandleAuthorityV12,
      input: RegistrySessionCreateHandleIssueV12,
    ): RegistryPreparedWriteResultV12 {
      if (this !== facade) throw new TypeError("invalid Session-create handle authority receiver");
      const captured = captureExactDataRecord(input, [
        "request", "servicePrincipalId", "input", "operationId", "assertionId",
        "auditEventId", "sessionId", "traceId", "matchedSubjectKind",
        "matchedSubjectIssuer", "matchedSubjectId", "authorizationRevision",
        "conversationRevision", "conversationAgentRevision", "interactionGrantRevision",
        "configVersion", "configurationDigest", "resolvedBundleDigest",
        "issuedAtMs", "expiresAtMs",
      ]);
      const request = captured.request as RegistryAuthenticatedRequestContextV12;
      const requestInput = sessionInputBytes(captured.input as RegistryCreateSessionInputV12);
      const servicePrincipalId = requireBoundedText(captured.servicePrincipalId, 1, 1_024);
      const operationId = requirePlatformId(captured.operationId, "rwo_");
      const assertionId = requirePlatformId(captured.assertionId, "asn_");
      const auditEventId = requirePlatformId(captured.auditEventId, "aud_");
      const sessionId = requirePlatformId(captured.sessionId, "ses_");
      const traceId = requirePlatformId(captured.traceId, "trc_");
      const matchedSubjectKind = captured.matchedSubjectKind as "ACTOR" | "GROUP" | "ROLE";
      const matchedSubjectIssuer = captured.matchedSubjectIssuer as string;
      const matchedSubjectId = captured.matchedSubjectId as string;
      requireSubject(matchedSubjectKind, matchedSubjectIssuer, matchedSubjectId);
      const authorizationRevision = requireInt64(
        captured.authorizationRevision,
        1n,
        "Session-create authorization revision",
      );
      const conversationRevision = requireInt64(
        captured.conversationRevision,
        1n,
        "Session-create conversation revision",
      );
      const conversationAgentRevision = requireInt64(
        captured.conversationAgentRevision,
        1n,
        "Session-create membership revision",
      );
      const interactionGrantRevision = requireInt64(
        captured.interactionGrantRevision,
        1n,
        "Session-create interaction revision",
      );
      const configVersion = requireInt64(captured.configVersion, 1n, "Session-create config version");
      const configurationDigest = ownBytes(captured.configurationDigest, 32, 32);
      const resolvedBundleDigest = ownBytes(captured.resolvedBundleDigest, 32, 32);
      const issuedAtMs = requireInt64(captured.issuedAtMs, 0n, "Session-create issue time");
      const expiresAtMs = requireInt64(captured.expiresAtMs, 0n, "Session-create expiry time");
      const fact = objectFreeze({
        servicePrincipalId,
        requestApplicationId: requireBoundedText(request.applicationId, 1, 1_024),
        requestInstallationId: requirePlatformId(request.installationId, "ins_"),
        authorizingAction: "SESSION_CREATE" as const,
        matchedSubjectKind,
        matchedSubjectIssuer,
        matchedSubjectId,
        authorizationRevision,
        conversationRevision,
        conversationAgentRevision,
        interactionGrantRevision,
        expectedTargetRevision: null,
        expectedAgentRowVersion: null,
        routeTarget: objectFreeze({
          tag: 0x0b as const,
          values: objectFreeze([
            requestInput.value.conversationId,
            requestInput.value.agentId,
            sessionId,
            requestInput.value.title,
            configVersion,
            configurationDigest,
            resolvedBundleDigest,
          ]),
        }),
      });
      return issuer.issue(exactDataRecord([
        ["action", "SESSION_CREATE"], ["operationId", operationId],
        ["assertionId", assertionId], ["auditEventId", auditEventId],
        ["factKind", "SESSION_BINDING"], ["orgId", requireBoundedText(request.orgId, 1, 1_024)],
        ["actorId", requirePlatformId(request.actorId, "act_")],
        ["authSessionId", requirePlatformId(request.authSessionId, "was_")],
        ["applicationId", requireBoundedText(request.applicationId, 1, 1_024)],
        ["installationId", requirePlatformId(request.installationId, "ins_")],
        ["conversationId", requestInput.value.conversationId],
        ["agentId", requestInput.value.agentId], ["sessionId", sessionId],
        ["factIdentityCanonicalBytes", encodeFactIdentity(fact)],
        ["requestCanonicalBytes", requestInput.bytes], ["requestDigest", sha256(requestInput.bytes)],
        ["traceId", traceId], ["issuedAtMs", issuedAtMs], ["expiresAtMs", expiresAtMs],
      ]) as unknown as RegistryWriteHandleIssueRequestV12);
    },
  });

  objectDefineProperty(facade, "accept", {
    enumerable: true,
    value: function accept(
      this: RegistrySessionCreateHandleAuthorityV12,
      operationHandle: unknown,
      input: RegistryCreateSessionInputV12,
    ): RegistryAcceptedSessionCreateHandleV12 {
      if (this !== facade) throw new TypeError("invalid Session-create handle authority receiver");
      const requestInput = sessionInputBytes(input);
      const comparison = authority.acceptor.accept(operationHandle, requestInput.bytes);
      const metadata = authority.metadataFor(comparison);
      const fact = metadata.factIdentity;
      const values = fact.routeTarget.values;
      if (
        metadata.routeTag !== 0x0b || comparison.action !== "SESSION_CREATE" ||
        comparison.factKind !== "SESSION_BINDING" || comparison.conversationId === null ||
        comparison.agentId === null || comparison.sessionId === null ||
        fact.conversationRevision === null || fact.conversationAgentRevision === null ||
        fact.interactionGrantRevision === null || values[0] !== comparison.conversationId ||
        values[1] !== comparison.agentId || values[2] !== comparison.sessionId ||
        values[3] !== requestInput.value.title || typeof values[4] !== "bigint" ||
        !(values[5] instanceof intrinsicUint8Array) || !(values[6] instanceof intrinsicUint8Array)
      ) {
        writerError("INVALID_INPUT", "Session-create handle route is not exact");
      }
      return exactDataRecord([
        ["operation", comparison], ["servicePrincipalId", fact.servicePrincipalId],
        ["requestApplicationId", fact.requestApplicationId],
        ["requestInstallationId", fact.requestInstallationId],
        ["matchedSubjectKind", fact.matchedSubjectKind],
        ["matchedSubjectIssuer", fact.matchedSubjectIssuer],
        ["matchedSubjectId", fact.matchedSubjectId],
        ["authorizationRevision", fact.authorizationRevision],
        ["conversationRevision", fact.conversationRevision],
        ["conversationAgentRevision", fact.conversationAgentRevision],
        ["interactionGrantRevision", fact.interactionGrantRevision],
        ["conversationId", comparison.conversationId], ["agentId", comparison.agentId],
        ["sessionId", comparison.sessionId], ["title", requestInput.value.title],
        ["configVersion", values[4]],
        ["configurationDigest", copyExactUint8ArrayUnchecked(values[5] as Uint8Array)],
        ["resolvedBundleDigest", copyExactUint8ArrayUnchecked(values[6] as Uint8Array)],
      ]) as unknown as RegistryAcceptedSessionCreateHandleV12;
    },
  });

  objectDefineProperty(facade, "registryRequestVerifier", {
    enumerable: true,
    value: function registryRequestVerifier(
      this: RegistrySessionCreateHandleAuthorityV12,
      orgId: string,
      applicationId: string,
      installationId: string,
    ): Uint8Array {
      if (this !== facade) throw new TypeError("invalid Session-create handle authority receiver");
      return authority.registryRequestVerifier(orgId, applicationId, installationId);
    },
  });

  return objectFreeze(facade);
}

/** A route-fixed tag-0b facade; it never exposes generic issuer or tag dispatch. */
export function createRegistrySessionCreateHandleAuthorityV12(
  registryRequestRoot: Uint8Array,
): RegistrySessionCreateHandleAuthorityV12 {
  return createRegistrySessionCreateHandleAuthorityFromSharedV12(
    createRegistryWriteHandleAuthorityV12(registryRequestRoot),
  );
}
```
