// GENERATED complete frozen Rotate fixture bodies with positive-flow filtering only.
import {checkCleanupDiscovery} from './.stage-05-b1-cleanup-discovery-checks-20260919.ts';
/** Complete physical ROTATE parents. Request/preflight bytes are private SQL facts, not Stage-8 API evidence. */
import assert from "node:assert/strict";
import { probeRotateTerminalForTestV12 } from "../../skeleton/runtime/src/platform/session-fleet-rotate-v12-terminal-test-support.ts";
import { createRotateSharedProbeForTestV12 } from "../../skeleton/runtime/src/platform/session-fleet-rotate-v12-shared-probe-test-support.ts";
import { createFleetRotateGraphForTestV12 } from "../../skeleton/runtime/src/platform/session-fleet-rotate-v12-test-support.ts";
import test from "node:test";
import { createHash,randomUUID } from "node:crypto";
import { beginClaimAdminForTestV12,TEST_NOW as NOW } from "../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts";
const resultFaults = ["scope-id","scope-epoch","scope-epoch-string","scope-epoch-real","scope-state","scope-batch","scope-null-batch","scope-extra","scope-missing",
  "routes-empty","routes-extra","route-extra","route-missing","route-null","route-array","failure-extra","failure-missing","failure-code","failure-phase","failure-pair","failure-idle-only",
  "scope-duplicate","route-duplicate","failure-duplicate",
  ...["org_id","agent_id","session_id","route_id","sandbox_instance_id","container_id","image_digest","configuration_digest","resolved_bundle_digest","config_version","generation","ordinal"].map(k=>"route-"+k)] as const;
function corruptResult(bytes:Buffer,fault:string):Buffer {
  const r=JSON.parse(bytes.toString()),route=r.routes[0];
  switch(fault){
    case "scope-id":r.scope.scope_id="0".repeat(32);break;
    case "scope-epoch":r.scope.scope_epoch++;break;
    case "scope-epoch-string":r.scope.scope_epoch=String(r.scope.scope_epoch);break;
    case "scope-epoch-real":return Buffer.from(bytes.toString().replace('"scope_epoch":1','"scope_epoch":1.0'));
    case "scope-state":r.scope.state="IDLE";break;
    case "scope-batch":r.scope.batch_id=randomUUID();break;
    case "scope-null-batch":r.scope.batch_id=null;break;
    case "scope-extra":r.scope.path="/forbidden";break;
    case "scope-missing":delete r.scope.batch_id;break;
    case "routes-empty":r.routes=[];break;
    case "routes-extra":r.routes.push({...route});break;
    case "route-extra":route.credential="forbidden";break;
    case "route-missing":delete route.route_id;break;
    case "route-null":r.routes=[null];break;
    case "route-array":r.routes=[[]];break;
    case "failure-extra":r.failure.detail="forbidden";break;
    case "failure-missing":delete r.failure.phase;break;
    case "failure-code":r.failure.code="UNKNOWN";break;
    case "failure-phase":r.failure.phase="UNKNOWN";break;
    case "failure-pair":r.failure.phase="RECOVERY";break;
    case "failure-idle-only":r.failure={code:"OLD_FLEET_RETIRED_NO_REPLACEMENT",phase:"OLD_FLEET"};break;
    case "scope-duplicate":return Buffer.from(bytes.toString().replace('"scope":{','"scope":{"state":"ACTIVE",'));
    case "route-duplicate":return Buffer.from(bytes.toString().replace('"routes":[{','"routes":[{"ordinal":0,'));
    case "failure-duplicate":return Buffer.from(bytes.toString().replace('"failure":{','"failure":{"phase":"PREFLIGHT",'));
    default:{assert.ok(fault.startsWith("route-"));const k=fault.slice(6);assert.ok(k in route);route[k]=typeof route[k]==="number"?route[k]+1:"forged";}
  }
  return Buffer.from(JSON.stringify(r));
}

export function registerRotateDiscoveryFixtures(){
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const rawVariant of (["terminal:preflight-failed-terminal","terminal:whole-success","noncanonical:preflight-failed-terminal","noncanonical:whole-success","digest-only:preflight-failed-terminal","digest-only:whole-success","shared:whole-success","shared:restore-cleanup-after-abort","shared:orphan-removed","shared:capture","common-ordinal-collision","admit","non-first-child-admin","reject-ref-before-concrete","reject-premature-success","retired-child-keeps-claim","reject-success-after-drain",
   "preflight-failed-terminal","reject-v1-terminal","unsafe-without-terminal-guard","whole-success","old-retired-failed","new-startup-failed","reject-failed-with-verified-preflight","reject-new-failure-without-batch","orphan-pending","orphan-absent","orphan-removed","orphan-scope-forgery","orphan-batch-forgery","orphan-ordinal-forgery","orphan-retired-source","restore-admit","restore-finished","restore-terminal-source","restore-scope-forgery","restore-epoch-forgery","restore-batch-forgery","restore-ordinal-forgery","restore-terminal-running","restore-workspace-only","restore-aborted","restore-cleanup-pending","restore-cleanup-after-abort","restore-cleaning-pending","restore-phase-pending","restore-cleanup-operation-pending","restore-unsettled-recovery-cleanup","restore-old-owner-renewal","restore-resume-after-finished","restore-entry-batch","restore-entry-startup","restore-entry-parent","restore-receipt-omit","restore-receipt-omit-recovery","restore-receipt-wrong-result","restore-receipt-old-restore","restore-child-ordinal","restore-child-mount","restore-reentry-finished","restore-reentry-aborted","restore-receipt-earlier-same-route","restore-multiple-history","restore-abandoned-owner-reentry","restore-abandoned-owner-recovery","restore-expiry-premature","restore-expiry-ready","restore-birth-future","restore-birth-before-source","restore-completion-future","restore-completion-before-workspace",...resultFaults.map(f=>"result-"+f)] as const).filter(rawVariant=>["whole-success","orphan-removed","restore-cleanup-after-abort"].includes(rawVariant)))
 test(`${driver}: real ROTATE drain ${rawVariant}`,async t=>{
   const terminalMode=rawVariant.includes(":")?rawVariant.split(":")[0]!:null;
   const variant=rawVariant.includes(":")?rawVariant.slice(rawVariant.indexOf(":")+1):rawVariant;
   const terminalProbeEnabled=terminalMode!==null&&terminalMode!=="shared";
   const h=await createFleetRotateGraphForTestV12(t,driver);
   const {db,all,S,C,c,scope,batchId,routeId,instanceId,op,claim,preflight,drain,retirement,ownership,binding,digest}=h;
   const probe=rawVariant.startsWith("shared:")?createRotateSharedProbeForTestV12(h):undefined;
   const insert=probe?.insert??h.clockInsert;
   const ref=probe?.ref??h.ref;
   try{
     await (async()=>{
     if(variant==="preflight-failed-terminal"||variant==="reject-v1-terminal"||variant==="reject-failed-with-verified-preflight"||variant.startsWith("result-")){
       const source=all("SELECT * FROM platform_session_execution"),routes=all("SELECT * FROM route_generations");
       db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET state=?,completed_at_ms=${NOW} WHERE preflight_id=?`).run(variant==="reject-failed-with-verified-preflight"?"VERIFIED":"FAILED",preflight);
       let result:Buffer=Buffer.from(JSON.stringify({failure:{code:"PREFLIGHT_FAILED",phase:"PREFLIGHT"},operation_id:op,request_digest:digest,
         routes:[{agent_id:S.agent_id,config_version:Number(C.config_version),configuration_digest:C.configuration_digest,container_id:"f".repeat(64),generation:1,image_digest:"a".repeat(64),ordinal:0,org_id:S.org_id,resolved_bundle_digest:C.resolved_bundle_digest,route_id:routeId,sandbox_instance_id:instanceId,session_id:S.session_id}],
         schema_version:variant==="reject-v1-terminal"?1:2,scope:{batch_id:batchId,scope_epoch:1,scope_id:scope,state:"ACTIVE"},status:"FAILED"}));
       if(variant.startsWith("result-"))result=corruptResult(result,variant.slice(7));
       const operationBefore=all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op]),claimBefore=all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claim]);
       const terminal=terminalProbeEnabled?probeRotateTerminalForTestV12(h,result,"FAILED",terminalMode!):undefined;
       if(terminal)result=terminal.bytes;
       const finish=()=>db.prepare(`UPDATE fleet_rotate_operation SET state='FAILED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,terminal?.digest??createHash("sha256").update(result).digest("hex"),op);
       if(variant==="reject-v1-terminal")assert.throws(finish,/rotate terminal result schema\/identity mismatch/u);
       else if(variant.startsWith("result-")||variant==="reject-failed-with-verified-preflight"){
         assert.throws(finish,/rotate (terminal result|completion)/u);
         assert.deepEqual(all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op]),operationBefore);
         assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claim]),claimBefore);
       }
       else{finish();terminal?.after();assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");}
       assert.deepEqual(all("SELECT * FROM platform_session_execution"),source);assert.deepEqual(all("SELECT * FROM route_generations"),routes);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
     }
     db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET state='VERIFIED',completed_at_ms=${NOW} WHERE preflight_id=?`).run(preflight);
     db.exec("BEGIN IMMEDIATE");
     if(variant==="reject-ref-before-concrete"){
       assert.throws(()=>ref(3,"DRAIN",drain),/rotate concrete child missing or mismatched/u);db.exec("ROLLBACK");return;
     }
     insert("scope_drains",{...ownership(3,"DRAIN",drain),drain_id:drain,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_id:batchId,deployment_epoch:1,state:"DRAINING",service_principal_id:c.servicePrincipalId,trace_id:"rotate-drain",lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,started_at_ms:0,scope_claim_id:claim,scope_claim_epoch:2,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",scope_claim_child_ordinal:3,scope_claim_child_kind:"DRAIN"},{started_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
     insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claim,scope_claim_epoch:2,scope_id:scope,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",child_ordinal:3,child_kind:"DRAIN",child_authority_id:drain,rotate_operation_id:op,drain_id:drain,created_at_ms:0},{created_at_ms:NOW});
     ref(3,"DRAIN",drain);
     db.prepare(`UPDATE route_scopes SET state='DRAINING',updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
     db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(routeId);
     insert("route_retirements",{...ownership(4,"RETIREMENT",retirement),...S,...C,retirement_id:retirement,drain_id:drain,scope_id:scope,scope_epoch:1,batch_id:batchId,deployment_epoch:1,route_id:routeId,generation:1,sandbox_instance_id:instanceId,route_deployment_epoch:1,state:"DRAINING",expected_manifest_id:null,expected_workspace_revision:0,source_cwd:"/workspace",source_agent_env_json:"{}",service_principal_id:c.servicePrincipalId,trace_id:"rotate-retirement",lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,created_at_ms:0,updated_at_ms:0},{created_at_ms:NOW,updated_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
     ref(4,"RETIREMENT",retirement);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     if(variant==="capture"){
       const drainM=randomUUID(),captureM=randomUUID(),captureW=randomUUID();
       beginClaimAdminForTestV12(h,drainM,"SCOPE_DRAIN",3,"HOT",{retirement_id:retirement,expected_retirement_state:"DRAINING"});db.exec("COMMIT");
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE route_retirements SET state='BOUND',container_id=?,workspace_root=?,base_image_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run("f".repeat(64),"/test/workspace/"+routeId,"a".repeat(64),retirement);
       db.prepare(`UPDATE route_retirements SET state='FROZEN',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirement);
       db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(drainM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       beginClaimAdminForTestV12(h,captureM,"WORKSPACE_CAPTURE",4,"CAPTURING",{retirement_id:retirement,workspace_operation_id:captureW});
       insert("workspace_operations",{...ownership(5,"WORKSPACE_CAPTURE",captureW),...S,operation_id:captureW,mutation_id:captureM,kind:"CAPTURE",state:"RUNNING",candidate_generation:1,expected_manifest_id:null,expected_workspace_revision:0,principal_kind:"SERVICE",principal_id:c.servicePrincipalId,trace_id:"claim-WORKSPACE_CAPTURE",retirement_id:retirement,immutable_input_digest:"a".repeat(64),started_at_ms:0},{started_at_ms:NOW});
       const objectKey=`org/${Buffer.from(S.org_id).toString("hex")}/agent/${Buffer.from(S.agent_id).toString("hex")}/session/${Buffer.from(S.session_id).toString("hex")}/manifest-generation/1/${"d".repeat(64)}`;
       insert("platform_workspace_manifest_candidates",{...S,...C,manifest_generation:1,manifest_id:"candidate-one",mutation_id:captureM,capture_operation_id:captureW,deployment_epoch:1,route_id:routeId,route_generation:1,sandbox_instance_id:instanceId,route_deployment_epoch:1,base_manifest_id:null,base_workspace_version:0,object_key:objectKey,bundle_digest:"d".repeat(64),bundle_byte_size:0,file_count:0,directory_count:0,base_image_digest:"a".repeat(64),state:"BUILDING",claim_secret_hash:Buffer.alloc(32,3),claim_expires_at_ms:0,created_at_ms:0},{created_at_ms:NOW,claim_expires_at_ms:`(SELECT lease_deadline_at_ms FROM mutations WHERE turn_id='${captureM}')`});
       ref(5,"WORKSPACE_CAPTURE",captureW);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       assert.equal(all("SELECT state FROM workspace_operations WHERE operation_id=?",[captureW])[0]!.state,"RUNNING");
       assert.equal(all("SELECT lifecycle_state FROM platform_session_execution")[0]!.lifecycle_state,"CAPTURING");
       assert.equal(all("SELECT state FROM platform_workspace_manifest_candidates WHERE capture_operation_id=?",[captureW])[0]!.state,"BUILDING");
       return;
     }
     if(variant==="non-first-child-admin"){
       const m=randomUUID();beginClaimAdminForTestV12(h,m,"SCOPE_DRAIN",3,"HOT",{retirement_id:retirement,expected_retirement_state:"DRAINING"});
       assert.equal(all("SELECT scope_claim_child_ordinal FROM mutations WHERE turn_id=?",[m])[0]!.scope_claim_child_ordinal,3n);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     }
     if(variant==="common-ordinal-collision"||variant==="retired-child-keeps-claim"||variant==="reject-success-after-drain"||variant==="whole-success"||variant==="old-retired-failed"||variant==="new-startup-failed"||variant==="reject-new-failure-without-batch"||variant.startsWith("orphan-")||variant.startsWith("restore-")){
       const drainM=randomUUID(),retireM=randomUUID();
       beginClaimAdminForTestV12(h,drainM,"SCOPE_DRAIN",3,"HOT",{retirement_id:retirement,expected_retirement_state:"DRAINING"});db.exec("COMMIT");
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE route_retirements SET state='BOUND',container_id=?,workspace_root=?,base_image_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run("f".repeat(64),"/test/workspace/"+routeId,"a".repeat(64),retirement);
       db.prepare(`UPDATE route_retirements SET state='COMPUTE_LOST',outcome='COMPUTE_LOST',compute_lost_operation_id=?,compute_lost_service_principal_id=?,compute_lost_trace_id='synthetic-loss',compute_lost_reason='synthetic authoritative absence',compute_lost_input_digest=?,compute_lost_at_ms=${NOW},updated_at_ms=${NOW} WHERE retirement_id=?`).run(randomUUID(),c.servicePrincipalId,"d".repeat(64),retirement);
       db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(drainM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       db.exec("COMMIT");
       beginClaimAdminForTestV12(h,retireM,"ROUTE_RETIRE",4,"HOT",{retirement_id:retirement,expected_retirement_state:"COMPUTE_LOST"});db.exec("COMMIT");
       db.prepare(`UPDATE route_retirements SET state='REMOVED',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirement);
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(routeId);
       db.prepare(`UPDATE route_retirements SET state='CLEANED',terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(retireM,retirement);
       db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(retireM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       db.exec("BEGIN IMMEDIATE");
       db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(batchId);
       db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
       db.prepare(`UPDATE scope_drains SET state='RETIRED',finished_at_ms=${NOW} WHERE drain_id=?`).run(drain);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       assert.equal(all("SELECT state FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.state,"RUNNING");
       assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
     }
     if(variant==="old-retired-failed"||variant==="reject-new-failure-without-batch"){
       const result=Buffer.from(JSON.stringify({failure:variant==="reject-new-failure-without-batch"?{code:"NEW_FLEET_START_FAILED",phase:"NEW_FLEET"}:{code:"OLD_FLEET_RETIRED_NO_REPLACEMENT",phase:"OLD_FLEET"},operation_id:op,request_digest:digest,routes:[],schema_version:2,scope:{batch_id:null,scope_epoch:2,scope_id:scope,state:"IDLE"},status:"FAILED"}));
       const finish=()=>db.prepare(`UPDATE fleet_rotate_operation SET state='FAILED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
       if(variant==="reject-new-failure-without-batch"){
         assert.throws(finish,/rotate completion/u);
         assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
       }
       finish();
       assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
       assert.equal(all("SELECT lifecycle_state FROM platform_session_execution")[0]!.lifecycle_state,"COLD");
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
     }
     if(variant==="common-ordinal-collision"||variant==="whole-success"||variant==="new-startup-failed"||variant.startsWith("orphan-")||variant.startsWith("restore-")){
       const oldRoute=all("SELECT * FROM route_generations WHERE route_id=?",[routeId]),oldRetirement=all("SELECT * FROM route_retirements WHERE retirement_id=?",[retirement]);
       const nextBatch=randomUUID(),nextRoute=randomUUID(),nextInstance=randomUUID(),startupM=randomUUID();
       let restoreM=randomUUID(),restoreW=randomUUID(),priorRestoreW:string|undefined;
       const intent=h.intentRows[0]!;
       const time=all(`SELECT ${NOW} AS now`)[0]!.now!;
       const newStartup={...intent.startup,...ownership(6,"STARTUP_ROUTE",nextRoute),route_id:nextRoute,batch_id:nextBatch,scope_epoch:3,generation:2,sandbox_instance_id:nextInstance,
         bootstrap_mount_source:"/test/bootstrap/"+nextRoute,workspace_mount_source:"/test/workspace/"+nextRoute,container_name:"test-"+nextRoute,created_at_ms:time,updated_at_ms:time};
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE route_scopes SET state='PREPARING',epoch=epoch+1,current_batch_id=?,updated_at_ms=${NOW} WHERE scope_id=?`).run(nextBatch,scope);
       if(variant==="common-ordinal-collision"){
         const before=all("SELECT rowid,* FROM fleet_scope_lifecycle_child_ref ORDER BY rowid"),changes=all("SELECT total_changes() AS n");
         assert.throws(()=>insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claim,scope_claim_epoch:2,scope_id:scope,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",child_ordinal:3,child_kind:"STARTUP_BATCH",child_authority_id:nextBatch,rotate_operation_id:op,batch_id:nextBatch,created_at_ms:0},{created_at_ms:NOW}),/scope lifecycle child replacement is forbidden/u);
         assert.deepEqual(all("SELECT rowid,* FROM fleet_scope_lifecycle_child_ref ORDER BY rowid"),before);assert.deepEqual(all("SELECT total_changes() AS n"),changes);
       }
       insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claim,scope_claim_epoch:2,scope_id:scope,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",child_ordinal:5,child_kind:"STARTUP_BATCH",child_authority_id:nextBatch,rotate_operation_id:op,batch_id:nextBatch,created_at_ms:0},{created_at_ms:NOW});
       insert("route_generations",{...intent.route,route_id:nextRoute,batch_id:nextBatch,scope_epoch:3,generation:2,sandbox_instance_id:nextInstance,endpoint_ref:"next-endpoint",fleet_source_lifecycle_state:"COLD",created_at_ms:time});
       db.prepare(`UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=3,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run(nextRoute);
       insert("route_batches",{...ownership(5,"STARTUP_BATCH",nextBatch),batch_id:nextBatch,scope_id:scope,scope_kind:"FLEET",scope_epoch:3,batch_kind:"FLEET",declared_member_count:1,binding_id:binding.binding_id!,binding_digest:binding.binding_digest!,binding_publication_epoch:1,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",prepare_expires_at_ms:Number(time)+(variant==="restore-expiry-ready"?2000:60000),route_ttl_ms:60000,created_at_ms:time,scope_claim_id:claim,scope_claim_epoch:2,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",scope_claim_child_ordinal:5,scope_claim_child_kind:"STARTUP_BATCH"});
       ref(5,"STARTUP_BATCH",nextBatch);insert("prepared_route_startups",newStartup);ref(6,"STARTUP_ROUTE",nextRoute);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       if(variant==="common-ordinal-collision"){
         assert.deepEqual(all("SELECT child_ordinal,child_kind FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id=? ORDER BY child_ordinal",[claim]).map(r=>[r.child_ordinal,r.child_kind]),[[3n,"DRAIN"],[5n,"STARTUP_BATCH"]]);
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
       }
       const nextH={...h,batchId:nextBatch,routeId:nextRoute,instanceId:nextInstance};
       const claimPreparedCleanup=(cleanup:string,step:number,restore:{operation:string|null,recovery:string|null,result:"NONE"|"FINISHED"|"TRUSTED_ABORTED"})=>{
         const tables=["route_batches","prepared_route_startups","prepared_route_startup_cleanup_operations","prepared_route_startup_cleanup_routes","workspace_operations","prepared_restore_crash_recoveries","platform_session_execution","fleet_rotate_operation","fleet_scope_command_claim"];
         const snapshot=()=>tables.map(table=>all(`SELECT * FROM ${table}`));const before=snapshot();
         const prefix=(point:string)=>{
           if(variant!=="restore-entry-"+point)return false;
           assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
         };
         db.exec("BEGIN IMMEDIATE");
         db.prepare("UPDATE route_batches SET state='CLEANING' WHERE batch_id=?").run(nextBatch);
         if(prefix("batch"))return false;
         db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='TRUSTED_ABANDONMENT',updated_at_ms=${NOW} WHERE route_id=?`).run(nextRoute);
         if(prefix("startup"))return false;
         insert("prepared_route_startup_cleanup_operations",{...ownership(step,"PREPARED_CLEANUP",cleanup),recovery_operation_id:cleanup,service_principal_id:c.servicePrincipalId,trace_id:"rotate-cleanup",reason:"synthetic trusted abandonment before allocation",cause:"TRUSTED_ABANDONMENT",scope_id:scope,scope_epoch:3,batch_id:nextBatch,terminal_restore_set_digest:"a".repeat(64),immutable_input_digest:"b".repeat(64),state:"RUNNING",created_at_ms:0,updated_at_ms:0},{created_at_ms:NOW,updated_at_ms:NOW});
         ref(step,"PREPARED_CLEANUP",cleanup);
         if(prefix("parent"))return false;
         const same=["generation","sandbox_instance_id","workspace_manifest_id","workspace_revision","image_digest","label_set_digest","label_set_json","mount_set_digest","transport","bootstrap_mount_source","bootstrap_mount_destination","bootstrap_mount_rw","skills_mount_source","skills_mount_destination","skills_mount_rw","workspace_mount_source","workspace_mount_destination","workspace_mount_rw"];
         const actual=all("SELECT * FROM prepared_route_startups WHERE route_id=?",[nextRoute])[0]!;
         const copied=Object.fromEntries(same.map(k=>{assert.notEqual(actual[k],undefined);return[k,actual[k]!];}));
         insert("prepared_route_startup_cleanup_routes",{...S,...C,...copied,recovery_operation_id:cleanup,ordinal:0,scope_id:scope,scope_epoch:3,batch_id:nextBatch,batch_member_ordinal:0,deployment_epoch:1,route_id:nextRoute,restore_operation_id:restore.operation,restore_recovery_operation_id:restore.recovery,restore_terminal_result:restore.result,endpoint_ref:"next-endpoint",known_container_id:null,known_container_name:actual.container_name!,known_host_ip:actual.host_ip!,known_host_port:actual.host_port!,known_guest_port:actual.guest_port!,state:"CLAIMED",created_at_ms:0,updated_at_ms:0,
           ...(variant==="restore-receipt-omit"?{restore_operation_id:null,restore_recovery_operation_id:null,restore_terminal_result:"NONE"}:{}),
           ...(variant==="restore-receipt-omit-recovery"?{restore_recovery_operation_id:null}:{}),
           ...(variant==="restore-receipt-wrong-result"?{restore_terminal_result:"TRUSTED_ABORTED"}:{}),
           ...(variant==="restore-receipt-old-restore"?{restore_operation_id:all("SELECT operation_id FROM workspace_operations WHERE kind='RESTORE' AND target_route_id=?",[routeId])[0]!.operation_id!}:{}),
           ...(variant==="restore-receipt-earlier-same-route"?{restore_operation_id:priorRestoreW!,restore_recovery_operation_id:null}:{}),
           ...(variant==="restore-child-ordinal"?{ordinal:1}:{}),
           ...(variant==="restore-child-mount"?{workspace_mount_source:"/test/incorrect-generation"}:{}),
         },{created_at_ms:NOW,updated_at_ms:NOW});
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");return true;
       };
       const completePreparedCleanup=(cleanup:string,cleanupM:string,storage:number)=>{
         beginClaimAdminForTestV12(nextH,cleanupM,"CLEANUP",storage,"RESTORING",{cleanup_operation_id:cleanup,expected_cleanup_state:"CLAIMED"});db.exec("COMMIT");
         db.exec("BEGIN IMMEDIATE");
         db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='COMPUTE_REMOVED',compute_removed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanup);
         db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='RESIDUE_REMOVED',residue_removed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanup);
         db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='COMPLETED',completed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanup);
         db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(cleanupM);
         db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
         db.exec("BEGIN IMMEDIATE");
         db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',prepared_route_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
         db.prepare(`UPDATE route_generations SET state='FAILED',retired_at_ms=${NOW} WHERE route_id=?`).run(nextRoute);
         db.prepare(`UPDATE prepared_route_startups SET phase='FAILED',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(nextRoute);
         db.prepare("UPDATE route_batches SET state='ABORTED' WHERE batch_id=?").run(nextBatch);
         db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
         db.prepare(`UPDATE prepared_route_startup_cleanup_operations SET state='COMPLETED',completed_at_ms=${NOW},updated_at_ms=${NOW},terminal_scope_epoch=4,terminal_result_digest=? WHERE recovery_operation_id=?`).run("c".repeat(64),cleanup);
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
         assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
       };
       if(variant==="new-startup-failed"||variant.startsWith("orphan-")){
         const cleanup=randomUUID(),cleanupM=randomUUID();
         claimPreparedCleanup(cleanup,7,{operation:null,recovery:null,result:"NONE"});
         completePreparedCleanup(cleanup,cleanupM,5);
         if(variant.startsWith("orphan-")){
           const orphan=randomUUID(),sourceRoute=variant==="orphan-retired-source"?routeId:nextRoute;
           const g=all("SELECT * FROM route_generations WHERE route_id=?",[sourceRoute])[0]!;
           const startup=all("SELECT * FROM prepared_route_startups WHERE route_id=?",[sourceRoute])[0]!;
           const identity=["org_id","agent_id","session_id","scope_id","scope_epoch","batch_id","batch_member_ordinal","deployment_epoch","route_id","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest"];
           const row:Record<string,string|number|bigint|Uint8Array|null>={...Object.fromEntries(identity.map(k=>[k,g[k]!])),...ownership(8,"STARTUP_ORPHAN_RECOVERY",orphan),orphan_recovery_operation_id:orphan,service_principal_id:c.servicePrincipalId,trace_id:"synthetic-late-create",reason:"private late-create receipt after complete prepared cleanup",expected_startup_binding_digest:startup.immutable_input_digest!,observed_container_id:"d".repeat(64),observed_container_binding_digest:"d".repeat(64),observed_running:0,observed_paused:0,immutable_input_digest:"c".repeat(64),state:"BOUND",bound_at_ms:0};
           if(variant==="orphan-scope-forgery")row.scope_id="0".repeat(32);
           if(variant==="orphan-batch-forgery")row.batch_id=batchId;
           if(variant==="orphan-ordinal-forgery")row.batch_member_ordinal=1;
           db.exec("BEGIN IMMEDIATE");
           const birth=()=>{insert("startup_orphan_recovery",row,{bound_at_ms:NOW});ref(8,"STARTUP_ORPHAN_RECOVERY",orphan);db.exec("COMMIT");};
           if(variant.endsWith("forgery")||variant==="orphan-retired-source"){
             assert.throws(birth);db.exec("ROLLBACK");
             assert.deepEqual(all("SELECT * FROM startup_orphan_recovery WHERE orphan_recovery_operation_id=?",[orphan]),[]);return;
           }
           birth();
           if(variant!=="orphan-pending")db.prepare(`UPDATE startup_orphan_recovery SET state=?,finished_at_ms=${NOW} WHERE orphan_recovery_operation_id=?`).run(variant==="orphan-absent"?"ABSENT":"REMOVED",orphan);
         }
         const result=Buffer.from(JSON.stringify({failure:{code:"NEW_FLEET_START_FAILED",phase:"NEW_FLEET"},operation_id:op,request_digest:digest,routes:[],schema_version:2,scope:{batch_id:null,scope_epoch:4,scope_id:scope,state:"IDLE"},status:"FAILED"}));
         const finish=()=>db.prepare(`UPDATE fleet_rotate_operation SET state='FAILED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
         if(variant==="orphan-pending"){
           assert.throws(finish,/rotate completion/u);
           assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");return;
         }
         finish();
         assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
         assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
         assert.deepEqual(all("SELECT * FROM route_generations WHERE route_id=?",[routeId]),oldRoute);
         assert.deepEqual(all("SELECT * FROM route_retirements WHERE retirement_id=?",[retirement]),oldRetirement);
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
       }
       beginClaimAdminForTestV12(nextH,restoreM,"RESTORE",5,"RESTORING",{workspace_operation_id:restoreW});
       insert("workspace_operations",{...ownership(7,"WORKSPACE_RESTORE",restoreW),...S,...C,operation_id:restoreW,mutation_id:restoreM,kind:"RESTORE",state:"RUNNING",expected_manifest_id:null,expected_workspace_revision:0,principal_kind:"SERVICE",principal_id:c.servicePrincipalId,trace_id:"claim-RESTORE",target_route_id:nextRoute,restore_destination_root:newStartup.workspace_mount_source,restore_staging_root:"/test/staging/"+restoreW,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:3,batch_id:nextBatch,batch_member_ordinal:0,route_generation:2,sandbox_instance_id:nextInstance,startup_deployment_epoch:1,immutable_input_digest:"a".repeat(64),started_at_ms:0},{started_at_ms:NOW});
       ref(7,"WORKSPACE_RESTORE",restoreW);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       const finishM=(id:string)=>{
         db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id);
         db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       };
       const rejectRestoreReentry=(reason:RegExp=/recovered preparation cannot admit another restore/u)=>{
         const tables=["workspace_operations","mutations","platform_session_execution","prepared_restore_crash_recoveries","fleet_rotate_child_ref"];
         const snapshot=()=>tables.map(table=>all(`SELECT * FROM ${table}`));const before=snapshot();
         const againM=randomUUID(),againW=randomUUID(),source=all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW])[0]!;
         const step=Number(all("SELECT coalesce(max(step_ordinal),0)+1 AS n FROM fleet_rotate_child_ref WHERE operation_id=?",[op])[0]!.n);
         assert.throws(()=>{
           beginClaimAdminForTestV12(nextH,againM,"RESTORE",6,"RESTORING",{workspace_operation_id:againW});
           insert("workspace_operations",{...source,...ownership(step,"WORKSPACE_RESTORE",againW),operation_id:againW,mutation_id:againM,state:"RUNNING",finished_at_ms:null,error_code:null,error_detail:null,restore_staging_root:"/test/staging/"+againW,started_at_ms:0},{started_at_ms:NOW});
           ref(step,"WORKSPACE_RESTORE",againW);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
         },reason);
         db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);
       };
       let restoreRecovery:string|undefined;
       let abandonedRestoreAdmin:unknown;
       if(variant.startsWith("restore-")){
         if(variant==="restore-abandoned-owner-reentry"||variant==="restore-abandoned-owner-recovery"){
           db.exec("BEGIN IMMEDIATE");
           db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(restoreM);
           db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
           assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
           assert.equal(all("SELECT state FROM workspace_operations WHERE operation_id=?",[restoreW])[0]!.state,"RUNNING");
           abandonedRestoreAdmin=all("SELECT * FROM mutations WHERE turn_id=?",[restoreM]);
           if(variant==="restore-abandoned-owner-reentry"){
             rejectRestoreReentry(/claim purpose binding requires exact pending owner and current typed source/u);return;
           }
         }
         if(variant==="restore-terminal-source"){
           db.exec("BEGIN IMMEDIATE");db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);finishM(restoreM);db.exec("COMMIT");
         }
         if(variant==="restore-old-owner-renewal"){
           const oldDeadline=all("SELECT lease_deadline_at_ms FROM mutations WHERE turn_id=?",[restoreM])[0]!.lease_deadline_at_ms!;
           await new Promise(resolve=>setTimeout(resolve,5));
           db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(restoreM);
           const renewedDeadline=all("SELECT lease_deadline_at_ms FROM mutations WHERE turn_id=?",[restoreM])[0]!.lease_deadline_at_ms;
           assert.ok(typeof oldDeadline==="bigint"&&typeof renewedDeadline==="bigint");
           assert.ok(renewedDeadline>oldDeadline);
         }
         if(variant==="restore-receipt-earlier-same-route"||variant==="restore-multiple-history"){
           db.exec("BEGIN IMMEDIATE");db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);finishM(restoreM);db.exec("COMMIT");
           priorRestoreW=restoreW;const prior=all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW])[0]!;
           restoreM=randomUUID();restoreW=randomUUID();
           beginClaimAdminForTestV12(nextH,restoreM,"RESTORE",6,"RESTORING",{workspace_operation_id:restoreW});
           insert("workspace_operations",{...prior,...ownership(8,"WORKSPACE_RESTORE",restoreW),operation_id:restoreW,mutation_id:restoreM,state:"RUNNING",finished_at_ms:null,error_code:null,error_detail:null,restore_staging_root:"/test/staging/"+restoreW,started_at_ms:0},{started_at_ms:NOW});
           ref(8,"WORKSPACE_RESTORE",restoreW);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
           assert.equal(all("SELECT operation_id FROM workspace_operations WHERE kind='RESTORE' AND target_route_id=?",[nextRoute]).length,2);
         }
         const recoveryStep=priorRestoreW?9:8;
         restoreRecovery=randomUUID();
         const row:Record<string,string|number|bigint|Uint8Array|null>={...S,...C,...ownership(recoveryStep,"RESTORE_RECOVERY",restoreRecovery),restore_recovery_operation_id:restoreRecovery,service_principal_id:c.servicePrincipalId,trace_id:"restore-recovery",reason:"private attributed trusted abandonment",cleanup_cause:"TRUSTED_ABANDONMENT",scope_id:scope,scope_epoch:3,batch_id:nextBatch,batch_member_ordinal:0,deployment_epoch:1,route_id:nextRoute,generation:2,sandbox_instance_id:nextInstance,workspace_manifest_id:null,workspace_revision:0,restore_operation_id:restoreW,expected_restore_state:"RUNNING",immutable_input_digest:"b".repeat(64),state:"CLAIMED",created_at_ms:0};
         if(variant==="restore-expiry-premature"||variant==="restore-expiry-ready")row.cleanup_cause="DB_EXPIRY";
         if(variant==="restore-expiry-ready"){
           const deadline=all("SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=?",[nextBatch])[0]!.prepare_expires_at_ms!;
           while(Number(all(`SELECT ${NOW} AS now`)[0]!.now)<Number(deadline))await new Promise(resolve=>setTimeout(resolve,20));
         }
         const recoveryBirthClock=variant==="restore-birth-future"?NOW+"+60000":variant==="restore-birth-before-source"?"0":NOW;
         if(variant==="restore-scope-forgery")row.scope_id="0".repeat(32);
         if(variant==="restore-epoch-forgery")row.scope_epoch=2;
         if(variant==="restore-batch-forgery")row.batch_id=batchId;
         if(variant==="restore-ordinal-forgery")row.batch_member_ordinal=1;
         const beforeW=all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW]),beforeG=all("SELECT * FROM route_generations"),beforeB=all("SELECT * FROM route_batches"),beforeS=all("SELECT * FROM prepared_route_startups");
         db.exec("BEGIN IMMEDIATE");
         const birth=()=>{insert("prepared_restore_crash_recoveries",row,{created_at_ms:recoveryBirthClock});ref(recoveryStep,"RESTORE_RECOVERY",restoreRecovery!);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");};
         if(variant.endsWith("forgery")||variant==="restore-terminal-source"||variant==="restore-expiry-premature"||variant==="restore-birth-future"||variant==="restore-birth-before-source"){
           assert.throws(birth,/restore recovery requires exact running prepared source/u);db.exec("ROLLBACK");
           assert.deepEqual(all("SELECT * FROM prepared_restore_crash_recoveries"),[]);
         }else{
           birth();
           assert.equal(all("SELECT state FROM prepared_restore_crash_recoveries")[0]!.state,"CLAIMED");
           assert.equal(all("SELECT required_restore_state FROM prepared_restore_crash_recoveries")[0]!.required_restore_state,"RUNNING");
           assert.equal(all("PRAGMA table_xinfo(prepared_restore_crash_recoveries)").find(r=>r.name==="required_restore_state")!.hidden,2n);
           assert.throws(()=>db.prepare("UPDATE prepared_restore_crash_recoveries SET required_restore_state=NULL WHERE restore_recovery_operation_id=?").run(restoreRecovery!),/generated column/u);
           if(variant==="restore-terminal-running")assert.throws(()=>db.prepare(`UPDATE prepared_restore_crash_recoveries SET state='COMPLETED',terminal_restore_result='FINISHED',completed_at_ms=${NOW} WHERE restore_recovery_operation_id=?`).run(restoreRecovery!),/restore recovery terminal receipt/u);
         }
         assert.deepEqual(all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW]),beforeW);
         assert.deepEqual(all("SELECT * FROM route_generations"),beforeG);assert.deepEqual(all("SELECT * FROM route_batches"),beforeB);assert.deepEqual(all("SELECT * FROM prepared_route_startups"),beforeS);
         if(["restore-cleanup-pending","restore-cleaning-pending","restore-phase-pending","restore-cleanup-operation-pending"].includes(variant)){
           const cleanup=randomUUID();
           if(variant==="restore-cleanup-pending")assert.throws(()=>claimPreparedCleanup(cleanup,priorRestoreW?10:9,{operation:restoreW,recovery:restoreRecovery!,result:"FINISHED"}),/prepared cleanup blocked by pending restore/u);
           if(variant==="restore-cleaning-pending")assert.throws(()=>db.prepare("UPDATE route_batches SET state='CLEANING' WHERE batch_id=?").run(nextBatch),/prepared cleanup blocked by pending restore/u);
           if(variant==="restore-phase-pending")assert.throws(()=>db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='TRUSTED_ABANDONMENT',updated_at_ms=${NOW} WHERE route_id=?`).run(nextRoute),/prepared cleanup blocked by pending restore/u);
           if(variant==="restore-cleanup-operation-pending"){
             db.exec("BEGIN IMMEDIATE");
             assert.throws(()=>{insert("prepared_route_startup_cleanup_operations",{...ownership(9,"PREPARED_CLEANUP",cleanup),recovery_operation_id:cleanup,service_principal_id:c.servicePrincipalId,trace_id:"invalid-pending-restore",reason:"private premature cleanup counterexample",cause:"TRUSTED_ABANDONMENT",scope_id:scope,scope_epoch:3,batch_id:nextBatch,terminal_restore_set_digest:"a".repeat(64),immutable_input_digest:"b".repeat(64),state:"RUNNING",created_at_ms:0,updated_at_ms:0},{created_at_ms:NOW,updated_at_ms:NOW});ref(9,"PREPARED_CLEANUP",cleanup);db.exec("COMMIT");},/prepared cleanup blocked by pending restore/u);
           }
           if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");
           assert.deepEqual(all("SELECT * FROM prepared_route_startup_cleanup_operations"),[]);
           assert.deepEqual(all("SELECT * FROM prepared_route_startup_cleanup_routes"),[]);
           assert.deepEqual(all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW]),beforeW);
           assert.deepEqual(all("SELECT * FROM route_generations"),beforeG);assert.deepEqual(all("SELECT * FROM route_batches"),beforeB);assert.deepEqual(all("SELECT * FROM prepared_route_startups"),beforeS);
           return;
         }
         if(variant==="restore-completion-future"||variant==="restore-completion-before-workspace"){
           const tables=["workspace_operations","mutations","platform_session_execution","prepared_restore_crash_recoveries"];
           const snapshot=()=>tables.map(table=>all(`SELECT * FROM ${table}`));const before=snapshot();
           const created=all("SELECT created_at_ms FROM prepared_restore_crash_recoveries WHERE restore_recovery_operation_id=?",[restoreRecovery!])[0]!.created_at_ms!;
           await new Promise(resolve=>setTimeout(resolve,5));
           db.exec("BEGIN IMMEDIATE");
           db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);finishM(restoreM);
           const clock=variant==="restore-completion-future"?NOW+"+60000":String(created);
           assert.throws(()=>{
             db.prepare(`UPDATE prepared_restore_crash_recoveries SET state='COMPLETED',terminal_restore_result='FINISHED',completed_at_ms=${clock} WHERE restore_recovery_operation_id=?`).run(restoreRecovery!);
             db.exec("COMMIT");
           },/restore recovery terminal receipt/u);
           db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
         }
         if(variant==="restore-old-owner-renewal"){
           const beforeM=all("SELECT * FROM mutations WHERE turn_id=?",[restoreM]);
           await new Promise(resolve=>setTimeout(resolve,5));
           assert.throws(()=>db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(restoreM),/restore recovery fences previous owner renewal/u);
           assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[restoreM]),beforeM);return;
         }
         if(variant==="restore-unsettled-recovery-cleanup"){
           db.exec("BEGIN IMMEDIATE");
           db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);finishM(restoreM);
           assert.throws(()=>db.prepare("UPDATE route_batches SET state='CLEANING' WHERE batch_id=?").run(nextBatch),/prepared cleanup blocked by pending restore/u);
           db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW]),beforeW);return;
         }
         if(variant==="restore-workspace-only"){
           const mBefore=all("SELECT * FROM mutations WHERE turn_id=?",[restoreM]),pBefore=all("SELECT * FROM platform_session_execution");
           db.exec("BEGIN IMMEDIATE");
           db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);finishM(restoreM);
           assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);db.exec("ROLLBACK");
           assert.deepEqual(all("SELECT * FROM workspace_operations WHERE operation_id=?",[restoreW]),beforeW);
           assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[restoreM]),mBefore);assert.deepEqual(all("SELECT * FROM platform_session_execution"),pBefore);
           assert.equal(all("SELECT state FROM prepared_restore_crash_recoveries")[0]!.state,"CLAIMED");return;
         }
         if(variant==="restore-aborted"||variant==="restore-cleanup-after-abort"||variant==="restore-reentry-aborted"||variant==="restore-abandoned-owner-recovery"){
           db.exec("BEGIN IMMEDIATE");
           db.prepare(`UPDATE workspace_operations SET state='ABORTED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);
           if(variant!=="restore-abandoned-owner-recovery"){
             db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(restoreM);
             db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
           }
           db.prepare(`UPDATE prepared_restore_crash_recoveries SET state='COMPLETED',terminal_restore_result='TRUSTED_ABORTED',completed_at_ms=${NOW} WHERE restore_recovery_operation_id=?`).run(restoreRecovery!);
           assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
           assert.equal(all("SELECT required_restore_state FROM prepared_restore_crash_recoveries")[0]!.required_restore_state,"ABORTED");
           if(variant==="restore-reentry-aborted"){rejectRestoreReentry();return;}
           if(variant==="restore-cleanup-after-abort"||variant==="restore-abandoned-owner-recovery"){
             const cleanup=randomUUID();claimPreparedCleanup(cleanup,priorRestoreW?10:9,{operation:restoreW,recovery:restoreRecovery!,result:"TRUSTED_ABORTED"});
             assert.equal(all("SELECT state FROM prepared_route_startup_cleanup_operations")[0]!.state,"RUNNING");
             assert.equal(all("SELECT restore_terminal_result FROM prepared_route_startup_cleanup_routes")[0]!.restore_terminal_result,"TRUSTED_ABORTED");
             assert.equal(all("SELECT phase FROM prepared_route_startups WHERE route_id=?",[nextRoute])[0]!.phase,"CLEANUP_REQUIRED");
             completePreparedCleanup(cleanup,randomUUID(),priorRestoreW?7:6);
             assert.equal(all("SELECT state FROM prepared_route_startup_cleanup_operations")[0]!.state,"COMPLETED");
             assert.equal(all("SELECT state FROM route_batches WHERE batch_id=?",[nextBatch])[0]!.state,"ABORTED");
             const result=Buffer.from(JSON.stringify({failure:{code:"NEW_FLEET_START_FAILED",phase:"NEW_FLEET"},operation_id:op,request_digest:digest,routes:[],schema_version:2,scope:{batch_id:null,scope_epoch:4,scope_id:scope,state:"IDLE"},status:"FAILED"}));
             db.prepare(`UPDATE fleet_rotate_operation SET state='FAILED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
             assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
             assert.equal(all("SELECT state FROM prepared_restore_crash_recoveries")[0]!.state,"COMPLETED");
             if(abandonedRestoreAdmin)assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[restoreM]),abandonedRestoreAdmin);
             assert.deepEqual(all("SELECT * FROM route_generations WHERE route_id=?",[routeId]),oldRoute);
             assert.deepEqual(all("SELECT * FROM route_retirements WHERE retirement_id=?",[retirement]),oldRetirement);
             assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
           }
           return;
         }
         if(variant!=="restore-finished"&&variant!=="restore-resume-after-finished"&&variant!=="restore-reentry-finished"&&variant!=="restore-multiple-history"&&!variant.startsWith("restore-entry-")&&!variant.startsWith("restore-receipt-")&&!variant.startsWith("restore-child-"))return;
       }
       db.exec("BEGIN IMMEDIATE");db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreW);finishM(restoreM);
       if(restoreRecovery){
         db.prepare(`UPDATE prepared_restore_crash_recoveries SET state='COMPLETED',terminal_restore_result='FINISHED',completed_at_ms=${NOW} WHERE restore_recovery_operation_id=?`).run(restoreRecovery);
         assert.equal(all("SELECT terminal_restore_result FROM prepared_restore_crash_recoveries")[0]!.terminal_restore_result,"FINISHED");
       }
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       if(restoreRecovery){
         if(variant==="restore-reentry-finished"){rejectRestoreReentry();return;}
         if(variant==="restore-resume-after-finished"){
           const before=all("SELECT * FROM platform_session_execution");
           assert.throws(()=>{beginClaimAdminForTestV12(nextH,startupM,"STARTUP",6,"RESTORING",{restore_operation_id:restoreW,expected_startup_phase:"INTENDED"});db.exec("COMMIT");},/recovered preparation cannot resume startup/u);
           db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM platform_session_execution"),before);return;
         }
         // FINISHED describes the restore, not permission to reuse the abandoned preparation.
         const cleanup=randomUUID();
         if(variant.startsWith("restore-receipt-")||variant.startsWith("restore-child-")){
           const before=[all("SELECT * FROM route_batches"),all("SELECT * FROM prepared_route_startups")];
           assert.throws(()=>claimPreparedCleanup(cleanup,priorRestoreW?10:9,{operation:restoreW,recovery:restoreRecovery!,result:"FINISHED"}),/cleanup child requires exact source and restore receipts/u);
           db.exec("ROLLBACK");assert.deepEqual([all("SELECT * FROM route_batches"),all("SELECT * FROM prepared_route_startups")],before);
           assert.deepEqual(all("SELECT * FROM prepared_route_startup_cleanup_operations"),[]);assert.deepEqual(all("SELECT * FROM prepared_route_startup_cleanup_routes"),[]);return;
         }
         if(!claimPreparedCleanup(cleanup,priorRestoreW?10:9,{operation:restoreW,recovery:restoreRecovery,result:"FINISHED"}))return;
         completePreparedCleanup(cleanup,randomUUID(),priorRestoreW?7:6);
         const result=Buffer.from(JSON.stringify({failure:{code:"NEW_FLEET_START_FAILED",phase:"NEW_FLEET"},operation_id:op,request_digest:digest,routes:[],schema_version:2,scope:{batch_id:null,scope_epoch:4,scope_id:scope,state:"IDLE"},status:"FAILED"}));
         db.prepare(`UPDATE fleet_rotate_operation SET state='FAILED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
         assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
         assert.equal(all("SELECT state FROM prepared_restore_crash_recoveries")[0]!.state,"COMPLETED");
         assert.equal(all("SELECT restore_terminal_result FROM prepared_route_startup_cleanup_routes")[0]!.restore_terminal_result,"FINISHED");
         if(priorRestoreW){
           assert.equal(all("SELECT state FROM workspace_operations WHERE operation_id=?",[priorRestoreW])[0]!.state,"SUCCEEDED");
           assert.equal(all("SELECT restore_operation_id FROM prepared_route_startup_cleanup_routes")[0]!.restore_operation_id,restoreW);
           assert.equal(all("SELECT restore_recovery_operation_id FROM prepared_route_startup_cleanup_routes")[0]!.restore_recovery_operation_id,restoreRecovery);
         }
         assert.deepEqual(all("SELECT * FROM route_generations WHERE route_id=?",[routeId]),oldRoute);
         assert.deepEqual(all("SELECT * FROM route_retirements WHERE retirement_id=?",[retirement]),oldRetirement);
         assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
       }
       beginClaimAdminForTestV12(nextH,startupM,"STARTUP",6,"RESTORING",{restore_operation_id:restoreW,expected_startup_phase:"INTENDED"});db.exec("COMMIT");
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`).run("e".repeat(64),"a".repeat(64),nextRoute);
       db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`).run("b".repeat(64),"c".repeat(64),nextRoute);
       finishM(startupM);db.exec("COMMIT");db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(nextRoute);
       db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN (SELECT w.mutation_id FROM workspace_operations w WHERE w.org_id IS platform_session_execution.org_id AND w.agent_id IS platform_session_execution.agent_id AND w.session_id IS platform_session_execution.session_id AND w.target_route_id IS platform_session_execution.prepared_route_id AND w.kind='RESTORE' AND w.state='SUCCEEDED') ELSE workspace_last_use_mutation_id END,lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=2,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run(nextRoute);
       db.prepare(`UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms=${NOW} WHERE route_id=?`).run(nextRoute);
       db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${NOW} WHERE batch_id=?`).run(nextBatch);
       db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
       assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
       let result:Buffer=Buffer.from(JSON.stringify({failure:null,operation_id:op,request_digest:digest,routes:[{agent_id:S.agent_id,config_version:Number(C.config_version),configuration_digest:C.configuration_digest,container_id:"e".repeat(64),generation:2,image_digest:"a".repeat(64),ordinal:0,org_id:S.org_id,resolved_bundle_digest:C.resolved_bundle_digest,route_id:nextRoute,sandbox_instance_id:nextInstance,session_id:S.session_id}],schema_version:2,scope:{batch_id:nextBatch,scope_epoch:3,scope_id:scope,state:"ACTIVE"},status:"SUCCEEDED"}));
       const terminal=terminalProbeEnabled?probeRotateTerminalForTestV12(h,result,"SUCCEEDED",terminalMode!):undefined;
       if(terminal)result=terminal.bytes;
       db.prepare(`UPDATE fleet_rotate_operation SET state='SUCCEEDED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,terminal?.digest??createHash("sha256").update(result).digest("hex"),op);
       terminal?.after();
       assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
       assert.deepEqual(all("SELECT * FROM route_generations WHERE route_id=?",[routeId]),oldRoute);
       assert.deepEqual(all("SELECT * FROM route_retirements WHERE retirement_id=?",[retirement]),oldRetirement);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
     }
     if(variant==="reject-premature-success"||variant==="reject-success-after-drain"||variant==="unsafe-without-terminal-guard"){
       // Structurally plausible v2 result cannot substitute for the actual locked scope/child graph.
       const result=Buffer.from(JSON.stringify({schema_version:2,operation_id:op,request_digest:digest,status:"SUCCEEDED",failure:null,
         scope:{batch_id:batchId,scope_epoch:1,scope_id:scope,state:"ACTIVE"},routes:[{...S,...C,config_version:Number(C.config_version),container_id:"f".repeat(64),generation:1,image_digest:"a".repeat(64),ordinal:0,route_id:routeId,sandbox_instance_id:instanceId}]}));
       db.exec("BEGIN IMMEDIATE");
       if(variant==="unsafe-without-terminal-guard"){
         // Sacrificial fresh-database counterfactual only; the mandatory guard is never optional in the fragment.
         db.exec("DROP TRIGGER fleet_rotate_operation_terminal_scope_exact");
         db.prepare(`UPDATE fleet_rotate_operation SET state='SUCCEEDED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
         db.exec("COMMIT");
         assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
         assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drain])[0]!.state,"DRAINING");return;
       }
       assert.throws(()=>{
         db.prepare(`UPDATE fleet_rotate_operation SET state='SUCCEEDED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
         db.exec("COMMIT");
       });
       db.exec("ROLLBACK");
     }
     assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
     })();
     if(probe)probe.finish(variant==="capture"?["DRAIN","RETIREMENT","WORKSPACE_CAPTURE"]:
       variant==="whole-success"?["DRAIN","RETIREMENT","STARTUP_BATCH","STARTUP_ROUTE","WORKSPACE_RESTORE"]:
       variant==="orphan-removed"?["DRAIN","RETIREMENT","STARTUP_BATCH","STARTUP_ROUTE","PREPARED_CLEANUP","STARTUP_ORPHAN_RECOVERY"]:
       ["DRAIN","RETIREMENT","STARTUP_BATCH","STARTUP_ROUTE","WORKSPACE_RESTORE","RESTORE_RECOVERY","PREPARED_CLEANUP"]);
     await checkCleanupDiscovery(t,h,driver,variant);
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });

}
