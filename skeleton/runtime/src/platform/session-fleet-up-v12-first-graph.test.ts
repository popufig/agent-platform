/** Real first Fleet UP graph only; no Docker effect, lifecycle API or completed publisher credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { setTimeout as pause } from "node:timers/promises";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { prepareFleetStartupOwnerV12 } from "./session-claim-purpose-v12-capture-test-support.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest, type DeploymentBindingV4ProductMember } from "../deployment-binding-v4.ts";
import { createALocalDatabasePublicationPort } from "../deployment-binding-v4-authority.ts";

type Row = Record<string, string | number | bigint | Uint8Array | null>;
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const uuid = (c: string) => c.repeat(8)+"-"+c.repeat(4)+"-4"+c.repeat(3)+"-8"+c.repeat(3)+"-"+c.repeat(12);
const scope = "f".repeat(32), claimId = uuid("a"), batchId = uuid("c"), routeId = uuid("d"), instanceId = uuid("e");

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const variant of ["complete", "missing-startup", "wrong-startup-ordinal",
    "generation-ahead", "generation-skipped-reuse", "safe-generation-gap",
    "prepared-counter-not-consumed", "prepared-route-failed", "pointer-current-before-route-active",
    "current-route-retired", "current-route-failed", "current-route-reprepared", "current-route-draining",
    "wrong-deployment", "stale-config", "missing-claim", "wrong-up-child", "expired-before-route", "expired-before-batch",
    "activation-complete", "route-early-active", "batch-early-active", "scope-early-active", "startup-early-active",
    "activation-fault-after-route", "activation-fault-after-session", "activation-fault-after-startup",
    "activation-fault-after-batch", "activation-fault-after-scope", "activation-fault-after-claim-release",
    "activation-commit-prefix-route", "activation-commit-prefix-session", "activation-commit-prefix-startup",
    "activation-commit-prefix-batch", "activation-commit-prefix-scope",
    "allocation-forged-time", "allocation-forged-deadline", "health-after-deadline", "startup-wrong-image", "startup-wrong-workspace",
    "fault-after-claim", "fault-after-ref", "fault-after-route", "fault-after-batch", "fault-after-startup"] as const) test(driver+": first UP graph "+variant, async t => {
    const h=await createRealSessionGraphV12(t,driver,variant==="stale-config"?2:1),{db,all,insert,S,c,image}=h;
    try {
      const C=variant==="stale-config"?all("SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version=1",[S.org_id,S.agent_id])[0]!:h.C;
      if(variant==="stale-config"){
        assert.equal(Number(C.config_version),1);assert.equal(Number(h.C.config_version),2);
        assert.notEqual(C.configuration_digest,h.C.configuration_digest);
        assert.equal(all("SELECT * FROM platform_agent_config_versions WHERE org_id=? AND agent_id=?",[S.org_id,S.agent_id]).length,2);
      }
      const members: readonly DeploymentBindingV4ProductMember[]=[{...S,agent_key:"agent-a",session_key:"session-0",slot_id:"slot-0",slot_ordinal:0,assets:[],config_version:Number(C.config_version),configuration_digest:`sha256:${C.configuration_digest}`,resolved_bundle_digest:`sha256:${C.resolved_bundle_digest}`,daemon_port:4100,web_port:5100}];
      const binding=createCanonicalBindingV4({configured_image_reference:image,daemon_container_port:9090,document_version:4,fleet_owner:scope,full_image_identity:`sha256:${"a".repeat(64)}`,immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members,scope_id:scope});
      const port=createALocalDatabasePublicationPort({exec(sql){db.exec(sql);},close(){db.close();},prepare(sql){const q=db.prepare(sql);return{run(...values){return q.run(...values);},get(...values){return q.get(...values) as Record<string,unknown>|undefined;},all(...values){return q.all(...values) as Record<string,unknown>[];}};}});
      const publication=port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},attribution:{servicePrincipalId:c.servicePrincipalId,traceId:"fleet-graph",reason:"real-parent-test"}});
      assert.equal(publication.outcome,"PUBLISHED");assert.equal(publication.activePointer.publicationEpoch,1);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes,binding.envelopeBytes);
      insert("route_scopes",{scope_id:scope,scope_kind:"FLEET",org_id:null,agent_id:null,session_id:null,epoch:0,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1,created_at_ms:0,updated_at_ms:0});
      const before=all("SELECT * FROM platform_session_execution");
      const scopesBefore=all("SELECT * FROM route_scopes ORDER BY scope_id"),authorityBefore=all("SELECT * FROM platform_authority_state");
      const injected=new Error("injected first-graph failure");
      function checkpoint(point:string){if(variant===point)throw injected;}
      function rollbackAndCheck(){
        db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM platform_session_execution"),before);
        assert.deepEqual(all("SELECT * FROM route_scopes ORDER BY scope_id"),scopesBefore);
        assert.deepEqual(all("SELECT * FROM platform_authority_state"),authorityBefore);
        for(const table of ["fleet_scope_command_claim","fleet_scope_lifecycle_child_ref","route_generations","route_batches","prepared_route_startups"])
          assert.deepEqual(all("SELECT * FROM "+table),[],table+" rollback");
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
      }
      try {
      db.exec("BEGIN IMMEDIATE");
      const generation=variant==="safe-generation-gap"?5:1;
      if(variant==="safe-generation-gap"||variant==="generation-skipped-reuse")
        db.prepare("UPDATE platform_session_execution SET next_generation=5,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(S.org_id,S.agent_id,S.session_id);
      db.prepare("UPDATE route_scopes SET next_command_claim_epoch=2 WHERE scope_id=?").run(scope);
      const claim:Row={claim_id:claimId,scope_id:scope,claim_epoch:1,kind:"UP",claim_shape:"UP_FROM_IDLE",command_id:uuid("b"),immutable_request_digest:"c".repeat(64),accepted_scope_state:"IDLE",accepted_scope_epoch:0,accepted_batch_id:null,no_lifecycle_child_mode:null,initial_child_ordinal:1,initial_child_kind:"STARTUP_BATCH",initial_child_authority_id:batchId,created_deployment_epoch:1,owner_epoch:1,owner_deployment_epoch:1,close_turn_admission:1,close_non_lifecycle_admin_admission:1,lease_owner_id:"owner",lease_verifier:Buffer.alloc(32,1),lease_deadline_at_ms:0,state:"RUNNING",release_reason:null,created_at_ms:0,released_at_ms:null};
      const columns=Object.keys(claim),clockColumns=["created_at_ms","lease_deadline_at_ms"];
      if(variant==="wrong-up-child")claim.initial_child_authority_id=uuid("9");
      if(variant!=="missing-claim")db.prepare("INSERT INTO fleet_scope_command_claim ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="created_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+(variant.startsWith("expired-")?"+500":"+60000"):"?").join(",")+")").run(...columns.filter(k=>!clockColumns.includes(k)).map(k=>claim[k]!));
      const time=all("SELECT "+NOW+" AS now")[0]!.now!;
      assert.ok(typeof time === "bigint");
      async function expireClaim(){
        const deadline=all("SELECT lease_deadline_at_ms FROM fleet_scope_command_claim")[0]!.lease_deadline_at_ms!;
        assert.ok(typeof deadline==="bigint");
        for(let i=0;i<200;i++){
          if((all("SELECT "+NOW+" AS now")[0]!.now as bigint)>=deadline)return;
          await pause(5);
        }
        assert.fail("database clock did not reach the claim deadline");
      }
      checkpoint("fault-after-claim");
      db.prepare("UPDATE route_scopes SET epoch=1,state='PREPARING',current_batch_id=?,updated_at_ms="+NOW+" WHERE scope_id=? AND state='IDLE' AND epoch=0").run(batchId,scope);
      if(variant!=="missing-claim")insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claimId,scope_claim_epoch:1,scope_id:scope,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",child_ordinal:1,child_kind:"STARTUP_BATCH",child_authority_id:batchId,rotate_operation_id:null,batch_id:batchId,drain_id:null,created_at_ms:time});
      checkpoint("fault-after-ref");
      const route:Row={...S,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,binding_member_ordinal:0,deployment_epoch:1,sandbox_profile_id:null,sandbox_profile_digest:null,host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"test-endpoint",activation_secret_hash:Buffer.alloc(32,2),state:"PREPARED",fleet_source_lifecycle_state:"NEW",fleet_source_cwd:"/workspace",fleet_source_agent_env_json:"{}",created_at_ms:time,published_at_ms:null,retired_at_ms:null};
      route.generation=variant==="generation-ahead"?2:generation;
      if(variant==="generation-ahead"||variant==="generation-skipped-reuse"){
        assert.throws(()=>insert("route_generations",route),/route birth requires the current Session generation allocation/u);
        rollbackAndCheck();return;
      }
      if(variant==="wrong-deployment")route.deployment_epoch=2;
      if(variant==="expired-before-route")await expireClaim();
      if(["wrong-deployment","stale-config","missing-claim","wrong-up-child","expired-before-route"].includes(variant)){
        assert.throws(()=>insert("route_generations",route),
          variant==="wrong-deployment"||variant==="stale-config"?/route birth requires current product C and deployment/u:/Fleet route requires a current claim for this batch/u);
        rollbackAndCheck();return;
      }
      insert("route_generations",route);
      if(variant==="prepared-counter-not-consumed"){
        assert.throws(()=>db.prepare("UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id),/prepared pointer requires its allocated PREPARED route/u);
        rollbackAndCheck();return;
      }
      db.prepare("UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,generation+1,S.org_id,S.agent_id,S.session_id);
      checkpoint("fault-after-route");
      const batch:Row={batch_id:batchId,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_kind:"FLEET",declared_member_count:1,org_id:null,agent_id:null,session_id:null,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",prepare_expires_at_ms:BigInt(time)+60000n,route_ttl_ms:60000,created_at_ms:time,activated_at_ms:null,scope_claim_id:claimId,scope_claim_epoch:1,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",scope_claim_child_ordinal:1,scope_claim_child_kind:"STARTUP_BATCH"};
      if(variant==="expired-before-batch"){
        await expireClaim();
        assert.throws(()=>insert("route_batches",batch),/Fleet batch requires a current exact claim/u);
        rollbackAndCheck();return;
      }
      insert("route_batches",batch);
      checkpoint("fault-after-batch");
      const startup:Row={...S,...C,route_id:routeId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,generation:1,sandbox_instance_id:instanceId,deployment_epoch:1,phase:"INTENDED",bootstrap_mount_source:"/test/bootstrap/"+routeId,bootstrap_mount_destination:"/rig-token",bootstrap_mount_rw:1,skills_mount_source:"/test/skills",skills_mount_destination:"/skills-src",skills_mount_rw:0,workspace_mount_source:"/test/workspace/"+routeId,workspace_mount_destination:"/sessions/one",workspace_mount_rw:1,workspace_manifest_id:null,workspace_revision:0,container_name:"test-"+routeId,container_id:null,image_digest:"a".repeat(64),sandbox_profile_id:null,sandbox_profile_digest:null,label_set_digest:"1".repeat(64),label_set_json:"{}",mount_set_digest:"2".repeat(64),host_ip:"127.0.0.1",host_port:4100,guest_port:9090,transport:"tcp://127.0.0.1:4100",health_policy_ttl_ms:60000,immutable_input_digest:"3".repeat(64),created_at_ms:time,updated_at_ms:time};
      startup.generation=generation;
      if(variant==="wrong-startup-ordinal") {
        startup.batch_member_ordinal=1;
        assert.throws(()=>insert("prepared_route_startups",startup),/FOREIGN KEY constraint failed/u,"startup must match its route ordinal");
        rollbackAndCheck();return;
      }
      if(variant==="health-after-deadline")startup.health_policy_ttl_ms=500;
      if(variant==="startup-wrong-image"||variant==="startup-wrong-workspace"){
        if(variant==="startup-wrong-image")startup.image_digest="b".repeat(64);
        else startup.workspace_manifest_id=uuid("1");
        assert.throws(()=>insert("prepared_route_startups",startup),/startup birth source is not current and exact/u);
        rollbackAndCheck();return;
      }
      if(variant!=="missing-startup")insert("prepared_route_startups",startup);
      checkpoint("fault-after-startup");
      if(variant==="missing-startup") {
        assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,"UP must not commit without its complete initial INTENDED member set");
        rollbackAndCheck();
      } else {
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
        assert.equal(all("SELECT * FROM prepared_route_startups WHERE phase='INTENDED'").length,1);
        assert.equal(all("SELECT * FROM fleet_scope_command_claim WHERE state='RUNNING'").length,1);
        assert.equal(all("SELECT * FROM route_batches WHERE state='PREPARED'").length,1);
        assert.equal(all("SELECT * FROM route_generations WHERE state='PREPARED'").length,1);
        if(variant==="safe-generation-gap"){
          assert.equal(all("SELECT generation FROM route_generations")[0]!.generation,5n);
          assert.equal(all("SELECT next_generation FROM platform_session_execution")[0]!.next_generation,6n);
        }
        assert.deepEqual(all("SELECT current_route_id,current_generation FROM platform_session_execution").map(row=>({...row})),[{current_route_id:null,current_generation:null}]);
        if(variant==="prepared-route-failed"){
          const beforeRoute=all("SELECT * FROM route_generations"),beforeExecution=all("SELECT * FROM platform_session_execution");
          db.exec("BEGIN IMMEDIATE");
          assert.throws(()=>db.prepare("UPDATE route_generations SET state='FAILED' WHERE route_id=?").run(routeId),/selected route cannot lose its live state/u);
          db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM route_generations"),beforeRoute);
          assert.deepEqual(all("SELECT * FROM platform_session_execution"),beforeExecution);return;
        }
        if(variant.startsWith("activation-")||variant.startsWith("current-route-")||["pointer-current-before-route-active","route-early-active","batch-early-active","scope-early-active","startup-early-active","allocation-forged-time","allocation-forged-deadline","health-after-deadline"].includes(variant)){
          const owner=prepareFleetStartupOwnerV12(h,routeId);
          const tables=["route_scopes","route_batches","route_generations","prepared_route_startups","platform_session_execution","fleet_scope_command_claim","mutations","workspace_operations","platform_claim_restore_mutation_purposes","platform_claim_startup_mutation_purposes"];
          const snapshot=()=>tables.map(table=>all("SELECT * FROM "+table));
          const beforeProgress=snapshot();
          db.exec("BEGIN IMMEDIATE");
          const routeActive=()=>db.prepare("UPDATE route_generations SET state='ACTIVE',published_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          const batchActive=()=>db.prepare("UPDATE route_batches SET state='ACTIVE',activated_at_ms="+NOW+" WHERE batch_id=?").run(batchId);
          const scopeActive=()=>db.prepare("UPDATE route_scopes SET state='ACTIVE',updated_at_ms="+NOW+" WHERE scope_id=?").run(scope);
          if(["route-early-active","batch-early-active","scope-early-active"].includes(variant)){
            assert.throws(variant==="route-early-active"?routeActive:variant==="batch-early-active"?batchActive:scopeActive,
              variant==="batch-early-active"?/Fleet selected preparation cannot lose its batch blocker/u:/activation requires/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),beforeProgress);return;
          }
          const observed=variant==="allocation-forged-time"?"0":NOW;
          const deadline=variant==="allocation-forged-deadline"?NOW+"+120000":
            "min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),"+observed+"+health_policy_ttl_ms)";
          const allocate=()=>db.prepare("UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms="+observed+",allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms="+deadline+",updated_at_ms="+NOW+" WHERE route_id=?").run("f".repeat(64),"a".repeat(64),routeId);
          if(variant.startsWith("allocation-forged")){
            assert.throws(allocate,/allocation requires the database clock and bounded deadline/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),beforeProgress);return;
          }
          allocate();db.exec("COMMIT");
          if(variant==="health-after-deadline"){
            const healthDeadline=all("SELECT health_deadline_at_ms FROM prepared_route_startups")[0]!.health_deadline_at_ms as bigint;
            let expired=false;
            for(let i=0;i<200;i++){
              if((all("SELECT "+NOW+" AS now")[0]!.now as bigint)>healthDeadline){expired=true;break;}
              await pause(5);
            }
            assert.ok(expired,"authority database time must pass the Health deadline");
          }
          const healthSnapshot=snapshot();db.exec("BEGIN IMMEDIATE");
          const healthTime=variant==="health-after-deadline"?"health_deadline_at_ms":NOW;
          const health=()=>db.prepare("UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms="+healthTime+",health_binding_digest=?,health_authenticated=1,health_observation_json=?,health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms="+NOW+" WHERE route_id=?").run("b".repeat(64),"{}","c".repeat(64),routeId);
          if(variant==="health-after-deadline"){
            assert.throws(health,/Health recording must precede its durable deadline/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthSnapshot);return;
          }
          health();owner.finishInCurrentTransaction();db.exec("COMMIT");
          const healthySnapshot=snapshot();db.exec("BEGIN IMMEDIATE");
          const startupActive=()=>db.prepare("UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          if(variant==="startup-early-active"){
            assert.throws(startupActive,/startup activation requires its active route and Session pointer/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);return;
          }
          const selectCurrent=()=>db.prepare("UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<="+NOW+" THEN "+NOW+" ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<="+NOW+" THEN (SELECT w.mutation_id FROM workspace_operations w WHERE w.org_id IS platform_session_execution.org_id AND w.agent_id IS platform_session_execution.agent_id AND w.session_id IS platform_session_execution.session_id AND w.target_route_id IS platform_session_execution.prepared_route_id AND w.kind='RESTORE' AND w.state='SUCCEEDED') ELSE workspace_last_use_mutation_id END,lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id);
          if(variant==="pointer-current-before-route-active"){
            assert.throws(selectCurrent,/current pointer requires its live exact route/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);return;
          }
          const activationFault=new Error("injected activation failure");
          function activationCheckpoint(point:string){
            if(variant===point)throw activationFault;
            if(variant==="activation-commit-prefix-"+point.replace("activation-fault-after-","")){
              assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
              throw activationFault;
            }
          }
          try {
          routeActive();activationCheckpoint("activation-fault-after-route");
          selectCurrent();
          activationCheckpoint("activation-fault-after-session");
          startupActive();activationCheckpoint("activation-fault-after-startup");
          batchActive();activationCheckpoint("activation-fault-after-batch");
          scopeActive();activationCheckpoint("activation-fault-after-scope");
          db.prepare("UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms="+NOW+" WHERE claim_id=? AND state='RUNNING'").run(claimId);
          activationCheckpoint("activation-fault-after-claim-release");
          assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
          } catch(error) {
            if(error!==activationFault)throw error;
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);
            assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
          }
          assert.equal(all("SELECT * FROM route_scopes WHERE scope_id=? AND state='ACTIVE'",[scope]).length,1);
          assert.equal(all("SELECT * FROM route_batches WHERE state='ACTIVE'").length,1);
          assert.equal(all("SELECT * FROM route_generations WHERE state='ACTIVE'").length,1);
          assert.equal(all("SELECT * FROM prepared_route_startups WHERE phase='ACTIVE'").length,1);
          assert.equal(all("SELECT * FROM platform_session_execution WHERE lifecycle_state='HOT' AND current_route_id=?",[routeId]).length,1);
          assert.equal(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=? AND state='RELEASED' AND release_reason='CHILD_TERMINAL'",[claimId]).length,1);
          if(variant.startsWith("current-route-")){
            const activeSnapshot=snapshot();db.exec("BEGIN IMMEDIATE");
            const state=variant==="current-route-retired"?"RETIRED":variant==="current-route-failed"?"FAILED":variant==="current-route-reprepared"?"PREPARED":"DRAINING";
            const change=()=>db.prepare("UPDATE route_generations SET state=? WHERE route_id=?").run(state,routeId);
            if(variant==="current-route-draining"){
              change();
              db.prepare("UPDATE platform_session_execution SET next_generation=next_generation+1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(S.org_id,S.agent_id,S.session_id);
              assert.equal(all("SELECT * FROM route_generations WHERE state='DRAINING'").length,1);
              assert.equal(all("SELECT current_route_id FROM platform_session_execution")[0]!.current_route_id,routeId);
            }else assert.throws(change,/selected route cannot lose its live state/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),activeSnapshot);
          }
          return;
        }
        const reopened=driver==="node:sqlite"?new DatabaseSync(h.databasePath,{readOnly:true}):new BetterSqlite(h.databasePath,{readonly:true,fileMustExist:true});
        try {
          assert.deepEqual(reopened.prepare("PRAGMA foreign_key_check").all(),[]);
          assert.equal((reopened.prepare("SELECT count(*) AS n FROM route_generations AS r JOIN prepared_route_startups AS s USING(route_id) WHERE r.state='PREPARED' AND s.phase='INTENDED'").get() as {n:number}).n,1);
          assert.equal((reopened.prepare("SELECT count(*) AS n FROM fleet_scope_lifecycle_child_ref").get() as {n:number}).n,1);
        } finally {reopened.close();}
      }
      } catch(error) {if(error!==injected)throw error;rollbackAndCheck();}
    } finally { if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close(); }
  });
}
