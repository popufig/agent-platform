/** Complete real-parent attempts, including COMMIT; no fake route or Session parents. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFleetCaptureGraphV12,createFleetActiveGraphV12,TEST_NOW as NOW} from './session-claim-purpose-v12-capture-test-support.ts';
import {createFleetIntentGraphV12} from './session-claim-purpose-v12-fleet-test-support.ts';
for(const driver of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driver}: unowned CAPTURING to HOT cannot bypass capture recovery`,async t=>{
    const h=await createFleetCaptureGraphV12(t,driver),{db,all,S}=h;
    try{
      const before=all('SELECT * FROM platform_session_execution');db.exec('BEGIN IMMEDIATE');
      assert.throws(()=>{
        db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',row_version=row_version+1,
          updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
        db.exec('COMMIT');
      },/lifecycle|FOREIGN KEY constraint failed/u);
      if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
      assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
  for(const target of ['COLD','WARM','CAPTURING'] as const) test(`${driver}: unowned HOT to ${target} cannot commit`,async t=>{
    const h=await createFleetActiveGraphV12(t,driver),{db,all,S}=h;
    try {
      const before=all('SELECT * FROM platform_session_execution');
      db.exec('BEGIN IMMEDIATE');
      assert.throws(()=>{
        db.prepare(`UPDATE platform_session_execution SET lifecycle_state=?,
          current_route_id=CASE WHEN ?='CAPTURING' THEN current_route_id END,
          current_generation=CASE WHEN ?='CAPTURING' THEN current_generation END,
          row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
          WHERE org_id=? AND agent_id=? AND session_id=?`).run(target,target,target,...Object.values(S));
        db.exec('COMMIT');
      },/lifecycle|FOREIGN KEY constraint failed/u);
      if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
      assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
  test(`${driver}: unowned RESTORING to NEW cannot discard the prepared blocker`,async t=>{
    const h=await createFleetIntentGraphV12(t,driver),{db,all,S}=h;
    try {
      db.exec('BEGIN IMMEDIATE');
      assert.throws(()=>{
        db.prepare(`UPDATE platform_session_execution SET lifecycle_state='NEW',prepared_route_id=NULL,
          row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
        db.exec('COMMIT');
      },/lifecycle|FOREIGN KEY constraint failed/u);
      if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
}
