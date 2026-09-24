import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {createCanonicalBindingV4,deploymentBindingV4ProductSetDigest} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
import {createALocalDatabasePublicationPort} from '../../skeleton/runtime/src/deployment-binding-v4-authority.ts';
const root='docs/research/',path=root+'.stage-05-a-binding-draft-20260922.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
let serial=0;
async function evaluate(text=source){
 for(const file of ['platform/canonical-final-v12-model-profile.ts','deployment-binding-v4.ts'])text=text.replace("'../../skeleton/runtime/src/"+file+"'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/'+file)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 const extra=text.includes('const A_RESTORE_SQL_CANDIDATE=')?'\nexport {A_MODEL_SQL_CANDIDATE,A_RESTORE_SQL_CANDIDATE,assertCompletedASingletonModelRowsCandidate,assertCompletedARestoreRowsCandidate};':'';
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {A_STATE_SQL_CANDIDATE,A_BINDING_SQL_CANDIDATE,A_MEMBER_SQL_CANDIDATE,A_BINDING_KEYS_CANDIDATE,A_MEMBER_KEYS_CANDIDATE,AStoredCorruptionCandidate,assertCompletedABindingRowsCandidate,aBindingNamesCandidate};'+extra+'\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t,driver='better-sqlite3'){
 const h=await createRealSessionGraphV12(t,driver,1,2);t.after(()=>{if(driver==='better-sqlite3'?h.db.open:h.db.isOpen){if(driver==='better-sqlite3'?h.db.inTransaction:h.db.isTransaction)h.db.exec('ROLLBACK');h.db.close();}});
 const port=createALocalDatabasePublicationPort({exec(sql){h.db.exec(sql);},close(){h.db.close();},prepare(sql){const q=h.db.prepare(sql);return {run(...v){return q.run(...v);},get(...v){return q.get(...v);},all(...v){return q.all(...v);}};}});
 const members=h.sessions.map(({S,C},i)=>({...S,agent_key:'agent',session_key:'session-'+i,slot_id:'slot-'+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),configuration_digest:'sha256:'+C.configuration_digest,resolved_bundle_digest:'sha256:'+C.resolved_bundle_digest,daemon_port:4100+i,web_port:5100+i}));
 let pointer={bindingId:null,bindingDigest:null,publicationEpoch:null};
 return {...h,members,publish(owner='a'){
  const binding=createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:owner.repeat(32),scope_id:owner.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
  pointer=port.beginBindingPublication({binding,expectedPointer:pointer,attribution:{servicePrincipalId:h.c.servicePrincipalId,traceId:'seed',reason:'binding-test'}}).activePointer;assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);return binding;
 }};
}
function read(h,sql){const s=h.db.prepare(sql);if('safeIntegers'in s)s.safeIntegers(true);else s.setReadBigInts(true);return s.all();}
function rows(h){return [read(h,api.A_STATE_SQL_CANDIDATE),read(h,api.A_BINDING_SQL_CANDIDATE),read(h,api.A_MEMBER_SQL_CANDIDATE)];}
function check(r,a=api){return a.assertCompletedABindingRowsCandidate(...r);}
function change(r,table,index,column,value,kind){const copy=r.map(rs=>rs.map(row=>({...row})));copy[table][index][column+'_value']=value;if(kind!==undefined)copy[table][index][column+'_storage']=kind;return copy;}
function nativeFault(h,action){
 h.db.exec('PRAGMA foreign_keys=OFF; SAVEPOINT a_binding_fault');
 try{
  for(const r of h.all("SELECT name FROM sqlite_schema WHERE type='trigger' AND tbl_name IN ('platform_authority_state','fleet_deployment_bindings','fleet_deployment_binding_members')"))h.db.exec('DROP TRIGGER "'+r.name+'"');
  h.db.exec('PRAGMA ignore_check_constraints=ON');action();
 }finally{h.db.exec('ROLLBACK TO a_binding_fault; RELEASE a_binding_fault; PRAGMA ignore_check_constraints=OFF; PRAGMA foreign_keys=ON');}
}
test('exact singleton prefix, fixed complete 18/18 projections and strict source/types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-binding-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-a-singleton-draft-20260922.ts','utf8')));
 assert.equal(api.A_BINDING_KEYS_CANDIDATE.length,36);assert.equal(api.A_MEMBER_KEYS_CANDIDATE.length,36);
 for(const sql of [api.A_BINDING_SQL_CANDIDATE,api.A_MEMBER_SQL_CANDIDATE])assert(!/\bWHERE\b|\bLIMIT\b|\bJOIN\b|\bCOUNT\b/.test(sql));
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!sf.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 assert(!/\.exec\(|\.prepare\(|\.run\(|\.close\(|process\.env|createHash/.test(source));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('complete generated successor composes all three private A predicates on one actual restored binding graph',async t=>{
 const h=await graph(t),a=await evaluate(readFileSync(root+'.stage-05-a-restore-draft-20260922.ts','utf8'));
 h.publish();h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',h.c.servicePrincipalId,'restore','test','/backup','/target','/fleet','sha256:'+'a'.repeat(64),'sha256:'+'b'.repeat(64),1,2,0);h.publish('b');
 h.db.exec('BEGIN');try{
  const state=read(h,a.A_STATE_SQL_CANDIDATE);
  a.assertCompletedASingletonModelRowsCandidate(state,read(h,a.A_MODEL_SQL_CANDIDATE));
  a.assertCompletedABindingRowsCandidate(state,read(h,a.A_BINDING_SQL_CANDIDATE),read(h,a.A_MEMBER_SQL_CANDIDATE));
  a.assertCompletedARestoreRowsCandidate(state,read(h,a.A_RESTORE_SQL_CANDIDATE));
  assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 }finally{h.db.exec('ROLLBACK');}
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': empty then two retained real bindings reconstruct both Sessions, with zero reader mutation',async t=>{
  const h=await graph(t,driver);check(rows(h));h.publish();check(rows(h));h.publish('b');const before=rows(h);assert.equal(before[1].length,2);assert.equal(before[2].length,4);check(before);assert.deepEqual(rows(h),before);
 });
 test(driver+': old non-active parent canonical corruption remains visible despite clean FKs',async t=>{
  const h=await graph(t,driver),old=h.publish();h.publish('b');
  nativeFault(h,()=>{h.db.prepare('UPDATE fleet_deployment_bindings SET canonical_payload_bytes=? WHERE binding_id=?').run(Buffer.concat([old.payloadBytes,Buffer.from(' ')]),old.bindingId);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.prepare('UPDATE fleet_deployment_bindings SET canonical_envelope_bytes=? WHERE binding_id=?').run(Buffer.concat([old.envelopeBytes,Buffer.from(' ')]),old.bindingId);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': FK-clean normalized member and asset bytes cannot diverge from canonical content',async t=>{
  const h=await graph(t,driver);h.publish();
  nativeFault(h,()=>{h.db.exec('UPDATE fleet_deployment_binding_members SET daemon_port=65000 WHERE member_ordinal=0');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec("UPDATE fleet_deployment_binding_members SET assets_canonical_bytes=CAST('[ ]' AS BLOB) WHERE member_ordinal=1");assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': missing members and no-reactivation/counter failures are not FK completeness',async t=>{
  const h=await graph(t,driver),old=h.publish();h.publish('b');
  nativeFault(h,()=>{h.db.exec('DELETE FROM fleet_deployment_binding_members WHERE publication_epoch=1 AND member_ordinal=1');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec('UPDATE platform_authority_state SET next_binding_publication_epoch=9');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.prepare('UPDATE platform_authority_state SET active_binding_id=?,active_binding_digest=?,active_binding_publication_epoch=1').run(old.bindingId,old.bindingDigest);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': historical creator epoch is retained after real restore, not forced equal to current',async t=>{
  const h=await graph(t,driver);h.publish();
  h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',h.c.servicePrincipalId,'restore','test','/backup','/target','/fleet','sha256:'+'a'.repeat(64),'sha256:'+'b'.repeat(64),1,2,0);
  assert.equal(rows(h)[0][0].deployment_epoch_value,2n);check(rows(h));h.publish('b');check(rows(h));
  assert.deepEqual(rows(h)[1].map(r=>r.created_deployment_epoch_value),[1n,2n]);
 });
}
test('every native parent/member column is required and canonical duplicate values are checked',async t=>{
 const h=await graph(t);h.publish();const r=rows(h);
 for(const table of [1,2])for(const key of Object.keys(r[table][0]).filter(k=>k.endsWith('_storage'))){const c=key.slice(0,-8);assert.throws(()=>check(change(r,table,0,c,null,'null')),api.AStoredCorruptionCandidate,c);}
 const parent=['binding_id','scope_id','fleet_owner','binding_digest','configured_image_reference','full_image_identity','immutable_product_set_digest'];
 for(const c of parent){const bytes=Buffer.from(r[1][0][c+'_value']);bytes[bytes.length-1]=bytes.at(-1)===97?98:97;assert.throws(()=>check(change(r,1,0,c,bytes)),api.AStoredCorruptionCandidate,c);}
 for(const c of ['document_version','declared_member_count'])assert.throws(()=>check(change(r,1,0,c,r[1][0][c+'_value']+1n)),api.AStoredCorruptionCandidate,c);
 for(const c of ['binding_digest','org_id','agent_id','agent_key','session_id','session_key','slot_id','configuration_digest','resolved_bundle_digest']){const bytes=Buffer.from(r[2][0][c+'_value']);bytes[bytes.length-1]=bytes.at(-1)===97?98:97;assert.throws(()=>check(change(r,2,0,c,bytes)),api.AStoredCorruptionCandidate,c);}
 for(const c of ['publication_epoch','member_ordinal','slot_ordinal','config_version','daemon_port','web_port','asset_count'])assert.throws(()=>check(change(r,2,0,c,r[2][0][c+'_value']+1n)),api.AStoredCorruptionCandidate,c);
});
test('bidirectional member coverage rejects orphan/extra/duplicate/swapped Session rows and tolerates physical iteration order',async t=>{
 const h=await graph(t);h.publish();const r=rows(h);
 assert.throws(()=>check([r[0],r[1],[]]),api.AStoredCorruptionCandidate);
 assert.throws(()=>check([r[0],r[1],[...r[2],r[2][0]]]),api.AStoredCorruptionCandidate);
 assert.throws(()=>check(change(r,2,0,'binding_id',Buffer.from('bdg_'+'f'.repeat(64)))),api.AStoredCorruptionCandidate);
 assert.throws(()=>check(change(r,2,0,'session_id',r[2][1].session_id_value)),api.AStoredCorruptionCandidate);
 check([r[0],r[1],[...r[2]].reverse()]);
});
test('all retained epoch order/gaps, storage ids and current pointer/count are independently checked',async t=>{
 const h=await graph(t);h.publish();h.publish('b');const r=rows(h);
 for(const [table,index,c,v]of [[1,0,'rowid',0n],[1,1,'rowid',r[1][0].rowid_value],[1,0,'publication_epoch',2n],[1,1,'publication_epoch',3n],[1,0,'created_deployment_epoch',2n],[1,0,'created_at_ms',-1n],[0,0,'next_binding_publication_epoch',4n],[0,0,'active_binding_publication_epoch',1n]])assert.throws(()=>check(change(r,table,index,c,v)),api.AStoredCorruptionCandidate,c);
 assert.throws(()=>check([r[0],[...r[1]].reverse(),r[2]]),api.AStoredCorruptionCandidate);
 assert.throws(()=>check(change(r,1,0,'publication_epoch',Number.MAX_SAFE_INTEGER)),/lossless/);
 const empty=rows(await graph(t));assert.throws(()=>check(change(empty,0,0,'next_binding_publication_epoch',2n)),api.AStoredCorruptionCandidate);
});
test('attribution stays in its non-Registry domain and is not a new service parent reader',async t=>{
 const h=await graph(t);h.publish();const r=rows(h);
 for(const c of ['created_by_service_principal_id','created_trace_id','created_reason']){
  check(change(r,1,0,c,Buffer.from('\uFEFFseed')));
  for(const bytes of [Buffer.alloc(0),Buffer.from([0xc3,0x28]),Buffer.from('a\0b'),Buffer.alloc(1025,97)])assert.throws(()=>check(change(r,1,0,c,bytes)),api.AStoredCorruptionCandidate);
 }
 nativeFault(h,()=>{h.db.exec("UPDATE fleet_deployment_bindings SET created_by_service_principal_id='absent-service'");check(rows(h));assert(h.all('PRAGMA foreign_key_check').some(r=>r.table==='fleet_deployment_bindings'));});
});
test('Agent-key bijection and within-Agent Session-key uniqueness are additional owner checks on canonical content',async t=>{
 const h=await graph(t);
 const binding=members=>createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:'a'.repeat(32),scope_id:'a'.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
 api.aBindingNamesCandidate(binding(h.members));
 const oneAgentTwoKeys=h.members.map((m,i)=>({...m,agent_key:i?'different':'agent'}));
 const twoAgentsOneKey=h.members.map((m,i)=>({...m,agent_id:i?'agt_'+'Z'.repeat(22):m.agent_id}));
 const duplicateSessionKey=h.members.map(m=>({...m,session_key:'same'}));
 for(const members of [oneAgentTwoKeys,twoAgentsOneKey,duplicateSessionKey])assert.throws(()=>api.aBindingNamesCandidate(binding(members)),api.AStoredCorruptionCandidate);
 const independent=h.members.map((m,i)=>({...m,agent_id:i?'agt_'+'Z'.repeat(22):m.agent_id,agent_key:'agent-'+i,session_key:'same'}));api.aBindingNamesCandidate(binding(independent));
});
test('unexpected codec exceptions, native projection faults and bytes cannot be laundered into stored corruption',async t=>{
 const h=await graph(t);h.publish();const r=rows(h);
 const bad=await evaluate(source.replace('canonical=parseCanonicalBindingV4Envelope(retained);','throw undefined;'));
 assert.throws(()=>check(r,bad),e=>e===undefined);
 let traps=0;const proxy=new Proxy(r[1][0],{get(){traps++;throw 1;},ownKeys(){traps++;throw 2;}});assert.throws(()=>check([r[0],[proxy],r[2]]),/native row/);assert.equal(traps,0);
 const getter={...r[2][0]};Object.defineProperty(getter,'assets_canonical_bytes_value',{enumerable:true,get(){traps++;throw 3;}});assert.throws(()=>check([r[0],r[1],[getter,...r[2].slice(1)]]),/accessor/);assert.equal(traps,0);
});
test('executed omission mutants expose required payload/member/coverage/history/pointer predicates',async t=>{
 const h=await graph(t);h.publish();h.publish('b');const r=rows(h);
 const cases=[
  ["aEqualBytesCandidate(row,'canonical_payload_bytes',canonical.payloadBytes,8*1024*1024);",change(r,1,0,'canonical_payload_bytes',Buffer.from('bad'))],
  ["aEqualTextCandidate(row,'full_image_identity',payload.full_image_identity);",change(r,1,0,'full_image_identity',Buffer.from('sha256:'+'f'.repeat(64)))],
  ["aEqualIntegerCandidate(row,'daemon_port',BigInt(member.daemon_port));",change(r,2,0,'daemon_port',65535n)],
  ["aEqualBytesCandidate(row,'assets_canonical_bytes',Buffer.from(JSON.stringify(member.assets),'utf8'),8*1024*1024);",change(r,2,0,'assets_canonical_bytes',Buffer.from('[ ]'))],
  ['for(const record of bindings.values())if(record.seen.size!==record.canonical.payload.product_members.length)aCorruptCandidate();',[r[0],r[1],r[2].slice(1)]],
  ["if(aIntegerCandidate(state,'next_binding_publication_epoch',1n)!==nextEpoch)aCorruptCandidate();",change(r,0,0,'next_binding_publication_epoch',8n)],
  ["aEqualIntegerCandidate(state,'active_binding_publication_epoch',last.epoch);",change(r,0,0,'active_binding_publication_epoch',1n)],
 ];
 for(const [needle,damaged]of cases){assert.equal(source.split(needle).length,2);assert.throws(()=>check(damaged),api.AStoredCorruptionCandidate);assert.equal(check(damaged,await evaluate(source.replace(needle,';'))),undefined);}
});
