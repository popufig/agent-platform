import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-a-u13-file-evidence-20260922.json';assert.equal(sha(previous),'1746c62d9340a13daf43ba78dc78656312c954fb7f76021bfe43e8fd6e5b9bbc');
const previousCheck=root+'.stage-05-a-u13-file-evidence-20260922.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const renders=['.stage-05-a-u13-final-role-render-20260923.mjs','.stage-05-a-u13-final-test-render-20260923.mjs'].map(s=>root+s),rendered=renders.map(p=>JSON.parse(execFileSync(process.execPath,[p,'--check'],{encoding:'utf8'})));
const tests=[rendered[1].path,rendered[1].inherited.path],adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-u13-final-role-evidence-20260923.mjs',previous,previousCheck,...renders,rendered[0].path,...tests,root+'.stage-05-a-u13-final-role-body-20260923.ts',root+'.stage-05-a-u13-final-role-test-body-20260923.mjs','docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-u13-final-role-evidence-20260923.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,896);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact one-attempt A final-file role generation and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',...tests,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:120000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:896,pass:896,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS one-attempt A final-file role and private failure attachment; full B1/U13/Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],environment:'Approved outside-sandbox native execution preserves special permission bits required by inherited file tests.',exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:896,targeted:13,inheritedFile:15,adjacent:868,pass:896,fail:0,cancelled:0,skipped:0,todo:0,executedNewMutants:5,inheritedFileMutants:3},
 evidence:[
  'Five exact source edits replace the private binding-return claim with one factory-issued final role and an owner-private provenance assertion. Full native file mechanism is unchanged. The new role has only two zero-argument methods: async void final validation and unknown opaque failure attachment access. It receives no supplied path/binding/callback.',
  'Factory-private role maps and captured factory/correlation/operation identity authenticate construction, owner assertion, invocation and attachment observation. Cross-factory/operation, copied/proxy/fake roles, wrong receiver and DB/file role substitution reject with zero file dispatch or supplied getter calls.',
  'A sealed operation issues one F role. First genuine invocation marks its attempt before checking database correlation or awaiting file work. Premature/failed-DB invocation is fatal and cannot be revived by later DB success; overlap, nested reentry, successful replay and failed retry do no second file dispatch.',
  'After the private file mechanism completes all cleanup, failure stores its unchanged primary and full frozen local outcome behind an empty frozen attachment. A module-private WeakMap retains outcome while the attachment is retained; outward own keys disclose no cleanup, path, binding or restore coordinates. Copies/proxies do not resolve in the owner map.',
  'The role throws each exact falsy/object primary unchanged. Its local later invocation rejects as already used instead of replaying the primary; whole-U13 failure replay belongs to B1. Stable failure attachment observation is allowed after failure, never before completion or after successful validation.',
  'A real complete restored two-Session graph and native exact file pass after the fixture explicitly invalidates the R pair and closes the DB. Missing file, later same-size tamper and post-failure file repair fail without retry. This manually sequenced fixture is not the complete B1 coordinator.',
  'Five executed omission mutants permit premature file work, repeat invocation, forged receivers, dropped failures or duplicate final-role issuance. All fifteen prior private file tests execute against this final-role successor, including permission/identity/bounded-read/fault/cleanup controls and three inherited mutants.',
 ],
 limits:[
  'The new two-method interface is a literal declaration candidate requiring complete F16/F18 disposition and the single full packet review; unknown/void return types alone do not prove NO_SLOT. No public factory/correlation reader or new accepted material authority is added.',
  'A authenticates only its subordinate operation and successful A DB correlation. It does not observe all Jdb semantics, native transaction teardown or configured durable classification. Actual B1 must schedule F only after successful complete Jdb/invalidate/end/close and preserve the durable class after F failure.',
  'The actual full preflight admission, C-A/U13-A-DB expected source/operation composition, owner-authenticated B1 intake and whole-U13 terminal ledger/opaque attachment adoption remain unclosed. The method-shape tests are not proof of a built composition root or all-owner barrier.',
  'Private final-file mechanism retains the owner-only host placement premise and observed-boundary race limits of the predecessor; it is not an openat2 containment boundary or authority derived from cache bytes. No repair, second opener, compatibility or Stage8/9 behavior is implemented.',
  'All remaining owner/ACTIVE bodies, R product/currentness relations, restore material, F15/F16/F18 and outstanding material choices, complete external review and formal intended RED/GREEN remain gates. All 345 runtime files, branch, HEAD, index and predecessor evidence remain unchanged. Original persistent goal active; Stage5 preparation incomplete.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:13,inheritedFile:15,adjacent:868,total:896}));
