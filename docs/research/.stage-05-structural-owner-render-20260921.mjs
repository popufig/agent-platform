import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS } from '../../skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const manifest='skeleton/runtime/src/platform/final-v12-active-position-manifest.ts',manifestBytes=readFileSync(manifest,'utf8');
assert.equal(hash(manifestBytes),'63b9a99728f3a1b4de3d83a6d6fbaa28192e4a7b88bb1f0da09874c617bf6e20');
const censusPath=root+'stage-05-structural-input-census-20260917.json',censusBytes=readFileSync(censusPath);
assert.equal(hash(censusBytes),'2c09719ae9c59ec9788e7ca76d3c0c2536d07898459ea3574804d9e1827850bc');
const census=JSON.parse(censusBytes);assert.deepEqual(census.observations[0].sqlOrigins,census.observations[1].sqlOrigins);assert.deepEqual(census.observations[0].internal,census.observations[1].internal);
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const sf=ts.createSourceFile(manifest,manifestBytes,ts.ScriptTarget.Latest,true);let positions;
for(const s of sf.statements)if(ts.isVariableStatement(s))for(const d of s.declarationList.declarations)if(d.name.getText(sf)==='literalPositions')positions=JSON.parse(d.initializer.getText(sf));
const origins=census.observations[0].sqlOrigins,explicit=[];
for(const o of origins){
 assert.equal(hash(readFileSync(o.source)),o.sourceSha256);
 const item=o.slot.startsWith('CATALOG:')?CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS.find(x=>x.name===o.name):positions.find(x=>x.slot_id===o.slot);
 const sql=o.slot.startsWith('CATALOG:')?item.sql:item.sql_statements[0];assert.equal(hash(sql),o.sourceSqlSha256);assert.equal(o.byteExact,true);
 explicit.push({type:o.type,name:o.name,table:o.table,sql});
}
const compare=(a,b)=>Buffer.compare(Buffer.from(a.type),Buffer.from(b.type))||Buffer.compare(Buffer.from(a.name),Buffer.from(b.name));explicit.sort(compare);
const implicit=census.observations[0].internal.map(({type,name,table})=>({type,name,table})).sort(compare);
assert.equal(explicit.length,660);assert.equal(implicit.length,255);assert.equal(explicit.filter(x=>x.type==='table').length,87);
assert(!explicit.some(x=>x.name==='sqlite_sequence'||/\bAUTOINCREMENT\b/i.test(x.sql)));
assert.equal(new Set([...explicit,...implicit].map(x=>x.name.replace(/[A-Z]/g,c=>c.toLowerCase()))).size,915);
const expected='// Generated comparison metadata only; never executed as owner SQL. No digest is used.\n'+
 'const STRUCTURAL_EXPECTED_EXPLICIT = Object.freeze('+JSON.stringify(explicit,null,2)+'.map(row => Object.freeze(row)));\n'+
 'const STRUCTURAL_EXPECTED_IMPLICIT = Object.freeze('+JSON.stringify(implicit,null,2)+'.map(row => Object.freeze(row)));\n';
let factory=`
import { DatabaseSync as StructuralNodeDatabase } from 'node:sqlite';
import type { StatementSync as StructuralNodeStatement } from 'node:sqlite';
import { createRequire } from 'node:module';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import { assertRegistryJointDatabaseSessionLifetimePairActiveV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type { RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
const StructuralBetterDatabase = createRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof BetterSqlite;
const structuralNodePrepare = StructuralNodeDatabase.prototype.prepare;
const structuralBetterPrepare = StructuralBetterDatabase.prototype.prepare;
export interface ControlPlanePublicationStructuralSessionRoleV12 {
  assertGlobalPublicationStructureExactInJointSession(): void;
}
export interface ControlPlanePublicationStructuralSessionRoleFactoryV12 {
  readonly completed: CompletedStructuralConstructionCandidate;
  readonly active: ActiveStructuralConstructionCandidate;
}
`;
for(const [phase,driver,statement,prepare,integer]of [['Completed','BetterSqlite.Database','BetterSqlite.Statement','structuralBetterPrepare','safeIntegers'],['Active','StructuralNodeDatabase','StructuralNodeStatement','structuralNodePrepare','setReadBigInts']]){
 const low=phase.toLowerCase(),native=phase==='Completed'?'StructuralBetterDatabase':'StructuralNodeDatabase';
 factory+=`
export interface ${phase}StructuralConstructionCandidate {
  create${phase}StructuralRole(lifetime: RegistryJointDatabaseSessionLifetimeV12, acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12, raw: ${driver}): ControlPlanePublicationStructuralSessionRoleV12;
  assert${phase}StructuralRole(role: ControlPlanePublicationStructuralSessionRoleV12, lifetime: RegistryJointDatabaseSessionLifetimeV12, acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12): void;
}
interface ${phase}StructuralRecordCandidate {
  readonly factory: ${phase}StructuralConstructionCandidate;
  readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly explicit: ${statement}; readonly implicit: ${statement}; readonly temporary: ${statement};
  readonly markers: ${statement}; readonly foreignKeys: ${statement}; readonly quick: ${statement};
  used: boolean;
  readonly closed: Error;
}
const ${low}StructuralRoles = new WeakMap<object,${phase}StructuralRecordCandidate>();
function require${phase}StructuralRole(role: ControlPlanePublicationStructuralSessionRoleV12): ${phase}StructuralRecordCandidate {
  const record=${low}StructuralRoles.get(role);
  if(record===undefined)throw new TypeError('${phase} structural role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);
  return record;
}
function publish${phase}StructuralRole(record: ${phase}StructuralRecordCandidate): ControlPlanePublicationStructuralSessionRoleV12 {
  const role: ControlPlanePublicationStructuralSessionRoleV12=Object.freeze({
    assertGlobalPublicationStructureExactInJointSession(this: ControlPlanePublicationStructuralSessionRoleV12): void {
      const own=require${phase}StructuralRole(this);
      if(this!==role||own!==record)throw new TypeError('${phase} structural method receiver');
      if(own.used)throw own.closed;
      own.used=true;
      const explicit=own.explicit.all();
      const implicit=own.implicit.all();
      const temporary=own.temporary.all();
      const markers=own.markers.all();
      const foreignKeys=own.foreignKeys.all();
      const quick=own.quick.all();
      assertStructuralObservationsCandidate(explicit,implicit,temporary,markers,foreignKeys,quick);
    },
  });
  ${low}StructuralRoles.set(role,record);return role;
}
function create${phase}StructuralConstructionCandidate(): ${phase}StructuralConstructionCandidate {
  const factory: ${phase}StructuralConstructionCandidate=Object.freeze({
    create${phase}StructuralRole(this: ${phase}StructuralConstructionCandidate,lifetime: RegistryJointDatabaseSessionLifetimeV12,acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,raw: ${driver}): ControlPlanePublicationStructuralSessionRoleV12 {
      if(this!==factory)throw new TypeError('${phase} structural factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      // Necessary phase/Proxy check, not first native-origin or opener proof.
      if(typeof raw!=='object'||raw===null||structuralNativeTypes.isProxy(raw)||!(raw instanceof ${native}))throw new TypeError('${phase} structural native driver');
`;
 for(const [name,sql]of [['explicit','EXPLICIT'],['implicit','IMPLICIT'],['temporary','TEMP'],['markers','MARKERS'],['foreignKeys','FK'],['quick','QUICK']])factory+=`      const ${name}=Reflect.apply(${prepare},raw,[STRUCTURAL_${sql}_SQL]) as ${statement};
      ${name}.${integer}(true);
`;
 factory+=`      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      const record: ${phase}StructuralRecordCandidate={factory,lifetime,acceptor,explicit,implicit,temporary,markers,foreignKeys,quick,used:false,closed:new Error('${phase} structural role already used')};
      return publish${phase}StructuralRole(record);
    },
    assert${phase}StructuralRole(this: ${phase}StructuralConstructionCandidate,role: ControlPlanePublicationStructuralSessionRoleV12,lifetime: RegistryJointDatabaseSessionLifetimeV12,acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12): void {
      if(this!==factory)throw new TypeError('${phase} structural factory receiver');
      const record=require${phase}StructuralRole(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('${phase} structural expected factory/session');
    },
  });return factory;
}
`;
}
factory+=`
export function createControlPlanePublicationStructuralSessionRoleFactoryCandidate(): ControlPlanePublicationStructuralSessionRoleFactoryV12 {
  return Object.freeze({completed:createCompletedStructuralConstructionCandidate(),active:createActiveStructuralConstructionCandidate()});
}
`;
const text=expected+'\n'+readFileSync(root+'.stage-05-structural-validator-body-20260921.ts','utf8')+'\n'+factory;
const path=root+'.stage-05-structural-owner-draft-20260921.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);
else{assert(!existsSync(path),'append-only draft');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch',maxBuffer:2_000_000});}
console.log(JSON.stringify({path,sha256:hash(text),explicit:660,implicit:255,tables:87,sequenceTables:0}));
