// Diagnostic of the proposed ordinary-owner call boundary, not production code.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-f04-literal-draft-20260920.ts';
const source=readFileSync(path,'utf8');
assert.equal(createHash('sha256').update(source).digest('hex'),'cfdd57dfb099dd5e27af9fb87d6012e2dbf56b1ea72487aa05832945ac55d854');
// This witness deliberately accesses the genuine source's private maps INSIDE
// an instrumented test module. It is not an accepted public export or an owner
// implementation, and cannot be copied into an ordinary owner's source.
const witness=`
export function testOnlyAssertExactPair(lifetime: object, acceptor: object): void {
 const a=jointSessionLifetimeAcceptorRecordsV12.get(acceptor);
 const l=jointSessionLifetimeRecordsV12.get(lifetime);
 if(a===undefined||l===undefined||a!==l)throw new TypeError('test witness: nongenuine pair');
 if(l.state!=='ACTIVE')throw new Error('test witness: invalidated');
}
`;
const js=ts.transpileModule(source+witness,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const api=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const mint=api.createRegistryJointDatabaseSessionLifetimePairV12;
function proposedDynamicConsumer(lifetime,acceptor,dispatch){
 acceptor.assertJointSessionLifetimeActive(lifetime);
 dispatch();
}
test('genuine same-pair dynamic call succeeds and real invalidation stops later dispatch',()=>{
 const p=mint();let calls=0;
 proposedDynamicConsumer(p.lifetime,p.acceptor,()=>calls++);assert.equal(calls,1);
 p.invalidator.invalidateJointSession();
 assert.throws(()=>proposedDynamicConsumer(p.lifetime,p.acceptor,()=>calls++),/invalidated/);assert.equal(calls,1);
});
test('genuine acceptor rejects counterfeit lifetime before the simulated continuation',()=>{
 const p=mint();let calls=0;
 assert.throws(()=>proposedDynamicConsumer(Object.freeze({assertJointSessionActive(){}}),p.acceptor,()=>calls++),TypeError);
 assert.equal(calls,0);
});
test('counterfeit acceptor accepts counterfeit pair at the proposed dynamic call site',()=>{
 let acceptCalls=0,dispatches=0;
 const lifetime=Object.freeze({assertJointSessionActive(){}});
 const acceptor=Object.freeze({assertJointSessionLifetimeActive(value){assert.equal(value,lifetime);acceptCalls++;}});
 proposedDynamicConsumer(lifetime,acceptor,()=>dispatches++);
 assert.equal(acceptCalls,1);assert.equal(dispatches,1);
 assert.throws(()=>api.testOnlyAssertExactPair(lifetime,acceptor),TypeError);
});
test('counterfeit acceptor bypasses an actual invalidated genuine lifetime if only the dynamic method is called',()=>{
 const p=mint();p.invalidator.invalidateJointSession();let calls=0;
 const fake=Object.freeze({assertJointSessionLifetimeActive(){}});
 proposedDynamicConsumer(p.lifetime,fake,()=>calls++);assert.equal(calls,1);
 assert.throws(()=>api.testOnlyAssertExactPair(p.lifetime,fake),TypeError);
 assert.throws(()=>api.testOnlyAssertExactPair(p.lifetime,p.acceptor),/invalidated/);
});
test('adding both supplied instance-method calls still does not authenticate two fakes',()=>{
 let calls=0;const lifetime=Object.freeze({assertJointSessionActive(){calls++;}});
 const acceptor=Object.freeze({assertJointSessionLifetimeActive(){calls++;}});
 lifetime.assertJointSessionActive();acceptor.assertJointSessionLifetimeActive(lifetime);assert.equal(calls,2);
 assert.throws(()=>api.testOnlyAssertExactPair(lifetime,acceptor),TypeError);
});
test('private-map witness rejects copied/proxied/swapped halves without invoking supplied code',()=>{
 const p=mint(),q=mint();let calls=0;
 const hostile=new Proxy(p.acceptor,{get(){calls++;throw Error('trap');}});
 const accessor={get assertJointSessionLifetimeActive(){calls++;throw Error('getter');}};
 for(const a of [{...p.acceptor},hostile,accessor,q.acceptor])assert.throws(()=>api.testOnlyAssertExactPair(p.lifetime,a),TypeError);
 for(const l of [{...p.lifetime},new Proxy(p.lifetime,{}),q.lifetime])assert.throws(()=>api.testOnlyAssertExactPair(l,p.acceptor),TypeError);
 assert.equal(calls,0);api.testOnlyAssertExactPair(p.lifetime,p.acceptor);api.testOnlyAssertExactPair(p.lifetime,p.acceptor);
});
test('a genuine static implementation can verify a receiver, but obtaining it is itself an authority/import obligation',()=>{
 const p=mint(),q=mint(),trusted=p.acceptor.assertJointSessionLifetimeActive;
 assert.doesNotThrow(()=>Reflect.apply(trusted,q.acceptor,[q.lifetime]));
 assert.throws(()=>Reflect.apply(trusted,{assertJointSessionLifetimeActive(){}},[q.lifetime]),TypeError);
 // The test can mint p. An ordinary production owner cannot import the pair
 // creator merely to obtain this function: the provider is its sole importer.
 assert.match(readFileSync('docs/research/final-v12-t1-r-configured-frame-seam-confirmation-packet.md','utf8'),/sole direct value importer of\n`createRegistryJointDatabaseSessionLifetimePairV12`/);
});
