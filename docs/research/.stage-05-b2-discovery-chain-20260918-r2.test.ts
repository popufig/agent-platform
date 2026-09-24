// r2 adds the fixed reverse navigation edges; r1 source and receipt remain unchanged.
// Executed finite B2-local locator paths, not a Stage5 classifier or reader ABI.
import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID,createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as q from './.stage-05-b2-discovery-literals-20260918.mjs';
import {requestByKey,attemptsByMutation} from './.stage-05-b2-navigation-closure-literals-20260918.mjs';
import {createRealSessionGraphV12} from './.stage-05-nonzero-reference-session-20260918.ts';
import {createOrdinaryCarrierGraphForTestV12} from '../../skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts';
import {grantInteractionForTest,insertInteractionAssertionForTest,insertInteractionMutationForTest,
  insertInteractionClockRow,insertSecondInteractionActorForTest,INTERACTION_TEST_NOW as NOW,
} from '../../skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts';
import {commonOperationLocator,directConfigurationLocator} from './.stage-05-common-operation-locator-20260918.mjs';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration,decodeReference} from './.stage-05-reference-queries-20260918.mjs';

const bytes=(s:string)=>Buffer.from(s,'utf8');
const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
type Literal={table:string;fields:string[];binds:string[];sql:string};
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const exactQuery=(key:string)=>{const found=packet.literals.filter((r:any)=>r.key===key);assert.equal(found.length,1);return found[0].sql;};
const cQuery=exactQuery('mutations__config_version');
const targetQuery=exactQuery('platform_ordinary_admin_mutation_purposes__target_config_version');
const native=(h:any,literal:Literal,binds:any[])=>{
  assert.equal(binds.length,literal.binds.length);
  return h.all(literal.sql,binds).map((row:any)=>{
    assert.deepEqual(Reflect.ownKeys(row),literal.fields.flatMap(k=>[k+'_storage',k+'_value']));
    const result:any=Object.create(null);
    for(const key of literal.fields){
      const type=row[key+'_storage'],value=row[key+'_value'];
      if(type==='null'){assert.equal(value,null);result[key]=null;}
      else if(key==='attempt_ordinal'){
        assert.equal(type,'integer');assert.equal(typeof value,'bigint');assert.ok(value>0n);result[key]=value;
      }else{
        assert.equal(type,'text');assert.ok(value instanceof Uint8Array);const text=decoder.decode(value);
        assert.deepEqual(Buffer.from(text),Buffer.from(value));result[key]=text;
      }
    }
    return result;
  });
};
const key=(row:any,last:string)=>[row.org_id,row.agent_id,row.session_id,row[last]].map(bytes);
const exactC=(h:any,row:any,last:string)=>{
  const observed=h.all(cQuery,key(row,last));assert.equal(observed.length,1,'required mutation parent remains a separate observation');
  return decodeExactConfiguration(observed[0]);
};
const refs=(h:any,c:any)=>h.all(byConfiguration,[bytes(c.org_id),bytes(c.agent_id),c.config_version]).map(decodeReference);
const consume=(h:any,a:any,mutation:string|null,event:string|null)=>insertInteractionClockRow(h,'platform_actor_assertion_consumptions',{
  ...h.S,assertion_id:a.assertionId,consumer_kind:mutation===null?'STEERING_EVENT':'MUTATION',consumer_mutation_id:mutation,
  consumer_source_application_id:event===null?null:h.r.applicationId,
  consumer_source_installation_id:event===null?null:h.r.installationId,
  consumer_source_conversation_id:event===null?null:h.r.conversationId,
  consumer_source_event_id:event,consumed_at_ms:0},{consumed_at_ms:NOW});
const close=(h:any)=>{if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();};
const absent='asn_'+'Z'.repeat(22),noTrace='trc_'+'Z'.repeat(22);

for(const driver of ['node:sqlite','better-sqlite3'] as const){
  test(`${driver}: B2-only trace discovery retains two disjoint Admin roots and both C arms`,async t=>{
    const h=await createOrdinaryCarrierGraphForTestV12(t,driver);t.after(()=>close(h));
    await t.test('all 20 explicit local statements prepare, with no JOIN/LIMIT/rowid/kind exclusion',()=>{
      const literals=[...q.literalNames.map(name=>(q as any)[name]),requestByKey,attemptsByMutation];
      assert.equal(literals.length,20);
      for(const l of literals){
        assert.doesNotMatch(l.sql,/\b(?:JOIN|LIMIT|rowid|mutation_storage_row_id)\b/iu);
        assert.deepEqual(native(h,l,l.binds.map(()=>null)),[]);
      }
    });
    const prior=h.all('SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE config_version=1')[0]!;
    const ids:string[]=[];
    for(let i=0;i<2;i++){
      h.db.exec('BEGIN IMMEDIATE');const owner=h.pending(i);ids.push(owner.id);
      owner.insertParent({target_config_version:prior.config_version,target_configuration_digest:prior.configuration_digest,target_resolved_bundle_digest:prior.resolved_bundle_digest});
      owner.insertRoot({trace_id:noTrace});h.clean();h.db.exec('COMMIT');
    }
    await t.test('two roots missed by R/C seeds are found without caller scope or singleton cap',()=>{
      assert.deepEqual(h.all(commonOperationLocator,['rwo_'+'Z'.repeat(22),absent,'aud_'+'Z'.repeat(22),noTrace].map(bytes)),[]);
      assert.deepEqual(h.all(directConfigurationLocator,[bytes(absent),bytes(noTrace)]),[]);
      const selected=native(h,q.mutationSeed,[bytes(absent),bytes(noTrace)]);
      assert.equal(selected.length,2);assert.deepEqual(new Set(selected.map((r:any)=>r.turn_id)),new Set(ids));
      for(const row of selected){assert.equal(exactC(h,row,'turn_id').config_version,2n);
        const purpose=native(h,q.mutationPurposeByKey,key(row,'turn_id'));assert.equal(purpose.length,1);
        assert.equal(purpose[0].kind,'ADMIN');assert.equal(purpose[0].purpose,'CONFIG_RELOAD');
        const target=h.all(targetQuery,key(row,'turn_id'));assert.equal(target.length,1);
        assert.equal(decodeExactConfiguration(target[0]).config_version,1n);
      }
      assert.equal(native(h,q.mutationAgent,[bytes(h.S.agent_id)]).length,2);
      for(const s of h.sessions)assert.equal(native(h,q.mutationSession,[bytes(s.S.session_id)]).length,1);
    });
  });

  test(`${driver}: steering seed reaches a differently attributed Turn then nonzero C references`,async t=>{
    const h=await createRealSessionGraphV12(t,driver,1,2);t.after(()=>close(h));
    grantInteractionForTest(h,'SESSION_MESSAGE');
    h.db.exec('BEGIN IMMEDIATE');
    const ingress=insertInteractionAssertionForTest(h,'SESSION_MESSAGE'),turnId=randomUUID();
    const turn=insertInteractionMutationForTest(h,turnId,1,ingress,'INTERACTION_TURN');consume(h,ingress,turnId,null);
    const base={...h.S,source_application_id:h.r.applicationId,source_installation_id:h.r.installationId,
      source_conversation_id:h.r.conversationId,accepted_owner_mutation_id:turnId,delivery_state:'ACCEPTED',accepted_at_ms:0};
    insertInteractionClockRow(h,'platform_interaction_events',{...base,source_event_id:turn.eventId,event_kind:'INGRESS',
      canonical_request_bytes:bytes('{}'),canonical_request_digest:turn.digest,queue_ordinal:null,
      origin_actor_id:ingress.actorId,origin_actor_assertion_id:ingress.assertionId,origin_trace_id:ingress.traceId},{accepted_at_ms:NOW});
    assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);h.db.exec('COMMIT');
    h.db.exec('BEGIN IMMEDIATE');
    const secondActor=insertSecondInteractionActorForTest(h);
    const steer=insertInteractionAssertionForTest(h,'SESSION_MESSAGE',secondActor);
    const eventId='steering-'+randomUUID(),request=bytes('{"steer":true}');consume(h,steer,null,eventId);
    insertInteractionClockRow(h,'platform_interaction_events',{...base,source_event_id:eventId,event_kind:'STEERING',
      canonical_request_bytes:request,canonical_request_digest:createHash('sha256').update(request).digest(),queue_ordinal:1,
      origin_actor_id:steer.actorId,origin_actor_assertion_id:steer.assertionId,origin_trace_id:steer.traceId},{accepted_at_ms:NOW});
    assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);h.db.exec('COMMIT');
    await t.test('direct mutation seed is empty while event and consumption each retain their own root',()=>{
      assert.notEqual(steer.actorId,ingress.actorId);
      assert.deepEqual(native(h,q.mutationSeed,[bytes(steer.assertionId),bytes(steer.traceId)]),[]);
      const events=native(h,q.eventSeed,[bytes(steer.assertionId),bytes(steer.traceId)]);
      assert.equal(events.length,1);assert.equal(events[0].accepted_owner_mutation_id,turnId);
      const purpose=native(h,q.mutationPurposeByKey,key(events[0],'accepted_owner_mutation_id'));
      assert.equal(purpose.length,1);assert.equal(purpose[0].kind,'TURN');assert.equal(purpose[0].purpose,'INTERACTION_TURN');
      const c=exactC(h,events[0],'accepted_owner_mutation_id');assert.equal(refs(h,c).length,2);
      const consumptions=native(h,q.consumptionSeed,[bytes(steer.assertionId)]);assert.equal(consumptions.length,1);
      const s=consumptions[0];assert.equal(s.consumer_kind,'STEERING_EVENT');assert.equal(s.consumer_mutation_id,null);
      const eventKey=[s.org_id,s.agent_id,s.session_id,s.consumer_source_application_id,s.consumer_source_installation_id,s.consumer_source_conversation_id,s.consumer_source_event_id].map(bytes);
      const retained=native(h,q.eventByKey,eventKey);assert.equal(retained.length,1);
      assert.deepEqual(exactC(h,retained[0],'accepted_owner_mutation_id'),c);
      // Isolate every source-key coordinate: a failed lookup must not become
      // successful clean absence merely because the source row still exists.
      for(let i=0;i<eventKey.length;i++){const wrong=[...eventKey];wrong[i]=bytes('wrong');assert.deepEqual(native(h,q.eventByKey,wrong),[]);}
      assert.equal(native(h,q.consumptionSeed,[bytes(steer.assertionId)]).length,1);
      assert.equal(native(h,q.consumptionAgent,[bytes(h.S.agent_id)]).length,2);
      assert.equal(native(h,q.consumptionSession,[bytes(h.S.session_id)]).length,2);
      assert.equal(native(h,q.consumptionSession,[bytes(h.sessions[1]!.S.session_id)]).length,0);
      assert.equal(native(h,q.eventAgent,[bytes(h.S.agent_id)]).length,2);
      assert.equal(native(h,q.eventSession,[bytes(h.S.session_id)]).length,2);
      assert.equal(native(h,q.eventSession,[bytes(h.sessions[1]!.S.session_id)]).length,0);
    });
  });

  test(`${driver}: request seed enumerates both retained navigation attempts before C lookup`,async t=>{
    const h=await createRealSessionGraphV12(t,driver,1,2);t.after(()=>close(h));
    grantInteractionForTest(h,'SESSION_TREE_NAVIGATION');
    const requestId='tnr_'+'c'.repeat(22),ids:string[]=[],assertions:any[]=[];
    for(let ordinal=1;ordinal<=2;ordinal++){
      h.db.exec('BEGIN IMMEDIATE');
      const a=insertInteractionAssertionForTest(h,'SESSION_TREE_NAVIGATION');assertions.push(a);
      const id=randomUUID();ids.push(id);
      if(ordinal===1){const b=bytes('{"target":null}');
        insertInteractionClockRow(h,'platform_tree_navigation_requests',{...h.S,navigation_request_id:requestId,
          canonical_request_bytes:b,canonical_request_digest:createHash('sha256').update(b).digest(),requested_target_entry_id:null,
          canonical_options_bytes:bytes('{}'),caller_summary_text:null,origin_actor_id:a.actorId,
          origin_actor_assertion_id:a.assertionId,origin_trace_id:a.traceId,base_transcript_version:0,
          base_physical_head_entry_id:null,base_semantic_leaf_entry_id:null,first_binding_ordinal:1,accepted_at_ms:0},{accepted_at_ms:NOW});
      }
      insertInteractionClockRow(h,'platform_tree_navigation_attempt_bindings',{...h.S,navigation_request_id:requestId,
        attempt_ordinal:ordinal,admin_mutation_id:id,actor_assertion_id:a.assertionId,origin_trace_id:a.traceId,bound_at_ms:0},{bound_at_ms:NOW});
      insertInteractionMutationForTest(h,id,ordinal,a,'TREE_NAVIGATION');consume(h,a,id,null);
      assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);h.db.exec('COMMIT');
      if(ordinal===1){h.db.exec('BEGIN IMMEDIATE');
        h.db.prepare("UPDATE mutations SET status='ABORTED',ended_at_ms="+NOW+' WHERE turn_id=?').run(id);
        h.db.prepare('UPDATE platform_session_execution SET current_admin_operation_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,'+NOW+') WHERE org_id=? AND agent_id=? AND session_id=?').run(...Object.values(h.S));
        h.db.exec('COMMIT');
      }
    }
    await t.test('request-origin seed retains later attempt with a different assertion and trace',()=>{
      const first=assertions[0],later=assertions[1];assert.notEqual(first.assertionId,later.assertionId);assert.notEqual(first.traceId,later.traceId);
      assert.equal(native(h,q.attemptSeed,[bytes(first.assertionId),bytes(first.traceId)]).length,1);
      const requests=native(h,q.requestSeed,[bytes(first.assertionId),bytes(first.traceId)]);assert.equal(requests.length,1);
      const selected=native(h,q.attemptsByRequest,key(requests[0],'navigation_request_id'));
      assert.deepEqual(selected.map((r:any)=>r.attempt_ordinal),[1n,2n]);
      assert.deepEqual(selected.map((r:any)=>r.admin_mutation_id),ids);
      for(const r of selected){assert.equal(refs(h,exactC(h,r,'admin_mutation_id')).length,2);
        const purpose=native(h,q.mutationPurposeByKey,key(r,'admin_mutation_id'));assert.equal(purpose.length,1);
        assert.equal(purpose[0].kind,'ADMIN');assert.equal(purpose[0].purpose,'TREE_NAVIGATION');
      }
      assert.equal(native(h,q.requestSeed,[bytes(later.assertionId),bytes(later.traceId)]).length,0);
      assert.equal(native(h,q.attemptSeed,[bytes(later.assertionId),bytes(later.traceId)]).length,1);
      assert.equal(native(h,q.attemptSession,[bytes(h.sessions[1]!.S.session_id)]).length,0);
      assert.equal(native(h,q.attemptSession,[bytes(h.S.session_id)]).length,2);
      assert.equal(native(h,q.requestSession,[bytes(h.S.session_id)]).length,1);
      assert.equal(native(h,q.requestSession,[bytes(h.sessions[1]!.S.session_id)]).length,0);
      assert.equal(native(h,q.requestAgent,[bytes(h.S.agent_id)]).length,1);
      assert.equal(native(h,q.attemptAgent,[bytes(h.S.agent_id)]).length,2);
      const consumption=native(h,q.consumptionSeed,[bytes(first.assertionId)]);assert.equal(consumption.length,1);
      assert.equal(consumption[0].consumer_kind,'MUTATION');
      assert.equal(consumption[0].consumer_source_event_id,null);
      assert.equal(refs(h,exactC(h,consumption[0],'consumer_mutation_id')).length,2);
      const requestKey=key(requests[0],'navigation_request_id');
      for(let i=0;i<requestKey.length;i++){const wrong=[...requestKey];wrong[i]=bytes('wrong');
        assert.deepEqual(native(h,q.attemptsByRequest,wrong),[]);
      }
      assert.equal(native(h,q.requestSeed,[bytes(first.assertionId),bytes(first.traceId)]).length,1);
      // A later-attempt-only seed must recover the original Request and all
      // its siblings, despite the Request's different origin assertion/trace.
      const laterAttempt=native(h,q.attemptSeed,[bytes(later.assertionId),bytes(later.traceId)])[0];
      const original=native(h,requestByKey,key(laterAttempt,'navigation_request_id'));
      assert.equal(original.length,1);assert.equal(original[0].navigation_request_id,requestId);
      assert.deepEqual(native(h,q.attemptsByRequest,key(original[0],'navigation_request_id')).map((r:any)=>r.admin_mutation_id),ids);
      // A directly selected mutation also needs its own reverse navigation
      // edge; don't assume its assertion/trace equals every sibling's.
      const laterMutation=native(h,q.mutationSeed,[bytes(later.assertionId),bytes(later.traceId)]);
      assert.equal(laterMutation.length,1);
      const linked=native(h,attemptsByMutation,key(laterMutation[0],'turn_id'));
      assert.equal(linked.length,1);assert.equal(linked[0].attempt_ordinal,2n);
      assert.deepEqual(native(h,requestByKey,key(linked[0],'navigation_request_id')),original);
      for(const [literal,bindings] of [[requestByKey,key(laterAttempt,'navigation_request_id')],
        [attemptsByMutation,key(laterMutation[0],'turn_id')]] as const){
        for(let i=0;i<bindings.length;i++){const wrong=[...bindings];wrong[i]=bytes('wrong');
          assert.deepEqual(native(h,literal,wrong),[]);
        }
      }
    });
  });
}
