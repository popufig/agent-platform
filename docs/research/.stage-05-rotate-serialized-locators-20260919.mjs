// B1-private research observations of frozen serialized source positions, not a semantic codec.
import {isUtf8} from 'node:buffer';
import {types} from 'node:util';
const decode=new TextDecoder('utf8',{fatal:true,ignoreBOM:true}),parse=JSON.parse;
const malformedSource=Symbol('ROTATE locator malformed source');
const fail=()=>{throw malformedSource;};
const malformed=Object.freeze({representation:'MALFORMED_SOURCE'});
function json(bytes){
  if(types.isProxy(bytes)||!(bytes instanceof Uint8Array)||![Uint8Array.prototype,Buffer.prototype].includes(Object.getPrototypeOf(bytes)))throw new TypeError('ROTATE locator requires owner-acquired native bytes');
  if(bytes.length<1||bytes.length>8388608||!isUtf8(bytes))fail();
  const text=decode.decode(bytes);let value;
  try{value=parse(text);}catch(error){if(error instanceof SyntaxError)fail();throw error;}
  // Do not collapse duplicate keys, unsafe integers, escapes or padding into a negative match.
  // This is a representation observation, not a new accepted request canonicalizer.
  if(JSON.stringify(value)!==text)fail();return value;
}
function object(v){if(v===null||typeof v!=='object'||Array.isArray(v))fail();return v;}
function text(v){if(typeof v!=='string'||!v.length||Buffer.byteLength(v)>1024||/[\0-\x1f\x7f]/u.test(v)||decode.decode(Buffer.from(v))!==v)fail();return v;}
function integer(v,min){if(!Number.isSafeInteger(v)||Object.is(v,-0)||v<min)fail();return BigInt(v);}
function id(v,prefix){text(v);if(!new RegExp('^'+prefix+'_[A-Za-z0-9_-]{22}$','u').test(v))fail();return v;}
function digest(v,prefixed=false){text(v);const re=prefixed?/^sha256:[a-f0-9]{64}$/u:/^[a-f0-9]{64}$/u;if(!re.test(v))fail();return prefixed?v.slice(7):v;}
function list(v){if(!Array.isArray(v)||v.length>10000)fail();return v;}
function C(m,prefixed){object(m);return {orgId:text(m.org_id),agentId:id(m.agent_id,'agt'),sessionId:id(m.session_id,'ses'),configVersion:integer(m.config_version,1),configurationDigest:digest(m.configuration_digest,prefixed),resolvedBundleDigest:digest(m.resolved_bundle_digest,prefixed)};}
function observe(fn){try{return Object.freeze({representation:'LOCATED',...fn()});}catch(error){if(error===malformedSource)return malformed;throw error;}}
export function requestLocators(bytes){return observe(()=>{
  const r=object(json(bytes)),p=object(r.payload);if(p.document_version!==4)fail();
  digest(r.binding_digest,true);
  return {bindingId:text(r.binding_id),bindingDigest:r.binding_digest,bindingEpoch:integer(r.binding_publication_epoch,1),
    scopeId:text(r.scope_id),oldBatchId:text(r.expected_old_batch_id),
    members:Object.freeze(list(p.product_members).map((raw,index)=>{
      const m=object(raw);return Object.freeze({index,...C(m,true),assets:Object.freeze(list(m.assets).map((raw,assetIndex)=>{
        const a=object(raw),kind=a.asset_kind;if(kind!=='TOOL_MANIFEST'&&kind!=='SKILL')fail();
        return Object.freeze({index:assetIndex,ordinal:integer(a.asset_ordinal,0),kind,id:id(a.asset_version_id,kind==='TOOL_MANIFEST'?'tmv':'skv'),digest:digest(a.asset_digest,true)});
      }))});
    }))};
});}
export function terminalLocators(bytes){
  if(bytes===null)return Object.freeze({representation:'ABSENT'});
  return observe(()=>{const r=object(json(bytes)),s=object(r.scope);if(r.schema_version!==2)fail();
    return {operationId:text(r.operation_id),scopeId:text(s.scope_id),batchId:s.batch_id===null?null:text(s.batch_id),
      routes:Object.freeze(list(r.routes).map((raw,index)=>{const a=object(raw);return Object.freeze({index,ordinal:integer(a.ordinal,0),...C(a,false),routeId:text(a.route_id),generation:integer(a.generation,1),sandboxInstanceId:text(a.sandbox_instance_id)});}))};
  });
}
export function requestSessionMatch(o,id){if(o.representation!=='LOCATED')return o.representation;return o.members.some(m=>m.sessionId===id)?'MATCH':'NO_MATCH';}
export function requestAssetMatch(o,kind,id){if(o.representation!=='LOCATED')return o.representation;return o.members.some(m=>m.assets.some(a=>a.kind===kind&&a.id===id))?'MATCH':'NO_MATCH';}
export function terminalSessionMatch(o,id){if(o.representation!=='LOCATED')return o.representation;return o.routes.some(m=>m.sessionId===id)?'MATCH':'NO_MATCH';}

// One source-owner enumeration of the two encoded columns, not an all-store semantic cache.
// Raw bytes and native row identities remain private to B1 in the eventual full packet.
export const serializedCandidates=`SELECT
  typeof(operation_id) AS operation_id_storage, CAST(operation_id AS BLOB) AS operation_id_value,
  typeof(ordered_desired_fleet_bytes) AS request_storage, ordered_desired_fleet_bytes AS request_value,
  typeof(terminal_result_bytes) AS terminal_storage, terminal_result_bytes AS terminal_value
FROM main.fleet_rotate_operation
ORDER BY CAST(operation_id AS BLOB)`;
