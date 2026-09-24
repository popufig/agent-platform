// Complete-parent research paths only. Metadata-driven decoding is not a production ABI.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as q from './.stage-05-b1-route-discovery-literals-20260919.mjs';
import {membersByBinding} from './.stage-05-b1-a-discovery-literals-20260919.mjs';
import {workspaceOperationByKey,workspaceByKey} from './.stage-05-proof-discovery-literals-20260919.mjs';
import {decodeExactConfiguration,configurationByKey} from './.stage-05-configuration-locators-20260918.mjs';
import {createPublishedProofHistoryForTestV12,completeOrdinaryRetirementForTestV12} from '../../skeleton/runtime/src/platform/session-local-retirement-v12-recovery-test-support.ts';
import {createAttachedLazyGraphForTestV12,createLazyRecoveryGraphForTestV12,createFailedRecoveryIntentForTestV12,
  LIFECYCLE_TEST_NOW as NOW} from '../../skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts';
import {createFleetIntentGraphV12} from '../../skeleton/runtime/src/platform/session-claim-purpose-v12-fleet-test-support.ts';
import {createFleetActiveGraphV12} from '../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts';
import {createFleetRotateGraphForTestV12} from '../../skeleton/runtime/src/platform/session-fleet-rotate-v12-test-support.ts';
const bytes=(s:string)=>Buffer.from(s,'utf8');
const utf8=new TextDecoder('utf8',{fatal:true,ignoreBOM:true});
const scope=['org_id','agent_id','session_id'];
const bind=(r:any,fields:string[])=>fields.map(f=>typeof r[f]==='string'?bytes(r[f]):r[f]);
const packet=JSON.parse(readFileSync('docs/research/stage-05-exact-c-row-locators-20260918.json','utf8'));
const cQuery=(table:string)=>{const rows=packet.literals.filter((l:any)=>l.key===table+'__config_version');assert.equal(rows.length,1,table);return rows[0];};
const cases=['published-retired','lazy-recovering','failed-recovery','retirement-recovered','fleet-two-prepared','fleet-active','fleet-rotate-prefix'] as const;

for(const driver of ['node:sqlite','better-sqlite3'] as const) {
  test(`${driver}: B1 route lifecycle dependency paths`,async t=>{
    const used=new Set<string>();
    for(const kind of cases)await t.test(kind,async child=>{
      let h:any;
      if(kind==='published-retired')h=await createPublishedProofHistoryForTestV12(child,driver);
      else if(kind==='lazy-recovering')h=await createLazyRecoveryGraphForTestV12(child,driver);
      else if(kind==='failed-recovery'){
        h=await createFailedRecoveryIntentForTestV12(child,driver);
        h.db.exec('BEGIN IMMEDIATE');h.boundary();h.db.exec('COMMIT');
      }else if(kind==='retirement-recovered'){
        h=await createAttachedLazyGraphForTestV12(child,driver);
        h.db.exec('BEGIN IMMEDIATE');h.activate();h.db.exec('COMMIT');
        h.db.exec('BEGIN IMMEDIATE');
        h.db.prepare(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW} WHERE turn_id=?`).run(h.turnId);
        h.db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S));
        h.db.exec('COMMIT');h.retirement=completeOrdinaryRetirementForTestV12(h,'HIBERNATE','before-capture');
      }else if(kind==='fleet-two-prepared')h=await createFleetIntentGraphV12(child,driver,2);
      else if(kind==='fleet-active')h=await createFleetActiveGraphV12(child,driver);
      else h=await createFleetRotateGraphForTestV12(child,driver);
      const {db,all,S}=h;
      try {
        const changes=all('SELECT total_changes() AS n')[0].n;
        const schema=all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
        function read(l:any,bindings:any[]) {
          assert.equal(bindings.length,l.binds.length);
          return all(l.sql,bindings).map((r:any)=>{
            assert.deepEqual(Reflect.ownKeys(r),l.fields.flatMap((f:string)=>[f+'_storage',f+'_value']));
            const out:any=Object.create(null);
            for(const f of l.fields){const storage=r[f+'_storage'],value=r[f+'_value'];
              if(storage==='null'){assert.equal(value,null);out[f]=null;}
              else if(l.integers?.includes(f)||['member_ordinal','publication_epoch'].includes(f)){
                assert.equal(storage,'integer');assert.equal(typeof value,'bigint');out[f]=value;
              }else{assert.equal(storage,'text');out[f]=utf8.decode(value);assert.deepEqual(bytes(out[f]),Buffer.from(value));}
            }return out;
          });
        }
        const one=(l:any,bindings:any[])=>{const rows=read(l,bindings);assert.equal(rows.length,1,l.table);return rows[0];};
        function ownC(table:string,row:any){
          const l=cQuery(table),rows=all(l.sql,bind(row,l.binds.map((b:any)=>b.name)));
          assert.equal(rows.length,1,table+' retains its own C arm independently');
          const c=decodeExactConfiguration(rows[0]);
          const parent=all(configurationByKey,[bytes(c.org_id),bytes(c.agent_id),c.config_version]);assert.equal(parent.length,1);
          assert.deepEqual(decodeExactConfiguration(parent[0]),c);return c;
        }
        db.exec('BEGIN');
        await child.test('fixed selections have native positive controls, full-key negatives, no parent JOIN or state filter',()=>{
          // Whole-table reads here are only independent fixture witnesses. The candidate
          // runtime statements below are the printed fixed scoped/seed SELECTs.
          const witnesses=new Map<string,any[]>();
          for(const name of q.literalNames){const l=(q as any)[name];
            assert.doesNotMatch(l.sql,/\b(?:JOIN|LIMIT|MAX|rowid|state|visibility)\b/iu);
            assert.deepEqual(read(l,l.binds.map(()=>null)),[]);
            if(!witnesses.has(l.table))witnesses.set(l.table,all('SELECT * FROM '+l.table));
            const row=witnesses.get(l.table)!.find(r=>l.match==='ANY'?l.binds.some((f:string)=>r[f]!==null):l.binds.every((f:string)=>r[f]!==null));
            if(!row)continue;
            const bindings=bind(row,l.binds),selected=read(l,bindings);assert.ok(selected.length>0,name);used.add(name);
            const projected=Object.fromEntries(l.fields.map((f:string)=>[f,row[f]]));
            assert.ok(selected.some((r:any)=>l.fields.every((f:string)=>r[f]===projected[f])),name+' retains the source witness');
            if(l.match==='ANY')assert.deepEqual(read(l,l.binds.map(()=>bytes('not-a-stored-trace'))),[]);
            else for(let i=0;i<bindings.length;i++){
              const wrong=[...bindings];wrong[i]=typeof wrong[i]==='bigint'?9223372036854775807n:bytes('not-the-stored-key');
              assert.deepEqual(read(l,wrong),[],name+' exact coordinate '+l.binds[i]);
            }
          }
        });
        await child.test('route -> retained batch/scope/prepared and independent C retains current and historical relations',()=>{
          const generations=read(q.generationAgent,[bytes(S.agent_id)]);assert.ok(generations.length>0);
          for(const g of generations){
            const batch=one(q.batchByKey,[bytes(g.batch_id)]),s=one(q.scopeByKey,[bytes(g.scope_id)]);
            assert.equal(batch.scope_id,s.scope_id);assert.equal(batch.scope_epoch,g.scope_epoch);
            const siblings=read(q.generationsByBatch,[bytes(batch.batch_id)]);
            assert.ok(siblings.some((r:any)=>r.route_id===g.route_id));
            assert.ok(read(q.batchesByScope,[bytes(s.scope_id)]).some((r:any)=>r.batch_id===g.batch_id));
            const startup=one(q.preparedByKey,[bytes(g.route_id)]);assert.equal(startup.batch_id,g.batch_id);
            assert.ok(read(q.preparedByBatch,[bytes(g.batch_id)]).some((r:any)=>r.route_id===g.route_id));
            ownC('route_generations',g);ownC('prepared_route_startups',startup);
            if(g.binding_id!==null){
              assert.equal(s.org_id,null);assert.equal(batch.org_id,null);
              assert.equal(read(q.scopeAgent,[bytes(g.agent_id)]).some((r:any)=>r.scope_id===s.scope_id),false);
              assert.equal(read(q.batchAgent,[bytes(g.agent_id)]).some((r:any)=>r.batch_id===batch.batch_id),false);
              const members=read(membersByBinding,[bytes(g.binding_id),bytes(g.binding_digest),g.binding_publication_epoch]);
              assert.equal(members.length,siblings.length,'complete declared Fleet sibling fixture');
              assert.ok(members.some((m:any)=>m.member_ordinal===g.binding_member_ordinal&&m.session_id===g.session_id));
              assert.equal(batch.binding_id,g.binding_id);assert.ok(batch.scope_claim_id);
              const claim=one(q.scopeClaimByKey,[bytes(batch.scope_claim_id)]);
              assert.equal(claim.scope_id,g.scope_id);assert.equal(claim.claim_epoch,batch.scope_claim_epoch);
              const children=read(q.claimChildrenByClaim,[bytes(claim.claim_id),claim.claim_epoch,bytes(claim.scope_id)]);
              assert.ok(children.some((r:any)=>r.batch_id===batch.batch_id));
              assert.ok(read(q.claimsByScope,[bytes(g.scope_id)]).some((r:any)=>r.claim_id===claim.claim_id));
              for(const operation of read(q.rotationsByScope,[bytes(g.scope_id)])){
                const rotateClaim=one(q.scopeClaimByKey,[bytes(operation.scope_claim_id)]);
                assert.equal(rotateClaim.rotate_operation_id,operation.operation_id);
                assert.equal(rotateClaim.claim_epoch,operation.scope_claim_epoch);
                one(q.batchByKey,[bytes(operation.expected_old_batch_id)]);
                const children=read(q.rotationChildrenByOperation,[bytes(operation.operation_id)]);assert.equal(children.length,2);
                assert.deepEqual(new Set(children.map((r:any)=>r.child_kind)),new Set(['SCOPE_CLAIM','PREFLIGHT_FILESYSTEM']));
                for(const r of children){
                  if(r.child_kind==='SCOPE_CLAIM')assert.equal(one(q.scopeClaimByKey,[bytes(r.child_authority_id)]).claim_id,rotateClaim.claim_id);
                  if(r.child_kind==='PREFLIGHT_FILESYSTEM')assert.equal(one(q.preflightByKey,[bytes(r.child_authority_id)]).rotate_operation_id,operation.operation_id);
                }
                const members=read(membersByBinding,[bytes(operation.deployment_binding_id),bytes(operation.deployment_binding_digest),operation.deployment_binding_publication_epoch]);
                assert.equal(members.length,1,'this frozen ROTATE prefix has one declared member');
              }
            }
          }
          if(kind==='fleet-two-prepared')assert.equal(read(q.generationsByBatch,[bytes(h.batchId)]).length,2);
          const p=one(q.pseRouteByKey,bind(S,scope));
          if(p.current_route_id!==null)assert.equal(one(q.generationByKey,[bytes(p.current_route_id)]).generation,p.current_generation);
          if(p.prepared_route_id!==null)one(q.preparedByKey,[bytes(p.prepared_route_id)]);
          if(kind==='published-retired'||kind==='retirement-recovered'){
            assert.equal(p.current_route_id,null);assert.equal(p.prepared_route_id,null);
            const r=one(q.retirementByKey,[bytes(h.retirement.retirementId)]);
            assert.equal(one(q.scopeByKey,[bytes(r.scope_id)]).current_batch_id,null);
            assert.equal(one(q.batchByKey,[bytes(r.batch_id)]).batch_id,r.batch_id,'retained batch is not inferred from cleared scope pointer');
          }
        });
        await child.test('lazy, failed and retirement recovery edges retain original and replacement owners plus proof coordinates',()=>{
          for(const l of read(q.lazySession,[bytes(S.session_id)])){
            assert.equal(one(q.lazyByTurn,bind(l,[...scope,'turn_id'])).lazy_startup_id,l.lazy_startup_id);
            assert.equal(one(q.lazyByRoute,[bytes(l.route_id)]).lazy_startup_id,l.lazy_startup_id);ownC('platform_session_lazy_startups',l);
            one(workspaceOperationByKey,[...bind(l,scope),bytes(l.workspace_restore_operation_id)]);
            one(workspaceByKey,[...bind(l,scope),l.source_workspace_version]);
            for(const r of read(q.lazyRecoveriesByLazy,[bytes(l.lazy_startup_id)])){
              assert.equal(r.source_turn_id,l.turn_id);assert.equal(r.expected_prepared_route_id,l.route_id);
              ownC('mutations',{...r,turn_id:r.source_turn_id});ownC('mutations',{...r,turn_id:r.admin_operation_id});
            }
          }
          for(const f of read(q.failedRecoverySession,[bytes(S.session_id)])){
            ownC('platform_session_lifecycle_recovery_operations',f);ownC('mutations',{...f,turn_id:f.admin_operation_id});
            one(q.reconciliationByKey,[bytes(f.expected_previous_reconciliation_id)]);
            one(q.preparedByKey,[bytes(f.prepared_route_id)]);
            one(workspaceOperationByKey,[...bind(f,scope),bytes(f.workspace_restore_operation_id)]);
          }
          for(const a of read(q.reconciliationSession,[bytes(S.session_id)])){
            const refs=read(q.reconciliationRefsByParent,bind(a,[...scope,'reconciliation_id']));assert.ok(refs.length>0);
            for(const r of refs){
              if(r.lazy_startup_id!==null)one(q.lazyByKey,[bytes(r.lazy_startup_id)]);
              if(r.lazy_recovery_operation_id!==null)one(q.lazyRecoveryByKey,[bytes(r.lazy_recovery_operation_id)]);
              if(r.route_startup_route_id!==null)one(q.preparedByKey,[bytes(r.route_startup_route_id)]);
              if(r.workspace_operation_id!==null)one(workspaceOperationByKey,[...bind(r,scope),bytes(r.workspace_operation_id)]);
              if(r.failed_recovery_operation_id!==null)one(q.failedRecoveryByKey,[bytes(r.failed_recovery_operation_id)]);
            }
            if(a.previous_reconciliation_id!==null){
              one(q.reconciliationByKey,[bytes(a.previous_reconciliation_id)]);
              assert.ok(read(q.reconciliationsByPrevious,[bytes(a.previous_reconciliation_id)]).some((r:any)=>r.reconciliation_id===a.reconciliation_id));
            }
          }
          for(const r of read(q.retirementSession,[bytes(S.session_id)])){
            ownC('mutations',{...r,turn_id:r.capture_admin_operation_id});
            if(r.terminal_admin_operation_id!==null)ownC('mutations',{...r,turn_id:r.terminal_admin_operation_id});
            const c=all(configurationByKey,[bytes(r.org_id),bytes(r.agent_id),r.config_version]);assert.equal(c.length,1);
            const cfg=decodeExactConfiguration(c[0]);assert.equal(cfg.configuration_digest,r.configuration_digest);assert.equal(cfg.resolved_bundle_digest,r.resolved_bundle_digest);
            one(q.generationByKey,[bytes(r.route_id)]);one(workspaceByKey,[...bind(r,scope),r.base_workspace_version]);
            for(const recovery of read(q.retirementRecoveriesByParent,[bytes(r.retirement_id)])){
              ownC('mutations',{...recovery,turn_id:recovery.admin_operation_id});ownC('mutations',{...recovery,turn_id:recovery.abandoned_admin_operation_id});
              one(q.retirementByKey,[bytes(recovery.retirement_id)]);
            }
          }
        });
        await child.test('read-only discovery preserves exact schema and the complete-parent FK/quick checks',()=>{
          assert.equal(all('SELECT total_changes() AS n')[0].n,changes);
          assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);
          assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(all('PRAGMA quick_check')[0].quick_check,'ok');
        });
        db.exec('ROLLBACK');
      }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
    });
    await t.test('all 65 fixed statements have a nonempty positive control on this driver',()=>{
      assert.deepEqual([...used].sort(),[...q.literalNames].sort());
    });
  });
}
