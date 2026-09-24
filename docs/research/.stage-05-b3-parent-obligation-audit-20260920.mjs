// Source-only prerequisite audit, not runtime semantics or a selected ABI.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import * as queries from './.stage-05-b3-discovery-literals-20260918.mjs';
import { referenceFields } from './.stage-05-b3-entry-closure-20260920.mjs';

const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const text = path => readFileSync(path, 'utf8');
const sha = path => hash(readFileSync(path));
const self = 'docs/research/.stage-05-b3-parent-obligation-audit-20260920.mjs';
const output = 'docs/research/stage-05-b3-parent-obligation-audit-20260920.json';
const op = 'skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts';
const codec = 'skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const fixture = 'skeleton/runtime/src/platform/session-transcript-action-v12-cross-driver.test.ts';
const pinned = [
  [op, '3cec219fc8c90d440a4b30f363be3dfb947ce7a343cb0bb4b3dcd5a98b7c2f79'],
  [codec, 'ab9704629a6ae7a4eb26dc9a1ae7340a94a1ea976f915a38a7096b8512f713b2'],
  [fixture, '73ef5cb9a77531120008917ac1119bea2da6d5063181a00172958ddb70677521'],
  ['docs/research/.stage-05-b3-discovery-literals-20260918.mjs', '53d3ab187fd2bd75670ce652228ec64e456ebc259c3f1287c38037c2b10cc378'],
  ['docs/research/.stage-05-b3-entry-closure-20260920.mjs', 'a579ea5b9ea6929ed0be4c93d69f34334d846aad7764abb1c84de407a639d34e'],
  ['docs/research/stage-05-parent-owner-frontier-audit-20260920.json', '2090dcaa52fc7dc4bf8ca43fa0e762bac58bb943419ef2011504acf8d02eeedf'],
  ['docs/research/.stage-05-parent-owner-frontier-audit-20260920.mjs', JSON.parse(text('docs/research/stage-05-parent-owner-frontier-audit-20260920.json')).generator.sha256],
];
for (const [path, expected] of pinned) assert.equal(sha(path), expected, path);
const preservation = JSON.parse(execFileSync(process.execPath, [pinned[6][0], '--check'], { encoding: 'utf8', maxBuffer: 5_000_000 }));
function declaration(path, name, predicate, enclosingFunction) {
  const ast = ts.createSourceFile(path, text(path), ts.ScriptTarget.Latest, true), found = [];
  function visit(node) {
    if (predicate(node) && node.name?.getText(ast) === name) {
      let parent = node.parent;
      while (parent && !ts.isFunctionDeclaration(parent)) parent = parent.parent;
      if (!enclosingFunction || parent?.name?.getText(ast) === enclosingFunction) found.push(node);
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.equal(found.length, 1, `${path}: ${name}`);
  const node = found[0], source = node.getText(ast);
  return { path, name, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, sha256: hash(source), source };
}
const functions = ['resolveRetainedAttempt', 'assertContributors', 'validateActionShape', 'validateDerivedBodyFields', 'exactRetainedSource', 'writeActionAttemptV12']
  .map(name => declaration(op, name, ts.isFunctionDeclaration));
const find = name => functions.find(f => f.name === name).source;
const contributor = find('assertContributors');
for (const required of ['readContributorActions(ownerMutationId, output.roundSeq, beforeSequence)', 'readRetainedActionGraph(action)',
  'attempt.owner_mutation_id === ownerMutationId', 'next > beforeSequence', 'reconstructEntryRows', 'resolveRetainedAttempt', 'actors.size > 256']) {
  assert.ok(contributor.includes(required), required);
}
const retained = find('resolveRetainedAttempt');
for (const required of ['for (const attempt of attempts)', 'complete.get(header.first_owner_mutation_id)',
  'firstPlan.plan.copyPreimage()', 'retained.plan.copyPreimage()', 'exactRetainedSource']) assert.ok(retained.includes(required), required);
const writer = find('writeActionAttemptV12');
assert.ok(writer.indexOf('validateExternalReferences(') < writer.indexOf('insertActionAndConsumeSource('));
assert.ok(writer.indexOf('assertContributors(') < writer.indexOf('insertActionAndConsumeSource('));
const validator = declaration(fixture, 'validateExternalReferences', ts.isMethodDeclaration, 'actionStatements');
assert.ok(validator.source.includes('SELECT count(*) AS count'));
assert.ok(validator.source.includes('reference.entryId === base.physicalHeadEntryId'));
assert.equal(/canonicalBodyBytes|toolCallId|publication_version|visibility/.test(validator.source), false);
const contributorReader = declaration(fixture, 'readContributorActions', ts.isMethodDeclaration, 'actionStatements');
assert.ok(contributorReader.source.includes('platform_transcript_action_attempts'));
assert.ok(contributorReader.source.includes('platform_transcript_entries'));
const bodyShape = declaration(codec, 'assertBodyShape', ts.isFunctionDeclaration);
assert.ok(bodyShape.source.includes('requireBodyText(body.toolCallId, "toolResult.toolCallId")'));
assert.ok(bodyShape.source.includes('requireBodyText(body.toolName, "toolResult.toolName")'));
assert.deepEqual(referenceFields, ['parent_entry_id', 'leaf_target_entry_id', 'label_target_entry_id', 'compaction_first_kept_entry_id']);

const selected = ['actionByKey', 'attemptByAction', 'firstPlanByAction', 'entryByAction', 'producerByAction',
  'attemptByMutation', 'entryByMutation', 'producerByMutation', 'firstPlanByMutation', 'effectByMutation', 'entryByKey'];
const queryInputs = selected.map(name => {
  const q = queries[name]; assert.ok(q);
  assert.deepEqual(q.binds.slice(0, 3), ['org_id', 'agent_id', 'session_id']);
  return { name, table: q.table, binds: q.binds, fields: q.fields, sqlSha256: hash(q.sql) };
});
const omittedSemanticFields = [
  { query: 'actionByKey', absent: ['author_kind', 'round_seq', 'contributing_actor_ids_bytes', 'origin_actor_id'] },
  { query: 'entryByKey', absent: ['canonical_body_bytes', 'visibility', 'publication_version', 'mutation_sequence'] },
];
for (const row of omittedSemanticFields) for (const field of row.absent) assert.equal(queries[row.query].fields.includes(field), false, `${row.query}.${field}`);

const specPath = 'docs/specs/route-turn-authority.md';
const spec = text(specPath);
function paragraph(phrase) {
  const at = spec.indexOf(phrase); assert.ok(at >= 0, phrase);
  const start = spec.lastIndexOf('\n\n', at) + 2;
  let end = spec.indexOf('\n\n', at); if (end < 0) end = spec.length;
  const source = spec.slice(start, end);
  return { path: specPath, line: spec.slice(0, start).split('\n').length, sha256: hash(source), source };
}
const normativeInputs = [
  paragraph('A `toolResult` must resolve'),
  paragraph('AGENT output contains the'),
  paragraph('The final guard validates one'),
  paragraph('Cross-owner reuse is limited to navigation'),
];
const report = {
  status: 'PASS source-only B3 parent-obligation audit; no full classifier, production lookup, native test or formal gate',
  generator: { path: self, sha256: sha(self), typescript: ts.version },
  inputs: pinned.map(([path, sha256]) => ({ path, sha256 })), preservation,
  existingRuntimeFunctions: functions,
  fixtureMethods: [validator, contributorReader], codecShape: bodyShape,
  normativeInputs, queryInputs, omittedSemanticFields, entryReferenceFields: referenceFields,
  verifiedConsequences: [
    'The four-reference walker selects entry references only; it does not read contributor bytes, Action round/author or tool-call message bytes.',
    'Existing Runtime contributor validation reads other ACTOR Actions, their attempts and full retained graphs under the same owner, beyond the four entry-reference positions.',
    'Existing Action replay reconstructs every retained attempt and compares full invariant plan bytes; a header/count/digest or one entry does not substitute.',
    'The existing cross-driver test external-reference facade counts scoped targets or accepts supplied base pointers. It does not execute full earlier-visible or tool-call correlation semantics.',
    'The codec validates toolResult body shape; shape acceptance is not evidence of an earlier retained assistant tool-call parent.',
    'Existing discovery literals supply keys only and cannot be relabeled complete semantic row projections.',
  ],
  limits: [
    'These are inspected source contracts and query projections, not a newly executed valid/corrupt native history.',
    'No claim that the four-reference research candidate promised these omitted semantics; its original limits remain correct.',
    'No new peer reader or generic resolver is authorized; source SQL/content remains with its owner.',
    'No constant global pass count or whole cross-owner termination proof is established.',
    'Reference discovery and body/contributor semantics must be integrated into full F15/F16/F18 and the reviewed source/test annex before implementation.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(text(output), rendered);
  console.log(JSON.stringify({ status: 'PASS source-only B3 parent obligation replay', functions: functions.length,
    fixtureMethods: 2, fixedQueriesInspected: queryInputs.length, specParagraphs: normativeInputs.length,
    frozenRuntimeFiles: preservation.frozenFilesVerified, sha256: sha(output) }));
} else console.log(rendered.trimEnd());
