// Read-only independent source/manifest comparison. No generator import, writes, PATH search or network.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
assert.equal(process.versions.node,'24.15.0');
assert.equal(process.argv.length,4,'runtime and explicit TypeScript 5.9.3 parser directory required');
const runtime=resolve(process.argv[2]),parser=resolve(process.argv[3]),require=createRequire(import.meta.url);
assert.equal(require(parser+'/package.json').version,'5.9.3');
const ts=require(parser);
const catalogue=[
 'platform/session-mutation-v12-schema.ts','platform/session-interaction-event-v12-schema.ts','platform/session-tree-navigation-v12-schema.ts',
 'platform/session-route-v12-schema.ts','platform/session-lifecycle-v12-schema.ts','platform/session-startup-v12-schema.ts',
 'platform/session-workspace-v12-schema.ts','platform/session-retirement-v12-schema.ts','platform/session-authority-v12-cross-guards.ts',
 'scope-command-authority-schema-v12.ts','rotate-authority-schema-v12.ts','scope-claim-recovery-authority-schema-v12.ts',
 'scope-command-rotate-composition-schema-v12.ts','platform/session-execution-v12-schema.ts','platform/session-proof-ledger-v12-schema.ts',
 'platform/ordinary-admin-mutation-purposes-v12-schema.ts','platform/session-genesis-v12.ts','platform/assertion-consumption-v12.ts',
 'platform/session-transcript-action-v12-schema.ts','platform/session-transcript-action-v12-codec.ts','platform/session-transcript-action-v12-operations.ts',
 'platform/session-effect-outbox-v12-operations.ts','platform/session-runtime-producer-v12-bridge.ts','platform/sandbox-profile-v1.ts',
 'platform/canonical-final-v12-model-profile.ts','platform/service-principal-namespace-v12-schema.ts','platform/registry-agent-assets-v12-schema.ts',
 'platform/registry-configuration-c-v12-schema.ts','platform/registry-identity-ingress-v12-schema.ts','platform/registry-admin-policy-v12-schema.ts',
 'platform/registry-operations-cross-guards-v12-schema.ts','deployment-binding-authority-v4-schema.ts','platform/service-principal-seed-v1.ts',
 'platform/registry-configuration-v2.ts','platform/identity-ingress-crypto-v2.ts','platform/registry-agent-assets-v2.ts','platform/registry-admin-policy-v12.ts',
 'platform/registry-agent-assets-v12-operations.ts','platform/registry-agent-configuration-v12-operations.ts','deployment-binding-v4.ts',
 'deployment-binding-v4-authority.ts','deployment-binding-file-v4.ts','deployment-binding-repair-v4.ts','platform/final-v12-unknown-commit-temporal-carrier.ts',
];
assert.equal(new Set(catalogue).size,catalogue.length);
const expected={PRIVATE_PREDICATE:new Map(),FIXED_METHOD_CONTRACT:new Map(),SCHEMA_CONTRACT:new Map(),OWNER_CONTRACT:new Map()};
for(const file of catalogue){
 const modulePath='skeleton/runtime/src/'+file;
 const source=ts.createSourceFile(file,readFileSync(runtime+'/src/'+file,'utf8'),ts.ScriptTarget.Latest,true);
 const key=name=>modulePath+':'+name;
 for(const statement of source.statements){
  // Reject unsupported export forms explicitly, rather than silently omitting them
  // in both a generator and a regex-derived expected set.
  assert.ok(!ts.isExportDeclaration(statement)&&!ts.isExportAssignment(statement),
   file+': re-export/default export requires an explicit position contract');
  const exported=ts.getCombinedModifierFlags(statement)&ts.ModifierFlags.Export;
  if(exported){
   assert.equal(Boolean(ts.getCombinedModifierFlags(statement)&ts.ModifierFlags.Default),false,file+': default export');
   const declarations=ts.isVariableStatement(statement)?statement.declarationList.declarations:[statement];
   for(const declaration of declarations){
    assert.ok(declaration.name&&ts.isIdentifier(declaration.name),file+': public name must be explicit');
    expected[catalogue.indexOf(file)<13?'SCHEMA_CONTRACT':'OWNER_CONTRACT']
     .set(key(declaration.name.text),declaration.getText(source));
   }
  }
  if(!exported){
   if(ts.isFunctionDeclaration(statement)&&statement.body&&statement.name)
    expected.PRIVATE_PREDICATE.set(key(statement.name.text),statement.getText(source));
   if(ts.isVariableStatement(statement))for(const binding of statement.declarationList.declarations){
    const value=binding.initializer;
    if(value&&(value.kind===ts.SyntaxKind.ArrowFunction||value.kind===ts.SyntaxKind.FunctionExpression)){
     assert.ok(ts.isIdentifier(binding.name));expected.PRIVATE_PREDICATE.set(key(binding.name.text),binding.getText(source));
    }
   }
  }
  // B0 deliberately positions complete schema interfaces, not B-role fixed methods.
  const b0=catalogue.indexOf(file)<13;
  if(exported&&!b0&&ts.isInterfaceDeclaration(statement))for(const member of statement.members){
   if(ts.isMethodSignature(member)||(ts.isPropertySignature(member)&&member.type?.kind===ts.SyntaxKind.FunctionType)){
    assert.ok(member.name&&ts.isIdentifier(member.name),'fixed callable requires a literal identifier');
    expected.FIXED_METHOD_CONTRACT.set(key(statement.name.text+'.'+member.name.text),JSON.stringify({interface:statement.name.text,signature:member.getText(source)}));
   }
  }
 }
}
const {FINAL_V12_ACTIVE_POSITIONS:positions}=await import(pathToFileURL(runtime+'/src/platform/final-v12-active-position-manifest.ts').href);
const controls=[];
for(const kind of Object.keys(expected)){
 const wanted=expected[kind],verify=records=>{
  const actual=records.filter(p=>p.record_kind===kind);
  assert.deepEqual(actual.map(p=>p.module_path+':'+p.owned_export_or_operation).sort(),[...wanted.keys()].sort(),kind+' exhaustive source set');
  for(const p of actual)assert.deepEqual(p.constraint_signatures,[wanted.get(p.module_path+':'+p.owned_export_or_operation)],kind+' exact literal contract');
 };
 verify(positions);const first=positions.find(p=>p.record_kind===kind);assert.ok(first);
 assert.throws(()=>verify(positions.filter(p=>p!==first)),assert.AssertionError);controls.push(kind+' omission');
 assert.throws(()=>verify([...positions,first]),assert.AssertionError);controls.push(kind+' addition');
 assert.throws(()=>verify(positions.map(p=>p===first?{...p,constraint_signatures:['forged']}:p)),assert.AssertionError);controls.push(kind+' literal substitution');
}
console.log(JSON.stringify({status:'READ-ONLY INDEPENDENT SOURCE EXHAUSTIVENESS PASS',catalogue:catalogue.length,
 privatePredicates:expected.PRIVATE_PREDICATE.size,fixedMethods:expected.FIXED_METHOD_CONTRACT.size,
 schemaContracts:expected.SCHEMA_CONTRACT.size,ownerContracts:expected.OWNER_CONTRACT.size,negativeControls:controls},null,2));
