import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-transcript-publication-evidence-20260920.mjs';
const sources = ['b3', 'b2', 'r'].map(x => root + '.stage-05-transcript-publication-' + x + '-draft-20260920.ts');
const test = root + '.stage-05-transcript-publication-draft-20260920.test.mjs';
const checker = root + '.stage-05-historical-action-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-transcript-publication-evidence-20260920.json';
const adjacent = ['historical-action', 'expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['session-proof-ledger-v12-schema.ts', 'session-transcript-action-v12-schema.ts', 'session-mutation-v12-schema.ts', 'session-transcript-action-v12-codec.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + '.stage-05-historical-action-literal-draft-20260920.ts',
  root + 'stage-05-action-publication-component-program-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 243);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Transcript publication tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 243, pass: 243, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS B3 Transcript membership, B2 eligibility and R publisher relation drafts; NOT full Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 243, targeted: 17, adjacent: 226,
    pass: 243, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 10 },
  operands: { b3LocalProof: 6, b3LocalEntry: 8, b3PublicationForR: 6, b2MutationForR: 8,
    derivedEligibility: 'TURN/INTERACTION_TURN or ADMIN/TREE_NAVIGATION',
    derivedSequence: 'complete positive contiguous member count plus one; compared to independent B2 next_sequence',
    allBodiesPrivate: true, integerDomain: 'bigint' },
  limits: [
    'B3 requires complete native per-proof and per-owner selection plus every full historical Action-plan validation; the eight entry operands do not prove those prerequisites.',
    'The executed composition uses genuine frozen codec/helper reconstruction over RAW1 fixtures, not native valid platform history or production evidence issuance.',
    'R eligibility/committed booleans require exact authenticated B2 derivation; provider/root or callers cannot create them.',
    'No current PSE selector, semantic leaf, external reference/tool-call visibility, complete contributor/producer/source protocol or effect closure is implemented here.',
    'No committed no-op publication is invented; reverse owner-entry/status and navigation Result rules remain independent.',
    'No new peer recipient, selected shared signature/import vector, full F15/F16/F18, native review gate or formal RED/GREEN.',
    'All runtime345 and repository pins remain unchanged. Stage5 incomplete; original goal active; no external review.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: sources.map(path => ({ path, sha256: sha(path) })),
  targeted: 17, adjacent: 226, frozenRuntimeFiles: 345 }));
