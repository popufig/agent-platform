// Read-only research checks over complete frozen genesis and A binding parents.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as q from './.stage-05-b1-a-discovery-literals-20260919.mjs';
import {sessionBirthConfiguration,decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration,decodeReference} from './.stage-05-reference-queries-20260918.mjs';
const bytes=(v:string)=>Buffer.from(v,'utf8');
const scope=['org_id','agent_id','session_id'];
const bindingKey=['binding_id','binding_digest','publication_epoch'];
const ints=new Set(['publication_epoch','member_ordinal']);
const utf8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const pack=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const memberC=pack.literals.filter((l:any)=>l.table==='fleet_deployment_binding_members');assert.equal(memberC.length,1);
export async function checkB1ADiscovery(t:any,h:any,binding:any){
  const used=new Set<string>();
  const binds=(r:any,fields:string[])=>fields.map(f=>ints.has(f)?r[f]:bytes(r[f]));
  function read(name:string,args:any[]){
    const l=(q as any)[name];assert.equal(args.length,l.binds.length);
    const rows=h.all(l.sql,args).map((r:any)=>{
      assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
      const out:any=Object.create(null);
      for(const f of l.fields){
        if(ints.has(f)){assert.equal(r[f+'_storage'],'integer');assert.equal(typeof r[f+'_value'],'bigint');out[f]=r[f+'_value'];}
        else{assert.equal(r[f+'_storage'],'text');assert.ok(r[f+'_value'] instanceof Uint8Array);out[f]=utf8.decode(r[f+'_value']);assert.deepEqual(bytes(out[f]),Buffer.from(r[f+'_value']));}
      }return out;
    });
    if(rows.length)used.add(name);return rows;
  }
  function refs(rows:any[]){assert.equal(rows.length,1);const c=decodeExactConfiguration(rows[0]);
    const rs=h.all(byConfiguration,[bytes(c.org_id),bytes(c.agent_id),c.config_version]).map(decodeReference);
    assert.equal(rs.length,2);assert.deepEqual(new Set(rs.map((r:any)=>r.asset_kind)),new Set(['TOOL_MANIFEST','SKILL']));return c;
  }
  const changes=h.all('SELECT total_changes() AS n')[0].n;
  await t.test('B1 Session birth attribution selects exact Session C, including independent trace/assertion paths',()=>{
    const source=h.all('SELECT org_id,agent_id,session_id,created_by_actor_assertion_id,created_trace_id FROM platform_sessions ORDER BY session_id');
    assert.equal(source.length,2);assert.equal(read('sessionAgent',[bytes(h.S.agent_id)]).length,2);
    for(const s of source){
      const key=binds(s,scope),expected=read('sessionByKey',key);assert.equal(expected.length,1);
      assert.deepEqual(read('sessionId',[bytes(s.session_id)]),expected);
      assert.deepEqual(read('sessionSeed',[bytes(s.created_by_actor_assertion_id),bytes('absent-trace')]),expected);
      assert.deepEqual(read('sessionSeed',[bytes('absent-assertion'),bytes(s.created_trace_id)]),expected);
      const c=refs(h.all(sessionBirthConfiguration,key));assert.equal(c.config_version,h.C.config_version);
      for(let i=0;i<key.length;i++){const wrong=[...key];wrong[i]=bytes('absent-key');assert.deepEqual(read('sessionByKey',wrong),[]);assert.deepEqual(h.all(sessionBirthConfiguration,wrong),[]);}
    }
    assert.deepEqual(read('sessionSeed',[bytes('absent-assertion'),bytes('absent-trace')]),[]);
  });
  await t.test('B1 allocator source keys independently lead to both complete Session birth relations',()=>{
    const all=read('allocatorAgent',[bytes(h.S.agent_id)]);assert.equal(all.length,2);
    for(const a of all){const key=binds(a,scope);assert.deepEqual(read('allocatorByKey',key),[a]);assert.deepEqual(read('allocatorSession',[bytes(a.session_id)]),[a]);
      assert.equal(read('sessionByKey',key).length,1);refs(h.all(sessionBirthConfiguration,key));
      for(let i=0;i<key.length;i++){const wrong=[...key];wrong[i]=bytes('absent-key');assert.deepEqual(read('allocatorByKey',wrong),[]);}
    }
    assert.deepEqual(read('allocatorSession',[bytes('ses_'+'Z'.repeat(22))]),[]);
  });
  await t.test('A trace and member roots retain complete sibling membership and exact per-member C',()=>{
    const roots=read('bindingTrace',[bytes('trc_'+'Y'.repeat(22))]);assert.equal(roots.length,1);
    assert.equal(roots[0].binding_id,binding.bindingId);assert.deepEqual(read('bindingById',[bytes(binding.bindingId)]),roots);
    const members=read('membersByBinding',binds(roots[0],bindingKey));assert.equal(members.length,2);
    assert.deepEqual(read('memberAgent',[bytes(h.S.agent_id)]),members);
    for(const m of members){
      assert.deepEqual(read('memberSession',[bytes(m.session_id)]),[m]);
      assert.deepEqual(read('membersByBinding',binds(m,bindingKey)),members,'one Session hit retains the other binding member');
      const key=binds(m,[...bindingKey,'member_ordinal']);assert.deepEqual(read('memberByKey',key),[m]);
      refs(h.all(memberC[0].sql,key));assert.equal(read('sessionByKey',binds(m,scope)).length,1);
      for(let i=0;i<key.length;i++){const wrong=[...key];wrong[i]=typeof wrong[i]==='bigint'?999n:bytes('absent-key');assert.deepEqual(read('memberByKey',wrong),[]);assert.deepEqual(h.all(memberC[0].sql,wrong),[]);}
    }
    for(let i=0;i<bindingKey.length;i++){const wrong=binds(roots[0],bindingKey);wrong[i]=typeof wrong[i]==='bigint'?999n:bytes('absent-key');assert.deepEqual(read('membersByBinding',wrong),[]);}
    assert.deepEqual(read('bindingTrace',[bytes('absent-trace')]),[]);assert.deepEqual(read('memberSession',[bytes('absent-session')]),[]);
  });
  await t.test('all 13 B1/A fixed locators have positive native controls and no DML or parent JOIN',()=>{
    assert.deepEqual([...used].sort(),[...q.literalNames].sort());
    for(const name of q.literalNames){const l=(q as any)[name];assert.doesNotMatch(l.sql,/\b(?:JOIN|LIMIT|rowid)\b/iu);assert.deepEqual(read(name,l.binds.map(()=>null)),[]);}
    assert.equal(h.all('SELECT total_changes() AS n')[0].n,changes);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
  });
}
