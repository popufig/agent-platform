import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { canonicalEntryPlanV12, entryPlanDigestBytesV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root = 'docs/research/';
const paths = ['producer', 'contributors'].map(x => root + '.stage-05-runtime-' + x + '-b3-draft-20260920.ts');
const sources = paths.map(p => readFileSync(p, 'utf8'));
async function evaluate(text, name) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const producer = await evaluate(sources[0], 'runtimeProducerRelationsMatchV12');
const contributors = await evaluate(sources[1], 'runtimeContributorsMatchV12');
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
const actor = n => 'act_' + String(n).padStart(22, '0');
const digest = bytes => createHash('sha256').update(bytes).digest();
const body = Buffer.from('{"api":"api","content":[],"model":"model","provider":"provider","stopReason":"stop","timestamp":1,"usage":{}}');
function producerGraph(role = 'assistant') {
  const bytes = role === 'assistant' ? body : Buffer.from('{"content":[],"isError":false,"timestamp":1,"toolCallId":"call","toolName":"tool"}');
  const plan = canonicalEntryPlanV12([{ ordinal: 1, parent: null, entryType: 'message', entryTimestamp: '2026-09-20T00:00:00.000Z',
    messageRole: role, customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: bytes }]);
  return [[{ ...S, actionId: 'output', actionKind: 'TURN_RUNTIME_OUTPUT', producerServiceIdentity: 'runtime' }],
    [{ ...S, actionId: 'output', ownerMutationId: 'owner', entryType: 'message', messageRole: role, canonicalBodyBytes: plan.copyItems()[0].canonicalBodyBytes }],
    [{ ...S, actionId: 'output', ownerMutationId: 'owner', producerEvidenceId: 'evidence', producerServiceIdentity: 'runtime',
      canonicalMessageBytes: Uint8Array.from(bytes), canonicalMessageDigest: digest(bytes), consumptionNonce: Buffer.alloc(32, 7), consumedAtMs: 1n }]];
}
function contributorGraph() {
  return [{ ...S, actionId: 'output', ownerMutationId: 'owner', roundSeq: 2n, firstMutationSequence: 4n,
    contributingActorIdsBytes: Buffer.from(JSON.stringify([actor(1), actor(2)])) },
  [{ ...S, actionId: 'a2', ownerMutationId: 'owner', authorKind: 'ACTOR', originActorId: actor(2), roundSeq: 1n, nextMutationSequence: 2n },
    { ...S, actionId: 'a1', ownerMutationId: 'owner', authorKind: 'ACTOR', originActorId: actor(1), roundSeq: 2n, nextMutationSequence: 3n },
    { ...S, actionId: 'a3', ownerMutationId: 'owner', authorKind: 'ACTOR', originActorId: actor(1), roundSeq: 2n, nextMutationSequence: 4n }]];
}
function rejectsProducer(change) { const g = producerGraph(); change(...g); assert.equal(producer(...g), false); }
function rejectsContributors(change) { const g = contributorGraph(); change(...g); assert.equal(contributors(...g), false); }
test('both B3-private bodies typecheck without exported readers or DTOs', () => {
  for (const path of paths) {
    const program = ts.createProgram([path], { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, types: ['node'],
      typeRoots: [resolve('skeleton/runtime/node_modules/@types')], skipLibCheck: true });
    assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
    const ast = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  }
});
test('source guard retains exact body/owner and scoped evidence/nonce keys', () => {
  const schema = readFileSync('skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts', 'utf8');
  assert.match(schema, /producer\.owner_mutation_id COLLATE BINARY IS NEW\.owner_mutation_id COLLATE BINARY/);
  assert.match(schema, /producer\.canonical_message_bytes IS NEW\.canonical_body_bytes/);
  assert.match(schema, /PRIMARY KEY \(org_id, agent_id, session_id, producer_evidence_id\)/);
  assert.match(schema, /UNIQUE \(org_id, agent_id, session_id, owner_mutation_id, consumption_nonce\)/);
  const old = readFileSync('skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts', 'utf8');
  assert.match(old, /next > beforeSequence/); assert.match(old, /actors\.size > 256/);
  assert.match(old, /expected\.length > 7425/);
  for (const [index, names] of [[0, { RuntimeActionV12: 6, RuntimeMessagePlanV12: 8, RuntimeProducerRowV12: 11 }],
    [1, { RuntimeContributorOutputV12: 8, PriorActorAttemptV12: 9 }]]) {
    const ast = ts.createSourceFile(paths[index], sources[index], ts.ScriptTarget.Latest, true);
    for (const [name, count] of Object.entries(names)) assert.equal(ast.statements.find(n => n.name?.text === name).members.length, count);
  }
  for (const column of ['producer_evidence_id', 'producer_service_identity', 'canonical_message_bytes', 'canonical_message_digest',
    'consumption_nonce', 'consumed_at_ms', 'contributing_actor_ids_bytes', 'round_seq', 'origin_actor_id',
    'first_mutation_sequence', 'next_mutation_sequence']) assert.match(schema, new RegExp('\\n  ' + column + ' (?:TEXT|INTEGER|BLOB)\\b'));
});
test('assistant and toolResult each bind the actual canonical one-entry message', () => {
  assert.equal(producer(...producerGraph()), true); assert.equal(producer(...producerGraph('toolResult')), true);
});
test('message bytes and digest are independent obligations', () => {
  rejectsProducer((a, m, p) => { p[0].canonicalMessageBytes = Buffer.from('{}'); p[0].canonicalMessageDigest = digest(p[0].canonicalMessageBytes); });
  rejectsProducer((a, m, p) => { p[0].canonicalMessageDigest = Buffer.alloc(32); });
  rejectsProducer((a, m, p) => { m[0].canonicalBodyBytes = Buffer.from('{}'); });
});
test('scope, exact owner and producer identity cannot be borrowed', () => {
  for (const field of ['orgId', 'agentId', 'sessionId', 'ownerMutationId', 'producerServiceIdentity']) {
    rejectsProducer((a, m, p) => { p[0][field] = 'foreign'; });
  }
  for (const field of ['orgId', 'agentId', 'sessionId']) rejectsProducer((a, m) => { m[0][field] = 'foreign'; });
});
test('missing and duplicate action/message/producer observations fail exact-one', () => {
  for (let i = 0; i < 3; i++) {
    rejectsProducer((...g) => { g[i].length = 0; });
    rejectsProducer((...g) => { g[i].push({ ...g[i][0] }); });
  }
});
test('non-Runtime source arm and wrong entry role cannot carry producer evidence', () => {
  rejectsProducer(a => { a[0].actionKind = 'TURN_INGRESS_USER'; });
  rejectsProducer((a, m) => { m[0].messageRole = 'user'; });
  rejectsProducer((a, m) => { m[0].entryType = 'custom_message'; });
  const [a] = producerGraph(); a[0].actionKind = 'TURN_INGRESS_USER'; a[0].producerServiceIdentity = null;
  assert.equal(producer(a, [], []), true);
});
test('nonce, digest, consumed time and evidence identity obey their retained scalar conditions', () => {
  rejectsProducer((a, m, p) => { p[0].consumptionNonce = Buffer.alloc(31); });
  rejectsProducer((a, m, p) => { p[0].canonicalMessageDigest = Buffer.alloc(33); });
  rejectsProducer((a, m, p) => { p[0].consumedAtMs = -1n; });
  rejectsProducer((a, m, p) => { p[0].producerEvidenceId = ''; });
  rejectsProducer((a, m, p) => { p[0].producerEvidenceId = 'bad\0id'; });
});
test('nonce reuse is forbidden within exact owner, not globally across unrelated owners', () => {
  const g = producerGraph(), h = producerGraph();
  h[0][0].actionId = h[1][0].actionId = h[2][0].actionId = 'other-output'; h[2][0].producerEvidenceId = 'other-evidence';
  const joined = () => g.map((rows, i) => [...rows, ...h[i]]);
  assert.equal(producer(...joined()), false);
  h[1][0].ownerMutationId = h[2][0].ownerMutationId = 'other-owner'; assert.equal(producer(...joined()), true);
  h[2][0].producerEvidenceId = 'evidence'; assert.equal(producer(...joined()), false);
  for (const rows of h) rows[0].agentId = 'other-agent'; assert.equal(producer(...joined()), true);
});
test('contributor union sorts exact bytes and deduplicates actors, not Actions', () => {
  assert.equal(contributors(...contributorGraph()), true);
  const [o, a] = contributorGraph(); a.reverse(); assert.equal(contributors(o, a), true);
  a.push({ ...a[0] }); assert.equal(contributors(o, a), false);
});
test('missing, extra, repeated, unsorted or noncanonical contributor bytes reject', () => {
  for (const bytes of [JSON.stringify([actor(1)]), JSON.stringify([actor(1), actor(2), actor(3)]),
    JSON.stringify([actor(1), actor(1), actor(2)]), JSON.stringify([actor(2), actor(1)]), '[ ' + JSON.stringify(actor(1)) + ',' + JSON.stringify(actor(2)) + ']']) {
    rejectsContributors(o => { o.contributingActorIdsBytes = Buffer.from(bytes); });
  }
});
test('contributors must precede output under its exact owner and round boundary', () => {
  for (const field of ['orgId', 'agentId', 'sessionId', 'ownerMutationId']) rejectsContributors((o, a) => { a[0][field] = 'foreign'; });
  rejectsContributors((o, a) => { a[0].roundSeq = 3n; });
  rejectsContributors((o, a) => { a[0].roundSeq = 0n; });
  rejectsContributors((o, a) => { a[0].nextMutationSequence = 5n; });
  rejectsContributors((o, a) => { a[0].nextMutationSequence = 1n; });
  assert.equal(contributors(...contributorGraph()), true, 'exclusive end equal to output first sequence is valid');
});
test('only complete ACTOR Actions contribute, never AGENT output or the output itself', () => {
  rejectsContributors((o, a) => { a[0].authorKind = 'AGENT'; });
  rejectsContributors((o, a) => { a[0].actionId = o.actionId; });
  rejectsContributors((o, a) => { a[0].originActorId = 'free-form-actor'; });
  // Completeness is established by raw Action/attempt validation, not by this
  // partial tuple or a fabricated boolean. Queued event rows are not an input.
});
test('empty selected union never implicitly adds the execution actor', () => {
  const [o] = contributorGraph(); o.contributingActorIdsBytes = Buffer.from('[]'); assert.equal(contributors(o, []), true);
  o.contributingActorIdsBytes = Buffer.from(JSON.stringify([actor(1)])); assert.equal(contributors(o, []), false);
});
test('256 exact actors fill 7425 bytes; the 257th fails rather than truncates', () => {
  const [o, a] = contributorGraph(); o.firstMutationSequence = 1000n;
  const many = Array.from({ length: 256 }, (_, i) => ({ ...a[0], actionId: 'a-' + i, originActorId: actor(i), nextMutationSequence: BigInt(i + 2) }));
  o.contributingActorIdsBytes = Buffer.from(JSON.stringify(many.map(v => v.originActorId).sort()));
  assert.equal(o.contributingActorIdsBytes.length, 7425); assert.equal(contributors(o, many), true);
  many.push({ ...a[0], actionId: 'overflow', originActorId: actor(256) }); assert.equal(contributors(o, many), false);
});
test('historical round and sequence comparison stays exact above 2^53', () => {
  const [o, a] = contributorGraph(); o.roundSeq = o.firstMutationSequence = 9223372036854775807n;
  a[0].roundSeq = a[0].nextMutationSequence = o.roundSeq; assert.equal(contributors(o, a), true);
});
test('actual historical Runtime raw plan composes with producer body and contributor facts', async () => {
  const prior = readFileSync(root + '.stage-05-historical-action-literal-draft-20260920.ts', 'utf8')
    .replace('../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts', pathToFileURL(resolve('skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts')).href);
  const f = await evaluate(prior, '{ validate: validateHistoricalActionPlansV12, digestEntry, columns: { action: ACTION_COLUMNS, header: FIRST_PLAN_COLUMNS, attempt: ATTEMPT_COLUMNS, entry: ENTRY_COLUMNS } }');
  const text = readFileSync(root + '.stage-05-historical-action-literal-draft-20260920.test.mjs', 'utf8'), ast = ts.createSourceFile('fixture.mjs', text, ts.ScriptTarget.Latest, true);
  const snippets = ['S', 'fixed', 'cell', 'raw', 'leaf', 'graph', 'args'].map(name => {
    const nodes = ast.statements.filter(n => n.name?.text === name || (ts.isVariableStatement(n) && n.declarationList.declarations.some(d => d.name.getText(ast) === name)));
    assert.equal(nodes.length, 1); return nodes[0].getText(ast);
  });
  const fixture = new Function('f', 'canonicalEntryPlanV12', 'entryPlanDigestBytesV12', 'assert', snippets.join('\n') + '\nreturn {graph,args};')(f, canonicalEntryPlanV12, entryPlanDigestBytesV12, assert);
  const g = fixture.graph([{ owner: 'owner', visibility: 'COMMITTED', first: 2n }], 'TURN_RUNTIME_OUTPUT');
  g.action.actionId = 'tac_' + 'b'.repeat(22);
  for (const key of ['actions', 'headers', 'attempts', 'entries']) g[key][0].action_id = g.action.actionId;
  Object.assign(g.action, { authorKind: 'AGENT', producerServiceIdentity: 'runtime', actionInputDigest: null,
    sourceApplicationId: null, sourceInstallationId: null, sourceConversationId: null, sourceEventId: null });
  Object.assign(g.actions[0], { author_kind: 'AGENT', producer_service_identity: 'runtime', action_input_digest: null,
    source_application_id: null, source_installation_id: null, source_conversation_id: null, source_event_id: null });
  const item = { ordinal: 1, parent: null, entryType: 'message', entryTimestamp: g.entries[0].entry_timestamp, messageRole: 'assistant',
    customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: body };
  const planDigest = entryPlanDigestBytesV12(canonicalEntryPlanV12([item]));
  g.headers[0].entry_plan_digest = g.attempts[0].entry_plan_digest = planDigest;
  Object.assign(g.entries[0], { message_role: 'assistant', canonical_body_bytes: body, entry_content_digest: f.digestEntry(g.entries[0].entry_id, item, [g.entries[0].entry_id]) });
  f.validate(...fixture.args(g));
  const priorAction = fixture.graph([{ owner: 'owner', visibility: 'COMMITTED', first: 1n }], 'TURN_INGRESS_USER');
  f.validate(...fixture.args(priorAction));
  const p = producerGraph(); for (const rows of p) rows[0].actionId = g.action.actionId;
  assert.equal(producer(...p), true);
  const c = [{ ...S, actionId: g.action.actionId, ownerMutationId: 'owner', roundSeq: 1n, firstMutationSequence: 2n,
    contributingActorIdsBytes: g.action.contributingActorIdsBytes },
    [{ ...S, actionId: priorAction.action.actionId, ownerMutationId: priorAction.attempts[0].owner_mutation_id,
      authorKind: priorAction.action.authorKind, originActorId: priorAction.action.originActorId,
      roundSeq: BigInt(priorAction.action.roundSeq), nextMutationSequence: priorAction.attempts[0].next_mutation_sequence }]];
  assert.equal(contributors(...c), true);
  p[2][0].ownerMutationId = 'another-owner'; assert.equal(producer(...p), false);
});
test('omission mutants expose body, owner, service, scope, round and sequence checks', async () => {
  for (const [needle, replacement, change] of [
    ['producer.ownerMutationId !== message.ownerMutationId ||', '', (a, m, p) => { p[0].ownerMutationId = 'other'; }],
    ['producer.producerServiceIdentity !== action.producerServiceIdentity ||', '', (a, m, p) => { p[0].producerServiceIdentity = 'other'; }],
    ['!Buffer.from(producer.canonicalMessageBytes).equals(Buffer.from(message.canonicalBodyBytes)) ||', '', (a, m) => { m[0].canonicalBodyBytes = Buffer.from('{}'); }],
  ]) { assert.equal(sources[0].split(needle).length, 2); const mutant = await evaluate(sources[0].replace(needle, replacement), 'runtimeProducerRelationsMatchV12');
    const g = producerGraph(); change(...g); assert.equal(producer(...g), false); assert.equal(mutant(...g), true); }
  for (const [needle, change] of [
    ['prior.ownerMutationId !== output.ownerMutationId ||', (o, a) => { a[0].ownerMutationId = 'other'; }],
    ['prior.orgId !== output.orgId ||', (o, a) => { a[0].orgId = 'other'; }],
    ['prior.agentId !== output.agentId ||', (o, a) => { a[0].agentId = 'other'; }],
    ['prior.sessionId !== output.sessionId ||', (o, a) => { a[0].sessionId = 'other'; }],
    ['prior.roundSeq > output.roundSeq ||', (o, a) => { a[0].roundSeq = 3n; }],
    ['prior.nextMutationSequence > output.firstMutationSequence ||', (o, a) => { a[0].nextMutationSequence = 5n; }],
  ]) { assert.equal(sources[1].split(needle).length, 2); const mutant = await evaluate(sources[1].replace(needle, ''), 'runtimeContributorsMatchV12');
    const g = contributorGraph(); change(...g); assert.equal(contributors(...g), false); assert.equal(mutant(...g), true); }
});
