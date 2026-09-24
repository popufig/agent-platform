// Decision-65 capture-recovery literal preparation, only in the selected isolated draft.
import { readFileSync, lstatSync } from "node:fs";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const {draft}=JSON.parse(readFileSync("docs/research/stage-04-claim-purpose-draft-location-20260911.json"));
assert.ok(draft.startsWith("/tmp/agent-platform-stage4-claim-purpose-20260911."));
const table="platform_workspace_capture_recoveries";
const S=["org_id","agent_id","session_id"];
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const eq=(a,b,fields)=>fields.map(k=>`${a}.${k} COLLATE BINARY IS ${b}.${k} COLLATE BINARY`).join(" AND ");
const hex=n=>`${n} TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(${n} AS BLOB))=64 AND instr(${n},char(0))=0 AND ${n} NOT GLOB '*[^0-9a-f]*')`;
const text=n=>`${n} TEXT COLLATE BINARY NOT NULL`;
const fk=(cols,parent,keys=cols)=>`FOREIGN KEY (${cols.join(", ")}) REFERENCES ${parent}(${keys.join(", ")})`;
const columns=[
  "recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB))=36 AND instr(recovery_operation_id,char(0))=0 AND substr(recovery_operation_id,9,1)='-' AND substr(recovery_operation_id,14,2)='-4' AND substr(recovery_operation_id,19,1)='-' AND substr(recovery_operation_id,20,1) IN ('8','9','a','b') AND substr(recovery_operation_id,24,1)='-' AND length(replace(recovery_operation_id,'-',''))=32 AND replace(recovery_operation_id,'-','') NOT GLOB '*[^0-9a-f]*')",
  ...S.map(text),...['capture_operation_id','capture_admin_operation_id','retirement_id'].map(text),
  "candidate_generation INTEGER NOT NULL CHECK (candidate_generation>0)",
  "base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0)","base_workspace_manifest_id TEXT COLLATE BINARY",
  "source_cwd TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_cwd AS BLOB)) BETWEEN 1 AND 4096 AND instr(source_cwd,char(0))=0)",
  "source_agent_env_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_agent_env_json AS BLOB)) BETWEEN 2 AND 65536 AND instr(source_agent_env_json,char(0))=0 AND json_valid(source_agent_env_json) AND json_type(source_agent_env_json)='object')",
  hex("source_context_digest"),text("service_principal_id"),"trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id,char(0))=0)",
  "reason TEXT COLLATE BINARY NOT NULL CHECK (reason IN ('CAPTURE_OWNER_FAILURE','CAPTURE_DB_EXPIRY','DEPLOYMENT_RESTORED'))",
  "creator_deployment_epoch INTEGER NOT NULL CHECK (creator_deployment_epoch>0)",
  "state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED','COMPLETED'))",
  "terminal_capture_result TEXT COLLATE BINARY CHECK (terminal_capture_result IS NULL OR terminal_capture_result IN ('ABORTED','EXPIRED'))",
  "terminal_lifecycle_state TEXT COLLATE BINARY CHECK (terminal_lifecycle_state IS NULL OR terminal_lifecycle_state IN ('HOT','COLD'))",
  "created_at_ms INTEGER NOT NULL CHECK (created_at_ms>=0)","completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms>=created_at_ms)",
  "PRIMARY KEY (recovery_operation_id)","UNIQUE (capture_operation_id)",fk(S,"platform_sessions"),
  fk([...S,"capture_operation_id","capture_admin_operation_id"],"workspace_operations",[...S,"operation_id","mutation_id"]),
  fk([...S,"capture_admin_operation_id"],"mutations",[...S,"turn_id"]),fk([...S,"retirement_id"],"route_retirements"),
  fk([...S,"candidate_generation"],"platform_workspace_manifest_candidates",[...S,"manifest_generation"]),
  fk([...S,"base_workspace_version"],"platform_session_workspace_versions",[...S,"workspace_version"]),
  fk(["service_principal_id"],"platform_service_principals"),
  "CHECK ((state='CLAIMED' AND terminal_capture_result IS NULL AND terminal_lifecycle_state IS NULL AND completed_at_ms IS NULL) OR (state='COMPLETED' AND terminal_capture_result IS NOT NULL AND terminal_lifecycle_state IS NOT NULL AND completed_at_ms IS NOT NULL))",
];
const graph=`SELECT 1 FROM workspace_operations AS w JOIN mutations AS m ON m.turn_id IS w.mutation_id AND ${eq('m','w',S)}
 JOIN platform_claim_workspace_capture_mutation_purposes AS binding ON binding.admin_operation_id IS m.turn_id AND ${eq('binding','m',S)}
 JOIN route_retirements AS r ON r.retirement_id IS binding.retirement_id AND ${eq('r','binding',S)}
 JOIN platform_workspace_manifest_candidates AS candidate ON candidate.manifest_generation IS NEW.candidate_generation AND ${eq('candidate','m',S)}
 JOIN platform_session_execution AS p ON ${eq('p','m',S)}
 JOIN platform_session_workspace_versions AS proof ON ${eq('proof','m',S)} AND proof.workspace_version IS NEW.base_workspace_version
 JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS m.scope_claim_id AND child.scope_claim_epoch IS m.scope_claim_epoch
   AND child.scope_id IS m.scope_claim_scope_id AND child.child_ordinal IS m.scope_claim_child_ordinal AND child.child_kind='DRAIN' AND child.drain_id IS r.drain_id
 JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id
 JOIN platform_authority_state AS a ON a.singleton=1 AND claim.owner_deployment_epoch IS a.deployment_epoch
 WHERE ${eq('m','NEW',S)} AND m.turn_id IS NEW.capture_admin_operation_id AND m.kind='ADMIN' AND m.purpose='WORKSPACE_CAPTURE'
   AND w.operation_id IS NEW.capture_operation_id AND w.kind='CAPTURE' AND binding.workspace_operation_id IS w.operation_id
   AND w.retirement_id IS NEW.retirement_id AND r.retirement_id IS NEW.retirement_id AND w.candidate_generation IS NEW.candidate_generation
   AND candidate.capture_operation_id IS w.operation_id AND candidate.mutation_id IS m.turn_id
   AND candidate.base_workspace_version IS NEW.base_workspace_version AND candidate.base_manifest_id IS NEW.base_workspace_manifest_id
   AND w.expected_workspace_revision IS NEW.base_workspace_version AND w.expected_manifest_id IS NEW.base_workspace_manifest_id
   AND binding.base_workspace_version IS NEW.base_workspace_version AND binding.base_workspace_manifest_id IS NEW.base_workspace_manifest_id
   AND proof.workspace_manifest_id IS NEW.base_workspace_manifest_id AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id
   AND p.transcript_version IS m.transcript_base_version AND p.committed_transcript_head IS m.transcript_base_head
   AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json
   AND p.current_turn_id IS NULL AND (p.current_admin_operation_id IS NULL OR p.current_admin_operation_id IS m.turn_id)
   AND claim.state='RUNNING' AND claim.lease_deadline_at_ms>${NOW}`;
const objects=[];
const add=(name,sql,type="trigger")=>objects.push({type,name,table,sql});
add(table,`CREATE TABLE ${table} (\n  ${columns.join(',\n  ')}\n) STRICT, WITHOUT ROWID`,"table");
add(table+"_birth_exact",`CREATE TRIGGER ${table}_birth_exact BEFORE INSERT ON ${table}
WHEN NEW.state IS NOT 'CLAIMED' OR NEW.created_at_ms IS NOT ${NOW}
 OR EXISTS (SELECT 1 FROM json_each(NEW.source_agent_env_json) WHERE type<>'text' OR instr(key,char(0))<>0 OR instr(value,char(0))<>0)
 OR NOT EXISTS (${graph}
   AND NEW.creator_deployment_epoch IS a.deployment_epoch AND w.state='RUNNING' AND candidate.state IN ('BUILDING','READY')
   AND r.state IN ('FROZEN','COMPUTE_LOST') AND p.lifecycle_state='CAPTURING' AND p.current_route_id IS m.route_id AND p.current_generation IS m.generation
   AND (m.status IN ('ABORTED','EXPIRED') OR (m.status='RUNNING' AND m.lease_deadline_at_ms<=${NOW}))
   AND ((NEW.reason='CAPTURE_OWNER_FAILURE' AND m.status='ABORTED' AND m.admission_deployment_epoch IS a.deployment_epoch)
     OR (NEW.reason='CAPTURE_DB_EXPIRY' AND m.lease_deadline_at_ms<=${NOW} AND m.admission_deployment_epoch IS a.deployment_epoch)
     OR (NEW.reason='DEPLOYMENT_RESTORED' AND m.admission_deployment_epoch<a.deployment_epoch)))
BEGIN SELECT RAISE(ABORT, 'capture recovery birth requires exact failed capture and current claim'); END`);
add(table+"_no_replace",`CREATE TRIGGER ${table}_no_replace BEFORE INSERT ON ${table}
WHEN EXISTS (SELECT 1 FROM ${table} AS occupied WHERE occupied.recovery_operation_id IS NEW.recovery_operation_id OR occupied.capture_operation_id IS NEW.capture_operation_id)
BEGIN SELECT RAISE(ABORT, 'capture recovery identity is retained'); END`);
const immutable=columns.slice(0,17).map(s=>s.split(' ')[0]);
add(table+"_identity_immutable",`CREATE TRIGGER ${table}_identity_immutable BEFORE UPDATE ON ${table}
WHEN ${immutable.map(k=>`NEW.${k} IS NOT OLD.${k}`).join(' OR ')} OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'capture recovery source and attribution are immutable'); END`);
add(table+"_terminal_exact",`CREATE TRIGGER ${table}_terminal_exact BEFORE UPDATE ON ${table}
WHEN OLD.state IS NOT 'CLAIMED' OR NEW.state IS NOT 'COMPLETED' OR NEW.completed_at_ms IS NOT ${NOW}
 OR NOT EXISTS (${graph}
   AND m.status IS NEW.terminal_capture_result AND w.state IS NEW.terminal_capture_result
   AND candidate.state='ORPHANED' AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
   AND p.lifecycle_state IS NEW.terminal_lifecycle_state
   AND ((NEW.terminal_lifecycle_state='HOT' AND r.state='FROZEN' AND p.current_route_id IS m.route_id AND p.current_generation IS m.generation)
     OR (NEW.terminal_lifecycle_state='COLD' AND r.outcome='COMPUTE_LOST' AND r.compute_lost_operation_id IS NOT NULL
       AND r.state='CLEANED' AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL)))
BEGIN SELECT RAISE(ABORT, 'capture recovery completion requires its exact settled graph'); END`);
add(table+"_retained",`CREATE TRIGGER ${table}_retained BEFORE DELETE ON ${table}
BEGIN SELECT RAISE(ABORT, 'capture recovery is retained'); END`);
const p=`${draft}/src/platform/session-workspace-v12-schema.ts`;
assert.ok(!lstatSync(p).isSymbolicLink());const original=readFileSync(p,'utf8');assert.ok(!original.includes('"'+table+'"'));
const code=objects.map(o=>`  object(${JSON.stringify(o.type)}, ${JSON.stringify(o.name)}, ${JSON.stringify(o.table)}, ${JSON.stringify(o.sql)}),\n`).join('');
const needle="]);\nexport const SESSION_";assert.equal(original.split(needle).length,2);
const updated=original.replace(needle,code+needle);
const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Update File: '+p+'\n@@\n'+original.trimEnd().split('\n').map(l=>'-'+l).join('\n')+'\n'+updated.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8'});
assert.equal(r.status,0,r.stderr);process.stdout.write(r.stdout);
