// Bounded input-provenance evidence, not a new recipient interface or production verifier.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createFleetRotateGraphForTestV12} from '../../skeleton/runtime/src/platform/session-fleet-rotate-v12-test-support.ts';
import {createPublishedProofHistoryForTestV12} from '../../skeleton/runtime/src/platform/session-local-retirement-v12-recovery-test-support.ts';
import {rotationSeed} from './.stage-05-b1-route-discovery-literals-20260919.mjs';
import {bindingTrace,membersByBinding} from './.stage-05-b1-a-discovery-literals-20260919.mjs';
import {mutationSeed} from './.stage-05-b2-discovery-literals-20260918.mjs';
import {actionSeed} from './.stage-05-b3-discovery-literals-20260918.mjs';
import {candidatesByMutation,workspaceByPublisher} from './.stage-05-proof-discovery-literals-20260919.mjs';
const bytes=(s:string)=>Buffer.from(s,'utf8');
for(const driver of ['node:sqlite','better-sqlite3'] as const){
  test(driver+': B1 trace selection supplies an A binding key not selected by the A trace query',async t=>{
    const h=await createFleetRotateGraphForTestV12(t,driver),{db,all}=h;
    try{
      const before=all('SELECT total_changes() AS n')[0].n;db.exec('BEGIN');
      const source=all(rotationSeed.sql,[bytes('absent-assertion'),bytes('real-rotate-graph')]);assert.equal(source.length,1);
      const r=source[0];assert.equal(r.deployment_binding_id_storage,'text');assert.equal(r.deployment_binding_digest_storage,'text');assert.equal(r.deployment_binding_publication_epoch_storage,'integer');
      assert.deepEqual(all(bindingTrace.sql,[bytes('real-rotate-graph')]),[],'A own trace entrance does not receive the B1 selection');
      const members=all(membersByBinding.sql,[r.deployment_binding_id_value,r.deployment_binding_digest_value,r.deployment_binding_publication_epoch_value]);
      assert.equal(members.length,1,'existing research helper can resolve A only after handing over B1-selected fields');
      assert.equal(Buffer.from(members[0].session_id_value).toString(),h.S.session_id);
      assert.equal(all('SELECT total_changes() AS n')[0].n,before);assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
      db.exec('ROLLBACK');
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
  test(driver+': B2 capture-owner trace supplies B3 proof/candidate keys absent from Action-origin selection',async t=>{
    const h=await createPublishedProofHistoryForTestV12(t,driver),{db,all}=h;
    try{
      const before=all('SELECT total_changes() AS n')[0].n;db.exec('BEGIN');
      // Test oracle obtains the attempted trace from the actual retained capture owner.
      const parent=all('SELECT trace_id FROM mutations WHERE org_id=? AND agent_id=? AND session_id=? AND turn_id=?',[...Object.values(h.S),h.retirement.adminId]);assert.equal(parent.length,1);
      const trace=bytes(String(parent[0].trace_id));
      const selected=all(mutationSeed.sql,[bytes('absent-assertion'),trace]);assert.ok(selected.length>0);
      const m=selected.find((r:any)=>Buffer.from(r.turn_id_value).toString()===h.retirement.adminId);assert.ok(m);
      assert.deepEqual(all(actionSeed.sql,[bytes('absent-assertion'),trace]),[],'B3 Action-origin entrance cannot substitute for the publisher input');
      const key=[m.org_id_value,m.agent_id_value,m.session_id_value,m.turn_id_value];
      assert.equal(all(candidatesByMutation.sql,key).length,1);
      assert.equal(all(workspaceByPublisher.sql,key).length,1);
      assert.equal(all('SELECT total_changes() AS n')[0].n,before);assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
      db.exec('ROLLBACK');
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
}
test('accepted recipient clauses do not declare A or B peers as new discovery readers',()=>{
  const decisions=readFileSync('docs/decisions.md','utf8');
  const d71=decisions.slice(decisions.indexOf('## 71.'),decisions.indexOf('\n## Open',decisions.indexOf('## 71.')));
  assert.ok(d71.includes('Permit only authenticated minimum AST/CFG locator reads from fixed named'));
  assert.ok(d71.includes('Source owners retain locator SQL, raw observations and private'));
  const closure=readFileSync('docs/research/stage-05-recipient-evidence-closure-20260917.md','utf8');
  assert.ok(closure.includes('or another semantic peer is authorized'));
  const carrier=readFileSync('docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md','utf8');
  assert.ok(carrier.includes('decoded/raw foreign\nidentity, SQL, or driver result crosses an owner boundary'));
});
