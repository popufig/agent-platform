/** Private SQL admission controls; no authenticated compute evidence is claimed. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
import { beginClaimAdminForTestV12, TEST_NOW } from "./session-claim-purpose-v12-capture-test-support.ts";

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const firstOwnerAbandoned of [false, true]) {
    test(`${driver}: independent Session restore while first owner ${firstOwnerAbandoned ? "abandoned" : "running"}`, async t => {
      const h = await createFleetIntentGraphV12(t, driver, 2);
      const owners: string[] = [], operations: string[] = [];
      for (const [ordinal, intent] of h.intentRows.entries()) {
        const session = h.sessions.find(s => s.S.session_id === intent.S.session_id);
        assert.ok(session);
        const startup = intent.startup;
        const owner = { ...h, ...session, routeId: intent.routeId, instanceId: String(startup.sandbox_instance_id) };
        const mutation = randomUUID(), operation = randomUUID();
        owners.push(mutation); operations.push(operation);
        beginClaimAdminForTestV12(owner, mutation, "RESTORE", ordinal + 1, "RESTORING", { workspace_operation_id: operation });
        const row: Record<string, string | number | bigint | Uint8Array | null> = {
          ...session.S, ...session.C, operation_id: operation, mutation_id: mutation, kind: "RESTORE", state: "RUNNING",
          expected_manifest_id: startup.workspace_manifest_id!, expected_workspace_revision: startup.workspace_revision!,
          principal_kind: "SERVICE", principal_id: h.c.servicePrincipalId, trace_id: "claim-RESTORE",
          target_route_id: intent.routeId, restore_destination_root: startup.workspace_mount_source!,
          restore_staging_root: "/test/staging/" + operation, scope_kind: "FLEET", batch_kind: "FLEET",
          scope_id: startup.scope_id!, scope_epoch: startup.scope_epoch!, batch_id: startup.batch_id!,
          batch_member_ordinal: startup.batch_member_ordinal!, route_generation: startup.generation!,
          sandbox_instance_id: startup.sandbox_instance_id!, startup_deployment_epoch: startup.deployment_epoch!,
          immutable_input_digest: "a".repeat(64), started_at_ms: 0,
        };
        const columns = Object.keys(row);
        h.db.prepare(`INSERT INTO workspace_operations (${columns.join(",")}) VALUES (${columns.map(k => k === "started_at_ms" ? TEST_NOW : "?").join(",")})`)
          .run(...columns.filter(k => k !== "started_at_ms").map(k => row[k]!));
        h.db.exec("COMMIT");
        if (ordinal === 0 && firstOwnerAbandoned) {
          h.db.exec("BEGIN IMMEDIATE");
          h.db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${TEST_NOW} WHERE turn_id=?`).run(mutation);
          h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${TEST_NOW}) WHERE current_admin_operation_id=?`).run(mutation);
          h.db.exec("COMMIT");
        }
      }
      const workspaces = h.all("SELECT * FROM workspace_operations WHERE kind='RESTORE' ORDER BY batch_member_ordinal");
      assert.equal(workspaces.length, 2);
      for (const [ordinal, row] of workspaces.entries()) {
        assert.equal(row.operation_id, operations[ordinal]);
        assert.equal(row.mutation_id, owners[ordinal]);
        assert.equal(row.state, "RUNNING");
        assert.equal(row.session_id, h.intentRows[ordinal]!.S.session_id);
        assert.equal(row.target_route_id, h.intentRows[ordinal]!.routeId);
        const pse = h.all("SELECT current_admin_operation_id FROM platform_session_execution WHERE session_id=?", [row.session_id!])[0]!;
        assert.equal(pse.current_admin_operation_id, ordinal === 0 && firstOwnerAbandoned ? null : owners[ordinal]);
        assert.equal(h.all("SELECT status FROM mutations WHERE turn_id=?", [owners[ordinal]!])[0]!.status,
          ordinal === 0 && firstOwnerAbandoned ? "ABORTED" : "RUNNING");
      }
      for (const key of ["session_id", "target_route_id", "sandbox_instance_id", "restore_destination_root", "restore_staging_root"]) {
        assert.notEqual(workspaces[0]![key], workspaces[1]![key], key);
      }
      assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    });
  }
}
