// Pure owned-scope representation, not a database/provenance authority.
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
   if(typeof s!=='string'||s.length===0||s.includes('\0')||Buffer.byteLength(s)>1024||/[\uD800-\uDFFF]/u.test(s))bad();values.push(s);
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
