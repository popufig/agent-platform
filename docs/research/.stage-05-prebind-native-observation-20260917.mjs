// Synthetic native receiver/property observations only, not production validation.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
assert.equal(process.versions.node,'24.15.0');
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
assert.equal(require('../../skeleton/runtime/node_modules/better-sqlite3/package.json').version,'13.0.3');
const sha=b=>createHash('sha256').update(b).digest('hex');
const n=new DatabaseSync(':memory:'),b=new Better(':memory:');
const nClosed=new DatabaseSync(':memory:'),bClosed=new Better(':memory:');nClosed.close();bClosed.close();
const nodeOpen=Object.getOwnPropertyDescriptor(n,'isOpen');
const betterOpen=Object.getOwnPropertyDescriptor(b,'open');
const betterReadonly=Object.getOwnPropertyDescriptor(b,'readonly');
const shapes=[['node-open',n],['better-open',b],['node-closed',nClosed],['better-closed',bClosed],['node-proxy',new Proxy(n,{})],['better-proxy',new Proxy(b,{})],['node-prototype-lookalike',Object.create(Object.getPrototypeOf(n))],['better-prototype-lookalike',Object.create(Object.getPrototypeOf(b))],['plain-state-lookalike',{isOpen:true,open:true,readonly:true,isTransaction:false,inTransaction:false}]];
function observe(fn){try{const value=fn();return {returned:true,value:value===undefined?'UNDEFINED':value};}catch(e){return {returned:false,errorName:e.name,errorCode:e.code??null,message:e.message};}}
const rows=shapes.map(([name,value])=>({name,nodeIntrinsicLocation:observe(()=>Reflect.apply(DatabaseSync.prototype.location,value,['main'])),nodeCapturedOpenGetter:nodeOpen.get?observe(()=>Reflect.apply(nodeOpen.get,value,[])):{notGetter:true},betterCapturedOpenGetter:betterOpen.get?observe(()=>Reflect.apply(betterOpen.get,value,[])):{notGetter:true},betterCapturedReadonlyGetter:betterReadonly.get?observe(()=>Reflect.apply(betterReadonly.get,value,[])):{notGetter:true}}));
const output={status:'OBSERVATIONS ONLY; no F07/F18 selection or production role gate',node:process.versions.node,better:require('../../skeleton/runtime/node_modules/better-sqlite3/package.json').version,createdAt:new Date().toISOString(),source:{path:'docs/research/.stage-05-prebind-native-observation-20260917.mjs',sha256:sha(readFileSync(new URL(import.meta.url)))},nodeOwnProperties:Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(n)).map(([k,d])=>[k,{getter:!!d.get,valueType:typeof d.value,configurable:d.configurable,enumerable:d.enumerable}])),nodeReadonlyOwnProperty:Object.hasOwn(n,'readonly'),rows,limits:['In-memory synthetic connections, not existing-only production openers or readonly/query-only admission.','A copied property or instanceof is not authenticated native policy.','Captured per-instance getters may close over their original instance; successful alien receiver must not be called receiver provenance.','No R/F04 bind, owner statement, transaction, shared snapshot, lifecycle, source closure or intended RED is executed.','No promise of future same-process mixed-driver writer exclusion.']};
n.close();b.close();
const p='docs/research/stage-05-prebind-native-observation-20260917.json';assert.equal(existsSync(p),false);
const s=JSON.stringify(output,null,2)+'\n';const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+p+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:p,sha256:sha(readFileSync(p)),...output},null,2));
