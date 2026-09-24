import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync,existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
function pinned(name,expected){const s=readFileSync(root+name,'utf8');assert.equal(hash(s),expected);return s;}
let owner=pinned('.stage-05-pse-owner-lifetime-draft-20260921.ts','e08212a1bd1c1e2b2c70d5c57288b31befbe21835ea7b7a78a72ab1b48e79b41');
for(const declaration of ['interface CompletedPSEIntrinsicRoleCandidate','interface CompletedPSEIntrinsicFactoryCandidate','function createCompletedPSEIntrinsicFactoryCandidate']){
 assert.equal(owner.split(declaration).length,2,declaration);owner=owner.replace(declaration,'export '+declaration);
}
const prefix=pinned('.stage-05-native-prefix-draft-20260921.ts','11bee4daef948b2c762d4e6f162752ca9d16a37ea628830afa60fa415c8f9f23');
const outcome=pinned('.stage-05-mechanical-outcome-draft-20260921.ts','c963bbb237700b54cacd1c7ec775fe48ce55b93984e48426501b0d670b4bd96d');
const provider=prefix+'\n'+outcome+'\n'+readFileSync(root+'.stage-05-pse-acquisition-body-20260921.ts','utf8');
const outputs=[['.stage-05-pse-acquisition-owner-20260921.ts',owner],['.stage-05-pse-acquisition-provider-20260921.ts',provider]];
for(const [name,text]of outputs){const path=root+name;if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text);else{assert(!existsSync(path),'new generation only');execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});}}
console.log(JSON.stringify(outputs.map(([name,s])=>({path:root+name,sha256:hash(s)}))));
