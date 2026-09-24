/** Two genuine B1 Sessions in one Fleet batch; private SQL schedules, not Stage-9 workflow APIs. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { prepareFleetStartupOwnerV12 } from "./session-claim-purpose-v12-capture-test-support.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest, type DeploymentBindingV4ProductMember } from "../deployment-binding-v4.ts";
import { createALocalDatabasePublicationPort } from "../deployment-binding-v4-authority.ts";

type Row=Record<string,string|number|bigint|Uint8Array|null>;
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const uuid=(c:string)=>c.repeat(8)+"-"+c.repeat(4)+"-4"+c.repeat(3)+"-8"+c.repeat(3)+"-"+c.repeat(12);
const scope="f".repeat(32),claimId=uuid("a"),batchId=uuid("c");
for(const driver of ["node:sqlite","better-sqlite3"] as const)
  for(const variant of ["complete","one-missing-startup","cross-session-startup","one-unhealthy","partial-member-activation",
    "fault-after-first-member","fault-after-second-member","fault-after-batch","fault-after-claim-release",
    "commit-after-first-member","commit-after-second-member","commit-after-batch","commit-after-scope"] as const)
  test(driver+": two-Session Fleet batch "+variant,async t=>{
    const h=await createRealSessionGraphV12(t,driver,1,2),{db,all,insert,c,image}=h;
    try{
      assert.equal(h.sessions.length,2);assert.equal(new Set(h.sessions.map(s=>s.S.session_id)).size,2);
      assert.equal(new Set(h.sessions.map(s=>s.S.agent_id)).size,1);
      assert.equal(all("SELECT * FROM web_session_bindings").length,2);
      const members:readonly DeploymentBindingV4ProductMember[]=h.sessions.map(({S,C},i)=>({...S,agent_key:"agent-a",
        session_key:"session-"+i,slot_id:"slot-"+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),
        configuration_digest:`sha256:${C.configuration_digest}`,resolved_bundle_digest:`sha256:${C.resolved_bundle_digest}`,
        daemon_port:4100+i,web_port:5100+i}));
      const binding=createCanonicalBindingV4({configured_image_reference:image,daemon_container_port:9090,document_version:4,
        fleet_owner:scope,full_image_identity:`sha256:${"a".repeat(64)}`,immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members,scope_id:scope});
      const port=createALocalDatabasePublicationPort({exec(sql){db.exec(sql);},close(){db.close();},prepare(sql){const q=db.prepare(sql);return{run(...v){return q.run(...v);},get(...v){return q.get(...v) as Record<string,unknown>|undefined;},all(...v){return q.all(...v) as Record<string,unknown>[];}};}});
      assert.equal(port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},
        attribution:{servicePrincipalId:c.servicePrincipalId,traceId:"multi-member-graph",reason:"real-parent-test"}}).outcome,"PUBLISHED");
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes,binding.envelopeBytes);
      insert("route_scopes",{scope_id:scope,scope_kind:"FLEET",org_id:null,agent_id:null,session_id:null,epoch:0,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1,created_at_ms:0,updated_at_ms:0});
      const tables=["platform_session_execution","route_scopes","fleet_scope_command_claim","fleet_scope_lifecycle_child_ref","route_generations","route_batches","prepared_route_startups","mutations","workspace_operations","platform_claim_restore_mutation_purposes","platform_claim_startup_mutation_purposes"];
      const snapshot=()=>tables.map(table=>all("SELECT * FROM "+table));
      const before=snapshot();db.exec("BEGIN IMMEDIATE");
      db.prepare("UPDATE route_scopes SET next_command_claim_epoch=2 WHERE scope_id=?").run(scope);
      const claim:Row={claim_id:claimId,scope_id:scope,claim_epoch:1,kind:"UP",claim_shape:"UP_FROM_IDLE",command_id:uuid("b"),immutable_request_digest:"c".repeat(64),accepted_scope_state:"IDLE",accepted_scope_epoch:0,accepted_batch_id:null,no_lifecycle_child_mode:null,initial_child_ordinal:1,initial_child_kind:"STARTUP_BATCH",initial_child_authority_id:batchId,created_deployment_epoch:1,owner_epoch:1,owner_deployment_epoch:1,close_turn_admission:1,close_non_lifecycle_admin_admission:1,lease_owner_id:"owner",lease_verifier:Buffer.alloc(32,1),lease_deadline_at_ms:0,state:"RUNNING",release_reason:null,created_at_ms:0,released_at_ms:null};
      const columns=Object.keys(claim),clockColumns=["created_at_ms","lease_deadline_at_ms"];
      db.prepare("INSERT INTO fleet_scope_command_claim ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="created_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+"+60000":"?").join(",")+")").run(...columns.filter(k=>!clockColumns.includes(k)).map(k=>claim[k]!));
      const time=all("SELECT "+NOW+" AS now")[0]!.now!;
      assert.equal(typeof time,"bigint");assert.ok(typeof time==="bigint");
      db.prepare("UPDATE route_scopes SET epoch=1,state='PREPARING',current_batch_id=?,updated_at_ms="+NOW+" WHERE scope_id=?").run(batchId,scope);
      insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claimId,scope_claim_epoch:1,scope_id:scope,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",child_ordinal:1,child_kind:"STARTUP_BATCH",child_authority_id:batchId,rotate_operation_id:null,batch_id:batchId,drain_id:null,created_at_ms:time});
      const rows=h.sessions.map(({S,C},i)=>{
        const routeId=uuid(i===0?"d":"8"),instanceId=uuid(i===0?"e":"9");
      const route:Row={...S,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,binding_member_ordinal:0,deployment_epoch:1,sandbox_profile_id:null,sandbox_profile_digest:null,host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"test-endpoint",activation_secret_hash:Buffer.alloc(32,2),state:"PREPARED",fleet_source_lifecycle_state:"NEW",fleet_source_cwd:"/workspace",fleet_source_agent_env_json:"{}",created_at_ms:time,published_at_ms:null,retired_at_ms:null};
      const startup:Row={...S,...C,route_id:routeId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,generation:1,sandbox_instance_id:instanceId,deployment_epoch:1,phase:"INTENDED",bootstrap_mount_source:"/test/bootstrap/"+routeId,bootstrap_mount_destination:"/rig-token",bootstrap_mount_rw:1,skills_mount_source:"/test/skills",skills_mount_destination:"/skills-src",skills_mount_rw:0,workspace_mount_source:"/test/workspace/"+routeId,workspace_mount_destination:"/sessions/one",workspace_mount_rw:1,workspace_manifest_id:null,workspace_revision:0,container_name:"test-"+routeId,container_id:null,image_digest:"a".repeat(64),sandbox_profile_id:null,sandbox_profile_digest:null,label_set_digest:"1".repeat(64),label_set_json:"{}",mount_set_digest:"2".repeat(64),host_ip:"127.0.0.1",host_port:4100,guest_port:9090,transport:"tcp://127.0.0.1:4100",health_policy_ttl_ms:60000,immutable_input_digest:"3".repeat(64),created_at_ms:time,updated_at_ms:time};
        route.batch_member_ordinal=i;route.binding_member_ordinal=i;route.endpoint_ref="test-endpoint-"+i;
        startup.batch_member_ordinal=i;startup.host_port=4100+i;startup.transport="tcp://127.0.0.1:"+(4100+i);
        return{S,routeId,route,startup};
      });
      for(const {S,routeId,route} of rows){
        insert("route_generations",route);
        db.prepare("UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=2,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id);
      }
      const batch:Row={batch_id:batchId,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_kind:"FLEET",declared_member_count:1,org_id:null,agent_id:null,session_id:null,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",prepare_expires_at_ms:BigInt(time)+60000n,route_ttl_ms:60000,created_at_ms:time,activated_at_ms:null,scope_claim_id:claimId,scope_claim_epoch:1,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",scope_claim_child_ordinal:1,scope_claim_child_kind:"STARTUP_BATCH"};
      batch.declared_member_count=2;insert("route_batches",batch);
      for(const [i,{startup}] of rows.entries()){
        if(i===1&&variant==="one-missing-startup")continue;
        if(i===1&&variant==="cross-session-startup"){
          assert.throws(()=>insert("prepared_route_startups",{...startup,...rows[0]!.S}),/startup birth source|FOREIGN KEY/u);
          db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
        }
        insert("prepared_route_startups",startup);
      }
      if(variant==="one-missing-startup"){
        assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
        db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
      }
      assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
      const owners=rows.map(({routeId})=>prepareFleetStartupOwnerV12(h,routeId));
      db.exec("BEGIN IMMEDIATE");
      for(const [i,{routeId}] of rows.entries())
        db.prepare("UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms="+NOW+",allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),"+NOW+"+health_policy_ttl_ms),updated_at_ms="+NOW+" WHERE route_id=?").run(String(i+1).repeat(64),"a".repeat(64),routeId);
      db.exec("COMMIT");db.exec("BEGIN IMMEDIATE");
      for(const [i,{routeId}] of rows.entries()){
        if(i===1&&variant==="one-unhealthy")continue;
        db.prepare("UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms="+NOW+",health_binding_digest=?,health_authenticated=1,health_observation_json=?,health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms="+NOW+" WHERE route_id=?").run("b".repeat(64),"{}","c".repeat(64),routeId);
        owners[i]!.finishInCurrentTransaction();
      }
      db.exec("COMMIT");const ready=snapshot();db.exec("BEGIN IMMEDIATE");
      const fault=new Error("injected two-member activation failure");
      const checkpoint=(point:string)=>{
        if(variant===point)throw fault;
        if(variant==="commit-"+point.replace("fault-","")){
          assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);throw fault;
        }
      };
      const activateBatch=()=>db.prepare("UPDATE route_batches SET state='ACTIVE',activated_at_ms="+NOW+" WHERE batch_id=?").run(batchId);
      try{
        for(const [i,{S,routeId}] of rows.entries()){
          const activateRoute=()=>db.prepare("UPDATE route_generations SET state='ACTIVE',published_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          if(i===1&&variant==="one-unhealthy"){
            assert.throws(activateRoute,/route activation requires/u);throw fault;
          }
          activateRoute();
          db.prepare("UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<="+NOW+" THEN "+NOW+" ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<="+NOW+" THEN (SELECT w.mutation_id FROM workspace_operations w WHERE w.org_id IS platform_session_execution.org_id AND w.agent_id IS platform_session_execution.agent_id AND w.session_id IS platform_session_execution.session_id AND w.target_route_id IS platform_session_execution.prepared_route_id AND w.kind='RESTORE' AND w.state='SUCCEEDED') ELSE workspace_last_use_mutation_id END,lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id);
          db.prepare("UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          if(i===0&&variant==="partial-member-activation"){
            assert.throws(activateBatch,/Fleet selected preparation cannot lose its batch blocker/u);throw fault;
          }
          checkpoint(i===0?"fault-after-first-member":"fault-after-second-member");
        }
        activateBatch();checkpoint("fault-after-batch");
        db.prepare("UPDATE route_scopes SET state='ACTIVE',updated_at_ms="+NOW+" WHERE scope_id=?").run(scope);
        checkpoint("fault-after-scope");
        db.prepare("UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms="+NOW+" WHERE claim_id=?").run(claimId);
        checkpoint("fault-after-claim-release");assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
      }catch(error){if(error!==fault)throw error;db.exec("ROLLBACK");assert.deepEqual(snapshot(),ready);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;}
      const reopened=driver==="node:sqlite"?new DatabaseSync(h.databasePath,{readOnly:true}):new BetterSqlite(h.databasePath,{readonly:true,fileMustExist:true});
      try{
        assert.deepEqual(reopened.prepare("PRAGMA foreign_key_check").all(),[]);
        const actual=reopened.prepare("SELECT p.session_id,g.batch_member_ordinal,s.phase FROM platform_session_execution p JOIN route_generations g ON g.route_id=p.current_route_id AND g.org_id=p.org_id AND g.agent_id=p.agent_id AND g.session_id=p.session_id AND g.generation=p.current_generation JOIN prepared_route_startups s ON s.route_id=g.route_id AND s.session_id=p.session_id WHERE p.lifecycle_state='HOT' AND g.state='ACTIVE' ORDER BY g.batch_member_ordinal").all();
        assert.deepEqual(actual.map(row=>{assert.ok(typeof row==="object"&&row!==null);return{...row};}),rows.map(({S},i)=>({session_id:S.session_id,batch_member_ordinal:i,phase:"ACTIVE"})));
        assert.equal((reopened.prepare("SELECT count(*) n FROM fleet_scope_command_claim WHERE state='RELEASED'").get() as {n:number}).n,1);
      }finally{reopened.close();}
    }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
  });
