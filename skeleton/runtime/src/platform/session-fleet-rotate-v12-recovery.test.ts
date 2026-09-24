/** Real retained ROTATE graph and frozen A-local restore. No operational recovery API. */
import assert from "node:assert/strict";
import test from "node:test";
import { createHash,randomUUID } from "node:crypto";
import { createFleetRotateGraphForTestV12 } from "./session-fleet-rotate-v12-test-support.ts";
import { TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
type Row=Record<string,string|number|bigint|Uint8Array|null>;
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["whole","input-matrix","result-only","recovery-only","live-takeover","marker-forgery","unmarked-restore","stale-terminal","cas-rollback","superseded-only","second-recovery-prefix","second-recovery","replace-prior-id","replace-prior-rowid"] as const)
 test(`${driver}: retained ROTATE recovery ${variant}`,async t=>{
  const h=await createFleetRotateGraphForTestV12(t,driver);
  const {db,all,clockInsert:insert,op,claim,preflight,c,S,C,scope,batchId,routeId,instanceId,digest}=h;
  try{
   db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET state='FAILED',completed_at_ms=${NOW} WHERE preflight_id=?`).run(preflight);
   const originalOp=all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!;
   const originalClaim=all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!;
   assert.equal(originalOp.recovery_executor_epoch,null);
   assert.equal(originalOp.terminal_recovery_executor_epoch,null);
   const history=all("SELECT * FROM fleet_rotate_child_ref ORDER BY step_ordinal");
   const sessions=all("SELECT * FROM platform_session_execution"),routes=all("SELECT * FROM route_generations");
   const result=Buffer.from(JSON.stringify({failure:{code:"RECOVERY_RECONCILED_FAILURE",phase:"RECOVERY"},operation_id:op,request_digest:digest,
    routes:[{agent_id:S.agent_id,config_version:Number(C.config_version),configuration_digest:C.configuration_digest,container_id:"f".repeat(64),generation:1,image_digest:"a".repeat(64),ordinal:0,org_id:S.org_id,resolved_bundle_digest:C.resolved_bundle_digest,route_id:routeId,sandbox_instance_id:instanceId,session_id:S.session_id}],
    schema_version:2,scope:{batch_id:batchId,scope_epoch:1,scope_id:scope,state:"ACTIVE"},status:"FAILED"}));
   const finish=()=>db.prepare(`UPDATE fleet_rotate_operation SET state='FAILED',terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`).run(result,createHash("sha256").update(result).digest("hex"),op);
   const mark=()=>db.prepare(`UPDATE fleet_rotate_operation SET recovery_eligible_cause='DEPLOYMENT_RESTORED',recovery_eligible_at_ms=${NOW} WHERE operation_id=?`).run(op);
   if(variant==="marker-forgery"){assert.throws(mark,/illegal rotate recovery eligibility transition/u);return;}
   if(variant!=="live-takeover"){
    db.exec("BEGIN IMMEDIATE");
    insert("local_workspace_restore_operations",{restore_operation_id:randomUUID(),service_principal_id:c.servicePrincipalId,trace_id:"rotate-offline-restore",reason:"private SQL restore receipt",canonical_backup_root:"/test/backup",canonical_target_root:"/test/restored",canonical_fleet_spec_path:"/test/fleet.json",limits_digest:"sha256:"+"a".repeat(64),immutable_input_digest:"sha256:"+"b".repeat(64),expected_deployment_epoch:1,claimed_deployment_epoch:2,created_at_ms:0},{created_at_ms:NOW});
    if(variant!=="unmarked-restore")mark();
    db.exec("COMMIT");
    assert.equal(all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch,2n);
    assert.equal(all("SELECT executor_deployment_epoch FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.executor_deployment_epoch,1n);
    assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claim]),[originalClaim]);
    assert.deepEqual(all("SELECT * FROM fleet_rotate_child_ref ORDER BY step_ordinal"),history);
   }
   assert.ok(Number(originalOp.executor_lease_deadline_at_ms)>Number(all(`SELECT ${NOW} AS now`)[0]!.now),"this test requires a still-live source lease, never accidental timeout");
   if(variant==="stale-terminal"){assert.throws(finish,/rotate completion requires/u);return;}
   const source=all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!;
   const recovery=randomUUID(),epoch=variant==="live-takeover"?1:2;
   const row:Row={recovery_operation_id:recovery,rotate_operation_id:op,service_principal_id:c.servicePrincipalId,trace_id:"rotate-restored-recovery",reason:"explicit restored eligibility",expected_request_digest:digest,
    expected_scope_claim_id:claim,expected_scope_claim_epoch:2,expected_scope_id:scope,expected_scope_claim_kind:"ROTATE",expected_scope_claim_shape:"ROTATE_ACTIVE",
    expected_recovery_eligible_cause:source.recovery_eligible_cause!,expected_recovery_eligible_at_ms:source.recovery_eligible_at_ms!,
    claimed_executor_epoch:2,claimed_executor_deployment_epoch:epoch,claimed_executor_lease_owner_id:"recovered-owner",claimed_executor_lease_verifier:Buffer.alloc(32,7),claimed_executor_lease_deadline_at_ms:0,
    claimed_scope_claim_owner_epoch:2,claimed_scope_claim_owner_deployment_epoch:epoch,claimed_scope_claim_lease_owner_id:"recovered-owner",claimed_scope_claim_lease_verifier:Buffer.alloc(32,8),claimed_scope_claim_lease_deadline_at_ms:0,
    immutable_input_digest:"d".repeat(64),state:"CLAIMED",created_at_ms:0};
   for(const field of ["epoch","deployment_epoch","lease_owner_id","lease_verifier","lease_deadline_at_ms"]){
    row["expected_executor_"+field]=source["executor_"+field]!;
    const claimField=field==="epoch"?"owner_epoch":field==="deployment_epoch"?"owner_deployment_epoch":field;
    row["expected_scope_claim_"+claimField]=originalClaim[claimField]!;
   }
   const birth=()=>insert("fleet_rotate_recovery",row,{created_at_ms:NOW,claimed_executor_lease_deadline_at_ms:NOW+"+60000",claimed_scope_claim_lease_deadline_at_ms:NOW+"+60000"});
   if(variant==="input-matrix"){
    const snapshot=()=>[all("SELECT * FROM fleet_rotate_operation"),all("SELECT * FROM fleet_scope_command_claim"),all("SELECT * FROM fleet_rotate_recovery")];
    const before=snapshot();
    const refuse=(mutant:Row,label:string)=>{
      db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>{insert("fleet_rotate_recovery",mutant,{created_at_ms:NOW,claimed_executor_lease_deadline_at_ms:NOW+"+60000",claimed_scope_claim_lease_deadline_at_ms:NOW+"+60000"});db.exec("COMMIT");},
       /CHECK constraint|NOT NULL constraint|cannot store|snapshot mismatch|FOREIGN KEY constraint/u,label);
      assert.equal("isTransaction" in db?db.isTransaction:db.inTransaction,true,label);
      assert.deepEqual(snapshot(),before,label);db.exec("ROLLBACK");
    };
    for(const column of ["expected_executor_lease_verifier","expected_scope_claim_lease_verifier","claimed_executor_lease_verifier","claimed_scope_claim_lease_verifier"])
      for(const invalid of [null,"x".repeat(32),Buffer.alloc(0),Buffer.alloc(31),Buffer.alloc(33)])refuse({...row,[column]:invalid},column);
    refuse({...row,expected_scope_claim_lease_verifier:row.expected_executor_lease_verifier!},"equal expected verifier pair");
    refuse({...row,claimed_scope_claim_lease_verifier:row.claimed_executor_lease_verifier!},"equal claimed verifier pair");
    for(const [column,value]of Object.entries(row).filter(([column])=>column.startsWith("expected_")&&column!=="expected_recovery_eligible_cause")){
      const changed=value instanceof Uint8Array?Buffer.alloc(32,99):typeof value==="bigint"?value+1n:typeof value==="number"?value+1:typeof value==="string"?value+"-foreign":1;
      refuse({...row,[column]:changed},"independent source snapshot: "+column);
    }
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
   }
   if(variant==="live-takeover"||variant==="unmarked-restore"){
    assert.throws(birth,/rotate recovery snapshot mismatch/u);assert.deepEqual(all("SELECT * FROM fleet_rotate_recovery"),[]);return;
   }
   if(variant==="cas-rollback"){
    // Fault only: retain all real owners and fail the second write of the existing dual-owner trigger.
    db.exec("CREATE TEMP TRIGGER test_rotate_second_cas_fault BEFORE UPDATE OF owner_epoch ON main.fleet_scope_command_claim WHEN NEW.owner_epoch=2 BEGIN SELECT RAISE(ABORT,'injected second CAS fault'); END");
    assert.throws(birth,/injected second CAS fault/u);
    assert.deepEqual(all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op]),[source]);
    assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claim]),[originalClaim]);
    assert.deepEqual(all("SELECT * FROM fleet_rotate_recovery"),[]);
    db.exec("DROP TRIGGER test_rotate_second_cas_fault");
   }
   birth();
   for(const [table,columns] of [
    ["fleet_rotate_operation",["recovery_executor_epoch","terminal_recovery_executor_epoch"]],
    ["fleet_rotate_recovery",["eligible_executor_epoch","pending_executor_epoch","completed_executor_epoch"]],
   ] as const){
    const metadata=all(`PRAGMA table_xinfo(${table})`);
    for(const column of columns){
     assert.equal(metadata.find(x=>x.name===column)?.hidden,2n);
     assert.throws(()=>db.exec(`UPDATE ${table} SET ${column}=NULL`),/generated column/u);
    }
   }
   assert.deepEqual(all("SELECT eligible_executor_epoch,pending_executor_epoch,completed_executor_epoch FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery]).map(row=>({...row})),[
    {eligible_executor_epoch:2n,pending_executor_epoch:2n,completed_executor_epoch:null},
   ]);
   assert.throws(()=>db.prepare("UPDATE OR REPLACE fleet_rotate_recovery SET rowid=rowid+1000 WHERE recovery_operation_id=?").run(recovery),/illegal rotate recovery transition/u);
   assert.equal(all("SELECT executor_epoch FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.executor_epoch,2n);
   assert.equal(all("SELECT owner_deployment_epoch FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.owner_deployment_epoch,2n);
   assert.equal(all("SELECT recovery_eligible_cause FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.recovery_eligible_cause,null);
   if(variant==="superseded-only"){
    db.exec("BEGIN IMMEDIATE");
    assert.throws(()=>{db.prepare(`UPDATE fleet_rotate_recovery SET state='SUPERSEDED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);db.exec("COMMIT");});
    db.exec("ROLLBACK");return;
   }
   if(variant==="second-recovery"||variant==="second-recovery-prefix"||variant.startsWith("replace-prior-")){
    db.exec("BEGIN IMMEDIATE");
    insert("local_workspace_restore_operations",{restore_operation_id:randomUUID(),service_principal_id:c.servicePrincipalId,trace_id:"second-rotate-restore",reason:"private second restore receipt",canonical_backup_root:"/test/backup2",canonical_target_root:"/test/restored2",canonical_fleet_spec_path:"/test/fleet.json",limits_digest:"sha256:"+"a".repeat(64),immutable_input_digest:"sha256:"+"b".repeat(64),expected_deployment_epoch:2,claimed_deployment_epoch:3,created_at_ms:0},{created_at_ms:NOW});mark();db.exec("COMMIT");
    const secondId=randomUUID(),secondSource=all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!;
    const secondClaim=all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!;
    const next:Row={...row,recovery_operation_id:secondId,claimed_executor_epoch:3,claimed_executor_deployment_epoch:3,claimed_scope_claim_owner_epoch:3,claimed_scope_claim_owner_deployment_epoch:3,
      expected_recovery_eligible_cause:secondSource.recovery_eligible_cause!,expected_recovery_eligible_at_ms:secondSource.recovery_eligible_at_ms!};
    for(const field of ["epoch","deployment_epoch","lease_owner_id","lease_verifier","lease_deadline_at_ms"]){
      next["expected_executor_"+field]=secondSource["executor_"+field]!;
      const claimField=field==="epoch"?"owner_epoch":field==="deployment_epoch"?"owner_deployment_epoch":field;
      next["expected_scope_claim_"+claimField]=secondClaim[claimField]!;
    }
    if(variant.startsWith("replace-prior-")){
      const prior=all("SELECT rowid AS physical_id,* FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery]);
      if(variant==="replace-prior-id")next.recovery_operation_id=recovery;
      else next.rowid=prior[0]!.physical_id!;
      const clocks:Record<string,string>={created_at_ms:NOW,claimed_executor_lease_deadline_at_ms:NOW+"+60000",claimed_scope_claim_lease_deadline_at_ms:NOW+"+60000"};
      const cols=Object.keys(next);
      db.exec("PRAGMA recursive_triggers=OFF");db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>{
        db.prepare(`INSERT OR REPLACE INTO fleet_rotate_recovery (${cols.join(",")}) VALUES (${cols.map(k=>clocks[k]??"?").join(",")})`).run(...cols.filter(k=>!clocks[k]).map(k=>next[k]!));
        db.exec("COMMIT");
      });
      db.exec("ROLLBACK");db.exec("PRAGMA recursive_triggers=ON");
      assert.deepEqual(all("SELECT rowid AS physical_id,* FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery]),prior);
      assert.deepEqual(all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op]),[secondSource]);return;
    }
    db.exec("BEGIN IMMEDIATE");
    insert("fleet_rotate_recovery",next,{created_at_ms:NOW,claimed_executor_lease_deadline_at_ms:NOW+"+60000",claimed_scope_claim_lease_deadline_at_ms:NOW+"+60000"});
    if(variant==="second-recovery-prefix"){
      assert.throws(()=>db.exec("COMMIT"));db.exec("ROLLBACK");
      assert.deepEqual(all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?",[op]),[secondSource]);
      assert.equal(all("SELECT state FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery])[0]!.state,"CLAIMED");return;
    }
    db.prepare(`UPDATE fleet_rotate_recovery SET state='SUPERSEDED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    db.exec("BEGIN IMMEDIATE");finish();
    db.prepare(`UPDATE fleet_rotate_recovery SET state='COMPLETED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(secondId);
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    assert.equal(all("SELECT executor_epoch FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.executor_epoch,3n);
    assert.equal(all("SELECT state FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery])[0]!.state,"SUPERSEDED");
    assert.deepEqual(all("SELECT eligible_executor_epoch,pending_executor_epoch,completed_executor_epoch FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery]).map(row=>({...row})),[
     {eligible_executor_epoch:null,pending_executor_epoch:null,completed_executor_epoch:null},
    ]);
    assert.deepEqual(all("SELECT recovery_executor_epoch,terminal_recovery_executor_epoch FROM fleet_rotate_operation WHERE operation_id=?",[op]).map(row=>({...row})),[
     {recovery_executor_epoch:3n,terminal_recovery_executor_epoch:3n},
    ]);
    assert.deepEqual(all("SELECT * FROM fleet_rotate_child_ref ORDER BY step_ordinal"),history);return;
   }
   const complete=()=>db.prepare(`UPDATE fleet_rotate_recovery SET state='COMPLETED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
   db.exec("BEGIN IMMEDIATE");
   if(variant==="result-only"||variant==="recovery-only"){
    assert.throws(()=>{if(variant==="result-only")finish();else complete();db.exec("COMMIT");});
    db.exec("ROLLBACK");
    assert.equal(all("SELECT state FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.state,"RUNNING");
    assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RUNNING");
    assert.equal(all("SELECT state FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery])[0]!.state,"CLAIMED");
   }else{
    finish();complete();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[claim])[0]!.state,"RELEASED");
    assert.equal(all("SELECT state FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery])[0]!.state,"COMPLETED");
    assert.deepEqual(all("SELECT eligible_executor_epoch,pending_executor_epoch,completed_executor_epoch FROM fleet_rotate_recovery WHERE recovery_operation_id=?",[recovery]).map(row=>({...row})),[
     {eligible_executor_epoch:2n,pending_executor_epoch:null,completed_executor_epoch:2n},
    ]);
   }
   assert.deepEqual(all("SELECT * FROM platform_session_execution"),sessions);
   assert.deepEqual(all("SELECT * FROM route_generations"),routes);
   assert.deepEqual(all("SELECT * FROM fleet_rotate_child_ref ORDER BY step_ordinal"),history);
   assert.equal(all("SELECT created_deployment_epoch FROM fleet_rotate_operation WHERE operation_id=?",[op])[0]!.created_deployment_epoch,1n);
   assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
  }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
