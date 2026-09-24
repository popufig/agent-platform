// Append-only pure relation-unit evidence, not full owner or native validation.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-fleet-relations-draft-evidence-20260920.mjs';
const source = root + '.stage-05-fleet-relations-literal-draft-20260920.ts';
const test = root + '.stage-05-fleet-relations-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-temporal-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-fleet-relations-draft-evidence-20260920.json';
const adjacent = ['.stage-05-temporal-literal-draft-20260920.test.mjs',
  '.stage-05-frame-literal-draft-20260920.test.mjs', '.stage-05-f04-literal-draft-20260920.test.mjs'].map(x => root + x);
const owners = ['skeleton/runtime/src/deployment-binding-authority-v4-schema.ts',
  'skeleton/runtime/src/platform/session-route-v12-schema.ts'];
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, checker, ...adjacent, ...owners].map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 69);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; relation/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 69, pass: 69, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS R-private Fleet relation draft with four explicit field projections; not selected reader ABI or full F15',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status,
    signal: run.signal, stdout: run.stdout, stderr: run.stderr,
    tests: 69, targeted: 14, adjacent: 55, pass: 69, fail: 0, cancelled: 0, skipped: 0, todo: 0,
    nonKeyOmissionMutantsWithinOneTargetedRecord: 8 },
  fieldProof: {
    bindingProjectionFields: 5, batchProjectionFields: 5, memberProjectionFields: 10, routeProjectionFields: 10,
    sourceTables: ['fleet_deployment_bindings', 'fleet_deployment_binding_members', 'route_batches', 'route_generations'],
    fkKeyArities: { batchToBinding: 3, routeToMember: 4 },
    separateEqualityOperands: { batchToBinding: ['scopeId', 'declaredMemberCount'],
      routeToMember: ['orgId', 'agentId', 'sessionId', 'configVersion', 'configurationDigest', 'resolvedBundleDigest'] },
  },
  limits: [
    'Decoded research fixtures are not canonical native graphs, owner evidence identities, public API inputs or authorized operations.',
    'Exact FK source proves key arity only; pure mismatches do not prove satisfaction of every other native constraint.',
    'Four proposed field sets are sufficient for these two explicit joins, not a global minimum disclosure or exhaustive relation proof.',
    'Full authenticated owner coverage, local semantics, native decoding and phase/recipient/F04 binding precede any future call.',
    'No current-product eligibility, birth C, complete binding content, complete B1 membership or final classification claim.',
    'The 10,001-member pure suffix stress fixture intentionally exceeds the canonical per-binding limit; not an admitted native binding.',
    'Eight in-memory omission mutants admit corresponding mismatches; no mutant was installed or claimed as formal intended RED.',
    'No new recipient authority, runtime edit, database execution, complete F15/F18/shared postimage, independent review or Stage5 gate.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), targeted: 14, adjacent: 55, frozenRuntimeFiles: 345 }));
