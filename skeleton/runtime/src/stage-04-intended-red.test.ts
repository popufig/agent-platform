import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PLATFORM = join(ROOT, "platform");
const read = (path: string): string => {
  assert.equal(existsSync(join(PLATFORM, path)), true, "missing real owner: " + path);
  return readFileSync(join(PLATFORM, path), "utf8");
};

// Independent source-absence controls run without importing any missing production owner.
// Behavioral SQL/role tests remain separate gates; these do not claim behavioral coverage.
for (const [path, relation] of [
  ["session-mutation-v12-schema.ts", "mutations"],
  ["session-interaction-event-v12-schema.ts", "platform_interaction_events"],
  ["session-tree-navigation-v12-schema.ts", "platform_tree_navigation_requests"],
  ["session-tree-navigation-v12-schema.ts", "platform_tree_navigation_attempt_bindings"],
  ["session-route-v12-schema.ts", "route_scopes"],
  ["session-lifecycle-v12-schema.ts", "platform_session_lifecycle_reconciliations"],
  ["session-startup-v12-schema.ts", "prepared_route_startups"],
  ["session-workspace-v12-schema.ts", "workspace_operations"],
  ["session-retirement-v12-schema.ts", "route_retirements"],
  ["session-workspace-v12-schema.ts", "platform_workspace_capture_recoveries"],
] as const) {
  test(`Stage 4 independent missing-owner RED: ${relation}`, () => {
    assert.equal(existsSync(join(PLATFORM, path)), true, `missing real owner: ${path}`);
    assert.match(read(path), new RegExp(`CREATE TABLE ${relation} \\(`, "u"));
  });
}

for (const [path, purpose] of [
  ["session-retirement-v12-schema.ts", "scope_drain"],
  ["session-retirement-v12-schema.ts", "route_retire"],
  ["session-workspace-v12-schema.ts", "workspace_capture"],
  ["session-startup-v12-schema.ts", "startup"],
  ["session-workspace-v12-schema.ts", "restore"],
  ["session-startup-v12-schema.ts", "cleanup"],
] as const) {
  test(`Stage 4 independent typed-parent RED: ${purpose}`, () => {
    assert.equal(existsSync(join(PLATFORM, path)), true, `missing typed-purpose owner: ${path}`);
    assert.match(read(path), new RegExp(`CREATE TABLE platform_claim_${purpose}_mutation_purposes \\(`, "u"));
  });
}

for (const [path, projection] of [
  ["session-mutation-v12-schema.ts", "running_admin_operation_id"],
  ["session-route-v12-schema.ts", "required_published_batch_id"],
  ["session-workspace-v12-schema.ts", "required_unsettled_candidate_generation"],
] as const) {
  test(`Stage 4 independent commit-state RED: ${projection}`, () => {
    assert.equal(existsSync(join(PLATFORM, path)), true, `missing commit-state owner: ${path}`);
    assert.match(read(path), new RegExp(projection + "[^,]*GENERATED ALWAYS", "u"));
  });
}

test("Stage 4 intended reason: all four real fresh parent relations have production owners", () => {
  const owners = [
    ["session-mutation-v12-schema.ts", /CREATE TABLE mutations \(/u],
    ["session-interaction-event-v12-schema.ts", /CREATE TABLE platform_interaction_events \(/u],
    ["session-tree-navigation-v12-schema.ts", /CREATE TABLE platform_tree_navigation_requests \(/u],
    ["session-tree-navigation-v12-schema.ts", /CREATE TABLE platform_tree_navigation_attempt_bindings \(/u],
  ] as const;
  for (const [path, pattern] of owners) {
    assert.equal(existsSync(join(PLATFORM, path)), true, "missing " + path);
    assert.match(read(path), pattern, path);
  }
  assert.doesNotMatch(read("session-tree-navigation-v12-schema.ts"),
    /CREATE TABLE platform_tree_navigation_results/u);
});

test("Stage 4 intended reason: B1 exposes sealed graph observation and closed COMMIT outcomes", () => {
  const source = read("session-genesis-v12.ts");
  assert.match(source, /sealSessionGenesisObservationV12/u);
  assert.match(source, /observeExactGraph/u);
  assert.match(source, /validateCompleteGraph/u);
  assert.doesNotMatch(source, /readExactCompleteResult/u);
  assert.match(source, /"COMMITTED" \| "KNOWN_ROLLBACK" \| "UNKNOWN"/u);
  assert.match(source, /writeWebSessionBindingLast/u);
  assert.doesNotMatch(source, /next_manifest_generation <= OLD/u);
});

test("Stage 4 intended reason: B2 uses its corrected event parent, exact reverse arms and fixed port", () => {
  const source = read("assertion-consumption-v12.ts");
  assert.match(source, /REFERENCES platform_interaction_events/u);
  assert.doesNotMatch(source, /web_interaction_events/u);
  for (const name of [
    "b2_reverse_resume_mutation",
    "b2_reverse_steering_event",
    "b2_reverse_tree_mutation",
    "b2_reverse_turn_mutation",
  ]) assert.match(source, new RegExp(name, "u"));
  assert.match(source, /AssertionConsumptionFixedStatementsV12/u);
  assert.doesNotMatch(source, /createAssertionConsumptionRoleV12\(\s*sql:/u);
});

test("Stage 4 intended reason: B3 source, H1, dense plan and physical-id controls are literal", () => {
  const schema = read("session-transcript-action-v12-schema.ts");
  const operations = read("session-transcript-action-v12-operations.ts");
  assert.match(schema, /platform_transcript_actions_source_exact/u);
  assert.match(schema, /platform_transcript_entries_runtime_producer_exact/u);
  assert.match(schema, /min\(entry\.action_entry_ordinal\)[^;]*IS NOT 1/u);
  const start = operations.indexOf("export function writeActionAttemptV12(");
  assert.ok(start >= 0, "missing exact writeActionAttemptV12 declaration");
  const end = operations.indexOf("\nexport ", start + 1);
  const body = operations.slice(start, end < 0 ? undefined : end);
  // Exact source-call contract only; real SQL/call behavior remains a separate gate.
  assert.deepEqual([...body.matchAll(/state\.statements\.(insertAttemptSeal|insertFirstPlan|advanceMutationSequence)\s*\(/gu)].map(match => match[1]),
    ["insertAttemptSeal", "insertFirstPlan", "advanceMutationSequence"]);
  assert.match(operations, /same-plan physical entry id/u);
  assert.match(operations, /readNavigationBases/u);
  assert.match(operations, /STALE_BASE/u);
});

test("Stage 4 intended reason: exact effect graph includes undispatched cancellation", () => {
  const schema = read("session-transcript-action-v12-schema.ts");
  const operations = read("session-effect-outbox-v12-operations.ts");
  assert.match(schema, /OLD\.state = 'DISPATCHABLE' AND NEW\.state IN \('DISPATCHING', 'CANCELLED'\)/u);
  assert.match(operations, /DISPATCHABLE: \["DISPATCHING", "CANCELLED"\]/u);
  assert.match(operations, /B3EffectOutboxFixedStatementsV12/u);
});

test("Stage 4 intended reason: codec freezes closed variants, typed nulls, UTC and bounded canonical JSON", () => {
  const source = read("session-transcript-action-v12-codec.ts");
  assert.match(source, /canonical body exceeds depth 64/u);
  assert.match(source, /canonical body exceeds 100000 values/u);
  assert.match(source, /unpaired surrogate/u);
  assert.match(source, /customType does not match the selected custom variant/u);
  assert.match(source, /exact 24-byte UTC timestamp/u);
  assert.match(source, /preimage is not canonical/u);
});

test("Stage 4 intended reason: producer and Action/effect roles expose no generic runtime SQL", () => {
  for (const path of [
    "session-transcript-action-v12-operations.ts",
    "session-effect-outbox-v12-operations.ts",
    "session-runtime-producer-v12-bridge.ts",
  ]) {
    const source = read(path);
    assert.doesNotMatch(source, /PublicationMutationSql|DatabaseSync|better-sqlite3/u, path);
  }
  assert.match(read("session-runtime-producer-v12-bridge.ts"),
    /SessionRuntimeProducerFixedStatementsV12/u);
});

test("Stage 4 intended reason: carrier is renamed, validate-first, one-shot and failure-invalidated", () => {
  assert.equal(existsSync(join(PLATFORM, "final-v12-unknown-commit-temporal-carrier.ts")), true);
  assert.equal(existsSync(join(
    PLATFORM,
    "registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts",
  )), false);
  const source = read("final-v12-unknown-commit-temporal-carrier.ts");
  const verifyCallWindow = (text: string): void => {
    const start = text.indexOf("value: function observeSameSnapshotV12(");
    const end = text.indexOf("} catch (cause)", start);
    assert.ok(start >= 0 && end > start, "exact carrier call window is missing");
    const body = text.slice(start, end);
    assert.deepEqual([...body.matchAll(/sink\.(openUnknownCommitFrameV12|attachB[123]ContributionV12|sealUnknownCommitFrameV12)\s*\(/gu)].map(match => match[1]),
      ["openUnknownCommitFrameV12", "attachB1ContributionV12", "attachB2ContributionV12", "attachB3ContributionV12", "sealUnknownCommitFrameV12"]);
    assert.ok(body.indexOf("owner.acceptor.validateOwnerReferralV12(") >= 0);
    assert.ok(body.indexOf("owner.acceptor.validateOwnerReferralV12(") < body.indexOf("owner.acceptor.consumeOwnerReferralV12("));
  };
  // This is a bounded source contract, not a substitute for the carrier behavior tests.
  verifyCallWindow(source);
  assert.throws(() => verifyCallWindow(source.replace("sync(sink.attachB2ContributionV12(", "sync(sink.attachB1ContributionV12(")), assert.AssertionError);
  assert.throws(() => verifyCallWindow(source.replace("owner.acceptor.validateOwnerReferralV12(", "owner.acceptor.consumeOwnerReferralV12(")), assert.AssertionError);
  assert.match(source, /if \(frameReturned\) sink\.invalidateUnknownCommitFrameV12\(frame\)/u);
});

test("Stage 4 intended reason: manifest has sixteen groups, source closure and no fixed 71/B4", () => {
  const source = read("final-v12-active-position-manifest.ts");
  for (const group of [
    "B0_SESSION_SOURCE_PARENTS", "B2_ASSERTION_CONSUMPTION", "B1", "B3", "TEMPORAL_CARRIER",
  ]) assert.match(source, new RegExp('"'+ group + '"', "u"));
  assert.match(source, /source_closure/u);
  assert.match(source, /NOT_APPLICABLE/u);
  assert.match(source, /REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12/u);
  assert.doesNotMatch(source, /FINAL_V12_ACTIVE_POSITION_COUNT = 71|\["B4"/u);
});
