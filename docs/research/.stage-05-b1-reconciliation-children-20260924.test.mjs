import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
import {createFailedRecoveryIntentForTestV12} from '../../skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts';
const root='docs/research/',path=root+'.stage-05-b1-reconciliation-children-draft-20260924.ts',source=readFileSync(path,'utf8'),rPath=root+'.stage-05-reconciliation-capture-r-draft-20260924.ts',rSource=readFileSync(rPath,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript'),rendered=JSON.parse(execFileSync(process.execPath,[root+'.stage-05-b1-reconciliation-children-render-20260924.mjs','--check'],{encoding:'utf8'})),cp=rendered.childProjections,sp=rendered.projections;
const ap=JSON.parse(execFileSync(process.execPath,[root+'.stage-05-b1-reconciliation-render-20260924.mjs','--check'],{encoding:'utf8'})).projections;
const names=['assertCompletedB1ReconciliationChildrenCandidate','assertCompletedB1ReconciliationDigestRowsCandidate','assertCompletedB1ChildDigestRowsCandidate','B1WorkspaceStoredCorruptionCandidate',...cp.map(p=>'B1_CHILD_'+p.name+'_SQL_CANDIDATE'),...sp.map(p=>'B1_CHILD_STATE_'+p.name+'_SQL_CANDIDATE'),...ap.map(p=>'B1_RECONCILIATION_'+p.name+'_SQL_CANDIDATE')];let serial=0;
function rebase(text,file){return text.replace(/from\s+(["'])(\.{1,2}\/[^"']+)\1/g,(_,q,p)=>'from '+JSON.stringify(new URL(p,pathToFileURL(resolve(file))).href)).replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(file)).href));}
async function evaluate(text=source,file=path,exports=names){return import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(rebase(text,file)+'\nexport {'+exports.join(',')+'};',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText+'\n//'+serial++).toString('base64'));}
const api=await evaluate(),rApi=await evaluate(rSource,rPath,['reconciliationCapturePublicationMatchesV12']);
// Reuse only the independently framed test helpers; no prior test registrations execute.
const oraclePath=root+'.stage-05-b1-child-digest-20260924.test.mjs',oracleText=readFileSync(oraclePath,'utf8'),oracleAst=ts.createSourceFile(oraclePath,oracleText,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const oracleFunctions=oracleAst.statements.filter(n=>ts.isFunctionDeclaration(n)&&['independentHash','binaryOrder','digest','rehash','vectors'].includes(n.name?.text)).map(n=>n.getText(oracleAst));assert.equal(oracleFunctions.length,5);
const oracle=await evaluate("import assert from 'node:assert/strict';import {createHash} from 'node:crypto';const ps="+JSON.stringify(cp)+';\n'+oracleFunctions.join('\n'),oraclePath,['independentHash','rehash','vectors']);
function decode(p,row){return Object.fromEntries(p.fields.map(k=>[k,row[k+'_storage']==='text'?Buffer.from(row[k+'_value']).toString('utf8'):row[k+'_value']]));}
function project(p,row){return Object.fromEntries(p.fields.flatMap(k=>{const value=row[k];assert.notEqual(value,undefined,k);return [[k+'_storage',value===null?'null':typeof value==='bigint'?'integer':'text'],[k+'_value',typeof value==='string'?Buffer.from(value):value]];}));}
const projectFamilies=(ps,rows)=>ps.map((p,i)=>rows[i].map(row=>project(p,row)));
function snapshot(h){return {a:ap.map(p=>h.all(api['B1_RECONCILIATION_'+p.name+'_SQL_CANDIDATE']).map(row=>decode(p,row))),c:cp.map(p=>h.all(api['B1_CHILD_'+p.name+'_SQL_CANDIDATE']).map(row=>decode(p,row))),s:sp.map(p=>h.all(api['B1_CHILD_STATE_'+p.name+'_SQL_CANDIDATE']).map(row=>decode(p,row)))};}
const arms=ap[1].fields.slice(9);
function refTarget(s,ref){const kinds={LAZY_STARTUP:[0,'lazy_startup_id','lazy_startup_id'],LAZY_RECOVERY:[1,'recovery_operation_id','lazy_recovery_operation_id'],ROUTE_STARTUP:[2,'route_id','route_startup_route_id'],WORKSPACE_RESTORE:[3,'operation_id','workspace_operation_id'],WORKSPACE_CAPTURE:[3,'operation_id','workspace_operation_id'],PREPARED_CLEANUP_ROUTE:[4,'recovery_operation_id','prepared_cleanup_operation_id'],RESTORE_CRASH_RECOVERY:[6,'restore_recovery_operation_id','restore_crash_recovery_operation_id'],STARTUP_ORPHAN_TOMBSTONE:[7,'orphan_recovery_operation_id','startup_orphan_recovery_operation_id'],FAILED_RECOVERY:[8,'recovery_operation_id','failed_recovery_operation_id']};const [i,column,arm]=kinds[ref.evidence_kind];return s.c[i].find(row=>row[column]===ref[arm]);}
function seal(s,updateChildHashes=true,updateRefHashes=true){
 if(updateChildHashes)oracle.rehash(s.c);
 if(updateRefHashes)for(const ref of s.a[1]){const target=refTarget(s,ref);if(target)ref.child_evidence_digest=target.immutable_input_digest;}
 const rank=['LAZY_STARTUP','LAZY_RECOVERY','ROUTE_STARTUP','WORKSPACE_RESTORE','WORKSPACE_CAPTURE','PREPARED_CLEANUP_ROUTE','RESTORE_CRASH_RECOVERY','STARTUP_ORPHAN_TOMBSTONE','FAILED_RECOVERY'];
 for(const header of s.a[0]){const refs=s.a[1].filter(r=>r.reconciliation_id===header.reconciliation_id).sort((a,b)=>rank.indexOf(a.evidence_kind)-rank.indexOf(b.evidence_kind)||Buffer.compare(Buffer.from(arms.flatMap(k=>a[k]===null?[]:[a[k]]).join('\0')),Buffer.from(arms.flatMap(k=>b[k]===null?[]:[b[k]]).join('\0'))));refs.forEach((ref,i)=>{ref.ordinal=BigInt(i);});header.declared_ref_count=BigInt(refs.length);
  const fields=['reconciliation_id','org_id','agent_id','session_id','previous_reconciliation_id','source_lifecycle_state','source_row_version','target_lifecycle_state','target_row_version','reason_code','declared_ref_count'];const values=fields.map(k=>header[k]);for(const ref of refs)values.push(...['ordinal','evidence_kind','observed_role','observed_state','child_evidence_digest',...arms].map(k=>ref[k]));header.evidence_digest=oracle.independentHash('agent-platform/session-lifecycle-reconciliation/v1',values);
 }return s;
}
function args(s){return [...projectFamilies(ap,s.a),projectFamilies(cp,s.c),projectFamilies(sp,s.s)];}
const check=(s,a=api)=>a.assertCompletedB1ReconciliationChildrenCandidate(...args(s));
function preceding(s){const a=args(s);api.assertCompletedB1ReconciliationDigestRowsCandidate(...a.slice(0,3));api.assertCompletedB1ChildDigestRowsCandidate(...a[3]);}
async function graph(t,driver){const h=await createFailedRecoveryIntentForTestV12(t,driver);t.after(()=>{if('isTransaction'in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();});return h;}
function proofOperands(h){return h.all('SELECT org_id,agent_id,session_id,workspace_version,workspace_manifest_id,publication_mutation_id FROM platform_session_workspace_versions').map(row=>({orgId:row.org_id,agentId:row.agent_id,sessionId:row.session_id,workspaceVersion:row.workspace_version,workspaceManifestId:row.workspace_manifest_id,publicationMutationId:row.publication_mutation_id}));}
const cross=(result,proofs,a=rApi)=>a.reconciliationCapturePublicationMatchesV12(result.sources,result.captures,proofs);
function addRef(s,kind,role,state,arm,id,second){const ref={...s.a[1][0],evidence_kind:kind,observed_role:role,observed_state:state,...Object.fromEntries(arms.map(k=>[k,null])),[arm]:id};if(second)ref[second[0]]=second[1];s.a[1].push(ref);}

test('strict B1/R source shapes and no B1 proof-table rescan, caller reader or current lease replay',()=>{
 assert(source.startsWith(readFileSync(root+'.stage-05-b1-child-digest-draft-20260924.ts','utf8')));
 for(const file of [path,rPath]){const program=ts.createProgram([file],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);}
 const body=readFileSync(root+'.stage-05-b1-reconciliation-children-body-20260924.ts','utf8');assert(!/platform_session_workspace_versions|FROM mutations|lease|Date\.|\.prepare\(|\.exec\(/.test(body));assert(!/SELECT|\.prepare\(|\.exec\(|decode|CREATE/.test(rSource.replace(/\/\/[^\n]*/g,'')));
 assert.equal(sp.reduce((n,p)=>n+p.fields.length,0),23);
 const previousProof=readFileSync(root+'.stage-05-proof-relations-literal-draft-20260920.ts','utf8');const columns=text=>[...text.matchAll(/readonly (\w+):/g)].map(m=>m[1]);assert.deepEqual(columns(rSource.split('interface ReconciliationWorkspaceProofForRV12 {')[1].split('}')[0]),columns(previousProof.split('interface B3WorkspaceProofForRV12 {')[1].split('}')[0]));
});

for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': actual immutable projections with independently rehashed test copies preserve entry/exit/HOT historical references',async t=>{
  const h=await graph(t,driver),original=snapshot(h);assert.throws(()=>check(original),api.B1WorkspaceStoredCorruptionCandidate);const entry=seal(structuredClone(original));assert(cross(check(entry),proofOperands(h)));
  for(const p of sp){const info=h.all('PRAGMA table_xinfo('+p.table+')');for(const [name,type,nullable]of p.layout){const c=info.find(c=>c.name===name);assert.equal(c.type,type);assert.equal(BigInt(c.notnull)===0n,nullable);}}
  h.prepareHot();const before=seal(snapshot(h));assert(cross(check(before),proofOperands(h)));h.db.exec('BEGIN IMMEDIATE');h.completeHot();h.db.exec('COMMIT');const after=seal(snapshot(h));assert.deepEqual(after.a[0],before.a[0]);assert.deepEqual(after.a[1],before.a[1]);assert(cross(check(after),proofOperands(h)));assert.equal(after.s[8][0].state,'COMPLETED');assert.equal(after.a[1].find(r=>r.evidence_kind==='FAILED_RECOVERY').observed_state,'RUNNING');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 });
 test(driver+': rehashed source/version/typed-parent/state lies pass prior predicates but fail the new B1 association',async t=>{
  const h=await graph(t,driver);h.prepareHot();const base=seal(snapshot(h));check(base);
  const changes=[s=>{s.c[1][0].expected_restoring_row_version++;},s=>{s.c[1][0].source_turn_id='wrong-turn';},s=>{s.c[1][0].expected_route_generation++;},s=>{s.c[1][0].expected_batch_id='wrong-batch';},s=>{s.s[0][0].current_recovery_operation_id='wrong-recovery';},s=>{s.c[8][0].expected_previous_reconciliation_id='wrong-predecessor';},s=>{s.c[8][0].source_workspace_version++;},s=>{s.c[8][0].config_version++;},s=>{s.c[8][0].base_image_digest=(s.c[8][0].base_image_digest[0]==='a'?'b':'a').repeat(64);},s=>{s.c[3].find(r=>r.failed_recovery_operation_id!==null).mutation_id='wrong-owner';},s=>{s.s[0][0].state='RECOVERED_SOURCE';},s=>{s.s[4][0].state='RUNNING';},s=>{s.a[1]=s.a[1].filter(r=>r.evidence_kind!=='PREPARED_CLEANUP_ROUTE');}];
  for(const change of changes){const bad=structuredClone(base);change(bad);assert.notDeepEqual(bad,base,String(change));seal(bad);preceding(bad);assert.throws(()=>check(bad),api.B1WorkspaceStoredCorruptionCandidate,String(change));}
  const wrong=structuredClone(base),entryId=base.a[0].find(r=>r.source_lifecycle_state==='RESTORING').reconciliation_id,target=wrong.a[1].find(r=>r.evidence_kind==='ROUTE_STARTUP'&&r.reconciliation_id===entryId),replacement=base.c[2].find(r=>r.failed_recovery_operation_id!==null).route_id;assert.notEqual(target.route_startup_route_id,replacement);target.route_startup_route_id=replacement;seal(wrong);preceding(wrong);assert.throws(()=>check(wrong),api.B1WorkspaceStoredCorruptionCandidate);
 });
}

test('terminal restore-crash/orphan and optional capture arms use actual typed digests and full related set, not caller membership',async t=>{
 const h=await graph(t,'node:sqlite'),base=seal(snapshot(h)),sourceScope=Object.fromEntries(['org_id','agent_id','session_id'].map(k=>[k,base.c[0][0][k]])),route=base.c[0][0].route_id;
 for(const [family,kind,role,state,arm,idKey,stateRow]of [[6,'RESTORE_CRASH_RECOVERY','RECOVERY','COMPLETED:FINISHED','restore_crash_recovery_operation_id','restore_recovery_operation_id',{state:'COMPLETED',terminal_restore_result:'FINISHED'}],[7,'STARTUP_ORPHAN_TOMBSTONE','ORPHAN','ABSENT','startup_orphan_recovery_operation_id','orphan_recovery_operation_id',{state:'ABSENT'}]]){
  const s=structuredClone(base),row={...oracle.vectors()[family][0],...sourceScope,route_id:route},startup=s.c[2].find(r=>r.route_id===route);for(const field of Object.keys(row))if(field in startup)row[field]=startup[field];if(family===6)row.restore_operation_id=base.c[0][0].workspace_restore_operation_id;
  s.c[family].push(row);s.s[family].push({[idKey]:row[idKey],...stateRow});seal(s);preceding(s);assert.throws(()=>check(s),api.B1WorkspaceStoredCorruptionCandidate);addRef(s,kind,role,state,arm,row[idKey]);seal(s);check(s);
  const wrong=structuredClone(s);wrong.c[family][0].generation++;seal(wrong);preceding(wrong);assert.throws(()=>check(wrong),api.B1WorkspaceStoredCorruptionCandidate);
  s.a[1].find(r=>r.evidence_kind===kind).child_evidence_digest='f'.repeat(64);seal(s,false,false);preceding(s);assert.throws(()=>check(s),api.B1WorkspaceStoredCorruptionCandidate);
 }
 const capture=structuredClone(base),op={...base.c[3][0],operation_id:'capture-test',mutation_id:'capture-publisher',kind:'CAPTURE'};capture.c[3].push(op);capture.s[3].push({operation_id:op.operation_id,state:'SUCCEEDED'});addRef(capture,'WORKSPACE_CAPTURE','CAPTURE','SUCCEEDED','workspace_operation_id',op.operation_id);seal(capture);const result=check(capture);assert.equal(cross(result,proofOperands(h)),false,'genesis did not publish this otherwise matching capture');
});
test('state observations are exact identity sets, not caller omitted terminal checks',async t=>{
 const h=await graph(t,'node:sqlite'),base=seal(snapshot(h));for(let i=0;i<sp.length;i++){if(!base.s[i].length)continue;for(const damage of [s=>s.s[i].pop(),s=>s.s[i].push({...s.s[i][0]}),s=>{s.s[i][0][sp[i].fields[0]]='unknown';}]){const s=structuredClone(base);damage(s);assert.throws(()=>check(s),api.B1WorkspaceStoredCorruptionCandidate);}}
 const projected=args(base);projected[4][0][0].state_storage='blob';assert.throws(()=>api.assertCompletedB1ReconciliationChildrenCandidate(...projected),api.B1WorkspaceStoredCorruptionCandidate);
});
test('every actual native ref rejects a forged child digest even after independently resealing its aggregate',async t=>{
 const h=await graph(t,'node:sqlite');h.prepareHot();const base=seal(snapshot(h));for(let i=0;i<base.a[1].length;i++){const s=structuredClone(base);s.a[1][i].child_evidence_digest='f'.repeat(64);seal(s,false,false);preceding(s);assert.throws(()=>check(s),api.B1WorkspaceStoredCorruptionCandidate);}
});
test('all native family traversal orders are irrelevant to typed expected-set and final R proof selection',async t=>{
 const h=await graph(t,'node:sqlite');h.prepareHot();const s=seal(snapshot(h));const expected=check(s);for(const family of [...s.a,...s.c,...s.s])family.reverse();const result=check(s);assert.deepEqual(result.sources.slice().sort((a,b)=>a.reconciliationId.localeCompare(b.reconciliationId)),expected.sources.slice().sort((a,b)=>a.reconciliationId.localeCompare(b.reconciliationId)));assert(cross(result,proofOperands(h).reverse()));
});

function rVectors(){const S={orgId:'org',agentId:'agent',sessionId:'session'},source={...S,reconciliationId:'boundary',workspaceVersion:7n,workspaceManifestId:'manifest',captureOperationId:'capture'},capture={...S,operationId:'capture',mutationId:'publisher'},proof={...S,workspaceVersion:7n,workspaceManifestId:'manifest',publicationMutationId:'publisher'};return [[source],[capture],[proof]];}
test('R exact published capture positive, genuine noncapture publication and genesis need no peer reader',()=>{
 const v=rVectors();assert(rApi.reconciliationCapturePublicationMatchesV12(...v));v[2].push({...v[2][0],workspaceVersion:8n,publicationMutationId:'future-publisher'});assert(rApi.reconciliationCapturePublicationMatchesV12(...v));v[2][0].publicationMutationId='noncapture-publisher';v[0][0].captureOperationId=null;assert(rApi.reconciliationCapturePublicationMatchesV12(...v));v[0][0].workspaceVersion=0n;v[0][0].workspaceManifestId=null;v[2]=[{...v[2][0],workspaceVersion:0n,workspaceManifestId:null,publicationMutationId:null}];assert(rApi.reconciliationCapturePublicationMatchesV12(...v));
});
test('R rejects missing/extra capture, wrong publication/manifest/version/Agent and duplicated facts',()=>{
 for(const damage of [v=>{v[0][0].captureOperationId=null;},v=>{v[0][0].captureOperationId='foreign';},v=>{v[0][0].workspaceVersion=8n;},v=>{v[0][0].workspaceManifestId='old';},v=>{v[2][0].publicationMutationId='noncapture';},v=>{v[1][0].agentId='other';},v=>v[1].pop(),v=>v[2].pop(),v=>v[0].push({...v[0][0]}),v=>v[1].push({...v[1][0]}),v=>v[2].push({...v[2][0]})]){const v=rVectors();damage(v);assert.equal(rApi.reconciliationCapturePublicationMatchesV12(...v),false);}
 const v=rVectors();v[0].push({...v[0][0],reconciliationId:'other-boundary',sessionId:'other'});v[2].push({...v[2][0],sessionId:'other'});assert.equal(rApi.reconciliationCapturePublicationMatchesV12(...v),false);
});

test('executed B1 association omission mutants expose expected-set, digest, historical-state and source-link failures',async t=>{
 const h=await graph(t,'node:sqlite'),base=seal(snapshot(h));
 for(const [from,to,damage]of [
  ['if(actual.size!==expected.size)b1WorkspaceCorrupt();','/* missing-set mutant */',s=>{s.a[1]=s.a[1].filter(r=>r.evidence_kind!=='PREPARED_CLEANUP_ROUTE');}],
  ['target.digest!==b1WorkspaceDigest(ref,\'child_evidence_digest\')||','',s=>{s.a[1][0].child_evidence_digest='f'.repeat(64);}],
  ['||target.state!==b1WorkspaceText(ref,\'observed_state\')','',s=>{s.s[0][0].state='RECOVERED_SOURCE';}],
  ['owner.source_turn_id!==source.turn_id||','',s=>{s.c[1][0].source_turn_id='wrong-turn';}],
 ]){
  assert.equal(source.split(from).length,2);const mutant=await evaluate(source.replace(from,to)),s=structuredClone(base);damage(s);
  seal(s,true,!from.startsWith('target.digest'));
  preceding(s);assert.throws(()=>check(s),api.B1WorkspaceStoredCorruptionCandidate);check(s,mutant);
 }
});
test('executed R mutants expose missing capture and independently selected source proof',async()=>{
 for(const [from,to,damage]of [['if(source.captureOperationId!==(capture?.operationId??null))return false;','/* omitted match */',v=>{v[0][0].captureOperationId=null;}],['||proof.workspaceManifestId!==source.workspaceManifestId','',v=>{v[0][0].workspaceManifestId='old';}]]){assert.equal(rSource.split(from).length,2);const mutant=await evaluate(rSource.replace(from,to),rPath,['reconciliationCapturePublicationMatchesV12']),v=rVectors();damage(v);assert.equal(rApi.reconciliationCapturePublicationMatchesV12(...v),false);assert.equal(mutant.reconciliationCapturePublicationMatchesV12(...v),true);}
});
