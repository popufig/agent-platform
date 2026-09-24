import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-request-codec-evidence-20260920.mjs';
const sources = [root + '.stage-05-request-codec-draft-20260920.ts'];
const test = root + '.stage-05-request-codec-draft-20260920.test.mjs';
const checker = root + '.stage-05-message-body-contract-evidence-20260920.mjs';
const receipt = root + 'stage-05-request-codec-evidence-20260920.json';
const adjacent = ['historical-action', 'expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
adjacent.unshift(root + '.stage-05-message-body-contract-draft-20260920.test.mjs', root + '.stage-05-historical-reference-draft-20260920.test.mjs', root + '.stage-05-transcript-view-draft-20260920.test.mjs', root + '.stage-05-runtime-source-draft-20260920.test.mjs', root + '.stage-05-transcript-publication-draft-20260920.test.mjs');
const parents = ['session-transcript-action-v12-schema.ts', 'session-transcript-action-v12-operations.ts',
  'session-transcript-action-v12-codec.ts', 'session-runtime-producer-v12-bridge.ts', 'registry-v7-schema-primitives.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + '.stage-05-transcript-view-b3-draft-20260920.ts');
parents.push('skeleton/runtime/node_modules/@earendil-works/pi-ai/dist/types.d.ts',
  'skeleton/runtime/node_modules/@earendil-works/pi-ai/dist/utils/diagnostics.d.ts',
  'skeleton/runtime/node_modules/@earendil-works/pi-agent-core/dist/harness/agent-harness.js',
  'docs/decisions.md', root + 'stage-05-message-navigation-pure-contract-proposal-20260920.md');
parents.push(root + '.stage-05-request-codec-body-20260920.txt', root + '.stage-05-generate-request-codec-20260920.mjs', root + '.stage-05-message-body-contract-draft-20260920.ts');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve(), inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 328);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Pure request codec tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 328, pass: 328, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS candidate pure request codecs and opaque exact-content tokens; NOT authenticated owner evidence or Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 328, targeted: 18, adjacent: 310,
    pass: 328, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 4 },
  recordedAt: new Date().toISOString(),
  candidate: { protocolSelected: false, pureContentTokensHaveAuthority: false, timestampReserveBytes: 29, timestampReserveValues: 1, timestampReserveMembers: 1 },
  limits: [
    'Candidate material schema/domains/options remain unselected. No runtime/source owner, delivery handle, Nav Result or Stage8 behavior is implemented.',
    'Opaque content tokens contain no observable body or digest and compare exact internal bytes. Pure token equality deliberately grants no scope/issuer/recipient/operation/F04 authority.',
    'Raw return byte arrays are caller-owned copies and may be changed; hidden content bytes remain isolated. No immutable byte-array or authenticated B2/B3 evidence claim is made.',
    'Scope framing validates exact closed fields and bounded scalar text; complete platform Agent/Session/provider identities and authority must be independently validated by owning code.',
    'Initial 16-test draft passed before adversarial review found missing timestamp capacity. Initial source cbc6b38deefa494a1eca7c1bac079a438fd99019319bee7af2373f02eac31056 and test 9b6215585066b86d41fe6eef851dd6889d9a402d6723f64bb14c99f0058abce3 are historical identities, not final gate bytes.',
    'Final candidate reserves 29 bytes and one JSON value/member for the largest legal timestamp; exact existing-codec boundary and graph-budget counterexamples execute. This is not formal Stage5 RED/GREEN.',
    'Actual native database source/selection, image/provider/tool policy, full message/tool-call history, F15/F16/F18 assembly and external review remain. Runtime345/repository pins unchanged; Stage5 incomplete.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: sources.map(path => ({ path, sha256: sha(path) })), targeted: 18, adjacent: 310, frozenRuntimeFiles: 345 }));
