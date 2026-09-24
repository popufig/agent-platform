// Evaluate frozen generated expressions as SELECTs only; no parent or schema fabrication.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=p=>({path:p,sha256:sha(readFileSync(p))});
const input='docs/research/stage-05-column-ddl-extract-20260917.json';
assert.equal(pin(input).sha256,'43c47f712957612d31e03850dde32ab4d49f68660804dc95507fa229df6b7bb2');
const ddl=JSON.parse(readFileSync(input)),map=JSON.parse(readFileSync('docs/research/stage-05-domain-position-map-20260917.json'));
const definitions=[
 {table:'platform_session_execution',column:'ownerless_restoring_session_id',fields:['lifecycle_state','current_turn_id','current_admin_operation_id','admission_state','session_id'],states:['NEW','RESTORING','HOT','WARM','CAPTURING','COLD','EXPIRED','FAILED'],expected:r=>r.lifecycle_state==='RESTORING'&&r.current_turn_id===null&&r.current_admin_operation_id===null&&r.admission_state==='OPEN'?r.session_id:null},
 {table:'platform_session_lazy_startups',column:'required_ownerless_restoring_session_id',fields:['state','session_id'],states:['RUNNING','ATTACHED','RECOVERY_REQUIRED','RECOVERING','RECOVERED_SOURCE','RECONCILED_FAILED'],expected:r=>r.state==='RECOVERY_REQUIRED'?r.session_id:null},
 {table:'platform_session_route_startups',column:'live_session_id',fields:['state','session_id'],states:['INTENDED','ACTIVE','RECOVERING','RETURNED_SOURCE'],expected:r=>['INTENDED','RECOVERING'].includes(r.state)?r.session_id:null},
];
const sessions=['ses_AAAAAAAAAAAAAAAAAAAAAA','ses_AQEBAQEBAQEBAQEBAQEBAQ'];
for(const d of definitions){const t=ddl.tables.find(t=>t.table===d.table);d.definition=t.columns.find(c=>c.column===d.column);
 assert.ok(d.definition.generated);assert.deepEqual([...d.definition.generated.sameTableColumnTokens].sort(),[...d.fields].sort());
 const stateColumn=t.columns.find(c=>c.column===(d.fields[0]));assert.ok(stateColumn);
 const quoted=[...stateColumn.literal.matchAll(/'([^']*)'/g)].map(x=>x[1]);assert.deepEqual(quoted,d.states);
 d.inputs=[];for(const session_id of sessions)for(const state of d.states){
  if(d.table==='platform_session_execution')for(const current_turn_id of [null,'11111111-1111-4111-8111-111111111111'])for(const current_admin_operation_id of [null,'22222222-2222-4222-8222-222222222222'])for(const admission_state of ['OPEN','DRAINING'])d.inputs.push({lifecycle_state:state,current_turn_id,current_admin_operation_id,admission_state,session_id});
  else d.inputs.push({state,session_id});
 }
}
const observations=[];
for(const [driver,C] of [['Node',DatabaseSync],['Better',Better]]){
 const db=new C(':memory:');try{
  const rows=[];for(const d of definitions){const clause=d.fields.map(f=>'? AS "'+f+'"').join(',');
   const statement=db.prepare('SELECT ('+d.definition.generated.expression+') AS result FROM (SELECT '+clause+')');
   const samples=d.inputs.map(r=>{const expected=d.expected(r),actual=statement.get(...d.fields.map(f=>r[f])).result;assert.equal(actual,expected,d.table+JSON.stringify(r));return {input:r,expected,actual};});
   const positive=d.inputs.find(r=>d.expected(r)!==null),negative=d.inputs.find(r=>d.expected(r)===null);assert.ok(positive&&negative);
   const mutants=[{label:'wrong source',expression:d.definition.generated.expression.replace(/THEN session_id/g,"THEN 'ses_wrong'"),input:positive},{label:'lost condition',expression:'session_id',input:negative}];
   const killed=mutants.map(m=>{const actual=db.prepare('SELECT ('+m.expression+') AS result FROM (SELECT '+clause+')').get(...d.fields.map(f=>m.input[f])).result;assert.notEqual(actual,d.expected(m.input));return {label:m.label,input:m.input,actual,expected:d.expected(m.input),detected:true};});
   rows.push({table:d.table,column:d.column,expression:d.definition.generated.expression,sourceColumns:d.fields,checks:samples.length,nonNull:samples.filter(s=>s.actual!==null).length,samples,mutants:killed});
  }
  assert.equal(db.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%'").get().n,0);
  observations.push({driver,sqliteVersion:db.prepare('SELECT sqlite_version() AS v').get().v,expressionChecks:rows.reduce((n,r)=>n+r.checks,0),mutantsDetected:rows.reduce((n,r)=>n+r.mutants.length,0),schemaObjects:0,rows});
 }finally{db.close();}
}
assert.deepEqual(observations[0].rows,observations[1].rows);
const closed=definitions.map(d=>({key:d.table+'.'+d.column,identitySource:d.table+'.session_id',source:ddl.tables.find(t=>t.table===d.table).source,sqlSha256:ddl.tables.find(t=>t.table===d.table).sqlSha256,expression:d.definition.generated.expression,disposition:'CONDITIONAL_PROJECTION_OF_EXISTING_SESSION_ID_NOT_INDEPENDENT_RANDOM_ID',limits:'Expression identity only; triggering row/native/schema truth, Session graph and state/parent obligations remain with their accepted owners.'}));
assert.ok(closed.every(c=>map.uncoveredNames.some(n=>n.key===c.key)));const remaining=map.uncoveredNames.filter(n=>!closed.some(c=>c.key===n.key));assert.equal(remaining.length,63);
const result={status:'PASS frozen Session projection expression diagnostics; no semantic classifier or F15 selection',createdAt:new Date().toISOString(),input:pin(input),generator:pin('docs/research/.stage-05-session-projection-probe-20260917.mjs'),observations,reclassifiedCandidates:closed,remainingDisconnectedCandidates:remaining,limits:['SELECT expressions only; no DDL, source mutation, publisher, fake parent or production native admission.','Enumerated component combinations are not claims of legal whole stored rows or lifecycle behavior; WARM in the existing CHECK does not activate WARM behavior.','Two Session ID values prove expression transport within the measured corpus; exact CASE source supplies the general syntactic identity, not random-id generation.','Mutants validate the diagnostic oracle, not intended-reason Stage5 RED or production GREEN.','All other 84 generated columns still require their separate source/predicate disposition; no general generated-column bypass.']};
const path='docs/research/stage-05-session-projection-probe-20260917.json';assert.equal(existsSync(path),false);const s=JSON.stringify(result,null,2)+'\n';
const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:pin(path),drivers:observations.map(({rows,...x})=>x),reclassified:closed,remaining:remaining.length}));
