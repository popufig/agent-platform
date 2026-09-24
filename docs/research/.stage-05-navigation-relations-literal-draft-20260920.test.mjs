// Necessary decoded relations only, not native valid retries or authentication.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-navigation-relations-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
async function evaluate(text) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = navigationActionRelationsMatchV12;').toString('base64'))).fixture;
}
const match = await evaluate(source);
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
function graph() {
  const requests = [{ ...S, navigationRequestId: 'request', originActorId: 'actor', originActorAssertionId: 'original-assertion',
    originTraceId: 'original-trace', canonicalRequestDigest: Uint8Array.from({ length: 32 }, (_, i) => i) }];
  const bindings = [{ ...S, navigationRequestId: 'request', adminMutationId: 'first-admin' }];
  const actions = [{ ...S, actionId: 'action', navigationRequestId: 'request', originActorId: 'actor',
    originActorAssertionId: 'original-assertion', originTraceId: 'original-trace',
    actionInputDigest: requests[0].canonicalRequestDigest.slice() }];
  const attempts = [{ ...S, actionId: 'action', ownerMutationId: 'first-admin' }];
  return [requests, bindings, actions, attempts];
}
function tableSource(file, name) {
  const ast = parse(file, readFileSync(file, 'utf8')), found = [];
  function visit(n) {
    if (ts.isNoSubstitutionTemplateLiteral(n) && n.text.startsWith('CREATE TABLE ' + name + ' (')) found.push(n.text);
    ts.forEachChild(n, visit);
  }
  visit(ast); assert.equal(found.length, 1, name); return found[0];
}
test('private source strictly typechecks without imports or public reader/DTO declarations', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = parse(path, source);
  assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  const ex = ast.statements.filter(ts.isExportDeclaration);
  assert.equal(ex.length, 1); assert.equal(ex[0].exportClause.elements.length, 0);
});
test('8/5/9/5 operand fields map exactly to four frozen table projections', () => {
  const nav = 'skeleton/runtime/src/platform/session-tree-navigation-v12-schema.ts';
  const act = 'skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts';
  const ast = parse(path, source);
  const scope = { orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id' };
  const origin = { originActorId: 'origin_actor_id', originActorAssertionId: 'origin_actor_assertion_id', originTraceId: 'origin_trace_id' };
  for (const [type, file, table, fields] of [
    ['NavigationRequestForRV12', nav, 'platform_tree_navigation_requests', { ...scope, navigationRequestId: 'navigation_request_id', ...origin, canonicalRequestDigest: 'canonical_request_digest' }],
    ['NavigationBindingForRV12', nav, 'platform_tree_navigation_attempt_bindings', { ...scope, navigationRequestId: 'navigation_request_id', adminMutationId: 'admin_mutation_id' }],
    ['NavigationActionForRV12', act, 'platform_transcript_actions', { ...scope, actionId: 'action_id', navigationRequestId: 'navigation_request_id', ...origin, actionInputDigest: 'action_input_digest' }],
    ['NavigationAttemptForRV12', act, 'platform_transcript_action_attempts', { ...scope, actionId: 'action_id', ownerMutationId: 'owner_mutation_id' }],
  ]) {
    assert.deepEqual(ast.statements.find(n => n.name?.text === type).members.map(m => m.name.getText(ast)), Object.keys(fields));
    const ddl = tableSource(file, table);
    for (const col of Object.values(fields)) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + col + '\\s+(?:TEXT|BLOB)\\b'));
  }
  assert.match(tableSource(nav, 'platform_tree_navigation_requests'), /UNIQUE \(navigation_request_id\)/);
  assert.match(tableSource(act, 'platform_transcript_actions'), /UNIQUE \(action_id\)/);
});
test('one exact Request Action and physical owner matches with independently allocated digest bytes', () => {
  const g = graph(); assert.notEqual(g[0][0].canonicalRequestDigest, g[2][0].actionInputDigest);
  assert.equal(match(...g), true);
});
test('binding before Action birth is preserved and the first physical owner can be a later Admin', () => {
  const g = graph();
  assert.equal(match(g[0], g[1], [], []), true);
  g[1].push({ ...g[1][0], adminMutationId: 'later-admin' });
  g[3][0].ownerMutationId = 'later-admin';
  assert.equal(match(...g), true);
  // No claim about the omitted B2 ordinal/status/base or fresh assertion
  // predicates: this positive only forbids a false first-owner equality.
});
test('all retained physical owners are checked without assuming one attempt per Action', () => {
  const g = graph(); g[1].push({ ...g[1][0], adminMutationId: 'later-admin' });
  g[3].push({ ...g[3][0], ownerMutationId: 'later-admin' }); assert.equal(match(...g), true);
  g[3][1].ownerMutationId = 'unbound'; assert.equal(match(...g), false);
});
test('Action source keeps each original attribution coordinate exactly', () => {
  for (const key of ['originActorId', 'originActorAssertionId', 'originTraceId']) {
    const g = graph(); g[2][0][key] = 'later-owner-value'; assert.equal(match(...g), false, key);
  }
});
test('all 32 digest bytes matter and malformed lengths never compare as success', () => {
  for (let i = 0; i < 32; i++) {
    const g = graph(); g[2][0].actionInputDigest[i] ^= 1; assert.equal(match(...g), false, String(i));
  }
  for (const [index, key] of [[0, 'canonicalRequestDigest'], [2, 'actionInputDigest']]) for (const length of [0, 31, 33]) {
    const g = graph(); g[index][0][key] = new Uint8Array(length); assert.equal(match(...g), false);
  }
});
test('bindings and Actions independently preserve every Request scope coordinate', () => {
  for (const index of [1, 2]) for (const key of ['orgId', 'agentId', 'sessionId']) {
    const g = graph(); g[index][0][key] = 'foreign'; assert.equal(match(...g), false, index + ':' + key);
  }
});
test('physical attempts preserve Action scope and require the owner bound to that exact Request', () => {
  for (const key of ['orgId', 'agentId', 'sessionId']) {
    const g = graph(); g[3][0][key] = 'foreign'; assert.equal(match(...g), false, key);
  }
  const g = graph(); g[0].push({ ...g[0][0], navigationRequestId: 'other-request' });
  g[1][0].navigationRequestId = 'other-request'; assert.equal(match(...g), false);
});
test('missing Request binding Action or complete absence of physical attempts fails', () => {
  for (let index = 0; index < 4; index++) {
    const g = graph(); g[index] = []; assert.equal(match(...g), false, String(index));
  }
});
test('duplicate identities and two Actions for one Request never select a winner', () => {
  for (let index = 0; index < 4; index++) {
    const g = graph(); g[index].push({ ...g[index][0] }); assert.equal(match(...g), false, String(index));
  }
  const g = graph(); g[2].push({ ...g[2][0], actionId: 'second-action' });
  g[3].push({ ...g[3][0], actionId: 'second-action' }); assert.equal(match(...g), false);
});
test('unpublished root Requests or bindings do not manufacture Action attempts', () => {
  assert.equal(match([], [], [], []), true);
  const g = graph(); assert.equal(match(g[0], g[1], [], []), true);
  // Ordinal-one Request totality is B2-local. It must not be claimed by this
  // residual R predicate, which deliberately does not consume ordinals.
  assert.equal(match(g[0], [], [], []), true);
});
test('identical Session spelling in two Agents remains isolated', () => {
  const a = graph(), b = graph(); b.forEach(rows => rows.forEach(row => {
    row.agentId = 'agent-two';
    if ('navigationRequestId' in row) row.navigationRequestId += '-two';
    if ('actionId' in row) row.actionId += '-two';
    if ('adminMutationId' in row) row.adminMutationId += '-two';
    if ('ownerMutationId' in row) row.ownerMutationId += '-two';
  }));
  assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), true);
  b[3][0].ownerMutationId = 'first-admin';
  assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), false);
});
test('fourteen independent comparison omissions admit the named mismatching relation', async () => {
  const cases = [];
  for (const key of ['orgId', 'agentId', 'sessionId']) {
    cases.push(['binding.' + key + ' !== request.' + key, g => { g[1][0][key] = 'foreign'; }]);
    cases.push(['action.' + key + ' !== request.' + key, g => { g[2][0][key] = g[3][0][key] = 'foreign'; }]);
    cases.push(['attempt.' + key + ' !== action.' + key, g => { g[3][0][key] = 'foreign'; }]);
  }
  for (const key of ['originActorId', 'originActorAssertionId', 'originTraceId']) cases.push([
    'action.' + key + ' !== request.' + key, g => { g[2][0][key] = 'wrong'; }]);
  cases.push(['action.actionInputDigest[i] !== request.canonicalRequestDigest[i]', g => { g[2][0].actionInputDigest[31] ^= 1; }]);
  cases.push(['binding.navigationRequestId !== action.navigationRequestId', g => {
    g[0].push({ ...g[0][0], navigationRequestId: 'wrong-request' }); g[1][0].navigationRequestId = 'wrong-request';
  }]);
  assert.equal(cases.length, 14);
  for (const [expression, change] of cases) {
    assert.equal(source.split(expression).length, 2);
    const mutant = await evaluate(source.replace(expression, 'false'));
    const g = graph(); change(g); assert.equal(match(...g), false); assert.equal(mutant(...g), true, expression);
  }
});
test('retained source is immutable under the pure comparison including its last attempt', () => {
  const g = graph(); const before = structuredClone(g);
  g.forEach(rows => { rows.forEach(Object.freeze); Object.freeze(rows); }); Object.freeze(g);
  assert.equal(match(...g), true); assert.deepEqual(g, before);
  // Readonly interfaces and a pure function are not the future issuer's
  // byte-ownership/authentication proof; typed-array backing stores still vary.
});
test('source guards confirm attribution/digest correlation but cannot replace full retained byte semantics', () => {
  const file = 'skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts';
  const ast = parse(file, readFileSync(file, 'utf8')), found = [];
  function visit(n) {
    if (ts.isNoSubstitutionTemplateLiteral(n) && n.text.startsWith('CREATE TRIGGER platform_transcript_actions_source_exact\n')) found.push(n.text);
    ts.forEachChild(n, visit);
  }
  visit(ast); assert.equal(found.length, 1);
  for (const column of ['org_id', 'agent_id', 'session_id', 'navigation_request_id', 'origin_actor_id', 'origin_actor_assertion_id', 'origin_trace_id']) {
    assert.ok(found[0].includes('request.' + column + ' COLLATE BINARY IS NEW.' + column + ' COLLATE BINARY'), column);
  }
  assert.ok(found[0].includes('request.canonical_request_digest IS NEW.action_input_digest'));
});
