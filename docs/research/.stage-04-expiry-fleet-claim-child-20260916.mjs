// Real unrelated-Session Fleet claim versus Session-local expiry; private SQL evidence only.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const {createPublishedProofHistoryForTestV12}=await import(root+'/src/platform/session-local-retirement-v12-recovery-test-support.ts');
const {insertInteractionClockRow,INTERACTION_TEST_NOW:NOW}=await import(root+'/src/platform/session-interaction-v12-real-parent-test-support.ts');
const {createCanonicalBindingV4,deploymentBindingV4ProductSetDigest}=await import(root+'/src/deployment-binding-v4.ts');
const {createALocalDatabasePublicationPort}=await import(root+'/src/deployment-binding-v4-authority.ts');
const BASE = 1789473600000n, DUE = BASE + 2592000000n;
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
const rollback = h => { if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK'); };
function admission(h, options = {}) {
  const p = current(h), id = randomUUID();
  const old = h.all('SELECT * FROM mutations WHERE turn_id=?', [h.retirement.terminalId])[0];
  const parent = h.all('SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?', [h.retirement.terminalId])[0];
  const columns = h.all("SELECT name FROM pragma_table_xinfo('mutations') WHERE hidden=0 ORDER BY cid").map(row => row.name);
  const m = Object.fromEntries(columns.map(column => [column, old[column]]));
  const route = { route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null };
  h.db.exec('BEGIN IMMEDIATE');
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id, ...Object.values(h.S));
  if (options.prefix === 1) { h.db.exec('COMMIT'); return id; }
  h.insert('platform_ordinary_admin_mutation_purposes', { ...parent, ...route, admin_operation_id: id, purpose: 'WORKSPACE_EXPIRE',
    expected_lifecycle_state: 'COLD', expected_row_version: p.row_version + 1n,
    target_config_version: null, target_configuration_digest: null, target_resolved_bundle_digest: null,
    expected_workspace_last_used_at_ms: p.workspace_last_used_at_ms,
    expected_workspace_last_use_mutation_id: p.workspace_last_use_mutation_id, ...options.parent });
  if (options.prefix === 2) { h.db.exec('COMMIT'); return id; }
  Object.assign(m, route, { mutation_storage_row_id: h.all('SELECT max(mutation_storage_row_id)+1 AS id FROM mutations')[0].id,
    turn_id: id, purpose: 'WORKSPACE_EXPIRE', trace_id: 'expiry-atomic-positive', expected_lifecycle_state: 'COLD',
    expected_row_version: p.row_version + 1n, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id,
    workspace_base_version: p.workspace_version, workspace_base_manifest_id: p.workspace_manifest_id,
    transcript_base_version: p.transcript_version, transcript_base_head: p.committed_transcript_head,
    status: 'RUNNING', started_at_ms: 0, ended_at_ms: null, lease_deadline_at_ms: 0,
    lease_verifier: Buffer.alloc(32, 9), committed_context_digest: null, ...options.mutation });
  insertInteractionClockRow(h, 'mutations', m, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
  clean(h); h.db.exec('COMMIT'); return id;
}
function writes(h, id, source) {
  return [
    () => h.insert('platform_session_workspace_versions', { ...h.S, workspace_version: source.workspace_version + 1n,
      workspace_manifest_id: null, workspace_state: 'EXPIRED', publication_mutation_id: id }),
    () => h.db.prepare(`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',workspace_version=workspace_version+1,
      workspace_manifest_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
      WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
    () => h.db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',orphaned_at_ms=${NOW}
      WHERE manifest_id=?`).run(source.workspace_manifest_id),
    () => h.db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id),
    () => h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
  ];
}
const uuid = (c) => c.repeat(8) + "-" + c.repeat(4) + "-4" + c.repeat(3) + "-8" + c.repeat(3) + "-" + c.repeat(12);
const scope = "f".repeat(32), claimId = uuid("a"), batchId = uuid("c"), routeId = uuid("d"), instanceId = uuid("e");
async function claimOther(source) {
    const h = { ...source, sessions: [source.sessions[1]] }, { db, all, insert, S, C, c, image } = h;
    const sessionCount = 1, beforeClaimInsert = undefined, beforeBatchInsert = undefined;
    try {
        const members = h.sessions.map(({ S, C }, i) => ({ ...S, agent_key: "agent-a", session_key: "session-" + i, slot_id: "slot-" + i, slot_ordinal: i, assets: [], config_version: Number(C.config_version), configuration_digest: `sha256:${C.configuration_digest}`, resolved_bundle_digest: `sha256:${C.resolved_bundle_digest}`, daemon_port: 4100 + i, web_port: 5100 + i }));
        const binding = createCanonicalBindingV4({ configured_image_reference: image, daemon_container_port: 9090, document_version: 4, fleet_owner: scope, full_image_identity: `sha256:${"a".repeat(64)}`, immutable_product_set_digest: deploymentBindingV4ProductSetDigest(members), product_members: members, scope_id: scope });
        const port = createALocalDatabasePublicationPort({ exec(sql) { db.exec(sql); }, close() { db.close(); }, prepare(sql) { const q = db.prepare(sql); return { run(...values) { return q.run(...values); }, get(...values) { return q.get(...values); }, all(...values) { return q.all(...values); } }; } });
        const publication = port.beginBindingPublication({ binding, expectedPointer: { bindingId: null, bindingDigest: null, publicationEpoch: null }, attribution: { servicePrincipalId: c.servicePrincipalId, traceId: "fleet-graph", reason: "real-parent-test" } });
        assert.equal(publication.outcome, "PUBLISHED");
        assert.equal(publication.activePointer.publicationEpoch, 1);
        assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
        insert("route_scopes", { scope_id: scope, scope_kind: "FLEET", org_id: null, agent_id: null, session_id: null, epoch: 0, state: "IDLE", current_batch_id: null, next_command_claim_epoch: 1, created_at_ms: 0, updated_at_ms: 0 });
        db.exec("BEGIN IMMEDIATE");
        db.prepare("UPDATE route_scopes SET next_command_claim_epoch=2 WHERE scope_id=?").run(scope);
        const claim = { claim_id: claimId, scope_id: scope, claim_epoch: 1, kind: "UP", claim_shape: "UP_FROM_IDLE", command_id: uuid("b"), immutable_request_digest: "c".repeat(64), accepted_scope_state: "IDLE", accepted_scope_epoch: 0, accepted_batch_id: null, no_lifecycle_child_mode: null, initial_child_ordinal: 1, initial_child_kind: "STARTUP_BATCH", initial_child_authority_id: batchId, created_deployment_epoch: 1, owner_epoch: 1, owner_deployment_epoch: 1, close_turn_admission: 1, close_non_lifecycle_admin_admission: 1, lease_owner_id: "owner", lease_verifier: Buffer.alloc(32, 1), lease_deadline_at_ms: 0, state: "RUNNING", release_reason: null, created_at_ms: 0, released_at_ms: null };
        beforeClaimInsert?.(h, Object.freeze({ ...claim }));
        const columns = Object.keys(claim), clock = ["created_at_ms", "lease_deadline_at_ms"];
        db.prepare("INSERT INTO fleet_scope_command_claim (" + columns.join(",") + ") VALUES (" + columns.map(k => k === "created_at_ms" ? NOW : k === "lease_deadline_at_ms" ? NOW + "+60000" : "?").join(",") + ")").run(...columns.filter(k => !clock.includes(k)).map(k => claim[k]));
        const time = all("SELECT " + NOW + " AS now")[0].now;
        assert.equal(typeof time, "bigint");
        assert.ok(typeof time === "bigint");
        db.prepare("UPDATE route_scopes SET epoch=1,state='PREPARING',current_batch_id=?,updated_at_ms=" + NOW + " WHERE scope_id=?").run(batchId, scope);
        insert("fleet_scope_lifecycle_child_ref", { scope_claim_id: claimId, scope_claim_epoch: 1, scope_id: scope, scope_claim_kind: "UP", scope_claim_shape: "UP_FROM_IDLE", child_ordinal: 1, child_kind: "STARTUP_BATCH", child_authority_id: batchId, rotate_operation_id: null, batch_id: batchId, drain_id: null, created_at_ms: time });
        const intentRows = h.sessions.map(({ S, C }, i) => {
            const routeId = uuid(i === 0 ? "d" : "8"), instanceId = uuid(i === 0 ? "e" : "9");
            const route = { ...S, ...C, route_id: routeId, generation: 1, sandbox_instance_id: instanceId, scope_kind: "FLEET", batch_kind: "FLEET", scope_id: scope, scope_epoch: 1, batch_id: batchId, batch_member_ordinal: 0, session_lazy_startup_id: null, failed_recovery_operation_id: null, binding_id: binding.bindingId, binding_digest: binding.bindingDigest, binding_publication_epoch: 1, binding_member_ordinal: 0, deployment_epoch: 1, sandbox_profile_id: null, sandbox_profile_digest: null, host_id: "test-host", host_boot_id: "test-boot", endpoint_ref: "test-endpoint", activation_secret_hash: Buffer.alloc(32, 2), state: "PREPARED", fleet_source_lifecycle_state: "NEW", fleet_source_cwd: "/workspace", fleet_source_agent_env_json: "{}", created_at_ms: time, published_at_ms: null, retired_at_ms: null };
            const startup = { ...S, ...C, route_id: routeId, scope_kind: "FLEET", batch_kind: "FLEET", scope_id: scope, scope_epoch: 1, batch_id: batchId, batch_member_ordinal: 0, session_lazy_startup_id: null, failed_recovery_operation_id: null, generation: 1, sandbox_instance_id: instanceId, deployment_epoch: 1, phase: "INTENDED", bootstrap_mount_source: "/test/bootstrap/" + routeId, bootstrap_mount_destination: "/rig-token", bootstrap_mount_rw: 1, skills_mount_source: "/test/skills", skills_mount_destination: "/skills-src", skills_mount_rw: 0, workspace_mount_source: "/test/workspace/" + routeId, workspace_mount_destination: "/sessions/one", workspace_mount_rw: 1, workspace_manifest_id: null, workspace_revision: 0, container_name: "test-" + routeId, container_id: null, image_digest: "a".repeat(64), sandbox_profile_id: null, sandbox_profile_digest: null, label_set_digest: "1".repeat(64), label_set_json: "{}", mount_set_digest: "2".repeat(64), host_ip: "127.0.0.1", host_port: 4100, guest_port: 9090, transport: "tcp://127.0.0.1:4100", health_policy_ttl_ms: 60000, immutable_input_digest: "3".repeat(64), created_at_ms: time, updated_at_ms: time };
            route.batch_member_ordinal = i;
            route.binding_member_ordinal = i;
            route.endpoint_ref = i === 0 ? "test-endpoint" : "test-endpoint-second";
            startup.batch_member_ordinal = i;
            startup.host_port = 4100 + i;
            startup.transport = "tcp://127.0.0.1:" + (4100 + i);
            return { S, routeId, route, startup };
        });
        for (const { S, routeId, route } of intentRows) {
            insert("route_generations", route);
            db.prepare("UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=2,row_version=row_version+1,updated_at_ms=max(updated_at_ms," + NOW + ") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId, S.org_id, S.agent_id, S.session_id);
        }
        const batch = { batch_id: batchId, scope_id: scope, scope_kind: "FLEET", scope_epoch: 1, batch_kind: "FLEET", declared_member_count: sessionCount, org_id: null, agent_id: null, session_id: null, session_lazy_startup_id: null, failed_recovery_operation_id: null, binding_id: binding.bindingId, binding_digest: binding.bindingDigest, binding_publication_epoch: 1, batch_secret_hash: Buffer.alloc(32, 3), state: "PREPARED", prepare_expires_at_ms: BigInt(time) + 60000n, route_ttl_ms: 60000, created_at_ms: time, activated_at_ms: null, scope_claim_id: claimId, scope_claim_epoch: 1, scope_claim_kind: "UP", scope_claim_shape: "UP_FROM_IDLE", scope_claim_child_ordinal: 1, scope_claim_child_kind: "STARTUP_BATCH" };
        beforeBatchInsert?.(h, Object.freeze({ ...batch }));
        insert("route_batches", batch);
        for (const { startup } of intentRows)
            insert("prepared_route_startups", startup);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
        db.exec("COMMIT");
        return { ...h, scope, claimId, batchId, routeId, instanceId, intentRows };
    }
    catch (error) {
        if ("isTransaction" in db ? db.isTransaction : db.inTransaction)
            db.exec("ROLLBACK");
        throw error;
    }
}

for(const driver of ['node:sqlite','better-sqlite3'])for(const variant of ['claim-first','expired-running-claim','expiry-first'])test(driver+': genuine Fleet versus expiry '+variant,async t=>{
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);
 const control=await createPublishedProofHistoryForTestV12(t,driver);
 try{const p=current(control);process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE);const id=admission(control);
  control.db.exec('BEGIN IMMEDIATE');for(const step of writes(control,id,p))step();clean(control);control.db.exec('COMMIT');assert.equal(current(control).lifecycle_state,'EXPIRED');
 }finally{rollback(control);control.db.close();}
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);
 const h=await createPublishedProofHistoryForTestV12(t,driver);
 try{
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE);const p=current(h);
  const owner=variant==='expiry-first'?admission(h):null;
  const fleet=await claimOther(h);
  assert.equal(h.all('SELECT state FROM fleet_scope_command_claim WHERE claim_id=?',[fleet.claimId])[0].state,'RUNNING');
  assert.equal(h.all('SELECT lifecycle_state FROM platform_session_execution WHERE session_id=?',[h.sessions[1].S.session_id])[0].lifecycle_state,'RESTORING');
  assert.equal(current(h).lifecycle_state,'COLD');clean(h);
  if(variant==='expired-running-claim')process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE+60001n);
  const snapshot=()=>['platform_session_execution','mutations','platform_ordinary_admin_mutation_purposes','platform_session_workspace_versions','platform_workspace_manifest_candidates','fleet_scope_command_claim','route_batches','route_generations'].map(table=>h.all('SELECT * FROM '+table));
  const before=snapshot();
  assert.throws(()=>{if(owner){h.db.exec('BEGIN IMMEDIATE');for(const step of writes(h,owner,p))step();h.db.exec('COMMIT');}else admission(h);},
    /Workspace expiry requires its exact ordinary owner and due snapshot|ordinary Admin mutation purpose birth is not exact|claim|admission/iu);
  rollback(h);assert.deepEqual(snapshot(),before);clean(h);
  assert.equal(current(h).workspace_version,1n);assert.equal(current(h).workspace_manifest_id,p.workspace_manifest_id);
 }finally{rollback(h);h.db.close();}
});
