// Decoded research fixtures only: no authentic owner evidence or native history.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-proof-relations-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
async function evaluate(text) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = mutationProofRelationsMatchV12;').toString('base64'))).fixture;
}
const match = await evaluate(source);
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
const t0 = () => ({ ...S, transcriptVersion: 0n, committedTranscriptHead: null, publicationMutationId: null });
const w0 = () => ({ ...S, workspaceVersion: 0n, workspaceManifestId: null, publicationMutationId: null });
const m0 = () => ({ ...S, mutationId: 'm1', committed: true, transcriptBaseVersion: 0n,
  transcriptBaseHead: null, workspaceBaseVersion: 0n, workspaceBaseManifestId: null });
function graph() {
  const mutations = [m0(),
    { ...m0(), mutationId: 'm2', committed: false, transcriptBaseVersion: 1n, transcriptBaseHead: 'e1', workspaceBaseVersion: 1n, workspaceBaseManifestId: 'manifest1' },
    { ...m0(), mutationId: 'm3', transcriptBaseVersion: 1n, transcriptBaseHead: 'e1', workspaceBaseVersion: 1n, workspaceBaseManifestId: 'manifest1' },
    { ...m0(), mutationId: 'm4', transcriptBaseVersion: 1n, transcriptBaseHead: 'e1', workspaceBaseVersion: 2n, workspaceBaseManifestId: null },
    { ...m0(), mutationId: 'm5', transcriptBaseVersion: 2n, transcriptBaseHead: 'e2', workspaceBaseVersion: 2n, workspaceBaseManifestId: null }];
  const transcripts = [t0(), { ...S, transcriptVersion: 1n, committedTranscriptHead: 'e1', publicationMutationId: 'm1' },
    { ...S, transcriptVersion: 2n, committedTranscriptHead: 'e2', publicationMutationId: 'm4' }];
  const workspaces = [w0(), { ...S, workspaceVersion: 1n, workspaceManifestId: 'manifest1', publicationMutationId: 'm1' },
    { ...S, workspaceVersion: 2n, workspaceManifestId: null, publicationMutationId: 'm3' }];
  return [mutations, transcripts, workspaces];
}
function tableSource(file, table) {
  const ast = parse(file, readFileSync(file, 'utf8')), results = [];
  function visit(node) {
    if ((ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) &&
        node.getText(ast).startsWith('`CREATE TABLE ' + table + ' (')) results.push(node.getText(ast).slice(1, -1));
    ts.forEachChild(node, visit);
  }
  visit(ast); assert.equal(results.length, 1, table); return results[0];
}

test('isolated unit strictly typechecks and exports neither a reader nor relation DTO', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
  const ast = parse(path, source);
  assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
  const exports = ast.statements.filter(ts.isExportDeclaration);
  assert.equal(exports.length, 1); assert.equal(exports[0].exportClause.elements.length, 0);
});

test('9/6/6 fields have exact native-column sources; committed is the one explicit status predicate', () => {
  const mutation = 'skeleton/runtime/src/platform/session-mutation-v12-schema.ts';
  const proof = 'skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts';
  const ast = parse(path, source);
  for (const [name, file, table, fields] of [
    ['B2MutationProofBaseForRV12', mutation, 'mutations', {
      orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id', mutationId: 'turn_id', committed: 'status',
      transcriptBaseVersion: 'transcript_base_version', transcriptBaseHead: 'transcript_base_head',
      workspaceBaseVersion: 'workspace_base_version', workspaceBaseManifestId: 'workspace_base_manifest_id' }],
    ['B3TranscriptProofForRV12', proof, 'platform_session_transcript_versions', {
      orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id', transcriptVersion: 'transcript_version',
      committedTranscriptHead: 'committed_transcript_head', publicationMutationId: 'publication_mutation_id' }],
    ['B3WorkspaceProofForRV12', proof, 'platform_session_workspace_versions', {
      orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id', workspaceVersion: 'workspace_version',
      workspaceManifestId: 'workspace_manifest_id', publicationMutationId: 'publication_mutation_id' }],
  ]) {
    const type = ast.statements.find(n => n.name?.text === name);
    assert.deepEqual(type.members.map(m => m.name.getText(ast)), Object.keys(fields));
    const ddl = tableSource(file, table);
    for (const column of Object.values(fields)) assert.match(ddl, new RegExp('(?:\\n|,)\\s*' + column + '\\s+(?:TEXT|INTEGER)\\b'));
  }
  const statuses = ['RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED', 'ABORTED', 'EXPIRED'];
  for (const status of statuses) assert.equal(status === 'COMMITTED', status === statuses[2]);
  // Production issuance must derive committed from that exact B2-owned status;
  // this fixture does not authenticate a supplied boolean or implement its reader.
});

test('proof FK identifies scoped publisher but not its base; mutation DDL has no base-proof FK', () => {
  const proof = 'skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts';
  for (const table of ['platform_session_transcript_versions', 'platform_session_workspace_versions']) {
    const ddl = tableSource(proof, table);
    assert.match(ddl, /FOREIGN KEY \(org_id, agent_id, session_id, publication_mutation_id\)\s+REFERENCES mutations\(org_id, agent_id, session_id, turn_id\)/);
  }
  const mutation = tableSource('skeleton/runtime/src/platform/session-mutation-v12-schema.ts', 'mutations');
  const keys = [...mutation.matchAll(/FOREIGN KEY\s*\(([^)]+)\)/g)].map(m => m[1]);
  for (const column of ['transcript_base_version', 'transcript_base_head', 'workspace_base_version', 'workspace_base_manifest_id']) {
    assert.ok(keys.every(columns => !new RegExp('\\b' + column + '\\b').test(columns)), column);
  }
  assert.match(mutation, /turn_id TEXT COLLATE BINARY NOT NULL UNIQUE/);
});

test('independent T and W history with co-publication and one-sided publication matches', () => {
  assert.equal(match(...graph()), true);
});

test('genesis needs no publisher and neither running nor committed no-op owner must publish', () => {
  assert.equal(match([], [t0()], [w0()]), true);
  assert.equal(match([m0()], [t0()], [w0()]), true);
  assert.equal(match([{ ...m0(), committed: false }], [t0()], [w0()]), true);
});

test('both base pointers require exact nullable equality, not key existence or NULL bypass', () => {
  for (const [index, key, value] of [[0, 'transcriptBaseHead', 'wrong'], [0, 'workspaceBaseManifestId', 'wrong'],
    [1, 'transcriptBaseHead', null], [1, 'workspaceBaseManifestId', null],
    [3, 'workspaceBaseManifestId', 'old-manifest']]) {
    const data = graph(); data[0][index][key] = value;
    assert.equal(match(...data), false, key);
  }
});

test('base versions select exact historical proofs, never latest or the other proof family', () => {
  for (const key of ['transcriptBaseVersion', 'workspaceBaseVersion']) {
    const data = graph(); data[0][1][key] = 50n; assert.equal(match(...data), false);
  }
  const data = graph(); data[0][3].transcriptBaseVersion = 2n;
  assert.equal(match(...data), false, 'T2 must not substitute for this publisher T1 base');
});

test('each independently scoped publisher rejects cross-org, cross-Agent and cross-Session substitution', () => {
  for (const key of ['orgId', 'agentId', 'sessionId']) {
    const owner = { ...m0(), [key]: 'different' };
    const ts = [t0(), { ...t0(), [key]: 'different' }, { ...S, transcriptVersion: 1n, committedTranscriptHead: 'e1', publicationMutationId: 'm1' }];
    const ws = [w0(), { ...w0(), [key]: 'different' }];
    assert.equal(match([owner], ts, ws), false, key);
    const tt = [t0(), { ...t0(), [key]: 'different' }];
    const ww = [w0(), { ...w0(), [key]: 'different' }, { ...S, workspaceVersion: 1n, workspaceManifestId: 'manifest1', publicationMutationId: 'm1' }];
    assert.equal(match([owner], tt, ww), false, key);
  }
});

test('positive proofs require an observed committed publisher and exact next version', () => {
  for (const family of [1, 2]) {
    let data = graph(); data[family][1].publicationMutationId = 'absent'; assert.equal(match(...data), false);
    data = graph(); data[family][1].publicationMutationId = null; assert.equal(match(...data), false);
    data = graph(); data[0][0].committed = false; assert.equal(match(...data), false);
    const proof = family === 1 ? { ...S, transcriptVersion: 2n, committedTranscriptHead: 'e1', publicationMutationId: 'm1' } :
      { ...S, workspaceVersion: 2n, workspaceManifestId: 'manifest1', publicationMutationId: 'm1' };
    assert.equal(match([m0()], family === 1 ? [t0(), proof] : [t0()], family === 2 ? [w0(), proof] : [w0()]), false);
  }
});

test('missing historical bases and duplicate keys reject rather than picking a row', () => {
  for (const family of [0, 1, 2]) {
    const data = graph(); data[family].push({ ...data[family][0] }); assert.equal(match(...data), false);
  }
  for (const family of [1, 2]) { const data = graph(); data[family].shift(); assert.equal(match(...data), false); }
});

test('same Session spelling under another Agent does not share proofs or mutation identity', () => {
  const first = graph(), second = graph().map(rows => rows.map(row => ({ ...row, agentId: 'agent-two',
    ...(row.mutationId === undefined ? {} : { mutationId: 'other-' + row.mutationId }),
    ...(row.publicationMutationId == null ? {} : { publicationMutationId: 'other-' + row.publicationMutationId }) })));
  assert.equal(match(...first.map((rows, index) => [...rows, ...second[index]])), true);
  const data = graph(); data[0][0].agentId = 'agent-two'; assert.equal(match(...data), false);
});

test('proof version arithmetic uses bigint and cannot round a huge wrong successor into success', () => {
  const t = { ...S, transcriptVersion: 9223372036854775807n, committedTranscriptHead: 'e1', publicationMutationId: 'm1' };
  const w = { ...S, workspaceVersion: 9223372036854775807n, workspaceManifestId: 'm', publicationMutationId: 'm1' };
  assert.equal(match([m0()], [t0(), t], [w0()]), false);
  assert.equal(match([m0()], [t0()], [w0(), w]), false);
});

test('eight independent removed comparisons demonstrably admit their exact mismatch', async () => {
  for (const key of ['orgId', 'agentId', 'sessionId']) {
    const mutant = await evaluate(source.replaceAll('publisher.' + key + ' !== proof.' + key, 'false'));
    const owner = { ...m0(), [key]: 'different' };
    const data = [[owner], [t0(), { ...t0(), [key]: 'different' },
      { ...S, transcriptVersion: 1n, committedTranscriptHead: 'e1', publicationMutationId: 'm1' }],
    [w0(), { ...w0(), [key]: 'different' }]];
    assert.equal(match(...data), false); assert.equal(mutant(...data), true, key);
  }
  const cases = [
    ['publisher.committed !== true', () => [[{ ...m0(), committed: false }], [t0(), { ...S, transcriptVersion: 1n, committedTranscriptHead: 'e1', publicationMutationId: 'm1' }], [w0()]]],
    ['publisher.transcriptBaseVersion !== proof.transcriptVersion - 1n', () => [[m0()], [t0(), { ...S, transcriptVersion: 2n, committedTranscriptHead: 'e2', publicationMutationId: 'm1' }], [w0()]]],
    ['publisher.workspaceBaseVersion !== proof.workspaceVersion - 1n', () => [[m0()], [t0()], [w0(), { ...S, workspaceVersion: 2n, workspaceManifestId: 'm2', publicationMutationId: 'm1' }]]],
    ['transcript.committedTranscriptHead !== mutation.transcriptBaseHead', () => [[{ ...m0(), transcriptBaseHead: 'wrong' }], [t0()], [w0()]]],
    ['workspace.workspaceManifestId !== mutation.workspaceBaseManifestId', () => [[{ ...m0(), workspaceBaseManifestId: 'wrong' }], [t0()], [w0()]]],
  ];
  for (const [expression, data] of cases) {
    assert.ok(source.includes(expression)); const mutant = await evaluate(source.replaceAll(expression, 'false'));
    assert.equal(match(...data()), false); assert.equal(mutant(...data()), true, expression);
  }
});

test('long independent proof history is checked iteratively through its last row', () => {
  const mutations = [], transcripts = [t0()], workspaces = [w0()];
  for (let i = 1; i <= 10000; i++) {
    mutations.push(Object.freeze({ ...m0(), mutationId: 'm' + i, transcriptBaseVersion: BigInt(i - 1),
      transcriptBaseHead: i === 1 ? null : 'e' + (i - 1) }));
    transcripts.push(Object.freeze({ ...S, transcriptVersion: BigInt(i), committedTranscriptHead: 'e' + i,
      publicationMutationId: 'm' + i }));
  }
  assert.equal(match(Object.freeze(mutations), Object.freeze(transcripts), Object.freeze(workspaces)), true);
  const bad = [...mutations.slice(0, -1), { ...mutations.at(-1), transcriptBaseHead: 'missing' }];
  assert.equal(match(bad, transcripts, workspaces), false);
  // Synthetic decoded rows, not actual historical Actions, native fixtures,
  // a recursion strategy or proof that discovery selected complete history.
});

test('mixed T/W publisher dependency cycle is not validated by separate next-version checks', () => {
  const a = { ...m0(), mutationId: 'a', workspaceBaseVersion: 1n, workspaceBaseManifestId: 'manifest1' };
  const b = { ...m0(), mutationId: 'b', transcriptBaseVersion: 1n, transcriptBaseHead: 'e1' };
  const transcripts = [t0(), { ...S, transcriptVersion: 1n, committedTranscriptHead: 'e1', publicationMutationId: 'a' }];
  const workspaces = [w0(), { ...S, workspaceVersion: 1n, workspaceManifestId: 'manifest1', publicationMutationId: 'b' }];
  // a's admission requires b's published W1; b's admission requires a's T1.
  // Each single-axis equation holds, but neither owner could have started first.
  assert.equal(match([a, b], transcripts, workspaces), false);
});

test('each cross-axis bound independently rejects an acyclic but impossible mixed admission cut', async () => {
  const t1 = { ...S, transcriptVersion: 1n, committedTranscriptHead: 'e1', publicationMutationId: 't-publisher' };
  const w1 = { ...S, workspaceVersion: 1n, workspaceManifestId: 'manifest1', publicationMutationId: 'w-publisher' };
  const cases = [
    ['prior.workspaceBaseVersion > mutation.workspaceBaseVersion', [
      { ...m0(), mutationId: 'w-publisher' },
      { ...m0(), mutationId: 't-publisher', workspaceBaseVersion: 1n, workspaceBaseManifestId: 'manifest1' },
      { ...m0(), mutationId: 'later', committed: false, transcriptBaseVersion: 1n, transcriptBaseHead: 'e1' },
    ]],
    ['prior.transcriptBaseVersion > mutation.transcriptBaseVersion', [
      { ...m0(), mutationId: 't-publisher' },
      { ...m0(), mutationId: 'w-publisher', transcriptBaseVersion: 1n, transcriptBaseHead: 'e1' },
      { ...m0(), mutationId: 'later', committed: false, workspaceBaseVersion: 1n, workspaceBaseManifestId: 'manifest1' },
    ]],
  ];
  for (const [expression, mutations] of cases) {
    assert.equal(source.split(expression).length, 2);
    assert.equal(match(mutations, [t0(), t1], [w0(), w1]), false);
    const mutant = await evaluate(source.replace(expression, 'false'));
    assert.equal(mutant(mutations, [t0(), t1], [w0(), w1]), true, expression);
  }
});
