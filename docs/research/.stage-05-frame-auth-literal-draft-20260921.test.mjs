import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-frame-auth-literal-draft-20260921.ts',source=readFileSync(path,'utf8'),old=readFileSync('docs/research/.stage-05-frame-literal-draft-20260920.ts','utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
async function load(text=source){return import('data:text/javascript;base64,'+Buffer.from(compile(text)).toString('base64'));}
const R=await load(),check=R.assertRegistryJointDatabaseSessionLifetimePairActiveV12,make=R.createRegistryJointDatabaseSessionLifetimePairV12;
test('Decision72 exact additive signature and strict complete-frame typecheck',()=>{
 assert(source.startsWith(old));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),fn=ast.statements.at(-1);assert(ts.isFunctionDeclaration(fn));
 assert.equal(fn.name.text,'assertRegistryJointDatabaseSessionLifetimePairActiveV12');assert.equal(fn.type.getText(ast),'void');
 assert.deepEqual(fn.parameters.map(p=>[p.name.getText(ast),p.type.getText(ast)]),[['lifetime','RegistryJointDatabaseSessionLifetimeV12'],['acceptor','RegistryJointDatabaseSessionLifetimeAcceptorV12']]);
 const calls=[],writes=[];function visit(n){if(ts.isCallExpression(n))calls.push(n.expression.getText(ast));if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.EqualsToken)writes.push(n);ts.forEachChild(n,visit);}visit(fn);
 assert.deepEqual(calls,['jointSessionLifetimeAcceptorRecordsV12.get','jointSessionLifetimeRecordsV12.get']);assert.deepEqual(writes,[]);
});
test('genuine active pair authenticates repeatedly and returns only undefined',()=>{
 const a=make();for(let i=0;i<10;i++)assert.equal(check(a.lifetime,a.acceptor),undefined);a.lifetime.assertJointSessionActive();a.acceptor.assertJointSessionLifetimeActive(a.lifetime);
});
test('both forged halves, forged single halves and primitive inputs reject',()=>{
 const a=make(),life=Object.freeze({assertJointSessionActive(){}}),acceptor=Object.freeze({assertJointSessionLifetimeActive(){}});
 for(const [l,r]of [[life,acceptor],[life,a.acceptor],[a.lifetime,acceptor],[null,null],[undefined,undefined],[1,1]])assert.throws(()=>check(l,r),TypeError);
 check(a.lifetime,a.acceptor);
});
test('proxy/copied/revoked genuine halves reject without traps or supplied method dispatch',()=>{
 const a=make();let traps=0;const handler={get(){traps++;throw Error('trap');},getPrototypeOf(){traps++;throw Error('trap');},ownKeys(){traps++;throw Error('trap');}};
 const revoked=Proxy.revocable(a.lifetime,handler);revoked.revoke();
 for(const [l,r]of [[new Proxy(a.lifetime,handler),a.acceptor],[a.lifetime,new Proxy(a.acceptor,handler)],[{...a.lifetime},a.acceptor],[a.lifetime,{...a.acceptor}],[revoked.proxy,a.acceptor]])assert.throws(()=>check(l,r),TypeError);
 const fake={get assertJointSessionActive(){traps++;throw Error('getter');}};assert.throws(()=>check(fake,a.acceptor));assert.equal(traps,0);
});
test('cross-pair active halves reject and do not consume either genuine pair',()=>{
 const a=make(),b=make();assert.throws(()=>check(a.lifetime,b.acceptor),TypeError);assert.throws(()=>check(b.lifetime,a.acceptor),TypeError);check(a.lifetime,a.acceptor);check(b.lifetime,b.acceptor);
});
test('invalidated genuine pair and fake acceptor cannot bypass irreversible state',()=>{
 const a=make();a.invalidator.invalidateJointSession();assert.throws(()=>check(a.lifetime,a.acceptor),/invalidated/);assert.throws(()=>check(a.lifetime,{assertJointSessionLifetimeActive(){}}),TypeError);
 assert.throws(()=>a.invalidator.invalidateJointSession(),/already invalidated/);assert.throws(()=>check(a.lifetime,a.acceptor),/invalidated/);
});
test('another independently evaluated R issuer is not this R module provenance',async()=>{
 const foreign=await load(source+'\n// independent diagnostic module\n'),a=foreign.createRegistryJointDatabaseSessionLifetimePairV12();assert.throws(()=>check(a.lifetime,a.acceptor),TypeError);
 foreign.assertRegistryJointDatabaseSessionLifetimePairActiveV12(a.lifetime,a.acceptor);
});
test('function receiver is not additional authority; exact arguments still decide',()=>{
 const a=make();assert.equal(Reflect.apply(check,{},[a.lifetime,a.acceptor]),undefined);assert.throws(()=>Reflect.apply(check,a.acceptor,[{},{}]),TypeError);
});
test('ordinary-consumer witness still checks expected pair separately from genuine ACTIVE',()=>{
 const expected=make(),other=make();let uses=0;
 function use(l,a){check(l,a);if(l!==expected.lifetime||a!==expected.acceptor)throw new TypeError('wrong expected pair');uses++;}
 check(other.lifetime,other.acceptor);assert.throws(()=>use(other.lifetime,other.acceptor),/expected pair/);assert.equal(uses,0);
 use(expected.lifetime,expected.acceptor);expected.invalidator.invalidateJointSession();assert.throws(()=>use(expected.lifetime,expected.acceptor),/invalidated/);assert.equal(uses,1);
});
test('omitted matching and ACTIVE checks are caught by executed negative-control mutants',async()=>{
 const wrongPair=await load(source.replace('expected === undefined || actual === undefined || actual !== expected','expected === undefined || actual === undefined'));
 let a=wrongPair.createRegistryJointDatabaseSessionLifetimePairV12(),b=wrongPair.createRegistryJointDatabaseSessionLifetimePairV12();
 assert.throws(()=>assert.throws(()=>wrongPair.assertRegistryJointDatabaseSessionLifetimePairActiveV12(a.lifetime,b.acceptor)),e=>e.code==='ERR_ASSERTION');
 const suffix=source.slice(old.length).replace('  if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime is invalidated");','');
 const noActive=await load(old+suffix);a=noActive.createRegistryJointDatabaseSessionLifetimePairV12();a.invalidator.invalidateJointSession();
 assert.throws(()=>assert.throws(()=>noActive.assertRegistryJointDatabaseSessionLifetimePairActiveV12(a.lifetime,a.acceptor)),e=>e.code==='ERR_ASSERTION');
});
