/** Real full-parent B1 transactions in both drivers; no reduced physical parents. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./session-authority-v12-cross-guards.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "./session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "./session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "./session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "./assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "./ordinary-admin-mutation-purposes-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_FRAGMENT } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_FRAGMENT } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT } from "./session-workspace-v12-schema.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT } from "./session-retirement-v12-schema.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

const fragments=[SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];

import { createB1RealParentContext } from "./session-genesis-v12-real-parent-test-support.ts";
import { classifySessionGenesisV12, sealSessionGenesisObservationV12, type B1GenesisRawGraphV12 } from "./session-genesis-v12.ts";
import { SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL } from "./session-execution-v12-schema.ts";
type Value=string|bigint|number|Uint8Array|null;
type Row=Record<string,Value>;
const nodeTables=["web_registry_write_operations","platform_actor_assertions","platform_sessions",
  "platform_session_transcript_versions","platform_session_workspace_versions","platform_session_execution",
  "route_scopes","platform_workspace_generation_allocators","platform_actor_audit_events","web_session_bindings"];
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  for(const omit of ["none","transcript","workspace","execution","lazy","allocator","audit","binding","scope-time","allocator-time","execution-cwd"] as const)
    test(`${driver}: actual B1 binding-last ${omit}`,async(t)=>{
      const h=await createB1RealParentContext(t),r=h.genesis,o=r.operation,c=h.context;
      const db=driver==="node:sqlite"?new DatabaseSync(h.databasePath):new BetterSqlite(h.databasePath);
      try{
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        const publication:PublicationMutationSql={execute(sql,bindings=[]){assert.deepEqual(bindings,[]);db.exec(sql);},queryOne(){assert.fail("no fabricated read");},queryAll(){assert.fail("no fabricated read");},withSavepoint(){assert.fail("no fabricated transaction");}};
        for(const fragment of fragments)fragment.install(publication);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){const q=db.prepare(sql);return{all(...bindings){return q.all(...bindings) as Row[];},get(...bindings){return q.get(...bindings) as Row|undefined;}};}};
        installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
        for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)db.exec(object.sql);
        assert.ok(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='web_session_bindings_session_authority_complete'").get(),"frozen R guard remains required");
        function all(sql:string,bindings:readonly Value[]=[]):Row[]{
          const q=db.prepare(sql);if("setReadBigInts" in q)q.setReadBigInts(true);else q.safeIntegers(true);
          return q.all(...bindings) as Row[];
        }
        const baseline=nodeTables.map(table=>all(`SELECT count(*) AS n FROM ${table}`)[0]!.n);
        const baselineRows=nodeTables.map(table=>all(`SELECT * FROM ${table}`));
        function insert(table:string,row:Row,clock=false){
          const databaseTime=(name:string)=>table==="platform_session_execution"&&name==="updated_at_ms";
          const columns=Object.keys(row),values:string[]=columns.map(name=>databaseTime(name)?SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL:"?");
          if(clock){columns.push("committed_at_ms");values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)");}
          db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${values.join(",")})`).run(...Object.entries(row).filter(([name])=>!databaseTime(name)).map(([,value])=>value));
        }
        const S={org_id:r.orgId,agent_id:r.agentId,session_id:r.sessionId};
        const web={application_id:r.applicationId,installation_id:r.installationId,conversation_id:r.conversationId};
        const C={config_version:r.configVersion,configuration_digest:Buffer.from(r.configurationDigest).toString("hex"),resolved_bundle_digest:Buffer.from(r.resolvedBundleDigest).toString("hex")};
        db.exec("BEGIN IMMEDIATE");
        insert("web_registry_write_operations",{...S,...web,operation_id:o.operationId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          authorizing_action:"SESSION_CREATE",fact_kind:"SESSION_BINDING",canonical_request_bytes:o.requestCanonicalBytes,canonical_request_digest:o.requestDigest,
          assertion_id:o.assertionId,audit_event_id:o.auditEventId,trace_id:o.traceId,executor_service_principal_id:c.servicePrincipalId,
          issued_at_ms:o.issuedAtMs,expires_at_ms:o.expiresAtMs,...C,session_binding_fact_operation_id:o.operationId},true);
        const time=all("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?",[o.operationId])[0]!.committed_at_ms;
        assert.equal(typeof time,"bigint");const birthTime=time as bigint;
        insert("platform_actor_assertions",{...S,...web,assertion_id:o.assertionId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          write_operation_id:o.operationId,action:"SESSION_CREATE",authorization_plane:"INTERACTION",authorizing_action:"SESSION_CREATE",
          matched_subject_kind:"ROLE",matched_subject_issuer:c.issuer,matched_subject_id:c.roleSubjectId,authorization_revision:1n,
          conversation_revision:1n,conversation_agent_revision:1n,interaction_grant_revision:1n,trace_id:o.traceId,expires_at_ms:o.expiresAtMs,created_at_ms:birthTime});
        insert("platform_sessions",{...S,title:r.title,status:"ACTIVE",created_config_version:r.configVersion,created_configuration_digest:C.configuration_digest,
          created_resolved_bundle_digest:C.resolved_bundle_digest,created_by_actor_id:r.request.actorId,created_by_actor_assertion_id:o.assertionId,created_trace_id:o.traceId,created_at_ms:birthTime});
        if(omit!=="transcript")insert("platform_session_transcript_versions",{...S,transcript_version:0n,committed_transcript_head:null,publication_mutation_id:null});
        if(omit!=="workspace")insert("platform_session_workspace_versions",{...S,workspace_version:0n,workspace_manifest_id:null,workspace_state:"ABSENT",publication_mutation_id:null});
        const hasExecution=!["transcript","workspace","execution"].includes(omit);
        if(hasExecution){
          insert("platform_session_execution",{...S,lifecycle_state:"NEW",prepared_route_id:null,current_route_id:null,current_generation:null,next_generation:1n,
            admission_state:"OPEN",last_lifecycle_reconciliation_id:null,current_turn_id:null,current_admin_operation_id:null,committed_transcript_head:null,
            transcript_version:0n,workspace_manifest_id:null,workspace_version:0n,cwd:"/workspace",agent_env_json:"{}",row_version:0n,updated_at_ms:birthTime});
          const scopeTime=omit==="scope-time"?birthTime+1n:birthTime;
          if(omit!=="lazy")insert("route_scopes",{...S,scope_id:"session-lazy:"+[r.orgId,r.agentId,r.sessionId].map(v=>Buffer.from(v).toString("hex").toUpperCase()).join(":"),
            scope_kind:"SESSION_LAZY",epoch:0n,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1n,created_at_ms:scopeTime,updated_at_ms:scopeTime});
          if(omit!=="allocator")insert("platform_workspace_generation_allocators",{...S,next_manifest_generation:1n,created_at_ms:omit==="allocator-time"?birthTime+1n:birthTime});
          if(omit==="execution-cwd")db.exec(`UPDATE platform_session_execution SET cwd='/workspace/changed',row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})`);
        }
        if(omit!=="audit")insert("platform_actor_audit_events",{...S,...web,audit_event_id:o.auditEventId,actor_assertion_id:o.assertionId,write_operation_id:o.operationId,
          audit_action:"SESSION_CREATED",actor_id:r.request.actorId,executor_service_principal_id:c.servicePrincipalId,trace_id:o.traceId,created_at_ms:birthTime,...C});
        const bind=()=>insert("web_session_bindings",{...S,...web,write_operation_id:o.operationId});
        if(omit==="none"){
          bind();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
          const graph=Object.create(null) as Record<string,unknown> & B1GenesisRawGraphV12;
          for(const [index,name]of ["operation","assertion","session","transcript","workspace","execution","lazy","allocator","audit","binding"].entries()){
            const table=nodeTables[index]!;
            const rows=all(`SELECT * FROM ${table} WHERE org_id=? AND agent_id=? AND session_id=?`,[r.orgId,r.agentId,r.sessionId]);
            graph[name]=Object.freeze(rows.map(row=>Object.freeze(Object.assign(Object.create(null),Object.fromEntries(Object.entries(row).map(([key,value])=>[key,Object.freeze(Object.assign(Object.create(null),{
              storageClass:value===null?"null":typeof value==="bigint"?"integer":typeof value==="string"?"text":"blob",value:typeof value==="string"?Buffer.from(value):value}))]))))));
          }
          assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(r,Object.freeze(graph) as B1GenesisRawGraphV12)),"COMPLETE");
          const allocatorBefore=all("SELECT * FROM platform_workspace_generation_allocators");
          const executionBefore=all("SELECT * FROM platform_session_execution");
          for(const recursive of [0,1]){
            db.exec(`PRAGMA recursive_triggers=${recursive}`);
            for(const next of [1n,2n,3n,0n]){
              assert.throws(()=>db.prepare("UPDATE platform_workspace_generation_allocators SET next_manifest_generation=?").run(next),
                /Workspace allocator advance lacks its exact candidate/u,"standalone counter change is not an allocation");
              assert.deepEqual(all("SELECT * FROM platform_workspace_generation_allocators"),allocatorBefore);
              assert.deepEqual(all("SELECT * FROM platform_session_execution"),executionBefore,"allocation identity never changes PSE");
            }
            const allocatorRow=allocatorBefore[0]!;
            const columns=Object.keys(allocatorRow),values=Object.values(allocatorRow);
            for(const verb of ["INSERT OR REPLACE","REPLACE","INSERT"]){
              const suffix=verb==="INSERT"?" ON CONFLICT(org_id,agent_id,session_id) DO UPDATE SET next_manifest_generation=excluded.next_manifest_generation":"";
              assert.throws(()=>db.prepare(`${verb} INTO platform_workspace_generation_allocators (${columns.join(",")}) VALUES (${columns.map(()=>"?").join(",")})${suffix}`).run(...values),
                /B1 Workspace allocator birth is not exact/u);
            }
            assert.throws(()=>db.exec("DELETE FROM platform_workspace_generation_allocators"),/B1 Workspace allocator is retained/u);
            assert.deepEqual(all("SELECT * FROM platform_workspace_generation_allocators"),allocatorBefore);
            assert.deepEqual(all("SELECT * FROM platform_session_execution"),executionBefore);
          }
          db.exec("PRAGMA recursive_triggers=ON");
        }else{
          if(omit==="binding")assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
          else assert.throws(bind,omit==="audit"?/B1 genesis authority graph is incomplete|Registry Session authority graph is incomplete/u:/B1 genesis authority graph is incomplete/u);
          db.exec("ROLLBACK");assert.deepEqual(nodeTables.map(table=>all(`SELECT count(*) AS n FROM ${table}`)[0]!.n),baseline);
          assert.deepEqual(nodeTables.map(table=>all(`SELECT * FROM ${table}`)),baselineRows,"rollback retains exact preexisting rows");
        }
      }finally{if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
    });
}
