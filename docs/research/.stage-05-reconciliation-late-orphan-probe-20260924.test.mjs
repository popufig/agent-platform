import assert from 'node:assert/strict';import test from 'node:test';import {randomUUID,createHash} from 'node:crypto';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
import {createLazyFailedBoundaryForTestV12} from '../../skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts';
// Test-only AST import rebasing preserves string literals inside nested helpers.
// No prior test registration is executed and no production/private module is edited.
const utilityFile='docs/research/.stage-05-b1-reconciliation-children-20260924.test.mjs',utilityText=readFileSync(utilityFile,'utf8').split("test('strict B1/R source shapes")[0],utilityUrl=pathToFileURL(resolve(utilityFile)).href;
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const ast=ts.createSourceFile(utilityFile,utilityText,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),rewritten=ts.transform(ast,[context=>root=>{
 const visit=node=>{if(ts.isImportDeclaration(node)&&ts.isStringLiteral(node.moduleSpecifier)&&node.moduleSpecifier.text.startsWith('.'))return ts.factory.updateImportDeclaration(node,node.modifiers,node.importClause,ts.factory.createStringLiteral(new URL(node.moduleSpecifier.text,utilityUrl).href),node.attributes);
  if(ts.isPropertyAccessExpression(node)&&node.name.text==='url'&&ts.isMetaProperty(node.expression)&&node.expression.keywordToken===ts.SyntaxKind.ImportKeyword)return ts.factory.createStringLiteral(utilityUrl);
  return ts.visitEachChild(node,visit,context);};return ts.visitNode(root,visit);
}]);
const code=ts.createPrinter().printFile(rewritten.transformed[0])+"\nexport {snapshot,seal,check,preceding,api};";rewritten.dispose();
const util=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
for(const driver of ['node:sqlite','better-sqlite3'])for(const delta of [0n,1n])test(driver+': late orphan after sealed FAILED, bound timestamp delta '+delta,async t=>{
 const h=await createLazyFailedBoundaryForTestV12(t,driver);t.after(()=>{if('isTransaction'in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();});h.db.exec('BEGIN IMMEDIATE');h.seal();h.db.exec('COMMIT');
 const [lazy]=h.all('SELECT * FROM platform_session_lazy_startups'),[route]=h.all('SELECT * FROM prepared_route_startups WHERE route_id=?',[lazy.route_id]);
 const before=h.all('SELECT * FROM platform_session_lifecycle_reconciliations'),refs=h.all('SELECT * FROM platform_session_lifecycle_reconciliation_refs');assert.equal(before.length,1);assert.equal(before[0].target_lifecycle_state,'FAILED');
 util.check(util.seal(util.snapshot(h)));
 const row={orphan_recovery_operation_id:randomUUID(),service_principal_id:h.c.servicePrincipalId,trace_id:'late-orphan-probe',reason:'retained old route observation after sealed reconciliation',expected_startup_binding_digest:'1'.repeat(64),observed_container_id:'e'.repeat(64),observed_container_binding_digest:'2'.repeat(64),observed_running:0,observed_paused:0,immutable_input_digest:'3'.repeat(64),state:'BOUND',bound_at_ms:before[0].created_at_ms+delta,finished_at_ms:null};
 for(const key of ['org_id','agent_id','session_id','scope_id','scope_epoch','batch_id','batch_member_ordinal','deployment_epoch','route_id','generation','sandbox_instance_id','config_version','configuration_digest','resolved_bundle_digest'])row[key]=route[key];
 h.db.exec('BEGIN IMMEDIATE');h.insert('startup_orphan_recovery',row);h.db.exec('COMMIT');
 assert.equal(h.all('SELECT state FROM startup_orphan_recovery WHERE orphan_recovery_operation_id=?',[row.orphan_recovery_operation_id])[0].state,'BOUND');assert.deepEqual(h.all('SELECT * FROM platform_session_lifecycle_reconciliations'),before);assert.deepEqual(h.all('SELECT * FROM platform_session_lifecycle_reconciliation_refs'),refs);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);
 const bound=util.seal(util.snapshot(h));util.preceding(bound);assert.throws(()=>util.check(bound),util.api.B1WorkspaceStoredCorruptionCandidate);
 h.db.exec('BEGIN IMMEDIATE');h.db.prepare("UPDATE startup_orphan_recovery SET state='ABSENT',finished_at_ms=? WHERE orphan_recovery_operation_id=?").run(row.bound_at_ms,row.orphan_recovery_operation_id);h.db.exec('COMMIT');assert.deepEqual(h.all('SELECT * FROM platform_session_lifecycle_reconciliation_refs'),refs);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 const terminal=util.seal(util.snapshot(h));util.preceding(terminal);assert.throws(()=>util.check(terminal),util.api.B1WorkspaceStoredCorruptionCandidate);
 t.diagnostic(JSON.stringify({driver,timestampDelta:delta.toString(),lateOrphanBirth:'COMMITTED',terminal:'ABSENT',oldSealedRefCount:refs.length,unchangedSealedRefs:true,precedingPredicates:'PASS independent digest copies',newAssociation:'FALSE CORRUPTION at BOUND and ABSENT',schemaSha256:createHash('sha256').update(readFileSync('skeleton/runtime/src/platform/session-startup-v12-schema.ts')).digest('hex')}));
});
