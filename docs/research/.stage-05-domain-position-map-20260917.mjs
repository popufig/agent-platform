// Read-only structural identity-domain cross-reference, not semantic F15 selection.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=p=>({path:p,sha256:sha(readFileSync(p))});
const input='docs/research/stage-05-table-position-census-20260917.json';
assert.equal(pin(input).sha256,'25168cf342a9c841332dadae4cf3f67afa88c8d39c8a8296883f298c72a4fa11');
const census=JSON.parse(readFileSync(input));
assert.deepEqual(census.observations[0].tables,census.observations[1].tables);
const tables=census.observations[0].tables,byTable=new Map(tables.map(t=>[t.table,t]));
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function verify(){for(const p of base.candidate)assert.equal(sha(readFileSync('skeleton/runtime/'+p.path)),p.sha256,p.path);
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),base.head);
 assert.equal(sha(readFileSync(execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim())),base.indexSha256);
}
verify();
const nodes=new Map(),edges=[];
for(const t of tables)for(const c of t.columns){const key=t.table+'.'+c.name;assert.equal(nodes.has(key),false);nodes.set(key,{key,table:t.table,column:c.name,declaredType:c.type,notNull:c.notnull,primaryKeyOrdinal:c.pk,hidden:c.hidden,physicalOwnerGroup:t.ownerGroup,source:t.source,tableSlot:t.slot,adjacency:[],domainPaths:{}});}
assert.equal(nodes.size,1908);
for(const t of tables)for(const f of t.foreignKeys){
 const from=t.table+'.'+f.from,to=f.table+'.'+f.to;
 assert.ok(nodes.has(from),from);assert.ok(nodes.has(to),to);
 const edge={id:edges.length,child:from,parent:to,foreignKeyId:f.id,componentOrdinal:f.seq,onUpdate:f.on_update,onDelete:f.on_delete,match:f.match};
 edges.push(edge);nodes.get(from).adjacency.push({to,edge:edge.id,direction:'child-to-parent'});nodes.get(to).adjacency.push({to:from,edge:edge.id,direction:'parent-to-child'});
}
assert.equal(edges.length,2178);
const seedMap={WRITE_OPERATION:'web_registry_write_operations.operation_id',ACTOR_ASSERTION:'platform_actor_assertions.assertion_id',ACTOR_AUDIT_EVENT:'platform_actor_audit_events.audit_event_id',TRACE:'web_registry_write_operations.trace_id',AGENT:'platform_agents.agent_id',CONVERSATION:'web_conversations.conversation_id',SESSION:'platform_sessions.session_id',TOOL_MANIFEST_VERSION:'platform_agent_asset_versions.asset_version_id',SKILL_VERSION:'platform_agent_asset_versions.asset_version_id'};
for(const [domain,seed] of Object.entries(seedMap)){
 assert.ok(nodes.has(seed),seed);const queue=[seed];nodes.get(seed).domainPaths[domain]={seed,previous:null,edge:null,direction:null,depth:0};
 for(let i=0;i<queue.length;i++){const n=nodes.get(queue[i]);for(const a of n.adjacency){const target=nodes.get(a.to);if(domain in target.domainPaths)continue;target.domainPaths[domain]={seed,previous:n.key,edge:a.edge,direction:a.direction,depth:n.domainPaths[domain].depth+1};queue.push(a.to);}}
}
// Name hints intentionally never become graph edges, seed authority or a proof of identity.
function hints(name){const d=[];
 if(/(?:^|_)trace_id$/.test(name))d.push('TRACE');
 if(/(?:^|_)assertion_id$/.test(name))d.push('ACTOR_ASSERTION');
 if(/(?:^|_)audit_event_id$/.test(name))d.push('ACTOR_AUDIT_EVENT');
 if(name==='agent_id')d.push('AGENT');
 if(/(?:^|_)conversation_id$/.test(name))d.push('CONVERSATION');
 if(/(?:^|_)session_id$/.test(name)&&name!=='auth_session_id')d.push('SESSION');
 if(name==='asset_version_id')d.push('TOOL_MANIFEST_VERSION','SKILL_VERSION');
 if(/write_operation_id$/.test(name))d.push('WRITE_OPERATION');
 return d;
}
const columns=[...nodes.values()].map(({adjacency,...n})=>{
 const nameHints=hints(n.column),domains=Object.keys(n.domainPaths);
 return {...n,domains,nameHints,unprovenNameHints:nameHints.filter(d=>!domains.includes(d)),reviewClass:domains.length?'FK_DOMAIN_EQUALITY_REACHABLE_NOT_SEMANTIC_CLOSURE':nameHints.length?'DISCONNECTED_NAME_CANDIDATE_REQUIRES_SEMANTIC_READING':n.declaredType==='TEXT'?'UNASSIGNED_TEXT_REQUIRES_EXPLICIT_DISPOSITION':'NON_TEXT_NOT_AUTOMATICALLY_EXCLUDED',directFkEdgeIds:adjacency.map(a=>a.edge)};
});
const core=['WRITE_OPERATION','ACTOR_ASSERTION','ACTOR_AUDIT_EVENT','TRACE'];
const extras={'01':'AGENT','05':'TOOL_MANIFEST_VERSION','06':'SKILL_VERSION','07':'CONVERSATION','0b':'SESSION'};
const routes=Array.from({length:11},(_,i)=>(i+1).toString(16).padStart(2,'0')).map(route=>{
 const domains=extras[route]?[core[0],extras[route],...core.slice(1)]:core;
 const fkCandidates=columns.filter(c=>c.domains.some(d=>domains.includes(d))).map(c=>c.key);
 const disconnectedHints=columns.filter(c=>c.unprovenNameHints.some(d=>domains.includes(d))).map(c=>({key:c.key,hints:c.unprovenNameHints.filter(d=>domains.includes(d))}));
 return {route,drawDomains:domains,structuralFkCandidates:fkCandidates,disconnectedNameCandidates:disconnectedHints,status:'candidate worklist only; composite discriminator/scope/storage/cardinality/closure predicates and non-FK positions not yet semantically discharged'};
});
const summary={tables:tables.length,columns:columns.length,fkColumnEdges:edges.length,domains:Object.fromEntries(Object.keys(seedMap).map(d=>[d,{fkReachable:columns.filter(c=>c.domains.includes(d)).length,disconnectedNameHints:columns.filter(c=>c.unprovenNameHints.includes(d)).length}])),reviewClasses:Object.fromEntries([...new Set(columns.map(c=>c.reviewClass))].map(k=>[k,columns.filter(c=>c.reviewClass===k).length])),routes:routes.map(r=>({route:r.route,fkCandidates:r.structuralFkCandidates.length,disconnectedNameCandidates:r.disconnectedNameCandidates.length}))};
// Every claimed path is replayable from the exact FK endpoints; never infer from spelling.
for(const c of columns)for(const [d,p] of Object.entries(c.domainPaths)){
 let n=c,steps=0;while(n.domainPaths[d].previous!==null){const q=n.domainPaths[d],e=edges[q.edge];assert.ok((e.child===n.key&&e.parent===q.previous)||(e.parent===n.key&&e.child===q.previous));n=nodes.get(q.previous);assert.ok(++steps<=columns.length);}
 assert.equal(n.key,seedMap[d]);assert.equal(steps,p.depth);
}
const uncoveredNames=columns.filter(c=>c.unprovenNameHints.length).map(c=>({key:c.key,physicalOwnerGroup:c.physicalOwnerGroup,source:c.source,domains:c.unprovenNameHints}));
const pse=byTable.get('platform_session_execution');
const pseIncoming=edges.filter(e=>e.parent.startsWith(pse.table+'.'));
const pseOutgoing=edges.filter(e=>e.child.startsWith(pse.table+'.'));
const output={status:'COMPLETE PHYSICAL COLUMN CROSS-REFERENCE; NOT COMPLETE SEMANTIC POSITION MANIFEST OR F15/F18 SELECTION',createdAt:new Date().toISOString(),input:pin(input),generator:pin('docs/research/.stage-05-domain-position-map-20260917.mjs'),frozenRuntimePins:base.candidate.length,seedMap,seedAuthority:{packet:'docs/research/successor-registry-admin-literal-completion-choice-packet.md',section:'5.3; accepted nine domains and eleven draw schedules; physical seeds read from frozen R table census'},summary,routes,uncoveredNames,pse:{table:pse.table,columns:columns.filter(c=>c.table===pse.table),incomingFkEdges:pseIncoming,outgoingFkEdges:pseOutgoing},columns,edges,limitations:['Physical owner groups are NOT selected semantic contribution owners; B0 source parents span lifecycle/route/workspace duties.','An FK column equality path does not prove row existence, complete graph, actor-fact/consumable partition, exact currentness or negative/reverse totality.','Composite FK discriminators, nullable MATCH SIMPLE, native storage class, cardinality and historical retention remain separate predicates.','Tool and Skill share asset_version_id physical coordinates; asset_kind must distinguish accepted route semantics.','Name candidates are deliberately unverified and may include other ID domains; all unassigned TEXT and non-TEXT columns remain accounted for, not silently excluded.','Generic member/target/source keys, generated projections, serialized references, expression indexes and triggers need separate semantic inspection.','PS is graph-parent integrity, not a Registry random-id domain; no service-principal seed was added.','No PSE referral arity, public carrier, SQL classifier, test RED/GREEN, private-slot proof, shared grammar or production postimage is selected.']};
verify();const path='docs/research/stage-05-domain-position-map-20260917.json';assert.equal(existsSync(path),false);
const s=JSON.stringify(output,null,2)+'\n',r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:pin(path),summary,uncoveredNames},null,2));
