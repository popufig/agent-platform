import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-runtime-source-evidence-20260920.mjs';
const sources = ['producer', 'contributors'].map(x => root + '.stage-05-runtime-' + x + '-b3-draft-20260920.ts');
const test = root + '.stage-05-runtime-source-draft-20260920.test.mjs';
const checker = root + '.stage-05-transcript-publication-evidence-20260920.mjs';
const receipt = root + 'stage-05-runtime-source-evidence-20260920.json';
const adjacent = ['historical-action', 'expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
adjacent.unshift(root + '.stage-05-transcript-publication-draft-20260920.test.mjs');
const parents = ['session-transcript-action-v12-schema.ts', 'session-transcript-action-v12-operations.ts',
  'session-transcript-action-v12-codec.ts', 'session-runtime-producer-v12-bridge.ts', 'registry-v7-schema-primitives.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + '.stage-05-historical-action-literal-draft-20260920.ts');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve(), inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 261);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Runtime source tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 261, pass: 261, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS B3 Runtime producer and contributor relation drafts; NOT complete execution provenance or Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 261, targeted: 18, adjacent: 243,
    pass: 261, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 9 },
  operands: { runtimeAction: 6, reconstructedMessage: 8, nativeProducer: 11, contributorOutput: 8, priorActorAttempt: 9,
    allB3Local: true, newRecipientFields: 0, integerDomain: 'bigint', contributorLimit: 256, contributorByteLimit: 7425 },
  limits: [
    'The complete native decoded Action/attempt/entry/producer selection and full raw historical plan validation are prerequisites, not claims inferred from these partial tuples.',
    'The composition validates both Runtime output and preceding ACTOR raw plans using the frozen codec/helpers over RAW1 fixtures, not native valid platform histories.',
    'Producer service identity is retained data, not credential/service-principal authority; no execution-origin bridge issuance/authentication is implemented.',
    'Existing codec support does not close all future canonical AgentMessage/source protocol choices. Message and nonce operands require owned decoded fixed byte copies.',
    'Contributor union cannot detect an omitted native candidate if selection lies; queued steering is not a complete Action attempt. No current-PENDING restriction is reapplied to history.',
    'Actor singleton contributor validation remains the existing Action predicate; empty Runtime union success is not proof of a complete legal Turn.',
    'No new peer reader, projection right, F15/F16/F18 closure, external review, formal RED/GREEN or Stage5 completion; all runtime345 and repository pins unchanged.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: sources.map(path => ({ path, sha256: sha(path) })), targeted: 18, adjacent: 243, frozenRuntimeFiles: 345 }));
