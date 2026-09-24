// Append-only draft evidence; retained failed attempt is not formal intended RED.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-restore-relations-draft-evidence-20260920.mjs';
const sources = ['.stage-05-replacement-b1-literal-draft-20260920.ts', '.stage-05-restore-r-literal-draft-20260920.ts'].map(x => root + x);
const test = root + '.stage-05-restore-relations-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-action-source-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-restore-relations-draft-evidence-20260920.json';
const adjacent = ['navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['session-startup-v12-schema.ts', 'session-retirement-v12-schema.ts', 'session-workspace-v12-schema.ts',
  'ordinary-admin-mutation-purposes-v12-schema.ts', 'session-authority-v12-cross-guards.ts'].map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + 'stage-05-lifecycle-parent-component-program-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, ...sources, test, checker, ...adjacent, ...parents].map(path => ({ path, sha256: sha(path) }));
const repair = '    if (replacement.startupAdminId === replacement.captureAdminId) return false;\n';
const sourceNow = readFileSync(sources[1], 'utf8'); assert.equal(sourceNow.split(repair).length, 2);
const preRepairSha256 = hash(sourceNow.replace(repair, ''));
assert.equal(preRepairSha256, 'a77b812c37c50ca079f5fc182f2882f3736f232711e281cb61310df66311df1e');
const addedAssertion = "  assert.ok(birth.includes('OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)'));\n";
const testNow = readFileSync(test, 'utf8'); assert.equal(testNow.split(addedAssertion).length, 2);
const priorTestSha256 = hash(testNow.replace(addedAssertion, ''));
assert.equal(priorTestSha256, 'dc37cdefe8b273a34a59e33362a8bfb97eb92ceb906a31100d92efa7de3d2b41');
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 151);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; restore/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 151, pass: 151, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS B1 replacement checkpoint and R ordinary restore/target relation drafts; Stage5 incomplete',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 151, targeted: 19, adjacent: 132,
    pass: 151, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinTwoTargetedRecords: 27 },
  priorAttempt: { tests: 19, pass: 18, fail: 1, sourceSha256: preRepairSha256, testSha256: priorTestSha256,
    test: 'replacement startup cannot reuse the retained retirement capture Admin as a fresh owner',
    cause: 'Two equal target-C parents were accepted even when both named the same historical capture Admin.',
    correction: 'Reject equal startup/capture Admin IDs, preserving the existing startup birth requirement that its fresh Admin is absent.',
    preimagesRecoverableByRemovingExactAddedLines: true, isFormalIntendedRed: false },
  fieldProof: { b1LocalStartup: 12, b1LocalRetirement: 14, derivedRetirementField: "completed = (decoded state === 'COMPLETED')",
    b1ForRestoreR: 10, b3ForRestoreR: 10, b1ReplacementTargetForR: 8, b2OrdinaryTargetForR: 8,
    unchangedExactRestoreStartupForeignKeyArity: 17 },
  limits: [
    'Decoded pure fixtures/type/source checks are not native valid restoration, externally authenticated lifecycle work, review or formal RED/GREEN.',
    'B1 retains full local context strings. R receives only proposed fixed restore/target operands; no new semantic peer reader is added.',
    'The source-covered 17-column FK carries route/C/scope correspondence only with exact structural validation and B3 non-null SESSION_ADMIN RESTORE grammar; it does not prove the missing local predicates.',
    'B3 still must prove SERVICE RESTORE kind, complete operation state/source/prepared destination and failure/recovery semantics before issuing the proposed operands.',
    'B1 startup/recovery and retirement full states, B2 ordinary/mutation/assertion/service facts, current PSE, expiry last-use and combined discovery remain separate duties.',
    'No issuer/factory/recipient/operation/phase/F04 authentication, full F15/F16/F18 or Stage5 exit. All runtime345 and repository pins unchanged.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: inputs.filter(x => sources.includes(x.path)),
  targeted: 19, adjacent: 132, frozenRuntimeFiles: 345 }));
