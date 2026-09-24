// Disposable complete-parent research probes; not a Stage5 production classifier.
import assert from 'node:assert/strict';
import * as old from './.stage-05-a-serialized-locators-20260919.mjs';
import * as q from './.stage-05-a-serialized-locators-20260919-r2.mjs';
import {parseCanonicalBindingV4Envelope} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
const bytes=(v:any)=>Buffer.from(JSON.stringify(v));
const text=(v:Uint8Array)=>Buffer.from(v).toString('utf8');
export async function checkASerialized(t:any,h:any,binding:any){
  const {db,all}=h;
  const schema=()=>all('SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY type,name');
  const expectedSchema=schema();
  const read=()=>{
    const roots=all(q.bindingSerializedCandidates),members=all(q.memberSerializedCandidates);
    assert.equal(roots.length,1);assert.equal(members.length,2);
    for(const r of roots){assert.equal(r.binding_id_storage,'text');assert.equal(text(r.binding_id_value),binding.bindingId);
      assert.equal(r.publication_epoch_storage,'integer');assert.equal(r.publication_epoch_value,1n);
      assert.equal(r.payload_storage,'blob');assert.equal(r.envelope_storage,'blob');
    }
    for(const m of members){assert.equal(m.assets_storage,'blob');assert.equal(m.org_id_storage,'text');assert.equal(m.agent_id_storage,'text');
      assert.equal(m.session_id_storage,'text');assert.equal(m.config_version_storage,'integer');assert.equal(m.config_version_value,h.C.config_version);
      assert.equal(m.publication_epoch_storage,'integer');assert.equal(m.publication_epoch_value,1n);assert.equal(m.member_ordinal_storage,'integer');}
    return {root:roots[0],members,payload:q.payloadLocators(roots[0].payload_value),envelope:q.envelopeLocators(roots[0].envelope_value),
      projected:members.map((m:any)=>q.memberAssetLocators(m.assets_value))};
  };
  const p=JSON.parse(text(binding.payloadBytes)),e=JSON.parse(text(binding.envelopeBytes));
  const tool=p.product_members[0].assets.find((a:any)=>a.asset_kind==='TOOL_MANIFEST').asset_version_id;
  const skill=p.product_members[0].assets.find((a:any)=>a.asset_kind==='SKILL').asset_version_id;
  const decoy='skv_AgICAgICAgICAgICAgICAg';
  const memberTool=(o:any)=>o.representation==='LOCATED'&&o.assets.some((a:any)=>a.kind==='TOOL_MANIFEST'&&a.id===tool);
  await t.test('A typed payload/envelope/member positions retain both Sessions and reject image-text decoys',()=>{
    const changes=all('SELECT total_changes() AS n')[0].n,r=read();
    assert.equal(r.payload.representation,'LOCATED');assert.deepEqual(r.envelope,r.payload);
    assert.equal(r.payload.members.length,2);assert.equal(r.payload.members.flatMap((m:any)=>m.assets).length,4);
    for(const m of r.payload.members){assert.equal(m.orgId,h.S.org_id);assert.equal(m.agentId,h.S.agent_id);assert.equal(m.configVersion,h.C.config_version);assert.equal(m.configurationDigest,h.C.configuration_digest);assert.equal(m.resolvedBundleDigest,h.C.resolved_bundle_digest);}
    assert(r.projected.every(memberTool));
    for(const observation of [r.payload,r.envelope]){
      assert.equal(q.payloadAgentMatch(observation,h.S.agent_id),'MATCH');
      for(const s of h.sessions)assert.equal(q.payloadSessionMatch(observation,s.S.session_id),'MATCH');
      assert.equal(q.payloadToolMatch(observation,tool),'MATCH');assert.equal(q.payloadSkillMatch(observation,skill),'MATCH');
      assert.equal(q.payloadSkillMatch(observation,decoy),'NO_MATCH');assert.equal(q.payloadToolMatch(observation,skill),'NO_MATCH');
      assert.equal(q.payloadAgentMatch(observation,'agt_'+'Z'.repeat(22)),'NO_MATCH');
      assert.equal(q.payloadSessionMatch(observation,'ses_'+'Z'.repeat(22)),'NO_MATCH');
    }
    assert(Buffer.from(r.root.payload_value).includes(Buffer.from(decoy)));
    assert(!Buffer.from(r.root.envelope_value).includes(Buffer.from(tool)));
    assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
  });
  const replaceTools=(payload:any)=>{
    for(const m of payload.product_members)for(const a of m.assets)if(a.asset_kind==='TOOL_MANIFEST')a.asset_version_id='tmv_'+'Z'.repeat(22);
    return payload;
  };
  async function mutate(label:string,table:string,statement:string,value:Buffer,check:()=>void){
    await t.test(label,()=>{
      db.exec('SAVEPOINT a_serialized_disagreement');
      try{
        const triggers=all("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name=? ORDER BY name",[table]);
        for(const trigger of triggers){assert.match(trigger.name,/^[a-zA-Z_][a-zA-Z_0-9]*$/u);db.exec('DROP TRIGGER '+trigger.name);}
        db.prepare(statement).run(value,binding.bindingId);
        for(const trigger of triggers)db.exec(trigger.sql);
        assert.deepEqual(schema(),expectedSchema);assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
        check();
      }finally{db.exec('ROLLBACK TO a_serialized_disagreement; RELEASE a_serialized_disagreement');}
      assert.deepEqual(schema(),expectedSchema);assert.deepEqual(read().payload,read().envelope);
    });
  }
  const changed=replaceTools(JSON.parse(text(binding.payloadBytes)));
  await mutate('member-only reverse selection misses a Tool still independently retained in payload and envelope',
    'fleet_deployment_binding_members','UPDATE fleet_deployment_binding_members SET assets_canonical_bytes=? WHERE binding_id=?',bytes(changed.product_members[0].assets),()=>{
      const r=read();assert.equal(r.projected.some(memberTool),false);assert.equal(q.payloadToolMatch(r.payload,tool),'MATCH');assert.equal(q.payloadToolMatch(r.envelope,tool),'MATCH');
    });
  await mutate('payload-only reverse selection misses a Tool still in envelope and both member projections',
    'fleet_deployment_bindings','UPDATE fleet_deployment_bindings SET canonical_payload_bytes=? WHERE binding_id=?',bytes(changed),()=>{
      const r=read();assert.equal(q.payloadToolMatch(r.payload,tool),'NO_MATCH');assert.equal(q.payloadToolMatch(r.envelope,tool),'MATCH');assert(r.projected.every(memberTool));
      assert.notDeepEqual(Buffer.from(r.root.payload_value),parseCanonicalBindingV4Envelope(r.root.envelope_value).payloadBytes);
    });
  await mutate('envelope-only reverse selection misses a Tool still in payload and member projections',
    'fleet_deployment_bindings','UPDATE fleet_deployment_bindings SET canonical_envelope_bytes=? WHERE binding_id=?',bytes({...e,payload_base64:bytes(changed).toString('base64')}),()=>{
      const r=read();assert.equal(q.payloadToolMatch(r.envelope,tool),'NO_MATCH');assert.equal(q.payloadToolMatch(r.payload,tool),'MATCH');assert(r.projected.every(memberTool));
      assert.throws(()=>parseCanonicalBindingV4Envelope(r.root.envelope_value),/immutable_product_set_digest does not match exact product_members bytes/u);
    });
  const embeddedScope=JSON.parse(text(binding.payloadBytes));
  embeddedScope.product_members[0].agent_id='agt_'+'Z'.repeat(22);
  embeddedScope.product_members[0].session_id='ses_'+'Z'.repeat(22);
  await mutate('normalized Agent/Session rows cannot exclude independent payload identity occupants',
    'fleet_deployment_bindings','UPDATE fleet_deployment_bindings SET canonical_payload_bytes=? WHERE binding_id=?',bytes(embeddedScope),()=>{
      const r=read(),m=embeddedScope.product_members[0];
      assert.equal(all('SELECT binding_id FROM fleet_deployment_binding_members WHERE agent_id=?',[m.agent_id]).length,0);
      assert.equal(all('SELECT binding_id FROM fleet_deployment_binding_members WHERE session_id=?',[m.session_id]).length,0);
      assert.equal(q.payloadAgentMatch(r.payload,m.agent_id),'MATCH');assert.equal(q.payloadSessionMatch(r.payload,m.session_id),'MATCH');
      assert.equal(q.payloadAgentMatch(r.envelope,m.agent_id),'NO_MATCH');assert.equal(q.payloadSessionMatch(r.envelope,m.session_id),'NO_MATCH');
    });
  await mutate('normalized Agent/Session rows and direct payload cannot exclude encoded envelope occupants',
    'fleet_deployment_bindings','UPDATE fleet_deployment_bindings SET canonical_envelope_bytes=? WHERE binding_id=?',bytes({...e,payload_base64:bytes(embeddedScope).toString('base64')}),()=>{
      const r=read(),m=embeddedScope.product_members[0];
      assert.equal(all('SELECT binding_id FROM fleet_deployment_binding_members WHERE agent_id=?',[m.agent_id]).length,0);
      assert.equal(all('SELECT binding_id FROM fleet_deployment_binding_members WHERE session_id=?',[m.session_id]).length,0);
      assert.equal(q.payloadAgentMatch(r.envelope,m.agent_id),'MATCH');assert.equal(q.payloadSessionMatch(r.envelope,m.session_id),'MATCH');
      assert.equal(q.payloadAgentMatch(r.payload,m.agent_id),'NO_MATCH');assert.equal(q.payloadSessionMatch(r.payload,m.session_id),'NO_MATCH');
    });
  await t.test('completely read malformed encoded positions cannot be converted into clean no-match',()=>{
    const duplicate=text(binding.payloadBytes).replace('"product_members":','"product_members":[],"product_members":');
    const badKind=JSON.parse(text(binding.payloadBytes));badKind.product_members[0].assets[0].asset_kind='UNKNOWN';
    const noScope=JSON.parse(text(binding.payloadBytes));delete noScope.product_members[0].org_id;
    for(const value of [Buffer.from(duplicate),Buffer.from([255]),Buffer.from('{'),Buffer.from('null'),bytes(noScope),bytes(badKind),Buffer.from(' '+text(binding.payloadBytes)),Buffer.alloc(8*1024*1024+1)]){
      const o=q.payloadLocators(value);assert.equal(o.representation,'MALFORMED_SOURCE');assert.equal(q.payloadToolMatch(o,tool),'MALFORMED_SOURCE');assert.equal(q.payloadAgentMatch(o,h.S.agent_id),'MALFORMED_SOURCE');
    }
    assert.equal(q.envelopeLocators(bytes({...e,payload_base64:e.payload_base64+' '})).representation,'MALFORMED_SOURCE');
    assert.equal(q.envelopeLocators(bytes({...e,document_version:3})).representation,'MALFORMED_SOURCE');
    assert.equal(q.memberAssetLocators(Buffer.from('[null]')).representation,'MALFORMED_SOURCE');
  });
  await t.test('locator decoding deliberately does not replace full A semantic validation',()=>{
    const notCanonical=JSON.parse(text(binding.payloadBytes));notCanonical.product_members[0].daemon_port=-1;
    const payload=bytes(notCanonical),envelope=bytes({...e,payload_base64:payload.toString('base64')});
    assert.equal(q.payloadToolMatch(q.payloadLocators(payload),tool),'MATCH');
    assert.equal(q.payloadToolMatch(q.envelopeLocators(envelope),tool),'MATCH');
    assert.throws(()=>parseCanonicalBindingV4Envelope(envelope),/daemon_port/u);
    const reordered=JSON.parse(text(binding.payloadBytes));reordered.product_members[0].assets[0].asset_ordinal=99;
    assert.equal(q.payloadToolMatch(q.payloadLocators(bytes(reordered)),tool),'MATCH');
    assert.throws(()=>parseCanonicalBindingV4Envelope(bytes({...e,payload_base64:bytes(reordered).toString('base64')})),/contiguous/u);
    for(const sql of [q.bindingSerializedCandidates,q.memberSerializedCandidates])assert.doesNotMatch(sql,/\b(?:JOIN|LIMIT|rowid|json_extract|instr)\b/iu);
  });

  await t.test('unexpected locator execution faults preserve their exact identity instead of becoming source observations',()=>{
    const original=JSON.stringify;
    for(const [current,previous,input] of [
      [q.payloadLocators,old.payloadLocators,binding.payloadBytes],
      [q.envelopeLocators,old.envelopeLocators,binding.envelopeBytes],
      [q.memberAssetLocators,old.memberAssetLocators,bytes(p.product_members[0].assets)],
    ] as const){
      const fault=new Error('injected locator execution fault');
      let observed:unknown,legacy:any;
      try{
        JSON.stringify=(()=>{throw fault;}) as typeof JSON.stringify;
        legacy=previous(input);
        try{current(input);}catch(error){observed=error;}
      }finally{JSON.stringify=original;}
      assert.equal(legacy.representation,'UNREADABLE','r1 catch-all loses the fault identity');
      assert.equal(observed,fault,'r2 propagates the exact operational fault');
    }
  });
  await t.test('non-native storage and Proxy protocol inputs reject without invoking caller traps',()=>{
    let traps=0;
    const proxy=new Proxy(binding.payloadBytes,{get(){traps++;throw new Error('get trap');},getPrototypeOf(){traps++;throw new Error('prototype trap');}});
    class Subclass extends Uint8Array {}
    for(const input of [{},text(binding.payloadBytes),proxy,new Subclass([123,125]),null]){
      assert.throws(()=>q.payloadLocators(input),/owner-acquired native byte storage/u);
      assert.throws(()=>q.envelopeLocators(input),/owner-acquired native byte storage/u);
      assert.throws(()=>q.memberAssetLocators(input),/owner-acquired native byte storage/u);
    }
    assert.equal(traps,0);
  });

}
