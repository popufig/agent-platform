// Read-only independent source/manifest comparison. No generator import, writes, PATH search or network.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve,relative,dirname} from 'node:path';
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
// Closed directory classification: an extra, missing or unclassified TS source fails.
const excludedGroups=[
  {
    "name": "testOnly",
    "reason": "Tests and private test adapters; no production owner credit.",
    "files": [
      "authority-test-route-support.ts",
      "control-plane-authority-ordering-child.ts",
      "control-plane-authority-race-child.ts",
      "control-plane-authority.test.ts",
      "deployment-binding-authority-schema-v12.test.ts",
      "deployment-binding-authority-v12.test.ts",
      "deployment-binding-authority-v4-schema.test.ts",
      "deployment-binding-file-repair-v4.test.ts",
      "deployment-binding-v3.test.ts",
      "deployment-binding-v4-authority.test.ts",
      "deployment-binding-v4.test.ts",
      "deployment-model-profile.test.ts",
      "docker-workspace-controller.test.ts",
      "fenced-session-storage.test.ts",
      "fleet-authority.test.ts",
      "fleet-crash-matrix.ts",
      "fleet-hard-loss-runtime-child.ts",
      "fleet-mutation-lock-child.ts",
      "fleet-mutation-lock.test.ts",
      "fleet-server-http-authority.test.ts",
      "fleet-server-http-test-support.ts",
      "fleet-server-http-tool-authority.test.ts",
      "fleet-server-renewal.test.ts",
      "fleet-server-shutdown-child.ts",
      "fleet-server-shutdown.test.ts",
      "fleet-server-workspace-durability.test.ts",
      "fleet-state-root.test.ts",
      "manifest-tools.test.ts",
      "mutation-link-authority-schema-v12.test.ts",
      "node-package-root-agreement.test.ts",
      "platform/agent-assets.test.ts",
      "platform/agent-config-v1.test.ts",
      "platform/assertion-consumption-v12-cross-driver.test.ts",
      "platform/canonical-final-v12-model-profile.test.ts",
      "platform/control-plane-publication-bootstrap.test.ts",
      "platform/control-plane-publication-catalog-v12.test.ts",
      "platform/control-plane-publication-kernel.test.ts",
      "platform/final-v12-active-physical-position.test.ts",
      "platform/final-v12-active-position-manifest.test.ts",
      "platform/final-v12-active-upstream-position.test.ts",
      "platform/final-v12-p-parent-schema.test.ts",
      "platform/final-v12-temporal-owner-real-parent.test.ts",
      "platform/final-v12-unknown-commit-temporal-carrier.test.ts",
      "platform/identity-ingress-crypto-v2.test.ts",
      "platform/ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts",
      "platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts",
      "platform/ordinary-admin-mutation-purposes-v12-schema.test.ts",
      "platform/policy-recovery.test.ts",
      "platform/registry-admin-policy-v12-agent-create-sqlite.test.ts",
      "platform/registry-admin-policy-v12-aggregate-reopen.test.ts",
      "platform/registry-admin-policy-v12-authority-wiring.test.ts",
      "platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts",
      "platform/registry-admin-policy-v12-dev-preview.test.ts",
      "platform/registry-admin-policy-v12-kernel.test.ts",
      "platform/registry-admin-policy-v12-live-reader-sqlite.test.ts",
      "platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
      "platform/registry-admin-policy-v12-mainline-test-support.test.ts",
      "platform/registry-admin-policy-v12-mainline-test-support.ts",
      "platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
      "platform/registry-admin-policy-v12-production-assembly.test.ts",
      "platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
      "platform/registry-admin-policy-v12-production-runtime.test.ts",
      "platform/registry-admin-policy-v12-publication-contribution.test.ts",
      "platform/registry-admin-policy-v12-random-id.test.ts",
      "platform/registry-admin-policy-v12-schema.test.ts",
      "platform/registry-admin-policy-v12-session-create-sqlite.test.ts",
      "platform/registry-admin-policy-v12-stage-1-boundary.test.ts",
      "platform/registry-admin-policy-v12-stage-1-canonical.test.ts",
      "platform/registry-admin-policy-v12-stage-1-session-authority.test.ts",
      "platform/registry-admin-policy-v12-stage-1-surface.test.ts",
      "platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
      "platform/registry-agent-assets-v12-operations.test.ts",
      "platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
      "platform/registry-agent-assets-v12-schema.test.ts",
      "platform/registry-agent-assets-v2.test.ts",
      "platform/registry-agent-configuration-v12-operations.test.ts",
      "platform/registry-configuration-c-v12-schema-cross-driver.test.ts",
      "platform/registry-configuration-c-v12-schema.test.ts",
      "platform/registry-configuration-v2.test.ts",
      "platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
      "platform/registry-identity-ingress-v12-schema.test.ts",
      "platform/registry-model-only-message-preview-v12.test.ts",
      "platform/registry-operations-cross-guards-v12-schema.test.ts",
      "platform/registry-test-support.ts",
      "platform/registry-v7-core-schema-cross-driver.test.ts",
      "platform/registry-v7-core-schema.test.ts",
      "platform/registry-v7-replacement-exclusion.test.ts",
      "platform/registry-v7-schema-primitives.test.ts",
      "platform/registry.test.ts",
      "platform/sandbox-profile-v1.test.ts",
      "platform/service-principal-namespace-v12-schema-cross-driver.test.ts",
      "platform/service-principal-namespace-v12-schema.test.ts",
      "platform/service-principal-seed-v1.test.ts",
      "platform/session-authority-composition-v12-draft.test.ts",
      "platform/session-authority-schema-facade-v12.test.ts",
      "platform/session-authority-v12-layout-reopen.test.ts",
      "platform/session-authority-v12-real-session-test-support.ts",
      "platform/session-capture-claim-recovery-v12.test.ts",
      "platform/session-capture-expiry-v12-commit.test.ts",
      "platform/session-capture-restored-claim-v12.test.ts",
      "platform/session-claim-purpose-v12-blocker-reverse.test.ts",
      "platform/session-claim-purpose-v12-capture-recovery.test.ts",
      "platform/session-claim-purpose-v12-capture-test-support.ts",
      "platform/session-claim-purpose-v12-commit-prefix.test.ts",
      "platform/session-claim-purpose-v12-declaration.test.ts",
      "platform/session-claim-purpose-v12-fleet-test-support.ts",
      "platform/session-claim-purpose-v12-restore-birth.test.ts",
      "platform/session-claim-purpose-v12-secondary-owner.test.ts",
      "platform/session-claim-purpose-v12-terminal.test.ts",
      "platform/session-claim-recovery-v12-test-support.ts",
      "platform/session-commit-state-v12-declaration.test.ts",
      "platform/session-context-v1.test.ts",
      "platform/session-execution-v12-real-parent-test-support.ts",
      "platform/session-execution-v12-schema-cross-driver.test.ts",
      "platform/session-execution-v12-schema.test.ts",
      "platform/session-fleet-cleanup-v12-multi-member.test.ts",
      "platform/session-fleet-cleanup-v12-terminal.test.ts",
      "platform/session-fleet-down-v12-captured-terminal.test.ts",
      "platform/session-fleet-down-v12-loss-terminal.test.ts",
      "platform/session-fleet-down-v12-multi-member.test.ts",
      "platform/session-fleet-rotate-v12-drain.test.ts",
      "platform/session-fleet-rotate-v12-recovery.test.ts",
      "platform/session-fleet-rotate-v12-shared-probe-test-support.ts",
      "platform/session-fleet-rotate-v12-terminal-test-support.ts",
      "platform/session-fleet-rotate-v12-test-support.ts",
      "platform/session-fleet-up-v12-first-graph.test.ts",
      "platform/session-fleet-up-v12-multi-member.test.ts",
      "platform/session-genesis-v12-binding-last.test.ts",
      "platform/session-genesis-v12-real-parent-test-support.ts",
      "platform/session-genesis-v12.test.ts",
      "platform/session-interaction-v12-real-parent-test-support.ts",
      "platform/session-lifecycle-v12-birth-authority.test.ts",
      "platform/session-lifecycle-v12-declaration.test.ts",
      "platform/session-lifecycle-v12-failed-recovery-lease.test.ts",
      "platform/session-lifecycle-v12-failed-recovery.test.ts",
      "platform/session-lifecycle-v12-real-parent-test-support.ts",
      "platform/session-lifecycle-v12-reconciliation-real-parent.test.ts",
      "platform/session-lifecycle-v12-recovery-lease.test.ts",
      "platform/session-lifecycle-v12-state-authority.test.ts",
      "platform/session-lifecycle-v12-transition-authority.test.ts",
      "platform/session-local-retirement-v12-birth.test.ts",
      "platform/session-local-retirement-v12-capture.test.ts",
      "platform/session-local-retirement-v12-recovery-test-support.ts",
      "platform/session-mutation-v12-birth-authority.test.ts",
      "platform/session-mutation-v12-birth-predicates.test.ts",
      "platform/session-mutation-v12-parent-contract.test.ts",
      "platform/session-proof-ledger-v12-schema-cross-driver.test.ts",
      "platform/session-proof-ledger-v12-schema.test.ts",
      "platform/session-restore-v12-concurrency.test.ts",
      "platform/session-retirement-v12-declaration.test.ts",
      "platform/session-route-v12-currentness-predicates.test.ts",
      "platform/session-route-v12-member-declaration.test.ts",
      "platform/session-route-v12-pointer-predicates.test.ts",
      "platform/session-route-v12-scope-declaration.test.ts",
      "platform/session-scope-claim-v12-birth.test.ts",
      "platform/session-source-parents-v12-cross-driver.test.ts",
      "platform/session-startup-v12-declaration.test.ts",
      "platform/session-transcript-action-v12-cross-driver.test.ts",
      "platform/session-transcript-action-v12.test.ts",
      "platform/session-workspace-v12-allocation-guards.test.ts",
      "platform/session-workspace-v12-declaration.test.ts",
      "platform/session-workspace-v12-proof-authority.test.ts",
      "platform/session-workspace-v12-proof-settlement.test.ts",
      "platform/sqlite-control-plane-roles.test.ts",
      "platform/sqlite-driver-conformance.test.ts",
      "platform/sqlite-publication-handoff.test.ts",
      "platform/verified-web-identity.test.ts",
      "platform/verified-web-interaction.test.ts",
      "platform/web-authorization.test.ts",
      "registry-web-app/src/api-client.test.ts",
      "registry-web-app/src/composer-submit.test.ts",
      "registry-web-app/src/contracts.test.ts",
      "registry-web-app/src/runtime-provider.test.ts",
      "registry-web-app/src/sse.test.ts",
      "registry-web-app/src/thread-state.test.ts",
      "registry-web-message-adapter.test.ts",
      "registry-web-message-service.test.ts",
      "registry-web-model-runner.test.ts",
      "registry-web-server.test.ts",
      "rotate-authority-schema-v12.test.ts",
      "rotate-authority-v12-real-parent-behavior.test.ts",
      "rotate-authority-v12-real-parent-declaration.test.ts",
      "rotate-authority-v12-session-composition.test.ts",
      "scope-claim-recovery-v12-real-parent-behavior.test.ts",
      "scope-claim-recovery-v12-retention.test.ts",
      "scope-command-authority-schema-v12.test.ts",
      "scope-command-authority-v12-real-parent-declaration.test.ts",
      "sqlite-schema-sql.test.ts",
      "stage-03-intended-red.test.ts",
      "stage-03-owner-boundary.test.ts",
      "stage-04-intended-red.test.ts",
      "stage-04-owner-boundary.test.ts",
      "tool-execution-surface-owner.test.ts",
      "turn-authority-harness.test.ts",
      "workspace-bundle.test.ts",
      "workspace-durability-authority.test.ts",
      "workspace-durability-service.test.ts"
    ]
  },
  {
    "name": "uiAndWebPreview",
    "reason": "Interaction UI and functional-preview Web consumers, not the selected physical-owner/API generation.",
    "files": [
      "platform/registry-model-only-message-preview-v12.ts",
      "registry-web-app/src/abortable-delay.ts",
      "registry-web-app/src/api-client.ts",
      "registry-web-app/src/app.tsx",
      "registry-web-app/src/assets.d.ts",
      "registry-web-app/src/auth.ts",
      "registry-web-app/src/composer-submit.ts",
      "registry-web-app/src/contracts.ts",
      "registry-web-app/src/main.tsx",
      "registry-web-app/src/runtime-provider.tsx",
      "registry-web-app/src/sse.ts",
      "registry-web-app/src/thread-state.ts",
      "registry-web-app/vite.config.ts",
      "registry-web-bounded-responses-provider.ts",
      "registry-web-message-adapter.ts",
      "registry-web-message-service.ts",
      "registry-web-model-runner.ts",
      "registry-web-server.ts",
      "registry-web-wire-limits.ts",
      "web-docker-route-binding.ts",
      "web.ts"
    ]
  },
  {
    "name": "registryCompositionAndInternals",
    "reason": "Retained R composition, provider/opening internals and generated manifest; selected owner contracts are on R/schema/API modules. Complete configured/global publication belongs to later stages.",
    "files": [
      "platform/control-plane-publication-bootstrap.ts",
      "platform/control-plane-publication-catalog-v12.ts",
      "platform/control-plane-publication-kernel.ts",
      "platform/final-v12-active-position-manifest.ts",
      "platform/registry-admin-policy-v12-agent-create-sqlite.ts",
      "platform/registry-admin-policy-v12-aggregate-reopen.ts",
      "platform/registry-admin-policy-v12-conversation-policy-sqlite.ts",
      "platform/registry-admin-policy-v12-dev-preview.ts",
      "platform/registry-admin-policy-v12-live-reader-sqlite.ts",
      "platform/registry-admin-policy-v12-local-kernel.ts",
      "platform/registry-admin-policy-v12-local-reopen-sqlite.ts",
      "platform/registry-admin-policy-v12-policy-grants-sqlite.ts",
      "platform/registry-admin-policy-v12-production-assembly.ts",
      "platform/registry-admin-policy-v12-production-runtime.ts",
      "platform/registry-admin-policy-v12-publication-contribution.ts",
      "platform/registry-admin-policy-v12-session-create-sqlite.ts",
      "platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts",
      "platform/registry.ts",
      "platform/sqlite-control-plane.ts"
    ]
  },
  {
    "name": "retainedHistoricalOwners",
    "reason": "Preserved predecessor preview owners/wrappers; fresh Stage3 A is the explicitly selected v4 generation, and Stage4 mutation ownership is the fresh schema.",
    "files": [
      "deployment-binding-authority-schema-v12.ts",
      "deployment-binding-authority-v12.ts",
      "deployment-binding-v3.ts",
      "mutation-link-authority-schema-v12.ts"
    ]
  },
  {
    "name": "sharedInputCodecs",
    "reason": "Retained shared data/codec/schema inputs, not independent selected public semantic owners; direct dependency hashes remain in source closure.",
    "files": [
      "platform/agent-config-v1.ts",
      "platform/registry-v7-core-schema.ts",
      "platform/registry-v7-schema-primitives.ts",
      "platform/session-context-v1.ts",
      "platform/verified-web-identity.ts",
      "platform/verified-web-interaction.ts"
    ]
  },
  {
    "name": "walkingSkeletonRuntime",
    "reason": "Existing walking-skeleton, sandbox/RPC, durability and preview orchestration outside the selected fresh Stage4 physical/API owner contract.",
    "files": [
      "agent.ts",
      "authority-session-backend.ts",
      "conformance.ts",
      "console.ts",
      "control-auth-check.ts",
      "control-auth.ts",
      "control-plane-authority.ts",
      "control-plane-env.ts",
      "deployment-model-profile.ts",
      "dialer.ts",
      "docker-workspace-controller.ts",
      "fenced-session-storage.ts",
      "fleet-isolation.ts",
      "fleet-lifecycle-check.ts",
      "fleet-route-rotation.ts",
      "fleet-server.ts",
      "fleet.ts",
      "gate-2-permission-grpc-tls.ts",
      "latency.ts",
      "manifest-check.ts",
      "manifest-tools.ts",
      "mux.ts",
      "path-policy.ts",
      "policy-check.ts",
      "resolved-agent-assets.ts",
      "rig-product-bootstrap.ts",
      "session-route-env.ts",
      "sqlite-schema-sql.ts",
      "tools.ts",
      "vsock-env.ts",
      "workspace-backup.ts",
      "workspace-bundle-store.ts",
      "workspace-bundle.ts",
      "workspace-durability-service.ts",
      "workspace-preview-policy.ts"
    ]
  }
];

function sources(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?sources(dir+'/'+e.name):e.isFile()&&/\.tsx?$/.test(e.name)?[relative(runtime+'/src',dir+'/'+e.name).split('\\').join('/')]:[]).sort();}
const sourceUniverse=sources(runtime+'/src'),exclusions=excludedGroups.flatMap(g=>{assert.ok(g.reason.length>20);return g.files;});
const verifyUniverse=(observed,selected=catalogue,excluded=exclusions)=>{const classified=[...selected,...excluded];assert.equal(new Set(classified).size,classified.length,'source classifications must be disjoint');assert.deepEqual([...observed].sort(),classified.sort(),'complete reasoned source-universe classification');};
verifyUniverse(sourceUniverse);
assert.throws(()=>verifyUniverse([...sourceUniverse,'platform/unclassified-owner.ts']),assert.AssertionError);
assert.throws(()=>verifyUniverse(sourceUniverse,catalogue.slice(1)),assert.AssertionError);
assert.throws(()=>verifyUniverse(sourceUniverse,catalogue,exclusions.slice(1)),assert.AssertionError);
const expectedClosures=new Map();
const expected={PRIVATE_PREDICATE:new Map(),FIXED_METHOD_CONTRACT:new Map(),SCHEMA_CONTRACT:new Map(),OWNER_CONTRACT:new Map()};
for(const file of catalogue){
 const modulePath='skeleton/runtime/src/'+file;
 const source=ts.createSourceFile(file,readFileSync(runtime+'/src/'+file,'utf8'),ts.ScriptTarget.Latest,true);
 const dependencies=source.statements.flatMap(statement=>(ts.isImportDeclaration(statement)||ts.isExportDeclaration(statement))&&statement.moduleSpecifier&&ts.isStringLiteral(statement.moduleSpecifier)&&statement.moduleSpecifier.text.startsWith('.')?[statement.moduleSpecifier.text]:[]);
 const closure=[modulePath,...dependencies.map(specifier=>'skeleton/runtime/'+relative(runtime,resolve(dirname(runtime+'/src/'+file),specifier)).split('\\').join('/'))];
 expectedClosures.set(modulePath,[...new Set(closure)]);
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
  // The thirteen fresh B0 schema owners position complete schema interfaces.
  // Imported PSE/proof/ordinary owners intentionally use OWNER_CONTRACT classification.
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
const closureControls=[];
for(const [modulePath,expectedClosure]of expectedClosures){const records=positions.filter(p=>p.module_path===modulePath);assert.ok(records.length>0,modulePath);for(const record of records)assert.deepEqual(record.source_closure.map(input=>input.module_path),expectedClosure,modulePath+' AST direct-import closure');}
const firstClosure=[...expectedClosures.entries()].find(([,paths])=>paths.length>1);assert.ok(firstClosure);
const closureRecord=positions.find(p=>p.module_path===firstClosure[0]);
for(const changed of [closureRecord.source_closure.slice(0,1),[...closureRecord.source_closure,{module_path:'skeleton/runtime/src/extra.ts'}]])assert.throws(()=>assert.deepEqual(changed.map(p=>p.module_path),firstClosure[1]),assert.AssertionError);
closureControls.push('AST import omission','AST import addition');
const controls=['unclassified source addition','selected owner omission','excluded source omission',...closureControls];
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
console.log(JSON.stringify({status:'READ-ONLY INDEPENDENT SOURCE EXHAUSTIVENESS PASS',catalogue:catalogue.length,sourceUniverse:sourceUniverse.length,excludedSources:exclusions.length,closureOwners:expectedClosures.size,
 privatePredicates:expected.PRIVATE_PREDICATE.size,fixedMethods:expected.FIXED_METHOD_CONTRACT.size,
 schemaContracts:expected.SCHEMA_CONTRACT.size,ownerContracts:expected.OWNER_CONTRACT.size,negativeControls:controls},null,2));
