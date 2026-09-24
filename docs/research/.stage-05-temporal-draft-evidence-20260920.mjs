// Research receipt only. Mutants run in memory; no runtime or frozen draft edits.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-temporal-draft-evidence-20260920.mjs';
const source = root + '.stage-05-temporal-literal-draft-20260920.ts';
const test = root + '.stage-05-temporal-literal-draft-20260920.test.mjs';
const frame = root + '.stage-05-frame-literal-draft-20260920.ts';
const adjacent = [root + '.stage-05-frame-literal-draft-20260920.test.mjs', root + '.stage-05-f04-literal-draft-20260920.test.mjs'];
const checker = root + '.stage-05-frame-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-temporal-draft-evidence-20260920.json';
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const parents = [
  ['final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md', '99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e'],
  ['final-v12-physical-source-b3-root-prerequisite-confirmation-packet.md', '80f261cd98c0da1bbd92284ddf739bbdb07b8b485a4527bfc1847c34db2665c6'],
];
for (const [path, expected] of parents) assert.equal(sha(root + path), expected);
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, frame, ...adjacent, checker, ...parents.map(([path]) => root + path)]
  .map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 55);
  assert.equal(report.mutants.length, 5); assert.ok(report.mutants.every(m => m.exitCode === 1));
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; draft tests/mutants NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 55, pass: 55, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const original = readFileSync(source, 'utf8'), testBytes = readFileSync(test, 'utf8');
const mutationSpecs = [
  { id: 'M01', before: ' || completionStarted', after: '', occurrences: 1,
    expectedTest: 'caught completion reentry from descriptor trap cannot replace the captured operation' },
  { id: 'M02', before: '        assertPendingAfterInspection();', after: '', occurrences: 2,
    expectedTest: 'early activation inside input inspection is terminal even if the proxy catches it' },
  { id: 'M03', before: 'if (result !== undefined) fail(nonVoidResult);', after: 'if (false) fail(nonVoidResult);', occurrences: 1,
    expectedTest: 'every non-undefined result, including Promise and hostile thenable, fails without then access' },
  { id: 'M04', before: 'throw primary;', after: 'throw new Error("mutated primary");', occurrences: 4,
    expectedTest: 'throwing undefined/null/primitives/objects preserves exact primary rather than sentinel truthiness' },
  { id: 'M05', before: 'if (state === "USED") throw operationClosed;', after: 'if (state === "USED") state = "ACTIVATED";', occurrences: 1,
    expectedTest: 'valid completion/activation/run delivers the exact object once with genuine operation receiver' },
];
const mutants = [];
for (const spec of mutationSpecs) {
  assert.equal(original.split(spec.before).length - 1, spec.occurrences, spec.id);
  const mutated = original.replaceAll(spec.before, spec.after);
  assert.equal(testBytes.split("const source = readFileSync(path, 'utf8');").length, 2);
  const program = testBytes.replace("const source = readFileSync(path, 'utf8');", 'const source = ' + JSON.stringify(mutated) + ';')
    .replace('createRequire(import.meta.url)', "createRequire(process.cwd() + '/package.json')");
  const mutantArgs = ['--test-reporter=spec', '--input-type=module', '-e', program];
  const result = spawnSync(process.execPath, mutantArgs, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
  assert.equal(result.status, 1, spec.id + ': ' + result.stdout + result.stderr);
  assert.ok(result.stdout.includes('✖ ' + spec.expectedTest), spec.id + ': expected behavioral failure absent\n' + result.stdout + result.stderr);
  assert.match(result.stdout, /ℹ tests 21(?:\r?\n|$)/);
  mutants.push({ ...spec, sourceSha256: hash(mutated), testProgramSha256: hash(program),
    invocation: [process.execPath, ...mutantArgs.slice(0, -1), '<exact generated test program identified above>'],
    exitCode: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr });
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS isolated temporal state-machine drafting; all five deliberate mutants rejected',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status,
    signal: run.signal, stdout: run.stdout, stderr: run.stderr,
    tests: 55, targeted: 21, adjacent: 34, pass: 55, fail: 0, cancelled: 0, skipped: 0, todo: 0,
    temporalModelTracesWithinOneTargetedRecord: 12288 },
  mutants,
  limits: [
    'Twenty-one temporal records, including one 12,288-trace pure model comparison, plus 34 prior draft records; not 12,288 native tests.',
    'Mutants are evaluated in memory. The unchanged source typecheck is not a typecheck of each mutant; required executed behavioral tests fail.',
    'Research-only type import names the actual preceding draft. Final production R type edge and sole-importer/source graph remain to be generated/proved.',
    'Own-data-property completion validation, captured method/receiver and private completion-attempt latch are proposed implementation details, not new accepted public surface.',
    'Temporal does not authenticate provider source or invocation identity; actual owners and source/wiring must do so.',
    'Combined frame scenario uses private test-only route installation and target fixtures, not B0/configured/native/cleanup proof.',
    'No runtime edit, native run, full R/provider postimage, F18/shared digest, independent review or formal intended RED/GREEN.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), targeted: 21, adjacent: 34,
  deliberateMutantsRejected: 5, frozenRuntimeFiles: 345 }));
