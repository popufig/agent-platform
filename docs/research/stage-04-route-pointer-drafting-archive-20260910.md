# Stage-4 Session route-pointer and reverse-state drafting archive

**Status:** `[V] ISOLATED PHYSICAL DRAFT / [U] COMPLETE ANNEX AND IMPLEMENTATION REMAIN`

## Authority and selected scope

`[V]` Decisions #60/#62 authorize this physical cross-owner closure. Session prepared/current pointers are
control-plane authority, never sandbox or placement input. `docs/specs/route-turn-authority.md:862` requires
the exact Session route identity and lifecycle matrix; `docs/specs/lifecycle.md:130` requires pointer cleanup
for terminal attempts. No production workflow, provider, opener, publisher or data-changing trigger is added.

`[V]` Three reject-only late guards complement the existing B1 guard without modifying frozen R object 089:

- `platform_session_execution_prepared_route_exact`: a non-null prepared pointer must name the same
  org/Agent/Session's PREPARED route, with generation below the newly selected next_generation counter.
- `platform_session_execution_current_route_exact`: a current pointer must name the exact Session route and
  generation in ACTIVE state, or retain the exact old pointer/generation to a DRAINING route. DRAINING is
  not valid for a newly selected pointer.
- `route_generations_selected_state`: an already selected current route cannot leave ACTIVE/DRAINING; an
  already selected prepared route cannot leave PREPARED/ACTIVE. The latter permits route activation before
  the same transaction replaces the prepared pointer with the current one.

`[V]` These guards are installed only after the full parent composition. PSE's local fragment and immediate
route FKs remain unchanged. The existing generation birth predicate and monotonic allocator rules remain;
no consecutive-counter requirement is introduced.

## Intended failures and positive controls

`[R]` Both engines previously accepted six incorrect statements: prepared-pointer publication without
consuming its generation, FAILED while still prepared-selected, publishing current pointer before route
activation, and RETIRED/FAILED/PREPARED while current-selected. All twelve new assertions failed specifically
with missing expected exceptions; sixty-eight controls passed. The RED JSON preserves exact source/test
preimages, full output and command. No unrelated FK/setup rejection is credited as RED.

`[V]` Final real first-UP graph checks pass 80/80 across node:sqlite and better-sqlite3. The retained-DRAINING
positive changes route state and advances PSE's counter while preserving its current pointer, then checks
exact rollback. Six additional trigger-expression tests cover every Session/route identity correlation,
current generation, new versus retained DRAINING selection, prepared allocation bounds and state matrix,
detached terminal rows, and the activation transient. These CTE rows are not physical fixture parents or
real retirement/lifecycle workflow evidence.

`[V]` Fifteen combined files pass 355/355, zero skips/todos, with strict typecheck. Complete two-driver
inventory is 502 explicit objects / 76 tables, zero FK/key gaps, zero inventory DML and 228 compiled
table-operation programs per engine. The earlier 349-case result before adding expression tests remains
preserved separately. All final source and raw-inventory pins are in the final evidence JSON.

## Limits and next work

`[U]` Pointer identity/state backstops do not prove complete owner/purpose/lifecycle authority, all terminal
state transitions, multi-member atomic publication, arbitrary partial-COMMIT rejection or every generation
consumption path. Clearing a pointer is not itself proof of cleanup; detached retirement/failure still needs
the exact retained operation and finalizer. Complete those owner/reconciliation/terminal guards and real
Session-local/ROTATE/multi-member/capture schedules, then B1/B2/B3/carrier/manifest and the layout benchmark.
The complete-annex single Opus review remains unused; Stage-4 repository runtime remains unapplied. No
Stage-4 completion receipt or Stage-5 handoff is warranted. Stage-6 prerequisites and Stage-8/9 operational
boundaries remain unchanged. No new Boss input is required and the full Stages 1–16 goal remains active.

## Adversarial review

- `[V]` A composite FK proves row identity, not a live route state: new same-database pointer guards reject
  PREPARED-to-current publication and a missing generation consumption step.
- `[V]` Checking only pointer writes leaves later route mutation open: the reverse-state guard blocks
  current/prepared referenced routes from becoming terminal or current routes becoming PREPARED.
- `[V]` Overly strict ACTIVE-only checks would break retained draining authority: both real and expression
  controls retain DRAINING, while the expression test rejects adopting it as a new current route.
- `[V]` A prepared-reference ban on ACTIVE would break the accepted activation statement order: allow that
  transient and keep complete activation plus all six rollback checkpoints green.
- `[U]` A passing local state predicate does not authorize pointer clearing or complete a lifecycle workflow;
  keep operation/purpose/finalizer and full-transaction closure explicitly pending.

## Exact evidence and complete literal postimages

- `[V]` `docs/research/stage-04-route-pointer-drafting-red-20260910.json`: SHA-256 `97c11355261d68301f5e6410b6a5d5af851f51295b18a5be147a6f5b604e36b4`, 100170 bytes.
- `[V]` `docs/research/stage-04-route-pointer-final-drafting-evidence-20260910.json`: SHA-256 `32d83cc29d0d1635526b33234e2352657c33e4a3f566e82f406d5ccf81e2c733`, 169846 bytes.

### src/platform/session-authority-v12-cross-guards.ts

`[V]` SHA-256 `47ce8910b672ddac36733b590268509b66a5b65807b40d76686f5263d6590d83`; 112 LF / 8151 bytes.

```typescript
/**
 * Isolated cross-owner declaration draft. This owner emits no tables or operational methods.
 * The B1 late guard complements, never replaces, frozen R object 089. Remaining cross-owner
 * lifecycle/purpose/candidate guards must join the complete Stage-4 annex before application.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export const SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS = Object.freeze([
  Object.freeze({type:"trigger" as const,name:"web_session_bindings_b1_genesis_authority_complete",table:"web_session_bindings",sql:`CREATE TRIGGER web_session_bindings_b1_genesis_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1 FROM web_registry_write_operations AS operation
  JOIN platform_sessions AS session
    ON session.org_id = operation.org_id AND session.agent_id = operation.agent_id
      AND session.session_id = operation.session_id
  JOIN platform_session_transcript_versions AS transcript
    ON transcript.org_id = session.org_id AND transcript.agent_id = session.agent_id
      AND transcript.session_id = session.session_id AND transcript.transcript_version = 0
  JOIN platform_session_workspace_versions AS workspace
    ON workspace.org_id = session.org_id AND workspace.agent_id = session.agent_id
      AND workspace.session_id = session.session_id AND workspace.workspace_version = 0
  JOIN platform_session_execution AS execution
    ON execution.org_id = session.org_id AND execution.agent_id = session.agent_id
      AND execution.session_id = session.session_id
  JOIN route_scopes AS scope
    ON scope.org_id = session.org_id AND scope.agent_id = session.agent_id
      AND scope.session_id = session.session_id AND scope.scope_kind = 'SESSION_LAZY'
  JOIN platform_workspace_generation_allocators AS allocator
    ON allocator.org_id = session.org_id AND allocator.agent_id = session.agent_id
      AND allocator.session_id = session.session_id
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id = operation.audit_event_id
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.authorizing_action = 'SESSION_CREATE' AND operation.fact_kind = 'SESSION_BINDING'
    AND session.status = 'ACTIVE'
    AND session.created_by_actor_assertion_id = operation.assertion_id
    AND session.created_by_actor_id = operation.actor_id
    AND session.created_trace_id = operation.trace_id AND session.created_at_ms = operation.committed_at_ms
    AND session.created_config_version = operation.config_version
    AND session.created_configuration_digest = operation.configuration_digest
    AND session.created_resolved_bundle_digest = operation.resolved_bundle_digest
    AND transcript.committed_transcript_head IS NULL AND transcript.publication_mutation_id IS NULL
    AND workspace.workspace_manifest_id IS NULL AND workspace.workspace_state = 'ABSENT'
    AND workspace.publication_mutation_id IS NULL
    AND execution.lifecycle_state = 'NEW' AND execution.admission_state = 'OPEN'
    AND execution.prepared_route_id IS NULL AND execution.current_route_id IS NULL
    AND execution.current_generation IS NULL AND execution.next_generation = 1
    AND execution.last_lifecycle_reconciliation_id IS NULL
    AND execution.current_turn_id IS NULL AND execution.current_admin_operation_id IS NULL
    AND execution.committed_transcript_head IS NULL AND execution.transcript_version = 0
    AND execution.workspace_manifest_id IS NULL AND execution.workspace_version = 0
    AND execution.cwd = '/workspace' AND execution.agent_env_json = '{}' AND execution.row_version = 0
    AND typeof(execution.updated_at_ms) = 'integer' AND execution.updated_at_ms >= 0
    AND scope.scope_id = 'session-lazy:' || hex(CAST(session.org_id AS BLOB)) || ':' ||
      hex(CAST(session.agent_id AS BLOB)) || ':' || hex(CAST(session.session_id AS BLOB))
    AND scope.state = 'IDLE' AND scope.epoch = 0 AND scope.current_batch_id IS NULL
    AND scope.next_command_claim_epoch = 1
    AND scope.created_at_ms = operation.committed_at_ms AND scope.updated_at_ms = scope.created_at_ms
    AND allocator.next_manifest_generation = 1 AND allocator.created_at_ms = operation.committed_at_ms
    AND audit.audit_action = 'SESSION_CREATED' AND audit.write_operation_id = operation.operation_id
    AND audit.org_id = session.org_id AND audit.agent_id = session.agent_id AND audit.session_id = session.session_id
    AND audit.application_id = operation.application_id AND audit.installation_id = operation.installation_id
    AND audit.conversation_id = operation.conversation_id
    AND audit.actor_assertion_id = session.created_by_actor_assertion_id AND audit.actor_id = session.created_by_actor_id
    AND audit.trace_id = session.created_trace_id AND audit.created_at_ms = operation.committed_at_ms
    AND audit.executor_service_principal_id = operation.executor_service_principal_id
    AND audit.config_version = session.created_config_version
    AND audit.configuration_digest = session.created_configuration_digest
    AND audit.resolved_bundle_digest = session.created_resolved_bundle_digest
)
BEGIN SELECT RAISE(ABORT, 'B1 genesis authority graph is incomplete'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_prepared_route_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_prepared_route_exact
BEFORE UPDATE ON platform_session_execution
WHEN NEW.prepared_route_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
    AND g.route_id IS NEW.prepared_route_id AND g.state IS 'PREPARED' AND g.generation < NEW.next_generation
)
BEGIN SELECT RAISE(ABORT, 'prepared pointer requires its allocated PREPARED route'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_current_route_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_current_route_exact
BEFORE UPDATE ON platform_session_execution
WHEN NEW.current_route_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
    AND g.route_id IS NEW.current_route_id AND g.generation IS NEW.current_generation
    AND (g.state IS 'ACTIVE' OR (g.state IS 'DRAINING'
      AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation))
)
BEGIN SELECT RAISE(ABORT, 'current pointer requires its live exact route'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_generations_selected_state",table:"route_generations",sql:`CREATE TRIGGER route_generations_selected_state
BEFORE UPDATE ON route_generations
WHEN EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND ((p.current_route_id IS NEW.route_id AND NEW.state NOT IN ('ACTIVE', 'DRAINING'))
      OR (p.prepared_route_id IS NEW.route_id AND NEW.state NOT IN ('PREPARED', 'ACTIVE')))
)
BEGIN SELECT RAISE(ABORT, 'selected route cannot lose its live state'); END`}),
]);

export const SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT: PublicationFragment = Object.freeze({
  name:"session-authority-v12-cross-guards",
  install(sql:PublicationMutationSql):void {
    for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)sql.execute(object.sql);
  },
});
```

### src/platform/session-fleet-up-v12-first-graph.test.ts

`[V]` SHA-256 `63af2e6d75eff1c8938eb604d1df49d994a5f6189c0bcc142d8bffaa55689ee9`; 241 LF / 23836 bytes.

```typescript
/** Real first Fleet UP graph only; no Docker effect, lifecycle API or completed publisher credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { setTimeout as pause } from "node:timers/promises";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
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
      const route:Row={...S,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,binding_member_ordinal:0,deployment_epoch:1,sandbox_profile_id:null,sandbox_profile_digest:null,host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"test-endpoint",activation_secret_hash:Buffer.alloc(32,2),state:"PREPARED",created_at_ms:time,published_at_ms:null,retired_at_ms:null};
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
          const tables=["route_scopes","route_batches","route_generations","prepared_route_startups","platform_session_execution","fleet_scope_command_claim"];
          const snapshot=()=>tables.map(table=>all("SELECT * FROM "+table));
          const beforeProgress=snapshot();
          db.exec("BEGIN IMMEDIATE");
          const routeActive=()=>db.prepare("UPDATE route_generations SET state='ACTIVE',published_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          const batchActive=()=>db.prepare("UPDATE route_batches SET state='ACTIVE',activated_at_ms="+NOW+" WHERE batch_id=?").run(batchId);
          const scopeActive=()=>db.prepare("UPDATE route_scopes SET state='ACTIVE',updated_at_ms="+NOW+" WHERE scope_id=?").run(scope);
          if(["route-early-active","batch-early-active","scope-early-active"].includes(variant)){
            assert.throws(variant==="route-early-active"?routeActive:variant==="batch-early-active"?batchActive:scopeActive,
              /activation requires/u);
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
          health();db.exec("COMMIT");
          const healthySnapshot=snapshot();db.exec("BEGIN IMMEDIATE");
          const startupActive=()=>db.prepare("UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          if(variant==="startup-early-active"){
            assert.throws(startupActive,/startup activation requires its active route and Session pointer/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);return;
          }
          const selectCurrent=()=>db.prepare("UPDATE platform_session_execution SET lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id);
          if(variant==="pointer-current-before-route-active"){
            assert.throws(selectCurrent,/current pointer requires its live exact route/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);return;
          }
          const activationFault=new Error("injected activation failure");
          function activationCheckpoint(point:string){if(variant===point)throw activationFault;}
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
```

### src/platform/session-route-v12-pointer-predicates.test.ts

`[V]` SHA-256 `cd22decae7d6a56e8cbc067dda822b560dd205e537118987e987860fe6f8817b`; 67 LF / 5111 bytes.

```typescript
/** Exact SQL predicate coverage only; CTE rows are not physical parents or lifecycle workflows. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./session-authority-v12-cross-guards.ts";

type Row=Record<string,string|number|null>;
type Rows=Record<string,Row>;
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){return driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");}
  function rejects(db:ReturnType<typeof open>,name:string,rows:Rows):number{
    const object=SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS.find(o=>o.name===name);assert.ok(object,name);
    assert.match(object.sql,/BEFORE UPDATE/u);
    const condition=object.sql.slice(object.sql.indexOf("WHEN ")+5,object.sql.indexOf("\nBEGIN"));
    const params=Object.values(rows).flatMap(row=>Object.values(row));
    const ctes=Object.entries(rows).map(([name,row])=>name+"("+Object.keys(row).join(",")+") AS (VALUES ("+Object.keys(row).map(()=>"?").join(",")+"))");
    return (db.prepare("WITH "+ctes.join(",")+" SELECT ("+condition+") AS rejected FROM proposed AS NEW CROSS JOIN previous AS OLD").get(...params) as {rejected:number}).rejected;
  }
  test(driver+": current pointer distinguishes retaining DRAINING from selecting it",()=>{
    const db=open(),name="platform_session_execution_current_route_exact";
    const rows:Rows={proposed:{org_id:"o",agent_id:"a",session_id:"s",current_route_id:"r",current_generation:5},
      previous:{current_route_id:null,current_generation:null},
      route_generations:{org_id:"o",agent_id:"a",session_id:"s",route_id:"r",generation:5,state:"ACTIVE"}};
    try{
      assert.equal(rejects(db,name,rows),0);
      for(const field of ["org_id","agent_id","session_id","route_id","generation"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,[field]:"wrong"}}),1,field);
      const draining={...rows,route_generations:{...rows.route_generations,state:"DRAINING"}};
      assert.equal(rejects(db,name,draining),1,"DRAINING cannot be newly selected");
      assert.equal(rejects(db,name,{...draining,previous:{current_route_id:"r",current_generation:5}}),0,"exact retained DRAINING pointer");
      assert.equal(rejects(db,name,{...draining,previous:{current_route_id:"r",current_generation:4}}),1);
      for(const state of ["PREPARED","FAILED","RETIRED"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,state}}),1,state);
    }finally{db.close();}
  });
  test(driver+": prepared pointer consumes its exact Session generation without forbidding gaps",()=>{
    const db=open(),name="platform_session_execution_prepared_route_exact";
    const rows:Rows={proposed:{org_id:"o",agent_id:"a",session_id:"s",prepared_route_id:"r",next_generation:6},
      previous:{unused:null},route_generations:{org_id:"o",agent_id:"a",session_id:"s",route_id:"r",generation:5,state:"PREPARED"}};
    try{
      assert.equal(rejects(db,name,rows),0);
      for(const field of ["org_id","agent_id","session_id","route_id"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,[field]:"wrong"}}),1,field);
      for(const generation of [6,7])assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,generation}}),1);
      for(const state of ["ACTIVE","DRAINING","FAILED","RETIRED"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,state}}),1,state);
      assert.equal(rejects(db,name,{...rows,proposed:{...rows.proposed,next_generation:9}}),0,"safe subsequent counter gap");
    }finally{db.close();}
  });
  test(driver+": selected route reverse predicate permits detach and activation transients only",()=>{
    const db=open(),name="route_generations_selected_state";
    const rows:Rows={proposed:{org_id:"o",agent_id:"a",session_id:"s",route_id:"r",state:"RETIRED"},
      previous:{unused:null},platform_session_execution:{org_id:"o",agent_id:"a",session_id:"s",current_route_id:"r",prepared_route_id:null}};
    try{
      assert.equal(rejects(db,name,rows),1);
      assert.equal(rejects(db,name,{...rows,platform_session_execution:{...rows.platform_session_execution,current_route_id:null}}),0,"detached route is not retained by this guard");
      for(const state of ["ACTIVE","DRAINING"])
        assert.equal(rejects(db,name,{...rows,proposed:{...rows.proposed,state}}),0,state);
      const prepared={...rows,platform_session_execution:{...rows.platform_session_execution,current_route_id:null,prepared_route_id:"r"}};
      for(const state of ["PREPARED","ACTIVE"])
        assert.equal(rejects(db,name,{...prepared,proposed:{...rows.proposed,state}}),0,"prepared reference during "+state);
      for(const state of ["DRAINING","FAILED","RETIRED"])
        assert.equal(rejects(db,name,{...prepared,proposed:{...rows.proposed,state}}),1,state);
    }finally{db.close();}
  });
}
```
