// Append-only isolated draft receipt. Never a formal Stage5 implementation gate.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-frame-draft-evidence-20260920.mjs';
const source = root + '.stage-05-frame-literal-draft-20260920.ts';
const test = root + '.stage-05-frame-literal-draft-20260920.test.mjs';
const adjacent = root + '.stage-05-f04-literal-draft-20260920.test.mjs';
const checker = root + '.stage-05-f04-draft-evidence-20260920.mjs';
const receipt = root + 'stage-05-frame-draft-evidence-20260920.json';
const hash = value => createHash('sha256').update(value).digest('hex');
const sha = path => hash(readFileSync(path));
const parents = [
  ['final-v12-t1-r-configured-frame-seam-confirmation-packet.md', '948e467c554540a09e62da81a563cb002f5dda171db3a7da742d0d45286bf08d'],
  ['final-v12-r-invocation-joint-session-fence-topology-confirmation-packet.md', '45cf8d83fdf70ab9b8b925d219d39ef8da8807bec972ad989eae7aa8b29665f8'],
  ['final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md', '99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e'],
];
for (const [path, expected] of parents) assert.equal(sha(root + path), expected);
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const inputs = [self, source, test, adjacent, checker, ...parents.map(([path]) => root + path)]
  .map(path => ({ path, sha256: sha(path) }));
const preRepair = readFileSync(source, 'utf8').replaceAll('if (record.stage === "COMMANDING") record.stage = "COMMAND_FAILED";',
  'record.stage = "COMMAND_FAILED";').replaceAll('if (record.stage === "COMMANDING") record.stage = "COMMAND_RECORDED";',
  'record.stage = "COMMAND_RECORDED";');
assert.equal(hash(preRepair), '2914917f04ba1334e9dc659092742cb5cde4a706ba193c262031d5bd48e0da90');
if (process.argv.includes('--check')) {
  const report = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(report.inputs, inputs);
  assert.deepEqual(report.before, before); assert.deepEqual(report.after, before);
  assert.equal(report.run.exitCode, 0); assert.equal(report.run.tests, 34);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; draft tests NOT rerun',
    frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'receipt is append-only');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 34, pass: 34, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\\n)ℹ ' + key + ' ' + count + '(?:\\r?\\n|$)'));
}
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS isolated F04/frame/A0 draft checks; not full B0, R generation, review or formal Stage5 gate',
  inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status,
    signal: run.signal, stdout: run.stdout, stderr: run.stderr,
    tests: 34, targeted: 22, adjacent: 12, pass: 34, fail: 0, cancelled: 0, skipped: 0, todo: 0 },
  priorAttempt: { tests: 22, pass: 21, fail: 1,
    sourceSha256: hash(preRepair), testSha256: 'f033da41380844d988dbb4282556daac71033cf7d910f14d5c1a700223ffe444',
    cause: 'Test-only reentrant target retired COMMANDING; subsequent command completion overwrote RETIRED with COMMAND_RECORDED.',
    correction: 'All four writers update completion/failure only while COMMANDING; RETIRED is irreversible.',
    preimageRecoverableByRemovingEightGuards: true,
    isFormalIntendedRed: false, priorAttemptIsNotIncludedInRecordedCount: true },
  limits: [
    'Test-only in-memory fixture installs private route records; no B0 public factory, native/raw provenance or first-pair source proof.',
    'Private final binding helper requires eventual caller to finish all #68 raw/construction checks before entry.',
    'Target and target acceptor are explicit tests, not the configured provider or proof of its ownership/class/cleanup.',
    'Retirement-fault test injects one throw into emitted code in memory; source has no production hook or reporting callback.',
    'Reentrant target is intentionally outside callback-free configured source contract; it tests terminal-state robustness, not a production exploit.',
    'No database/driver coverage, temporal implementation, complete R generation, shared/F18 hash, independent review or formal RED/GREEN.',
    'Research source embeds unchanged prior F04 draft for isolation; final sole implementation owner remains the accepted R API.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), targeted: 22, adjacent: 12, frozenRuntimeFiles: 345 }));
