import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path)),bytes:readFileSync(path).length});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
 const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');assert.equal(status.split('\n').length,140);assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');return {branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusCount:140,runtimeStatusSha256:sha(status)};}
const before=preserve(),probePath='docs/research/stage-05-fleet-attribution-probe-20260917.json';
assert.equal(pin(probePath).sha256,'8fc822fae85a178e2eef7f6dd37dda84606198c24b130a764a36c7f337a94733');
const probe=JSON.parse(readFileSync(probePath));assert.equal(probe.exitCode,0);assert.deepEqual(probe.counts,{tests:8,pass:8,fail:0,skipped:0,todo:0});
for(const p of [probe.original,probe.helper,probe.test,probe.generator])assert.equal(pin(p.path).sha256,p.sha256);
let source=readFileSync(probe.original.path,'utf8');assert.equal(probe.replacements.length,2);
for(const r of probe.replacements){assert.equal(source.split(r.before).length-1,1);source=source.replace(r.before,r.after);}
let imports=0;source=source.replace(/from "(\.\.?\/[^"\n]+)"/g,(_,p)=>{imports++;return 'from '+JSON.stringify(resolve(dirname(probe.original.path),p));});assert.equal(imports,2);
assert.equal('// Diagnostic copy only; complete frozen source parents remain unchanged.\n'+source,readFileSync(probe.helper.path,'utf8'));
for(const variant of ['null','retained-assertion','missing-assertion','unseeded-service'])assert.equal(probe.stdout.split('\n').filter(s=>/^ok \d+ - /.test(s)&&s.endsWith('admission '+variant)).length,2);
const effectPath='docs/research/stage-05-effect-audit-domain-probe-20260917.json';assert.equal(pin(effectPath).sha256,'59ac04cbc22400e6a156c4d0b0f878ae54515ee3dd74d828d2e5e5869aa44eeb');
const effect=JSON.parse(readFileSync(effectPath));assert.equal(effect.exitCode,0);assert.equal(effect.counts.pass,92);
const spec=readFileSync('docs/specs/route-turn-authority.md','utf8');assert.ok(spec.includes('actor_assertion_id        NULL'));assert.ok(spec.includes('`effect_audit` is append-only evidence.'));
const decision=readFileSync('docs/decisions.md','utf8');assert.ok(decision.includes('attributed service principal/actor and trace'));
const code=readFileSync('skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts','utf8');assert.ok(code.includes('auditEventId: requireText(input.auditEventId, "auditEventId")'));
const ddl=JSON.parse(readFileSync('docs/research/stage-05-column-ddl-extract-20260917.json'));assert.equal(ddl.tables.flatMap(t=>t.columns).filter(c=>c.type==='BLOB').length,51);
const proposal='docs/research/stage-05-f15-domain-disposition-proposal-20260917.md',handoff='docs/handoffs/stage-05-f15-domain-proposal-checkpoint-20260917.md';
const text=readFileSync(proposal,'utf8');assert.ok(text.includes('they do NOT record new acceptance'));assert.ok(text.includes('The conflicting broad prose'));assert.ok(text.includes('not yet executed as Stage5 classifier tests'));
const section=text.split('## Required future literal test allocation')[1].split('[A] Every row')[0];const tableRows=section.split('\n').filter(l=>l.startsWith('|'));assert.equal(tableRows.length-2,9);
const scripts=[probe.generator.path,'docs/research/.stage-05-f15-domain-proposal-verify-20260917.mjs'];for(const p of scripts)execFileSync(process.execPath,['--check',p],{encoding:'utf8'});
const context=[proposal,handoff,'docs/falsified.md','docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md','docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md'];
for(const p of [...scripts,probe.test.path,probe.helper.path,proposal,handoff]){const s=readFileSync(p,'utf8');assert.ok(s.endsWith('\n'));assert.equal(s.includes('\r'),false);assert.equal(s.split('\n').some(l=>/[\t ]+$/.test(l)),false);}
assert.equal(git(['diff','--check']),'');assert.deepEqual(preserve(),before);
const result={status:'PASS diagnostic/source/proposal preservation; no new accepted mechanism or Stage5 completion',createdAt:new Date().toISOString(),preservation:before,inputs:[pin(probePath),pin(effectPath)],checks:{fleetPhysicalDiagnostic:probe.counts,exactCopiedHelperRegeneration:true,helperInputReplacements:2,rebasedImports:2,priorEffectOverlapDiagnostic:effect.counts,proposedFutureCases:9,unclassifiedTypedBlobWorklist:51,scriptSyntax:2,gitDiffCheck:'PASS',newTextWhitespace:'PASS'},context:context.map(pin),scripts:scripts.map(pin),limitations:['Eight successes demonstrate physical admission only, including semantically questionable attribution.','The nine proposed classifier cases are NOT executed formal tests.','Fleet semantic owner allocation and full F15/F18/C3 remain incomplete. Goal ACTIVE.']};
const output='docs/research/stage-05-f15-domain-proposal-verification-20260917.json';assert.equal(existsSync(output),false);const s=JSON.stringify(result,null,2)+'\n';const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),checks:result.checks,preservation:before}));
