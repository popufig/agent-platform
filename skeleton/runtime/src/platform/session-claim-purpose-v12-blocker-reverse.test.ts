/** An already committed Fleet intent retains authority until its exact selected members settle. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["batch-abort","scope-idle"] as const)
 test(`${driver}: Fleet blocker reverse ${variant}`,async t=>{
   const h=await createFleetIntentGraphV12(t,driver),{db,all}=h;
   try {
     const before=["route_batches","route_scopes","platform_session_execution","fleet_scope_command_claim"].map(table=>all(`SELECT * FROM ${table}`));
     if(variant==="batch-abort")assert.throws(()=>db.prepare("UPDATE route_batches SET state='ABORTED' WHERE batch_id=?").run(h.batchId),/Fleet selected preparation cannot lose its batch blocker/u);
     if(variant==="scope-idle")assert.throws(()=>db.prepare(`UPDATE route_scopes SET state='IDLE',current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(h.scope),/scope state epoch or batch transition is not exact/u);
     assert.deepEqual(["route_batches","route_scopes","platform_session_execution","fleet_scope_command_claim"].map(table=>all(`SELECT * FROM ${table}`)),before);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
   }finally{db.close();}
 });
