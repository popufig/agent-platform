/** Complete imported physical-owner composition only; zero authority DML or publication credit. */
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
type Row=Record<string,null|number|bigint|string|Uint8Array>;
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  for(const tamper of ["none","blanket-claim","branch-bypass","nonbinary","local-claim","missing-lazy-owner","missing-failed-owner","nullable-fleet-claim"] as const)
    test(`${driver}: complete composition ${tamper}`,()=>{
      const db=driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");
      try{
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        let changed=0;
        const writer:PublicationMutationSql={
          execute(sql,bindings=[]){assert.deepEqual(bindings,[]);
            if(sql.startsWith("CREATE TABLE route_batches (")&&tamper!=="none"){
              const before=sql;
              if(tamper==="blanket-claim")sql=sql.replace("scope_claim_id TEXT COLLATE BINARY,","scope_claim_id TEXT COLLATE BINARY NOT NULL,");
              if(tamper==="branch-bypass")sql=sql.replace("scope_kind = 'FLEET' AND batch_kind = 'FLEET'","scope_kind = 'FLEET' OR batch_kind = 'FLEET'");
              if(tamper==="nonbinary")sql=sql.replace("scope_claim_kind TEXT COLLATE BINARY,","scope_claim_kind TEXT COLLATE NOCASE,");
              if(tamper==="local-claim")sql=sql.replace("scope_kind = 'SESSION_LAZY' AND scope_claim_id IS NULL", "scope_kind = 'SESSION_LAZY' AND 1");
              if(tamper==="missing-lazy-owner")sql=sql.replace("AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL", "AND failed_recovery_operation_id IS NULL");
              if(tamper==="missing-failed-owner")sql=sql.replace("AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL", "AND session_lazy_startup_id IS NULL");
              if(tamper==="nullable-fleet-claim")sql=sql.replace("scope_kind = 'FLEET' AND scope_claim_id IS NOT NULL", "scope_kind = 'FLEET' AND 1");
              assert.notEqual(sql,before);changed++;
            }db.exec(sql);
          },queryOne(){assert.fail("no fabricated installation read");},queryAll(){assert.fail("no fabricated installation read");},withSavepoint(){assert.fail("no fabricated transaction");},
        };
        for(const fragment of fragments)fragment.install(writer);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
          PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){
          const statement=db.prepare(sql);return {all(...bindings:string[]){return statement.all(...bindings) as Row[];},get(...bindings:string[]){return statement.get(...bindings) as Row|undefined;}};
        }};
        if(tamper==="none"){
          installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
          SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT.install(writer);
          assert.equal(db.prepare("SELECT * FROM pragma_foreign_key_check").all().length,0);
          assert.equal(db.prepare("SELECT * FROM fleet_rotate_concrete_child").all().length,0);
          assert.ok(db.prepare("SELECT name FROM sqlite_schema WHERE name='fleet_scope_claim_recovery'").get());
          // Compile every table's trigger/FK programs without executing row DML.
          // Empty foreign_key_check alone cannot detect missing trigger-body columns.
          const tables=db.prepare("SELECT name FROM main.sqlite_schema WHERE type='table' AND sql IS NOT NULL ORDER BY name").all() as Array<{name:string}>;
          for(const {name} of tables){
            const columns=db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE hidden=0 ORDER BY cid").all(name) as Array<{name:string}>;
            const quoted=JSON.stringify(name),assignments=columns.map(c=>`${JSON.stringify(c.name)}=${JSON.stringify(c.name)}`).join(",");
            for(const sql of [`INSERT INTO main.${quoted} DEFAULT VALUES`,`UPDATE main.${quoted} SET ${assignments} WHERE 0`,`DELETE FROM main.${quoted} WHERE 0`])
              assert.ok(db.prepare(`EXPLAIN ${sql}`).all().length>0,sql);
          }
        }else{
          assert.equal(changed,1);
          assert.throws(()=>installRotateAuthoritySchemaV12(facade),/route batch branch contract is not exact/u);
          assert.equal(db.prepare("SELECT name FROM sqlite_schema WHERE name='fleet_rotate_operation'").all().length,0,"failed nested installation rolls back");
        }
        assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
      }finally{db.close();}
    });
}
