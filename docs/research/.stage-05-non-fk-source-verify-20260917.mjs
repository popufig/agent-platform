import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=p=>({path:p,sha256:sha(readFileSync(p)),bytes:readFileSync(p).length});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
 assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
 const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');assert.equal(status.split('\n').length,140);assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
 return {branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusCount:140,runtimeStatusSha256:sha(status)};
}
const before=preserve(),files=[['docs/research/stage-05-column-ddl-extract-20260917.json','43c47f712957612d31e03850dde32ab4d49f68660804dc95507fa229df6b7bb2'],['docs/research/stage-05-session-projection-probe-20260917.json','48f973d9eee327a524d47dab48fc8df504325b5ea7190d55be5a1bde0df9a23b'],['docs/research/stage-05-binding-embedded-id-probe-20260917.json','3064f90fa4e6a928b24b1db99b089b956646540e66ea6718eb3bd9c340d668f3']];
for(const [p,h] of files)assert.equal(pin(p).sha256,h);
const [ddl,projection,binding]=files.map(([p])=>JSON.parse(readFileSync(p)));
for(const a of [ddl.input,ddl.manifest,ddl.generator,projection.input,projection.generator,binding.source,binding.readerSource,binding.generator])assert.equal(pin(a.path).sha256,a.sha256,a.path);
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const ast=ts.createSourceFile(ddl.manifest.path,readFileSync(ddl.manifest.path,'utf8'),ts.ScriptTarget.Latest,true);let positions;
for(const st of ast.statements)if(ts.isVariableStatement(st))for(const d of st.declarationList.declarations)if(d.name.getText(ast)==='literalPositions')positions=JSON.parse(d.initializer.getText(ast));
const map=JSON.parse(readFileSync(ddl.input.path));
for(const t of ddl.tables){const p=positions.find(p=>p.record_kind==='PHYSICAL_TABLE'&&p.owned_export_or_operation===t.table);assert.ok(p);assert.equal(sha(p.sql_statements[0]),t.sqlSha256);assert.equal(pin(t.source).sha256,t.sourceSha256);
 assert.deepEqual(t.columns.map(c=>c.key).sort(),map.columns.filter(c=>c.table===t.table).map(c=>c.key).sort());
 for(const c of t.columns){assert.ok(p.sql_statements[0].includes(c.literal));if(c.generated)assert.ok(c.literal.includes(c.generated.expression));}
 for(const c of t.tableConstraints)assert.ok(p.sql_statements[0].includes(c));
}
assert.deepEqual(ddl.counts,{tables:86,columns:1908,tableConstraints:976,generatedColumns:87,disconnectedCandidates:66});
const prefixes={WRITE_OPERATION:'rwo_',ACTOR_ASSERTION:'asn_',ACTOR_AUDIT_EVENT:'aud_',TRACE:'trc_',AGENT:'agt_',CONVERSATION:'cnv_',SESSION:'ses_',TOOL_MANIFEST_VERSION:'tmv_',SKILL_VERSION:'skv_'};
const prefixed=ddl.disconnectedCandidates.filter(c=>c.hints.some(h=>c.ddl.literal.includes(prefixes[h])));assert.equal(prefixed.length,16);
assert.equal(projection.reclassifiedCandidates.length,3);assert.equal(projection.remainingDisconnectedCandidates.length,63);
for(const c of projection.reclassifiedCandidates){const d=ddl.generatedColumns.find(d=>d.key===c.key);assert.equal(d.generated.expression,c.expression);assert.ok(!prefixed.some(p=>p.key===c.key));}
assert.deepEqual(projection.observations[0].rows,projection.observations[1].rows);
for(const o of projection.observations){assert.equal(o.expressionChecks,148);assert.equal(o.mutantsDetected,6);assert.equal(o.schemaObjects,0);for(const row of o.rows){assert.equal(row.expression,projection.reclassifiedCandidates.find(c=>c.key===row.table+'.'+row.column).expression);for(const s of row.samples)assert.equal(s.actual,s.expected);for(const m of row.mutants)assert.notEqual(m.actual,m.expected);}}
assert.equal(binding.checks,7);assert.equal(binding.observations.length,7);assert.ok(binding.observations.every(x=>x.passed===true));assert.equal(binding.typedPaths.length,5);
const scripts=[ddl.generator.path,projection.generator.path,binding.generator.path,'docs/research/.stage-05-non-fk-source-verify-20260917.mjs'];for(const p of scripts)execFileSync(process.execPath,['--check',p],{encoding:'utf8'});
const context=['docs/research/stage-05-non-fk-source-disposition-20260917.md','docs/handoffs/stage-05-non-fk-source-checkpoint-20260917.md','docs/falsified.md','docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md','docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md'];for(const p of context)assert.ok(existsSync(p));
assert.equal(git(['diff','--check']),'');for(const p of [...scripts,...context.slice(0,2)]){const s=readFileSync(p,'utf8');assert.ok(s.endsWith('\n'));assert.equal(s.includes('\r'),false);assert.equal(s.split('\n').some(l=>/[\t ]+$/.test(l)),false);}
assert.deepEqual(preserve(),before);
const result={status:'PASS bounded source/research preservation; not complete semantic or Stage5 gate closure',createdAt:new Date().toISOString(),preservation:before,inputs:files.map(([p])=>pin(p)),checks:{columnLiteralMembership:1908,tableConstraintLiteralMembership:976,generatedExpressions:87,explicitPrefixCandidates:16,conditionalSessionProjections:3,remainingContextCandidates:47,projectionChecks:296,projectionMutantsDetected:12,pureCodecChecks:7,scriptSyntax:scripts.length,gitDiffCheck:'PASS',newTextWhitespace:'PASS'},context:context.map(pin),scripts:scripts.map(pin),limitations:['Literal membership verification is not an independent full SQL parser or semantic proof.','Expression and codec diagnostics are not formal Stage5 RED/GREEN, whole-store validation or native admission.','No F15/F18 mechanism, role or literal implementation is selected. Goal remains ACTIVE.']};
const path='docs/research/stage-05-non-fk-source-verification-20260917.json';assert.equal(existsSync(path),false);const s=JSON.stringify(result,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);console.log(JSON.stringify({output:pin(path),checks:result.checks,preservation:before}));
