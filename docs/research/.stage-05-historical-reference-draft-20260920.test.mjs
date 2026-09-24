import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const paths = ['b3', 'r'].map(x => 'docs/research/.stage-05-historical-reference-' + x + '-draft-20260920.ts');
const sources = paths.map(p => readFileSync(p, 'utf8'));
async function evaluate(source, name) {
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const b3 = await evaluate(sources[0], 'historicalReferenceConstraintV12');
const join = await evaluate(sources[1], 'historicalReferenceBasesMatchV12');
const replay = await evaluate(readFileSync('docs/research/.stage-05-transcript-view-b3-draft-20260920.ts', 'utf8'), 'replayTranscriptViewV12');
const S = { orgId: 'o', agentId: 'a', sessionId: 's' }, owner = { ...S, mutationId: 'owner' };
function row(id, parent, seq, changes = {}) {
  return { ...S, entryId: id, ownerMutationId: 'owner', mutationSequence: seq, visibility: 'ABORTED', publicationVersion: null,
    parentEntryId: parent, entryType: 'message', leafTargetEntryId: null, labelTargetEntryId: null, compactionFirstKeptEntryId: null, ...changes };
}
const history = () => [row('a', null, 1n, { ownerMutationId: 'old', visibility: 'COMMITTED', publicationVersion: 1n }),
  row('b', 'a', 2n, { ownerMutationId: 'old', visibility: 'COMMITTED', publicationVersion: 1n }),
  row('n', 'b', 1n, { ownerMutationId: 'nav', visibility: 'COMMITTED', publicationVersion: 2n, entryType: 'leaf', leafTargetEntryId: 'a' }),
  row('c', 'a', 1n, { ownerMutationId: 'later', visibility: 'COMMITTED', publicationVersion: 3n })];
const own = () => [row('x', 'a', 1n), row('y', 'x', 2n)];
const mutation = (version = 2n, head = 'n') => ({ ...owner, transcriptBaseVersion: version, transcriptBaseHead: head });
const proof = (version = 2n, head = 'n', leaf = 'a') => ({ ...S, transcriptVersion: version, physicalHead: head, semanticLeaf: leaf });
function accepted(rows = own(), external = history(), m = mutation(), p = proof()) {
  const c = b3(owner, rows, external); return c !== null && join([c], [m], [p]);
}
test('both private bodies typecheck without imports, exports or cross-owner readers', () => {
  const counts = [{ HistoricalReferenceOwnerV12: 4, HistoricalReferenceEntryV12: 13, HistoricalReferenceConstraintV12: 2 },
    { ReferenceMutationBaseV12: 6, ReferenceProofReplayV12: 6, ReferenceOwnerConstraintV12: 6 }];
  for (let i = 0; i < paths.length; i++) {
    const program = ts.createProgram([paths[i]], { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, types: [], skipLibCheck: true });
    assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
    const ast = ts.createSourceFile(paths[i], sources[i], ts.ScriptTarget.Latest, true);
    for (const [name, n] of Object.entries(counts[i])) assert.equal(ast.statements.find(x => x.name?.text === name).members.length, n);
    assert(!ast.statements.some(x => ts.isImportDeclaration(x) || x.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)));
  }
});
test('aborted historical plan yields a six-field condition without changing visibility', () => {
  const rows = own(), snapshot = structuredClone(rows), result = b3(owner, rows, history());
  assert.deepEqual(result, { ...owner, initialSemanticParent: 'a', minimumVisibleVersion: 1n });
  assert.equal(Object.keys(result).length, 6); assert(Object.isFrozen(result)); assert.deepEqual(rows, snapshot);
  assert.equal(accepted(), true);
});
test('PENDING, COMMITTED and ABORTED each retain the same historical reference condition', () => {
  for (const visibility of ['PENDING', 'COMMITTED', 'ABORTED']) {
    const rows = own().map(x => ({ ...x, visibility, publicationVersion: visibility === 'COMMITTED' ? 3n : null }));
    assert.equal(accepted(rows), true);
  }
});
test('physical base head and semantic initial parent are independently matched', () => {
  assert.equal(accepted(own(), history(), mutation(2n, 'a')), false);
  const rows = own(); rows[0].parentEntryId = 'n'; assert.equal(accepted(rows), false);
  assert.equal(accepted(own(), history(), mutation(1n, 'b'), proof(1n, 'b', 'b')), false);
});
test('external minimum version is a maximum over requirements, not exact base equality', () => {
  const rows = [row('x', 'a', 1n, { entryType: 'leaf', leafTargetEntryId: 'b' }), row('y', 'b', 2n)];
  const c = b3(owner, rows, history()); assert.equal(c.minimumVisibleVersion, 1n);
  assert.equal(join([c], [mutation()], [proof()]), true, 'base 2 may see version 1');
  rows[0].leafTargetEntryId = rows[1].parentEntryId = 'c';
  const later = b3(owner, rows, history()); assert.equal(later.minimumVisibleVersion, 3n);
  assert.equal(join([later], [mutation()], [proof()]), false, 'currently committed is not visible at old base');
});
test('root initial parent does not invent a version-zero proof or erase external bounds', () => {
  assert.equal(accepted([row('x', null, 1n)], [], mutation(0n, null), proof(0n, null, null)), true);
  assert.equal(accepted([row('x', null, 1n, { entryType: 'leaf', leafTargetEntryId: 'a' })], history(), mutation(0n, null), proof(0n, null, null)), false);
});
test('later sibling own entries cannot masquerade as earlier external references', () => {
  const rows = own(); rows[0].leafTargetEntryId = 'y'; rows[0].entryType = 'leaf'; rows[1].parentEntryId = 'y';
  assert.equal(b3(owner, rows, history()), null);
  const good = [row('x', null, 1n), row('y', 'x', 2n, { entryType: 'leaf', leafTargetEntryId: 'x' })];
  assert.equal(accepted(good, [], mutation(0n, null), proof(0n, null, null)), true);
});
test('other-owner PENDING/ABORTED and missing targets never satisfy history', () => {
  for (const visibility of ['PENDING', 'ABORTED']) {
    const external = history(); external[0].visibility = visibility; external[0].publicationVersion = null;
    assert.equal(b3(owner, own(), external), null);
  }
  assert.equal(b3(owner, own(), []), null);
});
test('scope, exact owner and missing prefix cannot be repaired by a matching decoy', () => {
  for (const key of ['orgId', 'agentId', 'sessionId', 'ownerMutationId']) {
    const rows = own(); rows[0][key] = 'other'; assert.equal(b3(owner, rows, history()), null);
  }
  for (const key of ['orgId', 'agentId', 'sessionId']) {
    const external = history(); external[0][key] = 'other'; assert.equal(b3(owner, own(), external), null);
  }
  assert.equal(b3(owner, [own()[1]], history()), null); assert.equal(b3(owner, [], history()), null);
});
test('mixed settlement states, duplicate physical ids and external/own collisions reject', () => {
  const rows = own(); rows[1].visibility = 'PENDING'; assert.equal(b3(owner, rows, history()), null);
  assert.equal(b3(owner, [...own(), own()[0]], history()), null);
  assert.equal(b3(owner, own(), [...history(), history()[0]]), null);
  assert.equal(b3(owner, own(), [...history(), { ...history()[0], entryId: 'x' }]), null);
  const external = history(); external[0].ownerMutationId = 'owner'; assert.equal(b3(owner, own(), external), null);
});
test('compaction can follow own then retained external parents but not a sibling', () => {
  const rows = own(); rows.push(row('z', 'y', 3n, { entryType: 'compaction', compactionFirstKeptEntryId: 'a' }));
  assert.equal(accepted(rows), true); rows.at(-1).compactionFirstKeptEntryId = 'b'; assert.equal(accepted(rows), false);
});
test('malformed external ancestor cycles terminate with rejection', () => {
  const external = history(); external[0].parentEntryId = 'b'; external[1].parentEntryId = 'a';
  const rows = [row('x', 'a', 1n, { entryType: 'compaction', compactionFirstKeptEntryId: 'c' })];
  assert.equal(b3(owner, rows, external), null);
});
test('R rejects missing and duplicate independent operands instead of picking a winner', () => {
  const c = b3(owner, own(), history()), m = mutation(), p = proof();
  assert.equal(join([c], [], [p]), false); assert.equal(join([c], [m], []), false);
  assert.equal(join([c, c], [m], [p]), false); assert.equal(join([c], [m, m], [p]), false); assert.equal(join([c], [m], [p, p]), false);
  assert.equal(join([], [m], [p]), true, 'a mutation need not have an entry attempt');
});
test('R scope, exact owner and exact base version cannot be replaced by near matches', () => {
  const c = b3(owner, own(), history());
  for (const key of ['orgId', 'agentId', 'sessionId', 'mutationId']) assert.equal(join([c], [{ ...mutation(), [key]: 'other' }], [proof()]), false);
  for (const key of ['orgId', 'agentId', 'sessionId']) assert.equal(join([c], [mutation()], [{ ...proof(), [key]: 'other' }]), false);
  assert.equal(join([c], [mutation()], [proof(3n)]), false);
});
test('R bigint comparisons remain exact and reject out-of-domain facts', () => {
  const c = b3(owner, own(), history()); const large = 9223372036854775807n;
  assert.equal(join([{ ...c, minimumVisibleVersion: large }], [mutation(large)], [proof(large)]), true);
  assert.equal(join([{ ...c, minimumVisibleVersion: large }], [mutation(large - 1n)], [proof(large - 1n)]), false);
  assert.equal(join([{ ...c, minimumVisibleVersion: -1n }], [mutation()], [proof()]), false);
  assert.equal(join([c], [mutation(large + 1n)], [proof(large + 1n)]), false);
  assert.equal(join([c], [mutation(0n, null)], [proof(0n, null, 'a')]), false);
});
test('historical constraints agree with independently constructed staging snapshots across 324 cases', () => {
  const heads = [null, 'b', 'n', 'c'], leaves = [null, 'b', 'a', 'c'];
  let cases = 0;
  for (let version = 0; version < 3; version++) for (const visibility of ['PENDING', 'COMMITTED', 'ABORTED']) {
    for (const parent of [null, 'a', 'b', 'n', 'c', 'missing']) for (const target of [null, 'a', 'b', 'n', 'c', 'missing']) {
      const durable = [row('x', parent, 1n, { entryType: 'leaf', leafTargetEntryId: target, visibility,
        publicationVersion: visibility === 'COMMITTED' ? BigInt(version + 1) : null }), row('y', target, 2n, { visibility,
        publicationVersion: visibility === 'COMMITTED' ? BigInt(version + 1) : null })];
      // Separate time-slice fixture models the originally staged plan. The
      // production draft never rewrites terminal observations into PENDING.
      const atStaging = [row('x', parent, 1n, { entryType: 'leaf', leafTargetEntryId: target, visibility: 'PENDING' }), row('y', target, 2n, { visibility: 'PENDING' })];
      const v = { ...S, selectedVersion: BigInt(version), selectedPhysicalHead: heads[version], pendingOwner: 'owner' };
      const expected = replay(v, [...history(), ...atStaging]) !== null;
      const actual = accepted(durable, history(), mutation(BigInt(version), heads[version]), proof(BigInt(version), heads[version], leaves[version]));
      assert.equal(actual, expected, JSON.stringify({ version, visibility, parent, target })); cases++;
    }
  }
  assert.equal(cases, 324);
});
test('six comparison omission mutants admit the intended invalid historical relation', async () => {
  const c = b3(owner, own(), history());
  const cases = [
    ['c.minimumVisibleVersion > m.transcriptBaseVersion', 'false', [{ ...c, minimumVisibleVersion: 3n }], [mutation()], [proof()]],
    ['m.transcriptBaseHead !== proof.physicalHead', 'false', [c], [mutation(2n, 'a')], [proof()]],
    ['c.initialSemanticParent !== proof.semanticLeaf', 'false', [{ ...c, initialSemanticParent: 'b' }], [mutation()], [proof()]],
    ['p.transcriptVersion === m.transcriptBaseVersion', 'true', [c], [mutation(1n)], [proof()]],
    ['const m = mutations.find(p => sameScope(c, p) && c.mutationId === p.mutationId);', 'const m = mutations.find(p => sameScope(c, p));', [c], [{ ...mutation(), mutationId: 'other' }], [proof()]],
    ['a.sessionId === b.sessionId', 'true', [c], [{ ...mutation(), sessionId: 'other' }], [{ ...proof(), sessionId: 'other' }]],
  ];
  for (const [old, replacement, cs, ms, ps] of cases) {
    assert.equal(sources[1].split(old).length, 2, old); assert.equal(join(cs, ms, ps), false);
    const mutant = await evaluate(sources[1].replace(old, replacement), 'historicalReferenceBasesMatchV12');
    assert.equal(mutant(cs, ms, ps), true, old);
  }
});
