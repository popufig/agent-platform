// Scope-only reproducibility and preservation check. No runtime source or database mutation.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";

const sha = b => createHash("sha256").update(b).digest("hex");
const read = p => readFileSync(p);
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const packet = "docs/research/stage-04-claim-purpose-parent-scope-packet-20260910.md";
const ledgerPath = "docs/research/stage-04-claim-purpose-parent-scope-inputs-20260910.json";
const gap = JSON.parse(execFileSync(process.execPath, ["docs/research/.stage-04-purpose-parent-gap.mjs"], {encoding:"utf8", maxBuffer:8e6}));
const previous = JSON.parse(read(gap.evidence.path));
const inventory = JSON.parse(read(gap.rawInventory.path));
const session = ["org_id", "agent_id", "session_id"];
const keys = [
  ["mutations", [...session,"turn_id"]],
  ["route_retirements", [...session,"retirement_id"]],
  ["prepared_route_startups", [...session,"route_id"]],
  ["workspace_operations", [...session,"operation_id"]],
  ["workspace_operations", [...session,"operation_id","mutation_id"]],
  ["prepared_route_startup_cleanup_routes", [...session,"recovery_operation_id","route_id"]],
  ["platform_session_transcript_versions", [...session,"transcript_version"]],
  ["platform_session_workspace_versions", [...session,"workspace_version"]],
  ["platform_session_lifecycle_reconciliations", [...session,"reconciliation_id"]],
  ["platform_agent_config_versions", ["org_id","agent_id","config_version","configuration_digest","resolved_bundle_digest"]],
  ["route_generations", [...session,"route_id","generation","sandbox_instance_id","deployment_epoch","config_version","configuration_digest","resolved_bundle_digest"]],
];
const keyProofs = inventory.outcomes.map(o => ({driver:o.driver, sqlite:o.sqlite,
  keys:keys.map(([name, columns]) => {
    const table = o.ledger.find(t => t.table === name);
    assert.ok(table, name);
    const index = table.indexes.find(i => i.unique === 1 && i.partial === 0 &&
      JSON.stringify(i.columns.filter(c=>c.key===1).map(c=>c.name)) === JSON.stringify(columns) &&
      i.columns.filter(c=>c.key===1).every(c=>c.coll === "BINARY"));
    assert.ok(index, `${o.driver}: exact BINARY parent ${name}(${columns})`);
    return {table:name,columns,index:index.name};
  })}));
assert.equal(git("branch","--show-current"), "feat/assistant-ui-agent-messaging");
assert.equal(git("rev-parse","HEAD"), "0d6c56d9bf17a468300880ee98086d32f1b72a3d");
const indexPath = git("rev-parse","--git-path","index");
assert.equal(sha(read(indexPath)), "405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b");
const runtimePaths = execFileSync("rg", ["--files","--hidden","skeleton/runtime","-g","!node_modules","-g","!dist"], {encoding:"utf8"}).trim().split("\n").sort();
const aggregate = createHash("sha256");
for (const p of runtimePaths) aggregate.update(p).update("\0").update(read(p));
const runtimeSha = aggregate.digest("hex");
assert.equal(runtimeSha, "4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939");
const docs = ["AGENTS.md","docs/core-principles.md","docs/decisions.md","docs/falsified.md",
  "docs/specs/route-turn-authority.md","docs/specs/lifecycle.md",
  "docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md",
  "docs/research/stage-04-purpose-parent-scope-gap-20260910.md",
  "docs/research/stage-04-purpose-parent-gap-evidence-20260910.json",
  "docs/handoffs/stage-03-profile-parent-key-to-stage-04-20260910.md"];
const pin = p => { const b=read(p);return {path:p,sha256:sha(b),bytes:b.length,lf:b.filter(v=>v===10).length}; };
const result = {status:"SCOPE INPUTS VERIFIED; no proposed DDL executed or implementation credited",
  packet:pin(packet), branch:git("branch","--show-current"),head:git("rev-parse","HEAD"),
  index:{path:indexPath,sha256:sha(read(indexPath))},
  repositoryRuntime:{files:runtimePaths.length,sha256:runtimeSha},
  isolatedRuntime:previous.runtime, isolatedSources:gap.sources, docs:docs.map(pin),
  rawInventory:gap.rawInventory, engines:gap.engines, keyProofs,
  workspaceImmediateEdge:gap.workspaceImmediateEdge,
  limits:["Existing parent-key evidence only; no executable proof of proposed tables, substates, XOR, terminal ordering or safety.",
    "Whole inventory came from the previously executed pinned two-driver generation; this script revalidates bytes, not a fresh database execution."]};
if (process.argv.includes("--freeze")) {
  assert.ok(!existsSync(ledgerPath), "Never overwrite a frozen scope-input ledger");
  const content=JSON.stringify(result,null,2)+"\n";
  const patch=`*** Begin Patch\n*** Add File: ${ledgerPath}\n${content.split("\n").slice(0,-1).map(l=>"+"+l).join("\n")}\n*** End Patch\n`;
  const applied=spawnSync("apply_patch",[],{input:patch,encoding:"utf8"});
  assert.equal(applied.status,0,applied.stderr);
} else if (existsSync(ledgerPath)) {
  const frozen=JSON.parse(read(ledgerPath));
  assert.deepEqual(result,frozen,"Scope input changed; preserve frozen ledger, do not silently refresh it");
}
console.log(JSON.stringify({status:result.status,packet:result.packet,repositoryRuntime:result.repositoryRuntime,
  sourcePins:result.isolatedSources.length,existingParentKeysPerDriver:keys.length,engines:result.engines}));
