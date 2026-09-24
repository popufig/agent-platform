// Records isolated literal-draft checks, never a Stage5 implementation receipt.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const self = 'docs/research/.stage-05-f04-draft-evidence-20260920.mjs';
const source = 'docs/research/.stage-05-f04-literal-draft-20260920.ts';
const test = 'docs/research/.stage-05-f04-literal-draft-20260920.test.mjs';
const frame = 'docs/research/final-v12-t1-r-configured-frame-seam-confirmation-packet.md';
const checker = 'docs/research/.stage-05-fleet-component-source-audit-20260920.mjs';
const receipt = 'docs/research/stage-05-f04-draft-evidence-20260920.json';
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
assert.equal(sha(frame), '948e467c554540a09e62da81a563cb002f5dda171db3a7da742d0d45286bf08d');
assert.equal(sha(checker), 'e644ecffa7f3c914a93d16967d051b33ac31ef2cac684737fa239b38d1dce232');
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, frame, checker].map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 12);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; draft tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 12, pass: 12, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS isolated F04 literal-draft checks; not runtime, full R generation or formal Stage5 gate',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status,
    signal: run.signal, stdout: run.stdout, stderr: run.stderr,
    tests: 12, pass: 12, fail: 0, cancelled: 0, skipped: 0, todo: 0 },
  priorAttempt: { tests: 12, pass: 11, fail: 1,
    cause: 'Query-suffixed tsx import under docs returned an unexpected CJS namespace shape; the test failed before its authentication assertion.',
    correction: 'Independent evaluation of the exact draft ES module output, not a change to lifetime logic.',
    isIntendedRed: false, priorAttemptIsNotIncludedInRecordedCount: true },
  limits: ['Pure draft with no database opening or native-driver coverage.',
    'The record includes one isolated typecheck and one AST signature check; not twelve database cases.',
    'F04 caller/import ownership, joint cleanup, all owner uses and A0/F11/F12 integration remain unproved.',
    'No runtime postimage, complete source/test annex, independent review or formal RED/GREEN claim.',
    'Research module is not a second production owner; the sole final value owner remains the accepted R API.'],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), draftRecords: 12, frozenRuntimeFiles: 345 }));
