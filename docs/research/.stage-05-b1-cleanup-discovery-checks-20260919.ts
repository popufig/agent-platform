// Read-only observation hooks over unabridged frozen complete-parent test flows.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as q from './.stage-05-b1-cleanup-discovery-literals-20260919.mjs';
import * as route from './.stage-05-b1-route-discovery-literals-20260919.mjs';
import {workspaceOperationByKey,workspaceByKey,candidateByKey} from './.stage-05-proof-discovery-literals-20260919.mjs';
import {configurationByKey,decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
const scope=['org_id','agent_id','session_id'];
const bytes=(s:string)=>Buffer.from(s,'utf8');
const bind=(r:any,fields:string[])=>fields.map(f=>typeof r[f]==='string'?bytes(r[f]):r[f]);
const decoder=new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const coverage=new Map<string,Set<string>>();

export function assertCleanupLocatorCoverage(){
  for(const driver of ['node:sqlite','better-sqlite3'])assert.deepEqual([...(coverage.get(driver)??[])].sort(),[...q.literalNames].sort(),driver+' all 40 native nonempty controls');
}
export async function checkCleanupDiscovery(t:any,h:any,driver:string,variant:string){
  const {all,db}=h;
  assert.equal('isTransaction' in db?db.isTransaction:db.inTransaction,false,'completed fixture before observation');
  const schema=all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
  const changes=all('SELECT total_changes() AS n')[0].n;
  const used=coverage.get(driver)??new Set<string>();coverage.set(driver,used);
  function read(l:any,bindings:any[]){
    assert.equal(l.binds.length,bindings.length);
    return all(l.sql,bindings).map((r:any)=>{
      assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
      const out:any=Object.create(null);
      for(const f of l.fields){const storage=r[f+'_storage'],value=r[f+'_value'];
        if(storage==='null'){assert.equal(value,null);out[f]=null;}
        else if(l.integers.includes(f)){assert.equal(storage,'integer');assert.equal(typeof value,'bigint');out[f]=value;}
        else{assert.equal(storage,'text');out[f]=decoder.decode(value);assert.deepEqual(bytes(out[f]),Buffer.from(value));}
      }return out;
    });
  }
  const one=(l:any,bindings:any[])=>{const rows=read(l,bindings);assert.equal(rows.length,1,l.table);return rows[0];};
  function ownC(table:string,row:any){
    const qs=packet.literals.filter((l:any)=>l.key===table+'__config_version');assert.equal(qs.length,1,table);
    const l=qs[0],rows=all(l.sql,bind(row,l.binds.map((b:any)=>b.name)));assert.equal(rows.length,1);
    const c=decodeExactConfiguration(rows[0]),parents=all(configurationByKey,[bytes(c.org_id),bytes(c.agent_id),c.config_version]);
    assert.equal(parents.length,1);assert.deepEqual(decodeExactConfiguration(parents[0]),c);
  }
  function rotateEdge(row:any,kind:string,id:string){
    if(row.rotate_operation_id===null)return;
    const operation=one(route.rotateByKey,[bytes(row.rotate_operation_id)]);
    const claim=one(route.scopeClaimByKey,[bytes(row.rotate_scope_claim_id)]);
    const child=one(route.rotateChildByKey,[bytes(row.rotate_operation_id),row.rotate_step_ordinal]);
    assert.equal(operation.scope_claim_id,claim.claim_id);assert.equal(claim.claim_epoch,row.rotate_scope_claim_epoch);
    assert.equal(claim.scope_id,row.rotate_scope_id);assert.equal(child.child_kind,kind);assert.equal(child.child_authority_id,id);
  }
  db.exec('BEGIN');
  try{
    await t.test('native fixed queries retain full keys, NULL/changed-key negatives and no private credential bytes',()=>{
      const witnesses=new Map<string,any[]>();
      for(const name of q.literalNames){const l=(q as any)[name];
        assert.doesNotMatch(l.sql,/\b(?:JOIN|LIMIT|MAX|rowid|state|visibility|lease_verifier|claimed_lease_verifier|expected_lease_verifier)\b/iu);
        assert.deepEqual(read(l,l.binds.map(()=>null)),[]);
        // Independent complete-fixture oracle only; these whole-table selections are not runtime candidates.
        if(!witnesses.has(l.table))witnesses.set(l.table,all('SELECT * FROM '+l.table));
        const row=witnesses.get(l.table)!.find(r=>l.binds.every((f:string)=>r[f]!==null));if(!row)continue;
        const bindings=bind(row,l.binds),selected=read(l,bindings);used.add(name);
        assert.ok(selected.some((r:any)=>l.fields.every((f:string)=>r[f]===row[f])),name+' retains native source witness');
        for(let i=0;i<bindings.length;i++){const wrong=[...bindings];wrong[i]=typeof wrong[i]==='bigint'?9223372036854775807n:bytes('absent-key');assert.deepEqual(read(l,wrong),[],name+':'+l.binds[i]);}
      }
    });
    await t.test('cleanup, crash, orphan, drain and claim recovery independently resolve retained parents and C',()=>{
      const s=h.S;
      for(const row of read(q.cleanupRouteSession,[bytes(s.session_id)])){
        const operation=one(q.cleanupByKey,[bytes(row.recovery_operation_id)]);
        assert.equal(operation.batch_id,row.batch_id);one(route.batchByKey,[bytes(row.batch_id)]);
        one(route.preparedByKey,[bytes(row.route_id)]);ownC('prepared_route_startup_cleanup_routes',row);
        assert.ok(read(q.cleanupRoutesByOperation,[bytes(row.recovery_operation_id)]).some((r:any)=>r.route_id===row.route_id));
        if(row.restore_operation_id!==null)one(workspaceOperationByKey,[...bind(row,scope),bytes(row.restore_operation_id)]);
        if(row.restore_recovery_operation_id!==null){const crash=one(q.crashByKey,[bytes(row.restore_recovery_operation_id)]);assert.equal(crash.restore_operation_id,row.restore_operation_id);}
        rotateEdge(operation,'PREPARED_CLEANUP',operation.recovery_operation_id);
      }
      for(const row of read(q.crashSession,[bytes(s.session_id)])){
        ownC('prepared_restore_crash_recoveries',row);one(route.preparedByKey,[bytes(row.route_id)]);
        one(workspaceOperationByKey,[...bind(row,scope),bytes(row.restore_operation_id)]);
        rotateEdge(row,'RESTORE_RECOVERY',row.restore_recovery_operation_id);
      }
      for(const row of read(q.orphanSession,[bytes(s.session_id)])){
        ownC('startup_orphan_recovery',row);one(route.preparedByKey,[bytes(row.route_id)]);
        one(route.generationByKey,[bytes(row.route_id)]);
        rotateEdge(row,'STARTUP_ORPHAN_RECOVERY',row.orphan_recovery_operation_id);
      }
      for(const row of read(q.fleetRetirementSession,[bytes(s.session_id)])){
        ownC('route_retirements',row);one(route.generationByKey,[bytes(row.route_id)]);
        const drain=one(q.drainByKey,[bytes(row.drain_id)]);
        assert.equal(drain.batch_id,row.batch_id);assert.equal(drain.scope_id,row.scope_id);
        const claim=one(route.scopeClaimByKey,[bytes(drain.scope_claim_id)]);
        assert.equal(claim.claim_epoch,drain.scope_claim_epoch);
        const child=one(route.lifecycleChildByKey,[bytes(drain.scope_claim_id),drain.scope_claim_epoch,bytes(drain.scope_id),drain.scope_claim_child_ordinal]);
        assert.equal(child.drain_id,drain.drain_id);
        rotateEdge(drain,'DRAIN',drain.drain_id);rotateEdge(row,'RETIREMENT',row.retirement_id);
        for(const recovery of read(q.claimRecoveriesByClaim,[bytes(claim.claim_id),claim.claim_epoch])){
          assert.equal(recovery.expected_accepted_batch_id,claim.accepted_batch_id);
          one(route.batchByKey,[bytes(recovery.expected_accepted_batch_id)]);
        }
        if(row.capture_operation_id!==null){
          const capture=one(workspaceOperationByKey,[...bind(row,scope),bytes(row.capture_operation_id)]);
          ownC('mutations',{...row,turn_id:capture.mutation_id});
          const proof=one(workspaceByKey,[...bind(row,scope),row.captured_workspace_revision]);
          assert.equal(proof.workspace_manifest_id,row.captured_manifest_id);
          const candidate=one(candidateByKey,[...bind(row,scope),bytes(row.captured_manifest_id)]);
          assert.equal(candidate.manifest_id,row.captured_manifest_id);ownC('platform_workspace_manifest_candidates',{...row,manifest_generation:capture.candidate_generation});
        }
        if(row.terminal_admin_operation_id!==null)ownC('mutations',{...row,turn_id:row.terminal_admin_operation_id});
      }
      if(variant==='orphan-removed')assert.equal(read(q.orphanSession,[bytes(s.session_id)]).length,1);
      if(variant==='restore-cleanup-after-abort'){
        assert.equal(read(q.crashSession,[bytes(s.session_id)]).length,1);assert.equal(read(q.cleanupRouteSession,[bytes(s.session_id)]).length,1);
      }
      if(variant==='restored-whole'){
        const rs=read(q.claimRecoveriesByClaim,[bytes(h.drainClaim),2n]);assert.equal(rs.length,1);
        const scopeRow=one(route.scopeByKey,[bytes(h.scope)]);assert.equal(scopeRow.current_batch_id,null);
        assert.equal(one(q.fleetRetirementByKey,[bytes(h.retirementId)]).capture_operation_id,h.captureW);
      }
    });
    await t.test('same-snapshot observations leave all stored history, schema and FK/quick checks intact',()=>{
      assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
      assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
    });
  }finally{db.exec('ROLLBACK');}
}
