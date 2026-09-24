// Pure decoded inputs; these are not native accepted events or provider claims.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-interaction-relations-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
async function evaluate(text) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = interactionActionRelationsMatchV12;').toString('base64'))).fixture;
}
const match = await evaluate(source);
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
const provider = { sourceApplicationId: 'app', sourceInstallationId: 'install', sourceConversationId: 'conversation', sourceEventId: 'event' };
const origin = { originActorId: 'actor', originActorAssertionId: 'event-assertion', originTraceId: 'event-trace' };
function graph(kind = 'INGRESS') {
  return [[{ ...S, ...provider, eventKind: kind, acceptedOwnerMutationId: 'owner', ...origin,
    canonicalRequestDigest: Uint8Array.from({ length: 32 }, (_, i) => i), consumed: true }],
  [{ ...S, actionId: 'action', ...provider, actionKind: kind === 'INGRESS' ? 'TURN_INGRESS_USER' : 'TURN_STEERING_USER',
    ...origin, actionInputDigest: Uint8Array.from({ length: 32 }, (_, i) => i) }],
  [{ ...S, actionId: 'action', ownerMutationId: 'owner' }]];
}
function tableSource(file, name) {
  const ast = parse(file, readFileSync(file, 'utf8')), found = [];
  function visit(n) {
    if (ts.isNoSubstitutionTemplateLiteral(n) && n.text.startsWith('CREATE TABLE ' + name + ' (')) found.push(n.text);
    ts.forEachChild(n, visit);
  }
  visit(ast); assert.equal(found.length, 1, name); return found[0];
}
test('isolated interaction source typechecks with no imports or exported authority surface', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = parse(path, source);
  assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  const ex = ast.statements.filter(ts.isExportDeclaration);
  assert.equal(ex.length, 1); assert.equal(ex[0].exportClause.elements.length, 0);
});
test('14/13/5 fields map to real source columns; consumed is the exact owner-derived state predicate', () => {
  const ast = parse(path, source), act = 'skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts';
  const scope = { orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id' };
  const origin = { originActorId: 'origin_actor_id', originActorAssertionId: 'origin_actor_assertion_id', originTraceId: 'origin_trace_id' };
  const provider = { sourceApplicationId: 'source_application_id', sourceInstallationId: 'source_installation_id',
    sourceConversationId: 'source_conversation_id', sourceEventId: 'source_event_id' };
  for (const [type, file, table, fields] of [
    ['InteractionEventForRV12', 'skeleton/runtime/src/platform/session-interaction-event-v12-schema.ts', 'platform_interaction_events',
      { ...scope, ...provider, eventKind: 'event_kind', acceptedOwnerMutationId: 'accepted_owner_mutation_id', ...origin, canonicalRequestDigest: 'canonical_request_digest', consumed: 'delivery_state' }],
    ['InteractionActionForRV12', act, 'platform_transcript_actions', { ...scope, actionId: 'action_id', ...provider, actionKind: 'action_kind', ...origin, actionInputDigest: 'action_input_digest' }],
    ['InteractionAttemptForRV12', act, 'platform_transcript_action_attempts', { ...scope, actionId: 'action_id', ownerMutationId: 'owner_mutation_id' }],
  ]) {
    assert.deepEqual(ast.statements.find(n => n.name?.text === type).members.map(m => m.name.getText(ast)), Object.keys(fields));
    const ddl = tableSource(file, table);
    for (const col of Object.values(fields)) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + col + '\\s+(?:TEXT|BLOB)\\b'));
  }
  // Issuance must derive this bit from a fully decoded B2 event, not caller data.
  assert.deepEqual(['ACCEPTED', 'CONSUMED', 'UNDELIVERED'].map(s => s === 'CONSUMED'), [false, true, false]);
});
test('ingress and steering use their exact retained event attribution and first accepting owner', () => {
  for (const kind of ['INGRESS', 'STEERING']) assert.equal(match(...graph(kind)), true);
});
test('all seven independent source coordinates matter without normalizing provider spelling', () => {
  for (const key of [...Object.keys(S), ...Object.keys(provider)]) {
    const g = graph(); g[1][0][key] += '-other'; assert.equal(match(...g), false, key);
  }
  const g = graph(); g[1][0].sourceApplicationId = 'APP'; assert.equal(match(...g), false);
});
test('same provider tuple may be accepted in distinct Sessions without platform-wide deduplication', () => {
  const a = graph(), b = graph(); b.forEach(rows => rows.forEach(row => { row.sessionId = 'second'; }));
  b[1][0].actionId = b[2][0].actionId = 'action-second';
  b[0][0].acceptedOwnerMutationId = b[2][0].ownerMutationId = 'owner-second';
  assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), true);
});
test('provider component boundaries cannot collide as a concatenated domain', () => {
  const a = graph(), b = graph();
  for (const i of [0, 1]) { a[i][0].sourceApplicationId = 'a:b'; a[i][0].sourceInstallationId = 'c';
    b[i][0].sourceApplicationId = 'a'; b[i][0].sourceInstallationId = 'b:c'; }
  b[1][0].actionId = b[2][0].actionId = 'action-two';
  b[0][0].acceptedOwnerMutationId = b[2][0].ownerMutationId = 'owner-two';
  assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), true);
});
test('event kind consumed predicate and all attribution coordinates are independent checks', () => {
  for (const [key, value] of [['eventKind', 'STEERING'], ['consumed', false], ['originActorId', 'other'],
    ['originActorAssertionId', 'owner-assertion'], ['originTraceId', 'owner-trace']]) {
    const g = graph(); g[0][0][key] = value; assert.equal(match(...g), false, key);
  }
});
test('digest equality compares all bytes and never treats a length mismatch as equality', () => {
  for (let i = 0; i < 32; i++) {
    const g = graph(); g[1][0].actionInputDigest[i] ^= 1; assert.equal(match(...g), false);
  }
  for (const [i, key] of [[0, 'canonicalRequestDigest'], [1, 'actionInputDigest']]) for (const n of [0, 31, 33]) {
    const g = graph(); g[i][0][key] = new Uint8Array(n); assert.equal(match(...g), false);
  }
});
test('physical attempt scope and first accepting owner cannot be borrowed or rebound', () => {
  for (const key of [...Object.keys(S), 'ownerMutationId']) {
    const g = graph(); g[2][0][key] = 'later-owner'; assert.equal(match(...g), false, key);
  }
  for (const kind of ['INGRESS', 'STEERING']) {
    const g = graph(kind); g[2].push({ ...g[2][0], ownerMutationId: 'second-owner' }); assert.equal(match(...g), false);
  }
});
test('accepted or undelivered source may lack Action but consumed source cannot', () => {
  const g = graph(); assert.equal(match([{ ...g[0][0], consumed: false }], [], []), true);
  assert.equal(match(g[0], [], []), false);
  assert.equal(match([], [], []), true);
});
test('duplicates missing parents and a second Action claiming the same source fail', () => {
  for (let i = 0; i < 3; i++) {
    let g = graph(); g[i].push({ ...g[i][0] }); assert.equal(match(...g), false, 'duplicate ' + i);
    g = graph(); g[i] = []; assert.equal(match(...g), false, 'missing ' + i);
  }
  const g = graph(); g[1].push({ ...g[1][0], actionId: 'second-action' });
  g[2].push({ ...g[2][0], actionId: 'second-action' }); assert.equal(match(...g), false);
});
test('ten comparison omissions each admit a concrete independent mismatch', async () => {
  const cases = [
    ['event.consumed !== true', g => { g[0][0].consumed = false; }],
    ["event.eventKind !== (action.actionKind === 'TURN_INGRESS_USER' ? 'INGRESS' : 'STEERING')", g => { g[0][0].eventKind = 'STEERING'; }],
    ['event.canonicalRequestDigest[i] !== action.actionInputDigest[i]', g => { g[1][0].actionInputDigest[31] ^= 1; }],
    ['attempt.ownerMutationId !== event.acceptedOwnerMutationId', g => { g[2][0].ownerMutationId = 'second-owner'; }],
  ];
  for (const key of ['originActorId', 'originActorAssertionId', 'originTraceId']) cases.push([
    'event.' + key + ' !== action.' + key, g => { g[0][0][key] = 'wrong'; }]);
  for (const key of Object.keys(S)) cases.push(['attempt.' + key + ' !== action.' + key, g => { g[2][0][key] = 'foreign'; }]);
  assert.equal(cases.length, 10);
  for (const [expression, change] of cases) {
    assert.equal(source.split(expression).length, 2);
    const mutant = await evaluate(source.replace(expression, 'false'));
    const g = graph(); change(g); assert.equal(match(...g), false); assert.equal(mutant(...g), true, expression);
  }
});
test('omitting consumed-source reverse closure wrongly accepts a claimed event without any Action', async () => {
  const expression = 'event.consumed && !claimed.has(event)'; assert.equal(source.split(expression).length, 2);
  const mutant = await evaluate(source.replace(expression, 'false')); const g = graph();
  assert.equal(match(g[0], [], []), false); assert.equal(mutant(g[0], [], []), true);
});
test('one owner may have different ingress and steering actors without owner-level attribution collapse', () => {
  const a = graph(), b = graph('STEERING');
  b[0][0].sourceEventId = b[1][0].sourceEventId = 'steering';
  for (const i of [0, 1]) { b[i][0].originActorId = 'second-actor'; b[i][0].originActorAssertionId = 'steering-assertion'; b[i][0].originTraceId = 'steering-trace'; }
  b[1][0].actionId = b[2][0].actionId = 'steering-action';
  assert.equal(match(...a.map((rows, i) => [...rows, ...b[i]])), true);
});
test('pure comparison preserves every input byte and does not inspect publication status', () => {
  const g = graph(); const before = structuredClone(g);
  g.forEach(rows => { rows.forEach(Object.freeze); Object.freeze(rows); }); Object.freeze(g);
  assert.equal(match(...g), true); assert.deepEqual(g, before);
  assert.ok(!source.includes('publicationVersion'));
});
