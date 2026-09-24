// Revised owner-private candidate: data-malformation observations never swallow execution faults.
import {isUtf8} from 'node:buffer';
import {types} from 'node:util';
// Only JSON representation and necessary locator coordinates are decoded here.
const utf8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const parseJson=JSON.parse;
const PAYLOAD_MAX=8*1024*1024,ENVELOPE_MAX=12*1024*1024;
const malformedSource=Symbol('A malformed source bytes');
const fail=()=>{throw malformedSource;};
function json(bytes,max){
  if(types.isProxy(bytes)||!(bytes instanceof Uint8Array)||![Uint8Array.prototype,Buffer.prototype].includes(Object.getPrototypeOf(bytes)))
    throw new TypeError('A locator requires owner-acquired native byte storage');
  if(bytes.byteLength<1||bytes.byteLength>max||!isUtf8(bytes))fail();
  const text=utf8.decode(bytes);
  let value;
  try{value=parseJson(text);}catch(error){if(error instanceof SyntaxError)fail();throw error;}
  // Prevent duplicate-key collapse, lossy numbers and alternate spellings from
  // silently turning an ambiguous source into a negative locator match.
  if(JSON.stringify(value)!==text)fail();
  return value;
}
function object(value){if(value===null||typeof value!=='object'||Array.isArray(value))fail();return value;}
function integer(value,min){if(!Number.isSafeInteger(value)||Object.is(value,-0)||value<min)fail();return value;}
function id(value,prefix){if(typeof value!=='string'||!new RegExp('^'+prefix+'_[A-Za-z0-9_-]{22}$','u').test(value))fail();return value;}
function org(value){
  if(typeof value!=='string'||!value.length||Buffer.byteLength(value)>1024||/[\0-\x1f\x7f]/u.test(value))fail();
  if(utf8.decode(Buffer.from(value))!==value)fail();return value;
}
function digest(value){if(typeof value!=='string'||!/^sha256:[a-f0-9]{64}$/u.test(value))fail();return value.slice(7);}
function assets(value){
  if(!Array.isArray(value)||value.length>10000)fail();
  return Object.freeze(value.map((raw,index)=>{
    const a=object(raw),kind=a.asset_kind;if(kind!=='TOOL_MANIFEST'&&kind!=='SKILL')fail();
    return Object.freeze({index,ordinal:integer(a.asset_ordinal,0),kind,
      id:id(a.asset_version_id,kind==='TOOL_MANIFEST'?'tmv':'skv'),digest:digest(a.asset_digest)});
  }));
}
function members(payload){
  const p=object(payload);if(p.document_version!==4||!Array.isArray(p.product_members)||p.product_members.length<1||p.product_members.length>10000)fail();
  return Object.freeze(p.product_members.map((raw,index)=>{
    const m=object(raw);return Object.freeze({index,orgId:org(m.org_id),agentId:id(m.agent_id,'agt'),sessionId:id(m.session_id,'ses'),
      configVersion:BigInt(integer(m.config_version,1)),configurationDigest:digest(m.configuration_digest),
      resolvedBundleDigest:digest(m.resolved_bundle_digest),assets:assets(m.assets)});
  }));
}
const malformed=Object.freeze({representation:'MALFORMED_SOURCE'});
function observe(fn){
  try{return Object.freeze({representation:'LOCATED',members:fn()});}
  catch(error){if(error===malformedSource)return malformed;throw error;}
}
export const payloadLocators=bytes=>observe(()=>members(json(bytes,PAYLOAD_MAX)));
export const envelopeLocators=bytes=>observe(()=>{
  const e=object(json(bytes,ENVELOPE_MAX));
  if(e.document_version!==4||typeof e.payload_base64!=='string'||!e.payload_base64.length)fail();
  const b=Buffer.from(e.payload_base64,'base64');if(b.toString('base64')!==e.payload_base64)fail();
  return members(json(b,PAYLOAD_MAX));
});
// Parent identity/C coordinates are independently observed native values; this
// function only decodes that member's own serialized asset relation.
export const memberAssetLocators=bytes=>{
  try{return Object.freeze({representation:'LOCATED',assets:assets(json(bytes,PAYLOAD_MAX))});}
  catch(error){if(error===malformedSource)return malformed;throw error;}
};
export function payloadAgentMatch(observation,agentId){
  if(observation.representation!=='LOCATED')return 'MALFORMED_SOURCE';
  return observation.members.some(m=>m.agentId===agentId)?'MATCH':'NO_MATCH';
}
export function payloadSessionMatch(observation,sessionId){
  if(observation.representation!=='LOCATED')return 'MALFORMED_SOURCE';
  return observation.members.some(m=>m.sessionId===sessionId)?'MATCH':'NO_MATCH';
}
export function payloadToolMatch(observation,toolId){
  if(observation.representation!=='LOCATED')return 'MALFORMED_SOURCE';
  return observation.members.some(m=>m.assets.some(a=>a.kind==='TOOL_MANIFEST'&&a.id===toolId))?'MATCH':'NO_MATCH';
}
export function payloadSkillMatch(observation,skillId){
  if(observation.representation!=='LOCATED')return 'MALFORMED_SOURCE';
  return observation.members.some(m=>m.assets.some(a=>a.kind==='SKILL'&&a.id===skillId))?'MATCH':'NO_MATCH';
}

// Candidate raw slots stay A-local. These fixed enumerations inspect only A's
// independent encoded positions, not every C/asset or a semantic success cache.
export const bindingSerializedCandidates=`SELECT
  typeof(binding_id) AS binding_id_storage, CAST(binding_id AS BLOB) AS binding_id_value,
  typeof(binding_digest) AS binding_digest_storage, CAST(binding_digest AS BLOB) AS binding_digest_value,
  typeof(publication_epoch) AS publication_epoch_storage, publication_epoch AS publication_epoch_value,
  typeof(canonical_payload_bytes) AS payload_storage, canonical_payload_bytes AS payload_value,
  typeof(canonical_envelope_bytes) AS envelope_storage, canonical_envelope_bytes AS envelope_value
FROM main.fleet_deployment_bindings
ORDER BY CAST(binding_id AS BLOB), publication_epoch`;
export const memberSerializedCandidates=`SELECT
  typeof(binding_id) AS binding_id_storage, CAST(binding_id AS BLOB) AS binding_id_value,
  typeof(binding_digest) AS binding_digest_storage, CAST(binding_digest AS BLOB) AS binding_digest_value,
  typeof(publication_epoch) AS publication_epoch_storage, publication_epoch AS publication_epoch_value,
  typeof(member_ordinal) AS member_ordinal_storage, member_ordinal AS member_ordinal_value,
  typeof(org_id) AS org_id_storage, CAST(org_id AS BLOB) AS org_id_value,
  typeof(agent_id) AS agent_id_storage, CAST(agent_id AS BLOB) AS agent_id_value,
  typeof(session_id) AS session_id_storage, CAST(session_id AS BLOB) AS session_id_value,
  typeof(config_version) AS config_version_storage, config_version AS config_version_value,
  typeof(configuration_digest) AS configuration_digest_storage, CAST(configuration_digest AS BLOB) AS configuration_digest_value,
  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,
  typeof(assets_canonical_bytes) AS assets_storage, assets_canonical_bytes AS assets_value
FROM main.fleet_deployment_binding_members
ORDER BY CAST(binding_id AS BLOB), publication_epoch, member_ordinal`;
