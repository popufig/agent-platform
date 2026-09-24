import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const old=readFileSync('skeleton/runtime/src/platform/service-principal-seed-v1.ts','utf8');
assert.equal(hash(old),'580f2fef7051c2f1fdf3f052548845c2099ca553e285e0f9ded51ab319c78b32');
let text=old.replace('"./control-plane-publication-kernel.ts"','"../../skeleton/runtime/src/platform/control-plane-publication-kernel.ts"');
const start=text.indexOf('  if (rows.length !== 1) {',text.indexOf('export function assertExactPlatformServicePrincipalSeed('));
const end=text.indexOf('\n}\n',start);assert(start>0&&end>start);
const decoder=text.slice(start,end);assert(decoder.endsWith('if (!equalBytes(storedBytes, expected.bytes)) throw seedMismatch();'));
text=text.slice(0,start)+'  assertCapturedServiceSeedRowsCandidate(rows,expected);'+text.slice(end);
text+='\n// Same-owner read-free extraction; the exact #50 assertion body is unchanged.\n'+
 'function assertCapturedServiceSeedRowsCandidate(rows: readonly unknown[],expected: CapturedSeedRecord): void {\n'+decoder+'\n}\n';
text+='\n'+readFileSync(root+'.stage-05-service-seed-owner-body-20260922.ts','utf8');
const path=root+'.stage-05-service-seed-owner-draft-20260922.ts';
const oldTests=readFileSync('skeleton/runtime/src/platform/service-principal-seed-v1.test.ts','utf8');
assert.equal(hash(oldTests),'53971c56f9295e22f20dc58bf711cdcc5bccf4fd5a7f961e73f7c8caf478041a');
let tests=oldTests.replaceAll('./service-principal-seed-v1.ts','./.stage-05-service-seed-owner-draft-20260922.ts')
 .replace('from "better-sqlite3"','from "../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js"');
for(const name of ['control-plane-publication-kernel.ts','control-plane-publication-catalog-v12.ts','service-principal-namespace-v12-schema.ts'])tests=tests.replaceAll('./'+name,'../../skeleton/runtime/src/platform/'+name);
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
tests='// Mechanical exact #50 test port against the successor owner; no added authority fixtures.\n'+ts.transpileModule(tests,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const testPath=root+'.stage-05-service-seed-inherited-20260922.test.mjs';
for(const [file,bytes]of [[path,text],[testPath,tests]]){
 if(process.argv.includes('--check')||existsSync(file))assert.equal(readFileSync(file,'utf8'),bytes);
 else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+file+'\n'+bytes.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
}
console.log(JSON.stringify({path,sha256:hash(text),inheritedTest:{path:testPath,sha256:hash(tests)}}));
