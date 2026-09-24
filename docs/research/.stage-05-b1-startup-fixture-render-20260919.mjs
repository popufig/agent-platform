// Exact complete frozen ordinary-startup and capture-recovery positive test flows.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const sources=[
  ['session-lifecycle-v12-birth-authority.test.ts','Startup',['activation-complete','recovery-admit-repeat','replace-startup-recovery'],'64cb8f4a0e48e6d47f51444415baaf2524c049e72ebec1dcfdad0665b2ab1f13'],
  ['session-claim-purpose-v12-capture-recovery.test.ts','Capture',['recover-abort'],'8bf2a57d9743f0d1775afd1a78dbd5403a897d20b06fbfacb03b90b2167d85d0'],
];
const outputs=[];
for(const [name,kind,variants,expectedHash] of sources){
  const original=readFileSync('skeleton/runtime/src/platform/'+name,'utf8');
  const sourceHash=createHash('sha256').update(original).digest('hex');
  assert.equal(sourceHash,expectedHash);
  let text=original;
  if(kind==='Startup'){
    const marker='type OrdinaryStartupValueV12 =';assert.equal(text.split(marker).length,2);
    const imports=text.split('\n').filter(l=>l.startsWith('import ')).join('\n');
    text=imports+'\n'+text.slice(text.indexOf(marker));
    text=text.replace("for(const driver of ['node:sqlite','better-sqlite3'] as const){","export function registerStartupDiscoveryFixtures(){\nfor(const driver of ['node:sqlite','better-sqlite3'] as const){");
    text=text.replace('for(const variant of [','for(const variant of ([');
    const end=' as const)\n  test(';assert.equal(text.split(end).length,2);
    text=text.replace(end,` as const).filter(variant=>${JSON.stringify(variants)}.includes(variant)))\n  test(`);
    const tail="    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}";
    assert.equal(text.split(tail).length,2);text=text.replace(tail,'      await checkStartupDiscovery(t,h,driver,variant);\n'+tail);
  }else{
    const loop='for(const driver of ["node:sqlite","better-sqlite3"] as const)';assert.equal(text.split(loop).length,2);
    text=text.replace(loop,'export function registerCaptureDiscoveryFixtures(){\n'+loop);
    text=text.replace('for(const variant of [','for(const variant of ([');
    const end=' as const)\n test(';assert.equal(text.split(end).length,2);
    text=text.replace(end,` as const).filter(variant=>${JSON.stringify(variants)}.includes(variant)))\n test(`);
    const tail='   } finally {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}';
    assert.equal(text.split(tail).length,2);text=text.replace(tail,'     await checkStartupDiscovery(t,h,driver,variant);\n'+tail);
  }
  text=text.replaceAll('from "./','from "../../skeleton/runtime/src/platform/').replaceAll("from './","from '../../skeleton/runtime/src/platform/");
  text=`// GENERATED complete frozen ${kind} positive fixture flows.\nimport {checkStartupDiscovery} from './.stage-05-b1-startup-discovery-checks-20260919.ts';\n`+text+'\n}\n';
  const path=`docs/research/.stage-05-b1-startup-${kind.toLowerCase()}-fixtures-20260919.ts`;
  if(process.argv.includes('--write')){
    assert(!existsSync(path),'refuse overwrite');const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2000000});assert.equal(r.status,0,r.stderr+r.stdout);
  }
  assert.equal(readFileSync(path,'utf8'),text,'fixture replay');
  outputs.push({path,source:'skeleton/runtime/src/platform/'+name,sourceHash,sha256:createHash('sha256').update(text).digest('hex'),variants});
}
console.log(JSON.stringify(outputs));
