// Concrete candidate b3 owner module: no shared R/peer maps or provider reader field.
import { assertContentOperationCandidate, assertContentRecipientCandidate, assertPSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import type { ContentOperationCandidate, ContentRecipientCandidate, PSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import { userBodyContentCandidateV1 } from './.stage-05-pse-readers-codec-20260921.ts';
import type { OpaqueContentCandidateV1 } from './.stage-05-pse-readers-codec-20260921.ts';
import { captureSessionScopesCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
import type { SessionScopeCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
declare const roleBrand: unique symbol, evidenceBrand: unique symbol;
export interface B3ContentRoleCandidate { readonly [roleBrand]: true }
export interface B3ContentEvidenceCandidate { readonly [evidenceBrand]: true }
export interface B3ContentScopeCandidate {
 readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly mutationId:string;
}
interface RoleRecord { readonly factory: ReturnType<typeof createB3ContentFactoryCandidate>; readonly operation: ContentOperationCandidate }
const roles=new WeakMap<B3ContentRoleCandidate,RoleRecord>();
const evidence=new WeakMap<B3ContentEvidenceCandidate,Readonly<{
 role:B3ContentRoleCandidate; owner:RoleRecord; scope:B3ContentScopeCandidate; content:OpaqueContentCandidateV1; pseScopes:readonly SessionScopeCandidate[];
}>>();
function requireRole(role:B3ContentRoleCandidate):RoleRecord {
 const r=roles.get(role);if(!r)throw new TypeError('b3 owner identity');assertContentOperationCandidate(r.operation);return r;
}
function ownScope(scope:B3ContentScopeCandidate):B3ContentScopeCandidate {
 // Private owned decoder output, not an external object-admission boundary.
 const value={orgId:scope.orgId,agentId:scope.agentId,sessionId:scope.sessionId,mutationId:scope.mutationId};
 for(const text of Object.values(value))if(typeof text!=='string'||text.length===0||text.includes('\0')||Buffer.byteLength(text)>1024||/[\uD800-\uDFFF]/u.test(text))throw new TypeError('b3 scope');
 return Object.freeze(value);
}
export function createB3ContentFactoryCandidate(){
 const factory=Object.freeze({
  create(operation:ContentOperationCandidate):B3ContentRoleCandidate {
   if(this!==factory)throw new TypeError('b3 factory receiver');assertContentOperationCandidate(operation);
   const role=Object.freeze(Object.create(null)) as B3ContentRoleCandidate;
   roles.set(role,Object.freeze({factory,operation}));return role;
  },
  assert(role:B3ContentRoleCandidate,operation:ContentOperationCandidate):void {
   if(this!==factory)throw new TypeError('b3 factory receiver');const r=requireRole(role);
   if(r.factory!==factory || r.operation!==operation)throw new TypeError('b3 expected factory/operation');
  },
  issue(role:B3ContentRoleCandidate,scope:B3ContentScopeCandidate,bytes:unknown,pseScopes:readonly SessionScopeCandidate[]):B3ContentEvidenceCandidate {
   if(this!==factory)throw new TypeError('b3 factory receiver');const owner=requireRole(role);
   if(owner.factory!==factory)throw new TypeError('b3 issuer factory');const own=ownScope(scope);
   const content=userBodyContentCandidateV1(bytes);
   const capturedScopes=captureSessionScopesCandidate(pseScopes);
   if(!capturedScopes.some(s=>s.orgId===own.orgId&&s.agentId===own.agentId&&s.sessionId===own.sessionId))throw new TypeError('b3 content scope omitted');
   assertContentOperationCandidate(owner.operation);
   const token=Object.freeze(Object.create(null)) as B3ContentEvidenceCandidate;
   evidence.set(token,Object.freeze({role,owner,scope:own,content,pseScopes:capturedScopes}));return token;
  },
 });return factory;
}
// Static fixed reader. Only the R join imports this value; provider factories do
// not expose it. A stolen reader still requires the undisclosed R recipient.
export function readB3ContentForRCandidate(role:B3ContentRoleCandidate,
 token:B3ContentEvidenceCandidate,recipient:ContentRecipientCandidate){
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('b3 evidence owner/factory');
 assertContentRecipientCandidate(recipient,owner.operation);
 return Object.freeze({scope:item.scope,content:item.content});
}

export function readB3ScopesForPSECandidate(role:B3ContentRoleCandidate,token:B3ContentEvidenceCandidate,recipient:PSEScopeRecipientCandidate):readonly SessionScopeCandidate[]{
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('b3 PSE evidence owner/factory');
 assertPSEScopeRecipientCandidate(recipient,owner.operation);return item.pseScopes;
}
