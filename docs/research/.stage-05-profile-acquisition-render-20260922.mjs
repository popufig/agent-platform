import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const base=readFileSync(root+'.stage-05-service-seed-acquisition-provider-20260922.ts','utf8');assert.equal(hash(base),'077e5022e0c15e624f37ba2fee04819cd91fc00dad4cc012a693588ee3d97cfb');
assert.equal(hash(readFileSync(root+'.stage-05-profile-owner-draft-20260922.ts')),'0289c4ddca62b560872a7f5eeb756b969123102b9e7fba6e657cd9b0d9021d75');
const text=base+'\n'+readFileSync(root+'.stage-05-profile-acquisition-body-20260922.ts','utf8'),path=root+'.stage-05-profile-acquisition-provider-20260922.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);
else{assert(!existsSync(path),'fresh source only');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});}
console.log(JSON.stringify({path,sha256:hash(text)}));
