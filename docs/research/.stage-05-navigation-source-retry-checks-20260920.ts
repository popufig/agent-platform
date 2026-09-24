import {checkNavigationSourceCut} from './.stage-05-navigation-source-checks-20260920.ts';
// Private complete-parent retained-history fixture, not a Stage8 retry writer.
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {insertInteractionAssertionForTest,insertInteractionMutationForTest,insertInteractionClockRow,
  INTERACTION_TEST_NOW as NOW} from '../../skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts';
import * as b3 from './.stage-05-b3-discovery-literals-20260918.mjs';
import {attemptSeed,attemptsByRequest,requestSeed} from './.stage-05-b2-discovery-literals-20260918.mjs';
import {requestByKey,attemptsByMutation} from './.stage-05-b2-navigation-closure-literals-20260918.mjs';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration,decodeReference} from './.stage-05-reference-queries-20260918.mjs';
import {requestDependenciesByKey} from './.stage-05-navigation-request-dependencies-20260919.mjs';
const bytes=(s:string)=>Buffer.from(s,'utf8');
const utf8=new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const scope=['org_id','agent_id','session_id'];
const key=(r:any,f:string)=>[...scope,f].map(k=>bytes(r[k]));
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const mutationC=packet.literals.filter((l:any)=>l.key==='mutations__config_version');assert.equal(mutationC.length,1);

export async function checkNavigationRetry(t:any,h:any,replay:(owner:string,entryId:string)=>any) {
  const {db,all,S}=h;
  const first='33333333-3333-4333-8333-333333333333',later=randomUUID(),entryId='entry-nav-retry';
  const request='tnr_cccccccccccccccccccccc',action='tac_cccccccccccccccccccccc';
  const schema=all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
  const oldEntry=all('SELECT * FROM platform_transcript_entries WHERE entry_id=?',['entry-nav'])[0];assert.ok(oldEntry);
  const oldHeader=all('SELECT * FROM platform_transcript_action_first_plans WHERE action_id=?',[action])[0];assert.ok(oldHeader);
  const otherSession=all('SELECT * FROM platform_session_execution WHERE session_id=?',[h.sessions[1].S.session_id]);
  db.exec('BEGIN IMMEDIATE');
  db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(first);
  db.prepare("UPDATE platform_transcript_entries SET visibility='ABORTED' WHERE owner_mutation_id=?").run(first);
  db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
  assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
  db.exec('BEGIN IMMEDIATE');
  const a=insertInteractionAssertionForTest(h,'SESSION_TREE_NAVIGATION');
  insertInteractionClockRow(h,'platform_tree_navigation_attempt_bindings',{...S,navigation_request_id:request,
    attempt_ordinal:2,admin_mutation_id:later,actor_assertion_id:a.assertionId,origin_trace_id:a.traceId,bound_at_ms:0},{bound_at_ms:NOW});
  insertInteractionMutationForTest(h,later,Number(all('SELECT max(mutation_storage_row_id)+1 AS n FROM mutations')[0].n),a,'TREE_NAVIGATION');
  insertInteractionClockRow(h,'platform_actor_assertion_consumptions',{...S,assertion_id:a.assertionId,consumer_kind:'MUTATION',
    consumer_mutation_id:later,consumer_source_application_id:null,consumer_source_installation_id:null,
    consumer_source_conversation_id:null,consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW});
  assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');

  await t.test('frozen staging role refuses creation under a new owner without fabricating a completed Stage8 writer',()=>{
    db.exec('BEGIN');try{
      const changes=all('SELECT total_changes() AS n')[0].n;
      assert.throws(()=>replay(later,entryId),(e:any)=>e?.code==='WRONG_OWNER'&&/no exact attempt under this owner/u.test(e.message));
      checkNavigationSourceCut(h,request,action,later,0);
      assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
    }finally{db.exec('ROLLBACK');}
  });
  await t.test('complete retained retry commits a new physical attempt while preserving the original first-plan seal',()=>{
    // Independent entry framing for the already frozen one-leaf/null-reference plan.
    const digest=createHash('sha256').update(Buffer.from('agent-platform/transcript-entry/v1\0','ascii'));
    for(const f of [entryId,oldEntry.parent_entry_id,oldEntry.entry_type,oldEntry.entry_timestamp,oldEntry.message_role,
      oldEntry.custom_type,oldEntry.leaf_target_entry_id,oldEntry.label_target_entry_id,oldEntry.compaction_first_kept_entry_id,oldEntry.canonical_body_bytes]) {
      if(f===null){digest.update(Buffer.from([0]));continue;}
      const b=typeof f==='string'?bytes(f):Buffer.from(f),size=Buffer.alloc(8);size.writeBigUInt64BE(BigInt(b.length));
      digest.update(Buffer.from([1])).update(size).update(b);
    }
    db.exec('BEGIN IMMEDIATE');
    insertInteractionClockRow(h,'platform_transcript_entries',{...oldEntry,
      storage_row_id:all('SELECT max(storage_row_id)+1 AS n FROM platform_transcript_entries')[0].n,
      entry_id:entryId,owner_mutation_id:later,visibility:'PENDING',publication_version:null,committed_at_ms:null,
      created_at_ms:0,entry_content_digest:digest.digest()},{created_at_ms:NOW});
    insertInteractionClockRow(h,'platform_transcript_action_attempts',{...S,action_id:action,owner_mutation_id:later,
      expected_entry_count:oldHeader.expected_entry_count,entry_plan_digest:oldHeader.entry_plan_digest,
      first_mutation_sequence:1,next_mutation_sequence:2,sealed_at_ms:0},{sealed_at_ms:NOW});
    db.prepare('UPDATE mutations SET next_sequence=2 WHERE turn_id=?').run(later);
    assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
    const changes=all('SELECT total_changes() AS n')[0].n;
    const result=replay(later,entryId);assert.equal(result.kind,'REPLAYED');assert.deepEqual(result.physicalEntryIds,[entryId]);
    assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
    db.exec('COMMIT');
    assert.deepEqual(all('SELECT * FROM platform_transcript_action_first_plans WHERE action_id=?',[action]),[oldHeader]);
    assert.deepEqual(all('SELECT visibility FROM platform_transcript_entries WHERE owner_mutation_id=?',[first]).map((r:any)=>r.visibility),['ABORTED']);
    assert.deepEqual(all('SELECT visibility FROM platform_transcript_entries WHERE owner_mutation_id=?',[later]).map((r:any)=>r.visibility),['PENDING']);
  });
  const read=(l:any,bindings:any[])=>all(l.sql,bindings).map((r:any)=>{
    const out:any=Object.create(null);
    assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
    for(const f of l.fields) {
      const storage=r[f+'_storage'],value=r[f+'_value'];
      if(storage==='null'){assert.equal(value,null);out[f]=null;}
      else if(f==='attempt_ordinal'||f==='base_transcript_version'){assert.equal(storage,'integer');assert.equal(typeof value,'bigint');out[f]=value;}
      else {assert.equal(storage,'text');out[f]=utf8.decode(value);assert.deepEqual(bytes(out[f]),Buffer.from(value));}
    }return out;
  });
  const changes=all('SELECT total_changes() AS n')[0].n;
  db.exec('BEGIN');
  try {
    await t.test('new assertion selects neither old Request nor Action origin, but fixed inverse paths recover both owners',()=>{
      const seed=[bytes(a.assertionId),bytes(a.traceId)];
      assert.deepEqual(read(requestSeed,seed),[]);assert.deepEqual(read(b3.actionSeed,seed),[]);
      const laterBinding=read(attemptSeed,seed);assert.equal(laterBinding.length,1);assert.equal(laterBinding[0].admin_mutation_id,later);
      assert.deepEqual(read(attemptsByMutation,[...Object.values(S),later].map(bytes)),laterBinding);
      const requests=read(requestByKey,key(laterBinding[0],'navigation_request_id'));assert.equal(requests.length,1);
      const dependencies=read(requestDependenciesByKey,key(requests[0],'navigation_request_id'));assert.equal(dependencies.length,1);
      assert.equal(dependencies[0].base_transcript_version,0n);
      for(const field of ['requested_target_entry_id','base_physical_head_entry_id','base_semantic_leaf_entry_id'])assert.equal(dependencies[0][field],null);
      const bindings=read(attemptsByRequest,key(requests[0],'navigation_request_id'));assert.equal(bindings.length,2);
      assert.deepEqual(bindings.map((r:any)=>r.attempt_ordinal),[1n,2n]);
      assert.deepEqual(new Set(bindings.map((r:any)=>r.admin_mutation_id)),new Set([first,later]));
      const attempt=read(b3.attemptByMutation,[...Object.values(S),later].map(bytes));assert.equal(attempt.length,1);
      const actions=read(b3.actionByKey,key(attempt[0],'action_id'));assert.equal(actions.length,1);
      assert.equal(actions[0].navigation_request_id,request);
      checkNavigationSourceCut(h,request,action,later,1);
      const allAttempts=read(b3.attemptByAction,key(actions[0],'action_id'));assert.equal(allAttempts.length,2);
      const entries=read(b3.entryByAction,key(actions[0],'action_id'));assert.equal(entries.length,2);
      const plans=read(b3.firstPlanByAction,key(actions[0],'action_id'));assert.equal(plans.length,1);
      assert.equal(plans[0].first_owner_mutation_id,first);
      for(const owner of [first,later]) {
        assert.equal(allAttempts.filter((r:any)=>r.owner_mutation_id===owner).length,1);
        assert.equal(entries.filter((r:any)=>r.owner_mutation_id===owner).length,1);
        const cs=all(mutationC[0].sql,[...Object.values(S),owner].map(bytes));assert.equal(cs.length,1);
        const c=decodeExactConfiguration(cs[0]),refs=all(byConfiguration,[bytes(c.org_id),bytes(c.agent_id),c.config_version]).map(decodeReference);
        assert.equal(refs.length,2);assert.deepEqual(new Set(refs.map((r:any)=>r.asset_kind)),new Set(['TOOL_MANIFEST','SKILL']));
      }
      assert.deepEqual(read(b3.attemptByMutation,[S.org_id,S.agent_id,h.sessions[1].S.session_id,later].map(bytes)),[]);
    });
    await t.test('retry discovery and retained replay preserve exact schema, original Session isolation and zero DML',()=>{
      assert.equal(replay(later,entryId).kind,'REPLAYED');
      assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
      assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
      assert.deepEqual(all('SELECT * FROM platform_session_execution WHERE session_id=?',[h.sessions[1].S.session_id]),otherSession);
    });
  } finally {db.exec('ROLLBACK');}
}
