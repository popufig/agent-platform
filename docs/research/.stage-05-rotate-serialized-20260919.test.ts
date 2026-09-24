import test from 'node:test';
import assert from 'node:assert/strict';
import {registerRotateDiscoveryFixtures} from './.stage-05-rotate-serialized-rotate-fixtures-20260919.ts';
import {checkRotateSerialized} from './.stage-05-rotate-serialized-checks-20260919.ts';
import {requestLocators,terminalLocators} from './.stage-05-rotate-serialized-locators-20260919.mjs';
import {createFleetRotateGraphForTestV12} from '../../skeleton/runtime/src/platform/session-fleet-rotate-v12-test-support.ts';
registerRotateDiscoveryFixtures();
for(const driver of ['node:sqlite','better-sqlite3'] as const)test(driver+': pending ROTATE has independent request and absent terminal',async t=>{
  const h=await createFleetRotateGraphForTestV12(t,driver);try{await checkRotateSerialized(t,h);}finally{h.db.close();}
});
test('native source protocol and ambiguous representation remain distinct',()=>{
  let traps=0;const p=new Proxy(new Uint8Array([123,125]),{get(){traps++;throw new Error('unexpected trap');}});
  assert.throws(()=>requestLocators(p),TypeError);assert.equal(traps,0);
  for(const b of [Buffer.alloc(0),Buffer.from([0xff]),Buffer.from('{}'),Buffer.from('{"payload":null}')])assert.equal(requestLocators(b).representation,'MALFORMED_SOURCE');
  assert.equal(terminalLocators(null).representation,'ABSENT');assert.equal(terminalLocators(Buffer.from('null')).representation,'MALFORMED_SOURCE');
});
test('decoder execution failure preserves its exact identity instead of becoming missing data',async()=>{
  const parse=JSON.parse,failure=new Error('injected unexpected parser execution fault');
  let isolated:any;
  try{JSON.parse=()=>{throw failure;};isolated=await import('./.stage-05-rotate-serialized-locators-20260919.mjs?unexpected-parser-fault');}
  finally{JSON.parse=parse;}
  assert.throws(()=>isolated.requestLocators(Buffer.from('{}')),(error:unknown)=>error===failure);
  assert.throws(()=>isolated.terminalLocators(Buffer.from('{}')),(error:unknown)=>error===failure);
});
