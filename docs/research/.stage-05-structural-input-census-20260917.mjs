// Complete frozen DDL plus catalog introspection; no marker, seed, publisher or future structural role.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS} from '../../skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts';
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript'),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
assert.equal(process.versions.node,'24.15.0');
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const git=a=>execFileSync('git',a,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');return{branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusSha256:sha(status)};}
const before=preserve(),manifest='skeleton/runtime/src/platform/final-v12-active-position-manifest.ts',catalog='skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts';
assert.equal(pin(manifest).sha256,'63b9a99728f3a1b4de3d83a6d6fbaa28192e4a7b88bb1f0da09874c617bf6e20');
const ast=ts.createSourceFile(manifest,readFileSync(manifest,'utf8'),ts.ScriptTarget.Latest,true);let positions;
for(const s of ast.statements)if(ts.isVariableStatement(s))for(const d of s.declarationList.declarations)if(d.name.getText(ast)==='literalPositions')positions=JSON.parse(d.initializer.getText(ast));
const rank={PHYSICAL_TABLE:0,PHYSICAL_VIEW:1,PHYSICAL_INDEX:2,PHYSICAL_TRIGGER:3};
const physical=positions.filter(p=>p.record_kind in rank).sort((a,b)=>rank[a.record_kind]-rank[b.record_kind]);assert.equal(physical.length,656);
const explicit=physical.map(p=>{assert.equal(pin(p.module_path).sha256,p.source_sha256);assert.equal(p.sql_statements.length,1);return{slot:p.slot_id,source:p.module_path,sourceSha256:p.source_sha256,sql:p.sql_statements[0]};});
for(const o of CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS)explicit.push({slot:'CATALOG:'+o.name,source:catalog,sourceSha256:pin(catalog).sha256,sql:o.sql});assert.equal(explicit.length,660);
const observations=[];
for(const [driver,C]of [['Node',DatabaseSync],['Better',Better]]){
 const db=new C(':memory:');try{
  db.exec('PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF');
  const sqlOrigins=[];
  for(const item of explicit){const beforeNames=new Set(db.prepare('SELECT name FROM sqlite_schema').all().map(r=>r.name));db.exec(item.sql);const created=db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type COLLATE BINARY,name COLLATE BINARY').all().filter(r=>!beforeNames.has(r.name));const declared=created.filter(r=>r.sql!==null);assert.equal(declared.length,1,item.slot);const row=declared[0];sqlOrigins.push({slot:item.slot,source:item.source,sourceSha256:item.sourceSha256,type:row.type,name:row.name,table:row.tbl_name,sourceSqlSha256:sha(item.sql),nativeSqlSha256:sha(row.sql),byteExact:row.sql===item.sql,trimExact:row.sql===item.sql.trim(),implicitCreated:created.filter(r=>r.sql===null).map(r=>({type:r.type,name:r.name,table:r.tbl_name,sql:r.sql}))});}
  const rows=db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type COLLATE BINARY,name COLLATE BINARY').all();
  assert.equal(rows.filter(r=>r.sql!==null).length,660);assert.equal(rows.filter(r=>r.type==='table').length,87);
  const names=rows.filter(r=>r.sql!==null).map(r=>r.name);assert.equal(new Set(names).size,660);assert.equal(new Set(names.map(n=>n.replace(/[A-Z]/g,c=>c.toLowerCase()))).size,660);
  const internal=rows.filter(r=>r.sql===null).map(r=>({type:r.type,name:r.name,table:r.tbl_name,sql:r.sql}));
  assert.equal(rows.some(r=>r.name==='sqlite_sequence'),false);assert.equal(db.prepare('SELECT count(*) AS n FROM platform_schema_migrations').get().n,0);
  const counts=rows.filter(r=>r.type==='table').map(r=>({table:r.name,count:db.prepare('SELECT count(*) AS n FROM "'+r.name.replaceAll('"','""')+'"').get().n}));assert.ok(counts.every(r=>r.count===0));
  observations.push({driver,sqliteVersion:db.prepare('SELECT sqlite_version() AS v').get().v,explicitObjects:660,tables:87,internalObjects:internal.length,sqliteSequencePresent:false,markers:0,allTablesEmpty:true,sqlByteDifferences:sqlOrigins.filter(r=>!r.byteExact).length,sqlTrimDifferences:sqlOrigins.filter(r=>!r.trimExact).length,sqlOrigins,internal});
 }finally{db.close();}
}
assert.deepEqual(observations[0].sqlOrigins,observations[1].sqlOrigins);assert.deepEqual(observations[0].internal,observations[1].internal);assert.deepEqual(preserve(),before);
const result={status:'PASS complete frozen structural INPUT census only; no exact-complete/structural-role/semantic/publication claim',createdAt:new Date().toISOString(),generator:pin('docs/research/.stage-05-structural-input-census-20260917.mjs'),manifest:pin(manifest),catalog:pin(catalog),observations,preservation:before,limits:['The 656 owner objects plus four catalog objects are existing frozen DDL, not a new schema or partial publisher.','No seeds or marker rows are inserted; this database cannot pass complete publication or owner semantic validation.','The observed internal-object set is an input to the later explicit permitted-internal policy, not permission to accept any sqlite_* name.','Recorded source/native SQL differences are not silently normalized into a production comparator.','Index enumeration may differ from historical installer order; this census does not claim full physical-manifest identity.','No F10 creator or F18 source/import choice is accepted by these observations.']};
const output='docs/research/stage-05-structural-input-census-20260917.json';assert.equal(existsSync(output),false);const s=JSON.stringify(result,null,2)+'\n';const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:4e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),drivers:observations.map(({sqlOrigins,internal,...o})=>o),internalSamples:observations[0].internal.slice(0,3)}));
