// Append-only research evidence for two closed source relation families.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-action-source-relations-draft-evidence-20260920.mjs';
const sources = ['navigation', 'interaction'].map(x => root + '.stage-05-' + x + '-relations-literal-draft-20260920.ts');
const tests = ['navigation', 'interaction'].map(x => root + '.stage-05-' + x + '-relations-literal-draft-20260920.test.mjs');
const checker = root + '.stage-05-capture-relations-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-action-source-relations-draft-evidence-20260920.json';
const adjacent = ['capture-relations', 'proof-relations', 'fleet-relations', 'temporal', 'frame', 'f04']
  .map(x => root + '.stage-05-' + x + '-literal-draft-20260920.test.mjs');
const parents = ['session-tree-navigation-v12-schema.ts', 'session-interaction-event-v12-schema.ts',
  'session-transcript-action-v12-schema.ts', 'session-mutation-v12-schema.ts'].map(x => 'skeleton/runtime/src/platform/' + x);
parents.push('docs/specs/route-turn-authority.md', root + 'stage-05-action-publication-component-program-20260920.md');
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, ...sources, ...tests, checker, ...adjacent, ...parents].map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs); assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 132);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; Action-source/adjacent tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', ...tests, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 132, pass: 132, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS private R navigation/interaction source relations; not complete Action semantics or Stage5',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 132, targeted: 31, navigation: 16, interaction: 15, adjacent: 101,
    pass: 132, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinThreeTargetedRecords: 25 },
  fieldProof: { navigation: { request: 8, binding: 5, action: 9, attempt: 5 },
    interaction: { event: 14, action: 13, attempt: 5, derivedEventField: "consumed = (decoded delivery_state === 'CONSUMED')" },
    sharedAttemptShape: 'The identical five-field physical-attempt projection can be one named type in the full R-owned annex; no public declaration is added here.' },
  limits: [
    'Decoded partial fixtures and source/type checks are not native histories, provider admission or formal intended RED/GREEN.',
    'No genuine issuer/factory/recipient/operation/phase/F04 authentication, immutable byte ownership or complete source selection is implemented.',
    'Navigation permits a binding without an Action attempt and a later first physical owner, but proves no retry-eligible outcome, frozen base, ordinal totality, terminal Result or prior-attempt matrix.',
    'Interaction requires exact same first accepting owner and a complete selected Action for a consumed event; consumption is not publication.',
    'All independent provider coordinates remain Session-scoped; no platform-wide source deduplication or cross-owner ingress execution is introduced.',
    'Digest correspondence is necessary only, not full canonical request/plan byte equality, producer/contributor/visible-history semantics or authority by digest.',
    'Request/Action origin assertion and trace stay retained source history, never current authorization for another attempt.',
    'No new reader grant, complete F15/F16/F18, external review, runtime implementation or Stage5 completion. Runtime345 and repository pins remain unchanged.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sources: inputs.filter(x => sources.includes(x.path)),
  targeted: 31, adjacent: 101, frozenRuntimeFiles: 345 }));
