import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root = 'docs/research/';
const self = root + '.stage-05-tool-history-evidence-20260921.mjs';
const source = root + '.stage-05-tool-history-draft-20260921.ts';
const test = root + '.stage-05-tool-history-draft-20260921.test.mjs';
const checker = root + '.stage-05-request-codec-evidence-20260920.mjs';
const receipt = root + 'stage-05-tool-history-evidence-20260921.json';
const previousReceipt = root + 'stage-05-request-codec-evidence-20260920.json';
const hash = b => createHash('sha256').update(b).digest('hex');
const sha = p => hash(readFileSync(p));
assert.equal(sha(previousReceipt), '84fd07ea9b9c1afc22de0adee8ba92a7da3e5bed2d0452036bcc2963e8aa9c0b');
const adjacent = JSON.parse(readFileSync(previousReceipt, 'utf8')).run.command.filter(p => p.endsWith('.test.mjs'));
assert(adjacent.every(p => p.startsWith(root + '.stage-05-')));
const preserve = () => JSON.parse(execFileSync(process.execPath, [checker, '--check'], { encoding: 'utf8' }));
const before = preserve();
const paths = [self, source, test, checker, previousReceipt, ...adjacent,
  root + '.stage-05-tool-history-body-20260921.txt', root + '.stage-05-generate-tool-history-20260921.mjs',
  root + '.stage-05-message-body-contract-draft-20260920.ts', root + '.stage-05-historical-reference-r-draft-20260920.ts',
  'docs/specs/route-turn-authority.md', 'docs/decisions.md',
  'skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts'];
const inputs = paths.map(path => ({ path, sha256: sha(path) }));
if (process.argv.includes('--check')) {
  const r = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.deepEqual(r.inputs, inputs); assert.deepEqual(r.before, before); assert.deepEqual(r.after, before);
  assert.equal(r.run.exitCode, 0); assert.equal(r.run.tests, 345);
  console.log(JSON.stringify({ status: 'PASS hashes/preservation; tool-history tests NOT rerun', frozenRuntimeFiles: 345, sha256: sha(receipt) }));
  process.exit(0);
}
assert.equal(existsSync(receipt), false, 'append-only receipt');
const args = ['--import', './skeleton/runtime/node_modules/tsx/dist/loader.mjs', '--test', '--test-reporter=spec', test, ...adjacent];
const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 5_000_000 });
assert.equal(run.status, 0, run.stdout + run.stderr);
for (const [key, count] of Object.entries({ tests: 345, pass: 345, fail: 0, cancelled: 0, skipped: 0, todo: 0 })) {
  assert.match(run.stdout, new RegExp('(?:^|\n)ℹ ' + key + ' ' + count + '(?:\r?\n|$)'));
}
assert.deepEqual(paths.map(path => ({ path, sha256: sha(path) })), inputs);
const after = preserve(); assert.deepEqual(after, before);
const report = {
  status: 'PASS candidate B3 tool-call earlier-visible condition; NOT unique dispatch attribution or complete Stage5',
  recordedAt: new Date().toISOString(), inputs, before, after,
  run: { node: process.version, command: [process.execPath, ...args], exitCode: run.status, signal: run.signal,
    stdout: run.stdout, stderr: run.stderr, tests: 345, targeted: 17, adjacent: 328,
    pass: 345, fail: 0, cancelled: 0, skipped: 0, todo: 0, omissionMutantsWithinOneRecord: 5, differentialCasesWithinOneRecord: 288 },
  operands: { owner: 4, localMessage: 10, localBodyBound: 5, mergedExistingRCondition: 6, newRFields: 0 },
  limits: [
    'Complete exact native/RAW1/codec/Action/producer/source selection is required; owned decoded message fixtures do not establish those prerequisites or genuine evidence.',
    'Predicate establishes existence of an earlier-visible assistant call with exact id/name. It does not establish unique dispatch attribution, exactly-once effects, latest-call selection or global call-id uniqueness.',
    'Earlier own source uses the historical sequence even when now ABORTED; foreign source requires COMMITTED and a base-visible publication. No terminal row is rewritten.',
    'Alternative matching calls contribute their minimum required publication; distinct results and typed references conjoin by maximum lower bound. Complete candidate enumeration cannot be inferred from a partial input list.',
    'The initial interactive run passed 16/17 because removing only visibility selection still left null-publication rejection. The corrected mutant removes missing-match refusal, without altering production candidate source. Not formal RED.',
    '288 abstract cases and frozen-codec/R composition are not native valid platform histories. Empty result-set bound zero is not a complete Turn proof.',
    'Authenticated owner/recipient/F04 binding, complete F15/F16/F18/source packet, external review and formal runtime gates remain. Runtime345/repository pins unchanged; Stage5 incomplete.',
  ],
};
const rendered = JSON.stringify(report, null, 2) + '\n';
execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + receipt + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
console.log(JSON.stringify({ path: receipt, sha256: hash(rendered), sourceSha256: sha(source), targeted: 17, adjacent: 328, frozenRuntimeFiles: 345 }));
