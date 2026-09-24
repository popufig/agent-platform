import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>({path,sha256:sha(readFileSync(path)),bytes:readFileSync(path).length});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){
 for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
 assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);
 assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
 const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
 assert.equal(status.split('\n').length,140);assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
 return {branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:base.candidate.length,runtimeStatusCount:140,runtimeStatusSha256:sha(status)};
}
const before=preserve();
const probePath='docs/research/stage-05-provider-source-domain-probe-20260917.json';
const ledgerPath='docs/research/stage-05-context-position-ledger-20260917.json';
assert.equal(pin(probePath).sha256,'fd964ae2ed9aca24da4f18f4e4338282a8d31f8ff0524e5f13918dd4ad40a952');
assert.equal(pin(ledgerPath).sha256,'f09cbaf07334ee89aabcd32cd64c248bf3afd6a9de5ea0d174e26d6acddf6bc1');
const probe=JSON.parse(readFileSync(probePath)),ledger=JSON.parse(readFileSync(ledgerPath));
for(const p of [probe.original,probe.diagnostic,probe.generator,ledger.input,ledger.generator,ledger.diagnostic,...ledger.sources])assert.equal(pin(p.path).sha256,p.sha256,p.path);
assert.equal(probe.exitCode,0);assert.equal(probe.signal,null);assert.equal(probe.error,null);
assert.deepEqual(probe.counts,{tests:94,pass:94,fail:0,skipped:0,todo:0});
let source=readFileSync(probe.original.path,'utf8');
for(const r of probe.replacements){assert.equal(source.split(r.before).length-1,r.count);source=source.split(r.before).join(r.after);}
let imports=0;source=source.replace(/from "(\.\.?\/[^"\n]+)"/g,(_,p)=>{imports++;return 'from '+JSON.stringify(resolve(dirname(probe.original.path),p));});
source='// Research source-tuple variation; all original runtime files remain frozen.\n'+source;
assert.equal(imports,8);assert.equal(source,readFileSync(probe.diagnostic.path,'utf8'));
for(const title of ['provider ingress tuple differs from retained Registry authorization conversation','source tuple is preserved through committed Action and steering consumption'])assert.equal(probe.stdout.split('ok ').filter(s=>s.split('\n')[0].includes(title)).length,2);
const ddl=JSON.parse(readFileSync(ledger.input.path));
const prefixes={WRITE_OPERATION:'rwo_',ACTOR_ASSERTION:'asn_',ACTOR_AUDIT_EVENT:'aud_',TRACE:'trc_',AGENT:'agt_',CONVERSATION:'cnv_',SESSION:'ses_',TOOL_MANIFEST_VERSION:'tmv_',SKILL_VERSION:'skv_'};
const expected=ddl.disconnectedCandidates.filter(c=>!c.ddl.generated&&!c.hints.some(h=>c.ddl.literal.includes(prefixes[h])));
assert.deepEqual(ledger.records.map(r=>r.key).sort(),expected.map(r=>r.key).sort());assert.equal(new Set(ledger.records.map(r=>r.key)).size,47);
const counts={};for(const r of ledger.records){counts[r.status]=(counts[r.status]??0)+1;const c=expected.find(c=>c.key===r.key);assert.equal(r.declaration,c.ddl.literal);assert.equal(r.physicalSource.path,c.physicalSource);assert.equal(pin(r.physicalSource.path).sha256,r.physicalSource.sha256);assert.ok(r.remaining.length>40);}
assert.deepEqual(counts,ledger.counts);assert.deepEqual(Object.values(counts).sort((a,b)=>a-b),[1,1,4,6,35]);
// Verify central semantic anchors, not merely the presence of a table/column name.
const anchors={
 'docs/specs/route-turn-authority.md':['The four provider fields are explicit and indivisible','Application, installation, conversation, and event bytes','actor_assertion_id        NULL'],
 'skeleton/runtime/src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts':['expected_agent_creator_assertion_id: agent.created_by_actor_assertion_id','expected_agent_creator_trace_id: agent.created_trace_id','asset_version_id: fact.assetVersionId','asset_kind: fact.assetKind'],
 'skeleton/runtime/src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts':['row.audit_conversation_id !== fact.conversationId','row.audit_agent_id !== route.agentId'],
 'skeleton/runtime/src/platform/registry-admin-policy-v12-session-create-sqlite.ts':['audit.session_id COLLATE BINARY = operation.session_id COLLATE BINARY','audit.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY'],
 'skeleton/runtime/src/rotate-authority-schema-v12.ts':['actor_assertion_id IS NULL OR (${BOUNDED_TEXT_CHECK("actor_assertion_id")})'],
};
for(const [p,needles]of Object.entries(anchors)){const s=readFileSync(p,'utf8');for(const n of needles)assert.ok(s.includes(n),p+': '+n);}
const scripts=[probe.generator.path,ledger.generator.path,'docs/research/.stage-05-provider-context-verify-20260917.mjs'];
for(const p of scripts)execFileSync(process.execPath,['--check',p],{encoding:'utf8'});
const context=['docs/research/stage-05-provider-and-retained-context-disposition-20260917.md','docs/handoffs/stage-05-provider-context-checkpoint-20260917.md','docs/falsified.md','docs/implementation-stage-execution-plan.md','docs/remaining-implementation-plan.md','docs/remaining-plan-handoff.md','docs/research/stage-05-frozen-entry-and-choice-ledger-20260916.md'];
for(const p of [...scripts,...context.slice(0,2)]){const s=readFileSync(p,'utf8');assert.ok(s.endsWith('\n'));assert.equal(s.includes('\r'),false);assert.equal(s.split('\n').some(l=>/[\t ]+$/.test(l)),false);}
assert.equal(git(['diff','--check']),'');assert.deepEqual(preserve(),before);
const result={status:'PASS bounded context/research verification; not complete Stage5 semantic closure',createdAt:new Date().toISOString(),preservation:before,inputs:[pin(probePath),pin(ledgerPath)],checks:{diagnosticCounts:probe.counts,exactDiagnosticRegeneration:true,importRebases:imports,addedPassingObservations:4,contextCandidates:47,partition:counts,semanticSourceAnchorCount:Object.values(anchors).flat().length,scriptSyntax:scripts.length,gitDiffCheck:'PASS',newTextWhitespace:'PASS'},context:context.map(pin),scripts:scripts.map(pin),limitations:['Source anchors and exact copied-test regeneration do not establish complete classifier behavior.','No independent external review, material selection, formal RED/GREEN or implementation credit.','The original goal remains ACTIVE; no new blocking condition selected.']};
const path='docs/research/stage-05-provider-context-verification-20260917.json';assert.equal(existsSync(path),false);
const s=JSON.stringify(result,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);console.log(JSON.stringify({output:pin(path),checks:result.checks,preservation:before}));
