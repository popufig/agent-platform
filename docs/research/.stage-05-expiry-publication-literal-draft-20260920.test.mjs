// Partial decoded fixtures, not native platform histories or authenticated roles.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root = 'docs/research/';
const paths = ['.stage-05-expiry-b3-literal-draft-20260920.ts', '.stage-05-expiry-r-literal-draft-20260920.ts'].map(x => root + x);
const sources = paths.map(path => readFileSync(path, 'utf8'));
async function evaluate(text, name) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js + '\nexport const fixture = ' + name + ';').toString('base64'))).fixture;
}
const shapes = await evaluate(sources[0], 'workspaceProofStateShapesMatchV12');
const match = await evaluate(sources[1], 'expiryPublicationRelationsMatchV12');
const priorSource = readFileSync(root + '.stage-05-proof-relations-literal-draft-20260920.ts', 'utf8');
const proofBases = await evaluate(priorSource, 'mutationProofRelationsMatchV12');
const S = { orgId: 'org', agentId: 'agent', sessionId: 'session' };
const proof = (v, manifest, state, publisher) => ({ ...S, workspaceVersion: v, workspaceManifestId: manifest,
  workspaceState: state, publicationMutationId: publisher });
function graph() {
  return [[{ ...S, mutationId: 'expiry', committed: true, workspaceBaseVersion: 1n, workspaceBaseManifestId: 'manifest' }],
    [proof(0n, null, 'ABSENT', null), proof(1n, 'manifest', 'PRESENT', 'capture'), proof(2n, null, 'EXPIRED', 'expiry')]];
}
function rejects(change) { const g = graph(); change(...g); assert.equal(match(...g), false); }

test('both private units strictly typecheck without imports, readers or exported DTOs', () => {
  for (const path of paths) {
    const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
    assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
    const ast = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    assert.equal(ast.statements.filter(ts.isImportDeclaration).length, 0);
    assert.equal(ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).length, 0);
    assert.equal(ast.statements.filter(ts.isExportDeclaration)[0].exportClause.elements.length, 0);
  }
});

test('7 local, 7 expiry and 6 proof operands retain exact native column sources', () => {
  const fields = [
    [0, 'WorkspaceProofStateV12', 'session-proof-ledger-v12-schema.ts', {
      orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id', workspaceVersion: 'workspace_version',
      workspaceManifestId: 'workspace_manifest_id', workspaceState: 'workspace_state', publicationMutationId: 'publication_mutation_id' }],
    [1, 'B2WorkspaceExpiryForRV12', 'session-mutation-v12-schema.ts', {
      orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id', mutationId: 'turn_id', committed: 'status',
      workspaceBaseVersion: 'workspace_base_version', workspaceBaseManifestId: 'workspace_base_manifest_id' }],
    [1, 'B3WorkspaceProofForExpiryRV12', 'session-proof-ledger-v12-schema.ts', {
      orgId: 'org_id', agentId: 'agent_id', sessionId: 'session_id', workspaceVersion: 'workspace_version',
      workspaceManifestId: 'workspace_manifest_id', publicationMutationId: 'publication_mutation_id' }],
  ];
  for (const [index, name, file, map] of fields) {
    const ast = ts.createSourceFile(paths[index], sources[index], ts.ScriptTarget.Latest, true);
    assert.deepEqual(ast.statements.find(n => n.name?.text === name).members.map(m => m.name.getText(ast)), Object.keys(map));
    const text = readFileSync('skeleton/runtime/src/platform/' + file, 'utf8');
    for (const column of Object.values(map)) assert.match(text, new RegExp('\\n  ' + column + ' (?:TEXT|INTEGER)\\b'));
  }
});

test('frozen birth guard narrows positive non-PRESENT to exact expiry and terminal closure is bidirectional', () => {
  const cross = readFileSync('skeleton/runtime/src/platform/session-authority-v12-cross-guards.ts', 'utf8');
  const proofSource = readFileSync('skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts', 'utf8');
  assert.match(cross, /WHEN NEW.workspace_version>0 AND NEW.workspace_state<>'PRESENT' AND NOT \(\s+NEW.workspace_state='EXPIRED' AND NEW.workspace_manifest_id IS NULL/);
  assert.match(cross, /AND NEW.workspace_version IS m.workspace_base_version\+1 AND EXISTS \(\$\{expiryOwnerSql\("m"\)\}\)/);
  assert.match(cross, /kind='ADMIN' AND \$\{m\}.purpose='WORKSPACE_EXPIRE'/);
  assert.match(cross, /NEW.status='COMMITTED' AND EXISTS \(\$\{expiryOwnerSql\("OLD", true\)\}\)/);
  assert.match(cross, /candidate.state='READY' AND NOT EXISTS \(SELECT 1 FROM platform_session_workspace_versions WHERE publication_mutation_id IS OLD.turn_id\)/);
  assert.match(proofSource, /FOREIGN KEY \(publication_mutation_id, required_publication_status\)\s+REFERENCES mutations\(turn_id, status\) DEFERRABLE INITIALLY DEFERRED/);
  assert.match(proofSource, /CASE WHEN workspace_version > 0 THEN 'COMMITTED' END/);
});

test('existing snapshot contract excludes a writer intermediate proof before COMMITTED', () => {
  const topology = readFileSync(root + 'final-v12-cross-owner-native-snapshot-topology-confirmation-packet.md', 'utf8');
  assert.match(topology, /opens one fresh Better\s+existing-only\/query-only connection and one read transaction/);
  assert.match(sources[1], /Never apply to a writer's intermediate DML state/);
  // A source premise, not executed construction/authentication proof.
});

test('genesis, PRESENT and EXPIRED are the selected proof state shapes', () => {
  assert.equal(shapes(graph()[1]), true);
  assert.equal(match(...graph()), true);
});
test('genesis cannot carry manifest, publisher or EXPIRED state', () => {
  for (const [field, value] of [['workspaceManifestId', 'manifest'], ['publicationMutationId', 'expiry'], ['workspaceState', 'EXPIRED']]) {
    const p = proof(0n, null, 'ABSENT', null); p[field] = value; assert.equal(shapes([p]), false);
  }
});
test('positive ABSENT and unknown state reject even though ABSENT is in the table CHECK', () => {
  for (const state of ['ABSENT', 'UNKNOWN']) assert.equal(shapes([proof(2n, null, state, 'expiry')]), false);
});
test('positive publisher and state/manifest pairing are mandatory', () => {
  for (const p of [proof(2n, null, 'EXPIRED', null), proof(1n, null, 'PRESENT', 'capture'), proof(2n, 'manifest', 'EXPIRED', 'expiry')]) {
    assert.equal(shapes([p]), false);
  }
  assert.equal(shapes([proof(-1n, null, 'EXPIRED', 'expiry')]), false);
  assert.equal(shapes([proof(9223372036854775808n, null, 'EXPIRED', 'expiry')]), false);
});
test('positive null-manifest proof cannot borrow a non-expiry or missing publisher', () => {
  const g = graph(); g[0].length = 0; assert.equal(match(...g), false);
  rejects((e, p) => { p[2].publicationMutationId = 'historical-retirement'; });
});
test('publisher must be committed, exact scoped and next-version', () => {
  rejects(e => { e[0].committed = false; });
  for (const field of ['orgId', 'agentId', 'sessionId']) rejects((e, p) => { p[2][field] = 'foreign'; });
  rejects((e, p) => { p[2].workspaceVersion = 3n; });
});
test('every committed expiry needs its publication, unlike a generic committed no-op', () => {
  rejects((e, p) => { p.pop(); });
  const g = graph(); g[0][0].committed = false; g[1].pop(); assert.equal(match(...g), true);
  // RUNNING/ABORTED/EXPIRED statuses share committed=false only after B2's
  // full own status/retention predicates. This does not authenticate that bit.
});
test('expiry cannot publish a PRESENT proof or reuse its old base as publication', () => {
  rejects((e, p) => { p[2].workspaceManifestId = 'new-manifest'; p[2].workspaceState = 'PRESENT'; });
  rejects((e, p) => { p.pop(); p[1].publicationMutationId = 'expiry'; });
});
test('expiry base requires exact retained PRESENT pair, never W0 or a repeated expired base', () => {
  rejects((e, p) => { p.splice(1, 1); });
  rejects((e, p) => { p[1].workspaceManifestId = 'foreign'; });
  rejects((e, p) => { e[0].workspaceBaseVersion = 0n; e[0].workspaceBaseManifestId = null; });
  rejects((e, p) => { e[0].workspaceBaseManifestId = null; p[1].workspaceManifestId = null; });
});
test('duplicates and multiple Workspace publications by one mutation reject', () => {
  rejects(e => { e.push({ ...e[0] }); });
  rejects((e, p) => { p.push({ ...p[2] }); });
  rejects((e, p) => { p.push({ ...p[2], workspaceVersion: 3n }); });
});
test('maximum next version is lossless but expiry cannot begin with maximum base', () => {
  const g = graph(), max = 9223372036854775807n;
  g[0][0].workspaceBaseVersion = g[1][1].workspaceVersion = max - 1n;
  g[1][2].workspaceVersion = max; assert.equal(shapes(g[1]), true); assert.equal(match(...g), true);
  g[0][0].workspaceBaseVersion = g[1][1].workspaceVersion = max;
  g[1][2].workspaceVersion = max + 1n; assert.equal(match(...g), false);
});
test('historical expiry permits later PRESENT publication without pinning current state', () => {
  const g = graph(); g[1].push(proof(3n, 'later-manifest', 'PRESENT', 'later-publisher'));
  assert.equal(shapes(g[1]), true); assert.equal(match(...g), true);
  assert.ok(!/readonly (?:lifecycleState|candidateState|currentWorkspaceVersion)/.test(sources[1]));
});
test('distinct Agents with the same Session spelling retain independent expiry histories', () => {
  const a = graph(), b = graph();
  b[0][0].agentId = 'other-agent'; b[0][0].mutationId = 'other-expiry';
  for (const p of b[1]) { p.agentId = 'other-agent'; if (p.publicationMutationId !== null) p.publicationMutationId = 'other-' + p.publicationMutationId; }
  assert.equal(match([...a[0], ...b[0]], [...a[1], ...b[1]]), true);
});
test('empty expiry subset with only genesis/PRESENT is allowed, not arbitrary positive ABSENT', () => {
  const g = graph(); g[0].length = 0; g[1].pop(); assert.equal(match(...g), true);
  assert.equal(shapes([proof(1n, null, 'ABSENT', 'old-admin')]), false);
});
test('composition with existing proof/base relations retains both forward and reverse expiry duties', () => {
  const [expiries, proofs] = graph();
  const transcripts = [{ ...S, transcriptVersion: 0n, committedTranscriptHead: null, publicationMutationId: null }];
  const mutations = [{ ...S, mutationId: 'capture', committed: true, transcriptBaseVersion: 0n, transcriptBaseHead: null,
    workspaceBaseVersion: 0n, workspaceBaseManifestId: null },
    { ...expiries[0], transcriptBaseVersion: 0n, transcriptBaseHead: null }];
  assert.equal(proofBases(mutations, transcripts, proofs), true);
  assert.equal(shapes(proofs) && match(expiries, proofs), true);
  proofs.pop();
  assert.equal(proofBases(mutations, transcripts, proofs), true, 'generic committed mutation may publish nothing');
  assert.equal(match(expiries, proofs), false, 'expiry cannot publish nothing');
});
test('targeted omission mutants expose missing purpose subset, state and reverse requirements', async () => {
  const cases = [
    ['published.orgId !== expiry.orgId ||', (e, p) => { p[2].orgId = 'foreign'; }],
    ['published.agentId !== expiry.agentId ||', (e, p) => { p[2].agentId = 'foreign'; }],
    ['published.sessionId !== expiry.sessionId ||', (e, p) => { p[2].sessionId = 'foreign'; }],
    ['published.workspaceVersion !== expiry.workspaceBaseVersion + 1n ||', (e, p) => { p[2].workspaceVersion = 3n; }],
    ['!byExpiry.has(proof.publicationMutationId)', e => { e.length = 0; }, 'false'],
    ['else if (published !== undefined) return false;', e => { e[0].committed = false; }],
  ];
  for (const [needle, change, replacement = ''] of cases) {
    assert.equal(sources[1].split(needle).length, 2);
    const mutant = await evaluate(sources[1].replace(needle, replacement), 'expiryPublicationRelationsMatchV12');
    const g = graph(); change(...g); assert.equal(match(...g), false); assert.equal(mutant(...g), true);
  }
  const reverse = 'if (published === undefined || published.orgId !== expiry.orgId || published.agentId !== expiry.agentId ||';
  assert.ok(sources[1].includes(reverse));
  const g = graph(); g[1].pop(); assert.equal(match(...g), false);
  // Isolate reverse omission as a complete block, not a syntactically invalid
  // single-comparison mutant which throws before exercising the predicate.
  const start = sources[1].indexOf('    if (expiry.committed === true) {');
  const end = sources[1].indexOf('\n  }\n  // No current PSE', start);
  assert.ok(start > 0 && end > start);
  const noReverse = await evaluate(sources[1].slice(0, start) + sources[1].slice(end), 'expiryPublicationRelationsMatchV12');
  assert.equal(noReverse(...g), true);
  const allowAbsent = await evaluate(sources[0].replace("proof.workspaceState !== 'EXPIRED'", "!['EXPIRED', 'ABSENT'].includes(proof.workspaceState)"), 'workspaceProofStateShapesMatchV12');
  assert.equal(allowAbsent([proof(1n, null, 'ABSENT', 'old-admin')]), true);
});
