import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-a-history-evidence-20260922.json';assert.equal(sha(previous),'c7bc8ee2cff79fa68d0d5d4b29e4321999f5be130a7d942f268ff804e598539c');
const previousCheck=root+'.stage-05-a-history-evidence-20260922.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const renders=['model-origin','a-standard','a-acquisition'].map(name=>root+'.stage-05-'+name+'-render-20260922.mjs');
const rendered=renders.map(path=>JSON.parse(execFileSync(process.execPath,[path,'--check'],{encoding:'utf8'})));
const tests=[root+'.stage-05-a-standard-20260922.test.mjs',root+'.stage-05-a-acquisition-20260922.test.mjs',rendered[2].inherited.path],adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-standard-evidence-20260922.mjs',previous,previousCheck,...renders,...rendered.map(r=>r.path),...tests,...['model-origin','a-standard','a-acquisition'].map(name=>root+'.stage-05-'+name+'-body-20260922.ts'),rendered[2].inherited.source,'skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-standard-evidence-20260922.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,810);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact standard A intrinsic/model capture/C04 candidate and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',...tests,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:810,pass:810,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS standard A intrinsic construction and C04 generation; complete A/U13/Stage5 remain INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:810,ownerTargeted:14,acquisitionTargeted:6,inheritedModelTests:3,adjacent:787,pass:810,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:5},
 evidence:[
  'The complete frozen P canonical model source is preserved as an exact prefix. One proposed pure origin assertion reads only its existing private trustedProfiles WeakSet, invokes no supplied code, returns void and neither mints authority nor reads a database. Forged/copied/proxy/foreign-module values reject before property access. Parser-minted profiles intentionally pass: codec provenance is not deployment selection.',
  'The A intrinsic successor preserves the exact prior private predicates with one explicit model-import redirection to the single P successor; no second model codec owner is wired into this candidate. Its no-DB standard factory authenticates the model object and privately retains owned bytes/digest, then returns only fixed role construction/assertion methods.',
  'The concrete Better-only owner prepares exactly five closed statements. Genuine R authentication surrounds each prepare, integer-mode step and read. Role use authenticates the private record/exact receiver; acceptance also checks expected factory/lifetime/acceptor. No raw handle or model data is published, and no acceptance/ACTIVE shadow state is introduced.',
  'The native stored model is intrinsically validated before exact comparison with the captured canonical source. A valid different source throws a distinct deployment-source mismatch, not stored corruption. Same-source object identity reaches the existing client/broker stub in a local control without a second parse. This is not a production client claim.',
  'Complete real-parent native tests cover zero binding and a two-binding/restore graph through the same standard role. Twenty construction faults, ten preparation-invalidation points, before-use and every post-read invalidation, ten read before/after cuts with six exact falsy/object failures, wrong factory/pair/driver/receiver/proxy roles and defensive-copy controls pass.',
  'The standard C04 provider splice is guard/create/assert/ledger with type-only A imports. Real readonly C01/C02/C03/standard C04/C08 cuts acquire first then run structure/PS/PP/A/PSE on one raw/F04. Malformed model and valid foreign deployment source fail at A before later PSE; constructor/assertion failures publish no A ledger role and cleanup invalidates retained roles.',
  'Five executed check-removal/reordering mutants and strict source/types/render pass. All three original P model codec/client-seam tests are mechanically ported against the successor and pass. No frozen runtime source, historical receipt or repository pin is changed.',
 ],
 limits:[
  'The new pure P declaration is a complete-packet API/F16/F18 proposal, not an extension selected by Decision72 or a newly granted semantic reader. Decision72 continues to authorize only the named R lifetime authenticator and configured/temporal ownership correction. Full declaration disposition/review remains mandatory.',
  'Module-local codec provenance does not prove the deployment source or client composition. F18 must prove one authorized loader result reaches both actual model client and A capture with no alternate profile. The retained model client is still a stub and no model transport or credential behavior is completed here.',
  'This is only the standard completed A intrinsic role/cut. U13 needs its distinct operation/correlation-bound A DB construction and final validation-only file role; the provider must never receive correlation bytes/path/file helper. No U13 equivalence or ACTIVE PM recipient is inferred.',
  'R-owned product/config/asset/currentness relations, historical-versus-current material disposition, restore-input material/digest and filesystem obligations, current-C/model-selector/publication writer corrections remain outstanding. These intrinsic predicates cannot replace them.',
  'C05-C07/C09-C12 and the full all-owner construction/semantic graph, first native/source origin, operation/phase attachment, F15/F16/F18/source/root closure and whole Stage5 single Opus review/formal RED/GREEN remain unproved. The bounded five-cut test is not a full completed-store capability.',
  'All 345 runtime files, branch, HEAD, index and predecessor evidence remain unchanged. No Stage6 opener/publisher, Stage8/9 behavior, compatibility, alias, migration, fallback or partial publication is added. Original goal remains active.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),owner:14,acquisition:6,inherited:3,adjacent:787,total:810}));
