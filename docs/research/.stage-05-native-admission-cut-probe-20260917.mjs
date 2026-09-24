// Native metadata/read-snapshot diagnostic only. No production provider or authority fixture.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {readFileSync,existsSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
assert.equal(process.versions.node,'24.15.0');assert.equal(require('../../skeleton/runtime/node_modules/better-sqlite3/package.json').version,'13.0.3');
const script=fileURLToPath(import.meta.url);
if(process.argv[2]==='--writer'){
 const db=new DatabaseSync(process.argv[3],{timeout:0});
 try{db.prepare('UPDATE diagnostic_sentinel SET value=? WHERE id=1').run(Number(process.argv[4]));console.log(JSON.stringify({committed:true,value:Number(process.argv[4])}));}finally{db.close();}
 process.exit(0);
}
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');return{branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusSha256:sha(status)};}
const before=preserve(),directory=mkdtempSync(join(tmpdir(),'stage5-native-admission-')),rows=[];
function initialize(path){const db=new DatabaseSync(path,{timeout:0});try{db.exec('PRAGMA journal_mode=WAL; CREATE TABLE diagnostic_sentinel(id INTEGER PRIMARY KEY,value INTEGER NOT NULL) STRICT; INSERT INTO diagnostic_sentinel VALUES(1,1)');}finally{db.close();}}
function open(driver,path,readOnly){return driver==='node:sqlite'?new DatabaseSync(path,{readOnly,timeout:0,allowExtension:false,enableDoubleQuotedStringLiterals:false}):new Better(path,{readonly:readOnly,fileMustExist:true,timeout:0});}
const active=(driver,db)=>driver==='node:sqlite'?db.isTransaction:db.inTransaction;
const all=(db,sql)=>db.prepare(sql).all().map(r=>Object.fromEntries(Object.entries(r)));
function metadata(db){return Object.fromEntries(['database_list','query_only','busy_timeout','foreign_keys','recursive_triggers','ignore_check_constraints','defer_foreign_keys','trusted_schema','journal_mode','synchronous'].map(p=>[p,all(db,'PRAGMA '+p)]));}
function configure(db,queryOnly){db.exec('PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA trusted_schema=OFF; PRAGMA synchronous=FULL; PRAGMA query_only='+(queryOnly?'ON':'OFF'));}
function observe(fn){try{return {returned:true,value:fn()};}catch(e){return{returned:false,error:{name:e.name,code:e.code??null,message:e.message}};}}
function writer(path,value){const result=spawnSync(process.execPath,[script,'--writer',path,String(value)],{encoding:'utf8',timeout:10000});assert.equal(result.status,0,result.stdout+result.stderr);const parsed=JSON.parse(result.stdout);assert.equal(parsed.committed,true);return parsed;}
for(const driver of ['node:sqlite','better-sqlite3']){
 for(const [mode,readOnly,queryOnly]of [['readonly-queryonly',true,true],['writable-queryonly',false,true],['readonly-queryoff',true,false]]){
  const path=join(directory,driver.replace(':','-')+'-'+mode+'.sqlite');initialize(path);const db=open(driver,path,readOnly);
  try{
   configure(db,queryOnly);assert.equal(active(driver,db),false);
   const beforeBegin=metadata(db);assert.equal(beforeBegin.query_only[0].query_only,queryOnly?1:0);assert.equal(beforeBegin.busy_timeout[0].timeout,0);
   const nativeReadonly=driver==='better-sqlite3'?db.readonly:null;
   const readonlyFunction=observe(()=>all(db,"SELECT sqlite_db_readonly('main') AS value"));
   db.exec('BEGIN');assert.equal(active(driver,db),true);const admitted=metadata(db);
   const write=observe(()=>db.prepare('UPDATE diagnostic_sentinel SET value=9 WHERE id=1').run());assert.equal(write.returned,false);
   assert.equal(db.prepare('SELECT value FROM diagnostic_sentinel WHERE id=1').get().value,1);
   db.exec('ROLLBACK');assert.equal(active(driver,db),false);
   rows.push({kind:'policy-separation',driver,mode,constructorReadOnly:readOnly,queryOnly,nativeReadonly,readonlyFunction,beforeBegin,admitted,writeRejected:write});
  }finally{if(active(driver,db))db.exec('ROLLBACK');db.close();}
 }
 for(const gate of ['connection-flags-only','full-native-metadata']){
  const path=join(directory,driver.replace(':','-')+'-'+gate+'.sqlite');initialize(path);const db=open(driver,path,true);
  try{
   configure(db,true);db.exec('BEGIN');assert.equal(active(driver,db),true);
   const gateReads=gate==='full-native-metadata'?metadata(db):Object.fromEntries(['query_only','busy_timeout','foreign_keys','trusted_schema'].map(p=>[p,all(db,'PRAGMA '+p)]));
   const committed2=writer(path,2),prepared=db.prepare('SELECT value FROM diagnostic_sentinel WHERE id=1'),first=prepared.get().value;
   assert.ok(first===1||first===2);
   const committed3=writer(path,3),second=prepared.get().value;assert.equal(second,first);
   db.exec('ROLLBACK');assert.equal(active(driver,db),false);const after=prepared.get().value;assert.equal(after,3);
   rows.push({kind:'metadata-cut-interleaving',driver,gate,gateReads,committed2,first,committed3,second,afterRollback:after,gatePinnedOldData:first===1});
  }finally{if(active(driver,db))db.exec('ROLLBACK');db.close();}
 }
 const path=join(directory,driver.replace(':','-')+'-attach.sqlite');initialize(path);const db=open(driver,path,true);
 try{
  configure(db,true);db.exec('BEGIN');const attached=observe(()=>{db.exec("ATTACH DATABASE ':memory:' AS diagnostic_other");return all(db,'PRAGMA database_list');});
  rows.push({kind:'queryonly-attached-database',driver,attached});db.exec('ROLLBACK');
 }finally{if(active(driver,db))db.exec('ROLLBACK');db.close();}
 const missing=join(directory,driver.replace(':','-')+'-must-not-create.sqlite');const opened=observe(()=>{const db=open(driver,missing,true);db.close();return 'unexpected';});assert.equal(opened.returned,false);assert.equal(existsSync(missing),false);rows.push({kind:'readonly-existing-only',driver,opened,fileCreated:false});
}
assert.equal(rows.length,14);assert.deepEqual(preserve(),before);
const result={status:'PASS native-policy and snapshot observations; no F07/F08 material selection or implementation',createdAt:new Date().toISOString(),generator:pin('docs/research/.stage-05-native-admission-cut-probe-20260917.mjs'),node:process.versions.node,better:require('../../skeleton/runtime/node_modules/better-sqlite3/package.json').version,directory,rows,checks:rows.length,preservation:before,limits:['Synthetic sentinel tables are native mechanics, never platform authority fixture parents.','External writer processes demonstrate these reader cuts, not same-process mixed-driver writer exclusion.','The constructor flag is known by diagnostic construction; query_only alone is not proof of a read-only native open.','Metadata inspection is not owner semantics, role authentication, production target/path security, exact F18 source proof or complete acquisition-fault coverage.','An error from sqlite_db_readonly only reports availability of that SQL function in these builds, not absence of every possible native API.','Databases are retained; no runtime, index, existing file or production connection is modified.']};
const output='docs/research/stage-05-native-admission-cut-probe-20260917.json';assert.equal(existsSync(output),false);const s=JSON.stringify(result,null,2)+'\n';const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),checks:rows.length,snapshotRows:rows.filter(r=>r.kind==='metadata-cut-interleaving').map(({driver,gate,first,second,afterRollback,gatePinnedOldData})=>({driver,gate,first,second,afterRollback,gatePinnedOldData})),attachmentRows:rows.filter(r=>r.kind==='queryonly-attached-database')}));
