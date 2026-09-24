// Documentation/integrity checks only; no Stage5 behavioral RED/GREEN credit.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>{const b=readFileSync(path);return {path,sha256:sha(b),bytes:b.length,lf:b.filter(x=>x===10).length};};
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const indexPath='docs/research/stage-05-d0-replacement-review-index-20260916-r1.json';
assert.equal(pin(indexPath).sha256,'5d62d87dcd4a5dead583683109106660375b7cbccdf1664f5125e9839f34e48d');
const reviewed=JSON.parse(readFileSync(indexPath));
const packet='docs/research/stage-05-d0-replacement-topology-packet-20260916-r2.md';
const finalPin=pin(packet);
assert.deepEqual(finalPin,{path:packet,sha256:'3575ff5ede03c5e271c90acc1a6fab5f94ea05f7878b514565ff164e773a3a10',bytes:41881,lf:511});
assert.equal(pin(reviewed.packet.path).sha256,reviewed.packet.sha256);
const resultPath='docs/reviews/internal-alpha/stage-05-d0-replacement-review-result-20260916.json';
assert.equal(pin(resultPath).sha256,'5c15d93d78d361d54f27794e077586b94582bdc53946944875f4728cdb74b8ff');
const result=JSON.parse(readFileSync(resultPath));
assert.equal(result.code,0);assert.equal(result.pinsUnchanged,true);assert.equal(result.result.is_error,false);
assert.equal(result.init.model,'claude-opus-5');assert.deepEqual([...result.init.tools].sort(),['Glob','Grep','Read']);assert.deepEqual(result.init.mcp_servers,[]);
assert.equal(result.result.session_id,'e592af48-fced-4656-bca3-7315b9e5ba6a');
assert.equal(pin(result.raw.path).sha256,result.raw.sha256);assert.equal(pin(result.prompt.path).sha256,result.prompt.sha256);
const allowedUpdates=new Set([
 'docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md',
 'docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md','docs/handoffs/stage-05-authority-recovery-checkpoint-20260916.md'
]);
function usage(path){
 if(path.endsWith('/final-v12-r-configured-classifier-static-dispatch-topology-confirmation-packet.md'))return 'EXCLUDED stale diagnostic ancestry; NEVER accepted authority';
 if(path.includes('choice-preparation'))return 'UNSELECTED design inventory only';
 if(path.includes('prepare-snapshot-diagnostic'))return '58 synthetic diagnostic checks; no production/RED/F07 credit';
 if(path.includes('remote-recovery'))return 'bounded recovery observations; no authority reconstruction';
 if(allowedUpdates.has(path))return 'live status/planning ledger; historical status is not missing literal authority';
 if(path.includes('stage-04-complete'))return 'frozen Stage4 generation identities; includes legacy sources, not Stage5 credit';
 if(path.includes('stage-04'))return 'Stage4 completion/entry evidence with all recorded limitations';
 if(path.startsWith('docs/research/'))return 'surviving accepted input under recorded decisions; only explicit r2 material deltas proposed';
 return 'governing instructions/decisions/specification; r2 not accepted';
}
const context=reviewed.context.map(old=>{
 const current=pin(old.path),changed=current.sha256!==old.sha256;
 assert.equal(changed,allowedUpdates.has(old.path),'unexpected context state: '+old.path);
 return {...current,use:usage(old.path),reviewedSha256:old.sha256,changedAfterReview:changed};
});
for(const p of reviewed.runtime)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
const runtimeStatus=s=>s.split('\n').filter(l=>l.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
const status=execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'});
assert.equal(runtimeStatus(status),runtimeStatus(reviewed.preservedGitStatus));
assert.equal(git('branch','--show-current'),reviewed.branch);assert.equal(git('rev-parse','HEAD'),reviewed.head);
assert.equal(sha(readFileSync(git('rev-parse','--git-path','index'))),reviewed.indexSha256);
const missing=[...reviewed.missing,'docs/reviews/internal-alpha/stage-0-step-7-node-package-gate2-20260901.md'];
for(const p of missing)assert.equal(existsSync(p),false,p);
const text=readFileSync(packet,'utf8');
for(const prefix of ['RD','DR']){
 const rows=[...text.matchAll(new RegExp('^\\| '+prefix+'(\\d\\d) \\|','gm'))].map(m=>m[1]);
 const expected=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
 // RD appears once in derivation and once in the proposed tuple; DR once.
 assert.deepEqual(rows,prefix==='RD'?[...expected,...expected]:expected,prefix);
}
const anchors=[
 'r1 reused/paraphrased the excluded undated draft',
 'a\nfive-byte difference proves neither content nor semantic equivalence',
 '### 8.1 Exact prospective material exceptions',
 '### 8.2 Material acceptance event and exact final-byte binding',
 'EVERY DR01–DR12 row to BOTH an AST/source',
 'Wrong-driver/raw\n   surface and any detectable closed/policy-invalid native state',
 '### 6.1 Preserved-runtime conflicts and mandatory fresh replacement',
 '### 3.2 Stage0 exit conjuncts and residual historical risk',
 'not a\nreverse import',
 'target terminalization and the configured-private exact-current\nconsume',
 'No second review is requested to manufacture',
 'The stale undated D0 itself is NEVER accepted'
];
const guard=s=>anchors.every(a=>s.includes(a));
// Exact text-presence regression controls only, NOT behavioral design proofs.
assert.equal(guard(text),true,'qualification anchors');
for(const a of anchors)assert.equal(guard(text.replace(a,'')),false,'negative control '+a);
const additions=[
 'docs/reviews/internal-alpha/stage-05-d0-replacement-disposition-20260916.md',
 'docs/handoffs/stage-05-d0-replacement-checkpoint-20260916.md',
 'docs/research/.stage-05-d0-replacement-review-20260916.mjs',
 'docs/research/.stage-05-d0-replacement-disposition-20260916.mjs',
 'docs/research/.stage-05-d0-replacement-final-verify-20260916.mjs'
];
for(const p of additions.filter(p=>p.endsWith('.mjs')))execFileSync(process.execPath,['--check',p]);
for(const p of [packet,...additions,...allowedUpdates]){
 const b=readFileSync(p,'utf8');assert.ok(b.endsWith('\n'),p);assert.equal(/\r|[ \t]+$/m.test(b),false,p);
}
execFileSync('git',['diff','--check']);
const evidence={status:'PASS documentation/integrity checks; material acceptance PENDING; NOT Stage5 implementation or external r2 PASS',createdAt:new Date().toISOString(),packet:finalPin,reviewedPacket:reviewed.packet,reviewIndex:pin(indexPath),reviewResult:pin(resultPath),rawReview:pin(result.raw.path),review:{model:result.init.model,sessionId:result.result.session_id,verdict:'REQUEST CHANGES',findings:{P0:0,P1:3,P2:5,P3:6},singleSubstantiveReview:true,auxiliaryCliModelUsage:result.result.modelUsage},branch:reviewed.branch,head:reviewed.head,indexSha256:reviewed.indexSha256,runtimePinCount:reviewed.runtime.length,runtimeStatus:{entries:runtimeStatus(status).split('\n').length,sha256:sha(runtimeStatus(status)),unchanged:true},checks:{unchangedRuntimePins:345,unchangedReviewedContext:context.filter(p=>!p.changedAfterReview).length,allowedPostReviewStatusUpdates:context.filter(p=>p.changedAfterReview).length,rdTuple:12,rdDerivationRows:12,drRows:12,documentationTextPresenceGuards:anchors.length,documentationNegativeControls:anchors.length,javascriptSyntax:true,diffCheck:true,noRuntimeTestsClaimed:true},context,artifacts:additions.map(pin),missingKnownPaths:missing,missingUnknownPath:{kind:'historical D0 review',sha256:'cfeecfc8d710ef7781fed6c99a47ccf37f7da153bbc17890855a426be5a148eb'},goal:{id:'01a062c5-41af-7450-9d72-399d28075ad8',lastObservedStatus:'blocked',resumeOperationPerformed:false},noHistoricalRecovery:true,noMaterialAcceptance:true,noSourceImplementation:true};
const output='docs/research/stage-05-d0-replacement-final-evidence-20260916.json';
if(process.argv.includes('--write')){
 assert.equal(existsSync(output),false);
 const s=JSON.stringify(evidence,null,2)+'\n';
 const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
}
console.log(JSON.stringify({status:'PASS',packet:finalPin,checks:evidence.checks,evidence:existsSync(output)?pin(output):null}));
