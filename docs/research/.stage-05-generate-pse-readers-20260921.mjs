// Isolated minimum-reader generation; no production path or complete PSE role.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',prefix='.stage-05-pse-readers-',tail='-20260921.ts';
const receipt=JSON.parse(readFileSync(root+'stage-05-content-modules-evidence-20260921.json','utf8'));
const base={};for(const name of ['api','codec','b2','b3','join']){
 const path=root+'.stage-05-content-modules-'+name+tail,b=readFileSync(path);
 assert.equal(createHash('sha256').update(b).digest('hex'),receipt.moduleHashes.find(x=>x.path===path).sha256);
 base[name]=b.toString().replaceAll('.stage-05-content-modules-',prefix);
}
const spec=n=>'./'+prefix+n+tail;
base.api+=`
// Separate PSE family: source-only issuer is PSE's own authenticated method.
declare const pseRecipientBrand:unique symbol;
export interface PSEScopeRecipientCandidate { readonly [pseRecipientBrand]:true }
const pseScopeRecipients=new WeakMap<PSEScopeRecipientCandidate,ContentOperationRecordCandidate>();
export function issuePSEScopeRecipientCandidate(operation:ContentOperationCandidate):PSEScopeRecipientCandidate {
 const record=requireContentOperationCandidate(operation),token=Object.freeze(Object.create(null)) as PSEScopeRecipientCandidate;
 pseScopeRecipients.set(token,record);return token;
}
export function assertPSEScopeRecipientCandidate(recipient:PSEScopeRecipientCandidate,expected:ContentOperationCandidate):void {
 const record=requireContentOperationCandidate(expected);
 if(pseScopeRecipients.get(recipient)!==record)throw new TypeError('PSE scope recipient operation');
}
`;
const scopes=`// Pure owned-scope representation, not a database/provenance authority.
import { types } from 'node:util';
export interface SessionScopeCandidate { readonly orgId:string;readonly agentId:string;readonly sessionId:string }
function bad():never{throw new TypeError('invalid owned Session scope collection');}
export function captureSessionScopesCandidate(input:readonly SessionScopeCandidate[]):readonly SessionScopeCandidate[]{
 if(types.isProxy(input)||!Array.isArray(input)||Object.getPrototypeOf(input)!==Array.prototype)bad();
 const length=Object.getOwnPropertyDescriptor(input,'length')?.value;
 if(!Number.isSafeInteger(length)||length<0||Reflect.ownKeys(input).length!==length+1)bad();
 const result:SessionScopeCandidate[]=[];
 for(let i=0;i<length;i++){
  const d=Object.getOwnPropertyDescriptor(input,String(i));if(!d||!('value'in d))bad();const source=d.value;
  if(typeof source!=='object'||source===null||types.isProxy(source)||
    ![Object.prototype,null].includes(Object.getPrototypeOf(source)))bad();
  const keys=Reflect.ownKeys(source);if(keys.length!==3||!['orgId','agentId','sessionId'].every(k=>keys.includes(k)))bad();
  const values:string[]=[];
  for(const k of ['orgId','agentId','sessionId']){
   const f=Object.getOwnPropertyDescriptor(source,k);if(!f||!('value'in f))bad();const s=f.value;
   if(typeof s!=='string'||s.length===0||s.includes('\\0')||Buffer.byteLength(s)>1024||/[\\uD800-\\uDFFF]/u.test(s))bad();values.push(s);
  }
  result.push(Object.freeze({orgId:values[0]!,agentId:values[1]!,sessionId:values[2]!}));
 }
 result.sort(compareSessionScopeCandidate);
 for(let i=1;i<result.length;i++)if(compareSessionScopeCandidate(result[i-1]!,result[i]!)===0)bad();
 return Object.freeze(result);
}
export function compareSessionScopeCandidate(a:SessionScopeCandidate,b:SessionScopeCandidate):number {
 return Buffer.compare(Buffer.from(a.orgId),Buffer.from(b.orgId))||Buffer.compare(Buffer.from(a.agentId),Buffer.from(b.agentId))||Buffer.compare(Buffer.from(a.sessionId),Buffer.from(b.sessionId));
}
`;
for(const name of ['b2','b3']){
 const N=name.toUpperCase();
 base[name]=base[name].replace('assertContentOperationCandidate, assertContentRecipientCandidate','assertContentOperationCandidate, assertContentRecipientCandidate, assertPSEScopeRecipientCandidate')
  .replace('ContentOperationCandidate, ContentRecipientCandidate','ContentOperationCandidate, ContentRecipientCandidate, PSEScopeRecipientCandidate')
  .replace('declare const roleBrand:',`import { captureSessionScopesCandidate } from '${spec('scopes')}';\nimport type { SessionScopeCandidate } from '${spec('scopes')}';\ndeclare const roleBrand:`)
  .replace('content:OpaqueContentCandidateV1;','content:OpaqueContentCandidateV1; pseScopes:readonly SessionScopeCandidate[];')
  .replace(name==='b2'?'digestBytes:unknown):B2ContentEvidenceCandidate':'bytes:unknown):B3ContentEvidenceCandidate',name==='b2'?'digestBytes:unknown,pseScopes:readonly SessionScopeCandidate[]):B2ContentEvidenceCandidate':'bytes:unknown,pseScopes:readonly SessionScopeCandidate[]):B3ContentEvidenceCandidate')
  .replace('assertContentOperationCandidate(owner.operation);\n   const token=',`const capturedScopes=captureSessionScopesCandidate(pseScopes);
   if(!capturedScopes.some(s=>s.orgId===own.orgId&&s.agentId===own.agentId&&s.sessionId===own.sessionId))throw new TypeError('${name} content scope omitted');
   assertContentOperationCandidate(owner.operation);
   const token=`)
  .replace('Object.freeze({role,owner,scope:own,content})','Object.freeze({role,owner,scope:own,content,pseScopes:capturedScopes})');
 base[name]+=`
export function read${N}ScopesForPSECandidate(role:${N}ContentRoleCandidate,token:${N}ContentEvidenceCandidate,recipient:PSEScopeRecipientCandidate):readonly SessionScopeCandidate[]{
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('${name} PSE evidence owner/factory');
 assertPSEScopeRecipientCandidate(recipient,owner.operation);return item.pseScopes;
}
`;
}
const b1=`// B1 minimum-scope issuer experiment; no B1 semantic verdict or R projection.
import { assertContentOperationCandidate,assertPSEScopeRecipientCandidate } from '${spec('api')}';
import type { ContentOperationCandidate,PSEScopeRecipientCandidate } from '${spec('api')}';
import { captureSessionScopesCandidate } from '${spec('scopes')}';
import type { SessionScopeCandidate } from '${spec('scopes')}';
declare const roleBrand:unique symbol,evidenceBrand:unique symbol;
export interface B1ScopeRoleCandidate {readonly [roleBrand]:true}
export interface B1ScopeEvidenceCandidate {readonly [evidenceBrand]:true}
interface RoleRecord {readonly operation:ContentOperationCandidate;readonly factory:ReturnType<typeof createB1ScopeFactoryCandidate>}
const roles=new WeakMap<B1ScopeRoleCandidate,RoleRecord>();
const evidence=new WeakMap<B1ScopeEvidenceCandidate,Readonly<{role:B1ScopeRoleCandidate;owner:RoleRecord;scopes:readonly SessionScopeCandidate[]}>>();
function requireRole(role:B1ScopeRoleCandidate):RoleRecord {
 const r=roles.get(role);if(!r)throw new TypeError('B1 scope role');assertContentOperationCandidate(r.operation);return r;
}
export function createB1ScopeFactoryCandidate(){
 const factory=Object.freeze({
  create(operation:ContentOperationCandidate):B1ScopeRoleCandidate {
   if(this!==factory)throw new TypeError('B1 factory receiver');assertContentOperationCandidate(operation);
   const role=Object.freeze(Object.create(null)) as B1ScopeRoleCandidate;roles.set(role,Object.freeze({operation,factory}));return role;
  },
  assert(role:B1ScopeRoleCandidate,operation:ContentOperationCandidate):void {
   if(this!==factory)throw new TypeError('B1 factory receiver');const r=requireRole(role);
   if(r.factory!==factory||r.operation!==operation)throw new TypeError('B1 expected factory/operation');
  },
  issue(role:B1ScopeRoleCandidate,scopes:readonly SessionScopeCandidate[]):B1ScopeEvidenceCandidate {
   if(this!==factory)throw new TypeError('B1 factory receiver');const owner=requireRole(role);
   if(owner.factory!==factory)throw new TypeError('B1 issuer factory');const captured=captureSessionScopesCandidate(scopes);
   assertContentOperationCandidate(owner.operation);const token=Object.freeze(Object.create(null)) as B1ScopeEvidenceCandidate;
   evidence.set(token,Object.freeze({role,owner,scopes:captured}));return token;
  },
 });return factory;
}
export function readB1ScopesForPSECandidate(role:B1ScopeRoleCandidate,token:B1ScopeEvidenceCandidate,recipient:PSEScopeRecipientCandidate):readonly SessionScopeCandidate[]{
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('B1 PSE evidence owner/factory');
 assertPSEScopeRecipientCandidate(recipient,owner.operation);return item.scopes;
}
`;
const pse=`// PSE-private selection body only: NOT a completed/ACTIVE PSE verifier.
import { issuePSEScopeRecipientCandidate } from '${spec('api')}';
import type { ContentOperationCandidate } from '${spec('api')}';
import { readB1ScopesForPSECandidate } from '${spec('b1')}';
import type { B1ScopeRoleCandidate,B1ScopeEvidenceCandidate } from '${spec('b1')}';
import { readB2ScopesForPSECandidate } from '${spec('b2')}';
import type { B2ContentRoleCandidate,B2ContentEvidenceCandidate } from '${spec('b2')}';
import { readB3ScopesForPSECandidate } from '${spec('b3')}';
import type { B3ContentRoleCandidate,B3ContentEvidenceCandidate } from '${spec('b3')}';
import { compareSessionScopeCandidate } from '${spec('scopes')}';
import type { SessionScopeCandidate } from '${spec('scopes')}';
function selectPSEScopesCandidate(operation:ContentOperationCandidate,
 b1Role:B1ScopeRoleCandidate,b1Evidence:B1ScopeEvidenceCandidate,
 b2Role:B2ContentRoleCandidate,b2Evidence:B2ContentEvidenceCandidate,
 b3Role:B3ContentRoleCandidate,b3Evidence:B3ContentEvidenceCandidate):readonly SessionScopeCandidate[]{
 const recipient=issuePSEScopeRecipientCandidate(operation);
 // All three distinct producer identities authenticate before union/dedup.
 const one=readB1ScopesForPSECandidate(b1Role,b1Evidence,recipient);
 const two=readB2ScopesForPSECandidate(b2Role,b2Evidence,recipient);
 const three=readB3ScopesForPSECandidate(b3Role,b3Evidence,recipient);
 const merged=[...one,...two,...three].sort(compareSessionScopeCandidate);
 const scopes:SessionScopeCandidate[]=[];
 for(const scope of merged)if(scopes.length===0||compareSessionScopeCandidate(scopes[scopes.length-1]!,scope)!==0)scopes.push(scope);
 return Object.freeze(scopes);
}
`;
const files={...base,scopes,b1,pse};let patch='*** Begin Patch\n';
for(const [name,source]of Object.entries(files)){
 const path=root+prefix+name+tail;if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),source);
 else{assert(!existsSync(path),'append-only research sources');patch+='*** Add File: '+path+'\n'+source.trimEnd().split('\n').map(x=>'+'+x).join('\n')+'\n';}
}
if(!process.argv.includes('--check'))execFileSync('apply_patch',[patch+'*** End Patch']);
console.log('PASS exact eight PSE reader research modules; no production PSE verifier');
