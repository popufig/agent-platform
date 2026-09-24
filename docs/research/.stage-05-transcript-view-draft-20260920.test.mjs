import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { InMemorySessionStorage } from '../../skeleton/runtime/node_modules/@earendil-works/pi-agent-core/dist/harness/session/memory-storage.js';
import { canonicalEntryPlanV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-transcript-view-b3-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
async function evaluate(text) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = replayTranscriptViewV12;').toString('base64'))).fixture;
}
const replay = await evaluate(source);
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
const view = (version = 1n, head = 'b', owner = null) => ({ ...S, selectedVersion: version, selectedPhysicalHead: head, pendingOwner: owner });
const entry = (id, parent, sequence, changes = {}) => ({ ...S, entryId: id, ownerMutationId: 'm1', mutationSequence: sequence,
  visibility: 'COMMITTED', publicationVersion: 1n, parentEntryId: parent, entryType: 'message',
  leafTargetEntryId: null, labelTargetEntryId: null, compactionFirstKeptEntryId: null, ...changes });
const base = () => [entry('a', null, 1n), entry('b', 'a', 2n)];
const navigation = () => [...base(), entry('n', 'b', 1n, { ownerMutationId: 'm2', publicationVersion: 2n, entryType: 'leaf', leafTargetEntryId: 'a' })];
const pending = (id = 'p', parent = 'b', seq = 1n, changes = {}) => entry(id, parent, seq,
  { ownerMutationId: 'running', visibility: 'PENDING', publicationVersion: null, ...changes });
function result(committed, physical = committed, leaf = physical) { return { committedPhysicalHead: committed, physicalHead: physical, semanticLeaf: leaf }; }
test('private projection typechecks with exact native field and selector counts', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, types: [], skipLibCheck: true });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  for (const [name, count] of Object.entries({ TranscriptViewV12: 6, TranscriptTopologyEntryV12: 13, TranscriptReplayV12: 3 })) {
    assert.equal(ast.statements.find(n => n.name?.text === name).members.length, count);
  }
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  assert.equal(ast.statements.filter(n => ts.isImportDeclaration(n)).length, 0);
  const schema = readFileSync('skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts', 'utf8');
  for (const column of ['entry_id', 'owner_mutation_id', 'mutation_sequence', 'visibility', 'publication_version',
    'parent_entry_id', 'entry_type', 'leaf_target_entry_id', 'label_target_entry_id', 'compaction_first_kept_entry_id']) {
    assert.match(schema, new RegExp('\\n  ' + column + ' (?:TEXT|INTEGER)\\b'));
  }
});
test('genesis is the empty semantic and physical view, not a positive empty proof', () => {
  assert.deepEqual(replay(view(0n, null), []), result(null));
  assert.equal(replay(view(1n, null), []), null); assert.equal(replay(view(0n, 'a'), []), null);
  assert.equal(replay(view(), []), null);
});
test('selected committed view orders native version/sequence, not input array order', () => {
  const rows = base().reverse(); assert.deepEqual(replay(view(), rows), result('b'));
  assert.deepEqual(rows.map(x => x.entryId), ['b', 'a'], 'selection does not mutate its caller array');
  assert.equal(Object.isFrozen(replay(view(), rows)), true);
});
test('future publications and foreign-owner pending are not selected by MAX or presence', () => {
  const rows = [...base(), entry('future', 'b', 1n, { publicationVersion: 2n, ownerMutationId: 'm2' }), pending()];
  assert.deepEqual(replay(view(), rows), result('b'));
  assert.deepEqual(replay(view(2n, 'future'), rows), result('future'));
});
test('same-owner pending follows all selected committed entries, never by global sequence', () => {
  const rows = [pending('q', 'p', 2n), ...base(), pending()];
  assert.deepEqual(replay(view(1n, 'b', 'running'), rows), result('b', 'q'));
  assert.deepEqual(replay(view(1n, 'b', 'other'), rows), result('b'));
  assert.deepEqual(replay(view(0n, null, 'running'), [pending('p', null)]), result(null, 'p'));
});
test('ABORTED is never context even for the selected owner', () => {
  const rows = [...base(), pending('aborted', 'b', 1n, { visibility: 'ABORTED' })];
  assert.deepEqual(replay(view(1n, 'b', 'running'), rows), result('b'));
  rows.push(pending('p', 'aborted', 2n)); assert.equal(replay(view(1n, 'b', 'running'), rows), null);
});
test('exact Session scope applies even to excluded observations', () => {
  for (const field of ['orgId', 'agentId', 'sessionId']) {
    const rows = base(); rows[1][field] += '-other'; assert.equal(replay(view(), rows), null);
    const rows2 = [...base(), pending('foreign', 'b', 1n, { [field]: 'other' })]; assert.equal(replay(view(), rows2), null);
  }
});
test('semantic leaf and last physical event diverge after navigation', () => {
  assert.deepEqual(replay(view(2n, 'n'), navigation()), result('n', 'n', 'a'));
  assert.equal(replay(view(2n, 'a'), navigation()), null, 'proof cannot name the semantic leaf instead');
});
test('per-ordinal parent follows resolved leaf target, not the previous physical event', () => {
  const rows = navigation(); rows.push(entry('summary', 'a', 2n, { publicationVersion: 2n, ownerMutationId: 'm2', entryType: 'branch_summary' }));
  assert.deepEqual(replay(view(2n, 'summary'), rows), result('summary'));
  rows.at(-1).parentEntryId = 'n'; assert.equal(replay(view(2n, 'summary'), rows), null);
});
test('root navigation resets the semantic parent without discarding retained earlier nodes', () => {
  const rows = navigation(); rows.at(-1).leafTargetEntryId = null;
  rows.push(entry('new', null, 2n, { publicationVersion: 2n, ownerMutationId: 'm2' }));
  assert.deepEqual(replay(view(2n, 'new'), rows), result('new'));
  rows.at(-1).parentEntryId = 'b'; assert.equal(replay(view(2n, 'new'), rows), null);
});
test('self, forward, missing and invisible external references reject', () => {
  for (const target of ['n', 'future', 'missing', 'aborted', 'other-pending']) {
    const rows = navigation(); rows.at(-1).leafTargetEntryId = target;
    rows.push(entry('future', 'a', 1n, { publicationVersion: 3n, ownerMutationId: 'm3' }),
      pending('aborted', 'a', 1n, { visibility: 'ABORTED' }), pending('other-pending', 'a'));
    assert.equal(replay(view(2n, 'n'), rows), null, target);
  }
});
test('label target may be an earlier visible sibling, not just an ancestor', () => {
  const rows = navigation(); rows.push(entry('label', 'a', 2n, { publicationVersion: 2n, ownerMutationId: 'm2', entryType: 'label', labelTargetEntryId: 'b' }));
  assert.deepEqual(replay(view(2n, 'label'), rows), result('label'));
  rows.at(-1).labelTargetEntryId = 'missing'; assert.equal(replay(view(2n, 'label'), rows), null);
});
test('compaction first-kept must lie on the semantic parent path', () => {
  const rows = navigation(); rows.push(entry('compact', 'a', 2n, { publicationVersion: 2n, ownerMutationId: 'm2', entryType: 'compaction', compactionFirstKeptEntryId: 'a' }));
  assert.deepEqual(replay(view(2n, 'compact'), rows), result('compact'));
  rows.at(-1).compactionFirstKeptEntryId = 'b'; assert.equal(replay(view(2n, 'compact'), rows), null, 'visible sibling is not an ancestor');
});
test('compaction ancestry descends actual parents without a fixed depth cutoff', () => {
  const rows = Array.from({ length: 1024 }, (_, i) => entry('e' + i, i ? 'e' + (i - 1) : null, BigInt(i + 1)));
  rows.push(entry('compact', 'e1023', 1025n, { entryType: 'compaction', compactionFirstKeptEntryId: 'e0' }));
  assert.deepEqual(replay(view(1n, 'compact'), rows), result('compact'));
});
test('closed typed reference matrix is not inferred from a nonnull target', () => {
  for (const changes of [{ leafTargetEntryId: 'a' }, { labelTargetEntryId: 'a' }, { compactionFirstKeptEntryId: 'a' },
    { entryType: 'label' }, { entryType: 'compaction' }, { entryType: 'future_variant' }]) {
    const rows = base(); Object.assign(rows[1], changes); assert.equal(replay(view(), rows), null);
  }
});
test('duplicate physical identity and ordering coordinates reject independently', () => {
  assert.equal(replay(view(), [...base(), { ...base()[0] }]), null);
  const rows = base(); rows[1].mutationSequence = 1n; assert.equal(replay(view(), rows), null);
  assert.equal(replay(view(1n, 'b', 'running'), [...base(), pending(), pending('q', 'p')]), null);
});
test('publication shape, selected head/version and exact bigint bounds remain distinct', () => {
  for (const changes of [{ visibility: 'UNKNOWN' }, { publicationVersion: null }, { publicationVersion: 0n },
    { mutationSequence: 0n }, { mutationSequence: 9223372036854775808n }]) {
    const rows = base(); Object.assign(rows[1], changes); assert.equal(replay(view(), rows), null);
  }
  assert.equal(replay(view(), [...base(), pending('p', 'b', 1n, { publicationVersion: 1n })]), null);
  assert.equal(replay(view(2n, 'b'), base()), null);
  const big = 9007199254740993n;
  const rows = [entry('a', null, big), entry('b', 'a', big + 1n)];
  assert.deepEqual(replay(view(), rows.reverse()), result('b'), 'not proof of dense publication membership');
  assert.equal(replay(view(-1n, 'b'), rows), null);
});
test('actual frozen codec resolves a two-item navigation and pi agrees on leaf/path', async () => {
  const plan = canonicalEntryPlanV12([
    { ordinal: 1, parent: { kind: 'EXTERNAL', entryId: 'b' }, entryType: 'leaf', entryTimestamp: '2026-09-20T00:00:00.000Z',
      messageRole: null, customType: null, leafTarget: { kind: 'EXTERNAL', entryId: 'a' }, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: Buffer.from('{}') },
    { ordinal: 2, parent: { kind: 'EXTERNAL', entryId: 'a' }, entryType: 'branch_summary', entryTimestamp: '2026-09-20T00:00:00.000Z',
      messageRole: null, customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: Buffer.from('{"summary":"retained"}') },
  ]);
  const physical = ['n', 'summary'];
  const ref = r => r === null ? null : r.kind === 'EXTERNAL' ? r.entryId : physical[r.ordinal - 1];
  const rows = [...base(), ...plan.copyItems().map((x, i) => entry(physical[i], ref(x.parent), BigInt(x.ordinal),
    { publicationVersion: 2n, ownerMutationId: 'm2', entryType: x.entryType, leafTargetEntryId: ref(x.leafTarget),
      labelTargetEntryId: ref(x.labelTarget), compactionFirstKeptEntryId: ref(x.compactionFirstKept) }))];
  const pi = new InMemorySessionStorage({ entries: rows.map(x => ({ id: x.entryId, parentId: x.parentEntryId, type: x.entryType, targetId: x.leafTargetEntryId })) });
  assert.equal(replay(view(2n, 'summary'), rows).semanticLeaf, await pi.getLeafId());
  assert.deepEqual((await pi.getPathToRoot(await pi.getLeafId())).map(x => x.id), ['a', 'summary']);
  assert.deepEqual(replay(view(2n, 'n'), rows.slice(0, -1)), result('n', 'n', 'a'));
});
test('PLAN_LOCAL resolution uses actual earlier ordinal physical ids', () => {
  const plan = canonicalEntryPlanV12([
    { ordinal: 1, parent: null, entryType: 'leaf', entryTimestamp: '2026-09-20T00:00:00.000Z', messageRole: null,
      customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: Buffer.from('{}') },
    { ordinal: 2, parent: null, entryType: 'label', entryTimestamp: '2026-09-20T00:00:00.000Z', messageRole: null,
      customType: null, leafTarget: null, labelTarget: { kind: 'PLAN_LOCAL', ordinal: 1 }, compactionFirstKept: null, canonicalBodyBytes: Buffer.from('{}') },
  ]);
  assert.equal(plan.copyItems()[1].labelTarget.ordinal, 1);
  const rows = [entry('n', null, 1n, { entryType: 'leaf' }), entry('label', null, 2n, { entryType: 'label', labelTargetEntryId: 'n' })];
  assert.deepEqual(replay(view(1n, 'label'), rows), result('label'));
  // Codec support is not admission of a new Action kind containing this plan.
});
test('seven omission mutants admit the intended local counterexamples', async () => {
  const cases = [
    ['entry.publicationVersion <= view.selectedVersion', 'true', () => [view(1n, 'future'), [...base(), entry('future', 'b', 1n, { publicationVersion: 2n })]], false],
    ['entry.visibility === "PENDING" && view.pendingOwner !== null', 'view.pendingOwner !== null', () => [view(1n, 'b', 'running'), [...base(), pending('aborted', 'b', 1n, { visibility: 'ABORTED' })]], true],
    ['entry.ownerMutationId === view.pendingOwner', 'true', () => [view(1n, 'b', 'other'), [...base(), pending()]], true],
    ['entry.parentEntryId !== semanticLeaf', 'false', () => [view(), [base()[0], entry('b', null, 2n)]], false],
    ['reference !== null && !previous.has(reference)', 'false', () => { const r = navigation(); r.at(-1).leafTargetEntryId = 'missing'; return [view(2n, 'n'), r]; }, false],
    ['if (ancestor === null) return null;', 'if (false) return null;', () => [view(2n, 'c'), [...navigation(), entry('c', 'a', 2n, { publicationVersion: 2n, entryType: 'compaction', compactionFirstKeptEntryId: 'b' })]], false],
    ['semanticLeaf = entry.entryType === "leaf" ? entry.leafTargetEntryId : entry.entryId;', 'semanticLeaf = entry.entryId;', () => [view(2n, 'n'), navigation()], true],
  ];
  for (const [old, replacement, fixture, originalValid] of cases) {
    assert.equal(source.split(old).length, 2, old);
    let altered = source.replace(old, replacement);
    // MAX/version omission must remove both independent selected-bound checks.
    if (old === 'entry.publicationVersion <= view.selectedVersion') altered = altered.replace('(last?.publicationVersion ?? 0n) !== view.selectedVersion', 'false');
    const mutant = await evaluate(altered), args = fixture(), expected = replay(...args), actual = mutant(...args);
    if (originalValid) { assert.notEqual(expected, null); assert.notDeepEqual(actual, expected); }
    else { assert.equal(expected, null); assert.notEqual(actual, null, old); }
  }
});
