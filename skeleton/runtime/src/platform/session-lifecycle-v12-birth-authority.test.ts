/** Exact current source snapshots, not merely FK-valid parents. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {createLazyIntentGraphForTestV12,createLazyRecoveryGraphForTestV12} from './session-lifecycle-v12-real-parent-test-support.ts';
import {advanceRetirementEpochForTestV12,waitForDatabaseLeaseExpiryForTestV12,completeOrdinaryRetirementForTestV12} from './session-local-retirement-v12-recovery-test-support.ts';
import {createRealSessionGraphV12} from './session-authority-v12-real-session-test-support.ts';
import {insertInteractionClockRow,INTERACTION_TEST_NOW as NOW} from './session-interaction-v12-real-parent-test-support.ts';

for(const driver of ['node:sqlite','better-sqlite3'] as const){
  for(const variant of ['stable-source-control','parentless-restore'] as const)
  test(`${driver}: ordinary startup ${variant}`,async t=>{
    const h=await createRealSessionGraphV12(t,driver),{db,all,insert,S,C}=h;
    try {
      const before=all('SELECT * FROM platform_session_execution');
      assert.equal(before[0]!.lifecycle_state,'NEW');
      assert.equal(before[0]!.current_admin_operation_id,null);
      assert.equal(all('SELECT * FROM mutations').length,0);
      assert.equal(all('SELECT * FROM route_generations').length,0);
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
      if(variant==='stable-source-control')return;
      const adminId=randomUUID();
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',
        row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
        .run(adminId,...Object.values(S));
      const p=all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
      insert('platform_ordinary_admin_mutation_purposes',{...S,...C,admin_operation_id:adminId,purpose:'RESTORE',
        admission_deployment_epoch:1,expected_lifecycle_state:'NEW',expected_row_version:p.row_version!,
        expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,route_id:null,generation:null,
        sandbox_instance_id:null,route_deployment_epoch:null});
      // A real ordinary purpose parent is not the dedicated startup graph. The assertion
      // spans actual M INSERT and COMMIT; no missing-table/loader error is accepted.
      assert.throws(()=>{
        insertInteractionClockRow(h,'mutations',{...S,...C,mutation_storage_row_id:1,turn_id:adminId,
          kind:'ADMIN',purpose:'RESTORE',lease_verifier:Buffer.alloc(32,11),admission_deployment_epoch:1,
          service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,trace_id:'ordinary-startup-parent-test',
          model_profile_digest:null,route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null,
          expected_lifecycle_state:'NEW',expected_row_version:p.row_version!,
          expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,status:'RUNNING',phase:'EXCLUSIVE',
          lease_deadline_at_ms:0,transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,
          workspace_base_manifest_id:p.workspace_manifest_id!,workspace_base_version:p.workspace_version!,next_sequence:1,
          committed_context_digest:null,started_at_ms:0,ended_at_ms:null},
          {started_at_ms:NOW,lease_deadline_at_ms:NOW+'+60000'});
        db.exec('COMMIT');
      },/ordinary startup requires its exact Session-local intent/u);
      if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
      assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
    } finally {
      if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
      db.close();
    }
  });
}

for(const driver of ['node:sqlite','better-sqlite3'] as const){
  for(const variant of ['source-state','source-version','cwd','environment','born-attached'] as const)
  test(`${driver}: lazy birth refuses ${variant} substitution before the valid graph`,async t=>{
    const h=await createLazyIntentGraphForTestV12(t,driver,(source,attempt)=>{
      const row={...source};
      if(variant==='source-state')row.source_lifecycle_state='EXPIRED';
      if(variant==='source-version'){row.source_row_version=100;row.restoring_row_version=101;}
      if(variant==='cwd')row.source_cwd='/workspace/substitute';
      if(variant==='environment')row.source_agent_env_json='{"X":"1"}';
      if(variant==='born-attached'){row.state='ATTACHED';row.terminal_at_ms=Date.now();}
      assert.throws(()=>attempt(row),/lazy birth/iu);
    });
    h.db.close();
  });
  for(const variant of ['unselected-id','wrong-version','future-owner','born-completed'] as const)
  test(`${driver}: lazy recovery birth refuses ${variant} substitution before the valid graph`,async t=>{
    const h=await createLazyRecoveryGraphForTestV12(t,driver,(source,attempt)=>{
      const row={...source};
      if(variant==='unselected-id')row.recovery_operation_id=randomUUID();
      if(variant==='wrong-version')row.expected_restoring_row_version=100;
      if(variant==='future-owner')row.owner_epoch=2;
      if(variant==='born-completed'){row.state='COMPLETED';row.outcome='RECOVERED_SOURCE';row.completed_at_ms=Date.now();}
      assert.throws(()=>attempt(row),/lazy recovery birth/iu);
    });
    h.db.close();
  });
}

type OrdinaryStartupValueV12 = string | number | bigint | Uint8Array | null;
for(const driver of ['node:sqlite','better-sqlite3'] as const){
  for(const variant of ["recovery-admit-block-generation","recovery-admit-block-batch","recovery-admit-block-scope","recovery-admit-block-result","recovery-admit-stale-running-restored","recovery-admit-wrong-recovery-epoch","recovery-admit-wrong-abandoned","recovery-admit-wrong-expiry","recovery-admit-repeat-restored","recovery-admit-cleanup-observed","recovery-admit-cleanup-complete","recovery-admit-cleanup-reuse","recovery-admit-cleanup-late-repeat-wrong-container","recovery-admit-cleanup-late-repeat-forgotten","recovery-admit-cleanup-late-repeat-absent","recovery-admit-cleanup-late-history-control","recovery-admit-cleanup-late-history-conflict","recovery-admit-cleanup-late-history-same-control","recovery-admit-cleanup-late-history-same-conflict","recovery-admit-cleanup-late-repeat-observed","recovery-admit-cleanup-late-reuse-control","recovery-admit-cleanup-late-reuse-conflict","recovery-admit-cleanup-late-cross-control","recovery-admit-cleanup-late-cross-conflict","recovery-admit-cleanup-late-prepared-conflict","recovery-admit-cleanup-allocated","recovery-admit-cleanup-healthy","recovery-admit-cleanup-late-container","recovery-admit-cleanup-repeat-entry","recovery-admit-cleanup-repeat-observed","recovery-admit-cleanup-repeat-restored","recovery-admit-cleanup-expired-observation","recovery-admit-cleanup-stale-entry","recovery-admit-cleanup-stale-observation","recovery-admit-cleanup-stale-result","recovery-admit-cleanup-stale-mutation","recovery-admit-cleanup-stale-release","recovery-admit-cleanup-wrong-container","recovery-admit-cleanup-wrong-workspace","recovery-admit-cleanup-wrong-bootstrap","recovery-admit-cleanup-wrong-staging","recovery-admit-cleanup-wrong-image","recovery-admit-cleanup-wrong-labels","recovery-admit-cleanup-wrong-mounts","recovery-admit-cleanup-wrong-running","recovery-admit-cleanup-wrong-residue","recovery-admit-cleanup-wrong-digest","recovery-admit-cleanup-wrong-clock","recovery-admit-cleanup-no-source","recovery-admit-cleanup-no-generation","recovery-admit-cleanup-no-prepared","recovery-admit-cleanup-no-batch","recovery-admit-cleanup-no-scope","recovery-admit-cleanup-no-startup","recovery-admit-cleanup-no-recovery","recovery-admit-cleanup-no-mutation","recovery-admit-cleanup-no-release","recovery-admit-cleanup-context","recovery-admit-cleanup-post-context","recovery-admit-cleanup-entry-no-batch","recovery-admit-cleanup-entry-no-prepared","recovery-admit-cleanup-entry-no-recovery","recovery-admit-cleanup-no-observation","recovery-admit-cleanup-retained","recovery-admit-cleanup-entry","recovery-admit-block-scope-release","recovery-admit-running","recovery-admit-succeeded","recovery-admit-failed","recovery-admit-allocated","recovery-admit-healthy","recovery-admit-restored","recovery-admit-repeat","recovery-admit-omit-abandon","recovery-admit-omit-workspace","recovery-admit-omit-purpose","recovery-admit-omit-record","recovery-admit-omit-selector","recovery-admit-omit-root","recovery-admit-wrong-session","recovery-admit-wrong-source","recovery-admit-wrong-workspace","recovery-admit-wrong-phase","recovery-admit-wrong-epoch","recovery-admit-wrong-reason","recovery-admit-wrong-previous","recovery-admit-wrong-id","recovery-admit-wrong-input","recovery-admit-wrong-root","recovery-admit-retained","recovery-admit-block-commit","recovery-admit-block-clear","recovery-admit-block-context","recovery-admit-block-activation","recovery-admit-block-original-result",'recovery-prefix-running','recovery-prefix-succeeded','recovery-prefix-failed','activation-complete',"activation-no-generation","activation-no-pse","activation-no-startup","activation-no-batch","activation-no-scope","activation-no-result","activation-no-mutation","activation-no-release","activation-context","activation-stale-result","activation-stale-mutation","activation-post-context",'complete-new','restore-succeeded','allocated-control','stale-restore','stale-allocation','reject-unowned-context','reject-owner-clear','reject-early-commit','retained','wrong-uuid','wrong-session','wrong-workspace','wrong-context','wrong-epoch','wrong-profile','wrong-state','wrong-purpose',
    'input-nul','context-nul','wrong-root-trace','omit-generation','omit-batch','omit-prepared-startup','omit-workspace','omit-scope','omit-pse',
    'cold-history-source','cold-startup-success','cold-startup-recovery','cold-startup-repeated-recovery','cold-double-cycle',
    'replace-startup-success','replace-startup-recovery','replace-current-retirement','replace-stale-workspace','replace-foreign-retirement','replace-wrong-purpose',
    'replace-compute-loss-empty','replace-compute-loss-durable','replace-failed-capture'] as const)
  test(`${driver}: ordinary startup complete admission ${variant}`,async t=>{
    const h=await createRealSessionGraphV12(t,driver,1,2),{db,all,insert}=h;
    const run=async (variant:string,containerId="c".repeat(64),sessionIndex=0,retirementId:string|null=null):Promise<void>=>{
    const startupPurpose=retirementId===null?"RESTORE":"ROUTE_REPLACE";
    const {S,C}=h.sessions[sessionIndex]!;
    const storageId=Number(all('SELECT coalesce(max(mutation_storage_row_id),0)+1 AS id FROM mutations')[0]!.id);
    const hostPort=4100+storageId;
    const adminId=randomUUID(),startupId=randomUUID(),batchId=randomUUID(),routeId=randomUUID(),instanceId=randomUUID(),restoreId=randomUUID();
    const integer=(x:OrdinaryStartupValueV12|undefined)=>{assert.ok(typeof x==='number'||typeof x==='bigint');return BigInt(x);};
    try {
      const before=all('SELECT * FROM platform_session_execution');
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(adminId,...Object.values(S));
      const p=all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
      const scope=all('SELECT * FROM route_scopes WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
      const scopeId=String(scope.scope_id),epoch=integer(scope.epoch)+1n,generation=integer(p.next_generation);
      insert('platform_ordinary_admin_mutation_purposes',{...S,...C,admin_operation_id:adminId,purpose:startupPurpose,admission_deployment_epoch:1,
        target_config_version:retirementId===null?null:C.config_version,target_configuration_digest:retirementId===null?null:C.configuration_digest,
        target_resolved_bundle_digest:retirementId===null?null:C.resolved_bundle_digest,
        expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
        route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null});
      const common={...S,...C,scope_kind:'SESSION_LAZY',batch_kind:'SESSION_ADMIN',scope_id:scopeId,scope_epoch:epoch,batch_id:batchId,
        batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,session_admin_startup_id:startupId};
      const intent:Record<string,OrdinaryStartupValueV12>={...S,...C,startup_id:startupId,admin_operation_id:adminId,purpose:startupPurpose,retirement_id:retirementId,
        source_lifecycle_state:p.lifecycle_state!,source_row_version:p.row_version!,restoring_row_version:integer(p.row_version)+1n,
        source_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,source_workspace_version:p.workspace_version!,source_workspace_manifest_id:p.workspace_manifest_id!,
        source_transcript_version:p.transcript_version!,source_transcript_head:p.committed_transcript_head!,source_cwd:p.cwd!,source_agent_env_json:p.agent_env_json!,
        source_context_digest:'5'.repeat(64),sandbox_profile_id:h.sandbox.sandboxProfileId,sandbox_profile_digest:h.sandbox.sandboxProfileDigest,
        base_image_digest:h.sandbox.baseImageDigest,deployment_epoch:1,scope_kind:'SESSION_LAZY',scope_id:scopeId,scope_epoch:epoch,
        batch_kind:'SESSION_ADMIN',batch_id:batchId,declared_member_count:1,batch_member_ordinal:0,route_id:routeId,generation,sandbox_instance_id:instanceId,
        workspace_restore_operation_id:restoreId,service_principal_id:h.c.servicePrincipalId,trace_id:'ordinary-startup',immutable_input_digest:'6'.repeat(64),
        state:'INTENDED',created_at_ms:0,updated_at_ms:0};
      if(variant==='wrong-uuid')intent.startup_id='invalid-uuid';
      if(variant==='wrong-session')intent.session_id=h.sessions[1]!.S.session_id;
      if(variant==='wrong-workspace')intent.source_workspace_version=99;
      if(variant==='wrong-context')intent.source_cwd='/workspace/foreign';
      if(variant==='wrong-epoch')intent.deployment_epoch=2;
      if(variant==='wrong-profile')intent.sandbox_profile_digest='a'.repeat(64);
      if(variant==='wrong-state')intent.state='ACTIVE';
      if(variant==='wrong-purpose')intent.purpose='ROUTE_REPLACE';
      if(variant==='input-nul')intent.immutable_input_digest='a\0'+'a'.repeat(62);
      if(variant==='context-nul')intent.source_context_digest='a\0'+'a'.repeat(62);
      const birth=()=>insertInteractionClockRow(h,'platform_session_route_startups',intent,{created_at_ms:NOW,updated_at_ms:NOW});
      if((variant.startsWith('wrong-')&&variant!=='wrong-root-trace')||variant.endsWith('-nul')){
        assert.throws(birth,variant.endsWith('-nul')||variant==='wrong-uuid'?/CHECK constraint failed/u:/Session-local startup birth requires its exact pending ordinary owner and stable source/u);
        db.exec('ROLLBACK');assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);return;
      }
      birth();
      const attempt=()=>{
        insertInteractionClockRow(h,'mutations',{...S,...C,mutation_storage_row_id:storageId,turn_id:adminId,kind:'ADMIN',purpose:startupPurpose,
          lease_verifier:Buffer.alloc(32,11),admission_deployment_epoch:1,service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,
          trace_id:variant==='wrong-root-trace'?'foreign':'ordinary-startup',model_profile_digest:null,route_id:null,generation:null,sandbox_instance_id:null,
          route_deployment_epoch:null,expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,
          expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,status:'RUNNING',phase:'EXCLUSIVE',lease_deadline_at_ms:0,
          transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,workspace_base_manifest_id:p.workspace_manifest_id!,
          workspace_base_version:p.workspace_version!,next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null},
          {started_at_ms:NOW,lease_deadline_at_ms:NOW+'+60000'});
        const time=all('SELECT '+NOW+' AS now')[0]!.now!;
    if(variant!=="omit-generation") insert("route_generations",{...common,route_id:routeId,generation,sandbox_instance_id:instanceId,
      binding_id:null,binding_digest:null,binding_publication_epoch:null,binding_member_ordinal:null,deployment_epoch:1,
      sandbox_profile_id:h.sandbox.sandboxProfileId,sandbox_profile_digest:h.sandbox.sandboxProfileDigest,
      host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"ordinary-test-"+routeId,activation_secret_hash:Buffer.alloc(32,2),
      state:"PREPARED",fleet_source_lifecycle_state:null,fleet_source_cwd:null,fleet_source_agent_env_json:null,
      created_at_ms:time,published_at_ms:null,retired_at_ms:null});
    if(variant!=="omit-batch") insert("route_batches",{...S,batch_id:batchId,scope_id:scopeId,scope_kind:"SESSION_LAZY",scope_epoch:epoch,
      batch_kind:"SESSION_ADMIN",declared_member_count:1,session_lazy_startup_id:null,session_admin_startup_id:startupId,failed_recovery_operation_id:null,
      binding_id:null,binding_digest:null,binding_publication_epoch:null,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",
      prepare_expires_at_ms:integer(time)+60000n,route_ttl_ms:60000,created_at_ms:time,activated_at_ms:null,
      scope_claim_id:null,scope_claim_epoch:null,scope_claim_kind:null,scope_claim_shape:null,scope_claim_child_ordinal:null,scope_claim_child_kind:null});
    if(variant!=="omit-prepared-startup") insert("prepared_route_startups",{...common,route_id:routeId,generation,sandbox_instance_id:instanceId,deployment_epoch:1,
      phase:"INTENDED",bootstrap_mount_source:"/test/bootstrap/"+routeId,bootstrap_mount_destination:"/rig-token",bootstrap_mount_rw:1,
      skills_mount_source:"/test/skills",skills_mount_destination:"/skills-src",skills_mount_rw:0,
      workspace_mount_source:"/test/lazy-workspace/"+routeId,workspace_mount_destination:"/sessions/one",workspace_mount_rw:1,
      workspace_manifest_id:p.workspace_manifest_id!,workspace_revision:p.workspace_version!,container_name:"test-"+routeId,
      container_id:null,image_digest:h.sandbox.baseImageDigest,sandbox_profile_id:h.sandbox.sandboxProfileId,
      sandbox_profile_digest:h.sandbox.sandboxProfileDigest,label_set_digest:"1".repeat(64),label_set_json:"{}",mount_set_digest:"2".repeat(64),
      host_ip:"127.0.0.1",host_port:hostPort,guest_port:9090,transport:"tcp://127.0.0.1:"+hostPort,health_policy_ttl_ms:60000,
      immutable_input_digest:"3".repeat(64),created_at_ms:time,updated_at_ms:time});
    if(variant!=="omit-workspace") insertInteractionClockRow(h,"workspace_operations",{...common,operation_id:restoreId,mutation_id:adminId,kind:"RESTORE",state:"RUNNING",
      expected_manifest_id:p.workspace_manifest_id!,expected_workspace_revision:p.workspace_version!,principal_kind:"SERVICE",
      principal_id:h.c.servicePrincipalId,trace_id:"ordinary-startup",target_route_id:routeId,
      restore_destination_root:"/test/lazy-workspace/"+routeId,restore_staging_root:"/test/staging/"+restoreId,
      route_generation:generation,sandbox_instance_id:instanceId,startup_deployment_epoch:1,immutable_input_digest:"4".repeat(64),started_at_ms:0},{started_at_ms:NOW});

        if(variant!=='omit-scope')db.prepare(`UPDATE route_scopes SET epoch=?,state='PREPARING',current_batch_id=?,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(epoch,batchId,scopeId);
        if(variant!=='omit-pse')db.prepare(`UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=?,row_version=row_version+1,
          updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(routeId,generation+1n,...Object.values(S));
        db.exec('COMMIT');
      };
      if(variant.startsWith("recovery-admit-")||variant==='allocated-conflict'||["recovery-admit-block-generation","recovery-admit-block-batch","recovery-admit-block-scope","recovery-admit-block-result","recovery-admit-stale-running-restored","recovery-admit-wrong-recovery-epoch","recovery-admit-wrong-abandoned","recovery-admit-wrong-expiry","recovery-admit-repeat-restored","recovery-admit-cleanup-observed","recovery-admit-cleanup-complete","recovery-admit-cleanup-reuse","recovery-admit-cleanup-late-repeat-wrong-container","recovery-admit-cleanup-late-repeat-forgotten","recovery-admit-cleanup-late-repeat-absent","recovery-admit-cleanup-late-history-control","recovery-admit-cleanup-late-history-conflict","recovery-admit-cleanup-late-history-same-control","recovery-admit-cleanup-late-history-same-conflict","recovery-admit-cleanup-late-repeat-observed","recovery-admit-cleanup-late-reuse-control","recovery-admit-cleanup-late-reuse-conflict","recovery-admit-cleanup-late-cross-control","recovery-admit-cleanup-late-cross-conflict","recovery-admit-cleanup-late-prepared-conflict","recovery-admit-cleanup-allocated","recovery-admit-cleanup-healthy","recovery-admit-cleanup-late-container","recovery-admit-cleanup-repeat-entry","recovery-admit-cleanup-repeat-observed","recovery-admit-cleanup-repeat-restored","recovery-admit-cleanup-expired-observation","recovery-admit-cleanup-stale-entry","recovery-admit-cleanup-stale-observation","recovery-admit-cleanup-stale-result","recovery-admit-cleanup-stale-mutation","recovery-admit-cleanup-stale-release","recovery-admit-cleanup-wrong-container","recovery-admit-cleanup-wrong-workspace","recovery-admit-cleanup-wrong-bootstrap","recovery-admit-cleanup-wrong-staging","recovery-admit-cleanup-wrong-image","recovery-admit-cleanup-wrong-labels","recovery-admit-cleanup-wrong-mounts","recovery-admit-cleanup-wrong-running","recovery-admit-cleanup-wrong-residue","recovery-admit-cleanup-wrong-digest","recovery-admit-cleanup-wrong-clock","recovery-admit-cleanup-no-source","recovery-admit-cleanup-no-generation","recovery-admit-cleanup-no-prepared","recovery-admit-cleanup-no-batch","recovery-admit-cleanup-no-scope","recovery-admit-cleanup-no-startup","recovery-admit-cleanup-no-recovery","recovery-admit-cleanup-no-mutation","recovery-admit-cleanup-no-release","recovery-admit-cleanup-context","recovery-admit-cleanup-post-context","recovery-admit-cleanup-entry-no-batch","recovery-admit-cleanup-entry-no-prepared","recovery-admit-cleanup-entry-no-recovery","recovery-admit-cleanup-no-observation","recovery-admit-cleanup-retained","recovery-admit-cleanup-entry","recovery-admit-block-scope-release","recovery-admit-running","recovery-admit-succeeded","recovery-admit-failed","recovery-admit-allocated","recovery-admit-healthy","recovery-admit-restored","recovery-admit-repeat","recovery-admit-omit-abandon","recovery-admit-omit-workspace","recovery-admit-omit-purpose","recovery-admit-omit-record","recovery-admit-omit-selector","recovery-admit-omit-root","recovery-admit-wrong-session","recovery-admit-wrong-source","recovery-admit-wrong-workspace","recovery-admit-wrong-phase","recovery-admit-wrong-epoch","recovery-admit-wrong-reason","recovery-admit-wrong-previous","recovery-admit-wrong-id","recovery-admit-wrong-input","recovery-admit-wrong-root","recovery-admit-retained","recovery-admit-block-commit","recovery-admit-block-clear","recovery-admit-block-context","recovery-admit-block-activation","recovery-admit-block-original-result",'recovery-prefix-running','recovery-prefix-succeeded','recovery-prefix-failed','activation-complete',"activation-no-generation","activation-no-pse","activation-no-startup","activation-no-batch","activation-no-scope","activation-no-result","activation-no-mutation","activation-no-release","activation-context","activation-stale-result","activation-stale-mutation","activation-post-context",'complete-new','restore-succeeded','allocated-control','stale-restore','stale-allocation','reject-unowned-context','reject-owner-clear','reject-early-commit','retained'].includes(variant)){
        attempt();assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
        const result=all('SELECT * FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!;
        assert.equal(result.lifecycle_state,'RESTORING');assert.equal(result.prepared_route_id,routeId);
        assert.equal(result.current_admin_operation_id,adminId);assert.equal(result.current_turn_id,null);
        assert.equal(all('SELECT kind FROM workspace_operations WHERE operation_id=?',[restoreId])[0]!.kind,'RESTORE');
        assert.equal(all('SELECT batch_kind FROM route_batches WHERE batch_id=?',[batchId])[0]!.batch_kind,'SESSION_ADMIN');
        const restore=()=>db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreId);
        const allocate=()=>db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},
          allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`)
          .run(containerId,'d'.repeat(64),routeId);
        if(variant.startsWith('recovery-admit-')){
          const kind=variant.slice('recovery-admit-'.length);
          if(['succeeded','allocated','healthy','restored','repeat','retained','block-activation','block-original-result','cleanup-allocated','cleanup-healthy','cleanup-wrong-container'].includes(kind))restore();
          if(kind==='failed')db.prepare(`UPDATE workspace_operations SET state='FAILED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreId);
          if(['allocated','healthy','cleanup-allocated','cleanup-healthy','cleanup-wrong-container'].includes(kind))allocate();
          if(kind==='healthy'||kind==='cleanup-healthy')db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,
            health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`)
            .run('b'.repeat(64),'c'.repeat(64),routeId);
          if(kind==='restored'||kind==='stale-running-restored')advanceRetirementEpochForTestV12(h);
          const snapshot=()=>['platform_session_execution','platform_session_route_startups','platform_session_route_startup_recoveries',
            'mutations','platform_ordinary_admin_mutation_purposes','workspace_operations','prepared_route_startups','route_generations','route_batches','route_scopes','platform_authority_state','local_workspace_restore_operations']
            .map(table=>all(`SELECT * FROM ${table}`));
          const baseline=snapshot();
          const admit=(mode:string)=>{
            const startup=all('SELECT * FROM platform_session_route_startups WHERE startup_id=?',[startupId])[0]!;
            const old=startup.selected_recovery_id===null?null:all('SELECT * FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?',[startup.selected_recovery_id!])[0]!;
            const abandoned=String(old?old.admin_operation_id:adminId),freshId=randomUUID(),recoveryId=randomUUID();
            const creatorEpoch=all('SELECT deployment_epoch FROM platform_authority_state')[0]!.deployment_epoch!;
            const nextEpoch=integer(startup.recovery_epoch)+1n,abandonedStatus=mode==='expired'?'EXPIRED':'ABORTED';
            const workspaceBefore=all('SELECT * FROM workspace_operations WHERE operation_id=?',[restoreId])[0]!;
            db.exec('BEGIN IMMEDIATE');
            if(mode!=='omit-abandon'){
              db.prepare(`UPDATE mutations SET status=?,ended_at_ms=${NOW} WHERE turn_id=?`).run(abandonedStatus,abandoned);
              if(old)db.prepare(`UPDATE platform_session_route_startup_recoveries SET state=?,finished_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(abandonedStatus,old.recovery_operation_id!);
              if(workspaceBefore.state==='RUNNING'&&mode!=='omit-workspace')db.prepare(`UPDATE workspace_operations SET state=?,finished_at_ms=${NOW} WHERE operation_id=?`).run(abandonedStatus,restoreId);
            }
            db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,row_version=row_version+1,
              updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(freshId,S.session_id);
            const pending=all('SELECT * FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!;
            if(mode!=='omit-purpose')insert('platform_ordinary_admin_mutation_purposes',{...S,...C,admin_operation_id:freshId,purpose:'RESTORE',
              admission_deployment_epoch:creatorEpoch,expected_lifecycle_state:'RESTORING',expected_row_version:pending.row_version!,
              expected_previous_reconciliation_id:pending.last_lifecycle_reconciliation_id!,route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null});
            const recovery:Record<string,OrdinaryStartupValueV12>={...S,recovery_operation_id:recoveryId,startup_id:startupId,batch_id:batchId,route_id:routeId,recovery_epoch:nextEpoch,
              previous_recovery_id:startup.selected_recovery_id!,admin_operation_id:freshId,abandoned_admin_operation_id:abandoned,abandoned_status:abandonedStatus,
              creator_deployment_epoch:creatorEpoch,source_row_version:pending.row_version!,
              source_prepared_phase:all('SELECT phase FROM prepared_route_startups WHERE route_id=?',[routeId])[0]!.phase!,
              source_restore_state:all('SELECT state FROM workspace_operations WHERE operation_id=?',[restoreId])[0]!.state!,
              service_principal_id:h.c.servicePrincipalId,trace_id:'ordinary-startup-recovery',immutable_input_digest:'9'.repeat(64),
              reason:['restored','stale-running-restored','repeat-restored'].includes(mode)?'DEPLOYMENT_RESTORED':['wrong-expiry','expired'].includes(mode)?'DB_LEASE_EXPIRED':'OWNER_ABORTED',state:'RUNNING',created_at_ms:0,updated_at_ms:0,finished_at_ms:null};
            if(mode==='wrong-session')recovery.session_id=h.sessions[1]!.S.session_id;
            if(mode==='wrong-source')recovery.source_row_version=99;
            if(mode==='wrong-recovery-epoch')recovery.recovery_epoch=99;
            if(mode==='wrong-abandoned')recovery.abandoned_admin_operation_id=randomUUID();
            if(mode==='wrong-workspace')recovery.source_restore_state='SUCCEEDED';
            if(mode==='wrong-phase')recovery.source_prepared_phase='HEALTHY';
            if(mode==='wrong-epoch')recovery.creator_deployment_epoch=99;
            if(mode==='wrong-reason')recovery.reason='DEPLOYMENT_RESTORED';
            if(mode==='wrong-previous')recovery.previous_recovery_id=randomUUID();
            if(mode==='wrong-id')recovery.recovery_operation_id='not-a-uuid';
            if(mode==='wrong-input')recovery.immutable_input_digest='a\0'+'a'.repeat(62);
            if(mode!=='omit-record')insertInteractionClockRow(h,'platform_session_route_startup_recoveries',recovery,{created_at_ms:NOW,updated_at_ms:NOW});
            if(mode!=='omit-selector')db.prepare(`UPDATE platform_session_route_startups SET state='RECOVERING',selected_recovery_id=?,recovery_epoch=?,
              original_abandoned_status=?,updated_at_ms=${NOW} WHERE startup_id=?`).run(recoveryId,nextEpoch,startup.original_abandoned_status??abandonedStatus,startupId);
            if(mode!=='omit-root')insertInteractionClockRow(h,'mutations',{...S,...C,
              mutation_storage_row_id:integer(all('SELECT max(mutation_storage_row_id)+1 AS n FROM mutations')[0]!.n),turn_id:freshId,kind:'ADMIN',purpose:'RESTORE',
              lease_verifier:Buffer.alloc(32,10),admission_deployment_epoch:creatorEpoch,service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,
              trace_id:mode==='wrong-root'?'foreign':'ordinary-startup-recovery',model_profile_digest:null,route_id:null,generation:null,sandbox_instance_id:null,
              route_deployment_epoch:null,expected_lifecycle_state:'RESTORING',expected_row_version:pending.row_version!,
              expected_previous_reconciliation_id:pending.last_lifecycle_reconciliation_id!,status:'RUNNING',phase:'EXCLUSIVE',lease_deadline_at_ms:0,
              transcript_base_head:pending.committed_transcript_head!,transcript_base_version:pending.transcript_version!,workspace_base_manifest_id:pending.workspace_manifest_id!,
              workspace_base_version:pending.workspace_version!,next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null},
              {started_at_ms:NOW,lease_deadline_at_ms:NOW+'+60000'});
            db.exec('COMMIT');assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
            if(workspaceBefore.state!=='RUNNING')assert.deepEqual(all('SELECT * FROM workspace_operations WHERE operation_id=?',[restoreId])[0],workspaceBefore);
            assert.equal(all('SELECT current_admin_operation_id FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!.current_admin_operation_id,freshId);
            assert.equal(all('SELECT state FROM platform_session_route_startups WHERE startup_id=?',[startupId])[0]!.state,'RECOVERING');
            return {recoveryId,freshId,recovery};
          };
          if(kind.startsWith('omit-')||kind.startsWith('wrong-')){
            assert.throws(()=>admit(kind),/Session-local|ordinary startup|FOREIGN KEY|CHECK constraint/iu);
            if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');assert.deepEqual(snapshot(),baseline);return;
          }
          let first=admit(kind==='repeat-restored'?'running':kind);
          if(kind==='repeat'||kind==='repeat-restored'){
            if(kind==='repeat-restored')advanceRetirementEpochForTestV12(h);
            const second=admit(kind);assert.notEqual(first.recoveryId,second.recoveryId);
            const rows=all('SELECT * FROM platform_session_route_startup_recoveries ORDER BY recovery_epoch');
            assert.equal(rows.length,2);assert.equal(rows[0]!.state,'ABORTED');assert.equal(rows[1]!.previous_recovery_id,first.recoveryId);
            assert.equal(Number(rows[1]!.recovery_epoch),2);assert.equal(rows[1]!.state,'RUNNING');
          }
          if(kind==='retained'){
            assert.throws(()=>db.prepare('DELETE FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?').run(first.recoveryId),/history is retained/u);
            assert.throws(()=>db.prepare('UPDATE platform_session_route_startup_recoveries SET source_row_version=99 WHERE recovery_operation_id=?').run(first.recoveryId),/history and result are immutable/u);
            assert.throws(()=>all('SELECT rowid FROM platform_session_route_startup_recoveries'),/no such column/u);
            db.exec('PRAGMA recursive_triggers=OFF');
            const keys=Object.keys(first.recovery),r=first.recovery;
            assert.throws(()=>db.prepare(`INSERT OR REPLACE INTO platform_session_route_startup_recoveries (${keys.join(',')}) VALUES (${keys.map(k=>['created_at_ms','updated_at_ms'].includes(k)?NOW:'?').join(',')})`)
              .run(...keys.filter(k=>!['created_at_ms','updated_at_ms'].includes(k)).map(k=>r[k]!)),/occupied identity cannot be replaced/u);
            db.exec('PRAGMA recursive_triggers=ON');
          }
          if(['block-generation','block-batch','block-scope','block-result','block-scope-release'].includes(kind)){
            const before=snapshot();
            assert.throws(()=>{
              db.exec('BEGIN IMMEDIATE');
              if(kind==='block-generation')db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(routeId);
              if(kind==='block-batch')db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${NOW} WHERE batch_id=?`).run(batchId);
              if(kind==='block-scope')db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(scopeId);
              if(kind==='block-scope-release')db.prepare(`UPDATE route_scopes SET state='IDLE',current_batch_id=NULL,epoch=epoch+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(scopeId);
              if(kind==='block-result')db.prepare(`UPDATE platform_session_route_startups SET state='ACTIVE',updated_at_ms=${NOW} WHERE startup_id=?`).run(startupId);
              db.exec('COMMIT');
            },/FOREIGN KEY|Session-local|route|batch|scope|startup/iu);
            if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');assert.deepEqual(snapshot(),before);
          }
          if(kind.startsWith('cleanup-')){
            const enter=()=>{
              db.exec('BEGIN IMMEDIATE');
              if(all('SELECT phase FROM prepared_route_startups WHERE route_id=?',[routeId])[0]!.phase!=='CLEANUP_REQUIRED'){
                if(kind!=='cleanup-entry-no-batch')db.prepare('UPDATE route_batches SET state=\'CLEANING\' WHERE batch_id=?').run(batchId);
                if(kind!=='cleanup-entry-no-prepared')db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='OWNER_FAILURE',updated_at_ms=${NOW} WHERE route_id=?`).run(routeId);
              }
              if(kind!=='cleanup-entry-no-recovery')db.prepare(`UPDATE platform_session_route_startup_recoveries SET state='CLEANING',cleanup_started_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(first.recoveryId);
              db.exec('COMMIT');assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
            };
            const observe=(mode:string)=>{
              const ps=all('SELECT * FROM prepared_route_startups WHERE route_id=?',[routeId])[0]!;
              const w=all('SELECT * FROM workspace_operations WHERE operation_id=?',[restoreId])[0]!;
              const observed:Record<string,OrdinaryStartupValueV12>={state:'OBSERVED',cleanup_outcome:mode.startsWith('cleanup-late-')&&mode!=='cleanup-late-absent-known'?'REMOVED':'ABSENT',
                observed_container_id:mode.startsWith('cleanup-late-')?(mode==='cleanup-late-observation-control'?'f':'e').repeat(64):ps.container_id!,observed_container_name:ps.container_name!,
                observed_workspace_root:ps.workspace_mount_source!,observed_bootstrap_root:ps.bootstrap_mount_source!,observed_staging_root:w.restore_staging_root!,
                observed_image_digest:ps.image_digest!,observed_label_set_digest:ps.label_set_digest!,observed_mount_set_digest:ps.mount_set_digest!,observed_running:0,
                observation_binding_digest:'a'.repeat(64),bootstrap_residue_free:1,workspace_residue_free:1,staging_residue_free:1,residue_binding_digest:'b'.repeat(64)};
              if(mode==='cleanup-wrong-container')observed.observed_container_id='d'.repeat(64);
              if(mode==='cleanup-wrong-workspace')observed.observed_workspace_root='/test/foreign';
              if(mode==='cleanup-wrong-bootstrap')observed.observed_bootstrap_root='/test/foreign';
              if(mode==='cleanup-wrong-staging')observed.observed_staging_root='/test/foreign';
              if(mode==='cleanup-wrong-image')observed.observed_image_digest='c'.repeat(64);
              if(mode==='cleanup-wrong-labels')observed.observed_label_set_digest='c'.repeat(64);
              if(mode==='cleanup-wrong-mounts')observed.observed_mount_set_digest='c'.repeat(64);
              if(mode==='cleanup-wrong-running')observed.observed_running=1;
              if(mode==='cleanup-wrong-residue')observed.workspace_residue_free=0;
              if(mode==='cleanup-wrong-digest')observed.observation_binding_digest='a\0'+'a'.repeat(62);
              db.prepare(`UPDATE platform_session_route_startup_recoveries SET ${Object.keys(observed).map(k=>k+'=?').join(',')},
                observed_at_ms=${NOW}+${mode==='cleanup-wrong-clock'?60000:0},residue_checked_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`)
                .run(...Object.values(observed),first.recoveryId);
            };
            const finish=(mode:string)=>{
              db.exec('BEGIN IMMEDIATE');
              if(mode!=='cleanup-no-source')db.prepare(`UPDATE platform_session_execution SET lifecycle_state=?,prepared_route_id=NULL,row_version=row_version+1,
                ${mode==='cleanup-context'?"cwd='/workspace/foreign',":''}updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(intent.source_lifecycle_state!,S.session_id);
              if(mode!=='cleanup-no-generation')db.prepare('UPDATE route_generations SET state=\'FAILED\' WHERE route_id=?').run(routeId);
              if(mode!=='cleanup-no-prepared')db.prepare(`UPDATE prepared_route_startups SET phase='FAILED',updated_at_ms=${NOW} WHERE route_id=?`).run(routeId);
              if(mode!=='cleanup-no-batch')db.prepare('UPDATE route_batches SET state=\'ABORTED\' WHERE batch_id=?').run(batchId);
              if(mode!=='cleanup-no-scope')db.prepare(`UPDATE route_scopes SET state='IDLE',current_batch_id=NULL,epoch=epoch+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(scopeId);
              if(mode==='cleanup-stale-result')advanceRetirementEpochForTestV12(h);
              if(mode!=='cleanup-no-startup')db.prepare(`UPDATE platform_session_route_startups SET state='RETURNED_SOURCE',updated_at_ms=${NOW} WHERE startup_id=?`).run(startupId);
              if(mode!=='cleanup-no-recovery')db.prepare(`UPDATE platform_session_route_startup_recoveries SET state='COMPLETE',finished_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(first.recoveryId);
              if(mode==='cleanup-stale-mutation')advanceRetirementEpochForTestV12(h);
              if(mode!=='cleanup-no-mutation')db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(first.freshId);
              if(mode==='cleanup-stale-release')advanceRetirementEpochForTestV12(h);
              if(mode!=='cleanup-no-release')db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,
                updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(S.session_id);
              db.exec('COMMIT');assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
            };
            const reject=(action:()=>void)=>{const before=snapshot();assert.throws(action,/Session-local|FOREIGN KEY|CHECK constraint|immutable|current.*lease|selected route cannot lose its live state/iu);
              if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');assert.deepEqual(snapshot(),before);};
            if(kind.startsWith('cleanup-entry-no-')){reject(enter);return;}
            if(kind==='cleanup-stale-entry'){advanceRetirementEpochForTestV12(h);reject(enter);return;}
            enter();
            if(kind==='cleanup-entry')return;
            if(kind==='cleanup-no-observation'){reject(()=>finish(kind));return;}
            if(kind==='cleanup-repeat-entry'){first=admit('repeat');enter();}
            if(kind==='cleanup-expired-observation'){
              await waitForDatabaseLeaseExpiryForTestV12(h, first.freshId, message => t.diagnostic(message));
              reject(()=>observe('cleanup-complete'));
              first=admit('expired');enter();
            }
            if(kind==='cleanup-stale-observation'){advanceRetirementEpochForTestV12(h);reject(()=>observe(kind));return;}
            if(kind.startsWith('cleanup-wrong-')){reject(()=>observe(kind));return;}
            if(kind==='cleanup-late-prepared-conflict'){
              await run('allocated-control','e'.repeat(64),1);
              reject(()=>observe(kind));return;
            }
            if(kind==='cleanup-late-observation-conflict'){reject(()=>observe(kind));return;}
            observe(kind);
            if(kind==='cleanup-observed')return;
            if(kind==='cleanup-repeat-observed'||kind==='cleanup-repeat-restored'||kind.startsWith('cleanup-late-repeat-')){
              const oldId=first.recoveryId,oldObservation=all('SELECT * FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?',[oldId])[0]!;
              if(kind==='cleanup-repeat-restored')advanceRetirementEpochForTestV12(h);
              first=admit(kind==='cleanup-repeat-restored'?'repeat-restored':'repeat');
              const retained=all('SELECT * FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?',[oldId])[0]!;
              for(const key of ['observed_container_id','observed_at_ms','observation_binding_digest','residue_checked_at_ms','residue_binding_digest','cleanup_started_at_ms'])assert.equal(retained[key],oldObservation[key]);
              enter();
              if(kind==='cleanup-late-repeat-wrong-container'||kind==='cleanup-late-repeat-forgotten'){
                reject(()=>observe(kind==='cleanup-late-repeat-wrong-container'?'cleanup-late-observation-control':'cleanup-complete'));return;
              }
              observe(kind==='cleanup-late-repeat-absent'?'cleanup-late-absent-known':kind==='cleanup-late-repeat-observed'?'cleanup-late-container':'cleanup-complete');
            }
            if(kind.startsWith('cleanup-no-')||kind.startsWith('cleanup-stale-')||kind==='cleanup-context'){reject(()=>finish(kind));return;}
            finish(kind);
            const settled=all('SELECT * FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!;
            assert.equal(settled.lifecycle_state,intent.source_lifecycle_state);assert.equal(settled.current_admin_operation_id,null);assert.equal(settled.prepared_route_id,null);
            for(const key of ['workspace_version','workspace_manifest_id','transcript_version','committed_transcript_head','cwd','agent_env_json','last_lifecycle_reconciliation_id'])assert.equal(settled[key],p[key]);
            if(kind==='cleanup-reuse'){
              const history=()=>[
                all('SELECT * FROM platform_session_route_startups WHERE startup_id=?',[startupId]),
                all('SELECT * FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?',[first.recoveryId]),
                all('SELECT * FROM workspace_operations WHERE operation_id=?',[restoreId]),
                all('SELECT * FROM route_generations WHERE route_id=?',[routeId]),
                all('SELECT * FROM prepared_route_startups WHERE route_id=?',[routeId]),
                all('SELECT * FROM route_batches WHERE batch_id=?',[batchId])];
              const retained=history();await run('activation-complete');
              assert.deepEqual(history(),retained,'fresh startup must retain the full previous terminal graph');
              const current=all('SELECT * FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!;
              assert.equal(current.lifecycle_state,'HOT');assert.notEqual(current.current_route_id,routeId);
              assert.equal(integer(current.current_generation),generation+1n);assert.equal(current.current_admin_operation_id,null);
              assert.equal(all('SELECT startup_id FROM platform_session_route_startups WHERE session_id=?',[S.session_id]).length,2);
            }
            if(kind.startsWith('cleanup-late-reuse-')||kind.startsWith('cleanup-late-cross-')){
              const retained=snapshot();
              const cross=kind.startsWith('cleanup-late-cross-'),conflict=kind.endsWith('-conflict');
              await run(conflict?'allocated-conflict':'allocated-control',conflict?'e'.repeat(64):'f'.repeat(64),cross?1:0);
              assert.deepEqual(all('SELECT * FROM platform_session_route_startup_recoveries'),retained[2]);
              assert.equal(all('SELECT state FROM platform_session_route_startups WHERE startup_id=?',[startupId])[0]!.state,'RETURNED_SOURCE');
            }
            if(kind.startsWith('cleanup-late-history-')){
              const before=all('SELECT * FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?',[first.recoveryId]);
              await run(kind.endsWith('-conflict')?'recovery-admit-cleanup-late-observation-conflict':'recovery-admit-cleanup-late-observation-control',
                'c'.repeat(64),kind.includes('-same-')?0:1);
              assert.deepEqual(all('SELECT * FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?',[first.recoveryId]),before);
            }
            if(kind==='cleanup-retained'){
              assert.throws(()=>db.prepare('DELETE FROM platform_session_route_startup_recoveries WHERE recovery_operation_id=?').run(first.recoveryId),/history is retained/u);
              assert.throws(()=>db.prepare(`UPDATE platform_session_route_startup_recoveries SET observation_binding_digest=?,updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run('f'.repeat(64),first.recoveryId),/history and result are immutable/u);
              assert.throws(()=>db.prepare(`UPDATE platform_session_route_startups SET state='RECOVERING',updated_at_ms=${NOW} WHERE startup_id=?`).run(startupId),/immutable|selection requires/u);
            }
            if(kind==='cleanup-post-context')assert.throws(()=>db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/foreign',row_version=row_version+1,
              updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(S.session_id),/started Session context changes require a new current owner/u);
          }
          if(kind==='block-commit')assert.throws(()=>db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(first.freshId),/complete cleanup before commit/u);
          if(kind==='block-clear'||kind==='block-context')assert.throws(()=>db.prepare(`UPDATE platform_session_execution SET ${kind==='block-clear'?"current_admin_operation_id=NULL,admission_state='OPEN'":"cwd='/workspace/foreign'"},
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(S.session_id),/Session-local startup retains its exact source/u);
          if(kind==='block-activation')assert.throws(allocate,/Session-local startup effect requires its exact current owner and lease/u);
          if(kind==='block-original-result')assert.throws(()=>db.prepare(`UPDATE workspace_operations SET state='FAILED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreId),/Session-local startup effect|immutable|monotonic/u);
          return;
        }
        if(variant.startsWith('recovery-prefix-')){
          if(variant==='recovery-prefix-succeeded')restore();
          if(variant==='recovery-prefix-failed')db.prepare(`UPDATE workspace_operations SET state='FAILED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreId);
          const terminalWorkspace=all('SELECT * FROM workspace_operations WHERE operation_id=?',[restoreId]);
          const freshOwner=randomUUID();
          db.exec('BEGIN IMMEDIATE');
          // This positive recovery prefix must be legal before the dedicated parent is
          // inserted. It neither references an absent table nor claims a complete COMMIT.
          if(variant==='recovery-prefix-running')db.prepare(`UPDATE workspace_operations SET state='ABORTED',finished_at_ms=${NOW} WHERE operation_id=?`).run(restoreId);
          db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
          assert.doesNotThrow(()=>db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(freshOwner,S.session_id));
          if(variant!=='recovery-prefix-running')assert.deepEqual(all('SELECT * FROM workspace_operations WHERE operation_id=?',[restoreId]),terminalWorkspace);
          db.exec('ROLLBACK');return;
        }
        if(variant.startsWith('activation-')){
          restore();allocate();
          db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,
            health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`)
            .run('b'.repeat(64),'c'.repeat(64),routeId);
          const snapshot=()=>['platform_session_execution','mutations','platform_session_route_startups','route_generations','route_batches','route_scopes','prepared_route_startups','workspace_operations','platform_authority_state'].map(table=>all(`SELECT * FROM ${table}`));
          const beforeActivation=snapshot();
          const activate=()=>{
          db.exec('BEGIN IMMEDIATE');
          if(variant!=='activation-no-generation')db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(routeId);
          if(variant!=='activation-no-pse')db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=?,
            row_version=row_version+1,${variant==='activation-context'?"cwd='/workspace/foreign',":''}updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(routeId,generation,...Object.values(S));
          if(variant!=='activation-no-startup')db.prepare(`UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms=${NOW} WHERE route_id=?`).run(routeId);
          if(variant!=='activation-no-batch')db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${NOW} WHERE batch_id=?`).run(batchId);
          if(variant!=='activation-no-scope')db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(scopeId);
          if(variant==='activation-stale-result')advanceRetirementEpochForTestV12(h);
          if(variant!=='activation-no-result')db.prepare(`UPDATE platform_session_route_startups SET state='ACTIVE',updated_at_ms=${NOW} WHERE startup_id=?`).run(startupId);
          if(variant==='activation-stale-mutation')advanceRetirementEpochForTestV12(h);
          if(variant!=='activation-no-mutation')db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
          if(variant!=='activation-no-release')db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          db.exec('COMMIT');assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
          };
          if(variant!=='activation-complete'&&variant!=='activation-post-context'){
            assert.throws(activate,/Session-local|startup|batch|scope|route|FOREIGN KEY/u);
            if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
            assert.deepEqual(snapshot(),beforeActivation);return;
          }
          activate();
          const active=all('SELECT * FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!;
          assert.equal(active.lifecycle_state,'HOT');assert.equal(active.current_admin_operation_id,null);assert.equal(active.current_route_id,routeId);
          if(variant==='activation-post-context')assert.throws(()=>db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/foreign',
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(S.session_id),/started Session context changes require a new current owner/u);
          for(const key of ['workspace_version','workspace_manifest_id','transcript_version','committed_transcript_head','cwd','agent_env_json'])assert.equal(active[key],p[key]);
        }
        if(variant==='restore-succeeded'){restore();assert.equal(all('SELECT lifecycle_state FROM platform_session_execution WHERE session_id=?',[S.session_id])[0]!.lifecycle_state,'RESTORING');}
        if(variant==='allocated-control'){restore();allocate();assert.equal(all('SELECT phase FROM prepared_route_startups WHERE route_id=?',[routeId])[0]!.phase,'ALLOCATED');}
        if(variant==='allocated-conflict'){
          restore();const before=all('SELECT * FROM prepared_route_startups');
          assert.throws(allocate,/startup container identity cannot replace another receipt/u);
          assert.deepEqual(all('SELECT * FROM prepared_route_startups'),before);
        }
        if(variant==='stale-restore'||variant==='stale-allocation'){
          if(variant==='stale-allocation')restore();
          advanceRetirementEpochForTestV12(h);
          assert.throws(variant==='stale-restore'?restore:allocate,/Session-local startup effect requires its exact current owner and lease/u);
        }
        if(variant==='reject-unowned-context'||variant==='reject-owner-clear'){
          const set=variant==='reject-unowned-context'?"cwd='/workspace/foreign'":"current_admin_operation_id=NULL,admission_state='OPEN'";
          assert.throws(()=>db.prepare(`UPDATE platform_session_execution SET ${set},row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(S.session_id),
            /Session-local startup retains its exact source and complete RESTORING graph/u);
        }
        if(variant==='reject-early-commit'){
          db.exec('BEGIN IMMEDIATE');
          assert.throws(()=>{db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);db.exec('COMMIT');},/Session-local startup mutation requires its complete activated graph/u);
          db.exec('ROLLBACK');
        }
        if(variant==='retained'){
          assert.throws(()=>db.prepare('DELETE FROM platform_session_route_startups WHERE startup_id=?').run(startupId),/Session-local startup history is retained/u);
          assert.throws(()=>db.prepare("UPDATE platform_session_route_startups SET source_cwd='/workspace/foreign' WHERE startup_id=?").run(startupId),/Session-local startup admission[/]source history is immutable/u);
          assert.throws(()=>all('SELECT rowid FROM platform_session_route_startups'),/no such column/u);
          db.exec('PRAGMA recursive_triggers=OFF');
          const keys=Object.keys(intent);
          assert.throws(()=>db.prepare(`INSERT OR REPLACE INTO platform_session_route_startups (${keys.join(',')}) VALUES (${keys.map(k=>['created_at_ms','updated_at_ms'].includes(k)?NOW:'?').join(',')})`)
            .run(...keys.filter(k=>!['created_at_ms','updated_at_ms'].includes(k)).map(k=>intent[k]!)),/Session-local startup occupied identity cannot be replaced/u);
          db.exec('PRAGMA recursive_triggers=ON');
          assert.equal(all('SELECT startup_id FROM platform_session_route_startups')[0]!.startup_id,startupId);
        }

      }else{
        assert.throws(attempt,variant==='wrong-root-trace'?/ordinary startup requires its exact Session-local intent/u:
          variant==='omit-batch'?/startup birth source is not current and exact/u:
          variant==='omit-prepared-startup'?/Session-local restore requires its exact current startup owner and prepared destination/u:
          /FOREIGN KEY constraint failed|complete child-first member set|Session-local startup retains its exact source and complete RESTORING graph/u);
        if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
        assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
      }
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');}
    };
    try {
      if(variant.startsWith('cold-')){
        await run('activation-complete');
        const first=completeOrdinaryRetirementForTestV12(h);
        const durable=()=>['platform_session_workspace_versions','platform_workspace_manifest_candidates','platform_session_route_retirements'].map(table=>all(`SELECT * FROM ${table}`));
        const retained=durable();
        if(variant==='cold-startup-success'||variant==='cold-double-cycle')await run('activation-complete','7'.repeat(64));
        if(variant==='cold-startup-recovery')await run('recovery-admit-cleanup-complete','7'.repeat(64));
        if(variant==='cold-startup-repeated-recovery')await run('recovery-admit-cleanup-repeat-observed','7'.repeat(64));
        assert.deepEqual(durable(),retained,'restore or failed-startup recovery cannot change retained durability');
        if(variant==='cold-double-cycle'){
          const second=completeOrdinaryRetirementForTestV12(h);
          assert.equal(second.workspaceVersion,first.workspaceVersion+1n);
          await run('activation-complete','8'.repeat(64));
          assert.equal(all('SELECT workspace_version FROM platform_session_execution WHERE session_id=?',[h.S.session_id])[0]!.workspace_version,second.workspaceVersion);
          assert.equal(all("SELECT manifest_id FROM platform_workspace_manifest_candidates WHERE state='READY'").length,2);
        }
      }else if(variant.startsWith('replace-')){
        await run('activation-complete');
        if(variant==='replace-compute-loss-durable'){
          completeOrdinaryRetirementForTestV12(h);await run('activation-complete','7'.repeat(64));
        }
        const first=completeOrdinaryRetirementForTestV12(h,variant==='replace-wrong-purpose'?'HIBERNATE':'ROUTE_REPLACE',
          variant.startsWith('replace-compute-loss-')?'before-capture':variant==='replace-failed-capture'?'failed-capture':undefined);
        if(variant.startsWith('replace-compute-loss-')||variant==='replace-failed-capture'){
          const before=all('SELECT * FROM platform_session_execution');
          assert.throws(()=>db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/unowned',row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${NOW}) WHERE session_id=?`).run(h.S.session_id),/retired Session context changes require a new current owner/u);
          assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
        }
        let selected=first.retirementId;
        if(variant==='replace-stale-workspace'||variant==='replace-current-retirement'){
          await run('activation-complete','7'.repeat(64));
          const second=completeOrdinaryRetirementForTestV12(h,'ROUTE_REPLACE');
          assert.equal(second.workspaceVersion,first.workspaceVersion+1n);
          if(variant==='replace-current-retirement')selected=second.retirementId;
        }
        if(variant==='replace-foreign-retirement')selected=randomUUID();
        const snapshot=()=>['platform_session_execution','platform_session_route_startups','platform_session_route_retirements','mutations',
          'platform_ordinary_admin_mutation_purposes','workspace_operations','platform_workspace_manifest_candidates','platform_session_workspace_versions',
          'route_generations','route_batches','route_scopes','prepared_route_startups'].map(table=>all('SELECT * FROM '+table));
        if(['replace-stale-workspace','replace-foreign-retirement','replace-wrong-purpose'].includes(variant)){
          const before=snapshot();
          await assert.rejects(()=>run('activation-complete','8'.repeat(64),0,selected),/Session-local startup birth requires its exact pending ordinary owner and stable source/u);
          assert.deepEqual(snapshot(),before);
        }else{
          const durable=all('SELECT * FROM platform_session_workspace_versions');
          await run(variant==='replace-startup-recovery'?'recovery-admit-cleanup-complete':'activation-complete','8'.repeat(64),0,selected);
          assert.deepEqual(all('SELECT * FROM platform_session_workspace_versions'),durable);
        }
      }else await run(variant);
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
}
