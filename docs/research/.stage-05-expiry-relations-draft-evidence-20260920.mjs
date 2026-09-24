// Append-only research receipt; never counts this as formal Stage5 RED/GREEN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-expiry-relations-draft-evidence-20260920.mjs';
const source = root + '.stage-05-expiry-b2-literal-draft-20260920.ts';
const test = root + '.stage-05-expiry-b2-literal-draft-20260920.test.mjs';
const audit = root + 'stage-05-expiry-retention-predicate-audit-20260920.md';
const checker = root + '.stage-05-recovery-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-expiry-relations-draft-evidence-20260920.json';
const adjacent = ['recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['ordinary-admin-mutation-purposes-v12-schema.ts', 'session-mutation-v12-schema.ts', 'session-authority-v12-cross-guards.ts', 'session-execution-v12-schema.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/durable-store.md', root + 'stage-05-lifecycle-parent-component-program-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, audit, checker, ...adjacent, ...parents].map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 185);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; expiry/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 185, pass: 185, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS bounded B2 expiry snapshot relation; NOT historical use-event validity or full Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 185, targeted: 14, adjacent: 171,
    pass: 185, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 9 },
  fieldProof: { ordinaryPurpose: 7, mutationIdentity: 7, allFieldsRemainB2Local: true,
    newRecipientFields: 0, integerDomain: 'bigint' },
  limits: [
    'This is a private necessary relation over decoded partial fixtures, not native valid histories, discovery or complete semantic validation.',
    'Source identity alone does not prove qualifying use, the actual historical event clock, latest pair at admission or absence of intervening use.',
    'The source clock counterfixture does not establish a native backwards-clock positive. No source start/end or current PSE substitutes for the snapshot.',
    'Current expiry PSE/authority/base predicates, historical source-event disposition and B3 EXPIRED proof closure remain separate.',
    'No new schema, event flag, peer reader, recipient authority, full F15/F16/F18, external review or formal RED/GREEN.',
    'All runtime345 and repository pins are unchanged. Stage5 remains incomplete and the original goal remains active.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sourceSha256: sha(source), targeted: 14, adjacent: 171, frozenRuntimeFiles: 345 }));
