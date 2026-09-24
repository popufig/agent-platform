import { DatabaseSync } from "node:sqlite";
import BetterSqlite3 from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/node_modules/better-sqlite3/lib/index.js";
import { REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/registry-admin-policy-v12-publication-contribution.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/platform/canonical-final-v12-model-profile.ts";

for (const [name, db] of [["node:sqlite", new DatabaseSync(":memory:")], ["better-sqlite3", new BetterSqlite3(":memory:")]] as const) {
  try {
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF;");
    const facade = { execute(sql: string) { db.exec(sql); } };
    db.exec("BEGIN IMMEDIATE");
    for (const fragment of [...REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS,
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT, SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,
      B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT, SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
      SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT, SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
      SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT, ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
      ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT]) fragment.install(facade as never);
    db.exec(PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL);
    for (const sql of PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS) db.exec(sql);
    db.exec("COMMIT");
    const tables = db.prepare("SELECT name FROM main.sqlite_schema WHERE type='table' ORDER BY name").all() as { name: string }[];
    const present = new Set(tables.map((row) => row.name));
    const missing: { child: string; parent: string }[] = [];
    for (const row of tables) {
      const parents = db.prepare("SELECT DISTINCT [table] AS name FROM pragma_foreign_key_list(?)").all(row.name) as { name: string }[];
      for (const parent of parents) if (!present.has(parent.name)) missing.push({ child: row.name, parent: parent.name });
    }
    const probes = [
      ["fresh PSE with every optional selector NULL", `EXPLAIN INSERT INTO main.platform_session_execution (
        org_id,agent_id,session_id,lifecycle_state,prepared_route_id,current_route_id,current_generation,next_generation,
        admission_state,last_lifecycle_reconciliation_id,current_turn_id,current_admin_operation_id,
        committed_transcript_head,transcript_version,workspace_manifest_id,workspace_version,cwd,agent_env_json,row_version,updated_at_ms
      ) VALUES ('org','agt_aaaaaaaaaaaaaaaaaaaaaa','ses_aaaaaaaaaaaaaaaaaaaaaa','NEW',NULL,NULL,NULL,1,
        'OPEN',NULL,NULL,NULL,NULL,0,NULL,0,'/workspace','{}',0,1000)`],
      ["Workspace genesis with NULL manifest and publisher", `EXPLAIN INSERT INTO main.platform_session_workspace_versions
        (org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id)
        VALUES ('org','agt_aaaaaaaaaaaaaaaaaaaaaa','ses_aaaaaaaaaaaaaaaaaaaaaa',0,NULL,'ABSENT',NULL)`],
    ];
    const outcomes = probes.map(([label, sql]) => {
      try { db.prepare(sql!); return { label, outcome: "PREPARED" }; }
      catch (error) { return { label, outcome: "PREPARE_FAILED", message: (error as Error).message }; }
    });
    console.log(JSON.stringify({ driver: name,
      foreignKeys: db.prepare("PRAGMA foreign_keys").get(),
      missing, outcomes, changes: db.prepare("SELECT total_changes() AS count").get() }, null, 2));
  } finally { db.close(); }
}
