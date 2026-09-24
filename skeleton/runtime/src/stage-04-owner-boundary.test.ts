import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PLATFORM = join(ROOT, "platform");
const runtimeOwners = [
  "session-genesis-v12.ts",
  "assertion-consumption-v12.ts",
  "session-transcript-action-v12-operations.ts",
  "session-effect-outbox-v12-operations.ts",
  "session-runtime-producer-v12-bridge.ts",
  "final-v12-unknown-commit-temporal-carrier.ts",
] as const;

test("Stage 4 production roles expose fixed methods and no generic SQL/driver handle", () => {
  for (const path of runtimeOwners) {
    const source = readFileSync(join(PLATFORM, path), "utf8");
    assert.doesNotMatch(source, /from ["'](?:node:sqlite|better-sqlite3)["']/u, path);
    if (path !== "session-genesis-v12.ts" && path !== "assertion-consumption-v12.ts") {
      assert.doesNotMatch(source, /PublicationMutationSql/u, path);
    }
    assert.doesNotMatch(source, genericSqlPattern, path);
  }
  const b2 = readFileSync(join(PLATFORM, "assertion-consumption-v12.ts"), "utf8");
  assert.match(b2, /AssertionConsumptionFixedStatementsV12/u);
  assert.doesNotMatch(b2, /createAssertionConsumptionRoleV12\(\s*sql:/u);
  const b3 = readFileSync(join(PLATFORM, "session-transcript-action-v12-operations.ts"), "utf8");
  assert.match(b3, /B3ActionTranscriptFixedStatementsV12/u);
  const effects = readFileSync(join(PLATFORM, "session-effect-outbox-v12-operations.ts"), "utf8");
  assert.match(effects, /B3EffectOutboxFixedStatementsV12/u);
  const producer = readFileSync(join(PLATFORM, "session-runtime-producer-v12-bridge.ts"), "utf8");
  assert.match(producer, /SessionRuntimeProducerFixedStatementsV12/u);
});

test("Stage 4 owns exactly the corrected fresh source paths with no predecessor alias", () => {
  for (const path of [
    "session-mutation-v12-schema.ts",
    "session-interaction-event-v12-schema.ts",
    "session-tree-navigation-v12-schema.ts",
    "final-v12-unknown-commit-temporal-carrier.ts",
  ]) assert.equal(existsSync(join(PLATFORM, path)), true, path);
  assert.equal(existsSync(join(
    PLATFORM,
    "registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts",
  )), false);
  for (const path of runtimeOwners) {
    const source = readFileSync(join(PLATFORM, path), "utf8");
    assert.doesNotMatch(source, /compatib|migration|fallback|alias|predecessor digest|fixture parent/iu, path);
  }
});

test("carrier has no semantic-owner, database, file or classifier authority", () => {
  const source = readFileSync(
    join(PLATFORM, "final-v12-unknown-commit-temporal-carrier.ts"),
    "utf8",
  );
  assert.doesNotMatch(source, /(?:node:fs|node:sqlite|better-sqlite3|PublicationMutationSql|query|execute|classif)/u);
  assert.match(source, /attachB1ContributionV12[\s\S]*attachB2ContributionV12[\s\S]*attachB3ContributionV12/u);
  assert.match(source, /validateOwnerReferralV12[\s\S]*consumeOwnerReferralV12/u);
});

const genericSqlPattern = /\b(?:DatabaseSync|Database\.Database)\b|\bprepare\s*\(|\.exec\s*\(/u;

test("generic SQL boundary catches literal, variable and spaced calls", () => {
  for (const sample of ['db.prepare("SELECT 1")', "db.exec('BEGIN IMMEDIATE')", "db.prepare(sql)", "db.prepare (sql)", "db.exec (sql)"]) {
    assert.match(sample, genericSqlPattern, sample);
  }
});
