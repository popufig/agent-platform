import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createFailedRecoveryIntentForTestV12} from '../../skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts';
const root='docs/research/',path=root+'.stage-05-b1-child-digest-draft-20260924.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const rendered=JSON.parse(execFileSync(process.execPath,[root+'.stage-05-b1-child-digest-render-20260924.mjs','--check'],{encoding:'utf8'})),ps=rendered.projections;
const names=['assertCompletedB1ChildDigestRowsCandidate','B1WorkspaceStoredCorruptionCandidate',...ps.map(p=>'B1_CHILD_'+p.name+'_SQL_CANDIDATE')];let serial=0;
async function evaluate(text=source){const rebased=text.replace(/from\s+(["'])(\.{1,2}\/[^"']+)\1/g,(_,q,relative)=>'from '+JSON.stringify(new URL(relative,pathToFileURL(resolve(path))).href)).replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));return import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(rebased+'\nexport {'+names.join(',')+'};',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText+'\n//'+serial++).toString('base64'));}
const api=await evaluate(),check=(rows,a=api)=>a.assertCompletedB1ChildDigestRowsCandidate(...rows);
// Independent frozen framing: literal hex tags/lengths, no draft hashing or scalar helper.
function independentHash(domain,values){const chunks=values.map(v=>{if(v===null)return '00';if(typeof v==='bigint'){assert(v>=0n&&v<=9223372036854775807n);return '02'+v.toString(16).padStart(16,'0');}assert.equal(typeof v,'string');const b=Buffer.from(v);return '01'+b.length.toString(16).padStart(8,'0')+b.toString('hex');});return createHash('sha256').update(Buffer.from(domain+'\0','ascii')).update(Buffer.from(chunks.join(''),'hex')).digest('hex');}
function binaryOrder(a,b){for(const key of ['org_id','agent_id','session_id','route_id']){const n=Buffer.compare(Buffer.from(a[key]),Buffer.from(b[key]));if(n)return n;}return 0;}
function digest(p,row,rows,domain=p.domain){const values=p.tuple.map(k=>row[k]);if(p.name==='CLEANUP'){const children=rows[5].filter(c=>c.recovery_operation_id===row.recovery_operation_id).slice().sort(binaryOrder);values.push(BigInt(children.length));for(const child of children)values.push(...ps[5].tuple.map(k=>child[k]));}return independentHash(domain,values);}
function rehash(rows){ps.forEach((p,i)=>{if(p.domain)for(const row of rows[i])row.immutable_input_digest=digest(p,row,rows);});return rows;}
function project(p,row){return Object.fromEntries(p.fields.flatMap(k=>{const v=row[k];assert.notEqual(v,undefined,k);return [[k+'_storage',v===null?'null':typeof v==='bigint'?'integer':'text'],[k+'_value',typeof v==='string'?Buffer.from(v):v]];}));}
const projectAll=rows=>rows.map((rr,i)=>rr.map(row=>project(ps[i],row)));
function decode(p,row){return Object.fromEntries(p.fields.map(k=>[k,row[k+'_storage']==='text'?Buffer.from(row[k+'_value']).toString('utf8'):row[k+'_value']]));}
const decodedAll=rows=>rows.map((rr,i)=>rr.map(row=>decode(ps[i],row)));
function vectors(){
 const rows=ps.map(p=>[Object.fromEntries(p.layout.map(([k,type,nullable],i)=>[k,nullable?null:type==='INTEGER'?9007199254740993n+BigInt(i):'value:'+k]))]);
 const parent=rows[4][0],first=rows[2][0];for(const key of ['scope_id','scope_epoch','batch_id'])first[key]=parent[key];
 first.org_id='\ue000';first.route_id='route-a';first.batch_member_ordinal=1n;
 const second={...first,org_id:'😀',route_id:'route-b',batch_member_ordinal:0n};rows[2].push(second);
 rows[5]=[first,second].map(startup=>{const child={...rows[5][0],recovery_operation_id:parent.recovery_operation_id};for(const field of ps[5].fields)if(field in startup)child[field]=startup[field];for(const [target,origin]of [['known_container_name','container_name'],['known_host_ip','host_ip'],['known_host_port','host_port'],['known_guest_port','guest_port'],['ordinal','batch_member_ordinal']])child[target]=startup[origin];return child;});
 rows[9]=rows[2].map(startup=>Object.fromEntries(ps[9].fields.map(k=>[k,startup[k]])));rows[10]=[{batch_id:parent.batch_id,scope_id:parent.scope_id,scope_epoch:parent.scope_epoch,declared_member_count:2n}];
 return rehash(rows);
}
if(process.argv.includes('--goldens')){console.log(JSON.stringify(ps.filter(p=>p.domain).map(p=>[p.name,vectors()[ps.indexOf(p)][0].immutable_input_digest])));process.exit(0);}

test('eight literal v2 tuple goldens stay fixed independently of native fixture randomness',()=>{
 assert.deepEqual(ps.filter(p=>p.domain).map(p=>[p.name,vectors()[ps.indexOf(p)][0].immutable_input_digest]),[
  ['LAZY_STARTUP','9b27911e7555c2928c8f9b3d825eacc35576158c1eeee7b4432edcd6e8eaac0f'],
  ['LAZY_RECOVERY','ea42fdf55d607d564c6a311ee7274912b716b19ed76359295272eb3587802477'],
  ['ROUTE_STARTUP','a16d8bcc0e175ae9d9e1fafa71f7956558e03d14a5ee5df59fb2667ca23682d6'],
  ['WORKSPACE','92c62b1f9928304539919f4de7170ace53b90d8a1df52436b59325af9754d5c8'],
  ['CLEANUP','1a2503033da5a350540b1892e8994048c8d5f0446128a3fe08deed28ded1c2ea'],
  ['RESTORE_CRASH','29349c50af4d3c7c0e7ee74adea9b14d81c2c2fbc28085becbcdbe337e47d61e'],
  ['ORPHAN','1a46e0919185c760092a44508a124052e14db4ed554ddb790608cc1935ea330f'],
  ['FAILED_RECOVERY','b4bcf6e80a853afb3683cc74bf156e47edc8b9055b2beadad9082ebfdcaabd59'],
 ]);check(projectAll(vectors()));
});

test('strict source/render/prefix and all fixed tuple declarations match the frozen specification',()=>{
 assert(source.startsWith(readFileSync(root+'.stage-05-b1-reconciliation-digest-draft-20260924.ts','utf8')));
 const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const spec=readFileSync('docs/specs/route-turn-authority.md','utf8'),section=spec.slice(spec.indexOf('The domain and `fields` sequence for every admissible reconciliation child'),spec.indexOf('Fresh v12 adds the named digest column'));
 const rotate=ps[2].tuple.slice(-13);assert.equal(rotate.length,13);
 for(const p of ps.filter(p=>p.domain&&p.name!=='LAZY_STARTUP')){
  const offset=section.indexOf('`'+p.domain+'`');assert(offset>=0,p.name);const remaining=section.slice(offset),tuple=remaining.match(/`\(([^`]+)\)`/s)[1].split(',').map(s=>s.trim()).flatMap(k=>k==='rotateOwnershipTupleV12'?rotate:[k]).filter(k=>k!=='child_count');assert.deepEqual(p.tuple,tuple,p.name);
 }
 const cleanup=section.slice(section.indexOf('Each child contributes exactly'));assert.deepEqual(ps[5].tuple,cleanup.match(/`\(([^`]+)\)`/s)[1].split(',').map(s=>s.trim()));
 for(const p of ps){const sql=api['B1_CHILD_'+p.name+'_SQL_CANDIDATE'];assert(!/\b(?:WHERE|JOIN|LIMIT|COALESCE)\b|\bjson_[a-z_]+\s*\(/i.test(sql));assert(!p.fields.some(k=>['state','phase','outcome','created_at_ms','updated_at_ms','lease_deadline_at_ms'].includes(k)));}
 const body=readFileSync(root+'.stage-05-b1-child-digest-body-20260924.ts','utf8');assert(!/export |\.prepare\(|\.exec\(|\.normalize\(|v1/.test(body));
});

for(const p of ps.filter(p=>p.domain))test(p.name+': independent v2 digest positive and predecessor/varying-field negatives',()=>{
 const rows=vectors();check(projectAll(rows));const i=ps.indexOf(p),bad=vectors();bad[i][0].immutable_input_digest=digest(p,bad[i][0],bad,p.domain.replace('/v2','/v1'));assert.throws(()=>check(projectAll(bad)),api.B1WorkspaceStoredCorruptionCandidate);
 for(const field of p.tuple){const changed=vectors(),old=changed[i][0][field];changed[i][0][field]=old===null?'replaced-null':typeof old==='bigint'?old+1n:old+'x';assert.throws(()=>check(projectAll(changed)),api.B1WorkspaceStoredCorruptionCandidate,p.name+'.'+field);}
});

test('all five shared digest domains retain all thirteen null rotation fields and bind every populated field',()=>{
 for(const i of [2,3,4,6,7]){
  const p=ps[i],rows=vectors();assert.deepEqual(p.tuple.slice(-13).map(k=>rows[i][0][k]),Array(13).fill(null));
  rows[i][0].immutable_input_digest=independentHash(p.domain,p.tuple.slice(0,-13).map(k=>rows[i][0][k]));assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);
  const populated=vectors();for(const [key,type]of p.layout.filter(([k])=>k.startsWith('rotate_')))populated[i][0][key]=type==='INTEGER'?7n:'rotate:'+key;rehash(populated);check(projectAll(populated));
  for(const key of p.tuple.slice(-13)){const bad=structuredClone(populated);bad[i][0][key]=null;assert.throws(()=>check(projectAll(bad)),api.B1WorkspaceStoredCorruptionCandidate);}
 }
});

test('cleanup count derives only after bidirectional startup membership; rehashed omitted/extra/cross-batch children still fail',()=>{
 for(const change of [r=>r[5].pop(),r=>r[5].push({...r[5][0]}),r=>{r[5][0].route_id='missing';},r=>{r[5][0].recovery_operation_id='missing';},r=>{r[5][0].batch_id='foreign';},r=>{r[5][0].scope_epoch++;},r=>{r[5][0].org_id='foreign';},r=>{r[5][0].known_host_port++;},r=>{r[5][0].ordinal++;},r=>r[4].push({...r[4][0]}),r=>r[2].push({...r[2][0]})]){
  const rows=vectors();change(rows);rehash(rows);assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);
 }
 const rows=vectors();rows[4]=[];assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);
});
test('cleanup sorts UTF-8 BINARY scope/id rather than ordinal/UTF-16/input order; never mutates caller arrays',()=>{
 const rows=vectors();assert.deepEqual(rows[5].map(c=>c.ordinal),[1n,0n]);assert.deepEqual(rows[5].map(c=>c.org_id).sort(),['😀','\ue000']);
 const projected=projectAll(rows),before=projectAll(vectors());check(projected);assert.deepEqual(projected,before);
 rows[5].reverse();rows[2].reverse();check(projectAll(rows));assert.equal(digest(ps[4],rows[4][0],rows),rows[4][0].immutable_input_digest);
 const parent=rows[4][0],incorrect=[...ps[4].tuple.map(k=>parent[k]),2n,...rows[5].flatMap(c=>ps[5].tuple.map(k=>c[k]))];parent.immutable_input_digest=independentHash(ps[4].domain,incorrect);assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);
});
test('cleanup exact route/startup/child set and batch count reject joint omissions and rehashed membership lies',()=>{
 for(const change of [r=>{r[2].pop();r[5].pop();},r=>{r[2].pop();r[5].pop();r[9].pop();},r=>r[9].pop(),r=>r[10].pop(),r=>{r[10][0].declared_member_count=1n;},r=>{r[10][0].scope_epoch++;},r=>{r[9][0].session_id='foreign';},r=>{r[9][0].generation++;},r=>{r[2][0].batch_member_ordinal=99n;r[9][0].batch_member_ordinal=99n;r[5][0].ordinal=99n;r[5][0].batch_member_ordinal=99n;},r=>r[9].push({...r[9][0]}),r=>r[10].push({...r[10][0]})]){const rows=vectors();change(rows);rehash(rows);assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);}
});
test('every immutable cleanup child field participates in the parent tuple',()=>{
 for(const field of ps[5].tuple){const rows=vectors(),old=rows[5][0][field];rows[5][0][field]=old===null?'replaced-null':typeof old==='bigint'?old+1n:old+'x';assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate,field);}
});
test('all projected scalar storage types and null complements reject malformed native representations',()=>{
 ps.forEach((p,i)=>p.layout.forEach(([k,type,nullable])=>{
  const rows=projectAll(vectors()),r=rows[i][0];r[k+'_storage']='blob';assert.throws(()=>check(rows),api.B1WorkspaceStoredCorruptionCandidate,p.name+'.'+k);
  if(!nullable){const r2=projectAll(vectors());r2[i][0][k+'_storage']='null';r2[i][0][k+'_value']=null;assert.throws(()=>check(r2),api.B1WorkspaceStoredCorruptionCandidate);}
  if(type==='INTEGER'){const r3=projectAll(vectors());r3[i][0][k+'_storage']='integer';r3[i][0][k+'_value']=7;assert.throws(()=>check(r3),TypeError);}
 }));
 for(const bytes of [Buffer.from([0xc3,0x28]),Buffer.from('a\0b')]){const rows=projectAll(vectors());rows[0][0].source_cwd_value=bytes;assert.throws(()=>check(rows),api.B1WorkspaceStoredCorruptionCandidate);}
 const rows=projectAll(vectors());rows[0][0].source_workspace_manifest_id_value=undefined;assert.throws(()=>check(rows),TypeError);
});
test('source environment uses the frozen 65536-byte ceiling and lossless integer boundaries',()=>{
 for(const i of [0,8]){const rows=vectors();rows[i][0].source_agent_env_json='x'.repeat(65536);rehash(rows);check(projectAll(rows));rows[i][0].source_agent_env_json+='x';rehash(rows);assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);}
 for(const v of [0n,9223372036854775807n]){const rows=vectors();rows[0][0].source_row_version=v;rehash(rows);check(projectAll(rows));}
 const negative=projectAll(vectors());negative[0][0].source_row_version_value=-1n;assert.throws(()=>check(negative),api.B1WorkspaceStoredCorruptionCandidate);
 const lossy=projectAll(vectors());lossy[0][0].source_row_version_value=9223372036854775808n;assert.throws(()=>check(lossy),TypeError);
});
test('self-consistent child hashes alone do not prove enum/domain/authority or reconciliation-ref authenticity',()=>{
 const rows=vectors();rows[0][0].source_lifecycle_state='NOT_AN_ALLOWED_STATE';rehash(rows);check(projectAll(rows));
 // This unit closes native framing and fixed immutable tuple binding only; intrinsic/graph checks compose separately.
});

for(const driver of ['node:sqlite','better-sqlite3'])test(driver+': unfiltered native projections cover real entry/exit/HOT retained child records without fixture repair',async t=>{
 const h=await createFailedRecoveryIntentForTestV12(t,driver);t.after(()=>{if('isTransaction'in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();});
 const snapshot=()=>ps.map(p=>h.all(api['B1_CHILD_'+p.name+'_SQL_CANDIDATE']));
 for(const p of ps){const info=h.all('PRAGMA main.table_xinfo('+p.table+')');for(const [k,type,nullable]of p.layout){const column=info.find(c=>c.name===k);assert(column);assert.equal(column.type,type);assert.equal(BigInt(column.notnull)===0n,nullable);}}
 const first=snapshot();assert.throws(()=>check(first),api.B1WorkspaceStoredCorruptionCandidate);
 // Test vectors decode actual retained rows but recompute digest values only in memory, not in the database.
 // They are not evidence of genuine native digest-at-birth, full B1 acceptance or external receipt authenticity.
 check(projectAll(rehash(decodedAll(first))));h.prepareHot();const before=snapshot();check(projectAll(rehash(decodedAll(before))));
 h.db.exec('BEGIN IMMEDIATE');h.completeHot();h.db.exec('COMMIT');const after=snapshot();assert.deepEqual(after,before);check(projectAll(rehash(decodedAll(after))));
 assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);
 const counts=after.map(r=>r.length);assert(counts[0]>0&&counts[1]>0&&counts[2]>0&&counts[3]>0&&counts[4]>0&&counts[5]>0&&counts[8]>0);assert.equal(counts[6],0);assert.equal(counts[7],0);
});
test('unexpected object and falsy hashing failures propagate without being reclassified as stored corruption',async()=>{
 for(const sentinel of ['globalThis.__b1ChildFailure','undefined','null','false','0']){
  globalThis.__b1ChildFailure={unique:true};const changed=source.replace("const hash=b1ReconciliationCreateHashCandidate('sha256');hash.update(domain+'\\0','ascii');","const hash=(()=>{throw "+sentinel+";})();hash.update(domain+'\\0','ascii');");assert.notEqual(changed,source);
  const mutant=await evaluate(changed);let caught=false;try{check(projectAll(vectors()),mutant);}catch(e){caught=true;assert.equal(e,sentinel==='globalThis.__b1ChildFailure'?globalThis.__b1ChildFailure:sentinel==='undefined'?undefined:JSON.parse(sentinel));}assert(caught);
 }delete globalThis.__b1ChildFailure;
});

const mutants=[
 ['omit child digest comparison',"if(hashB1ChildDigestTupleCandidate(domain,tuple,row).digest('hex')!==row.immutable_input_digest)b1WorkspaceCorrupt();","if(false)b1WorkspaceCorrupt();",r=>{r[0][0].immutable_input_digest='f'.repeat(64);}],
 ['drop rotation null suffix','for(const field of tuple)appendB1ReconciliationFieldCandidate(hash,row[field]);',"for(const field of tuple.filter(k=>!k.startsWith('rotate_')))appendB1ReconciliationFieldCandidate(hash,row[field]);",null],
 ['wrong domain generation',"hash.update(domain+'\\0','ascii');","hash.update(domain.replace('/v2','/v1')+'\\0','ascii');",null],
 ['omit cleanup child count','appendB1ReconciliationFieldCandidate(hash,BigInt(actual.length));','/* omitted count mutant */',null],
 ['omit bidirectional child-set check','if(actual.length!==expected.length||expected.some(row=>!seen.has(JSON.stringify([id,row.route_id]))))b1WorkspaceCorrupt();','/* omitted exact set mutant */',r=>{r[5].pop();rehash(r);}],
 ['omit declared batch count','declared.declared_member_count!==BigInt(members.length)||','',r=>{r[2].shift();r[5].shift();r[9].shift();rehash(r);}],
 ['UTF-16 cleanup ordering',"Buffer.compare(Buffer.from(left[field] as string,'utf8'),Buffer.from(right[field] as string,'utf8'))","left[field]!<right[field]!?-1:left[field]!>right[field]!?1:0",null],
];
for(const [name,from,to,damage]of mutants)test('executed mutant: '+name,async()=>{assert.equal(source.split(from).length,2);const mutant=await evaluate(source.replace(from,to)),rows=vectors();if(damage){damage(rows);assert.throws(()=>check(projectAll(rows)),api.B1WorkspaceStoredCorruptionCandidate);check(projectAll(rows),mutant);}else{check(projectAll(rows));assert.throws(()=>check(projectAll(rows),mutant),mutant.B1WorkspaceStoredCorruptionCandidate);}});
