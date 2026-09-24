// Read-only observation hooks over unabridged frozen complete-parent test flows.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as q from './.stage-05-b1-startup-discovery-literals-20260919.mjs';
import * as cleanup from './.stage-05-b1-cleanup-discovery-literals-20260919.mjs';
import * as route from './.stage-05-b1-route-discovery-literals-20260919.mjs';
import {workspaceOperationByKey,workspaceByKey,transcriptByKey} from './.stage-05-proof-discovery-literals-20260919.mjs';
import {configurationByKey,decodeExactConfiguration} from './.stage-05-configuration-locators-20260918.mjs';
const scope=['org_id','agent_id','session_id'];
const bytes=(s:string)=>Buffer.from(s,'utf8');
const bind=(r:any,fields:string[])=>fields.map(f=>typeof r[f]==='string'?bytes(r[f]):r[f]);
const decoder=new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const coverage=new Map<string,Set<string>>();

export function assertStartupLocatorCoverage(){
  for(const driver of ['node:sqlite','better-sqlite3'])assert.deepEqual([...(coverage.get(driver)??[])].sort(),[...q.literalNames].sort(),driver+' all 28 native nonempty controls');
}
export async function checkStartupDiscovery(t:any,h:any,driver:string,variant:string){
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
    await t.test('ordinary startup/recovery and capture recovery preserve independent source, proof and owner coordinates',()=>{
      const s=h.S;
      const startups=read(q.startupSession,[bytes(s.session_id)]),recoveries=read(q.startupRecoverySession,[bytes(s.session_id)]);
      for(const row of startups){
        ownC('platform_session_route_startups',row);ownC('mutations',{...row,turn_id:row.admin_operation_id});
        one(route.generationByKey,[bytes(row.route_id)]);one(route.preparedByKey,[bytes(row.route_id)]);
        one(route.batchByKey,[bytes(row.batch_id)]);one(route.scopeByKey,[bytes(row.scope_id)]);
        const w=one(workspaceByKey,[...bind(row,scope),row.source_workspace_version]);assert.equal(w.workspace_manifest_id,row.source_workspace_manifest_id);
        const transcript=one(transcriptByKey,[...bind(row,scope),row.source_transcript_version]);assert.equal(transcript.committed_transcript_head,row.source_transcript_head);
        one(workspaceOperationByKey,[...bind(row,scope),bytes(row.workspace_restore_operation_id)]);
        if(row.retirement_id!==null)one(route.retirementByKey,[bytes(row.retirement_id)]);
        if(row.source_previous_reconciliation_id!==null)one(route.reconciliationByKey,[bytes(row.source_previous_reconciliation_id)]);
        if(row.selected_recovery_id!==null){const r=one(q.startupRecoveryByKey,[bytes(row.selected_recovery_id)]);assert.equal(r.startup_id,row.startup_id);}
      }
      for(const row of recoveries){
        const startup=one(q.startupByKey,[bytes(row.startup_id)]);assert.equal(startup.route_id,row.route_id);assert.equal(startup.batch_id,row.batch_id);
        ownC('mutations',{...row,turn_id:row.admin_operation_id});ownC('mutations',{...row,turn_id:row.abandoned_admin_operation_id});
        if(row.previous_recovery_id!==null){const previous=one(q.startupRecoveryByKey,[bytes(row.previous_recovery_id)]);assert.equal(previous.startup_id,row.startup_id);assert.equal(previous.admin_operation_id,row.abandoned_admin_operation_id);}
      }
      for(const row of read(q.captureRecoverySession,[bytes(s.session_id)])){
        const operation=one(workspaceOperationByKey,[...bind(row,scope),bytes(row.capture_operation_id)]);
        assert.equal(operation.mutation_id,row.capture_admin_operation_id);assert.equal(operation.candidate_generation,row.candidate_generation);
        ownC('mutations',{...row,turn_id:row.capture_admin_operation_id});one(cleanup.fleetRetirementByKey,[bytes(row.retirement_id)]);
        const candidate=one(q.captureCandidateByKey,[...bind(row,scope),row.candidate_generation]);
        assert.equal(candidate.manifest_generation,row.candidate_generation);assert.equal(candidate.capture_operation_id,row.capture_operation_id);assert.equal(candidate.mutation_id,row.capture_admin_operation_id);
        assert.equal(candidate.base_workspace_version,row.base_workspace_version);assert.equal(candidate.base_manifest_id,row.base_workspace_manifest_id);
        ownC('platform_workspace_manifest_candidates',candidate);const proof=one(workspaceByKey,[...bind(row,scope),row.base_workspace_version]);assert.equal(proof.workspace_manifest_id,row.base_workspace_manifest_id);
      }
      if(variant==='recovery-admit-repeat'){assert.equal(startups.length,1);assert.equal(recoveries.length,2);assert.equal(recoveries.filter((r:any)=>r.previous_recovery_id!==null).length,1);}
      if(variant==='replace-startup-recovery'){assert.equal(startups.length,2);assert.equal(startups.filter((r:any)=>r.retirement_id!==null).length,1);assert.equal(recoveries.length,1);}
      if(variant==='recover-abort')assert.equal(read(q.captureRecoverySession,[bytes(s.session_id)]).length,1);
    });
    await t.test('same-snapshot observations leave all stored history, schema and FK/quick checks intact',()=>{
      assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
      assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
      assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
    });
  }finally{db.exec('ROLLBACK');}
}
