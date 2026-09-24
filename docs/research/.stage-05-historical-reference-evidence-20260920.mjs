import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-historical-reference-evidence-20260920.mjs';
const sources = ['b3', 'r'].map(x => root + '.stage-05-historical-reference-' + x + '-draft-20260920.ts');
const test = root + '.stage-05-historical-reference-draft-20260920.test.mjs';
const checker = root + '.stage-05-transcript-view-evidence-20260920.mjs';
const receipt = root + 'stage-05-historical-reference-evidence-20260920.json';
const adjacent = ['historical-action', 'expiry-publication', 'expiry-b2', 'recovery-b1', 'restore-relations', 'navigation-relations', 'interaction-relations', 'capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
adjacent.unshift(root + '.stage-05-transcript-view-draft-20260920.test.mjs', root + '.stage-05-runtime-source-draft-20260920.test.mjs', root + '.stage-05-transcript-publication-draft-20260920.test.mjs');
const parents = ['session-transcript-action-v12-schema.ts', 'session-transcript-action-v12-operations.ts',
  'session-transcript-action-v12-codec.ts', 'session-runtime-producer-v12-bridge.ts', 'registry-v7-schema-primitives.ts']
  .map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + '.stage-05-transcript-view-b3-draft-20260920.ts');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve(), inputPaths = [self, ...sources, test, checker, ...adjacent, ...parents];
const inputs = inputPaths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 298);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Historical reference tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) })); process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 298, pass: 298, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
assert.deepEqual(inputPaths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS B3 historical typed-reference constraint and R base relation drafts; NOT authenticated full-history semantics or Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 298, targeted: 17, adjacent: 281,
    pass: 298, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneTargetedRecord: 6, differentialCasesWithinOneRecord: 324 },
  operands: { b3Owner: 4, b3Entry: 13, b3Constraint: 6, rMutationBase: 6, rProofReplay: 6, integerDomain: 'bigint', newPeerReader: false },
  limits: [
    'All tuples require complete owned native/RAW1/codec/Action/proof validation and exact dependency selection. Scope/type declarations are not provenance.',
    'B3 preserves original terminal visibility and derives an initial-parent/minimum-external-version condition. R compares independent B2 base and B3 replay facts; no B2 SQL/body crosses to B3/R.',
    'The six-field candidate R projections and exact issuer/recipient/operation/F04 declarations remain unselected/unimplemented. This recommendation grants no reader.',
    '324 differential cases use independently constructed abstract staging time slices versus terminal observations. They are not reachable native platform histories, nor full message/tool-call semantics.',
    'The first interactive test run passed 16/17: the omission-test substring matched two sites. The repair selects the exact mutation lookup line; it was a test-selector repair, not an implementation failure or formal RED.',
    'Every required proof replay/entry/source, all intermediate heads/membership, terminal owner state and original base authority must be proved separately; no partial-list totality credit.',
    'No native source selection, full F15/F16/F18 assembly, external review, formal RED/GREEN, runtime implementation, later-stage behavior or Stage5 completion. Runtime345 and repository pins unchanged.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: sources.map(path => ({ path, sha256: sha(path) })), targeted: 17, adjacent: 281, frozenRuntimeFiles: 345 }));
