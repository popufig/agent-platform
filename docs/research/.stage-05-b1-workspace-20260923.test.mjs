import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';import {resolve} from 'node:path';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {createFleetCaptureGraphV12} from '../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts';
const root='docs/research/',path=root+'.stage-05-b1-workspace-draft-20260923.ts',source=readFileSync(path,'utf8'),ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
let serial=0;async function evaluate(text=source){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {assertCompletedB1WorkspaceRowsCandidate,assertB1SessionAllocatorCoverageCandidate,B1SessionAllocatorGapCandidate,B1WorkspaceStoredCorruptionCandidate,B1_WORKSPACE_ALLOCATOR_SQL_CANDIDATE,B1_WORKSPACE_CANDIDATE_SQL_CANDIDATE,B1_WORKSPACE_ALLOCATOR_KEYS_CANDIDATE,B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE,B1_SESSION_ALLOCATOR_GAPS_SQL};\n// '+serial++).toString('base64'));}
const api=await evaluate();
async function fixture(t,driver='better-sqlite3',capture=true){const h=await (capture?createFleetCaptureGraphV12(t,driver):createRealSessionGraphV12(t,driver,1,2));t.after(()=>h.db.close());return {...h,snapshot:()=>({allocators:h.all(api.B1_WORKSPACE_ALLOCATOR_SQL_CANDIDATE),candidates:h.all(api.B1_WORKSPACE_CANDIDATE_SQL_CANDIDATE)})};}
const check=(s,a=api)=>a.assertCompletedB1WorkspaceRowsCandidate(s.allocators,s.candidates);
const clone=s=>({allocators:s.allocators.map(r=>({...r})),candidates:s.candidates.map(r=>({...r}))});
function set(row,key,value){row[key+'_storage']=value===null?'null':typeof value==='bigint'?'integer':typeof value==='string'?'text':'blob';row[key+'_value']=typeof value==='string'?Buffer.from(value):value;}
const text=(row,key)=>Buffer.from(row[key+'_value']).toString('utf8');
function objectKey(row){return ['org',Buffer.from(row.org_id_value).toString('hex'),'agent',Buffer.from(row.agent_id_value).toString('hex'),'session',Buffer.from(row.session_id_value).toString('hex'),'manifest-generation',row.manifest_generation_value.toString(),text(row,'bundle_digest')].join('/');}
function state(row,name){set(row,'state',name);for(const k of ['claim_secret_hash','claim_expires_at_ms','deletion_secret_hash','deletion_claim_expires_at_ms','ready_at_ms','orphaned_at_ms','deleting_at_ms','deleted_at_ms'])set(row,k,null);const time=row.created_at_ms_value;
 if(name==='BUILDING'){set(row,'claim_secret_hash',Buffer.alloc(32,1));set(row,'claim_expires_at_ms',time+1n);}if(name==='READY')set(row,'ready_at_ms',time);if(['ORPHANED','DELETING','DELETED'].includes(name))set(row,'orphaned_at_ms',time);if(['DELETING','DELETED'].includes(name))set(row,'deleting_at_ms',time);if(name==='DELETED')set(row,'deleted_at_ms',time);if(name==='DELETING'){set(row,'deletion_secret_hash',Buffer.alloc(32,2));set(row,'deletion_claim_expires_at_ms',time+1n);}set(row,'recoverable_manifest_generation',['BUILDING','READY'].includes(name)?row.manifest_generation_value:null);
}
test('frozen field inventories, complete fixed SQL and retained coverage source; strict private source/types/render',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs',root+'.stage-05-b1-workspace-render-20260923.mjs','--check'],{encoding:'utf8'}));assert.deepEqual(r.projections.map(x=>x.fields.length),[5,34]);assert.equal(api.B1_WORKSPACE_ALLOCATOR_KEYS_CANDIDATE.length,10);assert.equal(api.B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE.length,68);assert(source.startsWith(readFileSync(root+'.stage-05-pse-coverage-draft-20260921.ts','utf8')));
 for(const sql of [api.B1_WORKSPACE_ALLOCATOR_SQL_CANDIDATE,api.B1_WORKSPACE_CANDIDATE_SQL_CANDIDATE]){assert(!/\bWHERE\b|\bJOIN\b|\bLIMIT\b|\bSELECT \*/.test(sql));assert(sql.includes('FROM main.platform_workspace_'));}
 assert(!/export |node:fs|node:path|node:sqlite|better-sqlite3|Date\.now|process\.env|\.prepare\(|\.exec\(/.test(source));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': actual two-Session genesis allocators at one, no candidates and complete coverage pass',async t=>{const h=await fixture(t,driver,false),s=h.snapshot();assert.equal(s.allocators.length,2);assert.equal(s.candidates.length,0);check(s);api.assertB1SessionAllocatorCoverageCandidate(h.all(api.B1_SESSION_ALLOCATOR_GAPS_SQL));assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);});
 test(driver+': actual capture parents and each native retained candidate phase pass local assertions',async t=>{
  const h=await fixture(t,driver),s=h.snapshot();assert.equal(s.candidates.length,1);assert.equal(s.allocators.find(r=>Buffer.from(r.session_id_value).equals(Buffer.from(s.candidates[0].session_id_value))).next_manifest_generation_value,2n);check(s);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
  for(const [name,sql]of [['READY',"state='READY',claim_secret_hash=NULL,claim_expires_at_ms=NULL,ready_at_ms=created_at_ms"],['ORPHANED',"state='ORPHANED',orphaned_at_ms=created_at_ms"],['DELETING',"state='DELETING',deleting_at_ms=orphaned_at_ms,deletion_secret_hash=zeroblob(32),deletion_claim_expires_at_ms=orphaned_at_ms+1"],['DELETED',"state='DELETED',deleted_at_ms=deleting_at_ms,deletion_secret_hash=NULL,deletion_claim_expires_at_ms=NULL"]]){h.db.exec('UPDATE platform_workspace_manifest_candidates SET '+sql);const current=h.snapshot();assert.equal(text(current.candidates[0],'state'),name);check(current);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);}
 });
 test(driver+': positive counter drift has clean FK/quick/schema but local retained-history check rejects',async t=>{
  const h=await fixture(t,driver),schema=h.all("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name"),trigger=h.all("SELECT sql FROM sqlite_schema WHERE name='platform_workspace_generation_allocator_monotonic'")[0].sql;
  h.db.exec('SAVEPOINT damage; DROP TRIGGER platform_workspace_generation_allocator_monotonic');try{h.db.exec('UPDATE platform_workspace_generation_allocators SET next_manifest_generation=next_manifest_generation+1');h.db.exec(trigger);assert.deepEqual(h.all("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name"),schema);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);assert.throws(()=>check(h.snapshot()),api.B1WorkspaceStoredCorruptionCandidate);}finally{h.db.exec('ROLLBACK TO damage; RELEASE damage');}check(h.snapshot());
 });
}
test('every native column storage coordinate is observed, including nullable/generated values',async t=>{
 const s=(await fixture(t)).snapshot();for(const [table,keys]of [['allocators',api.B1_WORKSPACE_ALLOCATOR_KEYS_CANDIDATE],['candidates',api.B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE]])for(const key of keys.filter(k=>k.endsWith('_storage'))){const bad=clone(s);bad[table][0][key]='real';bad[table][0][key.replace('_storage','_value')]=1.5;assert.throws(()=>check(bad),api.B1WorkspaceStoredCorruptionCandidate,key);}
});
test('native projection accessors/proxies/order and lossy integer observations reject without supplied work',async t=>{
 const s=(await fixture(t)).snapshot();let calls=0;const bad=clone(s);Object.defineProperty(bad.candidates[0],'state_value',{enumerable:true,get(){calls++;throw 1;}});assert.throws(()=>check(bad),/accessor/);const proxy=clone(s);proxy.candidates[0]=new Proxy(proxy.candidates[0],{get(){calls++;throw 2;},ownKeys(){calls++;throw 3;}});assert.throws(()=>check(proxy),/native row/);assert.equal(calls,0);
 const missing=clone(s);delete missing.candidates[0].state_storage;assert.throws(()=>check(missing),/columns/);const reordered=clone(s);reordered.candidates[0]=Object.fromEntries(Object.entries(reordered.candidates[0]).reverse());assert.throws(()=>check(reordered),/columns/);
 for(const value of [1,Number.MAX_SAFE_INTEGER+1,1n<<63n,-(1n<<63n)-1n]){const b=clone(s);b.allocators[0].next_manifest_generation_value=value;assert.throws(()=>check(b),/lossless signed-64/);}
});
test('raw malformed text, unsupported BLOB backing, bounds and bare digests cannot be normalized into success',async t=>{
 const s=(await fixture(t)).snapshot();for(const bytes of [Buffer.from([0xff]),Buffer.from('x\0y'),Buffer.alloc(1025,65),Buffer.alloc(0)]){const b=clone(s);b.candidates[0].manifest_id_value=bytes;assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
 for(const value of [new Uint8Array(new SharedArrayBuffer(32)),new Uint8Array(new ArrayBuffer(32,{maxByteLength:64})),new Proxy(Buffer.alloc(32),{})]){const b=clone(s);b.candidates[0].claim_secret_hash_value=value;assert.throws(()=>check(b),TypeError);}
 for(const [column,value]of [['bundle_digest','sha256:'+'a'.repeat(64)],['configuration_digest','A'.repeat(64)],['resolved_bundle_digest','a'.repeat(63)],['base_image_digest','g'.repeat(64)]]){const b=clone(s);set(b.candidates[0],column,value);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
});
test('complete retained generation count, independent exact Session key and every uniqueness identity are required',async t=>{
 const s=(await fixture(t)).snapshot();for(const change of [b=>{b.allocators=[];},b=>{b.candidates=[];},b=>{b.candidates.push({...b.candidates[0]});},b=>{b.allocators.push({...b.allocators[0]});},b=>{set(b.candidates[0],'session_id','foreign');},b=>{b.allocators[0].next_manifest_generation_value=3n;},b=>{b.candidates[0].manifest_generation_value=2n;}]){const b=clone(s);change(b);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
 const multi=clone(s);multi.allocators[0].next_manifest_generation_value=3n;const second={...multi.candidates[0]};set(second,'manifest_generation',2n);set(second,'recoverable_manifest_generation',2n);set(second,'manifest_id','second');set(second,'mutation_id','second-m');set(second,'capture_operation_id','second-c');set(second,'object_key',objectKey(second));multi.candidates.push(second);check(multi);multi.candidates.reverse();check(multi);
 for(const key of ['manifest_id','mutation_id','capture_operation_id','object_key']){const b=clone(multi);b.candidates[0][key+'_value']=b.candidates[1][key+'_value'];assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate,key);}
});
test('object key encodes exact bytes/scope/generation/digest and all route snapshot null combinations are checked',async t=>{
 const s=(await fixture(t)).snapshot();for(const object of [text(s.candidates[0],'object_key').toUpperCase(),text(s.candidates[0],'object_key').replace('/manifest-generation/1/','/manifest-generation/01/'),'foreign']){const b=clone(s);set(b.candidates[0],'object_key',object);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
 for(let mask=0;mask<16;mask++){const b=clone(s);for(const [i,key]of ['route_id','route_generation','sandbox_instance_id','route_deployment_epoch'].entries())if(mask&(1<<i))set(b.candidates[0],key,null);if(mask===0||mask===15)check(b);else assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
});
test('phase/secret/timestamp/generated-column coupling accepts retained expiry but rejects each damaged branch',async t=>{
 const s=(await fixture(t)).snapshot();for(const name of ['BUILDING','READY','ORPHANED','DELETING','DELETED']){const base=clone(s);state(base.candidates[0],name);check(base);const bads=[['recoverable_manifest_generation',name==='BUILDING'||name==='READY'?null:1n],['created_at_ms',-1n]];
  if(name==='BUILDING')bads.push(['claim_secret_hash',null],['claim_secret_hash',Buffer.alloc(31)],['claim_expires_at_ms',base.candidates[0].created_at_ms_value],['ready_at_ms',0n]);
  else bads.push(['claim_secret_hash',Buffer.alloc(32)],['claim_expires_at_ms',0n]);
  if(name==='READY')bads.push(['ready_at_ms',null],['orphaned_at_ms',base.candidates[0].created_at_ms_value]);
  if(['ORPHANED','DELETING','DELETED'].includes(name))bads.push(['orphaned_at_ms',null]);
  if(name==='ORPHANED')bads.push(['deleting_at_ms',base.candidates[0].created_at_ms_value]);
  if(name==='DELETING')bads.push(['deletion_secret_hash',null],['deletion_claim_expires_at_ms',base.candidates[0].created_at_ms_value],['deleted_at_ms',base.candidates[0].created_at_ms_value]);
  else bads.push(['deletion_secret_hash',Buffer.alloc(32)],['deletion_claim_expires_at_ms',0n]);
  if(name==='DELETED')bads.push(['deleted_at_ms',null]);
  for(const [key,value]of bads){const b=clone(base);set(b.candidates[0],key,value);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate,name+'.'+key);}
 }
 const expired=clone(s);set(expired.candidates[0],'created_at_ms',0n);set(expired.candidates[0],'claim_expires_at_ms',1n);check(expired);
});
test('integer domains remain lossless and cardinality limits compose without inventing manifest/proof semantics',async t=>{
 const s=(await fixture(t)).snapshot();for(const [key,value]of [['manifest_generation',9223372036854775807n],['deployment_epoch',0n],['config_version',0n],['base_workspace_version',-1n],['bundle_byte_size',1073741825n],['file_count',1000001n],['directory_count',-1n]]){const b=clone(s);set(b.candidates[0],key,value);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
 const b=clone(s);set(b.candidates[0],'file_count',600000n);set(b.candidates[0],'directory_count',400001n);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);set(b.candidates[0],'directory_count',400000n);check(b);
 const historical=clone(s);set(historical.candidates[0],'base_workspace_version',9007199254740993n);check(historical); // Pure local shape is not cross-owner proof correspondence.
});
test('five executed mutants expose missing density, object bytes, route tuple, BUILDING phase and generated predicate',async t=>{
 const s=(await fixture(t)).snapshot();
 const density='for(const owner of allocators.values())if(BigInt(owner.generations.size)!==owner.next-1n)b1WorkspaceCorrupt();',noDensity=await evaluate(source.replace(density,'')),a=clone(s);a.allocators[0].next_manifest_generation_value=3n;check(a,noDensity);
 const object="if(object!=='org/'+org+'/agent/'+agent+'/session/'+session+'/manifest-generation/'+generation.toString()+'/'+digest)b1WorkspaceCorrupt();",noObject=await evaluate(source.replace(object,'')),b=clone(s);set(b.candidates[0],'object_key','wrong');check(b,noObject);
 const route='if(routeNulls!==0&&routeNulls!==4)b1WorkspaceCorrupt();',noRoute=await evaluate(source.replace(route,'')),c=clone(s);set(c.candidates[0],'route_id',null);check(c,noRoute);
 const phase='if(!claim||claimExpires===null||claimExpires<=created||ready!==null||orphaned!==null||deleting!==null||deleted!==null)b1WorkspaceCorrupt();',noPhase=await evaluate(source.replace(phase,'')),d=clone(s);set(d.candidates[0],'claim_secret_hash',null);check(d,noPhase);
 const derived="if(recoverable!==(['BUILDING','READY'].includes(state)?generation:null))b1WorkspaceCorrupt();",noDerived=await evaluate(source.replace(derived,'')),e=clone(s);set(e.candidates[0],'recoverable_manifest_generation',null);check(e,noDerived);
});
