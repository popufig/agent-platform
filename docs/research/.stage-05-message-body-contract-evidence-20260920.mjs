import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-message-body-contract-evidence-20260920.mjs';
const sources = [root + '.stage-05-message-body-contract-draft-20260920.ts'];
const test = root + '.stage-05-message-body-contract-draft-20260920.test.mjs';
const checker = root + '.stage-05-historical-reference-evidence-20260920.mjs';
const receipt = root + 'stage-05-message-body-contract-evidence-20260920.json';
const adjacent = ['historical-action', 'expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
adjacent.unshift(root + '.stage-05-historical-reference-draft-20260920.test.mjs', root + '.stage-05-transcript-view-draft-20260920.test.mjs', root + '.stage-05-runtime-source-draft-20260920.test.mjs', root + '.stage-05-transcript-publication-draft-20260920.test.mjs');
const parents = ['session-transcript-action-v12-schema.ts', 'session-transcript-action-v12-operations.ts',
  'session-transcript-action-v12-codec.ts', 'session-runtime-producer-v12-bridge.ts', 'registry-v7-schema-primitives.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + '.stage-05-transcript-view-b3-draft-20260920.ts');
parents.push('skeleton/runtime/node_modules/@earendil-works/pi-ai/dist/types.d.ts',
  'skeleton/runtime/node_modules/@earendil-works/pi-ai/dist/utils/diagnostics.d.ts',
  'skeleton/runtime/node_modules/@earendil-works/pi-agent-core/dist/harness/agent-harness.js',
  'docs/decisions.md', root + 'stage-05-message-navigation-pure-contract-proposal-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve(), inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 310);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Message nested-contract tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 310, pass: 310, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS candidate nested message grammar; request/navigation protocols remain unselected and incomplete; NOT Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 310, targeted: 12, adjacent: 298,
    pass: 310, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 3, actualCodecShapeCounterexamples: 3 },
  candidate: { admittedMessageRoles: 3, imports: 0, exports: 0, proposalSelected: false },
  limits: [
    'Input must already be owned bounded canonical data: native BLOB/digest/fatal UTF8/JCS/exact scalar checks remain prerequisites. This is not a public arbitrary-object validator.',
    'Candidate source checks installed nested message shapes; numeric restrictions and request/options/domain recommendations require complete material selection. No accepted codec was changed.',
    'Image strings/provider/model/tool names are data, not image-format approval or authority. No tool-call history, issuer bridge, native valid history or complete source equality is proved.',
    'Three malformed nested bodies pass the actual frozen codec and fail the draft; pure observations do not demonstrate native committed admission or a deployed exploit.',
    'Pure message/navigation proposal freezes recommendations only, not request codecs, opaque equality token signatures, delivery handles, navigation Results or Stage8 behavior.',
    'No external review, full F15/F16/F18 packet, formal RED/GREEN, runtime implementation or Stage5 completion. Runtime345 and all repository pins remain unchanged.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: sources.map(path => ({ path, sha256: sha(path) })), targeted: 12, adjacent: 298, frozenRuntimeFiles: 345 }));
