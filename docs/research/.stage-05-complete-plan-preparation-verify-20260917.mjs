// Documentation/research checkpoint verifier. No runtime implementation or gate credit.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>{const b=readFileSync(path);return {path,sha256:sha(b),bytes:b.length,lf:b.filter(x=>x===10).length};};
const cmd=(c,args)=>execFileSync(c,args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const immutable=[
 ['docs/core-principles.md','bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10'],
 ['docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json','e74c581e22be1519b4bc6d4161ad4b79a32c759a3fb85cc8a03b99787f357eac'],
 ['docs/reviews/internal-alpha/execution-stage-04-completion-20260916.md','c26d25cb1277739cc145c3d36a2c11d20d9bd3b0aa37953defc0606cf3a412fa'],
 ['docs/handoffs/stage-04-to-stage-05-20260916.md','716e913961030fa2d47101385360ca4b5acac0065568991600d8ede7df9201a0'],
 ['docs/research/stage-05-d0-replacement-topology-packet-20260916-r1.md','f8795c2c5713d9119c2889051a08a197a01ae2be8e90e1ccf942858cea6672c7'],
 ['docs/research/stage-05-d0-replacement-topology-packet-20260916-r2.md','3575ff5ede03c5e271c90acc1a6fab5f94ea05f7878b514565ff164e773a3a10'],
 ['docs/reviews/internal-alpha/stage-05-d0-replacement-review-raw-20260916.ndjson','96ae50c223b20536e64c91a2c0909766904e04d77bdbc32ff8f39b9455c704e4'],
 ['docs/reviews/internal-alpha/stage-05-d0-replacement-review-result-20260916.json','5c15d93d78d361d54f27794e077586b94582bdc53946944875f4728cdb74b8ff'],
 ['docs/reviews/internal-alpha/stage-05-d0-replacement-disposition-20260916.md','8748b09b21c7c0ce0b8cf9122619adcdc87b35b925f48bb03ab4257d50690d80'],
 ['docs/research/stage-05-d0-replacement-final-evidence-20260916.json','50d7b51ca7d531b47ff027bfc036df26a79ee9d1e907ffb00363fe9bd1226763'],
 ['docs/handoffs/stage-05-d0-replacement-checkpoint-20260916.md','3b24ec19e53475b8ddd2f1b09d90f8d2a847870a22f1899de8fb2bea2ff24ebe'],
 ['docs/research/stage-05-source-contract-inventory-20260917.json','1dd38ced9c16220bddfcaa360aa5aabeeab1ceb8ed1592c38082588c9ec82fdf'],
 ['docs/research/stage-05-prebind-native-observation-20260917.json','52ee99af8648b1ec3a8c3bf571891db3c4f1522c23e1153687625c18134915e7'],
 ['docs/research/stage-05-table-position-census-20260917.json','25168cf342a9c841332dadae4cf3f67afa88c8d39c8a8296883f298c72a4fa11'],
];
for(const [p,h] of immutable)assert.equal(pin(p).sha256,h,p);
const baseline=JSON.parse(readFileSync(immutable[1][0]));
assert.equal(baseline.candidate.length,345);
function verifyRuntime(){
 for(const p of baseline.candidate)assert.deepEqual({...pin('skeleton/runtime/'+p.path),path:p.path},p,p.path);
 const branch=cmd('git',['branch','--show-current']),head=cmd('git',['rev-parse','HEAD']);
 const indexSha256=pin(cmd('git',['rev-parse','--git-path','index'])).sha256;
 assert.equal(branch,baseline.branch);assert.equal(head,baseline.head);assert.equal(indexSha256,baseline.indexSha256);
 const status=cmd('git',['status','--porcelain=v1','--untracked-files=all']);
 const runtimeStatus=status.split('\n').filter(l=>l.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
 assert.equal(runtimeStatus.split('\n').length,140);
 assert.equal(sha(runtimeStatus),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
 return {branch,head,indexSha256,runtimePins:345,runtimePorcelainEntries:140,runtimePorcelainSha256:sha(runtimeStatus)};
}
const before=verifyRuntime();
const inventory=JSON.parse(readFileSync('docs/research/stage-05-source-contract-inventory-20260917.json'));
assert.equal(inventory.sourceUniverse,326);assert.equal(inventory.selectedContractModules,60);
assert.equal(inventory.modules.reduce((n,m)=>n+m.exports.length,0),457);
assert.equal(inventory.importsToSelected.length,482);
assert.equal(inventory.manifest.positions,1823);assert.equal(inventory.manifest.ownerModules,44);
for(const p of inventory.futurePaths)assert.equal(existsSync(p.path),false,p.path);
const census=JSON.parse(readFileSync('docs/research/stage-05-table-position-census-20260917.json'));
assert.equal(pin(census.source.path).sha256,census.source.sha256);
assert.deepEqual(census.observations[0].tables,census.observations[1].tables);
for(const o of census.observations){
 assert.equal(o.explicitTables,86);assert.equal(o.explicitSchemaObjects,656);
 assert.equal(o.totalColumns,1908);assert.equal(o.foreignKeyColumnRows,2178);
 assert.equal(o.sqliteSequencePresent,false);assert.equal(o.indexEnumerationDifferences,4);
 assert.equal(o.allTablesEmpty,true);assert.equal(o.foreignKeyCheckRows,0);
}
const native=JSON.parse(readFileSync('docs/research/stage-05-prebind-native-observation-20260917.json'));
assert.equal(pin(native.source.path).sha256,native.source.sha256);
assert.equal(native.rows.length,9);
const bp=native.rows.find(r=>r.name==='better-proxy');
assert.equal(bp.betterCapturedOpenGetter.returned,true);assert.equal(bp.betterCapturedReadonlyGetter.returned,true);
const np=native.rows.find(r=>r.name==='node-proxy');
assert.equal(np.nodeIntrinsicLocation.returned,false);assert.equal(np.nodeCapturedOpenGetter.returned,false);
const decisions=readFileSync('docs/decisions.md','utf8');
assert.equal((decisions.match(/^## 68\..*ACCEPTED$/gm)??[]).length,1);
const receipt='docs/research/stage-05-d0-replacement-acceptance-receipt-20260917.md';
assert.ok(readFileSync(receipt,'utf8').includes('同意采用新 D0 替代包的转发／导入修正和旧路径替换责任，保留历史证据缺失，继续准备 Stage5 完整方案。'));
const context=[receipt,'docs/decisions.md','docs/falsified.md','docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md','docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md','docs/handoffs/stage-05-authority-recovery-checkpoint-20260916.md','docs/research/stage-05-complete-plan-preparation-20260917.md','docs/handoffs/stage-05-complete-plan-preparation-20260917.md'];
for(const p of context)assert.ok(existsSync(p),p);
for(const p of context.slice(3,6))assert.ok(readFileSync(p,'utf8').includes('stage-05-complete-plan-preparation-20260917.md'),p);
const scripts=['docs/research/.stage-05-source-contract-inventory-20260917.mjs','docs/research/.stage-05-prebind-native-observation-20260917.mjs','docs/research/.stage-05-table-position-census-20260917.mjs','docs/research/.stage-05-complete-plan-preparation-verify-20260917.mjs'];
for(const p of scripts)cmd(process.execPath,['--check',p]);
const trackedDiff=cmd('git',['diff','--check']);assert.equal(trackedDiff,'');
for(const p of [receipt,context.at(-2),context.at(-1),...scripts]){
 const s=readFileSync(p,'utf8');assert.equal(s.includes('\r'),false,p);
 assert.ok(s.endsWith('\n'),p);assert.equal(s.split('\n').some(l=>/[\t ]+$/.test(l)),false,p);
}
const after=verifyRuntime();assert.deepEqual(after,before);
const out='docs/research/stage-05-complete-plan-preparation-verification-20260917.json';assert.equal(existsSync(out),false);
const result={status:'PASS documentation/research preservation only; no Stage5 implementation, intended RED/GREEN, full literal review or completion credit',createdAt:new Date().toISOString(),node:process.versions.node,preservation:after,immutable:immutable.map(([p])=>pin(p)),currentContext:context.map(pin),scripts:scripts.map(pin),checks:{decision68Unique:true,exactBossQuote:true,livePlanHandoffReferences:true,futurePathsStillAbsent:6,scriptSyntaxChecks:scripts.length,trackedGitDiffCheck:'PASS',newTextWhitespace:'PASS',inventoryCounts:'PASS',twoDriverCensus:'PASS with four original-order enumeration differences retained',nativeCounterexample:'PASS diagnostic only'},limitations:['Earlier frozen D0 final verifier pins pre-acceptance plans and is not rerun against changed current documents; its original evidence remains immutable.','No runtime tests, TS builds, external review, real-parent semantic tests, F15/F18 selection or production-native admission were executed here.','Product goal was observed BLOCKED separately; no product resume or background work is implied.']};
const s=JSON.stringify(result,null,2)+'\n';
const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+out+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
assert.deepEqual(verifyRuntime(),after);
console.log(JSON.stringify({output:pin(out),status:result.status,preservation:after,checks:result.checks}));
