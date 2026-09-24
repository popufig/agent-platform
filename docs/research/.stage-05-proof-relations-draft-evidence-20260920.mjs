// Pure draft/source evidence with explicit failed-attempt history; not formal RED.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-proof-relations-draft-evidence-20260920.mjs';
const source = root + '.stage-05-proof-relations-literal-draft-20260920.ts';
const test = root + '.stage-05-proof-relations-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-fleet-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-proof-relations-draft-evidence-20260920.json';
const adjacent = ['.stage-05-fleet-relations-literal-draft-20260920.test.mjs', '.stage-05-temporal-literal-draft-20260920.test.mjs',
  '.stage-05-frame-literal-draft-20260920.test.mjs', '.stage-05-f04-literal-draft-20260920.test.mjs'].map(x => root + x);
const parents = ['skeleton/runtime/src/platform/session-mutation-v12-schema.ts',
  'skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts', 'docs/specs/route-turn-authority.md',
  root + 'stage-05-action-publication-component-program-20260920.md'];
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, checker, ...adjacent, ...parents].map(path => ({ path, sha256: sha(path) }));
const current = readFileSync(source, 'utf8');
const start = current.indexOf('  // Direct retained base proofs');
const end = current.indexOf('  // No converse:', start);
assert.ok(start > 0 && end > start);
const preRepair = current.slice(0, start) + current.slice(end);
assert.equal(hash(preRepair), 'a344fdf1a8f372cc85b95c5761cd026ac2d4e5b325ce5d47b9f68cf911c8e4de');
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 85);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; proof/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 85, pass: 85, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS private B2/B3 proof/base relation draft; not complete Action/capture/lifecycle semantics or F15',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status,
    signal: run.signal, stdout: run.stdout, stderr: run.stderr,
    tests: 85, targeted: 16, adjacent: 69, pass: 85, fail: 0, cancelled: 0, skipped: 0, todo: 0,
    omissionMutantsWithinTwoTargetedRecords: 10 },
  priorAttempt: { tests: 15, pass: 14, fail: 1, sourceSha256: hash(preRepair),
    testSha256: 'f21e20a6c14ad765efcf22b7ccdad5c55f1fcddb0a6702d79e6ff08090f0cffd',
    test: 'mixed T/W publisher dependency cycle is not validated by separate next-version checks',
    cause: 'The two separate successor equations accepted a T/W cross-publisher cycle.',
    correction: 'Explicit cross-axis base bounds on the exact historical publishers, without traversal or another read.',
    preimageRecoverableByRemovingOneMarkedBlock: true, isFormalIntendedRed: false },
  fieldProof: { mutationFields: 9, transcriptFields: 6, workspaceFields: 6,
    derivedMutationField: "committed = (decoded mutations.status === 'COMMITTED')",
    integerRepresentation: 'bigint', omittedWorkspaceState: 'B3-local intrinsic/change predicates, not this cross-owner join' },
  limits: [
    'All runtime files remain unchanged. Pure decoded fixtures and synthetic 10,000-row history are not native valid Action/proof graphs.',
    'The recorded failed attempt and omission mutants are research checks, not independently frozen intended RED/GREEN.',
    'Positive proof publication is checked against committed scoped publisher/base; zero proofs rely on B3 intrinsic genesis validation.',
    'Cross-axis bounds prove descent only for direct mutation-to-base-proof-publisher edges, not navigation other attempts, capture/restore/recovery/Fleet or full discovery.',
    'No current PSE selector, complete Action/entry membership, canonical body, capture/candidate, purpose eligibility or complete foreign classifier proof.',
    'The proposed 9/6/6 projections require genuine authenticated issuer/recipient/operation/phase/F04 and complete immutable observations; no reader or provenance mechanism is implemented here.',
    'No new reader permission, complete F15/F18/shared generation, independent review, Stage5 gate or completion claim.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), targeted: 16, adjacent: 69, frozenRuntimeFiles: 345 }));
