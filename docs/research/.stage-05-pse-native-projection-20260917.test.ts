// Research-only SQL/native candidate on existing complete physical ancestry.
import assert from 'node:assert/strict';
import test from 'node:test';
import { executionForRealGraphForTestV12 } from '../../skeleton/runtime/src/platform/session-execution-v12-real-parent-test-support.ts';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {fields,projectionSql,decodeNativeProjection} from './.stage-05-pse-native-projection-20260917.mjs';

for(const driver of ['node:sqlite','better-sqlite3'] as const){
  test(`${driver}: fixed same-Session PSE native projection`,async t=>{
    let parentObservation:Record<string,unknown>|undefined;
    const h=executionForRealGraphForTestV12(await createRealSessionGraphV12(t,driver,1,2,db=>{
      const q=db.prepare(`SELECT
        (SELECT count(*) FROM platform_service_principals) AS service_parents,
        (SELECT count(*) FROM platform_agent_config_versions) AS configuration_parents,
        (SELECT count(*) FROM platform_sessions) AS sessions,
        (SELECT count(*) FROM platform_session_execution) AS executions`);
      if('setReadBigInts' in q)q.setReadBigInts(true);else q.safeIntegers(true);
      parentObservation=q.get() as Record<string,unknown>;
    }));
    const bytes=(v:string)=>new TextEncoder().encode(v);
    const scope=(i:number)=>Object.values(h.sessions[i]!.S).map(v=>bytes(v as string));
    const before=h.snapshot();
    assert.equal(fields.length,23);
    assert.deepEqual(h.all('PRAGMA table_xinfo(platform_session_execution)').map(r=>r.name),fields.map(f=>f.name));
    await t.test('existing service/configuration parents do not imply a current Session fact',()=>{
      assert.ok(parentObservation);
      assert.equal(parentObservation.service_parents,1n);
      assert.ok((parentObservation.configuration_parents as bigint)>=1n);
      assert.equal(parentObservation.sessions,0n);
      assert.equal(parentObservation.executions,0n);
      // Read during existing fixture construction, not a proved ACTIVE classifier
      // snapshot or a complete clean-absence verdict for any route.
    });
    await t.test('all 23 current field names and 46 raw projection coordinates',()=>{
      for(const index of [0,1]){
        const rows=h.all(projectionSql,scope(index));assert.equal(rows.length,1);
        assert.equal(Object.keys(rows[0]!).length,46);
        const decoded=decodeNativeProjection(rows[0]!);
        assert.deepEqual({...decoded},{...h.current(index)});
        assert.equal(decoded.lifecycle_state,'NEW');
        assert.equal(decoded.workspace_last_used_at_ms,null);
        assert.equal(decoded.workspace_last_use_mutation_id,null);
        assert.equal(decoded.ownerless_restoring_session_id,null);
      }
    });
    await t.test('the three exact scope coordinates independently constrain selection',()=>{
      for(const coordinate of [0,1,2]){
        const bindings=scope(0);bindings[coordinate]=bytes('not-the-stored-scope');
        assert.deepEqual(h.all(projectionSql,bindings),[]);
      }
      assert.notEqual(h.sessions[0]!.S.session_id,h.sessions[1]!.S.session_id);
      assert.notDeepEqual(decodeNativeProjection(h.all(projectionSql,scope(0))[0]!),
        decodeNativeProjection(h.all(projectionSql,scope(1))[0]!));
      // Executed query mutant loses Session isolation and is caught by cardinality.
      const missingSession=projectionSql.replace('\n  AND CAST(session_id AS BLOB) = ?','');
      assert.notEqual(missingSession,projectionSql);
      assert.equal(h.all(missingSession,scope(0).slice(0,2)).length,2);
    });
    await t.test('text is bytes; malformed UTF-8 is not silently replaced',()=>{
      const malformed=projectionSql.replace('CAST(cwd AS BLOB) AS cwd_value',"X'80' AS cwd_value");
      assert.notEqual(malformed,projectionSql);
      assert.throws(()=>decodeNativeProjection(h.all(malformed,scope(0))[0]!),/encoded data|encoding|UTF-8/i);
      const bom=projectionSql.replace('CAST(cwd AS BLOB) AS cwd_value',"X'efbbbf2f776f726b7370616365' AS cwd_value");
      assert.equal(decodeNativeProjection(h.all(bom,scope(0))[0]!).cwd,'\uFEFF/workspace');
      // Preserving bytes is not acceptance of this cwd by B1's path semantics.
    });
    await t.test('SQL coercion cannot replace native representation evidence',()=>{
      const coerced=projectionSql.replace('row_version AS row_version_value','CAST(row_version AS TEXT) AS row_version_value');
      assert.throws(()=>decodeNativeProjection(h.all(coerced,scope(0))[0]!),/lossless integer/);
      const falseClass=projectionSql.replace('typeof(row_version) AS row_version_storage',"'text' AS row_version_storage");
      assert.throws(()=>decodeNativeProjection(h.all(falseClass,scope(0))[0]!),/native storage class/);
    });
    await t.test('signed-64 extrema survive the driver projection without Number conversion',()=>{
      for(const value of ['9223372036854775807','-9223372036854775808']){
        const exact=projectionSql.replace('row_version AS row_version_value',`${value} AS row_version_value`);
        assert.equal(decodeNativeProjection(h.all(exact,scope(0))[0]!).row_version,BigInt(value));
      }
      // Negative row_version is a semantic rejection, not an integer-storage failure.
    });
    await t.test('null representation and exact field completeness are not inferred',()=>{
      const row=h.all(projectionSql,scope(0))[0]!;
      assert.throws(()=>decodeNativeProjection({...row,prepared_route_id_value:new Uint8Array()}),/null storage/);
      const incomplete={...row};delete incomplete.workspace_last_used_at_ms_storage;
      assert.throws(()=>decodeNativeProjection(incomplete),/exact fixed native projection/);
      assert.throws(()=>decodeNativeProjection({...row,extra:'not allowed'}),/exact fixed native projection/);
    });
    assert.deepEqual(h.snapshot(),before,'SELECT-only experiment must preserve all observed tables');
    h.clean();
    t.diagnostic(JSON.stringify({driver,sqlite:h.all('SELECT sqlite_version() AS v')[0]!.v,fields:23,projectionColumns:46,sessionRows:2,productionGateCredit:false}));
  });
}
