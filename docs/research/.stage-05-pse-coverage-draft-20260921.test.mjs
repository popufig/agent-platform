import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-pse-coverage-draft-20260921.ts',source=readFileSync(path,'utf8');
async function evaluate(text,names){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };').toString('base64'));
}
const names=['B1_SESSION_ALLOCATOR_GAPS_SQL','B1SessionAllocatorGapCandidate','assertB1SessionAllocatorCoverageCandidate'];
const api=await evaluate(source,names),check=api.assertB1SessionAllocatorCoverageCandidate,G=api.B1SessionAllocatorGapCandidate;
const pse=await evaluate(readFileSync('docs/research/.stage-05-pse-intrinsic-draft-20260921.ts','utf8'),['PSE_ALL_SQL','validatePSEAllIntrinsicCandidate']);
test('completed B1-only fixed coverage source typechecks without new PSE SQL or exported reader',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 assert.deepEqual([...api.B1_SESSION_ALLOCATOR_GAPS_SQL.matchAll(/FROM main\.(\w+)/g)].map(m=>m[1]),['platform_sessions','platform_workspace_generation_allocators']);
 assert(!/\?|SELECT\s+\*|LIMIT|platform_session_execution/.test(api.B1_SESSION_ALLOCATOR_GAPS_SQL));
});
test('gap is stored incompleteness only after all required native observations finish',()=>{
 check([]);assert.throws(()=>check([{missing_allocator:1n}]),G);
 const failure=Object.freeze({readFailure:true});let steps=0;
 function* rows(){steps++;yield {missing_allocator:1n};steps++;throw failure;}
 assert.throws(()=>check(rows()),e=>e===failure);assert.equal(steps,2);
 for(const row of [{missing_allocator:1},{missing_allocator:0n},{missing_allocator:1n,extra:0},null])assert.throws(()=>check([row]),TypeError);
 let traps=0;const proxy=new Proxy({missing_allocator:1n},{get(){traps++;throw Error('trap');}});
 const accessor={get missing_allocator(){traps++;return 1n;}};
 for(const row of [proxy,accessor])assert.throws(()=>check([row]),TypeError);assert.equal(traps,0);
});
test('eager gap and omitted coverage mutants fail distinct execution oracles',async()=>{
 const eager=await evaluate(source.replace('gap = true;','throw new B1SessionAllocatorGapCandidate();'),names);
 const fail={native:true};function* rows(){yield {missing_allocator:1n};throw fail;}
 assert.throws(()=>assert.throws(()=>eager.assertB1SessionAllocatorCoverageCandidate(rows()),e=>e===fail),e=>e.code==='ERR_ASSERTION');
 const omitted=await evaluate(source.replace('if (gap) throw new B1SessionAllocatorGapCandidate();','void gap;'),names);
 assert.throws(()=>assert.throws(()=>omitted.assertB1SessionAllocatorCoverageCandidate([{missing_allocator:1n}]),omitted.B1SessionAllocatorGapCandidate),e=>e.code==='ERR_ASSERTION');
});

for(const driver of ['node:sqlite','better-sqlite3'])test(driver+': same-snapshot Session/allocator/PSE coverage directions',async t=>{
 const h=await createRealSessionGraphV12(t,driver,1,2);
 try{
  const schema=()=>h.all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
  const tables=['platform_sessions','platform_session_execution','platform_workspace_generation_allocators','route_scopes'];
  const snapshot=()=>tables.map(table=>h.all('SELECT * FROM '+table+' ORDER BY org_id,agent_id,session_id'));
  const originalSchema=schema(),original=snapshot(),S=Object.values(h.sessions[0].S);
  const gaps=()=>h.all(api.B1_SESSION_ALLOCATOR_GAPS_SQL);
  function damage(removed,inspect){
   h.db.exec('SAVEPOINT coverage_probe');h.db.exec('PRAGMA defer_foreign_keys=ON');
   try{
    // Deliberate offline-corruption simulation, not an authorized runtime write.
    for(const table of removed){
     for(const row of h.all("SELECT name FROM sqlite_schema WHERE type='trigger' AND tbl_name=?",[table]))h.db.exec('DROP TRIGGER "'+row.name.replaceAll('"','""')+'"');
     h.db.prepare('DELETE FROM '+table+' WHERE org_id=? AND agent_id=? AND session_id=?').run(...S);
    }
    // Restore exact DDL before observing structural/content results.
    for(const row of originalSchema)if(row.type==='trigger'&&removed.includes(row.tbl_name))h.db.exec(row.sql);
    assert.deepEqual(schema(),originalSchema);inspect();
   }finally{h.db.exec('ROLLBACK TO coverage_probe');h.db.exec('RELEASE coverage_probe');h.db.exec('PRAGMA defer_foreign_keys=OFF');}
   assert.deepEqual(snapshot(),original);assert.deepEqual(schema(),originalSchema);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
  }
  await t.test('healthy graph has exact nonnullable FK chain and no B1 coverage gap',()=>{
   for(const [child,parent] of [['platform_workspace_generation_allocators','platform_session_execution'],['platform_session_execution','platform_sessions']]){
    const edges=h.all('PRAGMA foreign_key_list('+child+')').filter(r=>r.table===parent).sort((a,b)=>Number(a.seq-b.seq));
    assert.deepEqual(edges.map(r=>[r.from,r.to]),['org_id','agent_id','session_id'].map(x=>[x,x]));
    const columns=h.all('PRAGMA table_xinfo('+child+')');for(const key of ['org_id','agent_id','session_id'])assert.equal(columns.find(c=>c.name===key).notnull,1n);
   }
   assert.deepEqual(gaps(),[]);check(gaps());pse.validatePSEAllIntrinsicCandidate(h.all(pse.PSE_ALL_SQL));
  });
  await t.test('missing allocator escapes FK and PSE-only scans but not B1 totality',()=>damage(['platform_workspace_generation_allocators'],()=>{
   assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);
   assert.equal(h.all(pse.PSE_ALL_SQL).length,2);pse.validatePSEAllIntrinsicCandidate(h.all(pse.PSE_ALL_SQL));
   assert.equal(gaps().length,1);assert.throws(()=>check(gaps()),G);
  }));
  await t.test('missing PSE with retained allocator is caught by the structural FK layer',()=>damage(['platform_session_execution'],()=>{
   const violations=h.all('PRAGMA foreign_key_check');assert(violations.some(v=>v.table==='platform_workspace_generation_allocators'&&v.parent==='platform_session_execution'));
   assert.deepEqual(gaps(),[]);assert.equal(h.all(pse.PSE_ALL_SQL).length,1);pse.validatePSEAllIntrinsicCandidate(h.all(pse.PSE_ALL_SQL));
  }));
  await t.test('removing PSE, allocator and lazy scope leaves clean exact schema/FKs, requiring B1 reverse coverage',()=>damage(['platform_workspace_generation_allocators','route_scopes','platform_session_execution'],()=>{
   assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);
   assert.equal(h.all(pse.PSE_ALL_SQL).length,1);pse.validatePSEAllIntrinsicCandidate(h.all(pse.PSE_ALL_SQL));
   assert.equal(gaps().length,1);assert.throws(()=>check(gaps()),G);
   const omitted=api.B1_SESSION_ALLOCATOR_GAPS_SQL.replace('    AND CAST(a.session_id AS BLOB) = CAST(s.session_id AS BLOB)\n','');
   assert.notEqual(omitted,api.B1_SESSION_ALLOCATOR_GAPS_SQL);assert.deepEqual(h.all(omitted),[],'another Session allocator masks the missing one when the Session key is omitted');
  }));
  await t.test('orphan PSE is caught by its exact Session parent FK, not by allocator existence',()=>damage(['platform_sessions'],()=>{
   assert(h.all('PRAGMA foreign_key_check').some(v=>v.table==='platform_session_execution'&&v.parent==='platform_sessions'));
   assert.deepEqual(gaps(),[]);assert.equal(h.all(pse.PSE_ALL_SQL).length,2);pse.validatePSEAllIntrinsicCandidate(h.all(pse.PSE_ALL_SQL));
  }));
  assert.deepEqual(snapshot(),original);assert.deepEqual(schema(),originalSchema);
  t.diagnostic(JSON.stringify({driver,sqlite:h.all('SELECT sqlite_version() AS v')[0].v,scope:'coverage-direction diagnostic; not full B1/PSE semantics or formal RED'}));
 }finally{h.db.close();}
});
