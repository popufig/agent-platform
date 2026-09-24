// Read-only audit of the exact two-driver Stage-4 schema inventory and its pinned source bytes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const evidencePath = "docs/research/stage-04-mutation-birth-authority-verified-drafting-evidence-20260910.json";
const bytes = readFileSync(evidencePath);
const evidence = JSON.parse(bytes);
const sha = value => createHash("sha256").update(value).digest("hex");
assert.equal(evidence.tests.status, 0);
assert.equal(evidence.typecheck.status, 0);
const raw = readFileSync(evidence.inventory.path);
assert.equal(sha(raw), evidence.inventory.sha256);
const inventory = JSON.parse(raw);
for (const source of inventory.sources)
  assert.equal(sha(readFileSync(`${evidence.runtime}/${source.path}`)), source.sha256, source.path);
const candidates = ["scope_drains", "route_retirements", "prepared_route_startups",
  "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_routes",
  "workspace_operations", "platform_workspace_manifest_candidates",
  "platform_ordinary_admin_mutation_purposes", "platform_tree_navigation_attempt_bindings",
  "platform_session_lazy_startup_recoveries", "platform_session_lifecycle_recovery_operations"];
const facts = outcome => ({
  allMutationReferencingTables: outcome.ledger.filter(t => t.foreignKeys.some(f => f.table === "mutations"))
    .map(t => ({ table: t.table, mutationForeignKeys: t.foreignKeys.filter(f => f.table === "mutations") })),
  candidates: candidates.map(name => {
    const table = outcome.ledger.find(t => t.table === name);
    assert.ok(table, name);
    return { table: name, columns: table.columns.map(c => c.name),
      mutationForeignKeys: table.foreignKeys.filter(f => f.table === "mutations") };
  }),
});
assert.deepEqual(facts(inventory.outcomes[0]), facts(inventory.outcomes[1]));
for (const name of candidates.slice(0, 5)) {
  const candidate = facts(inventory.outcomes[0]).candidates.find(t => t.table === name);
  assert.equal(candidate.mutationForeignKeys.length, 0, `${name} has no purpose-parent-to-M edge`);
}
const workspacePath = "src/platform/session-workspace-v12-schema.ts";
const workspace = readFileSync(`${evidence.runtime}/${workspacePath}`, "utf8");
const immediateMutationEdge = workspace.match(/FOREIGN KEY \(org_id, agent_id, session_id, mutation_id\)\n\s+REFERENCES mutations\(org_id, agent_id, session_id, turn_id\),/u)?.[0];
assert.ok(immediateMutationEdge, "current Workspace operation-to-M FK is immediate");
console.log(JSON.stringify({
  status: "VERIFIED PHYSICAL PURPOSE-PARENT GAP; no new mechanism selected or implemented",
  evidence: { path: evidencePath, sha256: sha(bytes) },
  rawInventory: { path: evidence.inventory.path, sha256: sha(raw) },
  sources: inventory.sources,
  engines: inventory.outcomes.map(o => ({ driver: o.driver, sqlite: o.sqlite,
    objectCount: o.objectCount, tableCount: o.tableCount })),
  ...facts(inventory.outcomes[0]),
  workspaceImmediateEdge: { path: workspacePath, sha256: sha(workspace), sql: immediateMutationEdge },
  limits: [
    "A direct FK inventory proves physical edges, not semantic eligibility as an Admin purpose parent.",
    "Ordinary/navigation/recovery relations have distinct accepted topologies; they are not claim-purpose substitutes.",
    "Existing common lifecycle children cannot replace a same-transaction purpose parent (Decision 46).",
    "No table addition, mutation-id alias, generic parent, or FK timing change is authorized by this diagnostic.",
  ],
}, null, 2));
