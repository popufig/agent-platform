/** Two real B1 Sessions; private SQL loss/removal observations, no external compute operation. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
import { beginClaimAdminForTestV12, prepareFleetStartupOwnerV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
type Row=Record<string,string|number|bigint|Uint8Array|null>;
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["complete","first-session","second-session","missing-second-result","commit-first-pse","commit-first-route",
   "commit-first-retirement","commit-first-mutation","commit-batch","commit-scope","commit-drain","forged-first-cwd","forged-first-env","forged-birth-cwd","forged-birth-env","null-birth-context","immutable-source"] as const)
 test(`${driver}: two-member DOWN without capture recovery ${variant}`,async t=>{
   const h=await createFleetIntentGraphV12(t,driver,2),{db,all,c,batchId,scope}=h;
   const clockInsert=(table:string,row:Row,clocks:Record<string,string>)=>{
     const cols=Object.keys(row);db.prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(k=>clocks[k]??"?").join(",")})`)
       .run(...cols.filter(k=>!clocks[k]).map(k=>row[k]!));
   };
   const next=()=>Number(all("SELECT coalesce(max(mutation_storage_row_id),0)+1 AS n FROM mutations")[0]!.n);
   const claim=randomUUID(),drain=randomUUID();
   try{
     const members=all("SELECT * FROM route_generations ORDER BY batch_member_ordinal").map(g=>{
       const session=h.sessions.find(s=>s.S.org_id===g.org_id&&s.S.agent_id===g.agent_id&&s.S.session_id===g.session_id)!;
       return {...h,...session,routeId:String(g.route_id),instanceId:String(g.sandbox_instance_id),retirement:randomUUID(),retireM:randomUUID(),container:randomUUID().replaceAll("-","").repeat(2)};
     });
     assert.equal(members.length,2);
     for(const m of members){
       const owner=prepareFleetStartupOwnerV12(h,m.routeId);
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`).run(m.container,"a".repeat(64),m.routeId);
       db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`).run("b".repeat(64),"c".repeat(64),m.routeId);
       owner.finishInCurrentTransaction();db.exec("COMMIT");
     }
     db.exec("BEGIN IMMEDIATE");
     for(const m of members){
       db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(m.routeId);
       db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN (SELECT w.mutation_id FROM workspace_operations w WHERE w.org_id IS platform_session_execution.org_id AND w.agent_id IS platform_session_execution.agent_id AND w.session_id IS platform_session_execution.session_id AND w.target_route_id IS platform_session_execution.prepared_route_id AND w.kind='RESTORE' AND w.state='SUCCEEDED') ELSE workspace_last_use_mutation_id END,lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(m.routeId,m.S.org_id,m.S.agent_id,m.S.session_id);
       db.prepare(`UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms=${NOW} WHERE route_id=?`).run(m.routeId);
     }
     db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${NOW} WHERE batch_id=?`).run(batchId);
     db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(h.claimId);
     db.exec("COMMIT");db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id=?").run(scope);
     clockInsert("fleet_scope_command_claim",{claim_id:claim,scope_id:scope,claim_epoch:2,kind:"DOWN",claim_shape:"DOWN_ACTIVE_DRAIN",command_id:randomUUID(),immutable_request_digest:"d".repeat(64),accepted_scope_state:"ACTIVE",accepted_scope_epoch:1,accepted_batch_id:batchId,no_lifecycle_child_mode:null,initial_child_ordinal:1,initial_child_kind:"DRAIN",initial_child_authority_id:drain,created_deployment_epoch:1,owner_epoch:1,owner_deployment_epoch:1,close_turn_admission:1,close_non_lifecycle_admin_admission:1,lease_owner_id:"drain-owner",lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,state:"RUNNING",created_at_ms:0},{created_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
     clockInsert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claim,scope_claim_epoch:2,scope_id:scope,scope_claim_kind:"DOWN",scope_claim_shape:"DOWN_ACTIVE_DRAIN",child_ordinal:1,child_kind:"DRAIN",child_authority_id:drain,drain_id:drain,created_at_ms:0},{created_at_ms:NOW});
     clockInsert("scope_drains",{drain_id:drain,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_id:batchId,deployment_epoch:1,state:"DRAINING",service_principal_id:c.servicePrincipalId,trace_id:"test-drain",lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,started_at_ms:0,scope_claim_id:claim,scope_claim_epoch:2,scope_claim_kind:"DOWN",scope_claim_shape:"DOWN_ACTIVE_DRAIN",scope_claim_child_ordinal:1,scope_claim_child_kind:"DRAIN"},{started_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
     db.prepare(`UPDATE route_scopes SET state='DRAINING',updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
     for(const m of members){
       db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(m.routeId);
       const birth=()=>clockInsert("route_retirements",{...m.S,...m.C,retirement_id:m.retirement,drain_id:drain,scope_id:scope,scope_epoch:1,batch_id:batchId,deployment_epoch:1,route_id:m.routeId,generation:1,sandbox_instance_id:m.instanceId,route_deployment_epoch:1,state:"DRAINING",expected_manifest_id:null,expected_workspace_revision:0,source_cwd:variant==="null-birth-context"?null:variant==="forged-birth-cwd"?"/workspace/forged":"/workspace",source_agent_env_json:variant==="forged-birth-env"?'{"FORGED":"1"}':"{}",service_principal_id:c.servicePrincipalId,trace_id:"test-retirement",lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,created_at_ms:0,updated_at_ms:0},{created_at_ms:NOW,updated_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
       if(variant==="forged-birth-cwd"||variant==="forged-birth-env"||variant==="null-birth-context"){
         assert.throws(birth,/route retirement must begin DRAINING with its exact Session source/u);db.exec("ROLLBACK");
         assert.deepEqual(all("SELECT * FROM scope_drains"),[]);
         assert.ok(all("SELECT state FROM route_generations").every(r=>r.state==="ACTIVE"));return;
       }
       birth();
     }
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     if(variant==="immutable-source"){
       const source=all("SELECT * FROM route_retirements");
       for(const assignment of ["source_cwd='/workspace/forged'", "source_agent_env_json='{\"FORGED\":\"1\"}'"]){
         assert.throws(()=>db.exec("UPDATE route_retirements SET "+assignment),/retirement source identity is immutable/u);
         assert.deepEqual(all("SELECT * FROM route_retirements"),source);
       }return;
     }
     for(const m of members){
       const drainM=randomUUID();beginClaimAdminForTestV12(m,drainM,"SCOPE_DRAIN",next(),"HOT",{retirement_id:m.retirement,expected_retirement_state:"DRAINING"});db.exec("COMMIT");
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE route_retirements SET state='BOUND',container_id=?,workspace_root=?,base_image_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(m.container,"/test/workspace/"+m.routeId,"a".repeat(64),m.retirement);
       db.prepare(`UPDATE route_retirements SET state='COMPUTE_LOST',outcome='COMPUTE_LOST',compute_lost_operation_id=?,compute_lost_service_principal_id=?,compute_lost_trace_id='synthetic-loss',compute_lost_reason='synthetic authoritative absence',compute_lost_input_digest=?,compute_lost_at_ms=${NOW},updated_at_ms=${NOW} WHERE retirement_id=?`).run(randomUUID(),c.servicePrincipalId,"d".repeat(64),m.retirement);
       db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(drainM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`).run(drainM);
       db.exec("COMMIT");
       beginClaimAdminForTestV12(m,m.retireM,"ROUTE_RETIRE",next(),"HOT",{retirement_id:m.retirement,expected_retirement_state:"COMPUTE_LOST"});db.exec("COMMIT");
       db.prepare(`UPDATE route_retirements SET state='REMOVED',updated_at_ms=${NOW} WHERE retirement_id=?`).run(m.retirement);
     }
     assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),[]);
     const proof=all("SELECT * FROM platform_session_workspace_versions ORDER BY session_id"),transcript=all("SELECT * FROM platform_session_transcript_versions ORDER BY session_id");
     const snapshot=()=>["mutations","platform_session_execution","route_generations","route_retirements","route_batches","route_scopes","scope_drains","fleet_scope_command_claim"].map(table=>all(`SELECT * FROM ${table}`));
     let before=snapshot();
     const checkpoint=(point:string)=>{
       if(variant!==`commit-${point}`)return false;
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
     };
     for(const [ordinal,m] of members.entries()){
       if(ordinal===1&&variant==="missing-second-result")break;
       before=snapshot();db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',cwd=?,agent_env_json=?,current_route_id=NULL,current_generation=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`)
         .run(ordinal===0&&variant==="forged-first-cwd"?"/workspace/forged":"/workspace",ordinal===0&&variant==="forged-first-env"?'{"FORGED":"1"}':"{}",m.retireM);
       if(ordinal===0&&checkpoint("first-pse"))return;
       db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(m.routeId);
       if(ordinal===0&&checkpoint("first-route"))return;
       db.prepare(`UPDATE route_retirements SET state='CLEANED',terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(m.retireM,m.retirement);
       if(ordinal===0&&checkpoint("first-retirement"))return;
       const completeMutation=()=>db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(m.retireM);
       if(ordinal===0&&(variant==="forged-first-cwd"||variant==="forged-first-env")){
         assert.throws(completeMutation,/claim mutation success requires its exact terminal graph/u);
         db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
       }
       completeMutation();
       if(ordinal===0&&checkpoint("first-mutation"))return;
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`).run(m.retireM);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drain])[0]!.state,"DRAINING");
       assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
       if((ordinal===0&&variant==="first-session")||(ordinal===1&&variant==="second-session"))return;
     }
     assert.deepEqual(all("SELECT * FROM platform_session_workspace_versions ORDER BY session_id"),proof);
     assert.deepEqual(all("SELECT * FROM platform_session_transcript_versions ORDER BY session_id"),transcript);
     before=snapshot();db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(batchId);if(checkpoint("batch"))return;
     db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);if(checkpoint("scope"))return;
     const completeDrain=()=>db.prepare(`UPDATE scope_drains SET state='RETIRED',finished_at_ms=${NOW} WHERE drain_id=?`).run(drain);
     if(variant==="missing-second-result"){
       assert.throws(completeDrain,/drain completion requires its exact whole-scope graph/u);db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     completeDrain();if(checkpoint("drain"))return;
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(claim);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
