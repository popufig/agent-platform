/** Physical commit-state keys over the complete real predecessor graph. */
import assert from "node:assert/strict";
import test from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 test(`${driver}: live Admin key has exact deferred reverse owner edge`,async t=>{
   const h=await createRealSessionGraphV12(t,driver);
   try{
     const groups=new Map<bigint,ReturnType<typeof h.all>>();
     for(const row of h.all("PRAGMA foreign_key_list(mutations)")){
       assert.ok(typeof row.id==="bigint");
       groups.set(row.id,[...(groups.get(row.id)??[]),row]);
     }
     assert.equal([...groups.values()].filter(rows=>rows[0]!.table==="platform_session_execution"&&rows.some(r=>r.from==="running_admin_operation_id"&&r.to==="current_admin_operation_id")).length,1,"missing exact running Admin -> current PSE deferred edge");
     const sql=h.all("SELECT sql FROM sqlite_schema WHERE name='mutations'")[0]!.sql;
     assert.ok(typeof sql==="string");
     assert.match(sql,/FOREIGN KEY \(org_id, agent_id, session_id, running_admin_operation_id\)\s+REFERENCES platform_session_execution\(org_id, agent_id, session_id, current_admin_operation_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
     const column=h.all("PRAGMA table_xinfo(mutations)").find(c=>c.name==="running_admin_operation_id");
     assert.equal(column?.hidden,2n,"eligibility must be computed, never caller supplied");
     assert.throws(()=>h.db.exec("UPDATE mutations SET running_admin_operation_id=NULL"),/generated column/u);
     assert.throws(()=>h.db.exec("UPDATE route_batches SET published_batch_id=NULL"),/generated column/u);
     assert.throws(()=>h.db.exec("UPDATE route_generations SET required_published_batch_id=NULL"),/generated column/u);
     assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);
   }finally{h.db.close();}
 });
