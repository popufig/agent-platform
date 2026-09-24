/** Real capture ancestry with synthetic SQL capture facts; no external bytes are captured. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: Workspace publication commit key uses actual immutable parents`, async t => {
    const { db, all } = await createFleetCaptureGraphV12(t, driver);
    try {
      const columns = all("PRAGMA table_xinfo(platform_session_workspace_versions)");
      assert.deepEqual(columns.map(column => column.name), ["org_id", "agent_id", "session_id", "workspace_version",
        "workspace_manifest_id", "workspace_state", "publication_mutation_id", "required_publication_status"]);
      assert.equal(columns.at(-1)!.hidden, 2n, "the obligation is generated, not caller supplied");
      assert.equal(all("SELECT required_publication_status FROM platform_session_workspace_versions")[0]!.required_publication_status, null);
      const keys = all("PRAGMA foreign_key_list(platform_session_workspace_versions)");
      const status = keys.find(key => key.from === "required_publication_status");
      assert.ok(status);
      assert.deepEqual(keys.filter(key => key.id === status.id).map(key => [key.table, key.from, key.to, key.on_update, key.on_delete]), [
        ["mutations", "publication_mutation_id", "turn_id", "NO ACTION", "NO ACTION"],
        ["mutations", "required_publication_status", "status", "NO ACTION", "NO ACTION"],
      ]);
      const definition = all("SELECT sql FROM sqlite_schema WHERE type='table' AND name='platform_session_workspace_versions'")[0]!.sql;
      assert.equal(typeof definition, "string");
      assert.match(String(definition), /FOREIGN KEY \(publication_mutation_id, required_publication_status\)\s+REFERENCES mutations\(turn_id, status\) DEFERRABLE INITIALLY DEFERRED/u);
      const actualUnique = all("PRAGMA index_list(mutations)").filter(index => index.unique === 1n)
        .map(index => all(`PRAGMA index_xinfo('${String(index.name).replaceAll("'", "''")}')`).filter(column => column.key === 1n));
      assert.ok(actualUnique.some(columns => columns.length === 2 && columns[0]!.name === "turn_id"
        && columns[1]!.name === "status" && columns.every(column => column.coll === "BINARY")));
      assert.deepEqual(all("PRAGMA foreign_key_check"), []);
    } finally { db.close(); }
  });
  for (const variant of ["building", "succeeded-building", "ready-running-capture", "unselected", "selected-running-owner", "complete"] as const) {
    test(`${driver}: Workspace proof settlement ${variant}`, async t => {
      const h = await createFleetCaptureGraphV12(t, driver);
      const { db, all, S, captureM, captureW, retirementId } = h;
      const snapshot = () => ["platform_session_execution", "platform_session_workspace_versions", "mutations",
        "workspace_operations", "platform_workspace_manifest_candidates", "route_retirements"]
        .map(table => all(`SELECT * FROM ${table}`));
      try {
        const before = snapshot();
        db.exec("BEGIN IMMEDIATE");
        if (variant !== "building" && variant !== "ready-running-capture") {
          db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
        }
        if (variant !== "building" && variant !== "succeeded-building") {
          db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,
            claim_expires_at_ms=NULL,ready_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
        }
        const publish = () => h.insert("platform_session_workspace_versions", { ...S, workspace_version: 1,
          workspace_manifest_id: "candidate-one", workspace_state: "PRESENT", publication_mutation_id: captureM });
        if (variant === "building" || variant === "succeeded-building" || variant === "ready-running-capture") {
          assert.throws(publish, /Workspace PRESENT proof requires the publisher's successful READY capture/u);
          db.exec("ROLLBACK");
          assert.deepEqual(snapshot(), before);
          return;
        }
        publish();
        if (variant !== "unselected") {
          db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,workspace_version=1,workspace_manifest_id='candidate-one',
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
        }
        if (variant !== "complete") {
          assert.throws(() => db.exec("COMMIT"), /FOREIGN KEY constraint failed/u,
            "a new proof cannot commit before the publishing owner completes and selects it");
          db.exec("ROLLBACK");
          assert.deepEqual(snapshot(), before);
          return;
        }
        db.prepare(`UPDATE mutations SET status='COMMITTED',committed_context_digest=?,ended_at_ms=${NOW} WHERE turn_id=?`)
          .run("a".repeat(64), captureM);
        db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',
          row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
        db.prepare(`UPDATE route_retirements SET state='CAPTURED',outcome='CAPTURED',captured_manifest_id='candidate-one',
          captured_workspace_revision=1,capture_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(captureW, retirementId);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
        db.exec("COMMIT");
        assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version, 1n);
        assert.equal(all("SELECT status FROM mutations WHERE turn_id=?", [captureM])[0]!.status, "COMMITTED");
      } finally {
        if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
        db.close();
      }
    });
  }
}
