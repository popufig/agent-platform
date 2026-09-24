/** Two real B1 Sessions, current claim and retained CLEANUP roots; no external cleanup execution. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
import { beginClaimAdminForTestV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
const cleanup="11111111-1111-4111-8111-111111111111";
const mutations=["22222222-2222-4222-8222-222222222222","33333333-3333-4333-8333-333333333333"];
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["complete","first-detach","first-member","second-member","batch","scope","operation","missing-second-result","forged-second-source","entry-batch","entry-first-startup","entry-all-startups","entry-parent","entry-first-child","entry-replace"] as const)
 test(`${driver}: two-Session cleanup ${variant}`,async t=>{
   const h=await createFleetIntentGraphV12(t,driver,2),{db,all,insert,c,scope,batchId,claimId}=h;
   try{
     const startups=all("SELECT * FROM prepared_route_startups ORDER BY batch_member_ordinal");
     assert.equal(startups.length,2);assert.notEqual(startups[0]!.session_id,startups[1]!.session_id);
     const time=all(`SELECT ${NOW} AS now`)[0]!.now!;
     const entryTables=["route_batches","prepared_route_startups","prepared_route_startup_cleanup_operations","prepared_route_startup_cleanup_routes","platform_session_execution"];
     const entrySnapshot=()=>entryTables.map(table=>all(`SELECT * FROM ${table}`));const entryBefore=entrySnapshot();
     const entryPrefix=(point:string)=>{
       if(variant!=="entry-"+point)return false;
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);db.exec("ROLLBACK");assert.deepEqual(entrySnapshot(),entryBefore);return true;
     };
     db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_batches SET state='CLEANING' WHERE batch_id=?").run(batchId);
     if(entryPrefix("batch"))return;
     if(variant==="entry-first-startup"){
       db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='TRUSTED_ABANDONMENT',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(startups[0]!.route_id!);
       assert.ok(entryPrefix("first-startup"));return;
     }
     db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='TRUSTED_ABANDONMENT',updated_at_ms=max(updated_at_ms,${NOW}) WHERE batch_id=?`).run(batchId);
     if(entryPrefix("all-startups"))return;
     insert("prepared_route_startup_cleanup_operations",{recovery_operation_id:cleanup,service_principal_id:c.servicePrincipalId,
       trace_id:"two-member-cleanup",reason:"synthetic abandonment before allocation",cause:"TRUSTED_ABANDONMENT",
       scope_id:scope,scope_epoch:1,batch_id:batchId,terminal_restore_set_digest:"a".repeat(64),immutable_input_digest:"b".repeat(64),
       state:"RUNNING",created_at_ms:time,updated_at_ms:time});
     if(entryPrefix("parent"))return;
     const common=["org_id","agent_id","session_id","config_version","configuration_digest","resolved_bundle_digest",
       "generation","sandbox_instance_id","workspace_manifest_id","workspace_revision","image_digest","label_set_digest",
       "label_set_json","mount_set_digest","transport","bootstrap_mount_source","bootstrap_mount_destination","bootstrap_mount_rw",
       "skills_mount_source","skills_mount_destination","skills_mount_rw","workspace_mount_source","workspace_mount_destination","workspace_mount_rw"];
     for(const [i,s] of startups.entries()){
       const copy=Object.fromEntries(common.map(k=>{assert.notEqual(s[k],undefined);return[k,s[k]!];}));
       insert("prepared_route_startup_cleanup_routes",{...copy,recovery_operation_id:cleanup,ordinal:i,
         scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:i,deployment_epoch:1,route_id:s.route_id!,
         restore_operation_id:null,restore_recovery_operation_id:null,restore_terminal_result:"NONE",
         endpoint_ref:i===0?"test-endpoint":"test-endpoint-second",known_container_id:null,
         known_container_name:s.container_name!,known_host_ip:s.host_ip!,known_host_port:s.host_port!,known_guest_port:s.guest_port!,
         state:"CLAIMED",created_at_ms:time,updated_at_ms:time});
       if(i===0&&entryPrefix("first-child"))return;
     }
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     for(const [table,column,value] of [["route_batches","required_running_cleanup_state","RUNNING"],
       ["prepared_route_startups","required_preparation_batch_state","CLEANING"],
       ["prepared_route_startup_cleanup_operations","required_batch_state","CLEANING"]]){
       assert.equal(all(`PRAGMA table_xinfo(${table})`).find(r=>r.name===column)!.hidden,2n);
       assert.ok(all(`SELECT ${column} AS value FROM ${table}`).every(r=>r.value===value));
       assert.throws(()=>db.exec(`UPDATE ${table} SET ${column}=NULL`),/generated column/u);
     }
     assert.ok(all("SELECT route_id,required_cleanup_route_id FROM prepared_route_startups").every(r=>r.route_id===r.required_cleanup_route_id));
     assert.throws(()=>db.exec("UPDATE prepared_route_startups SET required_cleanup_route_id=NULL"),/generated column/u);
     if(variant==="entry-replace"){
       const before=entrySnapshot();db.exec("PRAGMA recursive_triggers=OFF");
       const columns=all("PRAGMA table_xinfo(prepared_route_startup_cleanup_routes)").filter(r=>r.hidden===0n).map(r=>String(r.name)).join(",");
       assert.throws(()=>db.exec(`INSERT OR REPLACE INTO prepared_route_startup_cleanup_routes (${columns}) SELECT ${columns} FROM prepared_route_startup_cleanup_routes WHERE ordinal=0`),/cannot be replaced/u);
       assert.deepEqual(entrySnapshot(),before);return;
     }
     for(const [i,s] of startups.entries()){
       if(i===1&&variant==="missing-second-result")continue;
       const session=h.sessions.find(entry=>entry.S.session_id===s.session_id);assert.ok(session);
       const owner={...h,S:session.S,C:session.C,routeId:String(s.route_id),instanceId:String(s.sandbox_instance_id)};
       const mutation=mutations[i]!;
       beginClaimAdminForTestV12(owner,mutation,"CLEANUP",i+1,"RESTORING",{cleanup_operation_id:cleanup,expected_cleanup_state:"CLAIMED"});
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");db.exec("BEGIN IMMEDIATE");
       for(const [state,field] of [["COMPUTE_REMOVED","compute_removed_at_ms"],["RESIDUE_REMOVED","residue_removed_at_ms"],["COMPLETED","completed_at_ms"]]){
         db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state=?,${field}=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=? AND route_id=?`).run(state!,cleanup,s.route_id!);
       }
       db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(mutation);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`).run(mutation);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     }
     const snapshot=()=>["platform_session_execution","route_generations","prepared_route_startups","route_batches","route_scopes",
       "prepared_route_startup_cleanup_operations","prepared_route_startup_cleanup_routes","fleet_scope_command_claim","mutations"].map(table=>all(`SELECT * FROM ${table}`));
     const before=snapshot();
     const checkpoint=(point:string)=>{
       if(variant!==point)return false;
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,`two-member cleanup prefix ${point}`);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
     };
     db.exec("BEGIN IMMEDIATE");
     for(const [i,s] of startups.entries()){
       const detach=db.prepare(`UPDATE platform_session_execution SET lifecycle_state=?,prepared_route_id=NULL,row_version=row_version+1,
         updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`);
       if(i===1&&variant==="forged-second-source"){
         const partial=snapshot();
         assert.throws(()=>detach.run("EXPIRED",s.org_id!,s.agent_id!,s.session_id!),/platform Session execution update shape mismatch/u);
         assert.deepEqual(snapshot(),partial,"second-member forgery leaves the entire partial transaction unchanged");
       }
       detach.run("NEW",s.org_id!,s.agent_id!,s.session_id!);
       if(i===0&&checkpoint("first-detach"))return;
       db.prepare(`UPDATE route_generations SET state='FAILED',retired_at_ms=${NOW} WHERE route_id=?`).run(s.route_id!);
       db.prepare(`UPDATE prepared_route_startups SET phase='FAILED',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(s.route_id!);
       if(checkpoint(i===0?"first-member":"second-member"))return;
     }
     db.prepare("UPDATE route_batches SET state='ABORTED' WHERE batch_id=?").run(batchId);if(checkpoint("batch"))return;
     db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);if(checkpoint("scope"))return;
     const complete=()=>db.prepare(`UPDATE prepared_route_startup_cleanup_operations SET state='COMPLETED',completed_at_ms=${NOW},updated_at_ms=${NOW},terminal_scope_epoch=2,terminal_result_digest=? WHERE recovery_operation_id=?`).run("c".repeat(64),cleanup);
     if(variant==="missing-second-result"){
       assert.throws(complete,/cleanup completion requires its exact whole-batch graph/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     complete();if(checkpoint("operation"))return;
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(claimId);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.equal(all("SELECT * FROM platform_session_execution WHERE lifecycle_state='NEW' AND prepared_route_id IS NULL").length,2);
     assert.equal(all("SELECT * FROM mutations WHERE purpose='CLEANUP' AND status='COMMITTED'").length,2);
     assert.equal(all("SELECT * FROM prepared_route_startup_cleanup_routes WHERE state='COMPLETED'").length,2);
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
