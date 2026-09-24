import assert from 'node:assert/strict';
import * as locator from './.stage-05-rotate-serialized-locators-20260919.mjs';
import {generationSession,rotateByKey} from './.stage-05-b1-route-discovery-literals-20260919.mjs';
import {membersByBinding} from './.stage-05-b1-a-discovery-literals-20260919.mjs';
import {payloadLocators,payloadToolMatch} from './.stage-05-a-serialized-locators-20260919-r2.mjs';
import {configurationByKey,decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
const bytes=(s:string)=>Buffer.from(s,'utf8');
const missingSession='ses_'+'Z'.repeat(22),missingTool='tmv_'+'Y'.repeat(22);
export async function checkRotateSerialized(t:any,h:any){
  const {db,all}=h;
  assert.equal('isTransaction' in db?db.isTransaction:db.inTransaction,false);
  const schema=all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
  function observations(){
    const rows=all(locator.serializedCandidates);assert.equal(rows.length,1);
    const r=rows[0];assert.deepEqual(Reflect.ownKeys(r),['operation_id_storage','operation_id_value','request_storage','request_value','terminal_storage','terminal_value']);
    assert.equal(r.operation_id_storage,'text');assert.deepEqual(Buffer.from(r.operation_id_value),bytes(h.op));assert.equal(r.request_storage,'blob');
    assert.equal(r.terminal_storage,r.terminal_value===null?'null':'blob');
    return {r,request:locator.requestLocators(r.request_value),terminal:locator.terminalLocators(r.terminal_value)};
  }
  await t.test('independent request/terminal source positions retain actual C while remaining read-only',()=>{
    const changes=all('SELECT total_changes() AS n')[0].n;db.exec('BEGIN');
    try{
      const {request,terminal}=observations();assert.equal(request.representation,'LOCATED');assert.equal(request.members.length,1);
      assert.equal(request.bindingId,h.binding.binding_id);assert.equal(request.bindingDigest,h.binding.binding_digest);assert.equal(request.bindingEpoch,1n);
      assert.equal(all(membersByBinding.sql,[bytes(request.bindingId),bytes(request.bindingDigest),request.bindingEpoch]).length,1,'returned binding locator binds actual A-native digest without reconstruction');
      assert.equal(request.members[0].sessionId,h.S.session_id);assert.equal(locator.requestSessionMatch(request,h.S.session_id),'MATCH');
      assert.equal(locator.requestSessionMatch(request,missingSession),'NO_MATCH');
      assert.equal(request.members[0].assets.length,0,'declared frozen zero-asset fixture');
      if(terminal.representation!=='ABSENT'){
        assert.equal(terminal.representation,'LOCATED');assert.equal(terminal.operationId,h.op);
        for(const r of terminal.routes)assert.equal(r.sessionId,h.S.session_id);
      }
      for(const c of [...request.members,...(terminal.routes??[])]){
        const rows=all(configurationByKey,[bytes(c.orgId),bytes(c.agentId),c.configVersion]);assert.equal(rows.length,1);
        const parent=decodeExactConfiguration(rows[0]);assert.equal(parent.configuration_digest,c.configurationDigest);assert.equal(parent.resolved_bundle_digest,c.resolvedBundleDigest);
      }
      assert.equal(all('SELECT total_changes() AS n')[0].n,changes);assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
    }finally{db.exec('ROLLBACK');}
  });
  for(const kind of ['request-session','request-tool','request-ambiguous','terminal-session'] as const){
    if(kind==='terminal-session'){
      const o=observations();if(o.terminal.representation!=='LOCATED'||o.terminal.routes.length===0)continue;
    }
    await t.test(`restored-schema ${kind} stays independently selected instead of disappearing behind direct parents`,()=>{
      const original=all('SELECT ordered_desired_fleet_bytes,terminal_result_bytes FROM fleet_rotate_operation WHERE operation_id=?',[h.op])[0];
      const direct=all(rotateByKey.sql,[bytes(h.op)]);
      const aPayload=all('SELECT canonical_payload_bytes FROM fleet_deployment_bindings WHERE binding_id=?',[h.binding.binding_id])[0].canonical_payload_bytes;
      const field=kind==='terminal-session'?'terminal_result_bytes':'ordered_desired_fleet_bytes';
      let altered:any=JSON.parse(Buffer.from(original[field]).toString('utf8'));
      if(kind==='request-session')altered.payload.product_members[0].session_id=missingSession;
      if(kind==='request-tool')altered.payload.product_members[0].assets=[{asset_kind:'TOOL_MANIFEST',asset_ordinal:0,asset_version_id:missingTool,asset_digest:'sha256:'+'a'.repeat(64)}];
      if(kind==='terminal-session')altered.routes[0].session_id=missingSession;
      let encoded=bytes(JSON.stringify(altered));
      if(kind==='request-ambiguous')encoded=bytes(Buffer.from(original[field]).toString('utf8').replace('{','{"binding_id":"ambiguous",'));
      db.exec('SAVEPOINT serialized_mutant');
      try{
        const triggers=all("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name='fleet_rotate_operation' ORDER BY name");
        for(const trigger of triggers)db.exec('DROP TRIGGER "'+trigger.name.replaceAll('"','""')+'"');
        db.prepare('UPDATE fleet_rotate_operation SET '+field+'=? WHERE operation_id=?').run(encoded,h.op);
        for(const trigger of triggers)db.exec(trigger.sql);
        assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
        assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
        assert.deepEqual(all(rotateByKey.sql,[bytes(h.op)]),direct,'all direct operation locator fields unchanged');
        const changes=all('SELECT total_changes() AS n')[0].n,{request,terminal}=observations();
        assert.equal(all(generationSession.sql,[bytes(missingSession)]).length,0,'no concrete Session route target');
        if(kind==='request-session'){
          assert.equal(locator.requestSessionMatch(request,missingSession),'MATCH');
          assert.equal(payloadLocators(aPayload).members.some((m:any)=>m.sessionId===missingSession),false);
        }
        if(kind==='request-tool'){
          assert.equal(locator.requestAssetMatch(request,'TOOL_MANIFEST',missingTool),'MATCH');
          assert.equal(payloadToolMatch(payloadLocators(aPayload),missingTool),'NO_MATCH');
        }
        if(kind==='request-ambiguous'){assert.equal(request.representation,'MALFORMED_SOURCE');assert.equal(locator.requestSessionMatch(request,h.S.session_id),'MALFORMED_SOURCE');}
        if(kind==='terminal-session'){
          assert.equal(locator.terminalSessionMatch(terminal,missingSession),'MATCH');assert.equal(locator.requestSessionMatch(request,missingSession),'NO_MATCH');
        }
        assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
      }finally{db.exec('ROLLBACK TO serialized_mutant');db.exec('RELEASE serialized_mutant');}
      assert.deepEqual(all('SELECT ordered_desired_fleet_bytes,terminal_result_bytes FROM fleet_rotate_operation WHERE operation_id=?',[h.op])[0],original);
      assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
    });
  }
}
