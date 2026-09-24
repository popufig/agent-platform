// Reconstruct ONLY frozen markerless Stage4 DDL in disposable memory for column/FK inventory.
// No seeds, markers, publication, owner semantic tests, F15 selection or production opener.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const sha=b=>createHash('sha256').update(b).digest('hex');
const manifest='skeleton/runtime/src/platform/final-v12-active-position-manifest.ts',bytes=readFileSync(manifest);
assert.equal(sha(bytes),'63b9a99728f3a1b4de3d83a6d6fbaa28192e4a7b88bb1f0da09874c617bf6e20');
const ast=ts.createSourceFile(manifest,bytes.toString(),ts.ScriptTarget.Latest,true);let positions;
for(const st of ast.statements)if(ts.isVariableStatement(st))for(const d of st.declarationList.declarations)if(d.name.getText(ast)==='literalPositions')positions=JSON.parse(d.initializer.getText(ast));
const rank={PHYSICAL_TABLE:0,PHYSICAL_VIEW:1,PHYSICAL_INDEX:2,PHYSICAL_TRIGGER:3};
const physical=positions.filter(p=>p.record_kind in rank).sort((a,b)=>rank[a.record_kind]-rank[b.record_kind]);
assert.equal(physical.length,656);const tablePositions=physical.filter(p=>p.record_kind==='PHYSICAL_TABLE');assert.equal(tablePositions.length,86);
const norm=x=>JSON.parse(JSON.stringify(x));
const quote=s=>'"'+s.replaceAll('"','""')+'"';
const observations=[];
for(const [driver,C] of [['Node',DatabaseSync],['Better',Better]]){
 const db=new C(':memory:');try{
  db.exec('PRAGMA foreign_keys=ON');
  for(const p of physical){assert.equal(sha(readFileSync(p.module_path)),p.source_sha256,p.slot_id);assert.equal(p.sql_statements.length,1,p.slot_id);db.exec(p.sql_statements[0]);}
  const all=sql=>norm(db.prepare(sql).all());
  const sqliteVersion=all('SELECT sqlite_version() AS version')[0].version;
  const schema=all("SELECT type,name,tbl_name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name");
  assert.equal(schema.length,656);
  const actualTableNames=all("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").map(r=>r.name);
  assert.equal(actualTableNames.length,86);assert.equal(actualTableNames.includes('sqlite_sequence'),false);
  const tables=tablePositions.map(p=>{
   const name=p.owned_export_or_operation,columns=all('PRAGMA table_xinfo('+quote(name)+')');
   const recorded=JSON.parse(p.constraint_signatures[0]);assert.deepEqual(columns,recorded.columns,name);
   const foreignKeys=all('PRAGMA foreign_key_list('+quote(name)+')');
   const recordedParents=JSON.parse(p.parent_keys[0]);assert.deepEqual(foreignKeys,recordedParents.foreignKeys,name);
   const indexes=norm(db.prepare('SELECT * FROM pragma_index_list(?) ORDER BY name COLLATE BINARY').all(name)).map(i=>({...i,columns:all('PRAGMA index_xinfo('+quote(i.name)+')')}));
   // Manifest-order replay differs from the original installer order. Retain every seq
   // difference; do not claim byte-exact inventory identity or relax a production gate.
   const withoutSeq=xs=>xs.map(({seq,...x})=>x);
   assert.deepEqual(withoutSeq(indexes),withoutSeq(recordedParents.indexes),name);
   const indexEnumerationDifferences=indexes.flatMap((i,n)=>i.seq===recordedParents.indexes[n].seq?[]:[{name:i.name,replayedSeq:i.seq,frozenSeq:recordedParents.indexes[n].seq}]);
   return {slot:p.slot_id,ownerGroup:p.owner_group,source:p.module_path,table:name,columns,foreignKeys,indexes,indexEnumerationDifferences};
  }).sort((a,b)=>a.table.localeCompare(b.table));
  const fk=all('PRAGMA foreign_key_check');assert.equal(fk.length,0);
  const rowCounts=tablePositions.map(p=>all('SELECT COUNT(*) AS n FROM '+quote(p.owned_export_or_operation))[0].n);assert.ok(rowCounts.every(n=>n===0));
  observations.push({driver,sqliteVersion,explicitSchemaObjects:schema.length,explicitTables:tables.length,totalTables:actualTableNames.length,sqliteSequencePresent:false,totalColumns:tables.reduce((n,t)=>n+t.columns.length,0),foreignKeyColumnRows:tables.reduce((n,t)=>n+t.foreignKeys.length,0),indexEnumerationDifferences:tables.reduce((n,t)=>n+t.indexEnumerationDifferences.length,0),allTablesEmpty:true,foreignKeyCheckRows:fk.length,tables});
 }finally{db.close();}
}
assert.deepEqual(observations[0].tables,observations[1].tables,'driver physical introspection equality');
const output={status:'PASS frozen Stage4 DDL/introspection only; no Stage5 semantic or publication credit',createdAt:new Date().toISOString(),node:process.versions.node,manifest:{path:manifest,sha256:sha(bytes)},source:{path:'docs/research/.stage-05-table-position-census-20260917.mjs',sha256:sha(readFileSync(new URL(import.meta.url)))},driverEquality:true,observations,researchCorrection:'An initial diagnostic incorrectly expected sqlite_sequence and 87 tables from only the 656 owner objects. It failed 86 !== 87 before evidence emission. The corrected census records 86 and no sqlite_sequence; this was a research assertion error, not an intended RED or a runtime defect.',limitations:['The predecessor total includes publication catalog metadata, which this owner-only reconstruction deliberately excludes. Do not merge 656 owner objects with the 660-object full inventory.','All tables remain empty: no real-parent current/foreign/absence verdict or restore/lifecycle behavior tested.','This reproduces existing accepted Stage4 DDL; it is not a new partial publisher or Stage5 postimage.','No route/owner predicate assignment, random-id corpus completeness, referral arity, shared slot or F18 selection follows.']};
const path='docs/research/stage-05-table-position-census-20260917.json';assert.equal(existsSync(path),false);
const s=JSON.stringify(output,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:path,sha256:sha(readFileSync(path)),driverEquality:true,drivers:observations.map(({tables,...x})=>x)}));
