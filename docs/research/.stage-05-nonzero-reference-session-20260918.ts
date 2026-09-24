// GENERATED research fixture; all schema install/genesis bytes retained.
/** Test-only complete B1 Session and frozen P/A setup; no production provider or abbreviated parent DDL. */
import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "../../skeleton/runtime/src/platform/session-authority-v12-cross-guards.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "../../skeleton/runtime/src/platform/sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/deployment-binding-authority-v4-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-workspace-v12-schema.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/platform/session-retirement-v12-schema.ts";
import type { PublicationMutationSql } from "../../skeleton/runtime/src/platform/control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../../skeleton/runtime/src/scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../../skeleton/runtime/src/rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../../skeleton/runtime/src/scope-claim-recovery-authority-schema-v12.ts";

const fragments=[SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];

import { createB1RealParentContext } from "./.stage-05-nonzero-reference-context-20260918.ts";
import { SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL } from "../../skeleton/runtime/src/platform/session-execution-v12-schema.ts";
type Value=string|bigint|number|Uint8Array|null;
type Row=Record<string,Value>;
export type SessionGenesisPseProbeForTestV12 = (row: Readonly<Row>, attempt: (candidate: Row, explicitTime?: bigint) => void,
  read: (sql: string, bindings?: readonly Value[]) => Row[]) => void;
import { createCanonicalFinalV12SandboxProfile } from "../../skeleton/runtime/src/platform/sandbox-profile-v1.ts";
import { loadCanonicalFinalV12ModelProfile } from "../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts";

export async function createRealSessionGraphV12(t: TestContext, driver: "node:sqlite" | "better-sqlite3", configurationCount: 1 | 2 = 1, sessionCount: 1 | 2 = 1,
  beforeSessionGenesisForSchemaCorruptionTestOnly?: (database: DatabaseSync | BetterSqlite.Database) => void,
  beforePseBirthForTestOnly?: SessionGenesisPseProbeForTestV12,
  omitGenesisParentForTestOnly?: "product" | "transcript" | "workspace",
  retainConfigurationPublisherForTestOnly = false) {
  if (retainConfigurationPublisherForTestOnly) assert.equal(driver,"node:sqlite","retained R writer must not coexist with another native writer library");
  const h=await createB1RealParentContext(t,configurationCount,sessionCount,retainConfigurationPublisherForTestOnly),c=h.context;
  const db=driver==="node:sqlite"?new DatabaseSync(h.databasePath):new BetterSqlite(h.databasePath);
  let assertRejectedGenesisRollbackForTestOnly:(()=>void)|undefined;
  try {
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        const publication:PublicationMutationSql={execute(sql,bindings=[]){assert.deepEqual(bindings,[]);db.exec(sql);},queryOne(){assert.fail("no fabricated read");},queryAll(){assert.fail("no fabricated read");},withSavepoint(){assert.fail("no fabricated transaction");}};
        for(const fragment of fragments)fragment.install(publication);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){const q=db.prepare(sql);return{all(...bindings){return q.all(...bindings) as Row[];},get(...bindings){return q.get(...bindings) as Row|undefined;}};}};
        installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
        for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)db.exec(object.sql);
        assert.ok(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='web_session_bindings_session_authority_complete'").get(),"frozen R guard remains required");
        beforeSessionGenesisForSchemaCorruptionTestOnly?.(db);
        function all(sql:string,bindings:readonly Value[]=[]):Row[]{
          const q=db.prepare(sql);if("setReadBigInts" in q)q.setReadBigInts(true);else q.safeIntegers(true);
          return q.all(...bindings) as Row[];
        }
        function insert(table:string,row:Row,clock=false){
          const write=(row:Row,explicitTime?:bigint)=>{
          const databaseTime=(name:string)=>table==="platform_session_execution"&&name==="updated_at_ms"&&explicitTime===undefined;
          if(explicitTime!==undefined)row={...row,updated_at_ms:explicitTime};
          const columns=Object.keys(row),values:string[]=columns.map(name=>databaseTime(name)?SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL:"?");
          if(clock){columns.push("committed_at_ms");values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)");}
          db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${values.join(",")})`).run(...Object.entries(row).filter(([name])=>!databaseTime(name)).map(([,value])=>value));
          };
          // Only the test callback may attempt an invalid physical PSE birth. All actual
          // Session/assertion/proof parents have already been inserted; the original
          // row is then inserted unchanged and the binding-last COMMIT must succeed.
          if(table==="platform_session_execution")beforePseBirthForTestOnly?.({...row},write,all);
          write(row);
        }
        if(omitGenesisParentForTestOnly!==undefined){
          const tables=["web_registry_write_operations","platform_actor_assertions","platform_sessions","platform_session_transcript_versions",
            "platform_session_workspace_versions","platform_session_execution","route_scopes","platform_workspace_generation_allocators",
            "platform_actor_audit_events","web_session_bindings"];
          const baseline=tables.map(table=>all("SELECT * FROM "+table));
          assertRejectedGenesisRollbackForTestOnly=()=>assert.deepEqual(tables.map(table=>all("SELECT * FROM "+table)),baseline,
            "deliberately omitted genesis parent must roll back all actual preexisting rows exactly");
        }
        const sessions=h.genesisRequests.map(r=>({r,
          S:{org_id:r.orgId,agent_id:r.agentId,session_id:r.sessionId},
          C:{config_version:r.configVersion,configuration_digest:Buffer.from(r.configurationDigest).toString("hex"),resolved_bundle_digest:Buffer.from(r.resolvedBundleDigest).toString("hex")}}));
        for(const {r,S,C} of sessions){
        const o=r.operation;
        const web={application_id:r.applicationId,installation_id:r.installationId,conversation_id:r.conversationId};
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
        if(omitGenesisParentForTestOnly!=="product")insert("platform_sessions",{...S,title:r.title,status:"ACTIVE",created_config_version:r.configVersion,created_configuration_digest:C.configuration_digest,
          created_resolved_bundle_digest:C.resolved_bundle_digest,created_by_actor_id:r.request.actorId,created_by_actor_assertion_id:o.assertionId,created_trace_id:o.traceId,created_at_ms:birthTime});
        if(omitGenesisParentForTestOnly!=="transcript")insert("platform_session_transcript_versions",{...S,transcript_version:0n,committed_transcript_head:null,publication_mutation_id:null});
        if(omitGenesisParentForTestOnly!=="workspace")insert("platform_session_workspace_versions",{...S,workspace_version:0n,workspace_manifest_id:null,workspace_state:"ABSENT",publication_mutation_id:null});
          insert("platform_session_execution",{...S,lifecycle_state:"NEW",prepared_route_id:null,current_route_id:null,current_generation:null,next_generation:1n,
            admission_state:"OPEN",last_lifecycle_reconciliation_id:null,current_turn_id:null,current_admin_operation_id:null,committed_transcript_head:null,
            transcript_version:0n,workspace_manifest_id:null,workspace_version:0n,cwd:"/workspace",agent_env_json:"{}",row_version:0n,updated_at_ms:birthTime});
          const scopeTime=birthTime;
          insert("route_scopes",{...S,scope_id:"session-lazy:"+[r.orgId,r.agentId,r.sessionId].map(v=>Buffer.from(v).toString("hex").toUpperCase()).join(":"),
            scope_kind:"SESSION_LAZY",epoch:0n,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1n,created_at_ms:scopeTime,updated_at_ms:scopeTime});
          insert("platform_workspace_generation_allocators",{...S,next_manifest_generation:1n,created_at_ms:birthTime});
        insert("platform_actor_audit_events",{...S,...web,audit_event_id:o.auditEventId,actor_assertion_id:o.assertionId,write_operation_id:o.operationId,
          audit_action:"SESSION_CREATED",actor_id:r.request.actorId,executor_service_principal_id:c.servicePrincipalId,trace_id:o.traceId,created_at_ms:birthTime,...C});
        const bind=()=>insert("web_session_bindings",{...S,...web,write_operation_id:o.operationId});
    bind();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
        }
    const {S,C,r}=sessions[0]!;
    db.exec("BEGIN IMMEDIATE");
    const image="registry.example/agent-runtime@sha256:"+"a".repeat(64);
    const sandbox=createCanonicalFinalV12SandboxProfile({configuredImageReference:image,resourceLimits:{commandDurationMs:30000,cpuMillis:1000,memoryBytes:536870912,outputBytesMax:1048576,pidsMax:256,turnDurationMs:120000,workspaceBytesMax:1073741824,workspaceFilesMax:100000}});
    const model=loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:"https://relay.example.test/openai/v1",AGENT_MODEL:"gpt-5.6-sol",AGENT_EFFORT:"high"});
    db.prepare("INSERT INTO platform_sandbox_profiles VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(sandbox.sandboxProfileId,sandbox.sandboxProfileDigest,"DOCKER_PREVIEW",image,sandbox.baseImageDigest,sandbox.resourceLimitsDigest,sandbox.networkPolicyDigest,sandbox.guestContractDigest,sandbox.canonicalProfileBytes,c.servicePrincipalId,"seed","scope-test",0);
    db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(model.profileDigest,model.canonicalBytes,model.source.provider,model.source.api,model.source.baseUrl,model.source.modelId,model.source.effort,1,"text",400000,128000,c.servicePrincipalId,"seed","scope-test",0);
    db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,1,?,?,?,0)").run(model.profileDigest,sandbox.sandboxProfileId,sandbox.sandboxProfileDigest);
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    return {db,all,insert,S,C,r,c,model,sandbox,image,sessions,databasePath:h.databasePath,configurationPublisherForTestOnly:h.configurationPublisherForTestOnly};
  } catch (error) {
    if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");
    try{assertRejectedGenesisRollbackForTestOnly?.();}finally{db.close();}throw error;
  }
}

/** Exact installed DDL for trusted schema-corruption probes, never abbreviated parent fixtures.
 * The source graph first proves real Session genesis and all foreign keys. Replaying only its
 * unchanged DDL gives an empty full composition for destructive negative tests, not an authorized
 * data graph or another production opener. Callers retain their own DDL transaction and connection.
 */
export async function readCompleteSessionSchemaForTestV12(t: TestContext, driver: "node:sqlite" | "better-sqlite3") {
  const h = await createRealSessionGraphV12(t, driver);
  try {
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    assert.equal(h.all("SELECT count(*) AS n FROM platform_session_transcript_versions")[0]!.n, 1n);
    assert.equal(h.all("SELECT count(*) AS n FROM platform_session_workspace_versions")[0]!.n, 1n);
    return Object.freeze(h.all("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY rowid")
      .map(row => {
        for (const field of ["type", "name", "tbl_name", "sql"]) assert.equal(typeof row[field], "string");
        return Object.freeze({ type: String(row.type), name: String(row.name), table: String(row.tbl_name), sql: String(row.sql) });
      }));
  } finally { h.db.close(); }
}
