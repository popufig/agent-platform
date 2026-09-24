import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const prefix=readFileSync(root+'.stage-05-profile-acquisition-provider-20260922.ts','utf8');assert.equal(hash(prefix),'bd8246e6502708366391d07ec082b765cb6f6aa090165f623d99f2ede62a480a');
const text=prefix+'\n'+readFileSync(root+'.stage-05-a-acquisition-body-20260922.ts','utf8'),path=root+'.stage-05-a-acquisition-provider-20260922.ts';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const inheritedSource='skeleton/runtime/src/platform/canonical-final-v12-model-profile.test.ts',original=readFileSync(inheritedSource,'utf8');
const tests='// Mechanical original model codec/client-seam tests against the successor.\n'+ts.transpileModule(original.replaceAll('./canonical-final-v12-model-profile.ts','./.stage-05-model-origin-draft-20260922.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const inheritedPath=root+'.stage-05-model-origin-inherited-20260922.test.mjs';
for(const [file,bytes]of [[path,text],[inheritedPath,tests]]){
 if(process.argv.includes('--check')||existsSync(file))assert.equal(readFileSync(file,'utf8'),bytes);
 else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+file+'\n'+bytes.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
}
console.log(JSON.stringify({path,sha256:hash(text),inherited:{path:inheritedPath,sha256:hash(tests),source:inheritedSource,sourceSha256:hash(original)}}));
