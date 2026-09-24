// Append-only research receipt, not formal Stage5 RED/GREEN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-expiry-publication-draft-evidence-20260920.mjs';
const sources = ['b3', 'r'].map(x => root + '.stage-05-expiry-' + x + '-literal-draft-20260920.ts');
const test = root + '.stage-05-expiry-publication-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-expiry-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-expiry-publication-draft-evidence-20260920.json';
const adjacent = ['expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['session-proof-ledger-v12-schema.ts', 'session-mutation-v12-schema.ts', 'session-authority-v12-cross-guards.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push(root + '.stage-05-proof-relations-literal-draft-20260920.ts',
  root + 'final-v12-cross-owner-native-snapshot-topology-confirmation-packet.md',
  root + 'stage-05-f07-f08-acquisition-proposal-20260917.md', 'docs/specs/durable-store.md',
  'docs/specs/route-turn-authority.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 205);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; expiry publication/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 205, pass: 205, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs, 'inputs must not change during the run');
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS concrete B3 proof-state and R expiry-publication relation drafts; NOT full Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 205, targeted: 20, adjacent: 185,
    pass: 205, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 8 },
  fieldProof: { b3LocalProof: 7, b2ExpiryForR: 7, b3ProofForR: 6,
    workspaceStateStaysB3Local: true, proofProjectionReusesPriorSixOperands: true, integerDomain: 'bigint' },
  limits: [
    'These are private necessary relations over decoded partial fixtures; complete scalar decoding, native source selection and semantic owner validation are separate.',
    'The purpose-free expiry projection is valid only from the authenticated B2 WORKSPACE_EXPIRE subset; callers cannot assert membership or committed.',
    'Read-only snapshot scope is a source requirement, not executed production opener or F04/recipient authentication evidence.',
    'No current PSE, current candidate readiness, expiry due/use-event authority, candidate/capture proof or Transcript publication eligibility is implemented here.',
    'The local state check narrows the table-only positive ABSENT arm using the frozen expiry birth guard, not a new publisher or compatibility path.',
    'No new peer reader, selected public signature, full F15/F16/F18, native history, external review or formal RED/GREEN.',
    'All runtime345 and repository pins remain unchanged. Stage5 remains incomplete and the original goal remains active.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sourceHashes: sources.map(path => ({ path, sha256: sha(path) })),
  targeted: 20, adjacent: 185, frozenRuntimeFiles: 345 }));
