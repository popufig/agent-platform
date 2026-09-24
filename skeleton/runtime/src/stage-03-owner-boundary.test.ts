import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const read = (name: string) => readFileSync(join(ROOT, name), "utf8");

test("Stage 3 owner boundary keeps pure codecs free of host/database authority", () => {
  assert.doesNotMatch(read("deployment-binding-v4.ts"), /node:(?:fs|sqlite)|better-sqlite3/u);
  assert.doesNotMatch(read("deployment-binding-repair-v4.ts"), /node:(?:fs|sqlite)|better-sqlite3/u);
  assert.doesNotMatch(read("deployment-binding-file-v4.ts"), /node:sqlite|better-sqlite3/u);
});

test("Stage 3 A-local modules expose no generic executor or B1/B2/B3 import", () => {
  for (const name of ["deployment-binding-v4-authority.ts", "deployment-binding-authority-v4-schema.ts", "deployment-binding-file-v4.ts", "deployment-binding-repair-v4.ts"]) {
    const source = read(name);
    assert.doesNotMatch(source, /from\s+["'][^"']*(?:control-plane-authority|fleet-server|registry-web|platform\/registry-admin-policy-v12-(?:production|local|dev|kernel))/u, name);
    assert.doesNotMatch(source, /from\s+["'][^"']*(?:executor|sql-executor|generic-executor)[^"']*["']/u, name);
  }
});

test("Stage 3 fresh owner closure has no predecessor codec edge", () => {
  const freshOwners = [
    "deployment-binding-v4.ts",
    "deployment-binding-authority-v4-schema.ts",
    "deployment-binding-v4-authority.ts",
    "deployment-binding-file-v4.ts",
    "deployment-binding-repair-v4.ts",
    "platform/canonical-final-v12-model-profile.ts",
  ];
  for (const name of freshOwners) {
    const source = read(name);
    assert.doesNotMatch(source, /from\s+["'][^"']*(?:deployment-model-profile|deployment-binding-v3|deployment-binding-authority-v12)[^"']*["']/u, name);
  }
});
