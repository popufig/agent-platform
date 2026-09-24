// Research checks injected after the complete frozen B3 fixture is committed.
// The generic native projection helper is test code, not a proposed recipient ABI.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as q from './.stage-05-b3-discovery-literals-20260918.mjs';
import {eventByKey,attemptsByRequest} from './.stage-05-b2-discovery-literals-20260918.mjs';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration,decodeReference} from './.stage-05-reference-queries-20260918.mjs';

const bytes=(s:string)=>Buffer.from(s,'utf8');
const utf8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const cs=packet.literals.filter((l:any)=>l.key==='mutations__config_version');
assert.equal(cs.length,1);
const scope=['org_id','agent_id','session_id'];
const values=(r:any,fields:string[])=>fields.map(f=>bytes(r[f]));
export async function checkB3Discovery(t:any,h:any,ingress:any,navigation:any){
  const used=new Set<string>();
  function read(l:any,bindings:any[]){
    assert.equal(bindings.length,l.binds.length);
    return h.all(l.sql,bindings).map((r:any)=>{
      assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
      const result:any=Object.create(null);
      for(const f of l.fields){
        const storage=r[f+'_storage'],value=r[f+'_value'];
        if(storage==='null'){assert.equal(value,null);result[f]=null;}
        else if(f==='audit_sequence'||f==='attempt_ordinal'){assert.equal(storage,'integer');assert.equal(typeof value,'bigint');assert.ok(value>0n);result[f]=value;}
        else{assert.equal(storage,'text');assert.ok(value instanceof Uint8Array);result[f]=utf8.decode(value);assert.deepEqual(bytes(result[f]),Buffer.from(value));}
      }
      return result;
    });
  }
  function positive(name:string,bindings:any[]){const rows=read((q as any)[name],bindings);assert.ok(rows.length>0,name);used.add(name);return rows;}
  function configFor(row:any,field:string){
    const rows=h.all(cs[0].sql,values(row,[...scope,field]));assert.equal(rows.length,1,'separate exact mutation parent');
    const c=decodeExactConfiguration(rows[0]);
    const refs=h.all(byConfiguration,[bytes(c.org_id),bytes(c.agent_id),c.config_version]).map(decodeReference);
    assert.equal(refs.length,2,'nonzero Tool and Skill siblings');
    assert.deepEqual(new Set(refs.map((r:any)=>r.asset_kind)),new Set(['TOOL_MANIFEST','SKILL']));
    return c;
  }
  const before=h.all('SELECT total_changes() AS n')[0].n;
  await t.test('B3 fixed Agent/Session selections retain every local family and exclude the second Session',()=>{
    const counts:any={action:3,attempt:3,firstPlan:3,entry:3,producer:1,effect:5,audit:7};
    for(const family of Object.keys(counts)){
      assert.equal(positive(family+'Agent',[bytes(h.S.agent_id)]).length,counts[family]);
      assert.equal(positive(family+'Session',[bytes(h.S.session_id)]).length,counts[family]);
      assert.deepEqual(read((q as any)[family+'Session'],[bytes(h.sessions[1].S.session_id)]),[]);
      assert.deepEqual(read((q as any)[family+'Agent'],[bytes('agt_'+'Z'.repeat(22))]),[]);
    }
  });
  await t.test('B3 Action seeds retain all local child relations and reach nonzero C through explicit owner keys',()=>{
    const actions=positive('actionSeed',[bytes(ingress.assertionId),bytes(ingress.traceId)]);
    assert.equal(actions.length,2);
    const nav=positive('actionSeed',[bytes(navigation.assertionId),bytes(navigation.traceId)]);
    assert.equal(nav.length,1);
    for(const a of [...actions,...nav]){
      const key=values(a,[...scope,'action_id']);
      assert.deepEqual(positive('actionByKey',key),[a]);
      const attempts=positive('attemptByAction',key);
      const plans=positive('firstPlanByAction',key);
      const entries=positive('entryByAction',key);
      for(const p of plans)configFor(p,'first_owner_mutation_id');
      for(const child of [...attempts,...entries])configFor(child,'owner_mutation_id');
      for(const e of entries)assert.deepEqual(positive('entryByKey',values(e,[...scope,'entry_id'])),[e]);
      if(a.action_kind==='TURN_RUNTIME_OUTPUT'){
        for(const p of positive('producerByAction',key))configFor(p,'owner_mutation_id');
      }else if(a.action_kind==='ADMIN_TREE_NAVIGATION'){
        const attempts=read(attemptsByRequest,values(a,[...scope,'navigation_request_id']));
        assert.equal(attempts.length,1);for(const p of attempts)configFor(p,'admin_mutation_id');
      }else{
        const event=read(eventByKey,values(a,[...scope,'source_application_id','source_installation_id','source_conversation_id','source_event_id']));
        assert.equal(event.length,1);configFor(event[0],'accepted_owner_mutation_id');
      }
      for(let i=0;i<key.length;i++){
        const wrong=[...key];wrong[i]=bytes('not-the-stored-key');
        for(const name of ['actionByKey','attemptByAction','firstPlanByAction','entryByAction','producerByAction'])
          assert.deepEqual(read((q as any)[name],wrong),[],name+' requires full scope');
      }
    }
  });
  await t.test('B3 selected mutation finds Action, producer and effect relations; all effect audits remain linked',()=>{
    const mutation=[...Object.values(h.S),'11111111-1111-4111-8111-111111111111'].map(v=>bytes(v as string));
    for(const name of ['attemptByMutation','firstPlanByMutation','entryByMutation','producerByMutation']){
      for(const r of positive(name,mutation)){
        assert.equal(positive('actionByKey',values(r,[...scope,'action_id'])).length,1);
        configFor(r,name==='firstPlanByMutation'?'first_owner_mutation_id':'owner_mutation_id');
      }
    }
    const effects=positive('effectByMutation',mutation);assert.equal(effects.length,5);
    let auditCount=0;
    for(const e of effects){
      const key=values(e,[...scope,'effect_id']);
      assert.deepEqual(positive('effectByKey',key),[e]);configFor(e,'owner_mutation_id');
      const audits=positive('auditByEffect',key);auditCount+=audits.length;
      for(const a of audits)assert.equal(a.effect_id,e.effect_id);
      for(let i=0;i<key.length;i++){
        const wrong=[...key];wrong[i]=bytes('not-the-stored-key');
        assert.deepEqual(read(q.effectByKey,wrong),[]);assert.deepEqual(read(q.auditByEffect,wrong),[]);
      }
    }
    assert.equal(auditCount,7);
    for(const name of ['attemptByMutation','firstPlanByMutation','entryByMutation','producerByMutation','effectByMutation'])
      for(let i=0;i<mutation.length;i++){
        const wrong=[...mutation];wrong[i]=bytes('not-the-stored-key');assert.deepEqual(read((q as any)[name],wrong),[]);
      }
  });
  await t.test('all 28 B3 statements have nonempty controls and no DML or parent JOIN',()=>{
    assert.deepEqual([...used].sort(),[...q.literalNames].sort());
    for(const name of q.literalNames){
      const l=(q as any)[name];assert.doesNotMatch(l.sql,/\b(?:JOIN|LIMIT|rowid|storage_row_id)\b/iu);
      assert.deepEqual(read(l,l.binds.map(()=>null)),[]);
    }
    assert.equal(h.all('SELECT total_changes() AS n')[0].n,before,'discovery checks perform no DML');
    assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
  });
}
