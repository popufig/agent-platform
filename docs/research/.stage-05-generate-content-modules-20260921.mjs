// Research modules only. These are NOT proposed production F18 path coordinates.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',prefix='.stage-05-content-modules-',date='-20260921.ts';
function frozen(path,hash){const b=readFileSync(root+path);assert.equal(createHash('sha256').update(b).digest('hex'),hash);return b.toString();}
const frame=frozen('.stage-05-frame-literal-draft-20260920.ts','aa3842c4f85690918299c5634dc0d4ec844eef4693be9421878247658c70cb87');
const codec=frozen('.stage-05-request-codec-draft-20260920.ts','ae30760a4f35627d5a7efad3641face603c41a9780e9f99ca8ed39ccb9b9eaea');
const spec=name=>'./'+prefix+name+date;
const api=frame+`
// Candidate upstream R authority cut; private frame binding is still B0-owned.
declare const contentOperationBrand: unique symbol, contentRecipientBrand: unique symbol;
export interface ContentOperationCandidate { readonly [contentOperationBrand]: true }
export interface ContentRecipientCandidate { readonly [contentRecipientBrand]: true }
export interface ContentOperationContextCandidate {
 readonly invocation: RegistryAdminPolicyUnknownCommitInvocationV12;
 readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
 readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
}
interface ContentOperationRecordCandidate { readonly context: ContentOperationContextCandidate }
const contentOperations = new WeakMap<ContentOperationCandidate,ContentOperationRecordCandidate>();
const contentRecipients = new WeakMap<ContentRecipientCandidate,ContentOperationRecordCandidate>();
const contentOperationInvocations = new WeakMap<RegistryAdminPolicyUnknownCommitInvocationV12,ContentOperationRecordCandidate>();
function requireContentOperationCandidate(operation: ContentOperationCandidate): ContentOperationRecordCandidate {
 const r=contentOperations.get(operation);
 if(!r || contentOperationInvocations.get(r.context.invocation)!==r) throw new TypeError('content operation identity');
 requireContentOperationContextCandidate(r.context); return r;
}
function requireContentOperationContextCandidate(context: ContentOperationContextCandidate): void {
 const session=jointSessionLifetimeRecordsV12.get(context.lifetime);
 if(!session || jointSessionLifetimeAcceptorRecordsV12.get(context.acceptor)!==session ||
    frameInvocationBindingsV12.get(context.invocation)?.session!==session) throw new TypeError('content operation context');
 assertFrameSessionActiveV12(context.invocation);
 const stage=frameInvocationsV12.get(context.invocation)?.stage;
 if(stage!=='ISSUED' && stage!=='WRITER_ACCEPTED') throw new TypeError('content operation stage');
}
// This research constructor runs AFTER an instrumented B0 bind. In a full
// generation, association must be internal to actual B0 construction, not a
// second public creator or independently supplied authority.
export function createContentOperationCandidate(context: ContentOperationContextCandidate): ContentOperationCandidate {
 requireContentOperationContextCandidate(context);
 if(contentOperationInvocations.has(context.invocation)) throw new TypeError('content operation already associated');
 const own=Object.freeze({invocation:context.invocation,lifetime:context.lifetime,acceptor:context.acceptor});
 const r=Object.freeze({context:own}), operation=Object.freeze(Object.create(null)) as ContentOperationCandidate;
 contentOperations.set(operation,r);contentOperationInvocations.set(context.invocation,r);return operation;
}
export function assertContentOperationCandidate(operation: ContentOperationCandidate): void { requireContentOperationCandidate(operation); }
// Source-only permitted importer: R join. No provider/root construction result
// contains this mint or the resulting token. Runtime cannot authenticate caller code.
export function issueContentRecipientCandidate(operation: ContentOperationCandidate): ContentRecipientCandidate {
 const r=requireContentOperationCandidate(operation), token=Object.freeze(Object.create(null)) as ContentRecipientCandidate;
 contentRecipients.set(token,r);return token;
}
export function assertContentRecipientCandidate(recipient: ContentRecipientCandidate, expected: ContentOperationCandidate): void {
 const r=requireContentOperationCandidate(expected);
 if(contentRecipients.get(recipient)!==r) throw new TypeError('content recipient operation');
}
`;
function owner(n){return `// Concrete candidate ${n} owner module: no shared R/peer maps or provider reader field.
import { assertContentOperationCandidate, assertContentRecipientCandidate } from '${spec('api')}';
import type { ContentOperationCandidate, ContentRecipientCandidate } from '${spec('api')}';
import { ${n==='b2'?'parseInteractionCandidateV1':'userBodyContentCandidateV1'} } from '${spec('codec')}';
import type { OpaqueContentCandidateV1 } from '${spec('codec')}';
declare const roleBrand: unique symbol, evidenceBrand: unique symbol;
export interface ${n.toUpperCase()}ContentRoleCandidate { readonly [roleBrand]: true }
export interface ${n.toUpperCase()}ContentEvidenceCandidate { readonly [evidenceBrand]: true }
export interface ${n.toUpperCase()}ContentScopeCandidate {
 readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly mutationId:string;
}
interface RoleRecord { readonly factory: ReturnType<typeof create${n.toUpperCase()}ContentFactoryCandidate>; readonly operation: ContentOperationCandidate }
const roles=new WeakMap<${n.toUpperCase()}ContentRoleCandidate,RoleRecord>();
const evidence=new WeakMap<${n.toUpperCase()}ContentEvidenceCandidate,Readonly<{
 role:${n.toUpperCase()}ContentRoleCandidate; owner:RoleRecord; scope:${n.toUpperCase()}ContentScopeCandidate; content:OpaqueContentCandidateV1;
}>>();
function requireRole(role:${n.toUpperCase()}ContentRoleCandidate):RoleRecord {
 const r=roles.get(role);if(!r)throw new TypeError('${n} owner identity');assertContentOperationCandidate(r.operation);return r;
}
function ownScope(scope:${n.toUpperCase()}ContentScopeCandidate):${n.toUpperCase()}ContentScopeCandidate {
 // Private owned decoder output, not an external object-admission boundary.
 const value={orgId:scope.orgId,agentId:scope.agentId,sessionId:scope.sessionId,mutationId:scope.mutationId};
 for(const text of Object.values(value))if(typeof text!=='string'||text.length===0||text.includes('\\0')||Buffer.byteLength(text)>1024||/[\\uD800-\\uDFFF]/u.test(text))throw new TypeError('${n} scope');
 return Object.freeze(value);
}
export function create${n.toUpperCase()}ContentFactoryCandidate(){
 const factory=Object.freeze({
  create(operation:ContentOperationCandidate):${n.toUpperCase()}ContentRoleCandidate {
   if(this!==factory)throw new TypeError('${n} factory receiver');assertContentOperationCandidate(operation);
   const role=Object.freeze(Object.create(null)) as ${n.toUpperCase()}ContentRoleCandidate;
   roles.set(role,Object.freeze({factory,operation}));return role;
  },
  assert(role:${n.toUpperCase()}ContentRoleCandidate,operation:ContentOperationCandidate):void {
   if(this!==factory)throw new TypeError('${n} factory receiver');const r=requireRole(role);
   if(r.factory!==factory || r.operation!==operation)throw new TypeError('${n} expected factory/operation');
  },
  issue(role:${n.toUpperCase()}ContentRoleCandidate,scope:${n.toUpperCase()}ContentScopeCandidate,${n==='b2'?'requestScope:Readonly<{eventKind:string;orgId:string;agentId:string;sessionId:string;applicationId:string;installationId:string;conversationId:string;eventId:string}>,bytes:unknown,digestBytes:unknown':'bytes:unknown'}):${n.toUpperCase()}ContentEvidenceCandidate {
   if(this!==factory)throw new TypeError('${n} factory receiver');const owner=requireRole(role);
   if(owner.factory!==factory)throw new TypeError('${n} issuer factory');const own=ownScope(scope);
   ${n==='b2'?`const parsed=parseInteractionCandidateV1(requestScope,bytes,digestBytes);
   if(requestScope.orgId!==own.orgId||requestScope.agentId!==own.agentId||requestScope.sessionId!==own.sessionId)throw new TypeError('b2 request scope');
   const content=parsed.content;`:`const content=userBodyContentCandidateV1(bytes);`}
   assertContentOperationCandidate(owner.operation);
   const token=Object.freeze(Object.create(null)) as ${n.toUpperCase()}ContentEvidenceCandidate;
   evidence.set(token,Object.freeze({role,owner,scope:own,content}));return token;
  },
 });return factory;
}
// Static fixed reader. Only the R join imports this value; provider factories do
// not expose it. A stolen reader still requires the undisclosed R recipient.
export function read${n.toUpperCase()}ContentForRCandidate(role:${n.toUpperCase()}ContentRoleCandidate,
 token:${n.toUpperCase()}ContentEvidenceCandidate,recipient:ContentRecipientCandidate){
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('${n} evidence owner/factory');
 assertContentRecipientCandidate(recipient,owner.operation);
 return Object.freeze({scope:item.scope,content:item.content});
}
`;}
const join=`// R-owned candidate semantic implementation, separate from its upstream API.
import { issueContentRecipientCandidate } from '${spec('api')}';
import type { ContentOperationCandidate } from '${spec('api')}';
import { readB2ContentForRCandidate } from '${spec('b2')}';
import type { B2ContentRoleCandidate,B2ContentEvidenceCandidate } from '${spec('b2')}';
import { readB3ContentForRCandidate } from '${spec('b3')}';
import type { B3ContentRoleCandidate,B3ContentEvidenceCandidate } from '${spec('b3')}';
import { sameContentCandidateV1 } from '${spec('codec')}';
export function assertInteractionContentInRCandidate(operation:ContentOperationCandidate,
 b2Role:B2ContentRoleCandidate,b2Evidence:B2ContentEvidenceCandidate,
 b3Role:B3ContentRoleCandidate,b3Evidence:B3ContentEvidenceCandidate):void {
 const recipient=issueContentRecipientCandidate(operation);
 const left=readB2ContentForRCandidate(b2Role,b2Evidence,recipient);
 const right=readB3ContentForRCandidate(b3Role,b3Evidence,recipient);
 if(left.scope.orgId!==right.scope.orgId||left.scope.agentId!==right.scope.agentId||
    left.scope.sessionId!==right.scope.sessionId||left.scope.mutationId!==right.scope.mutationId||
    !sameContentCandidateV1(left.content,right.content))throw new TypeError('candidate interaction content relation');
}
`;
const files={api,codec:codec+'\nexport { encodeInteractionCandidateV1, parseInteractionCandidateV1, userBodyContentCandidateV1, sameContentCandidateV1 };\nexport type { OpaqueContentCandidateV1 };\n',b2:owner('b2'),b3:owner('b3'),join};
let patch='*** Begin Patch\n';
for(const [name,source] of Object.entries(files)){
 const path=root+prefix+name+date;
 if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),source);
 else {assert(!existsSync(path),'append-only drafts');patch+='*** Add File: '+path+'\n'+source.trimEnd().split('\n').map(x=>'+'+x).join('\n')+'\n';}
}
if(!process.argv.includes('--check'))execFileSync('apply_patch',[patch+'*** End Patch']);
console.log('PASS exact five research modules; production F18 vector remains unselected');
