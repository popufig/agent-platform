import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = 'docs/research/';
const target = root + '.stage-05-tool-history-draft-20260921.ts';
const rendered = readFileSync(root + '.stage-05-tool-history-body-20260921.txt', 'utf8') + '\n' +
  readFileSync(root + '.stage-05-message-body-contract-draft-20260920.ts', 'utf8');
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(target, 'utf8'), rendered); console.log('PASS exact generated tool history');
} else {
  assert.equal(existsSync(target), false, 'new draft only');
  execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + target + '\n' + rendered.trimEnd().split('\n').map(x => '+' + x).join('\n') + '\n*** End Patch']);
  console.log(target);
}
