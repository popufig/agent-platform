// Decision-65 isolated literal drafting only. Never writes repository runtime postimages.
import { readFileSync, lstatSync } from "node:fs";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const { draft } = JSON.parse(readFileSync("docs/research/stage-04-claim-purpose-draft-location-20260911.json"));
assert.ok(draft.startsWith("/tmp/agent-platform-stage4-claim-purpose-20260911."));
const S = ["org_id", "agent_id", "session_id"];
const C = ["config_version", "configuration_digest", "resolved_bundle_digest"];
const G = ["route_id", "generation", "sandbox_instance_id", "route_deployment_epoch"];
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const eq = (left, right, columns) => columns.map(k => `${left}.${k} COLLATE BINARY IS ${right}.${k} COLLATE BINARY`).join(" AND ");
const digest = name => `${name} TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(${name} AS BLOB))=64 AND instr(${name},char(0))=0 AND ${name} NOT GLOB '*[^0-9a-f]*')`;
const text = name => `${name} TEXT COLLATE BINARY NOT NULL`;
const integer = (name, minimum = 1) => `${name} INTEGER NOT NULL CHECK (${name}>=${minimum})`;
const fk = (columns, table, parents = columns, deferred = false) => `FOREIGN KEY (${columns.join(", ")})\n    REFERENCES ${table}(${parents.join(", ")})${deferred ? "\n    DEFERRABLE INITIALLY DEFERRED" : ""}`;
const id = "admin_operation_id";
const uuid = `${id} TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(${id} AS BLOB))=36 AND instr(${id},char(0))=0 AND ${id} GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]')`;
const header = [...S.map(text), uuid, integer("admission_deployment_epoch"),
  "expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state IN ('HOT','CAPTURING','RESTORING'))",
  integer("expected_row_version"), "expected_previous_reconciliation_id TEXT COLLATE BINARY",
  integer("config_version"), digest("configuration_digest"), digest("resolved_bundle_digest"),
  text("route_id"), integer("generation"), text("sandbox_instance_id"), integer("route_deployment_epoch"),
  integer("base_transcript_version", 0), "base_transcript_head_entry_id TEXT COLLATE BINARY",
  integer("base_workspace_version", 0), "base_workspace_manifest_id TEXT COLLATE BINARY"];
const commonKeys = [`PRIMARY KEY (${[...S,id].join(", ")})`, fk(S,"platform_sessions"),
  fk([...S,id],"mutations",[...S,"turn_id"],true), fk(["org_id","agent_id",...C],"platform_agent_config_versions"),
  fk([...S,...G,...C],"route_generations",[...S,"route_id","generation","sandbox_instance_id","deployment_epoch",...C]),
  fk([...S,"expected_previous_reconciliation_id"],"platform_session_lifecycle_reconciliations",[...S,"reconciliation_id"]),
  fk([...S,"base_transcript_version"],"platform_session_transcript_versions",[...S,"transcript_version"]),
  fk([...S,"base_workspace_version"],"platform_session_workspace_versions",[...S,"workspace_version"])];
const common = `SELECT 1 FROM platform_session_execution AS p
  JOIN platform_sessions AS product ON ${eq("product","p",S)} AND product.status='ACTIVE'
  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'
  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch
  JOIN platform_session_transcript_versions AS t ON ${eq("t","p",S)} AND t.transcript_version IS NEW.base_transcript_version
  JOIN platform_session_workspace_versions AS w ON ${eq("w","p",S)} AND w.workspace_version IS NEW.base_workspace_version
  JOIN route_generations AS g ON ${eq("g","p",S)} AND ${eq("g","NEW",["route_id","generation","sandbox_instance_id",...C])}
    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'`;
const commonWhere = `${eq("p","NEW",S)} AND p.current_turn_id IS NULL
    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY
    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state
    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id
    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id
    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id
    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id
    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id`;
const specs = [
  { name:"scope_drain", owner:"retirement", extra:[text("retirement_id"),"expected_retirement_state TEXT COLLATE BINARY NOT NULL CHECK (expected_retirement_state IN ('DRAINING','BOUND'))"], condition:"r.state IS NEW.expected_retirement_state AND p.lifecycle_state='HOT'" },
  { name:"route_retire", owner:"retirement", extra:[text("retirement_id"),"expected_retirement_state TEXT COLLATE BINARY NOT NULL CHECK (expected_retirement_state IN ('CAPTURED','COMPUTE_LOST','REMOVED'))"], condition:"r.state IS NEW.expected_retirement_state AND p.lifecycle_state IN ('HOT','CAPTURING') AND r.outcome IN ('CAPTURED','COMPUTE_LOST')" },
  { name:"workspace_capture", owner:"workspace", extra:[text("retirement_id"),text("workspace_operation_id")], condition:"r.state='FROZEN' AND p.lifecycle_state='CAPTURING' AND r.container_id IS NOT NULL AND r.workspace_root IS NOT NULL AND r.base_image_digest IS NOT NULL AND r.expected_workspace_revision IS NEW.base_workspace_version AND r.expected_manifest_id IS NEW.base_workspace_manifest_id" },
  { name:"startup", owner:"startup", extra:[text("restore_operation_id"),"expected_startup_phase TEXT COLLATE BINARY NOT NULL CHECK (expected_startup_phase IN ('INTENDED','ALLOCATED','HEALTHY'))"], condition:"s.phase IS NEW.expected_startup_phase AND EXISTS (SELECT 1 FROM workspace_operations AS prior JOIN mutations AS pm ON pm.turn_id=prior.mutation_id WHERE "+eq("prior","NEW",S)+" AND prior.operation_id IS NEW.restore_operation_id AND prior.target_route_id IS NEW.route_id AND prior.kind='RESTORE' AND prior.state='SUCCEEDED' AND prior.expected_workspace_revision IS NEW.base_workspace_version AND prior.expected_manifest_id IS NEW.base_workspace_manifest_id AND pm.status='COMMITTED' AND "+eq("pm","NEW",[...S,...C,...G])+" AND pm.purpose='RESTORE')" },
  { name:"restore", owner:"workspace", extra:[text("workspace_operation_id")], condition:"s.phase='INTENDED' AND s.container_id IS NULL" },
  { name:"cleanup", owner:"startup", extra:[text("cleanup_operation_id"),"expected_cleanup_state TEXT COLLATE BINARY NOT NULL CHECK (expected_cleanup_state IN ('CLAIMED','BOUND','COMPUTE_REMOVED','RESIDUE_REMOVED'))"], condition:"s.phase='CLEANUP_REQUIRED' AND EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes AS cr JOIN prepared_route_startup_cleanup_operations AS co ON co.recovery_operation_id=cr.recovery_operation_id WHERE "+eq("cr","NEW",S)+" AND cr.route_id IS NEW.route_id AND cr.recovery_operation_id IS NEW.cleanup_operation_id AND cr.state IS NEW.expected_cleanup_state AND co.state='RUNNING' AND co.batch_id IS g.batch_id AND co.scope_id IS g.scope_id) AND NOT EXISTS (SELECT 1 FROM workspace_operations AS unresolved WHERE "+eq("unresolved","NEW",S)+" AND unresolved.target_route_id IS NEW.route_id AND unresolved.kind='RESTORE' AND unresolved.state='RUNNING')" },
];
const out = new Map();
function emit(type,name,table,sql) { return `  object(${JSON.stringify(type)}, ${JSON.stringify(name)}, ${JSON.stringify(table)}, ${JSON.stringify(sql)}),\n`; }
for(const spec of specs) {
  const table=`platform_claim_${spec.name}_mutation_purposes`, drain=["scope_drain","route_retire","workspace_capture"].includes(spec.name);
  const workspace=["workspace_capture","restore"].includes(spec.name);
  const keys=[...commonKeys];
  if(drain)keys.push(fk([...S,"retirement_id"],"route_retirements"));
  else keys.push(fk([...S,"route_id"],"prepared_route_startups"));
  if(spec.name==="startup")keys.push(fk([...S,"restore_operation_id"],"workspace_operations",[...S,"operation_id"]));
  if(spec.name==="cleanup")keys.push(fk([...S,"cleanup_operation_id","route_id"],"prepared_route_startup_cleanup_routes",[...S,"recovery_operation_id","route_id"]));
  if(workspace)keys.push(fk([...S,"workspace_operation_id",id],"workspace_operations",[...S,"operation_id","mutation_id"],true));
  const secondary=drain ? `
  JOIN route_retirements AS r ON ${eq("r","NEW",[...S,...G,...C])} AND r.retirement_id IS NEW.retirement_id
    AND r.scope_id IS g.scope_id AND r.scope_epoch IS g.scope_epoch AND r.batch_id IS g.batch_id
  JOIN scope_drains AS b ON b.drain_id IS r.drain_id AND b.scope_id IS r.scope_id AND b.scope_epoch IS r.scope_epoch
    AND b.batch_id IS r.batch_id AND b.deployment_epoch IS r.deployment_epoch AND b.state='DRAINING'` : `
  JOIN prepared_route_startups AS s ON ${eq("s","NEW",[...S,"route_id","generation","sandbox_instance_id",...C])}
    AND s.deployment_epoch IS NEW.route_deployment_epoch AND s.scope_id IS g.scope_id AND s.scope_epoch IS g.scope_epoch
    AND s.batch_id IS g.batch_id AND s.batch_member_ordinal IS g.batch_member_ordinal
  JOIN route_batches AS b ON b.batch_id IS g.batch_id AND b.scope_id IS g.scope_id AND b.scope_epoch IS g.scope_epoch
    AND b.batch_kind='FLEET' AND b.state='${spec.name==="cleanup"?"CLEANING":"PREPARED"}'`;
  const claim=`
  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id
    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id
    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='${drain?"DRAIN":"STARTUP_BATCH"}'
    AND child.child_authority_id IS b.${drain?"drain_id":"batch_id"}
  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id
    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id
    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape
    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch
    AND claim.lease_deadline_at_ms > ${NOW}`;
  const pointer=drain ? "g.state='DRAINING' AND p.current_route_id IS NEW.route_id AND p.current_generation IS NEW.generation AND p.prepared_route_id IS NULL" : "g.state='PREPARED' AND p.prepared_route_id IS NEW.route_id AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.lifecycle_state='RESTORING' AND s.workspace_revision IS NEW.base_workspace_version AND s.workspace_manifest_id IS NEW.base_workspace_manifest_id";
  const birth=`CREATE TRIGGER ${table}_birth_exact BEFORE INSERT ON ${table}
WHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)
  ${workspace?"OR EXISTS (SELECT 1 FROM workspace_operations WHERE operation_id COLLATE BINARY IS NEW.workspace_operation_id COLLATE BINARY)":""}
  OR NOT EXISTS (${common}${secondary}${claim}
  WHERE ${commonWhere} AND ${pointer} AND ${spec.condition})
BEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END`;
  let code=emit("table",table,table,`CREATE TABLE ${table} (\n  ${[...header,...spec.extra,...keys].join(",\n  ")}\n) STRICT, WITHOUT ROWID`);
  code+=emit("trigger",table+"_birth_exact",table,birth);
  code+=emit("trigger",table+"_no_replace",table,`CREATE TRIGGER ${table}_no_replace BEFORE INSERT ON ${table}\nWHEN EXISTS (SELECT 1 FROM ${table} AS occupied WHERE ${eq("occupied","NEW",[...S,id])})\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END`);
  code+=emit("trigger",table+"_immutable",table,`CREATE TRIGGER ${table}_immutable BEFORE UPDATE ON ${table}\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END`);
  code+=emit("trigger",table+"_retained",table,`CREATE TRIGGER ${table}_retained BEFORE DELETE ON ${table}\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END`);
  out.set(spec.owner,(out.get(spec.owner)??"")+code);
}
for(const [owner,code] of out) {
  const path=`${draft}/src/platform/session-${owner}-v12-schema.ts`;
  assert.ok(!lstatSync(path).isSymbolicLink());
  const original=readFileSync(path,"utf8");
  assert.ok(!original.includes('"platform_claim_'),"do not overwrite a later draft generation");
  const needle="]);\nexport const SESSION_";
  assert.equal(original.split(needle).length,2);
  const updated=original.replace(needle,code+needle);
  const patch="*** Begin Patch\n*** Update File: "+path+"\n@@\n"+original.trimEnd().split("\n").map(l=>"-"+l).join("\n")+"\n"+updated.trimEnd().split("\n").map(l=>"+"+l).join("\n")+"\n*** End Patch\n";
  const result=spawnSync("apply_patch",[],{input:patch,encoding:"utf8"});
  assert.equal(result.status,0,result.stderr);process.stdout.write(result.stdout);
}
