import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root='docs/research/', hash=b=>createHash('sha256').update(b).digest('hex');
const intrinsic=readFileSync(root+'.stage-05-pse-intrinsic-draft-20260921.ts','utf8');
assert.equal(hash(intrinsic),'2c8f236390faa62ac172d31fd037937e44734d7bd2fa44819a85ce484496f437');
assert.equal(hash(readFileSync(root+'.stage-05-frame-auth-literal-draft-20260921.ts')),'fe1f347dd95055667353523766fdc5f31f95485c4791415907a61057ee20d940');
const body=readFileSync(root+'.stage-05-pse-owner-lifetime-body-20260921.ts','utf8');
const text=intrinsic+'\n'+body, path=root+'.stage-05-pse-owner-lifetime-draft-20260921.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);
else {assert(!existsSync(path),'new generation only');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});}
console.log(JSON.stringify({path,sha256:hash(text)}));
