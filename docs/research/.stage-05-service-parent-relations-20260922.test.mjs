import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createFleetRotateGraphForTestV12 } from './.stage-05-fleet-attribution-helper-20260917.ts';
import { assertExactPlatformServicePrincipalSeed,capturePlatformServicePrincipalSeed } from '../../skeleton/runtime/src/platform/service-principal-seed-v1.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import * as seedOwner from './.stage-05-service-seed-owner-draft-20260922.ts';
import { createFleetCaptureGraphV12 } from '../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts';
import { recordOfflineRestoreForTestV12,resumeScopeClaimForTestV12 } from '../../skeleton/runtime/src/platform/session-claim-recovery-v12-test-support.ts';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-service-parent-relations-20260922.ts',source=readFileSync(path,'utf8');
const fields=['rotateOperationServicePrincipalIds','rotateRecoveryServicePrincipalIds','scopeClaimRecoveryServicePrincipalIds'];
const tables=['fleet_rotate_operation','fleet_rotate_recovery','fleet_scope_claim_recovery'];
const sha=value=>createHash('sha256').update(value).digest('hex');
let serial=0;
async function evaluate(text=source){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return (await import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {fleetServiceParentsMatchCandidate};\n// '+serial++).toString('base64'))).fleetServiceParentsMatchCandidate;}
const compare=await evaluate(),parent=Object.freeze({servicePrincipalId:'service'});
const children=(patch={})=>Object.freeze(Object.fromEntries(fields.map(field=>[field,Object.freeze(patch[field]??[])])));

test('R-private exact relation types compile and have no exported reader, SQL, import or authority state',()=>{
 const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 assert.deepEqual(ast.statements.filter(ts.isImportDeclaration),[]);
 assert.deepEqual(ast.statements.filter(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)),[]);
 const exports=ast.statements.filter(ts.isExportDeclaration);assert.equal(exports.length,1);assert.equal(exports[0].exportClause.elements.length,0);
 const interfaces=ast.statements.filter(ts.isInterfaceDeclaration);assert.deepEqual(interfaces.map(i=>i.members.map(m=>m.name.getText(ast))),[['servicePrincipalId'],fields]);
 const fn=ast.statements.find(ts.isFunctionDeclaration);assert.equal(fn.type.getText(ast),'boolean');
 assert.deepEqual(fn.body.statements.filter(ts.isForOfStatement).map(s=>s.expression.getText(ast)),fields.map(f=>'children.'+f));
 assert.equal(fn.body.statements.filter(ts.isForOfStatement).length,3);
 const calls=[];function walk(n){if(ts.isCallExpression(n)||ts.isNewExpression(n))calls.push(n.getText(ast));ts.forEachChild(n,walk);}walk(ast);assert.deepEqual(calls,[]);
});

for(const driver of ['node:sqlite','better-sqlite3'])test(driver+': real retained scope recovery parent mismatch survives FK check but not the fixed relation',async t=>{
 const h=await createFleetCaptureGraphV12(t,driver),{db,all}=h;
 try{
  recordOfflineRestoreForTestV12(h);const recovery=resumeScopeClaimForTestV12(h,h.drainClaim);
  const read=()=>children({scopeClaimRecoveryServicePrincipalIds:all('SELECT service_principal_id FROM fleet_scope_claim_recovery').map(r=>r.service_principal_id)});
  const ps=Object.freeze({servicePrincipalId:h.c.servicePrincipalId});assert.equal(compare(ps,read()),true);assert.equal(read().scopeClaimRecoveryServicePrincipalIds.length,1);
  assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
  db.exec('SAVEPOINT corrupt_recovery_parent');
  try{
   // Stored-corruption injection only: preserve all real tables/parents and roll back the exact trigger bytes.
   for(const row of all("SELECT name FROM main.sqlite_schema WHERE type='trigger' AND tbl_name='fleet_scope_claim_recovery'"))db.exec('DROP TRIGGER "'+row.name.replaceAll('"','""')+'"');
   db.prepare('UPDATE fleet_scope_claim_recovery SET service_principal_id=? WHERE recovery_operation_id=?').run('foreign-recovery-service',recovery);
   assert.deepEqual(all('PRAGMA foreign_key_check'),[]);assert.equal(compare(ps,read()),false);
  }finally{db.exec('ROLLBACK TO corrupt_recovery_parent; RELEASE corrupt_recovery_parent');}
  assert.equal(compare(ps,read()),true);assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
 }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
});
test('three literal source mappings retain the known non-FK boundary without promoting it to exhaustive coverage',()=>{
 const file='docs/research/stage-05-parent-owner-frontier-audit-20260920.json',bytes=readFileSync(file);assert.equal(sha(bytes),'2090dcaa52fc7dc4bf8ca43fa0e762bac58bb943419ef2011504acf8d02eeedf');const record=JSON.parse(bytes);
 assert.deepEqual(record.nonFkServiceParents.map(r=>[r.table,r.column]),tables.map(table=>[table,'service_principal_id']));
 for(const item of record.nonFkServiceParents){const text=readFileSync(item.source,'utf8'),start=text.indexOf('CREATE TABLE '+item.table+' (');assert(start>=0);const end=text.indexOf('\n  )',start);assert(end>start);assert.match(text.slice(start,end),/service_principal_id TEXT NOT NULL/);assert(!text.slice(start,end).includes('REFERENCES platform_service_principals'));}
 const ps=record.parentRecords.find(r=>r.table==='platform_service_principals');assert.equal(ps.incomingRelations.length,29);
 assert(!fields.includes('producerServiceIdentity')); // B3's producer namespace is not PS.
});
test('empty selected child sets and repeated valid parents are legal relation inputs, not database classifications',()=>{
 assert.equal(compare(parent,children()),true);
 assert.equal(compare(parent,children(Object.fromEntries(fields.map(f=>[f,['service','service']])))),true);
});
for(const field of fields)test('each independently sourced '+field+' must match the observed PS parent',()=>{
 for(const value of ['other','Service',' service','service ','service\n','\uFEFFservice'])assert.equal(compare(parent,children({[field]:[value]})),false);
 assert.equal(compare(parent,children({[field]:['service']})),true);
});
test('canonical scalar strings preserve NFC/NFD, BOM, whitespace, astral and maximum-byte distinctions',()=>{
 for(const spelling of ['\u00e9','e\u0301','\uFEFFservice',' \tservice\n','\u{1F642}','x'.repeat(1024)]){
  const p={servicePrincipalId:spelling};assert.equal(compare(p,children(Object.fromEntries(fields.map(f=>[f,[spelling]])))),true);
  const other=spelling==='\u00e9'?'e\u0301':spelling+'x';for(const f of fields)assert.equal(compare(p,children({[f]:[other]})),false);
 }
});
test('every retained selected value is compared, including suffixes beyond a convenient fixed cap',()=>{
 for(const f of fields){const values=Array(4097).fill('service');assert.equal(compare(parent,children({[f]:values})),true);const changed=[...values];changed[4096]='wrong';assert.equal(compare(parent,children({[f]:changed})),false);}
});
test('the parent operand is observed independently and no mutation, normalization or de-duplication is performed',()=>{
 const facts=children(Object.fromEntries(fields.map(f=>[f,['service','service']]))),before=JSON.stringify(facts);
 assert.equal(compare(parent,facts),true);assert.equal(compare(Object.freeze({servicePrincipalId:'other'}),facts),false);
 assert.equal(JSON.stringify(facts),before);for(const f of fields)assert.equal(facts[f].length,2);
});
test('three executed omission mutants each admit the mismatch their fixed loop owns',async()=>{
 for(const field of fields){const loop='  for (const servicePrincipalId of children.'+field+') {\n    if (servicePrincipalId !== parent.servicePrincipalId) return false;\n  }';assert.equal(source.split(loop).length,2);const mutant=source.replace(loop,'');assert.notEqual(mutant,source);const fn=await evaluate(mutant);assert.throws(()=>assert.equal(fn(parent,children({[field]:['wrong']})),false),e=>e.code==='ERR_ASSERTION');}
});

for(const driver of ['node:sqlite','better-sqlite3'])
for(const variant of ['null','unseeded-service'])test(driver+': real frozen ROTATE parent graph '+variant+' distinguishes FK/seed success from exact service relation',async t=>{
 const h=await createFleetRotateGraphForTestV12(t,driver,undefined,undefined,undefined,variant);
 try{
  const db=h.db,all=h.all;db.exec('PRAGMA query_only=ON; BEGIN');
  // This is test-only direct observation. It does not establish production reader rights.
  assert.equal(assertExactPlatformServicePrincipalSeed({queryAll:sql=>all(sql)},capturePlatformServicePrincipalSeed(h.c.servicePrincipalId)),undefined);
  let completedRole,pair;
  if(driver==='better-sqlite3'){
   pair=R.createRegistryJointDatabaseSessionLifetimePairV12();
   const factory=seedOwner.createCompletedServiceSeedConstructionCandidate(seedOwner.capturePlatformServicePrincipalSeed(h.c.servicePrincipalId));
   completedRole=factory.createCompletedServiceSeedRole(pair.lifetime,pair.acceptor,db);
   factory.assertCompletedServiceSeedRole(completedRole,pair.lifetime,pair.acceptor);
   assert.equal(completedRole.assertExactServiceSeedInJointSession(),undefined);
  }
  assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
  const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
  const parentRows=all('SELECT CAST(service_principal_id AS BLOB) AS value FROM platform_service_principals');assert.equal(parentRows.length,1);
  const ps=Object.freeze({servicePrincipalId:decoder.decode(parentRows[0].value)});
  const values=Object.fromEntries(tables.map((table,i)=>[fields[i],all('SELECT CAST(service_principal_id AS BLOB) AS value FROM '+table).map(row=>decoder.decode(row.value))]));
  assert.equal(values[fields[0]].length,1);assert.equal(values[fields[1]].length,0);assert.equal(values[fields[2]].length,0);
  assert.equal(compare(ps,children(values)),variant==='null');
  assert.equal(all('SELECT actor_assertion_id FROM fleet_rotate_operation')[0].actor_assertion_id,null);
  assert.equal(all('SELECT step_ordinal FROM fleet_rotate_child_ref WHERE operation_id=?',[h.op]).length,2);
  assert.equal('isTransaction' in db?db.isTransaction:db.inTransaction,true);
  if(pair){pair.invalidator.invalidateJointSession();assert.throws(()=>completedRole.assertExactServiceSeedInJointSession(),/invalidated/);}
 }finally{if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}
});
