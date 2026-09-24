import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-transcript-view-evidence-20260920.mjs';
const sources = [root + '.stage-05-transcript-view-b3-draft-20260920.ts'];
const test = root + '.stage-05-transcript-view-draft-20260920.test.mjs';
const checker = root + '.stage-05-runtime-source-evidence-20260920.mjs';
const receipt = root + 'stage-05-transcript-view-evidence-20260920.json';
const adjacent = ['historical-action', 'expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
adjacent.unshift(root + '.stage-05-runtime-source-draft-20260920.test.mjs', root + '.stage-05-transcript-publication-draft-20260920.test.mjs');
const parents = ['session-transcript-action-v12-schema.ts', 'session-transcript-action-v12-operations.ts',
  'session-transcript-action-v12-codec.ts', 'session-runtime-producer-v12-bridge.ts', 'registry-v7-schema-primitives.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', 'skeleton/runtime/node_modules/@earendil-works/pi-agent-core/dist/harness/session/memory-storage.js');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve(), inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 281);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Transcript view tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 281, pass: 281, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS B3 selected Transcript visibility and typed topology replay draft; NOT full historical/body semantics or Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 281, targeted: 20, adjacent: 261,
    pass: 281, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 7 },
  operands: { view: 6, entry: 13, result: 3, allB3Local: true, newRecipientFields: 0, integerDomain: 'bigint' },
  limits: [
    'Requires complete owned native selection, scalar/RAW1/codec/Action/proof/base validation; partial tuple success cannot prove those prerequisites or selection totality.',
    'Orders selected committed version/sequence then exact-owner PENDING. ABORTED is never visible, including same owner; unselected entry topology is validated separately, not by this replay.',
    'View selector and pending owner are retained data whose exact PSE/mutation/operation authorization must be proved independently. No new recipient or peer reader is introduced.',
    'Does not validate historical aborted-attempt staging context, every owner base, navigation request/result equivalence, full AgentMessage or tool-call/body references, or execution authority.',
    'The actual codec/pi composition proves local reference resolution and leaf/path agreement, not native valid platform history or admission of label/compaction/new Action kinds.',
    'Dense publication membership, intermediate proof heads and base/publisher relations remain separate frozen units; bigint positive-gap control intentionally grants no density credit.',
    'Seven omission mutants run in one record; selected-version mutant disables both independent bounds. This is draft adversarial evidence, not formal Stage5 RED.',
    'No external review, complete F15/F16/F18 annex, runtime implementation, Stage8 behavior or Stage5 completion; runtime345 and repository pins preserved.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: sources.map(path => ({ path, sha256: sha(path) })), targeted: 20, adjacent: 261, frozenRuntimeFiles: 345 }));
