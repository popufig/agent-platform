// Observe existing complete-parent physical admission, not future semantic acceptance.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
const git=a=>execFileSync('git',a,{encoding:'utf8'}).trim();
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256);assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);}
preserve();
const original='skeleton/runtime/src/platform/session-fleet-rotate-v12-test-support.ts';let source=readFileSync(original,'utf8');const replacements=[];
function replace(before,after){assert.equal(source.split(before).length-1,1);source=source.replace(before,after);replacements.push({before,after});}
replace('orderedRequestByteLength?:number) {','orderedRequestByteLength?:number,diagnostic: "null"|"retained-assertion"|"missing-assertion"|"unseeded-service"="null") {');
replace('const operation:Row={operation_id:op,service_principal_id:c.servicePrincipalId,actor_assertion_id:null,','const operation:Row={operation_id:op,service_principal_id:diagnostic==="unseeded-service"?"unseeded-fleet-diagnostic":c.servicePrincipalId,actor_assertion_id:diagnostic==="retained-assertion"?h.r.operation.assertionId:diagnostic==="missing-assertion"?"asn_ZZZZZZZZZZZZZZZZZZZZZZ":null,');
let imports=0;source=source.replace(/from "(\.\.?\/[^"\n]+)"/g,(_,p)=>{imports++;return 'from '+JSON.stringify(resolve(dirname(original),p));});assert.equal(imports,2);
function add(path,s){assert.equal(existsSync(path),false,path);const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:3e6});assert.equal(r.status,0,r.stdout+r.stderr);}
const helper='docs/research/.stage-05-fleet-attribution-helper-20260917.ts';add(helper,'// Diagnostic copy only; complete frozen source parents remain unchanged.\n'+source);
const target='docs/research/.stage-05-fleet-attribution-diagnostic-20260917.test.ts';
add(target,`import assert from 'node:assert/strict';
import test from 'node:test';
import {createFleetRotateGraphForTestV12} from './.stage-05-fleet-attribution-helper-20260917.ts';
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const variant of ['null','retained-assertion','missing-assertion','unseeded-service'] as const)
test(driver+': frozen Fleet attribution physical admission '+variant,async t=>{
 const h=await createFleetRotateGraphForTestV12(t,driver,undefined,undefined,undefined,variant);
 try{
  assert.equal('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction,false);
  const rows=h.all('SELECT actor_assertion_id,service_principal_id,state FROM fleet_rotate_operation WHERE operation_id=?',[h.op]);assert.equal(rows.length,1);
  const row=rows[0]!;assert.equal(row.state,'RUNNING');
  if(variant==='retained-assertion'){
   assert.equal(row.actor_assertion_id,h.r.operation.assertionId);
   assert.equal(h.all('SELECT assertion_id FROM platform_actor_assertions WHERE assertion_id=?',[row.actor_assertion_id!]).length,1);
   assert.equal(h.all('SELECT assertion_id FROM platform_actor_assertion_consumptions WHERE assertion_id=?',[row.actor_assertion_id!]).length,0);
  }else if(variant==='missing-assertion'){
   assert.equal(row.actor_assertion_id,'asn_ZZZZZZZZZZZZZZZZZZZZZZ');
   assert.equal(h.all('SELECT assertion_id FROM platform_actor_assertions WHERE assertion_id=?',[row.actor_assertion_id!]).length,0);
  }else assert.equal(row.actor_assertion_id,null);
  if(variant==='unseeded-service'){
   assert.equal(row.service_principal_id,'unseeded-fleet-diagnostic');
   assert.equal(h.all('SELECT service_principal_id FROM platform_service_principals WHERE service_principal_id=?',[row.service_principal_id!]).length,0);
  }else assert.equal(row.service_principal_id,h.c.servicePrincipalId);
  assert.equal(h.all('SELECT claim_id FROM fleet_scope_command_claim WHERE claim_id=?',[h.claim]).length,1);
  assert.equal(h.all('SELECT preflight_id FROM fleet_rotate_preflight_filesystem WHERE preflight_id=?',[h.preflight]).length,1);
  assert.equal(h.all('SELECT step_ordinal FROM fleet_rotate_child_ref WHERE operation_id=?',[h.op]).length,2);
  assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 }finally{h.db.close();}
});
`);
const args=['--import',resolve('skeleton/runtime/node_modules/tsx/dist/loader.mjs'),'--test','--test-reporter=tap',resolve(target)];const startedAt=new Date().toISOString();
const run=spawnSync(process.execPath,args,{cwd:resolve('skeleton/runtime'),encoding:'utf8',timeout:120000,maxBuffer:6e6});preserve();
const count=k=>Number(new RegExp('^# '+k+' (\\d+)$','m').exec(run.stdout??'')?.[1]??-1);
const result={status:run.status===0?'PASS physical admission observations; NOT semantic acceptance':'FAILED diagnostic; inspect preserved output',startedAt,endedAt:new Date().toISOString(),original:pin(original),helper:pin(helper),test:pin(target),generator:pin('docs/research/.stage-05-fleet-attribution-probe-20260917.mjs'),replacements,importRebases:imports,command:{binary:process.execPath,args},exitCode:run.status,signal:run.signal,error:run.error?.message??null,counts:Object.fromEntries(['tests','pass','fail','skipped','todo'].map(k=>[k,count(k)])),stdout:run.stdout,stderr:run.stderr,runtimePinsUnchanged:345,limitations:['Only frozen physical committed operation/claim/preflight prefixes with real parents are exercised; not a complete terminal rotation or externally authenticated operation.','Non-NULL assertion and unseeded-service admission do not grant authority or establish a valid completed-store semantic graph.','No production schema changes, Stage8/9 behavior, formal Stage5 RED/GREEN, namespace selection or independent review.','Legacy abbreviated rotate schema fixtures are not used.']};
const output='docs/research/stage-05-fleet-attribution-probe-20260917.json';add(output,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({output:pin(output),exitCode:run.status,counts:result.counts}));assert.equal(run.status,0,'see preserved evidence');
