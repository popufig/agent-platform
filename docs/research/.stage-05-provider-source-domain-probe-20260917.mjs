// Diagnostic source-tuple variation using frozen complete real-parent tests.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=p=>({path:p,sha256:sha(readFileSync(p))});
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function verify(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);assert.equal(pin(execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim()).sha256,base.indexSha256);}
verify();const original='skeleton/runtime/src/platform/session-transcript-action-v12-cross-driver.test.ts';let source=readFileSync(original,'utf8');const replacements=[];
function replace(a,b,count=1){assert.equal(source.split(a).length-1,count,a);source=source.split(a).join(b);replacements.push({before:a,after:b,count});}
replace('B3 real-parent fixed ports, H1, producer and effect graph on ${label}','Stage5 research provider-source identity is distinct on ${label}');
replace('const NOW =','const SOURCE = Object.freeze({ application:"provider-application", installation:"provider-installation", conversation:"provider-conversation-42" });\nconst NOW =');
replace('insertInteractionMutationForTest(h,"11111111-1111-4111-8111-111111111111",1,ingress,',
 'insertInteractionMutationForTest({...h,r:{...h.r,applicationId:SOURCE.application,installationId:SOURCE.installation,conversationId:SOURCE.conversation}},"11111111-1111-4111-8111-111111111111",1,ingress,');
for(const [suffix,field] of [['application','application'],['installation','installation'],['conversation','conversation']]){
 const a='source_'+suffix+'_id:h.r.'+suffix+'Id';const count=source.split(a).length-1;assert.equal(count,3);replace(a,'source_'+suffix+'_id:SOURCE.'+field,count);
 const camel='source'+suffix[0].toUpperCase()+suffix.slice(1)+'Id:h.r.'+suffix+'Id';replace(camel,'source'+suffix[0].toUpperCase()+suffix.slice(1)+'Id:SOURCE.'+field);
}
replace('      const otherSession=h.sessions[1]!.S;',
`      await context.test("provider ingress tuple differs from retained Registry authorization conversation",()=>{
        assert.notEqual(SOURCE.conversation,h.r.conversationId);
        assert.equal(driver.get<{n:number}>("SELECT count(*) AS n FROM web_conversations WHERE conversation_id=?",[SOURCE.conversation])!.n,0);
        assert.equal(driver.get<{conversation_id:string}>("SELECT conversation_id FROM platform_actor_assertions WHERE assertion_id=?",[ingress.assertionId])!.conversation_id,h.r.conversationId);
        assert.equal(driver.get<{v:string}>("SELECT ingress_source_conversation_id AS v FROM mutations WHERE turn_id=?",["11111111-1111-4111-8111-111111111111"])!.v,SOURCE.conversation);
        assert.equal(driver.get<{v:string}>("SELECT source_conversation_id AS v FROM platform_interaction_events WHERE event_kind='INGRESS'")!.v,SOURCE.conversation);
        assert.deepEqual(driver.all("PRAGMA foreign_key_check"),[]);
      });
      const otherSession=h.sessions[1]!.S;`);
replace('      const b3Names = [...SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES];',
`      await context.test("source tuple is preserved through committed Action and steering consumption",()=>{
        assert.equal(driver.get<{v:string}>("SELECT source_conversation_id AS v FROM platform_transcript_actions WHERE action_id=?",[userAction.actionId])!.v,SOURCE.conversation);
        assert.equal(driver.get<{v:string}>("SELECT consumer_source_conversation_id AS v FROM platform_actor_assertion_consumptions WHERE assertion_id=?",[queued.assertionId])!.v,SOURCE.conversation);
        assert.equal(driver.get<{n:number}>("SELECT count(*) AS n FROM web_session_bindings WHERE conversation_id=?",[SOURCE.conversation])!.n,0);
        assert.deepEqual(driver.all("PRAGMA foreign_key_check"),[]);
      });
      const b3Names = [...SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES];`);
let imports=0;source=source.replace(/from "(\.\.?\/[^"\n]+)"/g,(_,p)=>{imports++;return 'from '+JSON.stringify(resolve(dirname(original),p));});assert.equal(imports,8);
source='// Research source-tuple variation; all original runtime files remain frozen.\n'+source;
function add(path,s){assert.equal(existsSync(path),false,path);const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);}
const target='docs/research/.stage-05-provider-source-domain-diagnostic-20260917.test.ts';add(target,source);
const args=['--import',resolve('skeleton/runtime/node_modules/tsx/dist/loader.mjs'),'--test','--test-reporter=tap',resolve(target)],startedAt=new Date().toISOString();
const run=spawnSync(process.execPath,args,{cwd:resolve('skeleton/runtime'),encoding:'utf8',maxBuffer:8e6,timeout:120000});verify();
const count=k=>Number(new RegExp('^# '+k+' (\\d+)$','m').exec(run.stdout??'')?.[1]??-1);
const result={status:run.status===0?'PASS provider-source separation diagnostic':'FAILED diagnostic; no domain inference',startedAt,endedAt:new Date().toISOString(),original:pin(original),diagnostic:pin(target),generator:pin('docs/research/.stage-05-provider-source-domain-probe-20260917.mjs'),replacements,importRebases:imports,command:{binary:process.execPath,args,cwd:resolve('skeleton/runtime')},exitCode:run.status,signal:run.signal,error:run.error?.message??null,counts:Object.fromEntries(['tests','pass','fail','skipped','todo'].map(k=>[k,count(k)])),stdout:run.stdout,stderr:run.stderr,runtimePinsUnchanged:345,limitations:['This exercises existing physical/owner B3 checks with complete real parents, not real provider authentication, OIDC or production ingress.','The test changes provider-source tuples only; retained Registry actor authorization and Web Session binding remain unchanged.','Different direct identity domains do not remove required B2/B3 route-07 graph-closure obligations.','Original nested controls remain; no new global classifier, implementation, intended RED/GREEN or full packet review credit.']};
const path='docs/research/stage-05-provider-source-domain-probe-20260917.json';add(path,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({output:pin(path),exitCode:run.status,counts:result.counts,stderr:run.stderr}));assert.equal(run.status,0,'see preserved diagnostic result');assert.equal(count('fail'),0);assert.equal(count('skipped'),0);assert.equal(count('todo'),0);
