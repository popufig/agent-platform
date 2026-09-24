import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const base=readFileSync(root+'.stage-05-pse-acquisition-provider-20260921.ts','utf8');
assert.equal(hash(base),'0f0a5acc6f41b985a42180c8818fb1f67d5c597542046aa02d3a77104c2a43f5');
assert.equal(hash(readFileSync(root+'.stage-05-structural-owner-draft-20260922-r2.ts')),'ada03098a6b7756084eee18708c950345fd1499da4e1adcee93d1f8ea1452a1b');
const text=base+'\n'+readFileSync(root+'.stage-05-structural-acquisition-body-20260922.ts','utf8'),path=root+'.stage-05-structural-acquisition-provider-20260922.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);
else{assert(!existsSync(path),'fresh source only');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});}
console.log(JSON.stringify({path,sha256:hash(text)}));
