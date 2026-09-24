import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { canonicalEntryPlanV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-tool-history-draft-20260921.ts', source=readFileSync(path,'utf8');
async function evaluate(s,names){const js=ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
  return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };').toString('base64'));}
const {toolHistoryBoundCandidateV1:bound,mergeToolHistoryBoundCandidateV1:merge}=await evaluate(source,['toolHistoryBoundCandidateV1','mergeToolHistoryBoundCandidateV1']);
const {historicalReferenceBasesMatchV12:join}=await evaluate(readFileSync('docs/research/.stage-05-historical-reference-r-draft-20260920.ts','utf8'),['historicalReferenceBasesMatchV12']);
const S={orgId:'o',agentId:'a',sessionId:'s'},owner={...S,mutationId:'owner'};
const call=(id='call',name='tool')=>({type:'toolCall',id,name,arguments:{}});
const assistant=(blocks=[call()])=>({content:blocks,api:'api',provider:'provider',model:'model',usage:{input:0,output:0,cacheRead:0,cacheWrite:0,totalTokens:0,cost:{input:0,output:0,cacheRead:0,cacheWrite:0,total:0}},stopReason:'toolUse',timestamp:1});
const result=(id='call',name='tool')=>({toolCallId:id,toolName:name,content:[],isError:false,timestamp:2});
const message=(id,seq,role,body,changes={})=>({...S,entryId:id,ownerMutationId:'owner',mutationSequence:seq,visibility:'ABORTED',publicationVersion:null,messageRole:role,body,...changes});
const own=()=>[message('assistant',1n,'assistant',assistant()),message('result',2n,'toolResult',result())];
const external=(v=1n,blocks=[call()],changes={})=>message('external-'+v,1n,'assistant',assistant(blocks),{ownerMutationId:'old-'+v,visibility:'COMMITTED',publicationVersion:v,...changes});
const typed=(v=0n)=>({...owner,initialSemanticParent:null,minimumVisibleVersion:v});
function matchesBase(rows,base){const b=bound(owner,rows);if(b===null)return false;return join([merge(typed(),b)],[{...owner,transcriptBaseVersion:base,transcriptBaseHead:base===0n?null:'head'}],
  [{...S,transcriptVersion:base,physicalHead:base===0n?null:'head',semanticLeaf:null}]);}
test('generated B3-private body typechecks and has no import/export surface',()=>{
  execFileSync(process.execPath,['docs/research/.stage-05-generate-tool-history-20260921.mjs','--check']);
  const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,types:[],skipLibCheck:true});
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
  const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
  assert(!ast.statements.some(n=>ts.isImportDeclaration(n)||n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
  assert.equal(ast.statements.find(n=>n.name?.text==='ToolHistoryMessageCandidateV1').members.length,10);
});
test('earlier same-owner call remains an original staging source in all retained states',()=>{
  for(const visibility of ['PENDING','COMMITTED','ABORTED']){
    const rows=own().map(r=>({...r,visibility,publicationVersion:visibility==='COMMITTED'?2n:null}));
    const before=structuredClone(rows);assert.deepEqual(bound(owner,rows),{...owner,minimumVisibleVersion:0n});assert.deepEqual(rows,before);
  }
});
test('matching uses retained assistant ToolCall blocks, not text or a toolName assertion',()=>{
  for(const row of [message('user',1n,'user',{content:'call tool',timestamp:1}),message('text',1n,'assistant',assistant([{type:'text',text:'{"id":"call","name":"tool"}'}])),
    message('wrong-id',1n,'assistant',assistant([call('other')])),message('wrong-name',1n,'assistant',assistant([call('call','other')]))]) {
    assert.equal(bound(owner,[row,own()[1]]),null);
  }
});
test('same-owner future or equal sequence never supplies earlier history',()=>{
  for(const seq of [2n,3n]){const rows=own();rows[0].mutationSequence=seq;assert.equal(bound(owner,rows),null);}
  assert.equal(bound(owner,[own()[1]]),null);
});
test('different-owner committed call contributes a base bound instead of current visibility credit',()=>{
  const rows=[external(4n),own()[1]];assert.equal(bound(owner,rows).minimumVisibleVersion,4n);
  assert.equal(matchesBase(rows,3n),false);assert.equal(matchesBase(rows,4n),true);assert.equal(matchesBase(rows,5n),true);
});
test('different-owner PENDING or ABORTED is never an external tool-call source',()=>{
  for(const visibility of ['PENDING','ABORTED'])assert.equal(bound(owner,[external(1n,[call()],{visibility,publicationVersion:null}),own()[1]]),null);
});
test('source candidates use OR while distinct result obligations use AND',()=>{
  const rows=[external(5n),external(2n),external(7n,[call('second','other-tool')]),own()[1],
    message('second-result',3n,'toolResult',result('second','other-tool'))];
  assert.equal(bound(owner,rows).minimumVisibleVersion,7n);
  assert.equal(matchesBase(rows,6n),false);assert.equal(matchesBase(rows,7n),true);
  rows.pop();assert.equal(bound(owner,rows).minimumVisibleVersion,2n,'max over alternative matches would be too restrictive');
});
test('an earlier own match removes the external bound but not another result obligation',()=>{
  assert.equal(bound(owner,[...own(),external(99n)]).minimumVisibleVersion,0n);
  const rows=[...own(),external(3n,[call('second')]),message('r2',3n,'toolResult',result('second'))];
  assert.equal(bound(owner,rows).minimumVisibleVersion,3n);
});
test('matching alternatives do not invent global call-id uniqueness or latest-call semantics',()=>{
  const rows=[external(1n,[call('call','wrong')]),external(2n),external(3n),own()[1]];
  assert.equal(bound(owner,rows).minimumVisibleVersion,2n);
  const duplicatedBlocks=external(1n,[call(),call()]);assert.equal(bound(owner,[duplicatedBlocks,own()[1]]).minimumVisibleVersion,1n);
  // This is only existential retained-pair validation, not a unique dispatch
  // attribution or a selected new call-id uniqueness contract.
});
test('scope, physical identity, visibility/publication and owned order cannot be forged',()=>{
  for(const field of ['orgId','agentId','sessionId']){const rows=own();rows[0][field]='other';assert.equal(bound(owner,rows),null);}
  assert.equal(bound(owner,[...own(),own()[0]]),null);
  for(const changes of [{publicationVersion:0n},{publicationVersion:null},{visibility:'UNKNOWN'},{mutationSequence:0n}]) {
    assert.equal(bound(owner,[external(1n,[call()],changes),own()[1]]),null);
  }
  const mixed=own();mixed[0].visibility='PENDING';assert.equal(bound(owner,mixed),null);
});
test('message grammar and source type remain prerequisites before history extraction',()=>{
  const rows=own();rows[0].body.content=[{type:'toolCall',id:'call',name:'tool',arguments:[]}];assert.equal(bound(owner,rows),null);
  const wrong=own();wrong[0].body.usage={};assert.equal(bound(owner,wrong),null);
  const malformed=own();malformed[1].body.toolName=7;assert.equal(bound(owner,malformed),null);
  assert.equal(bound(owner,[message('custom',1n,'custom',{content:'x',timestamp:0})]),null);
});
test('merge retains exact owner and both typed/body lower bounds without new R fields',()=>{
  const b={...owner,minimumVisibleVersion:4n};assert.deepEqual(merge(typed(2n),b),{...typed(4n)});
  assert.deepEqual(merge(typed(8n),b),typed(8n));assert(Object.isFrozen(merge(typed(),b)));
  for(const k of ['orgId','agentId','sessionId','mutationId'])assert.equal(merge(typed(),{...b,[k]:'other'}),null);
  assert.equal(Object.keys(merge(typed(),b)).length,6);
});
test('no result means no tool-history obligation, not a complete Turn proof',()=>{
  assert.equal(bound(owner,[]).minimumVisibleVersion,0n);
  assert.equal(bound(owner,[external()]).minimumVisibleVersion,0n);
  assert.equal(bound(owner,[message('user',1n,'user',{content:'hello',timestamp:0})]).minimumVisibleVersion,0n);
});
test('sequence and version ordering remain exact at native bigint upper bounds',()=>{
  const max=9223372036854775807n,rows=own();rows[0].mutationSequence=max-1n;rows[1].mutationSequence=max;
  assert.equal(bound(owner,rows).minimumVisibleVersion,0n);
  const externalRows=[external(max),own()[1]];assert.equal(matchesBase(externalRows,max-1n),false);assert.equal(matchesBase(externalRows,max),true);
  assert.equal(bound(owner,[external(max+1n),own()[1]]),null);
});
test('actual frozen codec bodies compose with nested grammar, history and existing R base join',()=>{
  const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
  const rows=[external(2n),own()[1]];
  for(const row of rows){const plan=canonicalEntryPlanV12([{ordinal:1,parent:null,entryType:'message',entryTimestamp:'2026-09-21T00:00:00.000Z',messageRole:row.messageRole,
    customType:null,leafTarget:null,labelTarget:null,compactionFirstKept:null,canonicalBodyBytes:Buffer.from(canonical(row.body))}]);row.body=JSON.parse(Buffer.from(plan.copyItems()[0].canonicalBodyBytes).toString('utf8'));}
  assert.equal(matchesBase(rows,1n),false);assert.equal(matchesBase(rows,2n),true);
});
test('exhaustive small visibility/order fixtures agree with explicit earlier-visible existence',()=>{
  let cases=0;
  for(const visibility of ['PENDING','COMMITTED','ABORTED'])for(const ownSource of [true,false])for(const seq of [1n,3n])for(const version of [1n,3n])for(const base of [0n,1n,3n])for(const id of ['call','other'])for(const name of ['tool','other']){
    const output=message('result',2n,'toolResult',result(),{visibility,publicationVersion:visibility==='COMMITTED'?4n:null});
    const candidate=message('assistant',seq,'assistant',assistant([call(id,name)]),{ownerMutationId:ownSource?'owner':'elsewhere',visibility,publicationVersion:visibility==='COMMITTED'?version:null});
    if(ownSource&&visibility==='COMMITTED')candidate.publicationVersion=4n;
    const expected=id==='call'&&name==='tool'&&(ownSource?seq<2n:visibility==='COMMITTED'&&version<=base);
    assert.equal(matchesBase([candidate,output],base),expected);cases++;
  }
  assert.equal(cases,288);
});
test('five omission mutants expose missing identity, order, match and merge checks',async()=>{
  for(const [old,replacement,check]of [
    ['call.name !== result.name || ','',m=>assert.notEqual(m.toolHistoryBoundCandidateV1(owner,[external(1n,[call('call','wrong')]),own()[1]]),null)],
    ['call.source.mutationSequence < result.source.mutationSequence','true',m=>{const rows=own();rows[0].mutationSequence=3n;assert.notEqual(m.toolHistoryBoundCandidateV1(owner,rows),null);}],
    ['if (earliestExternal === null) return null;','if (false) return null;',m=>assert.notEqual(m.toolHistoryBoundCandidateV1(owner,[external(1n,[call()],{visibility:'ABORTED',publicationVersion:null}),own()[1]]),null)],
    ['row.sessionId !== owner.sessionId','false',m=>{const rows=own();rows[0].sessionId='foreign';assert.notEqual(m.toolHistoryBoundCandidateV1(owner,rows),null);}],
    ['typed.mutationId !== body.mutationId','false',m=>assert.notEqual(m.mergeToolHistoryBoundCandidateV1(typed(),{...owner,mutationId:'foreign',minimumVisibleVersion:0n}),null)],
  ]){assert.equal(source.split(old).length,2);check(await evaluate(source.replace(old,replacement),['toolHistoryBoundCandidateV1','mergeToolHistoryBoundCandidateV1']));}
});
