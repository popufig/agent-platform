// Preparation evidence only: complete frozen parents, synthetic physical receipts.
// No provider ABI, production recipient authorization, or full proof semantics.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createPublishedProofHistoryForTestV12} from '../../skeleton/runtime/src/platform/session-local-retirement-v12-recovery-test-support.ts';
import * as q from './.stage-05-proof-discovery-literals-20260919.mjs';
import {entryByKey, actionByKey, attemptByAction, firstPlanByAction} from './.stage-05-b3-discovery-literals-20260918.mjs';
import {decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
import {byConfiguration} from './.stage-05-reference-queries-20260918.mjs';

const bytes = (s:string) => Buffer.from(s,'utf8');
const utf8 = new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const scope = ['org_id','agent_id','session_id'];
const packet = JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const mutationC = packet.literals.filter((l:any)=>l.key==='mutations__config_version');
assert.equal(mutationC.length,1);
const candidateC = packet.literals.filter((l:any)=>l.key==='platform_workspace_manifest_candidates__config_version');
const operationC = packet.literals.filter((l:any)=>l.key==='workspace_operations__config_version');
assert.equal(candidateC.length,1);assert.equal(operationC.length,1);
const key = (r:any, fields:string[]) => fields.map(f=>typeof r[f]==='string'?bytes(r[f]):r[f]);

for (const driver of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driver}: committed Transcript/Workspace proof discovery`, async t => {
    const h = await createPublishedProofHistoryForTestV12(t,driver);
    t.after(()=>{
      if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK');
      h.db.close();
    });
    const used = new Set<string>();
    const witnesses = new Map<string,any[]>();
    function read(l:any, bindings:any[]) {
      assert.equal(bindings.length,l.binds.length);
      return h.all(l.sql,bindings).map((r:any)=>{
        assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
        const row:any=Object.create(null);
        for (const f of l.fields) {
          const storage=r[f+'_storage'],value=r[f+'_value'];
          if(storage==='null'){assert.equal(value,null);row[f]=null;}
          else if(l.integers?.includes(f)){assert.equal(storage,'integer');assert.equal(typeof value,'bigint');row[f]=value;}
          else {assert.equal(storage,'text');assert.ok(value instanceof Uint8Array);row[f]=utf8.decode(value);assert.deepEqual(bytes(row[f]),Buffer.from(value));}
        }
        return row;
      });
    }
    function positive(name:string, bindings:any[]) {
      const rows=read((q as any)[name],bindings);
      assert.ok(rows.length>0,name);used.add(name);witnesses.set(name,bindings);return rows;
    }
    function exactC(row:any, field:string) {
      const rows=h.all(mutationC[0].sql,key(row,[...scope,field]));
      assert.equal(rows.length,1,'required parent observed separately, not hidden by a join');
      const c=decodeExactConfiguration(rows[0]);
      assert.equal(c.config_version,1n);
      assert.equal(c.configuration_digest,h.C.configuration_digest);
      assert.equal(c.resolved_bundle_digest,h.C.resolved_bundle_digest);
      assert.equal(h.all(byConfiguration,[bytes(c.org_id),bytes(c.agent_id),c.config_version]).length,0,
        'frozen proof fixture has zero assets: no nonzero asset coverage claim');
    }
    const before=h.all('SELECT total_changes() AS n')[0]!.n;
    const schema=h.all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
    h.db.exec('BEGIN');
    await t.test('exact PSE selectors resolve their own versions; retained genesis is not current',()=>{
      for(const family of ['transcript','workspace']) {
        assert.equal(positive(family+'Agent',[bytes(h.S.agent_id)]).length,3);
        assert.equal(positive(family+'Session',[bytes(h.S.session_id)]).length,2);
        const other=positive(family+'Session',[bytes(h.sessions[1].S.session_id)]);
        assert.equal(other.length,1);assert.equal(other[0][family+'_version'],0n);
      }
      for(const session of h.sessions) {
        const selected=positive('sessionSelectorsByKey',key(session.S,scope));assert.equal(selected.length,1);
        for(const family of ['transcript','workspace']) {
          const version=family+'_version';
          const rows=positive(family+'ByKey',key(selected[0],[...scope,version]));assert.equal(rows.length,1);
          const reference=family==='transcript'?'committed_transcript_head':'workspace_manifest_id';
          assert.equal(rows[0][reference],selected[0][reference]);
          assert.equal(rows[0][version],session.S.session_id===h.S.session_id?1n:0n);
        }
      }
      for(const family of ['transcript','workspace']) {
        const genesis=positive(family+'ByKey',[...key(h.S,scope),0n]);
        assert.equal(genesis.length,1);assert.equal(genesis[0].publication_mutation_id,null);
        assert.equal(genesis[0][family==='transcript'?'committed_transcript_head':'workspace_manifest_id'],null);
        assert.deepEqual(read((q as any)[family+'ByKey'],[...key(h.S,scope),2n]),[]);
        assert.deepEqual(read((q as any)[family+'ByPublisher'],[...key(h.S,scope),null]),[],
          'null genesis does not invent a publisher lookup');
      }
    });
    await t.test('retained publishers and candidate follow exact mutation/configuration and base-proof edges',()=>{
      const transcript=positive('transcriptByPublisher',[...key(h.S,scope),bytes(h.turnId)]);
      const workspace=positive('workspaceByPublisher',[...key(h.S,scope),bytes(h.retirement.adminId)]);
      assert.equal(transcript.length,1);assert.equal(transcript[0].committed_transcript_head,h.entryId);
      assert.equal(workspace.length,1);assert.equal(workspace[0].workspace_manifest_id,h.retirement.manifestId);
      for(const row of [...transcript,...workspace]) exactC(row,'publication_mutation_id');
      const candidates=positive('candidateByKey',[...key(h.S,scope),bytes(String(h.retirement.manifestId))]);
      assert.equal(candidates.length,1);const candidate=candidates[0];
      assert.equal(candidate.mutation_id,h.retirement.adminId);assert.equal(candidate.capture_operation_id,h.retirement.captureId);
      assert.equal(candidate.base_workspace_version,0n);assert.equal(candidate.base_manifest_id,null);
      assert.deepEqual(positive('candidatesByMutation',key(candidate,[...scope,'mutation_id'])),candidates);
      exactC(candidate,'mutation_id');
      assert.equal(candidate.manifest_generation,h.retirement.generation);
      const direct=h.all(candidateC[0].sql,key(candidate,[...scope,'manifest_generation']));
      assert.equal(direct.length,1,'candidate C is independently observed, never inferred from its publisher');
      assert.equal(decodeExactConfiguration(direct[0]).configuration_digest,h.C.configuration_digest);
      const captures=positive('workspaceOperationByKey',key(candidate,[...scope,'capture_operation_id']));
      assert.equal(captures.length,1);const capture=captures[0];
      assert.equal(capture.mutation_id,candidate.mutation_id);
      assert.equal(capture.candidate_generation,candidate.manifest_generation);
      assert.equal(capture.expected_workspace_revision,candidate.base_workspace_version);
      assert.equal(capture.expected_manifest_id,candidate.base_manifest_id);
      exactC(capture,'mutation_id');
      const captureOwnC=h.all(operationC[0].sql,[bytes(capture.operation_id)]);assert.equal(captureOwnC.length,1);
      assert.equal(captureOwnC[0].config_version_storage,'null');assert.equal(captureOwnC[0].config_version_value,null);
      const restores=positive('workspaceOperationByKey',[...key(h.S,scope),bytes(h.restoreId)]);assert.equal(restores.length,1);
      assert.equal(restores[0].candidate_generation,null);assert.equal(restores[0].expected_workspace_revision,0n);
      const restoreOwnC=h.all(operationC[0].sql,[bytes(restores[0].operation_id)]);assert.equal(restoreOwnC.length,1);
      assert.equal(decodeExactConfiguration(restoreOwnC[0]).configuration_digest,h.C.configuration_digest);
      assert.equal(positive('workspaceByKey',[...key(candidate,scope),candidate.base_workspace_version])[0].workspace_manifest_id,null);
      const expected=[[h.turnId,0n,0n],[h.retirement.adminId,1n,0n],[h.retirement.terminalId,1n,1n]] as const;
      for(const [id,tv,wv] of expected) {
        const bases=positive('mutationBasesByKey',[...key(h.S,scope),bytes(id)]);assert.equal(bases.length,1);
        assert.equal(bases[0].transcript_base_version,tv);assert.equal(bases[0].workspace_base_version,wv);
        const tp=positive('transcriptByKey',[...key(bases[0],scope),tv])[0];
        const wp=positive('workspaceByKey',[...key(bases[0],scope),wv])[0];
        assert.equal(tp.committed_transcript_head,bases[0].transcript_base_head);
        assert.equal(wp.workspace_manifest_id,bases[0].workspace_base_manifest_id);
      }
    });
    await t.test('reverse proof reference and complete publication entries preserve Action and publisher relations',()=>{
      const tp=positive('transcriptByReference',[...key(h.S,scope),bytes(h.entryId)]);assert.equal(tp.length,1);
      const wp=positive('workspaceByReference',[...key(h.S,scope),bytes(String(h.retirement.manifestId))]);assert.equal(wp.length,1);
      const entries=positive('entriesByPublication',[...key(tp[0],scope),tp[0].transcript_version]);assert.equal(entries.length,1);
      assert.equal(entries[0].entry_id,h.entryId);assert.equal(entries[0].owner_mutation_id,tp[0].publication_mutation_id);
      for(const row of entries) {
        const physical=read(entryByKey,key(row,[...scope,'entry_id']));assert.equal(physical.length,1);
        const actionKey=key(row,[...scope,'action_id']);assert.equal(read(actionByKey,actionKey).length,1);
        const attempts=read(attemptByAction,actionKey),plans=read(firstPlanByAction,actionKey);
        assert.equal(attempts.length,1);assert.equal(plans.length,1);
        exactC(attempts[0],'owner_mutation_id');exactC(plans[0],'first_owner_mutation_id');
        for(const f of ['parent_entry_id','leaf_target_entry_id','label_target_entry_id','compaction_first_kept_entry_id'])
          assert.equal(row[f],null,'one-entry fixture proves null branches only, not non-null ancestry');
      }
      assert.equal(h.all('SELECT visibility FROM platform_transcript_entries WHERE entry_id=?',[h.entryId])[0]!.visibility,'COMMITTED');
    });
    await t.test('all 16 statements have positive controls, full-key negatives and no implicit current selection',()=>{
      assert.deepEqual([...used].sort(),[...q.literalNames].sort());
      for(const name of q.literalNames) {
        const literal=(q as any)[name],bindings=witnesses.get(name)!;
        assert.doesNotMatch(literal.sql,/\b(?:JOIN|LIMIT|MAX|rowid|storage_row_id|INSERT|UPDATE|DELETE)\b/iu);
        assert.deepEqual(read(literal,literal.binds.map(()=>null)),[]);
        for(let i=0;i<bindings.length;i++) {
          const wrong=[...bindings];wrong[i]=typeof bindings[i]==='bigint'?9223372036854775807n:bytes('not-a-stored-key');
          assert.deepEqual(read(literal,wrong),[],name+' requires coordinate '+literal.binds[i]);
        }
      }
      assert.deepEqual(read(q.entriesByPublication,[...key(h.sessions[1].S,scope),1n]),[]);
      assert.deepEqual(read(q.candidateByKey,[...key(h.sessions[1].S,scope),bytes(String(h.retirement.manifestId))]),[]);
    });
    await t.test('discovery adds no writes and retains all frozen schema and FK facts',()=>{
      assert.equal(h.all('SELECT total_changes() AS n')[0]!.n,before);
      assert.deepEqual(h.all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
      assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
      assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);
      h.db.exec('ROLLBACK');
    });
  });
}
