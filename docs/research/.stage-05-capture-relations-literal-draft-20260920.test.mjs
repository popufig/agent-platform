// Pure decoded fixtures: no native database or authenticated reader is built.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root = 'docs/research/';
const b3path = root + '.stage-05-capture-b3-literal-draft-20260920.ts';
const rpath = root + '.stage-05-capture-r-literal-draft-20260920.ts';
const b3source = readFileSync(b3path, 'utf8'), rsource = readFileSync(rpath, 'utf8');
const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
async function evaluate(source, name) {
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const b3 = await evaluate(b3source, 'presentCaptureBasesV12');
const join = await evaluate(rsource, 'capturePublisherBasesMatchV12');
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
function graph() {
  return [[{ ...S, workspaceManifestId: 'manifest', workspaceState: 'PRESENT', publicationMutationId: 'm' }],
    [{ ...S, manifestId: 'manifest', manifestGeneration: 17n, mutationId: 'm', captureOperationId: 'capture',
      baseWorkspaceVersion: 4n, baseManifestId: null, state: 'READY', readyAtMs: 0n }],
    [{ ...S, operationId: 'capture', mutationId: 'm', kind: 'CAPTURE', state: 'SUCCEEDED',
      candidateGeneration: 17n, expectedWorkspaceRevision: 4n, expectedManifestId: null }]];
}
const owner = () => ({ ...S, mutationId: 'm', workspaceBaseVersion: 4n, workspaceBaseManifestId: null });
function tableSource(file, name) {
  const ast = parse(file, readFileSync(file, 'utf8')), results = [];
  function visit(node) {
    if (ts.isNoSubstitutionTemplateLiteral(node) && node.text.startsWith('CREATE TABLE ' + name + ' (')) results.push(node.text);
    ts.forEachChild(node, visit);
  }
  visit(ast); assert.equal(results.length, 1, name); return results[0];
}
test('two private owner bodies typecheck independently without imports or exported API', () => {
  for (const path of [b3path, rpath]) {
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
test('all local operands map to actual native columns and R uses precisely six fields', () => {
  const ws = 'skeleton/runtime/src/platform/session-workspace-v12-schema.ts';
  const ast = parse(b3path, b3source);
  const scope = { orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id' };
  for (const [type, file, table, fields] of [
    ['CaptureProofLocalV12', 'skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts', 'platform_session_workspace_versions',
      { ...scope, workspaceManifestId: 'workspace_manifest_id', workspaceState: 'workspace_state', publicationMutationId: 'publication_mutation_id' }],
    ['CaptureCandidateLocalV12', ws, 'platform_workspace_manifest_candidates', { ...scope, manifestId: 'manifest_id',
      manifestGeneration: 'manifest_generation', mutationId: 'mutation_id', captureOperationId: 'capture_operation_id',
      baseWorkspaceVersion: 'base_workspace_version', baseManifestId: 'base_manifest_id', state: 'state', readyAtMs: 'ready_at_ms' }],
    ['CaptureOperationLocalV12', ws, 'workspace_operations', { ...scope, operationId: 'operation_id', mutationId: 'mutation_id',
      kind: 'kind', state: 'state', candidateGeneration: 'candidate_generation', expectedWorkspaceRevision: 'expected_workspace_revision', expectedManifestId: 'expected_manifest_id' }],
  ]) {
    assert.deepEqual(ast.statements.find(n => n.name?.text === type).members.map(m => m.name.getText(ast)), Object.keys(fields));
    const ddl = tableSource(file, table);
    for (const column of Object.values(fields)) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + column + '\\s+(?:TEXT|INTEGER)\\b'));
  }
  const fields = ['orgId', 'agentId', 'sessionId', 'mutationId', 'workspaceBaseVersion', 'workspaceBaseManifestId'];
  const r = parse(rpath, rsource);
  assert.deepEqual(ast.statements.find(n => n.name?.text === 'CaptureBaseForRV12').members.map(m => m.name.getText(ast)), fields);
  assert.deepEqual(r.statements.find(n => n.name?.text === 'CaptureBaseOperandV12').members.map(m => m.name.getText(r)), fields);
  assert.match(tableSource(ws, 'platform_workspace_manifest_candidates'), /UNIQUE \(manifest_id\)/);
  assert.match(tableSource(ws, 'workspace_operations'), /PRIMARY KEY \(operation_id\)/);
});
test('exact successful capture produces only frozen agreed base operands; nullable base is preserved', () => {
  const facts = b3(...graph());
  assert.deepEqual(facts, [owner()]); assert.equal(Object.isFrozen(facts), true); assert.equal(Object.isFrozen(facts[0]), true);
  assert.equal(join([owner()], facts), true);
  const g = graph(); g[1][0].baseManifestId = 'old'; g[2][0].expectedManifestId = 'old';
  assert.equal(join([{ ...owner(), workspaceBaseManifestId: 'old' }], b3(...g)), true);
});
test('historical ORPHANED DELETING DELETED candidates retain once-READY evidence', () => {
  for (const state of ['READY', 'ORPHANED', 'DELETING', 'DELETED']) {
    const g = graph(); g[1][0].state = state; assert.deepEqual(b3(...g), [owner()], state);
    g[1][0].readyAtMs = null; assert.equal(b3(...g), undefined, 'never ready: ' + state);
  }
  const g = graph(); g[1][0].state = 'BUILDING'; assert.equal(b3(...g), undefined);
  // State/timestamp/transition/current-selector completeness remains another
  // B3/PSE predicate, not established by these partial decoded fixtures.
});
test('ABSENT EXPIRED and genesis-shaped null proofs invent no capture, even without candidate rows', () => {
  for (const workspaceState of ['ABSENT', 'EXPIRED']) {
    const proof = { ...S, workspaceManifestId: null, workspaceState, publicationMutationId: null };
    assert.deepEqual(b3([proof], [], []), []);
    assert.equal(b3([{ ...proof, workspaceManifestId: 'manifest' }], [], []), undefined);
  }
  for (const key of ['workspaceManifestId', 'publicationMutationId']) {
    const g = graph(); g[0][0][key] = null; assert.equal(b3(...g), undefined);
  }
});
test('candidate and operation each independently preserve org Agent and Session scope', () => {
  for (const i of [1, 2]) for (const key of ['orgId', 'agentId', 'sessionId']) {
    const g = graph(); g[i][0][key] += '-foreign'; assert.equal(b3(...g), undefined, i + ':' + key);
  }
});
test('missing duplicate wrong-manifest wrong-operation and substituted publishers do not choose a winner', () => {
  for (const i of [1, 2]) {
    let g = graph(); g[i] = []; assert.equal(b3(...g), undefined);
    g = graph(); g[i].push({ ...g[i][0] }); assert.equal(b3(...g), undefined);
    g = graph(); g[i][0].mutationId = 'different'; assert.equal(b3(...g), undefined);
  }
  for (const [i, key] of [[1, 'manifestId'], [1, 'captureOperationId'], [2, 'operationId']]) {
    const g = graph(); g[i][0][key] = 'missing'; assert.equal(b3(...g), undefined);
  }
});
test('RESTORE or unsuccessful capture never proves a PRESENT publication', () => {
  const g = graph(); g[2][0].kind = 'RESTORE'; assert.equal(b3(...g), undefined);
  for (const state of ['RUNNING', 'FAILED', 'EXPIRED', 'ABORTED']) {
    const g = graph(); g[2][0].state = state; assert.equal(b3(...g), undefined);
  }
});
test('generation and expected base are independent exact bigint and nullable-pointer domains', () => {
  for (const [key, value] of [['candidateGeneration', null], ['candidateGeneration', 4n],
    ['expectedWorkspaceRevision', 17n], ['expectedManifestId', 'not-null']]) {
    const g = graph(); g[2][0][key] = value; assert.equal(b3(...g), undefined, key);
  }
  const g = graph(); g[1][0].manifestGeneration = 9007199254740993n; g[2][0].candidateGeneration = 9007199254740992n;
  assert.equal(b3(...g), undefined);
  g[2][0].candidateGeneration++; assert.deepEqual(b3(...g), [owner()]);
});
test('R independently compares all scoped publisher base fields without importing B3 local rows', () => {
  const facts = b3(...graph());
  for (const [key, value] of [['orgId', 'other'], ['agentId', 'other'], ['sessionId', 'other'],
    ['mutationId', 'other'], ['workspaceBaseVersion', 5n], ['workspaceBaseManifestId', 'other']]) {
    assert.equal(join([{ ...owner(), [key]: value }], facts), false, key);
  }
  assert.equal(join([], facts), false); assert.equal(join([owner(), owner()], facts), false);
  assert.equal(join([owner()], []), true, 'no converse publication rule');
});
test('a late malformed component yields no partial projection and leaves input unchanged', () => {
  const g = graph(); g[0].push({ ...g[0][0], workspaceManifestId: 'missing' });
  const before = structuredClone(g);
  g.forEach(rows => { rows.forEach(Object.freeze); Object.freeze(rows); }); Object.freeze(g);
  assert.equal(b3(...g), undefined); assert.deepEqual(g, before);
});
test('eleven local comparison omissions each admit an independently mismatching component', async () => {
  const cases = [];
  for (const key of ['orgId', 'agentId', 'sessionId']) cases.push(['candidate.' + key + ' !== proof.' + key, g => {
    g[1][0][key] = 'other'; g[2][0][key] = 'other';
  }]);
  cases.push(['candidate.mutationId !== proof.publicationMutationId', g => { g[0][0].publicationMutationId = 'other'; }]);
  for (const key of ['orgId', 'agentId', 'sessionId', 'mutationId']) cases.push(['capture.' + key + ' !== candidate.' + key, g => { g[2][0][key] = 'other'; }]);
  for (const [expression, key, value] of [
    ['capture.candidateGeneration !== candidate.manifestGeneration', 'candidateGeneration', 999n],
    ['capture.expectedWorkspaceRevision !== candidate.baseWorkspaceVersion', 'expectedWorkspaceRevision', 999n],
    ['capture.expectedManifestId !== candidate.baseManifestId', 'expectedManifestId', 'other'],
  ]) cases.push([expression, g => { g[2][0][key] = value; }]);
  assert.equal(cases.length, 11);
  for (const [expression, change] of cases) {
    assert.equal(b3source.split(expression).length, 2);
    const mutant = await evaluate(b3source.replace(expression, 'false'), 'presentCaptureBasesV12');
    const g = graph(); change(g); assert.equal(b3(...g), undefined); assert.notEqual(mutant(...g), undefined, expression);
  }
});
test('five R comparison omissions each admit a cross-owner mismatch after B3 local success', async () => {
  for (const key of ['orgId', 'agentId', 'sessionId', 'workspaceBaseVersion', 'workspaceBaseManifestId']) {
    const expression = 'mutation.' + key + ' !== base.' + key;
    assert.equal(rsource.split(expression).length, 2);
    const mutant = await evaluate(rsource.replace(expression, 'false'), 'capturePublisherBasesMatchV12');
    const owners = [{ ...owner(), [key]: key === 'workspaceBaseVersion' ? 999n : 'other' }];
    const facts = b3(...graph()); assert.equal(join(owners, facts), false); assert.equal(mutant(owners, facts), true, key);
  }
});
test('same Session spelling under a different Agent remains distinct with exact global identities', () => {
  const a = graph(), b = graph();
  b.forEach(rows => rows.forEach(row => { row.agentId = 'second'; }));
  b[0][0].workspaceManifestId = b[1][0].manifestId = 'manifest2';
  b[0][0].publicationMutationId = b[1][0].mutationId = b[2][0].mutationId = 'm2';
  b[1][0].captureOperationId = b[2][0].operationId = 'capture2';
  const facts = b3(...a.map((rows, i) => [...rows, ...b[i]]));
  assert.equal(facts.length, 2);
  assert.equal(join([owner(), { ...owner(), agentId: 'second', mutationId: 'm2' }], facts), true);
});
test('actual frozen proof-base draft composes with local capture agreement and the R base join', async () => {
  const proofSource = readFileSync(root + '.stage-05-proof-relations-literal-draft-20260920.ts', 'utf8');
  const proofJoin = await evaluate(proofSource, 'mutationProofRelationsMatchV12');
  const g = graph(); g[1][0].baseWorkspaceVersion = g[2][0].expectedWorkspaceRevision = 0n;
  const m = { ...owner(), workspaceBaseVersion: 0n, committed: true, transcriptBaseVersion: 0n, transcriptBaseHead: null };
  const t0 = { ...S, transcriptVersion: 0n, committedTranscriptHead: null, publicationMutationId: null };
  const w0 = { ...S, workspaceVersion: 0n, workspaceManifestId: null, publicationMutationId: null };
  const w1 = { ...g[0][0], workspaceVersion: 1n };
  const facts = b3(...g);
  assert.equal(proofJoin([m], [t0], [w0, w1]), true);
  assert.equal(join([m], facts), true);
  assert.equal(proofJoin([{ ...m, committed: false }], [t0], [w0, w1]), false);
  // Local capture agreement alone cannot replace the already required base
  // proof/mutation publication checks, nor vice versa.
  g[1][0].baseWorkspaceVersion = g[2][0].expectedWorkspaceRevision = 3n;
  assert.notEqual(b3(...g), undefined); assert.equal(join([m], b3(...g)), false);
});
test('source guards preserve the exact component and once-READY history rather than current READY forever', () => {
  const path = 'skeleton/runtime/src/platform/session-authority-v12-cross-guards.ts';
  const ast = parse(path, readFileSync(path, 'utf8')), found = [];
  function visit(node) {
    if (ts.isNoSubstitutionTemplateLiteral(node) && node.text.startsWith('CREATE TRIGGER platform_session_workspace_version_present_capture\n')) found.push(node.text);
    ts.forEachChild(node, visit);
  }
  visit(ast); assert.equal(found.length, 1);
  for (const predicate of [
    "candidate.state='READY'", "capture.kind='CAPTURE'", "capture.state='SUCCEEDED'",
    'capture.candidate_generation IS candidate.manifest_generation',
    'candidate.mutation_id IS NEW.publication_mutation_id',
    'candidate.base_workspace_version IS publisher.workspace_base_version',
    'candidate.base_manifest_id IS publisher.workspace_base_manifest_id',
    'capture.expected_workspace_revision IS publisher.workspace_base_version',
    'capture.expected_manifest_id IS publisher.workspace_base_manifest_id',
  ]) assert.ok(found[0].includes(predicate), predicate);
  const ws = readFileSync('skeleton/runtime/src/platform/session-workspace-v12-schema.ts', 'utf8');
  for (const predicate of ["OLD.state = 'READY' AND NEW.state = 'ORPHANED'", "OLD.state = 'DELETING' AND NEW.state = 'DELETED'",
    'OLD.ready_at_ms IS NOT NULL AND NEW.ready_at_ms IS NOT OLD.ready_at_ms',
    "Workspace authority tombstones are retained", "Workspace operation cannot reopen a terminal result"]) assert.ok(ws.includes(predicate), predicate);
});
