import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-historical-action-draft-evidence-20260920.mjs';
const source = root + '.stage-05-historical-action-literal-draft-20260920.ts';
const body = root + '.stage-05-historical-action-body-20260920.txt';
const generator = root + '.stage-05-generate-historical-action-draft-20260920.mjs';
const test = root + '.stage-05-historical-action-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-expiry-publication-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-historical-action-draft-evidence-20260920.json';
const adjacent = ['expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['session-transcript-action-v12-codec.ts', 'session-transcript-action-v12-operations.ts', 'session-transcript-action-v12-schema.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + 'stage-05-action-publication-component-program-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const reconstruction = execFileSync(process.execPath, [generator, '--check'], { encoding: 'utf8' }).trim();
const inputPaths = [self, source, body, generator, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.reconstruction, reconstruction); assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 226);
  console.log(JSON.stringify({ status: 'PASS hashes/helper reconstruction/preservation; historical Action tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 226, pass: 226, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS historical B3 Action raw-plan/seal draft; NOT full Action authority or Stage5',
  inputs, reconstruction, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 226, targeted: 21, adjacent: 205,
    pass: 226, fail: 0, cancelled: 0, skipped: 0, todo: 0,
    competingAndUnsealedOmissionMutants: 2, forcedDigestAgreementByteComparisonMutant: 1 },
  derivation: { frozenHelpers: 31, adaptations: ['replace fixed statement argument with raw rows',
    'first sequence remains bigint', 'remove fixed query callback', 'bigint sequence addition'],
    codec: 'existing frozen canonical v1 codec; no second implementation',
    newBody: 'historical raw Action/first-plan/attempt/entry correspondence and full plan-byte comparison',
    newRecipientFields: 0, productionExports: 0 },
  limits: [
    'Frozen RAW1 fixtures exercise native storage classes, full canonical reconstruction and physical/plan bytes, but are not native valid platform histories.',
    'No current PENDING admission is required; mutation terminal/retry eligibility and proof publisher/version/head are independently unimplemented here.',
    'Interaction/navigation source bytes, Runtime producer evidence, contributor union, external visible references and tool-call/semantic replay remain separate predicates.',
    'The copied exactAction/helper checks do not prove all platform scalar grammars, authority, issuer/factory/recipient/F04 or native selected-set totality.',
    'The forced digest agreement is a deliberate test fault, not a real SHA-256 collision.',
    'Research-only helper extraction is not an accepted new production owner/import vector; the complete F18 generation must reuse one owned implementation, not ship parallel codecs/readers.',
    'All runtime345 and repository pins remain unchanged. No external review, formal RED/GREEN or Stage5 completion; original goal remains active.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sourceSha256: sha(source), targeted: 21, adjacent: 205, frozenRuntimeFiles: 345 }));
