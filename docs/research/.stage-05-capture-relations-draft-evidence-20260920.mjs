// Append-only research evidence. No runtime application or formal gate credit.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-capture-relations-draft-evidence-20260920.mjs';
const source = ['.stage-05-capture-b3-literal-draft-20260920.ts', '.stage-05-capture-r-literal-draft-20260920.ts'].map(x => root + x);
const test = root + '.stage-05-capture-relations-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-proof-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-capture-relations-draft-evidence-20260920.json';
const adjacent = ['proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['skeleton/runtime/src/platform/session-workspace-v12-schema.ts',
  'skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts',
  'skeleton/runtime/src/platform/session-authority-v12-cross-guards.ts',
  'docs/specs/route-turn-authority.md', root + 'stage-05-action-publication-component-program-20260920.md',
  root + '.stage-05-proof-relations-literal-draft-20260920.ts'];
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, ...source, test, checker, ...adjacent, ...parents].map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 101);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; capture/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 101, pass: 101, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS B3-local PRESENT capture and R publisher-base draft; Stage5 incomplete', inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status,
    signal: run.signal, stdout: run.stdout, stderr: run.stderr,
    tests: 101, targeted: 16, adjacent: 85, pass: 101, fail: 0, cancelled: 0, skipped: 0, todo: 0,
    omissionMutantsWithinTwoTargetedRecords: 16 },
  fieldProof: { b3LocalProofFields: 6, b3LocalCandidateFields: 11, b3LocalCaptureFields: 10,
    b3ForRFields: 6, b2ForR: 'Existing nine-field proof-base projection narrowed structurally; no new reader',
    retainedHistory: 'READY or later candidate plus non-null immutable ready_at_ms; current PSE READY obligation remains separate' },
  limits: [
    'Pure decoded fixtures, not canonical/native valid histories, external review or formal intended RED/GREEN.',
    'B3 keeps proof/candidate/operation local; R compares only six proposed authenticated capture-base operands with existing B2 proof-base operands.',
    'No issuer/recipient/factory/operation/phase/F04 authentication or complete native source selection is implemented.',
    'This cut covers candidates required by PRESENT proofs; independently selected candidates and operations still need their complete owner predicates.',
    'No current-selector, detached-history transition, complete timestamp/state, canonical bundle, route/C/principal, expiry/RESTORE/recovery or purpose eligibility proof.',
    'The output is an internal draft value, not a published capability or evidence token; shape and Object.freeze confer no authority.',
    'No new reader rights, full F15/F16/F18, whole-graph discovery, Stage5 implementation or completion; all 345 runtime files and repository pins unchanged.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: inputs.filter(x => source.includes(x.path)),
  targeted: 16, adjacent: 85, frozenRuntimeFiles: 345 }));
