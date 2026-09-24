import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-structural-owner-draft-20260922-r2.ts',source=readFileSync(path,'utf8');
const exposes=['STRUCTURAL_EXPECTED_EXPLICIT','STRUCTURAL_EXPECTED_IMPLICIT','STRUCTURAL_EXPLICIT_SQL','STRUCTURAL_IMPLICIT_SQL','STRUCTURAL_TEMP_SQL','STRUCTURAL_MARKERS_SQL','STRUCTURAL_FK_SQL','STRUCTURAL_QUICK_SQL','StructuralStoredCorruptionCandidate','assertStructuralObjectsCandidate','assertStructuralMarkersCandidate','assertStructuralObservationsCandidate','completedStructuralRoles','activeStructuralRoles'];
let serial=0;
async function load(text=source){
 text=text.replaceAll("'./.stage-05-frame-auth-literal-draft-20260921.ts'",JSON.stringify(pathToFileURL(resolve('docs/research/.stage-05-frame-auth-literal-draft-20260921.ts')).href));
 text=text.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+exposes.join(',')+' };\n// '+serial++).toString('base64'));
}
const api=await load(),C=api.StructuralStoredCorruptionCandidate;
const objectRows=(items,implicit=false)=>items.map(x=>Object.fromEntries(['type','name','table','sql'].flatMap(k=>{
 const value=implicit&&k==='sql'?null:x[k];return[[k+'_storage',value===null?'null':'text'],[k+'_value',value===null?null:Buffer.from(value)]];
})));
const goodExplicit=objectRows(api.STRUCTURAL_EXPECTED_EXPLICIT),goodImplicit=objectRows(api.STRUCTURAL_EXPECTED_IMPLICIT,true);
const marker=(component,version,time)=>({component_storage:'text',component_value:Buffer.from(component),version_storage:'integer',version_value:version,time_storage:'integer',time_value:time});
const goodMarkers=()=>[marker('registry',7n,1n),marker('route-turn-authority',12n,2n)];
const createFactory=()=>api.createControlPlanePublicationStructuralSessionRoleFactoryCandidate();
function database(t,phase,markers=true){
 const db=phase==='Completed'?new Better(':memory:'):new DatabaseSync(':memory:');t.after(()=>db.close());
 db.exec('PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF');
 const rank={table:0,view:1,index:2,trigger:3};
 for(const o of [...api.STRUCTURAL_EXPECTED_EXPLICIT].sort((a,b)=>rank[a.type]-rank[b.type]))db.exec(o.sql);
 if(markers)db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,1),('route-turn-authority',12,2)");
 return db;
}
function make(phase,db,outer=createFactory(),pair=R.createRegistryJointDatabaseSessionLifetimePairV12()){
 const factory=outer[phase.toLowerCase()],role=factory['create'+phase+'StructuralRole'](pair.lifetime,pair.acceptor,db);
 return {phase,db,outer,pair,factory,role,assert(){return factory['assert'+phase+'StructuralRole'](role,pair.lifetime,pair.acceptor);}};
}
function use(x){return x.role.assertGlobalPublicationStructureExactInJointSession();}
test('complete literal generation and both concrete phases strictly typecheck',()=>{
 execFileSync(process.execPath,['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','docs/research/.stage-05-structural-owner-render-20260922-r2.mjs','--check']);
 const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 const creator=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='createControlPlanePublicationStructuralSessionRoleFactoryCandidate');assert.equal(creator.parameters.length,0);
 assert.deepEqual(Object.keys(createFactory()),['completed','active']);assert.notEqual(createFactory().completed,createFactory().completed);
 assert.equal(api.STRUCTURAL_EXPECTED_EXPLICIT.length,660);assert.equal(api.STRUCTURAL_EXPECTED_IMPLICIT.length,255);
 assert(Object.isFrozen(api.STRUCTURAL_EXPECTED_EXPLICIT));assert(api.STRUCTURAL_EXPECTED_EXPLICIT.every(Object.isFrozen));
 for(const phase of ['Completed','Active']){
  const publisher=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='publish'+phase+'StructuralRole');assert(!/\braw\b/.test(publisher.getText(sf)));
  const record=sf.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text===phase+'StructuralRecordCandidate');assert(!record.members.some(n=>n.name.getText(sf)==='raw'));
 }
 assert(!source.includes('normalizeSql'));assert(!source.includes('.trim('));assert(!source.includes('.exec('));assert(!source.includes('.run('));assert(!source.includes('.close('));
});
test('every explicit and implicit object tuple rejects each changed coordinate, missing and extra rows',()=>{
 let mutations=0;
 for(const [rows,other,isImplicit]of [[goodExplicit,goodImplicit,false],[goodImplicit,goodExplicit,true]]){
  for(let i=0;i<rows.length;i++)for(const field of ['type','name','table','sql']){
   const changed=[...rows];changed[i]={...rows[i],[field+'_value']:isImplicit&&field==='sql'?Buffer.from('forged'):Buffer.concat([rows[i][field+'_value'],Buffer.from(' ')])};
   assert.throws(()=>isImplicit?api.assertStructuralObjectsCandidate(other,changed):api.assertStructuralObjectsCandidate(changed,other),C);mutations++;
  }
 }
 assert.equal(mutations,3660);
 for(const e of [goodExplicit.slice(1),[...goodExplicit,goodExplicit[0]]])assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),C);
 for(const i of [goodImplicit.slice(1),[...goodImplicit,goodImplicit[0]]])assert.throws(()=>api.assertStructuralObjectsCandidate(goodExplicit,i),C);
});
test('BINARY SQL is not trimmed and ASCII case aliases do not become an accepted namespace',()=>{
 const whitespace=api.STRUCTURAL_EXPECTED_EXPLICIT.findIndex(x=>x.sql!==x.sql.trim());assert(whitespace>=0);
 const e=[...goodExplicit];e[whitespace]={...e[whitespace],sql_value:Buffer.from(api.STRUCTURAL_EXPECTED_EXPLICIT[whitespace].sql.trim())};assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),C);
 const caseAlias=[...goodExplicit];caseAlias[0]={...caseAlias[0],name_value:Buffer.from(api.STRUCTURAL_EXPECTED_EXPLICIT[0].name.toUpperCase())};assert.throws(()=>api.assertStructuralObjectsCandidate(caseAlias,goodImplicit),C);
 const reversed=[...goodExplicit].reverse();assert.throws(()=>api.assertStructuralObjectsCandidate(reversed,goodImplicit),C);
});
test('schema native projection distinguishes stored corruption from malformed native contracts without traps',()=>{
 let traps=0;const hostile=new Proxy({}, {get(){traps++;throw Error('trap');},getPrototypeOf(){traps++;throw Error('trap');},ownKeys(){traps++;throw Error('trap');}});
 const e=[...goodExplicit];e[0]=hostile;assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),TypeError);
 e[0]={...goodExplicit[0],name_value:hostile};assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),TypeError);assert.equal(traps,0);
 e[0]={...goodExplicit[0],name_value:Buffer.from([0x80])};assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),C);
 e[0]={...goodExplicit[0],name_storage:'blob'};assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),C);
 e[0]={...goodExplicit[0],name_value:new Uint8Array(new SharedArrayBuffer(4))};assert.throws(()=>api.assertStructuralObjectsCandidate(e,goodImplicit),TypeError);
});
test('exact markers: cardinality, names, versions, storage, signed-64 nonnegative time and registry-before-authority',()=>{
 api.assertStructuralMarkersCandidate(goodMarkers());api.assertStructuralMarkersCandidate([marker('registry',7n,0n),marker('route-turn-authority',12n,0n)]);
 api.assertStructuralMarkersCandidate([marker('registry',7n,(1n<<63n)-1n),marker('route-turn-authority',12n,(1n<<63n)-1n)]);
 const bad=[[],goodMarkers().slice(0,1),[...goodMarkers(),goodMarkers()[0]],goodMarkers().reverse(),
  [marker('REGISTRY',7n,1n),goodMarkers()[1]],[marker('registry',8n,1n),goodMarkers()[1]],
  [goodMarkers()[0],marker('route-turn-authority',11n,2n)],[marker('registry',7n,-1n),goodMarkers()[1]],
  [marker('registry',7n,3n),goodMarkers()[1]],[{...goodMarkers()[0],time_storage:'text'},goodMarkers()[1]]];
 for(const rows of bad)assert.throws(()=>api.assertStructuralMarkersCandidate(rows),C);
 for(const time of [1,1n<<63n])assert.throws(()=>api.assertStructuralMarkersCandidate([marker('registry',7n,time),goodMarkers()[1]]),TypeError);
});
test('TEMP/FK/quick-check predicates reject independently with exact quick-check cardinality and value',()=>{
 const check=(temporary=[],foreignKeys=[],quick=[{quick_check:'ok'}])=>api.assertStructuralObservationsCandidate(goodExplicit,goodImplicit,temporary,goodMarkers(),foreignKeys,quick);
 assert.equal(check(),undefined);assert.throws(()=>check([{name:'shadow'}]),C);assert.throws(()=>check([],[{table:'orphan'}]),C);
 for(const quick of [[],[{quick_check:'ok'},{quick_check:'ok'}],[{quick_check:'OK'}],[{quick_check:'not ok'}]])assert.throws(()=>check([],[],quick),C);
 assert.throws(()=>check([],[],[{quick_check:'ok',extra:1}]),TypeError);
});
for(const phase of ['Completed','Active']){
 test(phase+': real 660-object/255-autoindex schema, exact two markers and empty business tables',t=>{
  const db=database(t,phase),x=make(phase,db);x.assert();x.assert();assert.equal(use(x),undefined);assert.throws(()=>use(x),/already used/);
  assert.equal(db.prepare('SELECT count(*) AS n FROM platform_sessions').get().n,0);assert.equal(db.prepare('SELECT count(*) AS n FROM platform_schema_migrations').get().n,2);
 });
 test(phase+': markerless complete DDL is not completion; native marker corruption is rejected',t=>{
  const db=database(t,phase,false);assert.throws(()=>use(make(phase,db)),C);
  db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,3),('route-turn-authority',12,2)");assert.throws(()=>use(make(phase,db)),C);
 });
 test(phase+': real extra TEMP/main objects, changed trigger and sequence residue each reject',t=>{
  const db=database(t,phase);
  for(const sql of ['CREATE TEMP TABLE shadow(x)','CREATE TABLE unexpected(x)',
   'DROP TRIGGER platform_schema_migrations_no_delete',
   'CREATE TABLE sequence_residue(id INTEGER PRIMARY KEY AUTOINCREMENT); DROP TABLE sequence_residue']){
   db.exec('SAVEPOINT structural_mutant');try{db.exec(sql);assert.throws(()=>use(make(phase,db)),C);}finally{db.exec('ROLLBACK TO structural_mutant; RELEASE structural_mutant');}
  }
  assert.equal(use(make(phase,db)),undefined);
 });
 test(phase+': factory/phase/session/receiver and invalidation checks precede native semantic reads',t=>{
  const db=database(t,phase),x=make(phase,db),foreign=R.createRegistryJointDatabaseSessionLifetimePairV12(),other=createFactory()[phase.toLowerCase()];
  const assertName='assert'+phase+'StructuralRole';assert.throws(()=>other[assertName](x.role,x.pair.lifetime,x.pair.acceptor),/factory\/session/);
  assert.throws(()=>x.factory[assertName](x.role,foreign.lifetime,foreign.acceptor),/factory\/session/);
  for(const role of [{...x.role},new Proxy(x.role,{}),{}])assert.throws(()=>x.factory[assertName](role,x.pair.lifetime,x.pair.acceptor),/not genuine/);
  const second=make(phase,db,x.outer,x.pair);assert.throws(()=>Reflect.apply(x.role.assertGlobalPublicationStructureExactInJointSession,second.role,[]),/method receiver/);
  const map=phase==='Completed'?api.completedStructuralRoles:api.activeStructuralRoles,record=map.get(x.role);let calls=0;
  record.explicit.all=()=>{calls++;throw Error('must not read');};x.pair.invalidator.invalidateJointSession();assert.throws(()=>x.assert(),/invalidated/);assert.throws(()=>use(x),/invalidated/);assert.equal(calls,0);
 });
 test(phase+': native read faults preserve error and close the one-shot role, no retry or early success',t=>{
  const db=database(t,phase),map=phase==='Completed'?api.completedStructuralRoles:api.activeStructuralRoles;
  for(const key of ['explicit','implicit','temporary','markers','foreignKeys','quick']){
   const x=make(phase,db),record=map.get(x.role),error=Object.freeze({phase,key});let calls=0;record[key].all=()=>{calls++;throw error;};
   assert.throws(()=>use(x),e=>e===error);assert.throws(()=>use(x),/already used/);assert.equal(calls,1);
  }
  const x=make(phase,db),record=map.get(x.role);let later=0;record.explicit.all=()=>[];record.quick.all=()=>{later++;throw Error('must not reach integrity');};assert.throws(()=>use(x),C);assert.equal(later,0);
 });
}
test('phase subcaps reject cross-phase genuine roles and native drivers, no caller manifest authority',t=>{
 const node=database(t,'Active'),better=database(t,'Completed'),outer=createFactory(),pair=R.createRegistryJointDatabaseSessionLifetimePairV12();
 const active=make('Active',node,outer,pair),completed=make('Completed',better,outer,pair);
 assert.throws(()=>outer.active.assertActiveStructuralRole(completed.role,pair.lifetime,pair.acceptor),/not genuine/);
 assert.throws(()=>outer.completed.assertCompletedStructuralRole(active.role,pair.lifetime,pair.acceptor),/not genuine/);
 assert.throws(()=>outer.active.createActiveStructuralRole(pair.lifetime,pair.acceptor,better),/native driver/);
 assert.throws(()=>outer.completed.createCompletedStructuralRole(pair.lifetime,pair.acceptor,node),/native driver/);
 let traps=0;const poison=new Proxy({}, {get(){traps++;throw Error('caller manifest');}});api.createControlPlanePublicationStructuralSessionRoleFactoryCandidate(poison);assert.equal(traps,0);
 assert.throws(()=>outer.active.createActiveStructuralRole({assertJointSessionActive(){}},{assertJointSessionLifetimeActive(){}},poison));assert.equal(traps,0);
});
for(const phase of ['Completed','Active'])test(phase+': every prepare/integer boundary and reentrant invalidation publishes no role',async t=>{
 const db=database(t,phase),isNode=phase==='Active',native=isNode?'Node':'Better',prepareName='structural'+native+'Prepare',constructor=isNode?'StructuralNodeDatabase':'StructuralBetterDatabase',integer=isNode?'setReadBigInts':'safeIntegers';
 const needle='const '+prepareName+' = '+constructor+'.prototype.prepare;';assert(source.includes(needle));
 const text=source.replace(needle,`
 let cut=null,observer=()=>{},index=0,published=0;const trace=[];
 function mark(step){trace.push(step);observer(step);if(cut?.step===step)throw cut.error;}
 export function setConstructionCut(step,error){cut={step,error};}
 export function setConstructionObserver(fn){observer=fn;}
 export function constructionObservation(){return {trace:[...trace],published};}
 const ${prepareName}=function(sql){
  const ordinal=++index;mark(ordinal+':prepare:before');
  const statement=Reflect.apply(${constructor}.prototype.prepare,this,[sql]);mark(ordinal+':prepare:after');
  const integers=statement.${integer};statement.${integer}=function(flag){mark(ordinal+':integers:before');const value=Reflect.apply(integers,this,[flag]);mark(ordinal+':integers:after');return value;};
  return statement;
 };
 `).replace(phase.toLowerCase()+'StructuralRoles.set(role,record);','published++;'+phase.toLowerCase()+'StructuralRoles.set(role,record);');
 for(let ordinal=1;ordinal<=6;ordinal++)for(const step of ['prepare:before','prepare:after','integers:before','integers:after']){
  const a=await load(text),pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),f=a.createControlPlanePublicationStructuralSessionRoleFactoryCandidate()[phase.toLowerCase()],cut=ordinal+':'+step,error=Object.freeze({phase,cut});
  a.setConstructionCut(cut,error);assert.throws(()=>f['create'+phase+'StructuralRole'](pair.lifetime,pair.acceptor,db),e=>e===error);
  const observation=a.constructionObservation();assert.equal(observation.published,0);assert.equal(observation.trace.at(-1),cut);
  R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(pair.lifetime,pair.acceptor);
 }
 const a=await load(text),pair=R.createRegistryJointDatabaseSessionLifetimePairV12();a.setConstructionObserver(step=>{if(step==='6:integers:after')pair.invalidator.invalidateJointSession();});
 assert.throws(()=>a.createControlPlanePublicationStructuralSessionRoleFactoryCandidate()[phase.toLowerCase()]['create'+phase+'StructuralRole'](pair.lifetime,pair.acceptor,db),/invalidated/);assert.equal(a.constructionObservation().published,0);
});
test('executed omission mutants expose marker-time ordering and one-shot enforcement',async t=>{
 const noOrder=source.replace('first<0n||last<0n||first>last','first<0n||last<0n');assert.notEqual(noOrder,source);const a=await load(noOrder);
 assert.throws(()=>assert.throws(()=>a.assertStructuralMarkersCandidate([marker('registry',7n,3n),marker('route-turn-authority',12n,2n)])),e=>e.code==='ERR_ASSERTION');
 const reusable=source.replaceAll('      if(own.used)throw own.closed;','');assert.notEqual(reusable,source);const b=await load(reusable),db=database(t,'Active'),pair=R.createRegistryJointDatabaseSessionLifetimePairV12();
 const role=b.createControlPlanePublicationStructuralSessionRoleFactoryCandidate().active.createActiveStructuralRole(pair.lifetime,pair.acceptor,db);role.assertGlobalPublicationStructureExactInJointSession();
 assert.throws(()=>assert.throws(()=>role.assertGlobalPublicationStructureExactInJointSession(),/already used/),e=>e.code==='ERR_ASSERTION');
});

for(const phase of ['Completed','Active'])test(phase+': schema and marker barriers precede later native work, including a real hostile view',async t=>{
 const db=database(t,phase),map=phase==='Completed'?api.completedStructuralRoles:api.activeStructuralRoles;
 db.exec('DROP TABLE platform_schema_migrations');
 db.exec(`CREATE VIEW platform_schema_migrations AS SELECT json_extract('malformed JSON', '$') AS component, 7 AS version, 1 AS applied_at_ms`);
 const x=make(phase,db),record=map.get(x.role),native=record.markers.all;let reads=0;
 record.markers.all=function(){reads++;return Reflect.apply(native,this,[]);};
 assert.throws(()=>Reflect.apply(native,record.markers,[]),/malformed JSON/);
 assert.throws(()=>use(x),C);assert.equal(reads,0);
 const old=await load(readFileSync('docs/research/.stage-05-structural-owner-draft-20260921.ts','utf8'));
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12();
 const oldRole=old.createControlPlanePublicationStructuralSessionRoleFactoryCandidate()[phase.toLowerCase()]['create'+phase+'StructuralRole'](pair.lifetime,pair.acceptor,db);
 assert.throws(()=>oldRole.assertGlobalPublicationStructureExactInJointSession(),/malformed JSON/);
});
test('marker failure also fences both native integrity reads',t=>{
 const db=database(t,'Active',false);db.exec(`INSERT INTO platform_schema_migrations VALUES ('registry',7,3),('route-turn-authority',12,2)`);
 const x=make('Active',db),record=api.activeStructuralRoles.get(x.role);let calls=0;
 record.foreignKeys.all=record.quick.all=()=>{calls++;throw Error('must not read');};assert.throws(()=>use(x),C);assert.equal(calls,0);
});
