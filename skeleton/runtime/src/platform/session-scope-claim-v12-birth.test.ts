/** Real full-schema scope-claim statement/rollback checks; missing initial child never earns COMMIT credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS } from "./registry-admin-policy-v12-publication-contribution.ts";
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
import { SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT } from "./session-authority-v12-cross-guards.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

const fragments=[...REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS,SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];

import { createCanonicalFinalV12SandboxProfile } from "./sandbox-profile-v1.ts";
import { loadCanonicalFinalV12ModelProfile } from "./canonical-final-v12-model-profile.ts";

type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const uuid = (c: string) => c.repeat(8)+"-"+c.repeat(4)+"-4"+c.repeat(3)+"-8"+c.repeat(3)+"-"+c.repeat(12);
const scope = "a".repeat(32), otherScope = "b".repeat(32);
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
    const writer: PublicationMutationSql = {execute(sql, bindings=[]) {assert.deepEqual(bindings, []);db.exec(sql);},
      queryOne(){assert.fail("no synthetic read");},queryAll(){assert.fail("no synthetic read");},withSavepoint(){assert.fail("no synthetic transaction");}};
    for (const fragment of fragments) fragment.install(writer);
    for (const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
      PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT]) db.exec(sql);
    const facade: AuthoritySchemaSqlV12 = {exec(sql){db.exec(sql);},prepare(sql){const q=db.prepare(sql);return {all(...bindings){return q.all(...bindings) as Row[];},get(...bindings){return q.get(...bindings) as Row|undefined;}};}};
    installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT.install(writer);
    const image="registry.example/agent-runtime@sha256:"+"a".repeat(64);
    const sandbox=createCanonicalFinalV12SandboxProfile({configuredImageReference:image,resourceLimits:{commandDurationMs:30000,cpuMillis:1000,memoryBytes:536870912,outputBytesMax:1048576,pidsMax:256,turnDurationMs:120000,workspaceBytesMax:1073741824,workspaceFilesMax:100000}});
    const model=loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:"https://relay.example.test/openai/v1",AGENT_MODEL:"gpt-5.6-sol",AGENT_EFFORT:"high"});
    db.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)").run("scope-test-service");
    db.prepare("INSERT INTO platform_sandbox_profiles VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(sandbox.sandboxProfileId,sandbox.sandboxProfileDigest,"DOCKER_PREVIEW",image,sandbox.baseImageDigest,sandbox.resourceLimitsDigest,sandbox.networkPolicyDigest,sandbox.guestContractDigest,sandbox.canonicalProfileBytes,"scope-test-service","seed","scope-test",0);
    db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(model.profileDigest,model.canonicalBytes,model.source.provider,model.source.api,model.source.baseUrl,model.source.modelId,model.source.effort,1,"text",400000,128000,"scope-test-service","seed","scope-test",0);
    db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,1,?,?,?,0)").run(model.profileDigest,sandbox.sandboxProfileId,sandbox.sandboxProfileDigest);
    for(const id of [scope,otherScope])db.prepare("INSERT INTO route_scopes(scope_id,scope_kind,org_id,agent_id,session_id,epoch,state,current_batch_id,next_command_claim_epoch,created_at_ms,updated_at_ms) VALUES (?,'FLEET',NULL,NULL,NULL,0,'IDLE',NULL,1,0,0)").run(id);
    db.exec("UPDATE route_scopes SET next_command_claim_epoch=2");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
    return db;
  }
  function insert(db: ReturnType<typeof open>, table: string, row: Row, verb="INSERT", suffix="", clock=true) {
    const columns=Object.keys(row), values=columns.map(c=>clock&&c==="created_at_ms"?NOW:clock&&c==="lease_deadline_at_ms"?NOW+"+60000":"?");
    return db.prepare(verb+" INTO "+table+" ("+columns.join(",")+") VALUES ("+values.join(",")+")"+suffix).run(...columns.filter(c=>!clock||(c!=="created_at_ms"&&c!=="lease_deadline_at_ms")).map(c=>row[c]!));
  }
  function claim(): Row {return {claim_id:uuid("a"),scope_id:scope,claim_epoch:1n,kind:"UP",claim_shape:"UP_FROM_IDLE",command_id:uuid("b"),immutable_request_digest:"c".repeat(64),accepted_scope_state:"IDLE",accepted_scope_epoch:0n,accepted_batch_id:null,no_lifecycle_child_mode:null,initial_child_ordinal:1n,initial_child_kind:"STARTUP_BATCH",initial_child_authority_id:uuid("c"),created_deployment_epoch:1n,owner_epoch:1n,owner_deployment_epoch:1n,close_turn_admission:1n,close_non_lifecycle_admin_admission:1n,lease_owner_id:"owner",lease_verifier:Buffer.alloc(32,1),lease_deadline_at_ms:0n,state:"RUNNING",release_reason:null,created_at_ms:0n,released_at_ms:null};}
  function rows(db:ReturnType<typeof open>,table:string):Row[]{const q=db.prepare("SELECT rowid,* FROM "+table+" ORDER BY rowid");if("setReadBigInts"in q)q.setReadBigInts(true);else q.safeIntegers(true);return q.all() as Row[];}
  test(driver+": real claim identity is explicitly NOT NULL",()=>{
    const db=open();try{assert.equal((db.prepare("SELECT [notnull] AS n FROM pragma_table_xinfo('fleet_scope_command_claim') WHERE name='claim_id'").get() as {n:number}).n,1);}
    finally{db.close();}
  });
  for (const variant of ["complete-prefix","gap-prefix","unallocated","skipped-epoch","wrong-epoch","wrong-snapshot","owner-epoch","owner-deployment","created-deployment","expired","caller-time","null-id","zero-rowid"] as const)
    test(driver+": scope claim birth "+variant,()=>{
      const db=open();try{
        const before=rows(db,"route_scopes");db.exec("BEGIN IMMEDIATE");const row=claim();
        if(variant==="gap-prefix"){db.exec("UPDATE route_scopes SET next_command_claim_epoch=10 WHERE scope_id='"+scope+"'");row.claim_epoch=9n;}
        if(variant==="unallocated"){
          row.scope_id="c".repeat(32);
          db.prepare("INSERT INTO route_scopes(scope_id,scope_kind,org_id,agent_id,session_id,epoch,state,current_batch_id,next_command_claim_epoch,created_at_ms,updated_at_ms) VALUES (?,'FLEET',NULL,NULL,NULL,0,'IDLE',NULL,1,0,0)").run(row.scope_id);
        }
        if(variant==="skipped-epoch"){db.exec("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id='"+scope+"'");}
        if(variant==="wrong-epoch")row.claim_epoch=2n;
        if(variant==="wrong-snapshot")row.accepted_scope_epoch=1n;
        if(variant==="owner-epoch")row.owner_epoch=2n;
        if(variant==="owner-deployment")row.owner_deployment_epoch=2n;
        if(variant==="created-deployment")row.created_deployment_epoch=2n;
        if(variant==="null-id")row.claim_id=null;
        if(variant==="zero-rowid")row.rowid=0n;
        if(variant==="expired"||variant==="caller-time"){
          const now=(db.prepare("SELECT "+NOW+" AS now").get() as {now:number}).now;
          row.created_at_ms=variant==="caller-time"?0:now;row.lease_deadline_at_ms=variant==="expired"?0:now+60000;
        }
        if(variant==="complete-prefix"||variant==="gap-prefix"){
          insert(db,"fleet_scope_command_claim",row);
          assert.equal(rows(db,"fleet_scope_command_claim").length,1);
          assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,"missing exact initial child cannot commit");
        }else assert.throws(()=>insert(db,"fleet_scope_command_claim",row,"INSERT","",variant!=="expired"&&variant!=="caller-time"),
          variant==="null-id"?/NOT NULL|scope claim birth authority/u:variant==="zero-rowid"?/storage rowid must be positive/u:/scope claim birth authority/u);
        db.exec("ROLLBACK");assert.deepEqual(rows(db,"route_scopes"),before);assert.deepEqual(rows(db,"fleet_scope_command_claim"),[]);
      }finally{if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
    });
  for(const recursive of [0,1])test(driver+": scope claim/ref replacement and rowid retention recursive="+recursive,()=>{
    const db=open();try{
      db.exec("BEGIN IMMEDIATE");insert(db,"fleet_scope_command_claim",claim());
      const child:Row={scope_claim_id:uuid("a"),scope_claim_epoch:1n,scope_id:scope,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",child_ordinal:1n,child_kind:"STARTUP_BATCH",child_authority_id:uuid("c"),rotate_operation_id:null,batch_id:uuid("c"),drain_id:null,created_at_ms:0n};
      assert.throws(()=>insert(db,"fleet_scope_lifecycle_child_ref",{...child,rowid:0n}),/storage rowid must be positive/u);
      insert(db,"fleet_scope_lifecycle_child_ref",child);db.exec("PRAGMA recursive_triggers="+recursive);
      for(const table of ["fleet_scope_command_claim","fleet_scope_lifecycle_child_ref"]){
        const before=rows(db,table),row={...before[0]!};
        // A retained SELECT projection includes this read-only derived field;
        // replacement attacks must reach the guard using only writable columns.
        if(table==="fleet_scope_command_claim")delete row.released_claim_id;
        for(const verb of ["INSERT OR REPLACE","REPLACE","INSERT OR IGNORE"]){
          assert.throws(()=>insert(db,table,row,verb,"",table==="fleet_scope_command_claim"),/scope .* replacement is forbidden/u);
          assert.deepEqual(rows(db,table),before);
        }
        const conflict=table==="fleet_scope_command_claim"?"claim_id":"scope_claim_id,scope_claim_epoch,child_ordinal";
        assert.throws(()=>insert(db,table,row,"INSERT"," ON CONFLICT("+conflict+") DO UPDATE SET created_at_ms=excluded.created_at_ms",table==="fleet_scope_command_claim"),/scope .* replacement is forbidden/u);
        assert.throws(()=>db.exec("UPDATE "+table+" SET rowid=rowid+100"),/immutable/u);
        assert.throws(()=>db.exec("DELETE FROM "+table),/retained/u);assert.deepEqual(rows(db,table),before);
      }
      const beforeClaims=rows(db,"fleet_scope_command_claim"),old=beforeClaims[0]!;
      for(const domain of ["rowid","claim-id","command-id","running-scope"]){
        const row:Row={...claim(),scope_id:otherScope,claim_id:uuid("d"),command_id:uuid("d"),initial_child_authority_id:uuid("d")};
        if(domain==="rowid")row.rowid=old.rowid!;
        if(domain==="claim-id")row.claim_id=old.claim_id!;
        if(domain==="command-id")row.command_id=old.command_id!;
        if(domain==="running-scope"){
          db.exec("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id='"+scope+"'");
          row.scope_id=scope;row.claim_epoch=2n;
        }
        assert.throws(()=>insert(db,"fleet_scope_command_claim",row,"INSERT OR REPLACE"),/scope claim replacement is forbidden/u,domain);
        assert.deepEqual(rows(db,"fleet_scope_command_claim"),beforeClaims);
      }
      db.exec("ROLLBACK");assert.deepEqual(rows(db,"fleet_scope_command_claim"),[]);assert.deepEqual(rows(db,"fleet_scope_lifecycle_child_ref"),[]);
    }finally{if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
  });
}
