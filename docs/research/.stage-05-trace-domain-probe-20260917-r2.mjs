import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
const git=args=>execFileSync('git',args,{encoding:'utf8'}).trim();
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256);assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);}
preserve();
const target='docs/research/.stage-05-trace-domain-diagnostic-20260917-r2.test.ts';
const output='docs/research/stage-05-trace-domain-probe-20260917-r2.json';assert.equal(existsSync(output),false);
const args=['--import',resolve('skeleton/runtime/node_modules/tsx/dist/loader.mjs'),'--test','--test-reporter=tap',resolve(target)];
const startedAt=new Date().toISOString();const run=spawnSync(process.execPath,args,{cwd:resolve('skeleton/runtime'),encoding:'utf8',timeout:120000,maxBuffer:4e6});preserve();
const count=k=>Number(new RegExp('^# '+k+' (\\d+)$','m').exec(run.stdout??'')?.[1]??-1);
const result={predecessorDiagnostic:pin('docs/research/stage-05-trace-domain-probe-20260917.json'),repair:'Use a legal coupled lease renewal as positive control; a trace-only UPDATE was rejected first by the state/lease guard, not the intended identity guard. No production change or formal RED/GREEN.',preparation:pin('docs/research/.stage-05-trace-domain-r2-prepare-20260917.mjs'),status:run.status===0?'PASS bounded trace provenance diagnostic':'FAILED; inspect preserved output',startedAt,endedAt:new Date().toISOString(),test:pin(target),generator:pin('docs/research/.stage-05-trace-domain-probe-20260917-r2.mjs'),parents:['skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts','skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts'].map(pin),command:{binary:process.execPath,args},exitCode:run.status,signal:run.signal,error:run.error?.message??null,counts:Object.fromEntries(['tests','pass','fail','skipped','todo'].map(k=>[k,count(k)])),stdout:run.stdout,stderr:run.stderr,runtimePinsUnchanged:base.candidate.length,limitations:['Real frozen parent setup and synthetic SQL lifecycle receipts, not external sandbox/recovery behavior.','Passing grammar/correlation controls do not establish full Stage5 collision/classifier semantics.','The regex is a diagnostic shape observation, not the pure canonical ID decoder or a new required grammar for service traces.','No formal intended RED/GREEN, new material selection or independent review credit.']};
const s=JSON.stringify(result,null,2)+'\n';const patch=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:6e6});assert.equal(patch.status,0,patch.stdout+patch.stderr);console.log(JSON.stringify({output:pin(output),exitCode:run.status,counts:result.counts}));assert.equal(run.status,0,'see preserved diagnostic output');
