// Diagnostic copy only; complete frozen source parents remain unchanged.
/** Private complete real-parent ROTATE prefix; not a new opener or Stage-8 operation. */
import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { createHash,randomUUID } from "node:crypto";
import { createFleetActiveGraphV12,TEST_NOW as NOW } from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts";
import type { ScopeClaimBirthProbeV12 } from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-claim-purpose-v12-fleet-test-support.ts";
type Row=Record<string,string|number|bigint|Uint8Array|null>;
export type RotateOperationBirthProbeV12=(h:Awaited<ReturnType<typeof createFleetActiveGraphV12>>,row:Readonly<Row>)=>void;
export async function createFleetRotateGraphForTestV12(t:TestContext,driver:"node:sqlite"|"better-sqlite3",beforeClaimInsert?:ScopeClaimBirthProbeV12,beforeOperationInsert?:RotateOperationBirthProbeV12,orderedRequestByteLength?:number,diagnostic: "null"|"retained-assertion"|"missing-assertion"|"unseeded-service"="null") {
   const h=await createFleetActiveGraphV12(t,driver),{db,all,S,C,c,scope,batchId,routeId,instanceId}=h;
   const op=randomUUID(),claim=randomUUID(),preflight=randomUUID(),drain=randomUUID(),retirement=randomUUID();
   const insert=(table:string,row:Row,clocks:Record<string,string>={})=>{
     const cols=Object.keys(row);db.prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(k=>clocks[k]??"?").join(",")})`)
       .run(...cols.filter(k=>!clocks[k]).map(k=>row[k]!));
   };
   try{
     const binding=all("SELECT * FROM fleet_deployment_bindings")[0]!;
     const compact=Buffer.from(JSON.stringify({binding_digest:binding.binding_digest,binding_id:binding.binding_id,binding_publication_epoch:1,expected_deployment_epoch:1,expected_old_batch_id:batchId,expected_scope_epoch:1,payload:JSON.parse(Buffer.from(binding.canonical_payload_bytes as Uint8Array).toString()),scope_id:scope}));
     if(orderedRequestByteLength!==undefined)assert.ok(Number.isSafeInteger(orderedRequestByteLength)&&orderedRequestByteLength>=compact.length&&orderedRequestByteLength<=8388608);
     const bytes=orderedRequestByteLength===undefined?compact:Buffer.concat([compact,Buffer.alloc(orderedRequestByteLength-compact.length,0x20)]);
     const digest=createHash("sha256").update(bytes).digest("hex");
     const ownership=(ordinal:number,kind:string,id:string):Row=>({rotate_operation_id:op,rotate_step_ordinal:ordinal,rotate_scope_claim_id:claim,rotate_scope_claim_epoch:2,rotate_scope_id:scope,rotate_scope_claim_kind:"ROTATE",rotate_scope_claim_shape:"ROTATE_ACTIVE",rotate_immutable_request_digest:digest,rotate_child_kind:kind,rotate_child_authority_id:id,rotate_creator_executor_epoch:1,rotate_creator_deployment_epoch:1,rotate_immutable_child_digest:"e".repeat(64)});
     const ref=(ordinal:number,kind:string,id:string)=>insert("fleet_rotate_child_ref",{operation_id:op,scope_claim_id:claim,scope_claim_epoch:2,scope_id:scope,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",step_ordinal:ordinal,child_kind:kind,child_authority_id:id,lifecycle_ref_authority_id:kind==="DRAIN"||kind==="STARTUP_BATCH"?id:null,creator_executor_epoch:1,creator_deployment_epoch:1,immutable_request_digest:digest,immutable_child_digest:"e".repeat(64),created_at_ms:0},{created_at_ms:NOW});
     db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id=?").run(scope);
     insert("fleet_rotate_operation_key",{operation_id:op,created_at_ms:0},{created_at_ms:NOW});
     const operation:Row={operation_id:op,service_principal_id:diagnostic==="unseeded-service"?"unseeded-fleet-diagnostic":c.servicePrincipalId,actor_assertion_id:diagnostic==="retained-assertion"?h.r.operation.assertionId:diagnostic==="missing-assertion"?"asn_ZZZZZZZZZZZZZZZZZZZZZZ":null,trace_id:"real-rotate-graph",reason:"private structural test",scope_id:scope,expected_scope_state:"ACTIVE",expected_scope_epoch:1,expected_old_batch_id:batchId,scope_claim_id:claim,scope_claim_epoch:2,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",scope_claim_ref_ordinal:1,scope_claim_ref_kind:"SCOPE_CLAIM",scope_claim_ref_authority_id:claim,created_deployment_epoch:1,executor_deployment_epoch:1,deployment_binding_id:binding.binding_id!,deployment_binding_digest:binding.binding_digest!,deployment_binding_publication_epoch:1,ordered_desired_fleet_bytes:bytes,immutable_request_digest:digest,state:"RUNNING",executor_epoch:1,executor_lease_owner_id:"rotate-owner",executor_lease_verifier:Buffer.alloc(32,5),executor_lease_deadline_at_ms:0,created_at_ms:0};
     beforeOperationInsert?.(h,Object.freeze({...operation}));
     insert("fleet_rotate_operation",operation,{created_at_ms:NOW,executor_lease_deadline_at_ms:NOW+"+60000"});
     const scopeClaim:Row={...ownership(1,"SCOPE_CLAIM",claim),claim_id:claim,scope_id:scope,claim_epoch:2,kind:"ROTATE",claim_shape:"ROTATE_ACTIVE",command_id:op,immutable_request_digest:digest,accepted_scope_state:"ACTIVE",accepted_scope_epoch:1,accepted_batch_id:batchId,no_lifecycle_child_mode:null,initial_child_ordinal:null,initial_child_kind:null,initial_child_authority_id:null,created_deployment_epoch:1,owner_epoch:1,owner_deployment_epoch:1,close_turn_admission:1,close_non_lifecycle_admin_admission:1,lease_owner_id:"rotate-owner",lease_verifier:Buffer.alloc(32,6),lease_deadline_at_ms:0,state:"RUNNING",created_at_ms:0};
     beforeClaimInsert?.(h,Object.freeze({...scopeClaim}));
     insert("fleet_scope_command_claim",scopeClaim,{created_at_ms:NOW,lease_deadline_at_ms:`(SELECT executor_lease_deadline_at_ms FROM fleet_rotate_operation WHERE operation_id='${op}')`});
     ref(1,"SCOPE_CLAIM",claim);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     db.exec("BEGIN IMMEDIATE");
     insert("fleet_rotate_preflight_filesystem",{...ownership(2,"PREFLIGHT_FILESYSTEM",preflight),preflight_id:preflight,deployment_binding_digest:binding.binding_digest!,canonical_roots_and_projections_json:'{"root":"/test/rotate"}',immutable_input_digest:"e".repeat(64),state:"INTENDED",created_at_ms:0},{created_at_ms:NOW});
     ref(2,"PREFLIGHT_FILESYSTEM",preflight);db.exec("COMMIT");
     return {...h,op,claim,preflight,drain,retirement,clockInsert:insert,ownership,ref,binding,bytes,digest};
   }catch(error){if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();throw error;}
}
