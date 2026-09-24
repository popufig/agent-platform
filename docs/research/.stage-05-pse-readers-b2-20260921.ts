// Concrete candidate b2 owner module: no shared R/peer maps or provider reader field.
import { assertContentOperationCandidate, assertContentRecipientCandidate, assertPSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import type { ContentOperationCandidate, ContentRecipientCandidate, PSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import { parseInteractionCandidateV1 } from './.stage-05-pse-readers-codec-20260921.ts';
import type { OpaqueContentCandidateV1 } from './.stage-05-pse-readers-codec-20260921.ts';
import { captureSessionScopesCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
import type { SessionScopeCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
declare const roleBrand: unique symbol, evidenceBrand: unique symbol;
export interface B2ContentRoleCandidate { readonly [roleBrand]: true }
export interface B2ContentEvidenceCandidate { readonly [evidenceBrand]: true }
export interface B2ContentScopeCandidate {
 readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly mutationId:string;
}
interface RoleRecord { readonly factory: ReturnType<typeof createB2ContentFactoryCandidate>; readonly operation: ContentOperationCandidate }
const roles=new WeakMap<B2ContentRoleCandidate,RoleRecord>();
const evidence=new WeakMap<B2ContentEvidenceCandidate,Readonly<{
 role:B2ContentRoleCandidate; owner:RoleRecord; scope:B2ContentScopeCandidate; content:OpaqueContentCandidateV1; pseScopes:readonly SessionScopeCandidate[];
}>>();
function requireRole(role:B2ContentRoleCandidate):RoleRecord {
 const r=roles.get(role);if(!r)throw new TypeError('b2 owner identity');assertContentOperationCandidate(r.operation);return r;
}
function ownScope(scope:B2ContentScopeCandidate):B2ContentScopeCandidate {
 // Private owned decoder output, not an external object-admission boundary.
 const value={orgId:scope.orgId,agentId:scope.agentId,sessionId:scope.sessionId,mutationId:scope.mutationId};
 for(const text of Object.values(value))if(typeof text!=='string'||text.length===0||text.includes('\0')||Buffer.byteLength(text)>1024||/[\uD800-\uDFFF]/u.test(text))throw new TypeError('b2 scope');
 return Object.freeze(value);
}
export function createB2ContentFactoryCandidate(){
 const factory=Object.freeze({
  create(operation:ContentOperationCandidate):B2ContentRoleCandidate {
   if(this!==factory)throw new TypeError('b2 factory receiver');assertContentOperationCandidate(operation);
   const role=Object.freeze(Object.create(null)) as B2ContentRoleCandidate;
   roles.set(role,Object.freeze({factory,operation}));return role;
  },
  assert(role:B2ContentRoleCandidate,operation:ContentOperationCandidate):void {
   if(this!==factory)throw new TypeError('b2 factory receiver');const r=requireRole(role);
   if(r.factory!==factory || r.operation!==operation)throw new TypeError('b2 expected factory/operation');
  },
  issue(role:B2ContentRoleCandidate,scope:B2ContentScopeCandidate,requestScope:Readonly<{eventKind:string;orgId:string;agentId:string;sessionId:string;applicationId:string;installationId:string;conversationId:string;eventId:string}>,bytes:unknown,digestBytes:unknown,pseScopes:readonly SessionScopeCandidate[]):B2ContentEvidenceCandidate {
   if(this!==factory)throw new TypeError('b2 factory receiver');const owner=requireRole(role);
   if(owner.factory!==factory)throw new TypeError('b2 issuer factory');const own=ownScope(scope);
   const parsed=parseInteractionCandidateV1(requestScope,bytes,digestBytes);
   if(requestScope.orgId!==own.orgId||requestScope.agentId!==own.agentId||requestScope.sessionId!==own.sessionId)throw new TypeError('b2 request scope');
   const content=parsed.content;
   const capturedScopes=captureSessionScopesCandidate(pseScopes);
   if(!capturedScopes.some(s=>s.orgId===own.orgId&&s.agentId===own.agentId&&s.sessionId===own.sessionId))throw new TypeError('b2 content scope omitted');
   assertContentOperationCandidate(owner.operation);
   const token=Object.freeze(Object.create(null)) as B2ContentEvidenceCandidate;
   evidence.set(token,Object.freeze({role,owner,scope:own,content,pseScopes:capturedScopes}));return token;
  },
 });return factory;
}
// Static fixed reader. Only the R join imports this value; provider factories do
// not expose it. A stolen reader still requires the undisclosed R recipient.
export function readB2ContentForRCandidate(role:B2ContentRoleCandidate,
 token:B2ContentEvidenceCandidate,recipient:ContentRecipientCandidate){
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('b2 evidence owner/factory');
 assertContentRecipientCandidate(recipient,owner.operation);
 return Object.freeze({scope:item.scope,content:item.content});
}

export function readB2ScopesForPSECandidate(role:B2ContentRoleCandidate,token:B2ContentEvidenceCandidate,recipient:PSEScopeRecipientCandidate):readonly SessionScopeCandidate[]{
 const owner=requireRole(role),item=evidence.get(token);
 if(!item||item.role!==role||item.owner!==owner)throw new TypeError('b2 PSE evidence owner/factory');
 assertPSEScopeRecipientCandidate(recipient,owner.operation);return item.pseScopes;
}
