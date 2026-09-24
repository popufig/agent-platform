import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const base=readFileSync(root+'.stage-05-structural-acquisition-provider-20260922.ts','utf8');
assert.equal(hash(base),'f88298d40bbeddab471f29b36626dd900b1a07c3688c5e69d8de2aa745920706');
assert.equal(hash(readFileSync(root+'.stage-05-service-seed-owner-draft-20260922.ts')),'ad112c0e4476c2220050d102e97fe9a5f42c3fd292d9f20b83373b828a9d937c');
const text=base+'\n'+readFileSync(root+'.stage-05-service-seed-acquisition-body-20260922.ts','utf8'),path=root+'.stage-05-service-seed-acquisition-provider-20260922.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);
else{assert(!existsSync(path),'fresh source only');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});}
console.log(JSON.stringify({path,sha256:hash(text)}));
