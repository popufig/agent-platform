// Exact physical coordinates plus explicitly selected source relationships.
// This is not a general SQL lineage parser or a runtime classifier.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const input='docs/research/stage-05-context-position-ledger-20260917.json';
assert.equal(pin(input).sha256,'f09cbaf07334ee89aabcd32cd64c248bf3afd6a9de5ea0d174e26d6acddf6bc1');
const records=JSON.parse(readFileSync(input)).records.filter(r=>r.status==='TRACE_OWNER_CONTEXT_STILL_REQUIRED');assert.equal(records.length,35);
const manifest='skeleton/runtime/src/platform/final-v12-active-position-manifest.ts';
assert.equal(pin(manifest).sha256,'63b9a99728f3a1b4de3d83a6d6fbaa28192e4a7b88bb1f0da09874c617bf6e20');
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const source=ts.createSourceFile(manifest,readFileSync(manifest,'utf8'),ts.ScriptTarget.Latest,true);let positions;
for(const s of source.statements)if(ts.isVariableStatement(s))for(const d of s.declarationList.declarations)if(d.name.getText(source)==='literalPositions')positions=JSON.parse(d.initializer.getText(source));
assert.equal(positions.length,1823);
const rBirth={
 'platform_actor_audit_events.trace_id':'platform_actor_audit_events_birth_exact',
 'platform_agent_admin_action_grant_revisions.change_trace_id':'platform_agent_admin_action_grant_revisions_birth_exact',
 'platform_agents.created_trace_id':'platform_agents_birth_exact',
 'platform_sessions.created_trace_id':'platform_sessions_birth_exact',
 'web_conversation_agent_revisions.change_trace_id':'web_conversation_agent_revisions_birth_exact',
 'web_conversation_revisions.change_trace_id':'web_conversation_revisions_birth_exact',
 'web_interaction_action_grant_revisions.change_trace_id':'web_interaction_action_grant_revisions_birth_exact',
};
const actor={
 'platform_interaction_events.origin_trace_id':['platform_interaction_events_birth_exact','b2_reverse_steering_event'],
 'platform_transcript_actions.origin_trace_id':['platform_transcript_actions_origin_exact','platform_transcript_actions_source_exact'],
 'platform_tree_navigation_attempt_bindings.origin_trace_id':['platform_tree_navigation_attempt_bindings_birth_exact'],
 'platform_tree_navigation_requests.origin_trace_id':['platform_tree_navigation_requests_birth_exact'],
};
const mixed={
 'mutations.trace_id':['mutations_tree_navigation_binding_exact','mutations_session_startup_parent_exact','mutations_session_retirement_owner_exact'],
 'workspace_operations.trace_id':['workspace_candidate_generation_birth','workspace_operations_claim_purpose_exact','workspace_operations_session_startup_birth_exact','workspace_operation_session_retirement_capture_exact'],
};
const serviceCorrelations={
 'platform_session_route_startups.trace_id':['mutations_session_startup_parent_exact','workspace_operations_session_startup_birth_exact'],
 'platform_session_route_startup_recoveries.trace_id':['mutations_session_startup_owner_exact'],
 'platform_session_route_retirements.trace_id':['mutations_session_retirement_intent_exact','workspace_operation_session_retirement_capture_exact'],
 'platform_session_route_retirements.terminal_trace_id':['mutations_session_retirement_owner_exact'],
 'platform_session_route_retirement_recoveries.trace_id':['mutations_session_retirement_owner_exact'],
};
const selectedTriggers=new Map();
function trigger(name){const p=positions.find(p=>p.record_kind==='PHYSICAL_TRIGGER'&&p.owned_export_or_operation===name);assert.ok(p,name);assert.ok(p.sql_statements.join('\n').includes('trace_id'),name);selectedTriggers.set(name,{name,slot:p.slot_id,source:pin(p.module_path),sql:p.sql_statements,sqlSha256:sha(p.sql_statements.join('\n'))});return name;}
const rows=records.map(r=>{
 const [table,column]=r.key.split('.');const p=positions.find(p=>p.record_kind==='PHYSICAL_TABLE'&&p.owned_export_or_operation===table);assert.ok(p);
 assert.equal(p.module_path,r.physicalSource.path);assert.equal(sha(p.sql_statements[0]),r.tableSqlSha256);
 const shape=JSON.parse(p.constraint_signatures[0]);const native=shape.columns.find(c=>c.name===column);assert.ok(native);
 const parents=JSON.parse(p.parent_keys[0]).foreignKeys;
 let category,relationship,triggers=[];
 if(rBirth[r.key]){category='REGISTRY_OPERATION_BIRTH_COPY';relationship='Exact accepted operation trace at actor/audit/fact birth; full retained graph and per-action NULL arms remain necessary.';triggers=[rBirth[r.key]];}
 else if(r.key==='web_registry_write_operations.expected_agent_creator_trace_id'){category='REGISTRY_HISTORICAL_PRESTATE_COPY';relationship='Configuration prestate equals retained Agent birth trace, not current operation trace; source reader also checks exact immutable creator prestate.';triggers=['platform_agent_config_versions_publish_agent_current'];}
 else if(actor[r.key]){category='ACTOR_ORIGIN_GRAPH_PROJECTION';relationship='Exact origin assertion and source graph trace; origin/current mutation and later steering must not be collapsed.';triggers=actor[r.key];}
 else if(mixed[r.key]){category='ACTOR_OR_SERVICE_BRANCH_ATTRIBUTION';relationship='Bounded text with actor or service branch provenance; preserve discriminants and corresponding parent/owner correlation rather than imposing a uniform Registry grammar.';triggers=mixed[r.key];}
 else {category='BOUNDED_SERVICE_ATTRIBUTION';relationship='Independent or copied bounded attribution in service-owned profile/deployment/recovery graph; not automatically a Registry-minted trace and not automatically excluded from attempted-ID reverse coverage. A service attribution column is not proof of a direct service FK or complete parent.';triggers=serviceCorrelations[r.key]??[];
   assert.ok(shape.columns.some(c=>/service_principal/.test(c.name)),r.key+' service attribution column');}
 return {key:r.key,category,relationship,physicalOwnerGroup:p.owner_group,physicalSlot:p.slot_id,source:pin(p.module_path),tableSqlSha256:r.tableSqlSha256,declaration:r.declaration,nativeColumn:native,primaryKey:shape.columns.filter(c=>c.pk>0).sort((a,b)=>a.pk-b.pk).map(c=>c.name),attributionColumns:shape.columns.filter(c=>/actor|principal|trace|purpose|kind|state|epoch/.test(c.name)).map(c=>({name:c.name,type:c.type,notnull:c.notnull})),foreignKeys:parents,tableConstraintSignatures:p.constraint_signatures,selectedRelationshipTriggers:triggers.map(trigger),coverageRecommendation:'Do not omit equal attempted TRACE bytes. Owner must determine exact current/complete foreign/corrupt/absent under the selected route, preserving existing native grammar; no blanket trc_ cast and no class from byte equality alone.',remaining:'Physical source grouping is not final semantic role allocation. Complete owner predicates, correlation roots across all branches, executed corrupt/foreign cases and fixed F15 referral totality still require full packet closure.'};
});
const counts={};for(const r of rows)counts[r.category]=(counts[r.category]??0)+1;
assert.deepEqual(Object.values(counts).sort((a,b)=>a-b),[1,2,4,7,21]);
const result={status:'SOURCE-BACKED TRACE PROVENANCE PARTITION; not full semantic closure or selected F15',createdAt:new Date().toISOString(),input:pin(input),manifest:pin(manifest),generator:pin('docs/research/.stage-05-trace-provenance-ledger-20260917.mjs'),diagnostic:pin('docs/research/stage-05-trace-domain-probe-20260917-r2.json'),counts,rows,selectedRelationshipTriggers:[...selectedTriggers.values()],limitations:['Selected trigger SQL is preserved in full; it is source evidence, not automatic semantic equivalence or execution of all branches.','No source-only classification of a nonempty database as current/foreign/corrupt is claimed.','Primary keys and FKs locate graph obligations, not a sufficient completeness predicate.','Trace candidate set is only the 35 previously context-held positions; earlier ten prefix TRACE positions and the seed remain required.']};
const path='docs/research/stage-05-trace-provenance-ledger-20260917.json';assert.equal(existsSync(path),false);const s=JSON.stringify(result,null,2)+'\n';const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:3e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(path),counts,relationshipTriggers:selectedTriggers.size}));
