// Decoded partial fixtures, not native histories or authentic evidence tokens.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-expiry-b2-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
async function evaluate(text) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = expirySnapshotRelationsMatchV12;').toString('base64'))).fixture;
}
const match = await evaluate(source);
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
function graph() {
  return [[{ ...S, adminOperationId: 'expiry', purpose: 'WORKSPACE_EXPIRE',
    expectedWorkspaceLastUsedAtMs: 100n, expectedWorkspaceLastUseMutationId: 'use' }],
  [{ ...S, mutationId: 'expiry', kind: 'ADMIN', purpose: 'WORKSPACE_EXPIRE', startedAtMs: 2592000100n },
    { ...S, mutationId: 'use', kind: 'TURN', purpose: 'INTERACTION_TURN', startedAtMs: 50n }]];
}
function rejects(change) { const g = graph(); change(...g); assert.equal(match(...g), false); }

test('private seven/seven-field body strictly typechecks without imports or exports', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  assert.deepEqual(ast.statements.filter(ts.isInterfaceDeclaration).map(n => n.members.length), [7, 7]);
});

test('expiry admission and immutable start use the same authority SQL clock, not the source clock', () => {
  const mutation = readFileSync('skeleton/runtime/src/platform/session-mutation-v12-schema.ts', 'utf8');
  const cross = readFileSync('skeleton/runtime/src/platform/session-authority-v12-cross-guards.ts', 'utf8');
  assert.match(mutation, /OR NEW\.started_at_ms IS NOT \$\{NOW\}/);
  assert.match(mutation, /OR NEW\.started_at_ms IS NOT OLD\.started_at_ms/);
  assert.match(mutation, /const NOW = "CAST\(\(julianday\('now'\) - 2440587\.5\) \* 86400000 AS INTEGER\)"/);
  assert.match(cross, /const EXPIRY_NOW_SQL = "CAST\(\(julianday\('now'\) - 2440587\.5\) \* 86400000 AS INTEGER\)"/);
  assert.match(cross, /WHEN NEW\.purpose='WORKSPACE_EXPIRE' AND NOT EXISTS \(\$\{expiryOwnerSql\("NEW"\)\}\)/);
  assert.match(cross, /AND \$\{EXPIRY_NOW_SQL\}-p\.workspace_last_used_at_ms>=2592000000/);
});

test('all operands map to the retained native columns without a synthesized event flag', () => {
  for (const [file, columns] of [
    ['ordinary-admin-mutation-purposes-v12-schema.ts', ['org_id', 'agent_id', 'session_id', 'admin_operation_id', 'purpose', 'expected_workspace_last_used_at_ms', 'expected_workspace_last_use_mutation_id']],
    ['session-mutation-v12-schema.ts', ['org_id', 'agent_id', 'session_id', 'turn_id', 'kind', 'purpose', 'started_at_ms']],
  ]) {
    const text = readFileSync('skeleton/runtime/src/platform/' + file, 'utf8');
    for (const column of columns) assert.match(text, new RegExp('\\n  ' + column + ' (?:TEXT|INTEGER)\\b'));
  }
});

test('exact thirty-day boundary and later expiry admission match', () => {
  const g = graph(); assert.equal(match(...g), true);
  g[1][0].startedAtMs++; assert.equal(match(...g), true);
});
test('one millisecond early and a clock earlier than the retained pair reject', () => {
  rejects((p, m) => { m[0].startedAtMs--; });
  rejects((p, m) => { m[0].startedAtMs = 99n; });
});
test('bigint relation retains precision through the maximum SQLite integer', () => {
  const g = graph(), max = 9223372036854775807n;
  g[1][0].startedAtMs = max; g[0][0].expectedWorkspaceLastUsedAtMs = max - 2592000000n;
  assert.equal(match(...g), true);
  g[0][0].expectedWorkspaceLastUsedAtMs++; assert.equal(match(...g), false);
});
test('both-null, half-null and negative expiry snapshots reject', () => {
  rejects(p => { p[0].expectedWorkspaceLastUsedAtMs = null; });
  rejects(p => { p[0].expectedWorkspaceLastUseMutationId = null; });
  rejects(p => { p[0].expectedWorkspaceLastUsedAtMs = null; p[0].expectedWorkspaceLastUseMutationId = null; });
  rejects(p => { p[0].expectedWorkspaceLastUsedAtMs = -1n; });
});
test('non-expiry purposes retain null/null even after Session use', () => {
  const g = graph(); g[0][0].purpose = g[1][0].purpose = 'COMPACTION';
  assert.equal(match(...g), false);
  g[0][0].expectedWorkspaceLastUsedAtMs = null; assert.equal(match(...g), false);
  g[0][0].expectedWorkspaceLastUseMutationId = null; assert.equal(match(...g), true);
  g[0][0].expectedWorkspaceLastUsedAtMs = 100n; assert.equal(match(...g), false);
});
test('owner is exact same-S Admin with the exact purpose', () => {
  for (const field of ['orgId', 'agentId', 'sessionId', 'kind', 'purpose']) {
    rejects((p, m) => { m[0][field] = 'foreign'; });
  }
  rejects((p, m) => { m.shift(); });
});
test('last-use source is independently present and exact-S, never the expiry itself', () => {
  for (const field of ['orgId', 'agentId', 'sessionId']) rejects((p, m) => { m[1][field] = 'foreign'; });
  rejects((p, m) => { m.pop(); });
  rejects(p => { p[0].expectedWorkspaceLastUseMutationId = 'expiry'; });
});
test('duplicates cannot substitute for complete source selection', () => {
  rejects((p, m) => { m.push({ ...m[1] }); });
  rejects(p => { p.push({ ...p[0] }); });
});
test('source mutation start is not the retained use timestamp or a safe lower bound', () => {
  const g = graph(); g[1][1].startedAtMs = 200n;
  assert.equal(match(...g), true);
  // This proves only the deliberately absent heuristic, not a valid native
  // backward-clock history. The accepted watermark is not an event ledger.
});
test('partial relation success does not claim qualifying use or current Session equality', () => {
  const g = graph(); g[1][1].kind = 'ADMIN'; g[1][1].purpose = 'COMPACTION';
  assert.equal(match(...g), true);
  assert.match(source, /NOT use-event validation/);
  // Deliberately represent an unproved source. The full classifier MUST NOT
  // translate this bounded predicate's true into complete semantic evidence.
});
test('each scope, due and self-parent omission is detected by its negative fixture', async () => {
  const cases = [
    ['owner.orgId !== purpose.orgId ||', (p, m) => { m[0].orgId = 'foreign'; }],
    ['owner.agentId !== purpose.agentId ||', (p, m) => { m[0].agentId = 'foreign'; }],
    ['owner.sessionId !== purpose.sessionId ||', (p, m) => { m[0].sessionId = 'foreign'; }],
    ["owner.kind !== 'ADMIN' ||", (p, m) => { m[0].kind = 'TURN'; }],
    ['source.orgId !== purpose.orgId ||', (p, m) => { m[1].orgId = 'foreign'; }],
    ['source.agentId !== purpose.agentId ||', (p, m) => { m[1].agentId = 'foreign'; }],
    ['source.sessionId !== purpose.sessionId', (p, m) => { m[1].sessionId = 'foreign'; }, 'false'],
    ['purpose.expectedWorkspaceLastUseMutationId === purpose.adminOperationId', p => { p[0].expectedWorkspaceLastUseMutationId = 'expiry'; }, 'false'],
    ['owner.startedAtMs - purpose.expectedWorkspaceLastUsedAtMs < 2592000000n', (p, m) => { m[0].startedAtMs--; }, 'false'],
  ];
  for (const [needle, change, replacement = ''] of cases) {
    assert.equal(source.split(needle).length, 2, needle);
    const mutant = await evaluate(source.replace(needle, replacement));
    const g = graph(); change(...g); assert.equal(match(...g), false); assert.equal(mutant(...g), true, needle);
  }
});
