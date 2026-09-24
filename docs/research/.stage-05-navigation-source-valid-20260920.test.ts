import {checkNavigationSourceCut} from './.stage-05-navigation-source-checks-20260920.ts';
// Generated research variant; preserve all original real-writer controls.
import {discoverB3EntryReferencesForResearch} from './.stage-05-b3-entry-closure-20260920.mjs';
// Existing B3 staging on complete committed proof parents; no new runtime writer.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createPublishedProofHistoryForTestV12} from '../../skeleton/runtime/src/platform/session-local-retirement-v12-recovery-test-support.ts';
import {createB3ActionTranscriptRoleV12} from '../../skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts';
import {canonicalEntryPlanV12} from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
import {grantInteractionForTest,insertInteractionAssertionForTest,insertInteractionMutationForTest,insertInteractionClockRow,
  INTERACTION_TEST_NOW as NOW} from '../../skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts';
import {realDriver,actionStatements,item} from './.stage-05-b3-fixed-ports-20260919.ts';
import {entryByKey,entryByAction,attemptByAction,actionByKey} from './.stage-05-b3-discovery-literals-20260918.mjs';
import {transcriptByKey,sessionSelectorsByKey} from './.stage-05-proof-discovery-literals-20260919.mjs';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {requestDependenciesByKey} from './.stage-05-navigation-request-dependencies-20260919.mjs';
const bytes=(s:string)=>Buffer.from(s,'utf8');
const utf8=new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const mutationC=packet.literals.filter((l:any)=>l.key==='mutations__config_version');assert.equal(mutationC.length,1);

for(const driverName of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driverName}: real non-null external and plan-local entry ancestry`,async t=>{
    const h=await createPublishedProofHistoryForTestV12(t,driverName),{db,all,S}=h;
    function read(l:any,bindings:any[]):any[] {return all(l.sql,bindings).map((r:any)=>{
      const out:any=Object.create(null);
      assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
      for(const f of l.fields){const storage=r[f+'_storage'],value=r[f+'_value'];
        if(storage==='null'){assert.equal(value,null);out[f]=null;}
        else if(l.integers?.includes(f)){assert.equal(storage,'integer');assert.equal(typeof value,'bigint');out[f]=value;}
        else{assert.equal(storage,'text');out[f]=utf8.decode(value);assert.deepEqual(bytes(out[f]),Buffer.from(value));}
      }return out;
    });}
    const driver=realDriver(h);
    const base={transcriptVersion:1,physicalHeadEntryId:h.entryId,semanticLeafEntryId:h.entryId};
    const role=createB3ActionTranscriptRoleV12(actionStatements(driver,()=>base),driver.scope);
    t.after(()=>{role.close();if(driver.transaction)driver.rollback();driver.close();});
    grantInteractionForTest(h,'SESSION_TREE_NAVIGATION');
    const mutation=randomUUID(),requestId='tnr_'+Buffer.from(randomUUID().replaceAll('-',''),'hex').toString('base64url');
    const actionId='tac_'+Buffer.from(randomUUID().replaceAll('-',''),'hex').toString('base64url');
    const leaf='entry-real-leaf',summary='entry-real-summary',summaryText='kept context';
    db.exec('BEGIN IMMEDIATE');
    const a=insertInteractionAssertionForTest(h,'SESSION_TREE_NAVIGATION');
    const requestBytes=bytes(JSON.stringify({summary:summaryText,target:h.entryId})),digest=createHash('sha256').update(requestBytes).digest();
    insertInteractionClockRow(h,'platform_tree_navigation_requests',{...S,navigation_request_id:requestId,
      canonical_request_bytes:requestBytes,canonical_request_digest:digest,requested_target_entry_id:h.entryId,
      canonical_options_bytes:bytes('{}'),caller_summary_text:summaryText,origin_actor_id:a.actorId,
      origin_actor_assertion_id:a.assertionId,origin_trace_id:a.traceId,base_transcript_version:1,
      base_physical_head_entry_id:h.entryId,base_semantic_leaf_entry_id:h.entryId,first_binding_ordinal:1,accepted_at_ms:0},{accepted_at_ms:NOW});
    insertInteractionClockRow(h,'platform_tree_navigation_attempt_bindings',{...S,navigation_request_id:requestId,
      attempt_ordinal:1,admin_mutation_id:mutation,actor_assertion_id:a.assertionId,origin_trace_id:a.traceId,bound_at_ms:0},{bound_at_ms:NOW});
    insertInteractionMutationForTest(h,mutation,Number(all('SELECT max(mutation_storage_row_id)+1 AS n FROM mutations')[0]!.n),a,'TREE_NAVIGATION');
    insertInteractionClockRow(h,'platform_actor_assertion_consumptions',{...S,assertion_id:a.assertionId,consumer_kind:'MUTATION',
      consumer_mutation_id:mutation,consumer_source_application_id:null,consumer_source_installation_id:null,
      consumer_source_conversation_id:null,consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW});
    assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
    const action={...driver.scope,actionId,actionKind:'ADMIN_TREE_NAVIGATION' as const,authorKind:'ACTOR' as const,
      originActorId:a.actorId,originActorAssertionId:a.assertionId,originTraceId:a.traceId,producerServiceIdentity:null,
      contributingActorIdsBytes:bytes(JSON.stringify([a.actorId])),roundSeq:0,sourceApplicationId:null,sourceInstallationId:null,
      sourceConversationId:null,sourceEventId:null,navigationRequestId:requestId,actionInputDigest:digest};
    const plan=canonicalEntryPlanV12([
      item('leaf',null,'{}',{parent:{kind:'EXTERNAL',entryId:h.entryId},leafTarget:{kind:'EXTERNAL',entryId:h.entryId}}),
      item('branch_summary',null,JSON.stringify({summary:summaryText}),{ordinal:2,parent:{kind:'PLAN_LOCAL',ordinal:1}}),
    ]);
    const input={action,ownerMutationId:mutation,plan,physicalEntryIds:[leaf,summary]};
    await t.test('Request dependencies exist before any Action and independently select all three typed references',()=>{
      driver.begin();try{
        const scope=Object.values(S).map(bytes),bindings=[...scope,bytes(requestId)];
        const changes=all('SELECT total_changes() AS n')[0]!.n;
        assert.deepEqual(read(actionByKey,[...scope,bytes(actionId)]),[]);
        checkNavigationSourceCut(h,requestId,null,null,0);
        const requests=read(requestDependenciesByKey,bindings);assert.equal(requests.length,1);
        assert.equal(requests[0].base_transcript_version,1n);
        for(const f of ['requested_target_entry_id','base_physical_head_entry_id','base_semantic_leaf_entry_id']){
          assert.equal(requests[0][f],h.entryId);
          const target=read(entryByKey,[...scope,bytes(requests[0][f])]);assert.equal(target.length,1);
          assert.equal(target[0].owner_mutation_id,h.turnId);
        }
        assert.equal(read(transcriptByKey,[...scope,requests[0].base_transcript_version])[0].committed_transcript_head,h.entryId);
        for(let i=0;i<bindings.length;i++){
          const wrong=[...bindings];wrong[i]=bytes('not-the-request-key');assert.deepEqual(read(requestDependenciesByKey,wrong),[]);
        }
        assert.deepEqual(read(requestDependenciesByKey,[null,null,null,null]),[]);
        assert.doesNotMatch(requestDependenciesByKey.sql,/\b(?:JOIN|LIMIT|MAX|rowid)\b/iu);
        assert.equal(all('SELECT total_changes() AS n')[0]!.n,changes);
      }finally{driver.rollback();}
    });
    await t.test('the frozen codec and B3 writer commit an exact two-entry sealed attempt without dropping guards',()=>{
      driver.begin();const result=role.writeActionAttemptV12(input);
      assert.equal(result.kind,'WRITTEN');assert.equal(result.firstMutationSequence,1);assert.equal(result.nextMutationSequence,3);
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);driver.commit();
      assert.deepEqual(all('SELECT visibility FROM platform_transcript_entries WHERE owner_mutation_id=? ORDER BY mutation_sequence',[mutation]).map(r=>r.visibility),['PENDING','PENDING']);
    });
    const scope=Object.values(S).map(bytes),schema=all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
    const changes=all('SELECT total_changes() AS n')[0]!.n;
    driver.begin();
    try {
      await t.test('summary -> plan-local leaf -> committed external head retains both exact owner mutations',()=>{
        const s=read(entryByKey,[...scope,bytes(summary)]);assert.equal(s.length,1);assert.equal(s[0].parent_entry_id,leaf);
        const l=read(entryByKey,[...scope,bytes(s[0].parent_entry_id)]);assert.equal(l.length,1);
        assert.equal(l[0].parent_entry_id,h.entryId);assert.equal(l[0].leaf_target_entry_id,h.entryId);
        const head=read(entryByKey,[...scope,bytes(l[0].leaf_target_entry_id)]);assert.equal(head.length,1);
        assert.equal(head[0].owner_mutation_id,h.turnId);assert.notEqual(head[0].owner_mutation_id,mutation);
        for(const owner of [mutation,h.turnId]) {
          const rows=all(mutationC[0].sql,[...scope,bytes(owner)]);assert.equal(rows.length,1);
          assert.equal(decodeExactConfiguration(rows[0]).configuration_digest,h.C.configuration_digest);
        }
        const closure=discoverB3EntryReferencesForResearch(all,[[...scope,bytes(summary)]]);
        assert.deepEqual(closure.observations.map((r:any)=>r.key[3].toString()),[summary,leaf,h.entryId]);
        assert.ok(closure.observations.every((r:any)=>r.rows.length===1 && r.rows[0].malformedFields.length===0));
        assert.equal(closure.references.length,3,'parent and leaf-target edges survive a shared committed target');
        assert.deepEqual(new Set(closure.ownerMutationKeys.map((k:Buffer[])=>k[3].toString())),new Set([mutation,h.turnId]));
        assert.equal(closure.actionKeys.length,2,'selected navigation and retained committed Action');
        assert.equal(all('SELECT total_changes() AS n')[0]!.n,changes);
        const entries=read(entryByAction,[...scope,bytes(actionId)]);assert.equal(entries.length,2);
        assert.equal(read(attemptByAction,[...scope,bytes(actionId)]).length,1);
        assert.equal(read(actionByKey,[...scope,bytes(head[0].action_id)]).length,1);
        for(const id of [summary,leaf,h.entryId])assert.deepEqual(read(entryByKey,[bytes(S.org_id),bytes(S.agent_id),bytes(h.sessions[1].S.session_id),bytes(id)]),[]);
      });
      await t.test('PENDING ancestry is mutation-visible but does not change the selected committed proof',()=>{
        const p=read(sessionSelectorsByKey,scope);assert.equal(p.length,1);assert.equal(p[0].transcript_version,1n);
        assert.equal(p[0].committed_transcript_head,h.entryId);
        const proof=read(transcriptByKey,[...scope,1n]);assert.equal(proof.length,1);assert.equal(proof[0].committed_transcript_head,h.entryId);
        assert.deepEqual(read(transcriptByKey,[...scope,2n]),[]);
        assert.equal(role.writeActionAttemptV12(input).kind,'REPLAYED');
        assert.equal(all('SELECT total_changes() AS n')[0]!.n,changes);
      });
      await t.test('exact plan-local identity and semantic-base replay attacks remain zero DML',()=>{
        assert.throws(()=>role.writeActionAttemptV12({...input,physicalEntryIds:[leaf,'replacement-summary']}),(e:any)=>e?.code==='ENTRY_CONFLICT');
        base.transcriptVersion=2;
        try{assert.throws(()=>role.writeActionAttemptV12(input),(e:any)=>e?.code==='STALE_BASE');}finally{base.transcriptVersion=1;}
        assert.equal(all('SELECT total_changes() AS n')[0]!.n,changes);
        assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
        assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0]!.quick_check,'ok');
      });
    }finally{driver.rollback();}
  });
}
