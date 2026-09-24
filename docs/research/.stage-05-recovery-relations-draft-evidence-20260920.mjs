// Append-only literal B1 relation evidence, not a formal Stage5 RED/GREEN gate.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-recovery-relations-draft-evidence-20260920.mjs';
const source = root + '.stage-05-recovery-b1-literal-draft-20260920.ts';
const test = root + '.stage-05-recovery-b1-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-restore-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-recovery-relations-draft-evidence-20260920.json';
const adjacent = ['restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['session-startup-v12-schema.ts', 'session-retirement-v12-schema.ts', 'session-lifecycle-v12-schema.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + 'stage-05-lifecycle-parent-component-program-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, checker, ...adjacent, ...parents].map(path => ({ path, sha256: sha(path) }));
const current = readFileSync(source, 'utf8');
const start = current.indexOf('  // Reconciliation topology repair:');
const endMark = '  // End reconciliation topology repair.\n';
const end = current.indexOf(endMark, start) + endMark.length;
assert.ok(start > 0 && end > start);
const preRepairSha256 = hash(current.slice(0, start) + current.slice(end));
assert.equal(preRepairSha256, '85cf00df231bfa977bf20ce2ee093b213aaf789b5a37fa8c7f995ea9a0835ada');
const currentTest = readFileSync(test, 'utf8'), testEnd = currentTest.indexOf('// Post-repair scoped positive');
assert.ok(testEnd > 0);
const priorTestSha256 = hash(currentTest.slice(0, testEnd));
assert.equal(priorTestSha256, '879ac67f26c6be83a9df5572c234db7797da41e28c6c0454500c108fea5624e9');
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 171);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; recovery/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 171, pass: 171, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS concrete B1 recovery/predecessor relation draft; not complete lifecycle authority or Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 171, targeted: 20, adjacent: 151,
    pass: 171, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 10 },
  priorAttempt: { tests: 19, pass: 17, fail: 2, sourceSha256: preRepairSha256, testSha256: priorTestSha256,
    testsFailed: ['one Session cannot have two independent genesis reconciliations',
      'one retained reconciliation cannot be the immediate predecessor of two later boundaries'],
    cause: 'Scoped monotonic predecessor equations alone accepted duplicate genesis and a fork.',
    correction: 'One exact S-scoped genesis and at most one successor of each retained predecessor, justified by the non-resetting selector.',
    preimagesReconstructibleFromMarkedBlocks: true, isFormalIntendedRed: false },
  fieldProof: { startupParent: 8, startupRecovery: 11, retirementParent: 9, retirementRecovery: 12, reconciliation: 9,
    allFieldsRemainB1Local: true, newRecipientFields: 0, integerDomain: 'bigint' },
  limits: [
    'These are concrete private comparison bodies over partial decoded fixtures, not native valid histories or a general graph algorithm.',
    'Complete scoped native selection and decoding must precede these comparisons; no discovery or query is implemented.',
    'Recovery freshness/status correlation with B2 mutations, source C/T/W/route, observation and cleanup state, authority/lease and full terminal predicates remain separate.',
    'Reconciliation local topology/context is checked, not complete aggregate refs, exact purpose/recovery source, current PSE or authority of a FAILED transition.',
    'No peer reader, new R projection, factory/recipient/operation/F04 authentication, complete F15/F16/F18, external review or formal RED/GREEN.',
    'All runtime345 and repository pins are unchanged. Stage5 remains incomplete and the original goal remains active.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sourceSha256: sha(source), targeted: 20, adjacent: 151, frozenRuntimeFiles: 345 }));
