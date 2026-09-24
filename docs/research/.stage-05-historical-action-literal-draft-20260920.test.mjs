import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { canonicalEntryPlanV12, entryPlanDigestBytesV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-historical-action-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const codec = '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
async function evaluate(text) {
  const absolute = text.replace(codec, pathToFileURL(resolve('skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts')).href);
  const js = ts.transpileModule(absolute, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + `\nexport const fixture = {
    validate: validateHistoricalActionPlansV12, digestEntry,
    columns: { action: ACTION_COLUMNS, header: FIRST_PLAN_COLUMNS, attempt: ATTEMPT_COLUMNS, entry: ENTRY_COLUMNS }
  };`).toString('base64'))).fixture;
}
const f = await evaluate(source);
const S = { org_id: 'org', agent_id: 'agent', session_id: 'session' };
const fixed = values => Object.freeze(Object.assign(Object.create(null), values));
const cell = value => fixed({ storageClass: value === null ? 'null' : typeof value === 'bigint' ? 'integer' : typeof value === 'string' ? 'text' : 'blob',
  value: typeof value === 'string' ? Buffer.from(value) : value });
const raw = (columns, value) => fixed(Object.fromEntries(columns.map(c => { assert.ok(c in value, c); return [c, cell(value[c])]; })));
const leaf = () => ({ ordinal: 1, parent: null, entryType: 'leaf', entryTimestamp: '2026-09-20T00:00:00.000Z',
  messageRole: null, customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: Buffer.from('{}') });
function graph(descriptors = [{ owner: 'first', visibility: 'ABORTED' }, { owner: 'second', visibility: 'COMMITTED' }], kind = 'ADMIN_TREE_NAVIGATION', planItems) {
  const action = { orgId: S.org_id, agentId: S.agent_id, sessionId: S.session_id, actionId: 'tac_' + 'a'.repeat(22), actionKind: kind,
    authorKind: 'ACTOR', originActorId: 'act_' + 'a'.repeat(22), originActorAssertionId: 'assertion', originTraceId: 'trace',
    producerServiceIdentity: null, contributingActorIdsBytes: Buffer.from(JSON.stringify(['act_' + 'a'.repeat(22)])),
    roundSeq: kind === 'ADMIN_TREE_NAVIGATION' ? 0 : 1, sourceApplicationId: kind === 'ADMIN_TREE_NAVIGATION' ? null : 'app',
    sourceInstallationId: kind === 'ADMIN_TREE_NAVIGATION' ? null : 'install', sourceConversationId: kind === 'ADMIN_TREE_NAVIGATION' ? null : 'conversation',
    sourceEventId: kind === 'ADMIN_TREE_NAVIGATION' ? null : 'event', navigationRequestId: kind === 'ADMIN_TREE_NAVIGATION' ? 'request' : null,
    actionInputDigest: Buffer.alloc(32, 7) };
  const item = leaf();
  if (kind !== 'ADMIN_TREE_NAVIGATION') { item.entryType = 'message'; item.messageRole = 'user'; item.canonicalBodyBytes = Buffer.from('{"content":"hello","timestamp":1}'); }
  const items = planItems ?? [item], plan = canonicalEntryPlanV12(items), digest = Buffer.from(entryPlanDigestBytesV12(plan));
  const actions = [{ ...S, action_id: action.actionId, action_kind: kind, author_kind: 'ACTOR', origin_actor_id: action.originActorId,
    origin_actor_assertion_id: 'assertion', origin_trace_id: 'trace', producer_service_identity: null,
    contributing_actor_ids_bytes: action.contributingActorIdsBytes, round_seq: BigInt(action.roundSeq), source_application_id: action.sourceApplicationId,
    source_installation_id: action.sourceInstallationId, source_conversation_id: action.sourceConversationId, source_event_id: action.sourceEventId,
    navigation_request_id: action.navigationRequestId, action_input_digest: action.actionInputDigest, created_at_ms: 1n }];
  const headers = [{ ...S, action_id: action.actionId, first_owner_mutation_id: descriptors[0]?.owner ?? 'first', expected_entry_count: BigInt(items.length), entry_plan_digest: digest, sealed_at_ms: 2n }];
  const attempts = [], entries = [];
  descriptors.forEach((d, i) => {
    const first = d.first ?? 1n, ids = items.map((_, j) => 'entry-' + i + '-' + j);
    attempts.push({ ...S, action_id: action.actionId, owner_mutation_id: d.owner, expected_entry_count: BigInt(items.length),
      entry_plan_digest: digest, first_mutation_sequence: first, next_mutation_sequence: first + BigInt(items.length), sealed_at_ms: 2n });
    items.forEach((entryItem, j) => entries.push({ ...S, storage_row_id: BigInt(i * items.length + j + 1), entry_id: ids[j], owner_mutation_id: d.owner, action_id: action.actionId,
      action_entry_ordinal: BigInt(j + 1), mutation_sequence: first + BigInt(j), publication_version: d.visibility === 'COMMITTED' ? 1n : null,
      visibility: d.visibility, created_at_ms: 1n, committed_at_ms: d.visibility === 'COMMITTED' ? 3n : null,
      parent_entry_id: null, entry_type: entryItem.entryType, entry_timestamp: entryItem.entryTimestamp, message_role: entryItem.messageRole,
      custom_type: null, leaf_target_entry_id: null, label_target_entry_id: null, compaction_first_kept_entry_id: null,
      canonical_body_bytes: entryItem.canonicalBodyBytes, entry_content_digest: f.digestEntry(ids[j], entryItem, ids) }));
  });
  return { action, actions, headers, attempts, entries };
}
const args = g => [g.action, ...['actions', 'headers', 'attempts', 'entries'].map((key, i) =>
  Object.freeze(g[key].map(v => raw(f.columns[['action', 'header', 'attempt', 'entry'][i]], v))))];
function rejects(change, pattern = /./) { const g = graph(); change(g); assert.throws(() => f.validate(...args(g)), pattern); }

test('isolated historical body and reused helpers strictly typecheck', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true,
    types: ['node'], typeRoots: [resolve('skeleton/runtime/node_modules/@types')], skipLibCheck: true });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
});
test('historical COMMITTED after fully ABORTED navigation attempt is readable', () => { f.validate(...args(graph())); });
test('all-ABORTED and sole current PENDING plans are separate valid local states', () => {
  f.validate(...args(graph([{ owner: 'first', visibility: 'ABORTED' }, { owner: 'second', visibility: 'ABORTED' }])));
  f.validate(...args(graph([{ owner: 'first', visibility: 'PENDING' }])));
});
test('first-plan identity does not depend on incoming attempt array order', () => {
  const g = graph(); g.attempts.reverse(); f.validate(...args(g));
});
test('non-navigation cannot acquire a second physical owner', () => {
  assert.throws(() => f.validate(...args(graph(undefined, 'TURN_INGRESS_USER'))), /only navigation/);
  f.validate(...args(graph([{ owner: 'first', visibility: 'COMMITTED' }], 'TURN_INGRESS_USER')));
});
test('no Action, missing first seal, missing attempts and unsealed entry groups reject', () => {
  rejects(g => { g.actions.length = 0; }); rejects(g => { g.headers.length = 0; });
  rejects(g => { g.attempts.length = 0; }); rejects(g => { g.attempts.pop(); }, /unsealed owner/);
});
test('duplicate Action, header or owner seal rejects', () => {
  rejects(g => { g.actions.push(g.actions[0]); }); rejects(g => { g.headers.push(g.headers[0]); });
  rejects(g => { g.attempts.push(g.attempts[0]); });
});
test('cross-Agent/Session or foreign Action rows never join by owner alone', () => {
  for (const key of ['headers', 'attempts', 'entries']) for (const field of ['org_id', 'agent_id', 'session_id', 'action_id']) {
    rejects(g => { g[key][0][field] = 'foreign'; });
  }
});
test('exact first owner must retain a complete physical plan', () => { rejects(g => { g.headers[0].first_owner_mutation_id = 'missing'; }); });
test('seal count, range, ordinal and sequence all constrain the complete rows', () => {
  rejects(g => { g.attempts[0].expected_entry_count = 2n; });
  rejects(g => { g.attempts[0].next_mutation_sequence = 3n; });
  rejects(g => { g.entries[0].action_entry_ordinal = 2n; });
  rejects(g => { g.entries[0].mutation_sequence = 2n; });
  rejects(g => { g.entries.pop(); });
});
test('sequences above 2^53 retain exact bigint arithmetic', () => {
  f.validate(...args(graph([{ owner: 'first', visibility: 'COMMITTED', first: 9223372036854775806n }])));
  const g = graph([{ owner: 'first', visibility: 'COMMITTED', first: 9223372036854775806n }]);
  g.entries[0].mutation_sequence--; assert.throws(() => f.validate(...args(g)), /interval or visibility/);
});
test('physical entry and storage rowid collisions across attempts reject', () => {
  rejects(g => { g.entries[1].entry_id = g.entries[0].entry_id; });
  rejects(g => { g.entries[1].storage_row_id = g.entries[0].storage_row_id; });
});
test('published plus PENDING, double PENDING and double COMMITTED cannot coexist', () => {
  for (const states of [['COMMITTED', 'PENDING'], ['PENDING', 'PENDING'], ['COMMITTED', 'COMMITTED']]) {
    const g = graph(states.map((visibility, i) => ({ owner: 'owner-' + i, visibility })));
    assert.throws(() => f.validate(...args(g)), /competing live or published/);
  }
});
test('visibility and publication fields are exact, not a terminal-state label alone', () => {
  rejects(g => { g.entries[0].publication_version = 1n; });
  rejects(g => { g.entries[1].publication_version = null; });
  rejects(g => { g.entries[1].committed_at_ms = null; });
  rejects(g => { g.entries[0].visibility = 'UNKNOWN'; });
});
test('first/attempt seals never replace the reconstructed plan and physical digest', () => {
  rejects(g => { g.entries[1].entry_timestamp = '2026-09-20T00:00:00.001Z'; }, /digest/);
  rejects(g => { g.entries[0].entry_content_digest = Buffer.alloc(32); }, /digest/);
  rejects(g => { g.attempts[0].entry_plan_digest = Buffer.alloc(32); }, /digest/);
  rejects(g => { g.headers[0].entry_plan_digest = Buffer.alloc(32); }, /digest/);
});
test('canonical JSON and exact UTF-8 are decoded, not trusted from claimed digests', () => {
  rejects(g => { g.entries[0].canonical_body_bytes = Buffer.from('{ }'); }, /reconstructed/);
  const a = args(graph());
  const values = { ...a[4][0], entry_type: fixed({ storageClass: 'text', value: Buffer.from([0xff]) }) };
  a[4] = Object.freeze([fixed(values), a[4][1]]);
  assert.throws(() => f.validate(...a), /UTF-8/);
});
test('executable raw cells, row proxies and incomplete row streams reject without getters', () => {
  const a = args(graph()); let called = 0;
  const row = Object.create(null); for (const c of f.columns.entry) Object.defineProperty(row, c,
    c === 'entry_id' ? { enumerable: true, get() { called++; return a[4][0][c]; } } : { enumerable: true, value: a[4][0][c] });
  a[4] = Object.freeze([Object.freeze(row), a[4][1]]);
  assert.throws(() => f.validate(...a), /executable/); assert.equal(called, 0);
  const b = args(graph()); b[4] = new Proxy(b[4], {}); assert.throws(() => f.validate(...b), /row stream/);
});
test('omitting competing-attempt and unsealed-owner checks makes concrete negatives pass', async () => {
  for (const [line, g] of [
    ["    if (liveOrPublished > 1) fail('STORED_CORRUPTION', 'historical Action has competing live or published attempts');", graph([{ owner: 'first', visibility: 'COMMITTED' }, { owner: 'second', visibility: 'COMMITTED' }])],
    ["  if (rawByOwner.size !== complete.size) fail('STORED_CORRUPTION', 'historical entries have an unsealed owner');", (() => { const g = graph(); g.attempts.pop(); return g; })()],
  ]) {
    assert.equal(source.split(line).length, 2);
    const mutant = await evaluate(source.replace(line, '')); assert.throws(() => f.validate(...args(g))); mutant.validate(...args(g));
  }
});
test('two-entry navigation histories require dense complete plans in every attempt', () => {
  const items = [leaf(), { ...leaf(), ordinal: 2, entryType: 'branch_summary', canonicalBodyBytes: Buffer.from('{"summary":"branch"}') }];
  const g = graph(undefined, 'ADMIN_TREE_NAVIGATION', items); f.validate(...args(g));
  const missing = graph(undefined, 'ADMIN_TREE_NAVIGATION', items); missing.entries.splice(1, 1);
  assert.throws(() => f.validate(...args(missing)), /cardinality/);
  const reordered = graph(undefined, 'ADMIN_TREE_NAVIGATION', items); [reordered.entries[0], reordered.entries[1]] = [reordered.entries[1], reordered.entries[0]];
  assert.throws(() => f.validate(...args(reordered)), /interval or visibility/);
  const mixed = graph(undefined, 'ADMIN_TREE_NAVIGATION', items); mixed.entries[3].publication_version = 2n;
  assert.throws(() => f.validate(...args(mixed)), /interval or visibility/);
});
test('byte comparison remains necessary even if a digest comparison is forced to agree', async () => {
  const g = graph(), changed = { ...leaf(), entryTimestamp: '2026-09-20T00:00:00.001Z' };
  g.entries[1].entry_timestamp = changed.entryTimestamp;
  g.entries[1].entry_content_digest = f.digestEntry(g.entries[1].entry_id, changed, [g.entries[1].entry_id]);
  const needle = 'entryPlanDigestBytesV12(retained.plan)'; assert.equal(source.split(needle).length, 2);
  const forcedDigestSource = source.replace(needle, 'header.entry_plan_digest');
  const forcedDigest = await evaluate(forcedDigestSource);
  assert.throws(() => forcedDigest.validate(...args(g)), /invariant plan bytes/);
  const noByteCompare = await evaluate(forcedDigestSource.replace('!firstBytes.equals(Buffer.from(retained.plan.copyPreimage()))', 'false'));
  noByteCompare.validate(...args(g));
  // Deliberate fault injection, NOT a SHA-256 collision or native history.
});
test('each call decodes current bytes and never reuses a prior success by row identity', () => {
  const g = graph(); const a = args(g); f.validate(...a);
  // A later call must inspect the current bytes afresh, not cache a success by
  // row identity. No asynchronous handoff or capability lifetime is claimed.
  const body = a[4][0].canonical_body_bytes.value;
  body[0] = 0x5b;
  assert.throws(() => f.validate(...a), /reconstructed/);
});
