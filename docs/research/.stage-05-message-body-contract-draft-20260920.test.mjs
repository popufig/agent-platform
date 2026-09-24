import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { canonicalEntryPlanV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-message-body-contract-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
async function evaluate(s) {
  const js = ts.transpileModule(s, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = messageBodyMatchesCandidateV1;').toString('base64'))).fixture;
}
const valid = await evaluate(source);
const text = () => ({ type: 'text', text: 'hello', textSignature: '' });
const image = () => ({ type: 'image', data: 'YWJj', mimeType: 'image/png' });
const tool = () => ({ type: 'toolCall', id: 'call', name: 'tool', arguments: { exact: ['value', null] }, thoughtSignature: '' });
const usage = () => ({ input: 1, output: 2, cacheRead: 0, cacheWrite: 0, totalTokens: 3, cost: { input: 0.1, output: 0.2, cacheRead: 0, cacheWrite: 0, total: 0.3 } });
const assistant = () => ({ content: [text(), { type: 'thinking', thinking: '', redacted: true, thinkingSignature: 'opaque' }, tool()],
  api: 'custom-api', provider: 'provider', model: 'model', usage: usage(), stopReason: 'toolUse', timestamp: 1 });
const result = () => ({ toolCallId: 'call', toolName: 'tool', content: [text(), image()], isError: false, timestamp: 2, details: ['opaque', null], addedToolNames: ['new-tool'] });
const user = () => ({ content: [text(), image()], timestamp: 0 });
const jcs = v => v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.map(jcs).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + jcs(v[k])).join(',') + '}';
function actualCodec(role, body) {
  return canonicalEntryPlanV12([{ ordinal: 1, parent: null, entryType: 'message', entryTimestamp: '2026-09-20T00:00:00.000Z', messageRole: role,
    customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: Buffer.from(jcs(body)) }]);
}
test('candidate body typechecks and keeps all implementation private', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022, types: [], skipLibCheck: true });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  assert(!ast.statements.some(n => ts.isImportDeclaration(n) || n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)));
});
test('source-backed installed content/usage/diagnostic declarations remain explicit inputs', () => {
  const declarations = readFileSync('skeleton/runtime/node_modules/@earendil-works/pi-ai/dist/types.d.ts', 'utf8');
  const ast = ts.createSourceFile('types.d.ts', declarations, ts.ScriptTarget.Latest, true);
  const expected = { TextContent: ['type','text','textSignature'], ThinkingContent: ['type','thinking','thinkingSignature','redacted'],
    ImageContent: ['type','data','mimeType'], ToolCall: ['type','id','name','arguments','thoughtSignature'],
    Usage: ['input','output','cacheRead','cacheWrite','cacheWrite1h','reasoning','totalTokens','cost'],
    AssistantMessage: ['role','content','api','provider','model','responseModel','responseId','diagnostics','usage','stopReason','errorMessage','timestamp'] };
  for (const [name, members] of Object.entries(expected)) assert.deepEqual(ast.statements.find(n => n.name?.text === name).members.map(n => n.name.text), members);
  const diagnostics = readFileSync('skeleton/runtime/node_modules/@earendil-works/pi-ai/dist/utils/diagnostics.d.ts', 'utf8');
  assert.match(diagnostics, /code\?: string \| number/); assert.match(diagnostics, /details\?: Record<string, unknown>/);
});
test('all admitted message roles pass with actual canonical plan composition', () => {
  for (const [role, body] of [['user',user()],['assistant',assistant()],['toolResult',result()]]) {
    const plan = actualCodec(role, body);
    assert.equal(valid(role, JSON.parse(Buffer.from(plan.copyItems()[0].canonicalBodyBytes).toString('utf8'))), true);
  }
});
test('current frozen codec admits three malformed nested shapes; candidate rejects each', () => {
  for (const [role, body] of [['user',{ content: 7, timestamp: 0 }], ['assistant',{ ...assistant(), usage: {} }], ['toolResult',{ ...result(), content: {} }]]) {
    assert.doesNotThrow(() => actualCodec(role, body)); assert.equal(valid(role, body), false);
  }
});
test('content alternatives are closed by role, without converting or stripping blocks', () => {
  assert.equal(valid('user',{ content: 'exact \n text', timestamp: 0 }),true);
  for (const content of [[], '']) assert.equal(valid('user',{ content, timestamp: 0 }),true);
  for (const content of [7,{},[tool()],[{type:'thinking',thinking:'x'}],[{type:'future',text:'x'}]]) assert.equal(valid('user',{content,timestamp:0}),false);
  for (const content of ['text',[image()],{}]) assert.equal(valid('assistant',{...assistant(),content}),false);
  for (const content of ['text',[tool()],null]) assert.equal(valid('toolResult',{...result(),content}),false);
});
test('text/thinking/image/tool-call blocks retain exact member and scalar types', () => {
  for (const block of [{...text(),text:1},{...text(),textSignature:null},{...text(),extra:0},
    {type:'thinking',thinking:4},{type:'thinking',thinking:'x',redacted:1},{...tool(),arguments:[]},
    {...tool(),arguments:null},{...tool(),id:''},{...tool(),name:'bad\0name'},{...tool(),thoughtSignature:7}]) {
    assert.equal(valid('assistant',{...assistant(),content:[block]}),false);
  }
  for (const block of [{...image(),data:0},{...image(),mimeType:null},{...image(),authority:'grant'}]) assert.equal(valid('user',{...user(),content:[block]}),false);
});
test('complete Usage and cost fields are required; optional breakdowns remain numbers', () => {
  const u=usage();u.cacheWrite1h=0;u.reasoning=0.5;
  assert.equal(valid('assistant',{...assistant(),usage:u}),true, 'no undocumented integer-only or accounting equality rule');
  for(const field of Object.keys(usage())){const u=usage();delete u[field];assert.equal(valid('assistant',{...assistant(),usage:u}),false);}
  for(const value of [null,'0',-1,NaN,Infinity]){const u=usage();u.input=value;assert.equal(valid('assistant',{...assistant(),usage:u}),false);}
  for(const field of Object.keys(usage().cost)){const u=usage();delete u.cost[field];assert.equal(valid('assistant',{...assistant(),usage:u}),false);}
  assert.equal(valid('assistant',{...assistant(),usage:{...usage(),unknown:0}}),false);
});
test('diagnostic and error members are checked without granting authority to details', () => {
  const diagnostic={type:'provider_error',timestamp:3,error:{name:'Error',message:'',stack:'trace',code:400},details:{opaque:{command:'not-executed'}}};
  assert.equal(valid('assistant',{...assistant(),diagnostics:[diagnostic]}),true);
  for(const d of [{...diagnostic,type:1},{...diagnostic,timestamp:0.5},{...diagnostic,error:{message:1}},
    {...diagnostic,error:{message:'x',code:{}}},{...diagnostic,details:[]},{...diagnostic,extra:true}]) assert.equal(valid('assistant',{...assistant(),diagnostics:[d]}),false);
  assert.equal(valid('assistant',{...assistant(),diagnostics:{}}),false);
});
test('optional fields are absent or exactly typed, never nullable fallback fields', () => {
  for(const field of ['responseModel','responseId','errorMessage']) {
    assert.equal(valid('assistant',{...assistant(),[field]:''}),true);
    assert.equal(valid('assistant',{...assistant(),[field]:null}),false);
  }
  assert.equal(valid('toolResult',{...result(),details:null}),true);
  assert.equal(valid('toolResult',{...result(),addedToolNames:['']}),false);
  assert.equal(valid('toolResult',{...result(),addedToolNames:null}),false);
});
test('closed stop reasons, exact timestamp range and message discriminator roles reject drift', () => {
  for(const stopReason of ['stop','length','toolUse','error','aborted']) assert.equal(valid('assistant',{...assistant(),stopReason}),true);
  assert.equal(valid('assistant',{...assistant(),stopReason:'other'}),false);
  for(const timestamp of [-1,0.5,8640000000000001,NaN,Infinity]) assert.equal(valid('user',{...user(),timestamp}),false);
  assert.equal(valid('user',{...user(),timestamp:8640000000000000}),true);
  for(const role of ['custom','bashExecution','branchSummary','compactionSummary','system','future']) assert.equal(valid(role,user()),false);
});
test('pure data validation does not select provider/model/tool permission or image encoding policy', () => {
  assert.equal(valid('assistant',{...assistant(),api:'unknown-api',provider:'unknown-provider',model:'unknown-model'}),true);
  assert.equal(valid('user',{content:[{type:'image',data:'not-base64',mimeType:'unselected-format'}],timestamp:0}),true);
  assert.equal(valid('toolResult',{...result(),toolName:'not-in-allowlist'}),true);
  assert.equal(valid('assistant',{...assistant(),usage:{...usage(),totalTokens:999}}),true);
});
test('three omitted nested grammar checks reproduce the actual shape gap', async () => {
  for(const [old,replacement,role,body] of [
    ['userContent(value.content)','true','user',{content:7,timestamp:0}],
    ['usage(value.usage)','true','assistant',{...assistant(),usage:{}}],
    ['resultContent(value.content)','true','toolResult',{...result(),content:{}}],
  ]){assert.equal(source.split(old).length,2);assert.equal(valid(role,body),false);const mutant=await evaluate(source.replace(old,replacement));assert.equal(mutant(role,body),true);}
});
