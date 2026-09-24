// Preserve complete frozen fixture bodies; select positive flows and add read-only hooks.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const sources=[
  ['session-fleet-rotate-v12-drain.test.ts','91cdd992ca996291a297531118dc9b942f121c8d429f634245977b69f7332f39','Rotate','rawVariant',['whole-success','orphan-removed','restore-cleanup-after-abort']],
  ['session-fleet-down-v12-captured-terminal.test.ts','a282794633892ae009afcb7f8a51dd08ebe96b4b7f5d8dbb84e164a1955ae2f3','Down','variant',['restored-whole']],
];
const outputs=[];
for(const [name,hash,kind,variant,variants] of sources){
  const original=readFileSync('skeleton/runtime/src/platform/'+name,'utf8');
  assert.equal(createHash('sha256').update(original).digest('hex'),hash);
  let text=original.replaceAll('from "./','from "../../skeleton/runtime/src/platform/');
  const loop='for(const driver of ["node:sqlite","better-sqlite3"] as const)';assert.equal(text.split(loop).length,2);
  text=text.replace(loop,`export function register${kind}DiscoveryFixtures(){\n`+loop);
  text=text.replace(`for(const ${variant} of [`,`for(const ${variant} of ([`);
  const variantEnd=' as const)\n test(';assert.equal(text.split(variantEnd).length,2);
  text=text.replace(variantEnd,` as const).filter(${variant}=>${JSON.stringify(variants)}.includes(${variant})))\n test(`);
  const tail='   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}';
  assert.equal(text.split(tail).length,2);
  text=text.replace(tail,'     await checkCleanupDiscovery(t,h,driver,variant);\n'+tail);
  text=`// GENERATED complete frozen ${kind} fixture bodies with positive-flow filtering only.\nimport {checkCleanupDiscovery} from './.stage-05-b1-cleanup-discovery-checks-20260919.ts';\n`+text+'\n}\n';
  const path=`docs/research/.stage-05-b1-cleanup-${kind.toLowerCase()}-fixtures-20260919.ts`;
  if(process.argv.includes('--write')){
    assert(!existsSync(path),'refuse overwrite');
    const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
    const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:2000000});assert.equal(r.status,0,r.stderr+r.stdout);
  }
  assert.equal(readFileSync(path,'utf8'),text,'fixture replay');
  outputs.push({path,sha256:createHash('sha256').update(text).digest('hex'),variants});
}
console.log(JSON.stringify(outputs));
