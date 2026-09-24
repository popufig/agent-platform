/** Private adversarial statements inside real lifecycle schedules, never parent fixtures or an opener. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
import type { createFleetRotateGraphForTestV12 } from "./session-fleet-rotate-v12-test-support.ts";
type H = Awaited<ReturnType<typeof createFleetRotateGraphForTestV12>>;
type Row = Record<string, string | number | bigint | Uint8Array | null>;
const owners: Readonly<Record<string, string>> = {
  scope_drains: "drain_id", route_retirements: "retirement_id", workspace_operations: "operation_id",
  route_batches: "batch_id", prepared_route_startups: "route_id",
  prepared_restore_crash_recoveries: "restore_recovery_operation_id",
  prepared_route_startup_cleanup_operations: "recovery_operation_id",
  startup_orphan_recovery: "orphan_recovery_operation_id",
};
const columns = ["rotate_operation_id", "rotate_step_ordinal", "rotate_scope_claim_id", "rotate_scope_claim_epoch",
  "rotate_scope_id", "rotate_scope_claim_kind", "rotate_scope_claim_shape", "rotate_immutable_request_digest",
  "rotate_child_kind", "rotate_child_authority_id", "rotate_creator_executor_epoch", "rotate_creator_deployment_epoch",
  "rotate_immutable_child_digest"] as const;
const replacementReason: Readonly<Record<string, RegExp>> = {
  scope_drains: /retirement occupied identity cannot be replaced/,
  route_retirements: /retirement occupied identity cannot be replaced/,
  workspace_operations: /Workspace identity or owned object cannot be replaced/,
  route_batches: /batch occupied identity cannot be replaced/,
  prepared_route_startups: /startup authority occupied identity cannot be replaced/,
  prepared_restore_crash_recoveries: /startup authority occupied identity cannot be replaced/,
  prepared_route_startup_cleanup_operations: /startup authority occupied identity cannot be replaced/,
  startup_orphan_recovery: /startup authority occupied identity cannot be replaced/,
};
export function createRotateSharedProbeForTestV12(h: H) {
  const seen: Array<{ table: string; row: Row }> = [];
  const watched = [...Object.keys(owners), "fleet_scope_command_claim", "fleet_scope_lifecycle_child_ref",
    "fleet_rotate_operation", "fleet_rotate_child_ref", "mutations", "platform_session_execution",
    "platform_workspace_manifest_candidates"];
  const queries = watched.map(table => {
    const withoutRowid = h.all("PRAGMA table_list").find(r => r.schema === "main" && r.name === table)!.wr === 1n;
    const order = withoutRowid ? h.all(`PRAGMA table_xinfo(${table})`).filter(r => Number(r.pk) > 0)
      .sort((a, b) => Number(a.pk) - Number(b.pk)).map(r => String(r.name)).join(",") : "rowid";
    return `SELECT ${withoutRowid ? "*" : "rowid,*"} FROM ${table} ORDER BY ${order}`;
  });
  const snapshot = () => queries.map(sql => h.all(sql));
  const refuse = (run: () => unknown, expected: RegExp, label: string) => {
    const before = snapshot(), changes = h.all("SELECT total_changes() AS n");
    assert.throws(run, expected, label);
    assert.deepEqual(snapshot(), before, label + ": unchanged graph");
    assert.deepEqual(h.all("SELECT total_changes() AS n"), changes, label + ": zero writes");
  };
  const insert: H["clockInsert"] = (table, row, clocks = {}) => {
    const idColumn = owners[table];
    if (!idColumn || row.rotate_operation_id == null) return h.clockInsert(table, row, clocks);
    assert.equal(row.rotate_operation_id, h.op);
    assert.equal(row.rotate_child_authority_id, row[idColumn]);
    for (const column of columns) assert.notEqual(row[column], undefined, `${table}: complete actual ownership row`);
    const ordinal = Number(row.rotate_step_ordinal), kind = String(row.rotate_child_kind), id = String(row[idColumn]);
    refuse(() => h.ref(ordinal, kind, id), /rotate concrete child missing or mismatched/, table + ": ref before concrete");
    for (const column of columns) {
      refuse(() => h.clockInsert(table, { ...row, [column]: null }, clocks),
        /CHECK constraint failed|NOT NULL constraint failed|requires a current exact claim|requires exact running prepared source|requires exact pending owner and current typed source/,
        `${table}: mixed-null ${column}`);
    }
    const identityMutations: readonly Row[] = [
      { rotate_child_kind: kind === "WORKSPACE_CAPTURE" ? "WORKSPACE_RESTORE" : kind === "WORKSPACE_RESTORE" ? "WORKSPACE_CAPTURE" : kind === "RETIREMENT" ? "STARTUP_ROUTE" : "RETIREMENT" },
      { rotate_child_authority_id: randomUUID() },
    ];
    for (const mutation of identityMutations) {
      refuse(() => h.clockInsert(table, { ...row, ...mutation }, clocks), /CHECK constraint failed/,
        `${table}: exact kind and physical self identity`);
    }
    const concreteMismatches: Row = {
      rotate_operation_id:randomUUID(),rotate_step_ordinal:ordinal+100,rotate_scope_claim_id:randomUUID(),
      rotate_scope_claim_epoch:Number(row.rotate_scope_claim_epoch)+1,rotate_scope_id:"0".repeat(32),
      rotate_immutable_request_digest:"f".repeat(64),rotate_creator_executor_epoch:Number(row.rotate_creator_executor_epoch)+1,
      rotate_creator_deployment_epoch:Number(row.rotate_creator_deployment_epoch)+1,rotate_immutable_child_digest:"f".repeat(64),
    };
    for(const [column,value]of Object.entries(concreteMismatches)){
      assert.notEqual(value,row[column]);
      const before=snapshot();h.db.exec("SAVEPOINT concrete_tuple_probe");
      try{
        assert.throws(()=>{
          h.clockInsert(table,{...row,[column]:value},clocks);
          h.ref(ordinal,kind,id);
        },/CHECK constraint|FOREIGN KEY constraint|requires|mismatch|rotate concrete child missing/u,
        `${table}: concrete-side ${column} cannot acquire the unchanged exact X`);
      }finally{h.db.exec("ROLLBACK TO concrete_tuple_probe; RELEASE concrete_tuple_probe");}
      assert.deepEqual(snapshot(),before,`${table}: concrete tuple probe restores the complete real prefix`);
    }
    h.clockInsert(table, row, clocks);
    const pending = h.all("PRAGMA foreign_key_check");
    assert.ok(pending.some(r => r.table === table && r.parent === "fleet_rotate_child_ref"), `${table}: actual deferred X edge`);
    for (const column of columns) {
      refuse(() => h.db.prepare(`UPDATE ${table} SET ${column}=NULL WHERE ${idColumn}=?`).run(id),
        /rotate ownership is immutable/, `${table}: immutable ${column}`);
    }
    refuse(() => h.db.prepare(`UPDATE ${table} SET rotate_operation_id=? WHERE ${idColumn}=?`).run(randomUUID(), id),
      /rotate ownership is immutable/, table + ": cannot reparent");
    refuse(() => h.db.prepare(`DELETE FROM ${table} WHERE ${idColumn}=?`).run(id), /rotate-owned row is retained/, table + ": retained");
    const writable = h.all(`PRAGMA table_xinfo(${table})`).filter(r => r.hidden === 0n).map(r => String(r.name));
    const stored = h.all(`SELECT * FROM ${table} WHERE ${idColumn}=?`, [id])[0]!;
    for (const recursive of [0, 1]) {
      h.db.exec(`PRAGMA recursive_triggers=${recursive}`);
      try {
        for (const syntax of ["REPLACE", "INSERT OR REPLACE"]) {
          refuse(() => h.db.prepare(`${syntax} INTO ${table} (${writable.join(",")}) VALUES (${writable.map(() => "?").join(",")})`)
            .run(...writable.map(c => stored[c]!)), replacementReason[table]!, `${table}: ${syntax}, recursive=${recursive}`);
        }
      } finally { h.db.exec("PRAGMA recursive_triggers=ON"); }
    }
    seen.push({ table, row: { ...row } });
  };
  const ref: H["ref"] = (ordinal, kind, id) => {
    const concrete = seen.find(x => x.row.rotate_step_ordinal === ordinal && x.row.rotate_child_kind === kind && x.row.rotate_child_authority_id === id);
    assert.ok(concrete, "probe ref must follow its actual complete concrete row");
    const pending = h.all("PRAGMA foreign_key_check");
    assert.ok(pending.some(r => r.table === concrete.table && r.parent === "fleet_rotate_child_ref"));
    // Other deferred owner edges may also be pending here. This proves failed COMMIT with the
    // actual X edge present; it does not claim X is the only unresolved edge in every prefix.
    refuse(() => h.db.exec("COMMIT"), /FOREIGN KEY constraint failed/, concrete.table + ": missing X COMMIT");
    assert.equal("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction, true);
    const row: Row = { ...Object.fromEntries(columns.map(c => [c.slice(7), concrete.row[c]!])),
      lifecycle_ref_authority_id: kind === "DRAIN" || kind === "STARTUP_BATCH" ? id : null, created_at_ms: 0 };
    const mismatches: Row = { operation_id: randomUUID(), step_ordinal: ordinal + 1, scope_claim_id: randomUUID(),
      scope_claim_epoch: Number(row.scope_claim_epoch) + 1, scope_id: "0".repeat(32), scope_claim_kind: "UP",
      scope_claim_shape: "UP_FROM_IDLE", immutable_request_digest: "f".repeat(64),
      child_kind: kind === "RETIREMENT" ? "STARTUP_ROUTE" : "RETIREMENT", child_authority_id: randomUUID(),
      creator_executor_epoch: Number(row.creator_executor_epoch) + 1,
      creator_deployment_epoch: Number(row.creator_deployment_epoch) + 1, immutable_child_digest: "f".repeat(64) };
    for (const [column, value] of Object.entries(mismatches)) {
      assert.notEqual(value, row[column]);
      refuse(() => h.clockInsert("fleet_rotate_child_ref", { ...row, [column]: value }, { created_at_ms: NOW }),
        /rotate concrete child missing or mismatched/, `${concrete.table}: exact X tuple ${column}`);
    }
    h.ref(ordinal, kind, id);
    refuse(() => h.ref(ordinal, kind, id), /rotate child ordinal must increase/, concrete.table + ": global ordinal retained");
  };
  const finish = (expectedKinds: readonly string[]) => {
    assert.deepEqual([...new Set(seen.map(r => String(r.row.rotate_child_kind)))].sort(), [...expectedKinds].sort());
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), [], "selected complete transaction prefix must leave no pending FK");
    for (const { table, row } of seen) {
      const actual = h.all(`SELECT ${columns.join(",")} FROM ${table} WHERE ${owners[table]}=?`, [row[owners[table]!]!]);
      assert.equal(actual.length, 1);
      assert.deepEqual(columns.map(c => String(actual[0]![c])), columns.map(c => String(row[c])), "retained ownership after full trajectory");
      assert.equal(h.all("SELECT 1 FROM fleet_rotate_child_ref WHERE operation_id=? AND step_ordinal=? AND child_kind=? AND child_authority_id=?",
        [h.op, row.rotate_step_ordinal!, row.rotate_child_kind!, row.rotate_child_authority_id!]).length, 1);
      refuse(() => h.db.prepare(`DELETE FROM ${table} WHERE ${owners[table]}=?`).run(row[owners[table]!]!),
        /rotate-owned row is retained/, table + ": retained after full trajectory");
      for (const ordinary of h.all(`SELECT * FROM ${table} WHERE rotate_operation_id IS NULL`)) {
        refuse(() => h.db.prepare(`UPDATE ${table} SET ${columns.map(c => c + "=?").join(",")} WHERE ${owners[table]}=?`)
          .run(...columns.map(c => row[c]!), ordinary[owners[table]!]!), /rotate ownership is immutable/,
          table + ": actual earlier ordinary row cannot attach");
      }
    }
  };
  return { insert, ref, finish };
}
