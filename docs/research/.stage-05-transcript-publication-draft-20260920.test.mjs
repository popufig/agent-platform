import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { canonicalEntryPlanV12, entryPlanDigestBytesV12 } from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root = 'docs/research/';
const paths = ['b3', 'b2', 'r'].map(x => root + '.stage-05-transcript-publication-' + x + '-draft-20260920.ts');
const sources = paths.map(p => readFileSync(p, 'utf8'));
async function evaluate(text, name) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const membership = await evaluate(sources[0], 'transcriptPublicationMembershipV12');
const eligible = await evaluate(sources[1], 'transcriptPublisherKindEligibleV12');
const join = await evaluate(sources[2], 'transcriptPublisherRelationsMatchV12');
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
const proof = (version, head, publisher) => ({ ...S, transcriptVersion: version, committedTranscriptHead: head, publicationMutationId: publisher });
const entry = (id, owner, sequence, visibility = 'COMMITTED', version = 1n) => ({ ...S, entryId: id,
  ownerMutationId: owner, mutationSequence: sequence, visibility, publicationVersion: visibility === 'COMMITTED' ? version : null });
function graph() {
  return [[proof(0n, null, null), proof(1n, 'entry2', 'turn')],
    [entry('entry1', 'turn', 1n), entry('entry2', 'turn', 2n), entry('old-aborted', 'prior', 1n, 'ABORTED')],
    [{ ...S, mutationId: 'turn', committed: true, transcriptPublisherKindEligible: eligible('TURN', 'INTERACTION_TURN'), transcriptBaseVersion: 0n, nextSequence: 3n }]];
}
function rejects(change) { const g = graph(); change(...g); assert.equal(membership(g[0], g[1]), undefined); }
test('all three private source units strictly typecheck with no exports or native readers', () => {
  for (const path of paths) {
    const program = ts.createProgram([path], { strict: true, noEmit: true, types: [], target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
    assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
    const ast = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
    assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  }
});
test('exact native proof/entry/mutation operands and derived next sequence remain distinct', () => {
  for (const [file, columns] of [
    ['session-proof-ledger-v12-schema.ts', ['org_id', 'agent_id', 'session_id', 'transcript_version', 'committed_transcript_head', 'publication_mutation_id']],
    ['session-transcript-action-v12-schema.ts', ['org_id', 'agent_id', 'session_id', 'entry_id', 'owner_mutation_id', 'mutation_sequence', 'visibility', 'publication_version']],
    ['session-mutation-v12-schema.ts', ['org_id', 'agent_id', 'session_id', 'turn_id', 'status', 'kind', 'purpose', 'transcript_base_version', 'next_sequence']],
  ]) for (const c of columns) assert.match(readFileSync('skeleton/runtime/src/platform/' + file, 'utf8'), new RegExp('\\n  ' + c + ' (?:TEXT|INTEGER)\\b'));
  assert.match(sources[0], /nextMutationSequence: count \+ 1n/);
});
test('only exact TURN/INTERACTION_TURN and ADMIN/TREE_NAVIGATION may publish Transcript', () => {
  const purposes = ['INTERACTION_TURN', 'TREE_NAVIGATION', 'WORKSPACE_EXPIRE', 'COMPACTION', 'RESTORE', 'ROUTE_REPLACE', 'CONFIG_RELOAD', 'RESUME_EVENT', 'UNKNOWN'];
  for (const kind of ['TURN', 'ADMIN', 'UNKNOWN']) for (const purpose of purposes) {
    assert.equal(eligible(kind, purpose), (kind === 'TURN' && purpose === 'INTERACTION_TURN') || (kind === 'ADMIN' && purpose === 'TREE_NAVIGATION'));
  }
});
test('complete publication excludes other owners aborted history and returns frozen minimum facts', () => {
  const [p, e, m] = graph(), result = membership(p, e); assert.equal(join(m, result), true);
  assert.deepEqual(result, [{ ...S, publicationMutationId: 'turn', transcriptVersion: 1n, nextMutationSequence: 3n }]);
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result[0]));
});
test('genesis has no members or publisher and positive proofs require both head and publisher', () => {
  assert.deepEqual(membership([proof(0n, null, null)], []), []);
  rejects(p => { p[0].committedTranscriptHead = 'entry1'; });
  rejects(p => { p[1].committedTranscriptHead = null; });
  rejects(p => { p[1].publicationMutationId = null; });
  rejects((p, e) => { e[0].publicationVersion = 0n; });
});
test('a proof cannot exist without its full physical membership', () => {
  rejects((p, e) => { e.length = 0; });
  rejects((p, e) => { e.shift(); });
  rejects((p, e) => { e.splice(1, 1); });
});
test('proof head is the last physical entry, not an earlier semantic leaf or array order', () => {
  rejects(p => { p[1].committedTranscriptHead = 'entry1'; });
  const [p, e] = graph(); e.reverse(); assert.ok(membership(p, e));
});
test('member scope, publication version and publisher must independently agree', () => {
  for (const field of ['orgId', 'agentId', 'sessionId']) rejects((p, e) => { e[0][field] = 'foreign'; });
  rejects((p, e) => { e[0].publicationVersion = 2n; });
  rejects((p, e) => { e[0].ownerMutationId = 'other'; });
});
test('gaps, duplicate slots, physical ids, proof keys and publisher reuse reject', () => {
  rejects((p, e) => { e[1].mutationSequence = 3n; });
  rejects((p, e) => { e[1].mutationSequence = 1n; });
  rejects((p, e) => { e[1].entryId = e[0].entryId; });
  rejects(p => { p.push({ ...p[1] }); });
  rejects(p => { p.push({ ...p[1], transcriptVersion: 2n }); });
});
test('published owner cannot retain PENDING/ABORTED entries or malformed visibility', () => {
  for (const visibility of ['PENDING', 'ABORTED']) rejects((p, e) => { e.push(entry('residue', 'turn', 3n, visibility)); });
  rejects((p, e) => { e[2].publicationVersion = 1n; });
  rejects((p, e) => { e[2].visibility = 'UNKNOWN'; });
});
test('independent Session namespaces may reuse physical entry spelling but not mutation identity', () => {
  const [p, e] = graph(), p2 = p.map(v => ({ ...v, agentId: 'other', publicationMutationId: v.publicationMutationId === null ? null : 'other-turn' })),
    e2 = e.map(v => ({ ...v, agentId: 'other', ownerMutationId: v.ownerMutationId === 'turn' ? 'other-turn' : 'other-prior' }));
  assert.equal(membership([...p, ...p2], [...e, ...e2]).length, 2);
});
test('failure in a later component returns no partial projection', () => {
  const [p, e] = graph(); p.push(proof(2n, 'missing', 'later')); assert.equal(membership(p, e), undefined);
});
test('R requires exact eligible committed publisher, next base version and allocator end', () => {
  const [p, e, m] = graph(), publications = membership(p, e);
  for (const [field, value] of [['orgId', 'foreign'], ['agentId', 'foreign'], ['sessionId', 'foreign'], ['committed', false],
    ['transcriptPublisherKindEligible', false], ['transcriptBaseVersion', 1n], ['nextSequence', 4n]]) {
    assert.equal(join([{ ...m[0], [field]: value }], publications), false, field);
  }
  assert.equal(join([], publications), false);
  assert.equal(join([...m, m[0]], publications), false);
  assert.equal(join(m, [...publications, publications[0]]), false);
});
test('committed navigation no-op and nonpublishing Admins do not manufacture Transcript proof', () => {
  const m = graph()[2]; m[0].nextSequence = 1n; assert.equal(join(m, []), true);
  m[0].transcriptPublisherKindEligible = false; assert.equal(join(m, []), true);
  // Full no-op Result/source/current-state requirements are separate.
});
test('version domain and high bigint base remain lossless', () => {
  const [p, e, m] = graph(), max = 9223372036854775807n;
  p[1].transcriptVersion = max; e[0].publicationVersion = e[1].publicationVersion = max;
  m[0].transcriptBaseVersion = max - 1n; assert.equal(join(m, membership(p, e)), true);
  p[1].transcriptVersion = max + 1n; assert.equal(membership(p, e), undefined);
});
test('historical raw Action reconstruction composes with proof membership and R publication', async () => {
  const prior = readFileSync(root + '.stage-05-historical-action-literal-draft-20260920.ts', 'utf8')
    .replace('../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts', pathToFileURL(resolve('skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts')).href);
  const f = await evaluate(prior, '{ validate: validateHistoricalActionPlansV12, digestEntry, columns: { action: ACTION_COLUMNS, header: FIRST_PLAN_COLUMNS, attempt: ATTEMPT_COLUMNS, entry: ENTRY_COLUMNS } }');
  const fixtureSource = readFileSync(root + '.stage-05-historical-action-literal-draft-20260920.test.mjs', 'utf8');
  const ast = ts.createSourceFile('fixtures.mjs', fixtureSource, ts.ScriptTarget.Latest, true);
  const names = ['S', 'fixed', 'cell', 'raw', 'leaf', 'graph', 'args'];
  const snippets = names.map(name => {
    const nodes = ast.statements.filter(n => n.name?.text === name || (ts.isVariableStatement(n) && n.declarationList.declarations.some(d => d.name.getText(ast) === name)));
    assert.equal(nodes.length, 1); return nodes[0].getText(ast);
  });
  // Test-only execution of the exact frozen fixture builders. No application
  // module, tenant input, dynamic native query or new production capability.
  const fixture = new Function('f', 'canonicalEntryPlanV12', 'entryPlanDigestBytesV12', 'assert', snippets.join('\n') + '\nreturn {graph,args};')(f, canonicalEntryPlanV12, entryPlanDigestBytesV12, assert);
  const g = fixture.graph(); f.validate(...fixture.args(g));
  const entries = g.entries.map(r => ({ orgId: r.org_id, agentId: r.agent_id, sessionId: r.session_id, entryId: r.entry_id,
    ownerMutationId: r.owner_mutation_id, mutationSequence: r.mutation_sequence, visibility: r.visibility, publicationVersion: r.publication_version }));
  const proofs = [proof(0n, null, null), proof(1n, g.entries[1].entry_id, 'second')];
  const facts = membership(proofs, entries); assert.equal(facts.length, 1);
  const owner = { ...S, mutationId: 'second', committed: true, transcriptPublisherKindEligible: eligible('ADMIN', 'TREE_NAVIGATION'), transcriptBaseVersion: 0n, nextSequence: 2n };
  assert.equal(join([owner], facts), true);
  proofs[1].committedTranscriptHead = g.entries[0].entry_id;
  assert.equal(membership(proofs, entries), undefined, 'aborted first physical attempt is not the publication head');
});
test('membership and publisher omission mutants are killed by matching negatives', async () => {
  for (const [needle, replacement, change] of [
    ['proof.publicationMutationId !== entry.ownerMutationId', 'false', (p, e) => {
      p.splice(0, p.length, proof(0n, null, null), proof(1n, 'b', 'turn'), proof(2n, 'a', 'later'));
      e.splice(0, e.length, entry('a', 'later', 1n, 'COMMITTED', 1n), entry('b', 'turn', 1n, 'COMMITTED', 2n));
    }],
    ['head.entryId !== proof.committedTranscriptHead', 'false', p => { p[1].committedTranscriptHead = 'entry1'; }],
    [' || byPublisher.has(entry.ownerMutationId)', '', (p, e) => { e.push(entry('residue', 'turn', 3n, 'ABORTED')); }],
    ['for (const ordinal of sequence.keys()) if (ordinal > count) return undefined;', '', (p, e) => {
      e.splice(0, e.length, entry('a', 'turn', 1n), entry('b', 'turn', 3n), entry('c', 'turn', 4n));
      p[1].committedTranscriptHead = 'b';
    }],
  ]) {
    assert.equal(sources[0].split(needle).length, 2); const mutant = await evaluate(sources[0].replace(needle, replacement), 'transcriptPublicationMembershipV12');
    const g = graph(); change(...g); assert.equal(membership(g[0], g[1]), undefined);
    assert.ok(mutant(g[0], g[1]));
  }
  for (const [needle, field, value] of [
    ['owner.committed !== true ||', 'committed', false],
    ['owner.transcriptPublisherKindEligible !== true ||', 'transcriptPublisherKindEligible', false],
    ['publication.nextMutationSequence !== owner.nextSequence', 'nextSequence', 4n],
    ['owner.orgId !== publication.orgId ||', 'orgId', 'foreign'],
    ['owner.agentId !== publication.agentId ||', 'agentId', 'foreign'],
    ['owner.sessionId !== publication.sessionId ||', 'sessionId', 'foreign'],
  ]) {
    const mutant = await evaluate(sources[2].replace(needle, needle.endsWith('||') ? '' : 'false'), 'transcriptPublisherRelationsMatchV12');
    const [p, e, m] = graph(); m[0][field] = value; assert.equal(join(m, membership(p, e)), false); assert.equal(mutant(m, membership(p, e)), true);
  }
});
