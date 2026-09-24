// B1 minimum-scope issuer experiment; no B1 semantic verdict or R projection.
import { assertContentOperationCandidate,assertPSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import type { ContentOperationCandidate,PSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import { captureSessionScopesCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
import type { SessionScopeCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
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
