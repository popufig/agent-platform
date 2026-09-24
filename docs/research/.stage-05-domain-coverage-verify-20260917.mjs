import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve,dirname} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=p=>({path:p,sha256:sha(readFileSync(p)),bytes:readFileSync(p).length});
const baseline=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
function preserve(){
 for(const p of baseline.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
 const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(l=>l.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
 assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');assert.equal(status.split('\n').length,140);
 assert.equal(git(['branch','--show-current']),baseline.branch);assert.equal(git(['rev-parse','HEAD']),baseline.head);
 assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,baseline.indexSha256);
 return {branch:baseline.branch,head:baseline.head,indexSha256:baseline.indexSha256,runtimePins:345,runtimeStatusCount:140,runtimeStatusSha256:sha(status)};
}
const before=preserve();
const mapPath='docs/research/stage-05-domain-position-map-20260917.json';
const probePath='docs/research/stage-05-effect-audit-domain-probe-20260917.json';
assert.equal(pin(mapPath).sha256,'a9a6452603247f7d093c750abb8c3671aed2136954ee767545e0103acbd0d12e');
assert.equal(pin(probePath).sha256,'59ac04cbc22400e6a156c4d0b0f878ae54515ee3dd74d828d2e5e5869aa44eeb');
const m=JSON.parse(readFileSync(mapPath)),p=JSON.parse(readFileSync(probePath));
for(const a of [m.input,m.generator,p.original,p.diagnostic,p.generator])assert.equal(pin(a.path).sha256,a.sha256,a.path);
const census=JSON.parse(readFileSync(m.input.path)),cols=census.observations[0].tables.flatMap(t=>t.columns.map(c=>t.table+'.'+c.name)).sort();
assert.deepEqual(m.columns.map(c=>c.key).sort(),cols);assert.equal(new Set(cols).size,1908);assert.equal(m.edges.length,2178);
const byKey=new Map(m.columns.map(c=>[c.key,c]));let paths=0;
for(const c of m.columns)for(const [domain,start] of Object.entries(c.domainPaths)){
 const seen=new Set();let n=c,depth=0;
 while(n.domainPaths[domain].previous!==null){
  assert.equal(seen.has(n.key),false);seen.add(n.key);const step=n.domainPaths[domain],e=m.edges[step.edge];
  assert.ok((e.child===n.key&&e.parent===step.previous)||(e.parent===n.key&&e.child===step.previous));
  const child=m.columns.find(c=>c.key===e.child),table=census.observations[0].tables.find(t=>t.table===child.table);
  assert.ok(table.foreignKeys.some(f=>f.id===e.foreignKeyId&&f.seq===e.componentOrdinal&&child.table+'.'+f.from===e.child&&f.table+'.'+f.to===e.parent));
  n=byKey.get(step.previous);depth++;
 }
 assert.equal(n.key,m.seedMap[domain]);assert.equal(depth,start.depth);paths++;
}
assert.equal(m.summary.domains.TRACE.fkReachable,1);assert.equal(m.summary.domains.TRACE.disconnectedNameHints,45);
assert.equal(Object.values(m.summary.reviewClasses).reduce((n,x)=>n+x,0),1908);
assert.equal(m.routes.length,11);assert.ok(!('SERVICE_PRINCIPAL' in m.seedMap));
assert.deepEqual(p.counts,{tests:92,pass:92,fail:0,skipped:0,todo:0});assert.equal(p.exitCode,0);assert.equal(p.stderr,'');
assert.equal((p.stdout.match(/ok \d+ - same retained Registry audit id is accepted by B3 effect audit with real parents/g)??[]).length,2);
// Exact regeneration proves no original test control was silently removed or repaired.
let reconstructed=readFileSync(p.original.path,'utf8');
for(const c of p.changes){assert.equal(reconstructed.split(c.before).length,2);reconstructed=reconstructed.replace(c.before,c.after);}
let imports=0;reconstructed=reconstructed.replace(/from "(\.\.?\/[^"\n]+)"/g,(_,s)=>{imports++;return 'from '+JSON.stringify(resolve(dirname(p.original.path),s));});
assert.equal(imports,8);reconstructed='// Research-only input variant; original frozen runtime file remains unchanged.\n'+reconstructed;
assert.equal(readFileSync(p.diagnostic.path,'utf8'),reconstructed);
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
assert.equal(ts.createSourceFile(p.diagnostic.path,reconstructed,ts.ScriptTarget.Latest,true).parseDiagnostics.length,0);
const doc='docs/research/stage-05-domain-and-pse-coverage-preparation-20260917.md',text=readFileSync(doc,'utf8');
const matrix=text.split('| Current columns, exhaustive exactly once |')[1].split('\n[A]')[0];
const printed=[...matrix.matchAll(/^\| ([^|]+) \|/gm)].flatMap(row=>[...row[1].matchAll(/`([^`]+)`/g)].map(x=>x[1])).sort();
assert.deepEqual(printed,m.pse.columns.map(c=>c.column).sort());assert.equal(printed.length,23);
const scripts=[m.generator.path,p.generator.path,'docs/research/.stage-05-domain-coverage-verify-20260917.mjs'];
for(const s of scripts)execFileSync(process.execPath,['--check',s],{encoding:'utf8'});
assert.equal(git(['diff','--check']),'');
const context=[doc,'docs/handoffs/stage-05-domain-coverage-checkpoint-20260917.md','docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md','docs/decisions.md','docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md'];
for(const s of context)assert.ok(existsSync(s));
assert.deepEqual(preserve(),before);
const out='docs/research/stage-05-domain-coverage-verification-20260917.json';assert.equal(existsSync(out),false);
const result={status:'PASS research integrity/preservation; semantic coverage and full Stage5 still incomplete',createdAt:new Date().toISOString(),preservation:before,inputs:[pin(mapPath),pin(probePath)],checks:{physicalColumns:1908,fkComponents:2178,independentlyReplayedDomainPaths:paths,routeSchedules:11,sourceTestRegeneration:'EXACT',addedObservationPasses:2,diagnosticChecks:p.counts,diagnosticTsSyntaxOnly:'PASS not typecheck',pseColumnLedger:23,scriptSyntax:scripts.length,gitDiffCheck:'PASS'},context:context.map(pin),scripts:scripts.map(pin),limitations:['FK equality graph and name hints are not final classifier predicates or F15 arity.','Two-driver audit-ID overlap proves current byte acceptance, not semantic domain merger.','No Stage5 implementation, intended RED/GREEN, full literal review or completion receipt.','Original product goal independently observed ACTIVE; no blocker asserted.']};
const s=JSON.stringify(result,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+out+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:pin(out),status:result.status,checks:result.checks,preservation:before}));
