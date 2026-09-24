// Diagnostic input variation of the frozen real-parent B3 suite; no runtime edits.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=p=>({path:p,sha256:sha(readFileSync(p))});
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function verify(){for(const p of base.candidate)assert.equal(sha(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);assert.equal(sha(readFileSync(execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim())),base.indexSha256);}
verify();
const original='skeleton/runtime/src/platform/session-transcript-action-v12-cross-driver.test.ts';
let s=readFileSync(original,'utf8');const changes=[];
function replace(a,b,label){assert.equal(s.split(a).length,2,label);s=s.replace(a,b);changes.push({label,before:a,after:b});}
replace('B3 real-parent fixed ports, H1, producer and effect graph on ${label}','Stage5 research B3 audit domain overlap on ${label}','diagnostic label');
replace('      assert.equal(effect.appendEffectAuditV12({\n        effectId: "effect-1", auditEventId: "audit-1", servicePrincipalId:h.c.servicePrincipalId,',
`      const registryAuditId=driver.get<{audit_event_id:string}>(
        "SELECT audit_event_id FROM platform_actor_audit_events ORDER BY audit_event_id COLLATE BINARY LIMIT 1")!.audit_event_id;
      assert.match(registryAuditId,/^aud_[A-Za-z0-9_-]{22}$/u);
      assert.equal(effect.appendEffectAuditV12({
        effectId: "effect-1", auditEventId: registryAuditId, servicePrincipalId:h.c.servicePrincipalId,`,'use one actual retained Registry audit id, not invented parents');
replace('      for(const outcome of [\'SUCCEEDED\',\'FAILED\'] as const)for(const late of [false,true]){',
`      await context.test("same retained Registry audit id is accepted by B3 effect audit with real parents",()=>{
        assert.equal(driver.get<{n:number}>("SELECT count(*) AS n FROM platform_actor_audit_events WHERE audit_event_id=?",[registryAuditId])!.n,1);
        assert.equal(driver.get<{n:number}>("SELECT count(*) AS n FROM platform_effect_audit_events WHERE audit_event_id=?",[registryAuditId])!.n,1);
        assert.deepEqual(driver.all("PRAGMA foreign_key_check"),[]);
      });
      for(const outcome of ['SUCCEEDED','FAILED'] as const)for(const late of [false,true]){`,'observe both tables and FK integrity');
let imports=0;s=s.replace(/from "(\.\.?\/[^"\n]+)"/g,(_,p)=>{imports++;return 'from '+JSON.stringify(resolve(dirname(original),p));});assert.equal(imports,8);
s='// Research-only input variant; original frozen runtime file remains unchanged.\n'+s;
function add(path,text){assert.equal(existsSync(path),false,path);const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);}
const target='docs/research/.stage-05-effect-audit-domain-diagnostic-20260917.test.ts';add(target,s);
const args=['--import',resolve('skeleton/runtime/node_modules/tsx/dist/loader.mjs'),'--test','--test-reporter=tap',resolve(target)];
const start=new Date().toISOString();const run=spawnSync(process.execPath,args,{cwd:resolve('skeleton/runtime'),encoding:'utf8',maxBuffer:8e6,timeout:120000});
const output='docs/research/stage-05-effect-audit-domain-probe-20260917.json';
verify();
const count=k=>Number(new RegExp('^# '+k+' (\\d+)$','m').exec(run.stdout??'')?.[1]??-1);
const result={status:run.status===0?'PASS diagnostic input variation only':'FAILED diagnostic; do not infer domain acceptance',startedAt:start,endedAt:new Date().toISOString(),node:process.versions.node,original:pin(original),diagnostic:pin(target),generator:pin('docs/research/.stage-05-effect-audit-domain-probe-20260917.mjs'),changes,absoluteImportRebases:imports,command:{binary:process.execPath,args,cwd:resolve('skeleton/runtime')},exitCode:run.status,signal:run.signal,error:run.error?.message??null,counts:Object.fromEntries(['tests','pass','fail','skipped','todo'].map(k=>[k,count(k)])),stdout:run.stdout,stderr:run.stderr,runtimePinsUnchanged:345,limitations:['Existing complete real-parent test setup and native drivers are reused; no abbreviated parent DDL or new publisher is introduced.','The added observation occurs inside the existing transaction; the enclosing suite also executes its existing commit and later graph/foreign-key/other-Session controls.','The same spelling admitted in two tables does not by itself prove those semantically distinct audit domains must merge; F15 must explicitly justify inclusion or exclusion.','This is not Stage5 intended RED/GREEN, global classifier evidence, complete literal review, typecheck, or new effect/provider behavior.','All original nested controls remain; diagnostic suite counts cannot be added to formal Stage4/5 aggregate counts.']};
add(output,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({output:pin(output),exitCode:run.status,counts:result.counts,stderr:run.stderr}));
assert.equal(run.status,0,'see preserved diagnostic result');assert.equal(count('fail'),0);assert.equal(count('skipped'),0);assert.equal(count('todo'),0);
