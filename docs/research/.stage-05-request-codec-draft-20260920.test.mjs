import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { canonicalEntryPlanV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-request-codec-draft-20260920.ts', source = readFileSync(path, 'utf8');
const names = ['encodeInteractionCandidateV1','parseInteractionCandidateV1','encodeNavigationCandidateV1','parseNavigationCandidateV1',
  'userBodyContentCandidateV1','sameContentCandidateV1','captureJson'];
async function evaluate(s) {
  const js = ts.transpileModule(s, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport { ' + names.join(',') + ' };').toString('base64'));
}
const api = await evaluate(source);
const { encodeInteractionCandidateV1: enc, parseInteractionCandidateV1: dec, encodeNavigationCandidateV1: nav,
  parseNavigationCandidateV1: readNav, userBodyContentCandidateV1: user, sameContentCandidateV1: same, captureJson: capture } = api;
const S = { orgId:'o', agentId:'a', sessionId:'s' };
const scope = () => ({...S,eventKind:'INGRESS',applicationId:'app',installationId:'inst',conversationId:'conv',eventId:'event'});
const ns = () => ({...S,navigationRequestId:'tnr_' + Buffer.alloc(16).toString('base64url')});
const input = () => ({ content: 'hello' });
const ni = () => ({ targetEntryId:null,options:{summarize:false},callerSummary:null });
const str = b => Buffer.from(b).toString('utf8');
function independentHash(domain, fields) {
  const frames = fields.map(x => { const b=Buffer.from(x);return Buffer.concat([Buffer.from(BigInt(b.length).toString(16).padStart(16,'0'),'hex'),b]); });
  return createHash('sha256').update(Buffer.concat([Buffer.from(domain+'\0','ascii'),...frames])).digest();
}
const hashI = (bytes, s=scope()) => independentHash('agent-platform/interaction-request/v1',
  ['eventKind','orgId','agentId','sessionId','applicationId','installationId','conversationId','eventId'].map(k=>Buffer.from(s[k])).concat([bytes]));
const hashN = (bytes, s=ns()) => independentHash('agent-platform/tree-navigation-request/v1',
  ['orgId','agentId','sessionId','navigationRequestId'].map(k=>Buffer.from(s[k])).concat([bytes]));
test('exact generation, private imports and strict typecheck', () => {
  execFileSync(process.execPath,['docs/research/.stage-05-generate-request-codec-20260920.mjs','--check']);
  const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,
    moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
  const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
  assert.deepEqual(ast.statements.filter(ts.isImportDeclaration).map(n=>n.moduleSpecifier.text),['node:crypto','node:util']);
  assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
});
test('interaction roundtrip has independent digest framing and timestamp-free source bytes', () => {
  const e=enc(scope(),input());assert.equal(str(e.canonicalRequestBytes),'{"content":"hello"}');
  assert.deepEqual(Buffer.from(e.canonicalRequestDigest),hashI(e.canonicalRequestBytes));
  const d=dec(scope(),e.canonicalRequestBytes,e.canonicalRequestDigest);assert(same(e.content,d.content));
  assert(same(e.content,user(Buffer.from('{"content":"hello","timestamp":123}'))));
  assert(same(e.content,user(Buffer.from('{"content":"hello","timestamp":456}'))));
});
test('all source coordinates and kind are framed independently and cannot be substituted', () => {
  const e=enc(scope(),input());
  for(const k of Object.keys(scope())){
    const s={...scope(),[k]:k==='eventKind'?'STEERING':scope()[k]+'x'};
    assert.notDeepEqual(enc(s,input()).canonicalRequestDigest,e.canonicalRequestDigest);
    assert.throws(()=>dec(s,e.canonicalRequestBytes,e.canonicalRequestDigest));
  }
  const a=scope(),b=scope();a.applicationId='ab';a.installationId='c';b.applicationId='a';b.installationId='bc';
  assert.notDeepEqual(enc(a,input()).canonicalRequestDigest,enc(b,input()).canonicalRequestDigest);
});
test('noncanonical bytes cannot pass merely by supplying their correct digest', () => {
  for(const s of ['{ "content":"hello"}','{"content":"hello","content":"hello"}','{"content":"\\u0068ello"}',
    '{"content":"hello"}\n','\ufeff{"content":"hello"}','{"content":"\\ud800"}']) {
    const bytes=Buffer.from(s);assert.throws(()=>dec(scope(),bytes,hashI(bytes)),s);
  }
  const bytes=Buffer.from([0xff]);assert.throws(()=>dec(scope(),bytes,hashI(bytes)));
});
test('unknown request fields and malformed content are rejected without normalization', () => {
  for(const x of [{content:7},{content:null},{content:'x',timestamp:1},{content:'x',role:'user'},{}]) assert.throws(()=>enc(scope(),x));
  for(const x of [{...scope(),eventKind:'OTHER'},{...scope(),extra:0},{...scope(),eventId:''},{...scope(),eventId:'bad\0id'}]) assert.throws(()=>enc(x,input()));
  const e=enc(scope(),{content:' e\u0301 \n'});assert.equal(str(e.canonicalRequestBytes),'{"content":" é \\n"}');
  assert(!same(e.content,enc(scope(),{content:' é \n'}).content));
  assert(!same(enc(scope(),{content:'x'}).content,enc(scope(),{content:[{type:'text',text:'x'}]}).content));
});
test('content token is opaque, genuine and byte-exact instead of hash-only', () => {
  const a=enc(scope(),input()).content,b=enc(scope(),{content:'other'}).content;
  assert.equal(Object.getPrototypeOf(a),null);assert.deepEqual(Reflect.ownKeys(a),[]);assert(Object.isFrozen(a));assert.equal(JSON.stringify(a),'{}');
  assert(!same(a,b));for(const fake of [{},Object.create(null),new Proxy(a,{}),structuredClone(a)]) assert.throws(()=>same(a,fake));
  const changedScope=enc({...scope(),sessionId:'other'},input()).content;assert(same(a,changedScope),'pure byte equality is NOT same-scope authority');
});
test('caller mutation cannot rewrite hidden token bytes or later results', () => {
  const original={content:[{type:'text',text:'x'}]},e=enc(scope(),original);
  original.content[0].text='different';e.canonicalRequestBytes.fill(0);e.canonicalRequestDigest.fill(0);
  assert(same(e.content,enc(scope(),{content:[{type:'text',text:'x'}]}).content));
  assert(!same(e.content,enc(scope(),original).content));
});
test('capture never executes proxy traps, getters, toJSON or custom iterators', () => {
  let calls=0;const hostile={get content(){calls++;return 'x';}};
  assert.throws(()=>enc(scope(),hostile));assert.equal(calls,0);
  assert.throws(()=>enc(scope(),new Proxy(input(),{ownKeys(){calls++;return ['content'];}})));assert.equal(calls,0);
  const object={content:'x',toJSON(){calls++;return input();}};assert.throws(()=>enc(scope(),object));assert.equal(calls,0);
  const array=[];array[Symbol.iterator]=()=>{calls++;return [][Symbol.iterator]();};assert.throws(()=>capture(array));assert.equal(calls,0);
});
test('capture rejects sparse/cyclic/exotic/non-JSON values and preserves safe proto spelling', () => {
  const cycle={};cycle.self=cycle;
  for(const v of [Array(1),cycle,new Date(),new Map(),{x:undefined},{x:NaN},{x:Infinity},{x:1n},{[Symbol('x')]:1}]) assert.throws(()=>capture(v));
  const p=JSON.parse('{"__proto__":{"polluted":true},"constructor":"data"}');const c=capture(p);
  assert.equal(Object.getPrototypeOf(c.value),null);assert.equal({}.polluted,undefined);assert.equal(str(c.bytes),'{"__proto__":{"polluted":true},"constructor":"data"}');
});
test('canonical escape accounting is exact before allocating escaped strings', () => {
  const value='\0\n"\\é😀';const expected=JSON.stringify(value);const size=Buffer.byteLength(expected);
  assert.equal(str(capture(value,size).bytes),expected);assert.throws(()=>capture(value,size-1));
  assert.equal(str(capture(-0).bytes),'0');assert.throws(()=>capture('\ud800'));assert.throws(()=>capture('\udc00'));
  assert.equal(str(capture({'\ue000':1,'😀':2}).bytes),'{"😀":2,"":1}','UTF-16 sort, not UTF-8 order');
});
test('byte/depth/value/member/key limits reject without truncation', () => {
  const content='x'.repeat(16_760_832-14-29);assert.equal(enc(scope(),{content}).canonicalRequestBytes.length,16_760_832-29);
  assert.throws(()=>enc(scope(),{content:content+'x'}));
  let v=0;for(let i=0;i<64;i++)v=[v];assert.doesNotThrow(()=>capture(v));assert.throws(()=>capture([v]));
  assert.throws(()=>capture(Array(100_000).fill(null)));assert.throws(()=>capture(Array(100_001).fill(null)));
  assert.doesNotThrow(()=>capture({['x'.repeat(1024)]:0}));assert.throws(()=>capture({['x'.repeat(1025)]:0}));
});
test('native byte admission rejects shared/resizable/proxy and wrong-sized digests', () => {
  const e=enc(scope(),input());
  for(const bytes of [new Uint8Array(new SharedArrayBuffer(32)),new Uint8Array(new ArrayBuffer(32,{maxByteLength:64})),new Proxy(e.canonicalRequestBytes,{}),[]]) {
    assert.throws(()=>dec(scope(),bytes,e.canonicalRequestDigest));
  }
  for(const digest of [Buffer.alloc(31),Buffer.alloc(33),Buffer.alloc(32)])assert.throws(()=>dec(scope(),e.canonicalRequestBytes,digest));
  assert.throws(()=>user(Buffer.from('{"content":"x","timestamp":0.5}')));
});
test('29-byte timestamp reservation reaches the actual codec limit exactly', () => {
  assert.equal(Buffer.byteLength(',"timestamp":8640000000000000'),29);
  const maximum=16_760_832,content='x'.repeat(maximum-14-29);
  const plan = text => canonicalEntryPlanV12([{ordinal:1,parent:null,entryType:'message',entryTimestamp:'2026-09-20T00:00:00.000Z',
    messageRole:'user',customType:null,leafTarget:null,labelTarget:null,compactionFirstKept:null,
    canonicalBodyBytes:Buffer.from(JSON.stringify({content:text,timestamp:8640000000000000}))}]);
  assert.equal(plan(content).copyItems()[0].canonicalBodyBytes.length,maximum);
  assert.throws(()=>plan(content+'x'));assert.throws(()=>enc(scope(),{content:content+'x'}));
  const beforeReserve='x'.repeat(maximum-14);assert.equal(Buffer.byteLength(JSON.stringify({content:beforeReserve})),maximum);
  assert.throws(()=>plan(beforeReserve),'old draft source bound alone did not guarantee a publishable user body');
});
test('navigation roundtrip reconstructs exact target/options/summary and domain', () => {
  const e=nav(ns(),{...ni(),targetEntryId:'entry',callerSummary:' exact summary \n'});
  assert.equal(str(e.canonicalOptionsBytes),'{"summarize":false}');assert.deepEqual(Buffer.from(e.canonicalRequestDigest),hashN(e.canonicalRequestBytes));
  const d=readNav(ns(),e.canonicalRequestBytes,e.canonicalRequestDigest,e.targetEntryId,e.canonicalOptionsBytes,e.callerSummary);
  assert.equal(d.callerSummary,' exact summary \n');assert.equal(d.targetEntryId,'entry');
  const root=nav(ns(),ni());assert.equal(root.targetEntryId,null);assert.equal(root.callerSummary,null);
});
test('timestamp reservation includes one JSON value/member as well as bytes', () => {
  const content=[...Array.from({length:33330},()=>({type:'text',text:''})),
    {type:'image',data:'',mimeType:''},{type:'image',data:'',mimeType:''}];
  assert.doesNotThrow(()=>capture({content})); // Exactly 100,000 values before the timestamp.
  assert.throws(()=>capture({content,timestamp:0}));
  assert.throws(()=>enc(scope(),{content}));
  content.pop();assert.doesNotThrow(()=>enc(scope(),{content}));
});
test('navigation independently rejects typed projection drift after valid bytes/digest', () => {
  const e=nav(ns(),{...ni(),targetEntryId:'entry',callerSummary:'summary'});
  const args=[ns(),e.canonicalRequestBytes,e.canonicalRequestDigest,e.targetEntryId,e.canonicalOptionsBytes,e.callerSummary];
  for(const [i,v]of [[3,null],[4,Buffer.from('{ "summarize":false}')],[5,'other']]){const a=[...args];a[i]=v;assert.throws(()=>readNav(...a));}
  const bytes=Buffer.from(' '+str(e.canonicalRequestBytes));assert.throws(()=>readNav(ns(),bytes,hashN(bytes),e.targetEntryId,e.canonicalOptionsBytes,e.callerSummary));
});
test('navigation closed option and scalar choices stay explicit candidate restrictions', () => {
  for(const x of [{...ni(),options:{}},{...ni(),options:{summarize:true}},{...ni(),options:{summarize:false,label:'x'}},
    {...ni(),callerSummary:''},{...ni(),callerSummary:'bad\0text'},{...ni(),targetEntryId:''}]) assert.throws(()=>nav(ns(),x));
  assert.doesNotThrow(()=>nav(ns(),{...ni(),callerSummary:'x'.repeat(65536)}));assert.throws(()=>nav(ns(),{...ni(),callerSummary:'x'.repeat(65537)}));
  assert.throws(()=>nav({...ns(),navigationRequestId:'tnr_'+'A'.repeat(21)+'B'},ni()));
});
test('four independent omission mutants demonstrate byte/source/projection obligations', async () => {
  for(const [old,replacement,check]of [
    ['!Buffer.from(captured.bytes).equals(bytes)','false', m=>{const b=Buffer.from('{ "content":"hello"}');assert.doesNotThrow(()=>m.parseInteractionCandidateV1(scope(),b,hashI(b)));}],
    ['return Buffer.from(left).equals(right);','return true;',m=>assert(m.sameContentCandidateV1(m.encodeInteractionCandidateV1(scope(),input()).content,m.encodeInteractionCandidateV1(scope(),{content:'other'}).content))],
    ['target !== result.targetEntryId','false',m=>{const e=m.encodeNavigationCandidateV1(ns(),ni());assert.doesNotThrow(()=>m.parseNavigationCandidateV1(ns(),e.canonicalRequestBytes,e.canonicalRequestDigest,'wrong',e.canonicalOptionsBytes,null));}],
    ['!Buffer.from(options).equals(result.canonicalOptionsBytes)','false',m=>{const e=m.encodeNavigationCandidateV1(ns(),ni());assert.doesNotThrow(()=>m.parseNavigationCandidateV1(ns(),e.canonicalRequestBytes,e.canonicalRequestDigest,null,Buffer.from('{}'),null));}],
  ]){assert.equal(source.split(old).length,2);check(await evaluate(source.replace(old,replacement)));}
});
