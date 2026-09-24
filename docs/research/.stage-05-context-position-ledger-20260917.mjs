// Source-context ledger only; no classifier or schema implementation.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>({path,sha256:sha(readFileSync(path))});
const input='docs/research/stage-05-column-ddl-extract-20260917.json';
assert.equal(pin(input).sha256,'43c47f712957612d31e03850dde32ab4d49f68660804dc95507fa229df6b7bb2');
const ddl=JSON.parse(readFileSync(input));
const prefixes={WRITE_OPERATION:'rwo_',ACTOR_ASSERTION:'asn_',ACTOR_AUDIT_EVENT:'aud_',TRACE:'trc_',AGENT:'agt_',CONVERSATION:'cnv_',SESSION:'ses_',TOOL_MANIFEST_VERSION:'tmv_',SKILL_VERSION:'skv_'};
const candidates=ddl.disconnectedCandidates.filter(c=>!c.ddl.generated&&!c.hints.some(h=>c.ddl.literal.includes(prefixes[h])));
assert.equal(candidates.length,47);
const spec='docs/specs/route-turn-authority.md';
const integrity='skeleton/runtime/src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts';
const policy='skeleton/runtime/src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts';
const session='skeleton/runtime/src/platform/registry-admin-policy-v12-session-create-sqlite.ts';
const schema='skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts';
const probePath='docs/research/stage-05-provider-source-domain-probe-20260917.json';
const probe=JSON.parse(readFileSync(probePath));
assert.equal(probe.exitCode,0);assert.deepEqual(probe.counts,{tests:94,pass:94,fail:0,skipped:0,todo:0});
for(const p of [probe.original,probe.diagnostic,probe.generator])assert.equal(pin(p.path).sha256,p.sha256);
const provider=new Set(['mutations.ingress_source_conversation_id','platform_actor_assertion_consumptions.consumer_source_conversation_id','platform_interaction_events.source_conversation_id','platform_transcript_actions.source_conversation_id']);
const rContexts={
 'platform_actor_audit_events.conversation_id':{domain:'CONVERSATION',context:'Nullable action-discriminated Registry conversation; not provider source identity.',evidence:[policy+':1890-1940',session+':787-807',schema+':241-286']},
 'platform_actor_audit_events.agent_id':{domain:'AGENT',context:'Nullable action-discriminated Registry Agent target, including asset/configuration audit.',evidence:[integrity+':1547-1575',policy+':1921-1925',schema+':241-286']},
 'platform_actor_audit_events.session_id':{domain:'SESSION',context:'SESSION_CREATED operation target; NULL in other retained action arms.',evidence:[session+':787-807',schema+':277-285']},
 'platform_actor_audit_events.asset_version_id':{domain:'TOOL_MANIFEST_VERSION or SKILL_VERSION, selected by asset_kind',context:'ASSET_PUBLISHED fact/operation/audit equality; NULL outside asset arm.',evidence:[integrity+':1014-1047',integrity+':1527-1575',schema+':281']},
 'web_registry_write_operations.asset_version_id':{domain:'TOOL_MANIFEST_VERSION or SKILL_VERSION, selected by asset_kind',context:'ASSET operation target equals typed asset fact; not one merged random domain.',evidence:[integrity+':1014-1047',schema+':814-832']},
 'web_registry_write_operations.expected_agent_creator_assertion_id':{domain:'ACTOR_ASSERTION',context:'CONFIGURATION historical Agent birth assertion, not the configuration operation assertion.',evidence:[integrity+':1348-1362',integrity+':1719-1731',schema+':791-813']},
};
const records=candidates.map(c=>{
 const table=ddl.tables.find(t=>c.key.startsWith(t.table+'.'));
 assert.ok(table);assert.equal(pin(table.source).sha256,table.sourceSha256);
 const common={key:c.key,hints:c.hints,physicalSource:pin(c.physicalSource),physicalTable:table.table,physicalSlot:table.slot,tableSqlSha256:table.sqlSha256,declaration:c.ddl.literal};
 if(provider.has(c.key))return {...common,status:'VERIFIED_PROVIDER_COMPONENT_NOT_DIRECT_REGISTRY_CONVERSATION',semanticDomain:'Provider-scoped conversation component of indivisible four-field source tuple',evidence:[spec+':6589-6640',probePath],remaining:'Retain B2/B3 route-07 graph closure, Session/Agent authorization, exact source tuple and event/Action/consumption correlation. No provider-authentication or global-classifier proof from this diagnostic.'};
 if(rContexts[c.key])return {...common,status:'SOURCE_BACKED_REGISTRY_CONTEXT_NOT_COMPLETE_CLASSIFIER',...rContexts[c.key],remaining:'Full per-action current/foreign/corrupt/absence predicates, NULL arms, reverse closure and executed corrupt-row controls in complete Stage5 packet.'};
 if(c.key==='fleet_rotate_operation.actor_assertion_id')return {...common,status:'HELD_FLEET_NULL_TARGET_VERSUS_NULLABLE_PREIMAGE',evidence:[spec+':3073','skeleton/runtime/src/rotate-authority-schema-v12.ts:80-82','skeleton/runtime/src/rotate-authority-schema-v12.test.ts:378-400'],context:'Spec lists NULL for service-principal rotation; frozen physical CHECK permits NULL or bounded nonempty text. Existing fixture uses NULL, not proof that non-NULL is rejected.',remaining:'Reconcile accepted target and frozen physical/semantic owners before selecting inclusion/rejection. Do not silently introduce Registry assertion authority or Stage8/9 behavior.'};
 if(c.key==='platform_effect_audit_events.audit_event_id')return {...common,status:'HELD_EFFECT_AUDIT_NAMESPACE',evidence:['docs/research/stage-05-effect-audit-domain-probe-20260917.json'],context:'Actual Registry audit bytes are admitted in complete B3 diagnostic; byte overlap alone does not merge namespaces.',remaining:'Explicit owner/domain inclusion or exclusion and exact negative/reverse predicate in F15.'};
 assert.deepEqual(c.hints,['TRACE'],c.key);
 return {...common,status:'TRACE_OWNER_CONTEXT_STILL_REQUIRED',context:c.key==='web_registry_write_operations.expected_agent_creator_trace_id'?'Historical Agent birth trace, explicitly compared to agent.created_trace_id, not the current operation trace.':'Attribution coordinate; name/DDL alone does not select Registry TRACE namespace or random-collision policy.',evidence:c.key==='web_registry_write_operations.expected_agent_creator_trace_id'?[integrity+':1719-1731']:[c.physicalSource],remaining:'Derive exact birth/copy/retained-parent provenance, correlation root, legal NULL/state arms, random-domain membership and owner-private current/foreign/corrupt/absence predicate. No exclusion from lack of FK/prefix.'};
});
const counts={};for(const r of records)counts[r.status]=(counts[r.status]??0)+1;
assert.deepEqual(Object.values(counts).sort((a,b)=>a-b),[1,1,4,6,35]);
assert.equal(new Set(records.map(r=>r.key)).size,47);
const sources=[...new Set([spec,integrity,policy,session,schema,...records.map(r=>r.physicalSource.path)])].sort().map(pin);
const result={status:'SOURCE CONTEXT LEDGER; not semantic closure or selected F15',createdAt:new Date().toISOString(),input:pin(input),generator:pin('docs/research/.stage-05-context-position-ledger-20260917.mjs'),diagnostic:pin(probePath),counts,sources,records,limitations:['Four provider components retain indirect B2/B3/Registry graph obligations.','Six Registry contexts are source evidence, not complete classifier/runtime coverage.','Thirty-five trace positions and two distinct namespace/target questions are retained explicitly.','No owner implementation, literal authority, Stage5 RED/GREEN or independent review credit.']};
const path='docs/research/stage-05-context-position-ledger-20260917.json';assert.equal(existsSync(path),false);
const out=JSON.stringify(result,null,2)+'\n';const run=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+out.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(run.status,0,run.stdout+run.stderr);console.log(JSON.stringify({output:pin(path),counts,providerProbe:pin(probePath)}));
