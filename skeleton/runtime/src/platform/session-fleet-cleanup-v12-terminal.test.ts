/** Complete retained cleanup parents; synthetic absence/removal receipts are not external verification. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
import { beginClaimAdminForTestV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
const cleanup="11111111-1111-4111-8111-111111111111", mutation="22222222-2222-4222-8222-222222222222";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["admit","premature-success","complete-member","whole-complete","commit-pse","commit-route",
   "commit-startup","commit-batch","commit-scope","commit-operation","commit-operation-first","forged-source","forged-cwd","forged-env","next-intent-history"] as const)
 test(`${driver}: complete prepared cleanup ${variant}`,async t=>{
   const h=await createFleetIntentGraphV12(t,driver),{db,all,insert,S,C,scope,batchId,routeId,c}=h;
   try{
     const startup=all("SELECT * FROM prepared_route_startups WHERE route_id=?",[routeId])[0]!;
     const time=all(`SELECT ${NOW} AS now`)[0]!.now!;
     db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_batches SET state='CLEANING' WHERE batch_id=?").run(batchId);
     db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='TRUSTED_ABANDONMENT',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(routeId);
     insert("prepared_route_startup_cleanup_operations",{recovery_operation_id:cleanup,service_principal_id:c.servicePrincipalId,
       trace_id:"cleanup-parent",reason:"synthetic trusted abandonment before allocation",cause:"TRUSTED_ABANDONMENT",
       scope_id:scope,scope_epoch:1,batch_id:batchId,terminal_restore_set_digest:"a".repeat(64),immutable_input_digest:"b".repeat(64),
       state:"RUNNING",created_at_ms:time,updated_at_ms:time});
     const same=["generation","sandbox_instance_id","workspace_manifest_id","workspace_revision","image_digest",
       "label_set_digest","label_set_json","mount_set_digest","transport","bootstrap_mount_source",
       "bootstrap_mount_destination","bootstrap_mount_rw","skills_mount_source","skills_mount_destination","skills_mount_rw",
       "workspace_mount_source","workspace_mount_destination","workspace_mount_rw"];
     const copied=Object.fromEntries(same.map(k=>{assert.notEqual(startup[k],undefined);return[k,startup[k]!];}));
     insert("prepared_route_startup_cleanup_routes",{...S,...C,...copied,recovery_operation_id:cleanup,ordinal:0,
       scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,deployment_epoch:1,route_id:routeId,
       restore_operation_id:null,restore_recovery_operation_id:null,restore_terminal_result:"NONE",endpoint_ref:"test-endpoint",
       known_container_id:null,known_container_name:startup.container_name!,known_host_ip:startup.host_ip!,
       known_host_port:startup.host_port!,known_guest_port:startup.guest_port!,state:"CLAIMED",created_at_ms:time,updated_at_ms:time});
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     beginClaimAdminForTestV12(h,mutation,"CLEANUP",1,"RESTORING",{cleanup_operation_id:cleanup,expected_cleanup_state:"CLAIMED"});
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     if(variant==="admit")return;
     const completeM=()=>db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(mutation);
     if(variant==="premature-success"){
       const before=all("SELECT * FROM mutations");
       db.exec("BEGIN IMMEDIATE");
       assert.throws(completeM,/claim mutation success requires its exact terminal graph/u);
       assert.deepEqual(all("SELECT * FROM mutations"),before);db.exec("ROLLBACK");return;
     }
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='COMPUTE_REMOVED',compute_removed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanup);
     db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='RESIDUE_REMOVED',residue_removed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanup);
     db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='COMPLETED',completed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanup);
     completeM();
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.equal(all("SELECT state FROM prepared_route_startup_cleanup_operations")[0]!.state,"RUNNING",
       "per-member completion is not whole-batch completion");
     assert.equal(all("SELECT phase FROM prepared_route_startups")[0]!.phase,"CLEANUP_REQUIRED");
     assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[h.claimId])[0]!.state,"RUNNING");
     if(variant==="complete-member")return;
     const snapshot=()=>["platform_session_execution","route_generations","prepared_route_startups","route_batches",
       "route_scopes","prepared_route_startup_cleanup_operations","prepared_route_startup_cleanup_routes",
       "fleet_scope_command_claim","mutations"].map(table=>all(`SELECT * FROM ${table}`));
     const before=snapshot();
     const checkpoint=(point:string)=>{
       if(variant!==`commit-${point}`)return false;
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,`cleanup ${point} is not a complete whole-batch settlement`);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
     };
     const finishOperation=()=>db.prepare(`UPDATE prepared_route_startup_cleanup_operations SET state='COMPLETED',
       completed_at_ms=${NOW},updated_at_ms=${NOW},terminal_scope_epoch=2,terminal_result_digest=? WHERE recovery_operation_id=?`).run("c".repeat(64),cleanup);
     db.exec("BEGIN IMMEDIATE");
     if(variant==="commit-operation-first"){
       assert.throws(finishOperation,/cleanup completion requires its exact whole-batch graph/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     // This test graph was born through B1 NEW, never WARM/COLD/EXPIRED.
     // A null manifest alone must not authorize substituting EXPIRED as its source.
     const detach=db.prepare(`UPDATE platform_session_execution SET lifecycle_state=?,cwd=?,agent_env_json=?,prepared_route_id=NULL,row_version=row_version+1,
       updated_at_ms=max(updated_at_ms,${NOW})`);
     if(variant==="forged-source"){
       assert.throws(()=>detach.run("EXPIRED","/workspace","{}"),/platform Session execution update shape mismatch/u);
       assert.deepEqual(snapshot(),before,"forged EXPIRED source is rejected before any settlement write");
     }
     detach.run("NEW",
         variant==="forged-cwd"?"/workspace/forged":"/workspace",variant==="forged-env"?'{"FORGED":"1"}':"{}");
     if(checkpoint("pse"))return;
     db.prepare(`UPDATE route_generations SET state='FAILED',retired_at_ms=${NOW} WHERE route_id=?`).run(routeId);
     if(checkpoint("route"))return;
     db.prepare(`UPDATE prepared_route_startups SET phase='FAILED',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(routeId);
     if(checkpoint("startup"))return;
     db.prepare("UPDATE route_batches SET state='ABORTED' WHERE batch_id=?").run(batchId);
     if(checkpoint("batch"))return;
     db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
     if(checkpoint("scope"))return;
     if(variant==="forged-cwd"||variant==="forged-env"){
       assert.throws(finishOperation,/cleanup completion requires its exact whole-batch graph/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     finishOperation();if(checkpoint("operation"))return;
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(h.claimId);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.equal(all("SELECT state FROM prepared_route_startup_cleanup_operations")[0]!.state,"COMPLETED");
     assert.equal(all("SELECT lifecycle_state FROM platform_session_execution")[0]!.lifecycle_state,"NEW");
     if(variant==="next-intent-history"){
       const oldRoute=all("SELECT * FROM route_generations WHERE route_id=?",[routeId]);
       const oldOperation=all("SELECT * FROM prepared_route_startup_cleanup_operations WHERE recovery_operation_id=?",[cleanup]);
       assert.throws(()=>db.prepare("UPDATE route_generations SET fleet_source_lifecycle_state='EXPIRED' WHERE route_id=?").run(routeId),/Fleet source lifecycle snapshot is immutable/u);
       const writable=(table:string,row:typeof startup)=>Object.fromEntries(all(`PRAGMA table_xinfo(${table})`)
         .filter(col=>col.hidden===0n).map(col=>[String(col.name),row[String(col.name)]!]));
       const nextClaim="33333333-3333-4333-8333-333333333333",nextBatch="44444444-4444-4444-8444-444444444444",
         nextRoute="55555555-5555-4555-8555-555555555555",nextInstance="66666666-6666-4666-8666-666666666666";
       const claim={...writable("fleet_scope_command_claim",all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[h.claimId])[0]!),
         claim_id:nextClaim,claim_epoch:2,command_id:"77777777-7777-4777-8777-777777777777",accepted_scope_epoch:2,
         initial_child_authority_id:nextBatch,state:"RUNNING",release_reason:null,released_at_ms:null,created_at_ms:0,lease_deadline_at_ms:0};
       db.exec("BEGIN IMMEDIATE");
       db.prepare("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id=?").run(scope);
       const cols=Object.keys(claim);
       db.prepare(`INSERT INTO fleet_scope_command_claim (${cols.join(",")}) VALUES (${cols.map(k=>k==="created_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+"+60000":"?").join(",")})`)
         .run(...cols.filter(k=>k!=="created_at_ms"&&k!=="lease_deadline_at_ms").map(k=>(claim as typeof startup)[k]!));
       db.prepare(`UPDATE route_scopes SET state='PREPARING',epoch=3,current_batch_id=?,updated_at_ms=${NOW} WHERE scope_id=?`).run(nextBatch,scope);
       const now=all(`SELECT ${NOW} AS now`)[0]!.now!;
       assert.ok(typeof now==="bigint");
       insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:nextClaim,scope_claim_epoch:2,scope_id:scope,
         scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",child_ordinal:1,child_kind:"STARTUP_BATCH",
         child_authority_id:nextBatch,batch_id:nextBatch,created_at_ms:now});
       const nextG={...writable("route_generations",oldRoute[0]!),route_id:nextRoute,generation:2,sandbox_instance_id:nextInstance,
         scope_epoch:3,batch_id:nextBatch,endpoint_ref:"test-endpoint-next",state:"PREPARED",created_at_ms:now,published_at_ms:null,retired_at_ms:null};
       assert.throws(()=>insert("route_generations",{...nextG,fleet_source_lifecycle_state:"EXPIRED"}),/exact retained source lifecycle/u);
       assert.throws(()=>insert("route_generations",{...nextG,fleet_source_lifecycle_state:null}),/exact retained source lifecycle/u);
       insert("route_generations",nextG);
       db.prepare(`UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=3,
         row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run(nextRoute);
       insert("route_batches",{...writable("route_batches",all("SELECT * FROM route_batches WHERE batch_id=?",[batchId])[0]!),
         batch_id:nextBatch,scope_epoch:3,scope_claim_id:nextClaim,scope_claim_epoch:2,state:"PREPARED",created_at_ms:now,
         prepare_expires_at_ms:BigInt(now)+60000n,activated_at_ms:null});
       insert("prepared_route_startups",{...writable("prepared_route_startups",startup),route_id:nextRoute,generation:2,
         sandbox_instance_id:nextInstance,scope_epoch:3,batch_id:nextBatch,container_name:"test-next-"+nextRoute,
         bootstrap_mount_source:"/test/bootstrap/"+nextRoute,workspace_mount_source:"/test/workspace/"+nextRoute,
         created_at_ms:now,updated_at_ms:now});
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       assert.deepEqual(all("SELECT * FROM route_generations WHERE route_id=?",[routeId]),oldRoute);
       assert.deepEqual(all("SELECT * FROM prepared_route_startup_cleanup_operations WHERE recovery_operation_id=?",[cleanup]),oldOperation);
       assert.equal(all("SELECT prepared_route_id FROM platform_session_execution")[0]!.prepared_route_id,nextRoute);
     }
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
