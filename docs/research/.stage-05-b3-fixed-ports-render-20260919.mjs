// Reproduce frozen private test ports without copying or abbreviating parent DDL.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const source='skeleton/runtime/src/platform/session-transcript-action-v12-cross-driver.test.ts';
const original=readFileSync(source,'utf8');
assert.equal(createHash('sha256').update(original).digest('hex'),'73ef5cb9a77531120008917ac1119bea2da6d5063181a00172958ddb70677521');
const marker='for (const label of ["node:sqlite", "better-sqlite3"] as const) {';
assert.equal(original.split(marker).length,2);
const text='// GENERATED private test ports only; not a production provider or new authority.\n'
  +original.slice(0,original.indexOf(marker)).replace(/from "\.\/([^"]+)"/gu,(_all,p)=>`from "../../skeleton/runtime/src/platform/${p}"`)
  +'export {realDriver,actionStatements,item};\n';
const path='docs/research/.stage-05-b3-fixed-ports-20260919.ts';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:1000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact frozen private-port replay');
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex')}));
