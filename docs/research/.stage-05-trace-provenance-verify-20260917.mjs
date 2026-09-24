import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path)),bytes:readFileSync(path).length});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
 assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
 const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');assert.equal(status.split('\n').length,140);assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
 return {branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusCount:140,runtimeStatusSha256:sha(status)};
}
const before=preserve();const paths=[
 ['docs/research/stage-05-trace-domain-probe-20260917.json','3d436a6561de911dc3512b32d2b644a0a55661563aa7bd269ebf8d221ae91ba4'],
 ['docs/research/stage-05-trace-domain-probe-20260917-r2.json','506b272d919296e5c27e6c7201de57edcf3c510a664ebea6c25634452ca9aeff'],
 ['docs/research/stage-05-trace-provenance-ledger-20260917.json','0de68c486c1cea12c84b7cfebc474df490e46ef1f8288e00a5032072ee014f49'],
];for(const [p,h]of paths)assert.equal(pin(p).sha256,h);
const [first,second,ledger]=paths.map(([p])=>JSON.parse(readFileSync(p)));
assert.equal(first.exitCode,1);assert.deepEqual(first.counts,{tests:14,pass:10,fail:4,skipped:0,todo:0});
assert.ok(first.stdout.includes('lazy recovery state/lease transition lacks its exact current owner or settled source'));
assert.equal(second.exitCode,0);assert.deepEqual(second.counts,{tests:14,pass:14,fail:0,skipped:0,todo:0});
assert.equal(second.predecessorDiagnostic.sha256,paths[0][1]);
for(const p of [first.test,first.generator,...first.parents,second.test,second.generator,second.preparation,...second.parents,ledger.input,ledger.manifest,ledger.generator,ledger.diagnostic])assert.equal(pin(p.path).sha256,p.sha256,p.path);
const code=readFileSync(second.test.path,'utf8');
for(const s of ['lease_deadline_at_ms=${NOW}+60000','/lifecycle source identity is immutable/u',"renewal.run('lazy-recovery-test',h.recoveryId)","assert.notEqual(r.publication_trace,r.birth_trace)","assert.notEqual(r.publication_assertion,r.birth_assertion)","assert.ok(rows.length>0)"])assert.ok(code.includes(s),s);
assert.equal(second.stdout.split('ok ').filter(s=>s.split('\n')[0].includes('legal renewal positive control and immutable trace substitution')).length,2);
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const ast=ts.createSourceFile(ledger.manifest.path,readFileSync(ledger.manifest.path,'utf8'),ts.ScriptTarget.Latest,true);let positions;
for(const s of ast.statements)if(ts.isVariableStatement(s))for(const d of s.declarationList.declarations)if(d.name.getText(ast)==='literalPositions')positions=JSON.parse(d.initializer.getText(ast));
const input=JSON.parse(readFileSync(ledger.input.path));
assert.deepEqual(ledger.rows.map(r=>r.key).sort(),input.records.filter(r=>r.status==='TRACE_OWNER_CONTEXT_STILL_REQUIRED').map(r=>r.key).sort());
assert.equal(new Set(ledger.rows.map(r=>r.key)).size,35);
const counts={};for(const r of ledger.rows){counts[r.category]=(counts[r.category]??0)+1;const p=positions.find(p=>p.slot_id===r.physicalSlot);assert.ok(p);assert.equal(pin(r.source.path).sha256,r.source.sha256);assert.equal(sha(p.sql_statements[0]),r.tableSqlSha256);assert.equal(p.owner_group,r.physicalOwnerGroup);
 const cols=JSON.parse(p.constraint_signatures[0]).columns;assert.deepEqual(r.nativeColumn,cols.find(c=>c.name===r.key.split('.')[1]));assert.deepEqual(r.primaryKey,cols.filter(c=>c.pk>0).sort((a,b)=>a.pk-b.pk).map(c=>c.name));assert.deepEqual(r.foreignKeys,JSON.parse(p.parent_keys[0]).foreignKeys);assert.deepEqual(r.tableConstraintSignatures,p.constraint_signatures);
 for(const name of r.selectedRelationshipTriggers)assert.ok(ledger.selectedRelationshipTriggers.some(t=>t.name===name));}
assert.deepEqual(counts,ledger.counts);assert.deepEqual(Object.values(counts).sort((a,b)=>a-b),[1,2,4,7,21]);
for(const r of ledger.selectedRelationshipTriggers){const p=positions.find(p=>p.slot_id===r.slot);assert.equal(p.owned_export_or_operation,r.name);assert.deepEqual(p.sql_statements,r.sql);assert.equal(sha(r.sql.join('\n')),r.sqlSha256);assert.equal(pin(r.source.path).sha256,r.source.sha256);}
assert.equal(ledger.selectedRelationshipTriggers.length,23);
const missingServiceFks=ledger.rows.filter(r=>r.category==='BOUNDED_SERVICE_ATTRIBUTION'&&!r.foreignKeys.some(f=>f.table==='platform_service_principals')).map(r=>r.key).sort();
assert.deepEqual(missingServiceFks,['fleet_rotate_operation.trace_id','fleet_rotate_recovery.trace_id','fleet_scope_claim_recovery.trace_id']);
const scripts=[first.generator.path,second.generator.path,second.preparation.path,ledger.generator.path,'docs/research/.stage-05-trace-provenance-verify-20260917.mjs'];for(const p of scripts)execFileSync(process.execPath,['--check',p],{encoding:'utf8'});
const context=['docs/research/stage-05-trace-provenance-disposition-20260917.md','docs/handoffs/stage-05-trace-provenance-checkpoint-20260917.md','docs/falsified.md','docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md','docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md'];
for(const p of [...scripts,first.test.path,second.test.path,...context.slice(0,2)]){const s=readFileSync(p,'utf8');assert.ok(s.endsWith('\n'));assert.equal(s.includes('\r'),false);assert.equal(s.split('\n').some(l=>/[\t ]+$/.test(l)),false);}
assert.equal(git(['diff','--check']),'');assert.deepEqual(preserve(),before);
const result={status:'PASS bounded trace provenance and preservation; full Stage5 still incomplete',createdAt:new Date().toISOString(),preservation:before,inputs:paths.map(([p])=>pin(p)),checks:{initialDiagnostic:first.counts,correctedDiagnostic:second.counts,traceCoordinates:35,partition:counts,exactRelationshipSql:23,missingDirectServiceFks:missingServiceFks,scriptSyntax:5,gitDiffCheck:'PASS',newTextWhitespace:'PASS'},context:context.map(pin),scripts:scripts.map(pin),limitations:['Static source/metadata checks do not establish complete dynamic owner predicates or proof of every SQL branch.','The first failed diagnostic was a test assumption error, not intended RED or production regression.','No external review, complete literals, material selection or Stage5 completion; goal ACTIVE.']};
const path='docs/research/stage-05-trace-provenance-verification-20260917.json';assert.equal(existsSync(path),false);const s=JSON.stringify(result,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);console.log(JSON.stringify({output:pin(path),checks:result.checks,preservation:before}));
