import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root = 'docs/research/';
const inputs = [
  ['.stage-05-frame-literal-draft-20260920.ts','aa3842c4f85690918299c5634dc0d4ec844eef4693be9421878247658c70cb87'],
  ['.stage-05-request-codec-draft-20260920.ts','ae30760a4f35627d5a7efad3641face603c41a9780e9f99ca8ed39ccb9b9eaea'],
];
const parts = inputs.map(([path, hash]) => {
  const bytes=readFileSync(root+path);assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);return bytes.toString();
});
const path = root + '.stage-05-content-authority-draft-20260921.ts';
const text = parts.join('\n') + '\n' + readFileSync(root+'.stage-05-content-authority-body-20260921.txt','utf8');
if(process.argv.includes('--check')) assert.equal(readFileSync(path,'utf8'),text);
else {
  assert(!existsSync(path),'never overwrite frozen draft');
  execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch']);
}
console.log('PASS exact content-authority research assembly');
