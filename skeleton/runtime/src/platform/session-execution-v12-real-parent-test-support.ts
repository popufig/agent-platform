import { DatabaseSync } from "node:sqlite";
/** Private PSE probes on complete real Session ancestry, never fixture parent DDL. */
import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { createRealSessionGraphV12, type SessionGenesisPseProbeForTestV12 } from "./session-authority-v12-real-session-test-support.ts";
import { SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL as NOW } from "./session-execution-v12-schema.ts";

export type PseTestRow = Record<string,string|number|bigint|Uint8Array|null>;
export function executionForRealGraphForTestV12(h:Awaited<ReturnType<typeof createRealSessionGraphV12>>){
  const current=(index=0)=>h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(h.sessions[index]!.S))[0]!;
  const snapshot=()=>["platform_session_execution","platform_session_transcript_versions","platform_session_workspace_versions","mutations"].map(table=>h.all("SELECT * FROM "+table));
  const rollback=()=>{if("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec("ROLLBACK");};
  const update=(assignments:string,bindings:readonly PseTestRow[string][]=[],index=0)=>h.db.prepare("UPDATE platform_session_execution SET "+assignments+
    ",row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?")
    .run(...bindings,...Object.values(h.sessions[index]!.S));
  return {...h,current,snapshot,rollback,update,clean(){assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);}};
}

export async function createExecutionGraphForTestV12(t:TestContext,driver:"node:sqlite"|"better-sqlite3",probe?:SessionGenesisPseProbeForTestV12,sessionCount:1|2=2){
  return executionForRealGraphForTestV12(await createRealSessionGraphV12(t,driver,1,sessionCount,undefined,probe));
}

/** Mutate only the CAS clause of an actual upcoming PSE statement, then execute
 * its unchanged positive control with the same bindings. This is test-side
 * statement instrumentation, not an alternate database authority or fake read.
 */
export function requirePseCasForNextChangeForTestV12(h:Awaited<ReturnType<typeof createRealSessionGraphV12>>,field:string){
  const database=h.db;
  assert.ok(database instanceof DatabaseSync);
  assert.match(field,/^[a-z_]+$/u);
  const original=database.prepare.bind(database);
  let reached=false;
  database.prepare=(sql:string)=>{
    const statement=original(sql);
    if(reached||!/^UPDATE\s+platform_session_execution\b/iu.test(sql.trim())||
      !new RegExp("(?:SET|,)\\s*"+field+"\\s*=","iu").test(sql))return statement;
    return new Proxy(statement,{get(target,key){
      if(key==="run")return (...bindings:Parameters<typeof statement.run>)=>{
        const current=()=>h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(h.S))[0]!;
        const before=current(),withoutCas=sql.replace(/row_version\s*=\s*row_version\s*\+\s*1/iu,"row_version=row_version");
        assert.notEqual(withoutCas,sql,"actual statement must contain its one-row CAS increment");
        assert.throws(()=>original(withoutCas).run(...bindings),
          /update shape mismatch|activation|reconciliation|retirement|Workspace selector|capture/iu,"the actual payload change without CAS must reject");
        assert.deepEqual(current(),before,"failed CAS mutation preserves the exact current row");
        reached=true;
        const result=target.run(...bindings);
        const after=current();
        assert.notDeepEqual(after[field],before[field],"the named payload field must actually change");
        assert.equal(after.row_version,(before.row_version as bigint)+1n);
        return result;
      };
      const value=Reflect.get(target,key,target);
      return typeof value==="function"?value.bind(target):value;
    }});
  };
  return {verify(){assert.equal(reached,true,"real transition did not exercise "+field);},restore(){database.prepare=original;}};
}
