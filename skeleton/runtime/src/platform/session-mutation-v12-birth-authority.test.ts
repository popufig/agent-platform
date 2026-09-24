/** Real ordinary Admin birth graph; no operational Admin API or completed purpose-XOR credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

type Row=Record<string,string|number|bigint|Uint8Array|null>;
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const mutationId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",otherId="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
  for(const variant of ["complete","missing-owner","wrong-owner","wrong-version","wrong-lifecycle","wrong-deployment",
    "wrong-transcript-version","wrong-transcript-head","wrong-workspace-version","wrong-workspace-manifest","wrong-admission"] as const)
  test(driver+": real Admin birth authority "+variant,async t=>{
    const {db,all,insert,S,C,c}=await createRealSessionGraphV12(t,driver);
    try{
      const before=all("SELECT * FROM platform_session_execution");
      db.exec("BEGIN IMMEDIATE");
      if(variant!=="missing-owner")
        db.prepare("UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(variant==="wrong-owner"?otherId:mutationId,variant==="wrong-admission"?"DRAINING":"OPEN",S.org_id,S.agent_id,S.session_id);
      if(!["missing-owner","wrong-owner","wrong-admission"].includes(variant))
        insert("platform_ordinary_admin_mutation_purposes",{...S,...C,admin_operation_id:mutationId,purpose:"COMPACTION",
          admission_deployment_epoch:1,expected_lifecycle_state:"NEW",expected_row_version:1,expected_previous_reconciliation_id:null,
          route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null,
          target_config_version:null,target_configuration_digest:null,target_resolved_bundle_digest:null});
      const row:Row={...S,...C,mutation_storage_row_id:1,turn_id:mutationId,kind:"ADMIN",purpose:"COMPACTION",
        lease_verifier:Buffer.alloc(32,1),admission_deployment_epoch:1,service_principal_id:c.servicePrincipalId,actor_assertion_id:null,
        trace_id:"real-admin-birth",model_profile_digest:null,route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null,
        expected_lifecycle_state:"NEW",expected_row_version:variant==="missing-owner"?0:1,expected_previous_reconciliation_id:null,
        scope_claim_id:null,scope_claim_epoch:null,scope_claim_scope_id:null,scope_claim_child_ordinal:null,
        ingress_source_application_id:null,ingress_source_installation_id:null,ingress_source_conversation_id:null,ingress_source_event_id:null,ingress_digest:null,
        status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:null,transcript_base_version:0,
        workspace_base_manifest_id:null,workspace_base_version:0,next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null};
      if(variant==="wrong-version")row.expected_row_version=2;
      if(variant==="wrong-lifecycle")row.expected_lifecycle_state="COLD";
      if(variant==="wrong-deployment")row.admission_deployment_epoch=2;
      if(variant==="wrong-transcript-version")row.transcript_base_version=1;
      if(variant==="wrong-transcript-head")row.transcript_base_head=otherId;
      if(variant==="wrong-workspace-version")row.workspace_base_version=1;
      if(variant==="wrong-workspace-manifest")row.workspace_base_manifest_id=otherId;
      const columns=Object.keys(row),clock=["started_at_ms","lease_deadline_at_ms"];
      const birth=()=>db.prepare("INSERT INTO mutations ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="started_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+"+60000":"?").join(",")+")").run(...columns.filter(k=>!clock.includes(k)).map(k=>row[k]!));
      if(variant!=="complete"){
        assert.throws(birth,/mutation birth requires its exact current Session authority/u);
        db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM platform_session_execution"),before);
        assert.deepEqual(all("SELECT * FROM mutations"),[]);assert.deepEqual(all("SELECT * FROM platform_ordinary_admin_mutation_purposes"),[]);
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
      }
      birth();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
      assert.equal(all("SELECT current_admin_operation_id FROM platform_session_execution")[0]!.current_admin_operation_id,mutationId);
      assert.equal(all("SELECT * FROM mutations WHERE status='RUNNING' AND kind='ADMIN' AND purpose='COMPACTION'").length,1);
      assert.equal(all("SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[mutationId]).length,1);
    }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
  });
