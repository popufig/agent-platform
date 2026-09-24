// Decoded research operands only; no native restore or lifecycle authority.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root = 'docs/research/';
const b1path = root + '.stage-05-replacement-b1-literal-draft-20260920.ts';
const rpath = root + '.stage-05-restore-r-literal-draft-20260920.ts';
const b1source = readFileSync(b1path, 'utf8'), rsource = readFileSync(rpath, 'utf8');
const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
async function evaluate(source, name) {
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const ancestry = await evaluate(b1source, 'replacementCheckpointRelationsMatchV12');
const restore = await evaluate(rsource, 'sessionRestoreRelationsMatchV12');
const target = await evaluate(rsource, 'replacementTargetRelationsMatchV12');
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
function history(captured = true) {
  return [[{ ...S, startupId: 'startup', purpose: 'ROUTE_REPLACE', retirementId: 'retirement',
    sourceWorkspaceVersion: captured ? 6n : 5n, sourceWorkspaceManifestId: captured ? 'captured' : 'base',
    sourceTranscriptVersion: 3n, sourceTranscriptHead: 'head', sourceCwd: '/workspace', sourceAgentEnvJson: '{}' }],
  [{ ...S, retirementId: 'retirement', capturePurpose: 'ROUTE_REPLACE', completed: true,
    baseWorkspaceVersion: 5n, baseWorkspaceManifestId: 'base', capturedWorkspaceVersion: captured ? 6n : null,
    capturedManifestId: captured ? 'captured' : null, baseTranscriptVersion: 3n, baseTranscriptHead: 'head',
    sourceCwd: '/workspace', sourceAgentEnvJson: '{}' }]];
}
const operand = () => ({ ...S, startupId: 'startup', operationId: 'restore', mutationId: 'admin', workspaceVersion: 6n,
  workspaceManifestId: 'captured', servicePrincipalId: 'service', traceId: 'trace' });
function targets() {
  const replacement = { ...S, startupAdminId: 'admin', captureAdminId: 'capture-admin', configVersion: 9n,
    configurationDigest: 'target-config', resolvedBundleDigest: 'target-bundle' };
  const purpose = { ...S, adminOperationId: 'admin', purpose: 'ROUTE_REPLACE', targetConfigVersion: 9n,
    targetConfigurationDigest: 'target-config', targetResolvedBundleDigest: 'target-bundle' };
  return [[replacement], [purpose, { ...purpose, adminOperationId: 'capture-admin' }]];
}
function sql(file, prefix) {
  const ast = parse(file, readFileSync(file, 'utf8')), found = [];
  function visit(n) {
    const text = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text :
      ts.isTemplateExpression(n) ? n.getText(ast).slice(1, -1) : '';
    if (text.startsWith(prefix)) found.push(text);
    ts.forEachChild(n, visit);
  }
  visit(ast); assert.equal(found.length, 1, prefix); return found[0];
}
test('B1 and R private units typecheck separately without imports or public authority', () => {
  for (const path of [b1path, rpath]) {
    const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
    assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
    const ast = parse(path, readFileSync(path, 'utf8'));
    assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
    assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
    const ex = ast.statements.filter(ts.isExportDeclaration);
    assert.equal(ex.length, 1); assert.equal(ex[0].exportClause.elements.length, 0);
  }
});
test('local ancestry fields map to exact startup/retirement columns, with one derived completed predicate', () => {
  const ast = parse(b1path, b1source), scope = { orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id' };
  for (const [type, file, table, fields] of [
    ['ReplacementStartupLocalV12', 'session-startup-v12-schema.ts', 'platform_session_route_startups', { ...scope, startupId: 'startup_id',
      purpose: 'purpose', retirementId: 'retirement_id', sourceWorkspaceVersion: 'source_workspace_version',
      sourceWorkspaceManifestId: 'source_workspace_manifest_id', sourceTranscriptVersion: 'source_transcript_version',
      sourceTranscriptHead: 'source_transcript_head', sourceCwd: 'source_cwd', sourceAgentEnvJson: 'source_agent_env_json' }],
    ['ReplacementRetirementLocalV12', 'session-retirement-v12-schema.ts', 'platform_session_route_retirements', { ...scope,
      retirementId: 'retirement_id', capturePurpose: 'capture_purpose', completed: 'state', baseWorkspaceVersion: 'base_workspace_version',
      baseWorkspaceManifestId: 'base_workspace_manifest_id', capturedWorkspaceVersion: 'captured_workspace_version',
      capturedManifestId: 'captured_manifest_id', baseTranscriptVersion: 'base_transcript_version', baseTranscriptHead: 'base_transcript_head',
      sourceCwd: 'source_cwd', sourceAgentEnvJson: 'source_agent_env_json' }],
  ]) {
    assert.deepEqual(ast.statements.find(n => n.name?.text === type).members.map(m => m.name.getText(ast)), Object.keys(fields));
    const ddl = sql('skeleton/runtime/src/platform/' + file, 'CREATE TABLE ' + table + ' (');
    for (const col of Object.values(fields)) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + col + '\\s+(?:TEXT|INTEGER)\\b'));
  }
  assert.deepEqual(['INTENDED', 'COMPUTE_LOST', 'COMPLETED', 'RETURNED_SOURCE'].map(x => x === 'COMPLETED'), [false, false, true, false]);
});
test('both ten-field restore projections and both eight-field target projections have exact sources', () => {
  const ast = parse(rpath, rsource), base = 'skeleton/runtime/src/platform/';
  const startup = sql(base + 'session-startup-v12-schema.ts', 'CREATE TABLE platform_session_route_startups (');
  const work = sql(base + 'session-workspace-v12-schema.ts', 'CREATE TABLE workspace_operations (');
  const fields = ['orgId', 'agentId', 'sessionId', 'startupId', 'operationId', 'mutationId', 'workspaceVersion', 'workspaceManifestId', 'servicePrincipalId', 'traceId'];
  assert.deepEqual(ast.statements.find(n => n.name?.text === 'SessionRestoreOperandForRV12').members.map(m => m.name.getText(ast)), fields);
  for (const [ddl, columns] of [[startup, ['org_id', 'agent_id', 'session_id', 'startup_id', 'workspace_restore_operation_id',
    'admin_operation_id', 'source_workspace_version', 'source_workspace_manifest_id', 'service_principal_id', 'trace_id']],
  [work, ['org_id', 'agent_id', 'session_id', 'session_admin_startup_id', 'operation_id', 'mutation_id', 'expected_workspace_revision',
    'expected_manifest_id', 'principal_id', 'trace_id']]]) {
    for (const col of columns) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + col + '\\s+(?:TEXT|INTEGER)\\b'));
  }
  assert.deepEqual(ast.statements.find(n => n.name?.text === 'ReplacementTargetForRV12').members.map(m => m.name.getText(ast)),
    ['orgId', 'agentId', 'sessionId', 'startupAdminId', 'captureAdminId', 'configVersion', 'configurationDigest', 'resolvedBundleDigest']);
  assert.deepEqual(ast.statements.find(n => n.name?.text === 'OrdinaryTargetForRV12').members.map(m => m.name.getText(ast)),
    ['orgId', 'agentId', 'sessionId', 'adminOperationId', 'purpose', 'targetConfigVersion', 'targetConfigurationDigest', 'targetResolvedBundleDigest']);
  const ordinary = sql(base + 'ordinary-admin-mutation-purposes-v12-schema.ts', 'CREATE TABLE platform_ordinary_admin_mutation_purposes (');
  for (const col of ['org_id', 'agent_id', 'session_id', 'admin_operation_id', 'purpose', 'target_config_version', 'target_configuration_digest', 'target_resolved_bundle_digest']) {
    assert.match(ordinary, new RegExp('(?:\\n|,)\\s*' + col + '\\s+(?:TEXT|INTEGER)\\b'));
  }
  const retirement = sql(base + 'session-retirement-v12-schema.ts', 'CREATE TABLE platform_session_route_retirements (');
  assert.match(retirement, /capture_admin_operation_id TEXT/);
  for (const col of ['config_version', 'configuration_digest', 'resolved_bundle_digest']) assert.match(startup, new RegExp('\\n  ' + col + ' (?:TEXT|INTEGER)'));
});
test('capture-success replacement consumes the actual captured pair, not the older still-valid base', () => {
  assert.equal(ancestry(...history()), true);
  const g = history(); g[0][0].sourceWorkspaceVersion = 5n; g[0][0].sourceWorkspaceManifestId = 'base';
  assert.equal(ancestry(...g), false);
});
test('compute-loss source uses the unchanged base, including an honestly empty durable checkpoint', () => {
  assert.equal(ancestry(...history(false)), true);
  const g = history(false); g[0][0].sourceWorkspaceVersion = g[1][0].baseWorkspaceVersion = 0n;
  g[0][0].sourceWorkspaceManifestId = g[1][0].baseWorkspaceManifestId = null;
  assert.equal(ancestry(...g), true);
  g[0][0].sourceWorkspaceVersion = 1n; assert.equal(ancestry(...g), false, 'no new proof on restore');
});
test('half-present captured coordinates cannot fall back independently', () => {
  let g = history(); g[1][0].capturedManifestId = null; g[0][0].sourceWorkspaceManifestId = 'base';
  assert.equal(ancestry(...g), false);
  g = history(false); g[1][0].capturedManifestId = 'stray'; assert.equal(ancestry(...g), false);
});
test('replacement preserves exact scope completed purpose Transcript and context, not merely C', () => {
  for (const [key, value] of [['orgId', 'other'], ['agentId', 'other'], ['sessionId', 'other'], ['completed', false],
    ['capturePurpose', 'HIBERNATE'], ['baseTranscriptVersion', 4n], ['baseTranscriptHead', null],
    ['sourceCwd', '/elsewhere'], ['sourceAgentEnvJson', '{"x":"y"}']]) {
    const g = history(); g[1][0][key] = value; assert.equal(ancestry(...g), false, key);
  }
});
test('ordinary RESTORE has no replacement parent; missing and duplicate required identities fail', () => {
  const g = history(); const ordinary = { ...g[0][0], purpose: 'RESTORE', retirementId: null };
  assert.equal(ancestry([ordinary], []), true);
  assert.equal(ancestry([{ ...ordinary, retirementId: 'retirement' }], g[1]), false);
  assert.equal(ancestry([{ ...g[0][0], retirementId: null }], g[1]), false);
  assert.equal(ancestry(g[0], []), false);
  assert.equal(ancestry([...g[0], ...g[0]], g[1]), false);
  assert.equal(ancestry(g[0], [...g[1], ...g[1]]), false);
});
test('Session-local restore compares every independent non-key coordinate and keeps exact nulls', () => {
  assert.equal(restore([operand()], [operand()]), true);
  assert.equal(restore([{ ...operand(), workspaceManifestId: null }], [{ ...operand(), workspaceManifestId: null }]), true);
  for (const [key, value] of [['orgId', 'other'], ['agentId', 'other'], ['sessionId', 'other'], ['startupId', 'other'],
    ['operationId', 'other'], ['mutationId', 'other'], ['workspaceVersion', 7n], ['workspaceManifestId', null],
    ['servicePrincipalId', 'other'], ['traceId', 'other']]) {
    assert.equal(restore([operand()], [{ ...operand(), [key]: value }]), false, key);
  }
});
test('restore/startup relation is bidirectionally complete without a second operation per startup', () => {
  assert.equal(restore([], []), true); assert.equal(restore([operand()], []), false); assert.equal(restore([], [operand()]), false);
  assert.equal(restore([operand(), operand()], [operand()]), false); assert.equal(restore([operand()], [operand(), operand()]), false);
});
test('both replacement purpose parents must name exact target C, independently of old/source C', () => {
  assert.equal(target(...targets()), true);
  for (const index of [0, 1]) for (const [key, value] of [['orgId', 'other'], ['agentId', 'other'], ['sessionId', 'other'],
    ['purpose', 'RESTORE'], ['targetConfigVersion', 8n], ['targetConfigurationDigest', 'source-config'], ['targetResolvedBundleDigest', 'source-bundle']]) {
    const g = targets(); g[1][index][key] = value; assert.equal(target(...g), false, index + ':' + key);
  }
  for (const key of ['targetConfigVersion', 'targetConfigurationDigest', 'targetResolvedBundleDigest']) {
    const g = targets(); g[1][1][key] = null; assert.equal(target(...g), false);
  }
});
test('missing and duplicate ordinary targets reject without a converse replacement requirement', () => {
  for (const index of [0, 1]) { const g = targets(); g[1].splice(index, 1); assert.equal(target(...g), false); }
  const g = targets(); g[1].push({ ...g[1][0] }); assert.equal(target(...g), false);
  assert.equal(target([], targets()[1]), true);
});
test('bigint versions never collapse adjacent large values through Number', () => {
  const g = history(); g[0][0].sourceWorkspaceVersion = 9007199254740992n; g[1][0].capturedWorkspaceVersion = 9007199254740993n;
  assert.equal(ancestry(...g), false);
  assert.equal(restore([{ ...operand(), workspaceVersion: 9007199254740992n }], [{ ...operand(), workspaceVersion: 9007199254740993n }]), false);
});
test('eleven ancestry comparison omissions admit their exact independent mismatch', async () => {
  const cases = [];
  for (const key of ['orgId', 'agentId', 'sessionId']) cases.push(['retirement.' + key + ' !== startup.' + key, g => { g[1][0][key] = 'other'; }]);
  cases.push(['retirement.completed !== true', g => { g[1][0].completed = false; }]);
  cases.push(["retirement.capturePurpose !== 'ROUTE_REPLACE'", g => { g[1][0].capturePurpose = 'HIBERNATE'; }]);
  for (const [expression, key, value] of [['startup.sourceWorkspaceVersion !== version', 'sourceWorkspaceVersion', 8n],
    ['startup.sourceWorkspaceManifestId !== manifest', 'sourceWorkspaceManifestId', 'wrong'],
    ['startup.sourceTranscriptVersion !== retirement.baseTranscriptVersion', 'sourceTranscriptVersion', 8n],
    ['startup.sourceTranscriptHead !== retirement.baseTranscriptHead', 'sourceTranscriptHead', null],
    ['startup.sourceCwd !== retirement.sourceCwd', 'sourceCwd', '/wrong'],
    ['startup.sourceAgentEnvJson !== retirement.sourceAgentEnvJson', 'sourceAgentEnvJson', '{"x":"y"}']]) cases.push([expression, g => { g[0][0][key] = value; }]);
  assert.equal(cases.length, 11);
  for (const [expression, change] of cases) {
    assert.equal(b1source.split(expression).length, 2); const mutant = await evaluate(b1source.replace(expression, 'false'), 'replacementCheckpointRelationsMatchV12');
    const g = history(); change(g); assert.equal(ancestry(...g), false); assert.equal(mutant(...g), true, expression);
  }
});
test('nine restore and seven target comparison omissions admit their exact cross-owner mismatch', async () => {
  for (const key of ['orgId', 'agentId', 'sessionId', 'operationId', 'mutationId', 'workspaceVersion', 'workspaceManifestId', 'servicePrincipalId', 'traceId']) {
    const expression = 'restore.' + key + ' !== startup.' + key;
    assert.equal(rsource.split(expression).length, 2); const mutant = await evaluate(rsource.replace(expression, 'false'), 'sessionRestoreRelationsMatchV12');
    const changed = { ...operand(), [key]: key === 'workspaceVersion' ? 8n : 'other' };
    assert.equal(restore([operand()], [changed]), false); assert.equal(mutant([operand()], [changed]), true, key);
  }
  for (const [expression, key, value] of [
    ['purpose.orgId !== replacement.orgId', 'orgId', 'other'], ['purpose.agentId !== replacement.agentId', 'agentId', 'other'],
    ['purpose.sessionId !== replacement.sessionId', 'sessionId', 'other'], ["purpose.purpose !== 'ROUTE_REPLACE'", 'purpose', 'RESTORE'],
    ['purpose.targetConfigVersion !== replacement.configVersion', 'targetConfigVersion', 8n],
    ['purpose.targetConfigurationDigest !== replacement.configurationDigest', 'targetConfigurationDigest', 'source'],
    ['purpose.targetResolvedBundleDigest !== replacement.resolvedBundleDigest', 'targetResolvedBundleDigest', 'source']]) {
    assert.equal(rsource.split(expression).length, 2); const mutant = await evaluate(rsource.replace(expression, 'false'), 'replacementTargetRelationsMatchV12');
    const g = targets(); g[1][1][key] = value; assert.equal(target(...g), false); assert.equal(mutant(...g), true, expression);
  }
});
test('frozen native source retains exact pair CASE and 17-column restore parent key', () => {
  const base = 'skeleton/runtime/src/platform/';
  const birth = sql(base + 'session-startup-v12-schema.ts', 'CREATE TRIGGER platform_session_route_startups_birth_exact ');
  assert.ok(birth.includes('OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)'));
  assert.ok(birth.includes('NEW.source_workspace_version IS coalesce(r.captured_workspace_version,r.base_workspace_version)'));
  assert.ok(birth.includes('NEW.source_workspace_manifest_id IS CASE WHEN r.captured_workspace_version IS NOT NULL THEN r.captured_manifest_id ELSE r.base_workspace_manifest_id END'));
  const ddl = sql(base + 'session-workspace-v12-schema.ts', 'CREATE TABLE workspace_operations (');
  const child = 'org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,target_route_id,route_generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,startup_deployment_epoch,session_admin_startup_id';
  const parent = 'org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id';
  assert.equal(child.split(',').length, 17);
  assert.ok(ddl.includes('FOREIGN KEY (' + child + ') REFERENCES platform_session_route_startups(' + parent + ')'));
  const restoreBirth = sql(base + 'session-authority-v12-cross-guards.ts', 'CREATE TRIGGER workspace_operations_session_startup_birth_exact ');
  for (const text of ["NEW.kind='RESTORE'", "NEW.principal_kind='SERVICE'", 'NEW.mutation_id IS s.admin_operation_id',
    's.workspace_restore_operation_id IS NEW.operation_id', 'NEW.expected_workspace_revision IS s.source_workspace_version',
    'NEW.expected_manifest_id IS s.source_workspace_manifest_id', 'NEW.principal_id IS s.service_principal_id', 'NEW.trace_id IS s.trace_id']) assert.ok(restoreBirth.includes(text), text);
});
test('the three actual bodies compose while restore preserves the selected checkpoint version', () => {
  const h = history(), t = targets();
  assert.equal(ancestry(...h), true); assert.equal(target(...t), true); assert.equal(restore([operand()], [operand()]), true);
  assert.equal(h[0][0].sourceWorkspaceVersion, operand().workspaceVersion);
  const before = structuredClone(h); h.forEach(rows => { rows.forEach(Object.freeze); Object.freeze(rows); });
  assert.equal(ancestry(...h), true); assert.deepEqual(h, before);
  // This composition covers pure comparison bodies, not authenticated issuance,
  // native fixture creation, current PSE selection, new proof or restore effects.
});
test('replacement startup cannot reuse the retained retirement capture Admin as a fresh owner', () => {
  const g = targets(); g[0][0].startupAdminId = g[0][0].captureAdminId;
  assert.equal(target(...g), false);
});
test('two Agent histories with identical Session spelling and version values remain disjoint', () => {
  const a = history(), b = history();
  b.forEach(rows => rows.forEach(row => { row.agentId = 'agent-two'; row.retirementId = 'retirement-two'; }));
  b[0][0].startupId = 'startup-two';
  assert.equal(ancestry(...a.map((rows, i) => [...rows, ...b[i]])), true);
  const other = { ...operand(), agentId: 'agent-two', startupId: 'startup-two', operationId: 'restore-two', mutationId: 'admin-two' };
  assert.equal(restore([operand(), other], [operand(), { ...other }]), true);
  assert.equal(restore([operand(), other], [operand(), { ...other, startupId: 'startup' }]), false);
});
