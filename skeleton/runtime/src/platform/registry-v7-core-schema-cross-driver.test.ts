import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertRegistryV7CoreSchema,
  REGISTRY_V7_CORE_SCHEMA_FRAGMENT,
  REGISTRY_V7_CORE_SCHEMA_OBJECTS,
} from "./registry-v7-core-schema.ts";

interface Driver {
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  queryOne<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  queryAll<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  begin(): void;
  rollback(): void;
  close(): void;
}

function configureBetter(): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  return {
    get inTransaction() {
      return database.inTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
    },
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
  };
}

function configureNode(): Driver {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return {
    get inTransaction() {
      return database.isTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
    },
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
  };
}

function mutationFacade(driver: Driver): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("Registry-v7 core cross-driver installation must not request a savepoint");
    },
  };
}

function readFacade(driver: Driver): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
  };
}

function explicitSchemaBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(
    `SELECT type, name, tbl_name, hex(sql) AS sql_hex
       FROM sqlite_schema
      WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
      ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
  ).map((row) => ({ ...row }));
}

test("Better and node SQLite install identical Registry-v7 core schema bytes and rollback", () => {
  const drivers = [configureBetter(), configureNode()];
  try {
    const snapshots: Array<readonly Record<string, unknown>[]> = [];
    for (const driver of drivers) {
      driver.begin();
      REGISTRY_V7_CORE_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertRegistryV7CoreSchema(readFacade(driver));
      snapshots.push(explicitSchemaBytes(driver));
      driver.rollback();
      assert.deepEqual(explicitSchemaBytes(driver), []);
    }
    assert.deepEqual(snapshots[0], snapshots[1]);
  } finally {
    for (const driver of drivers) driver.close();
  }
});

test("Better and node SQLite both enforce SESSION_TREE_NAVIGATION as an exact Session-scoped action", () => {
  const drivers = [configureBetter(), configureNode()];
  const id = (prefix: string, character: string): string => prefix + character.repeat(22);
  const agentId = id("agt_", "A");
  const actorId = id("act_", "B");
  const authSessionId = id("was_", "C");
  const sessionId = id("ses_", "D");
  const traceId = id("trc_", "E");
  const objectSql = (name: string): string => {
    const object = REGISTRY_V7_CORE_SCHEMA_OBJECTS.find((candidate) => candidate.name === name);
    assert.ok(object, `missing Registry-v7 object ${name}`);
    return object.sql;
  };
  const insertAssertion = `INSERT INTO platform_actor_assertions(
    assertion_id, org_id, actor_id, auth_session_id, action,
    application_id, conversation_id, agent_id, session_id,
    matched_subject_kind, matched_subject_issuer, matched_subject_id,
    conversation_row_version, allowlist_row_version, grant_row_version,
    trace_id, identity_expires_at_ms, created_at_ms
  ) VALUES (
    ?, 'org', ?, ?, ?, ?, ?, ?, ?,
    'ACTOR', '', ?, 1, 1, 1, ?, 900000, 0
  )`;

  try {
    for (const driver of drivers) {
      driver.execute("PRAGMA foreign_keys = OFF");
      driver.begin();
      for (const name of [
        "web_session_bindings",
        "web_interaction_action_grants",
        "platform_actor_assertions",
        "platform_actor_assertions_web_session_binding_scope",
      ]) {
        driver.execute(objectSql(name));
      }
      driver.execute(
        `INSERT INTO web_session_bindings(
          org_id, agent_id, session_id, application_id, conversation_id
        ) VALUES ('org', ?, ?, 'web', 'conversation')`,
        [agentId, sessionId],
      );
      driver.execute(
        `INSERT INTO web_interaction_action_grants(
          org_id, application_id, conversation_id, agent_id, action,
          subject_kind, subject_issuer, subject_id, status, row_version,
          updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
        ) VALUES (
          'org', 'web', 'conversation', ?, 'SESSION_TREE_NAVIGATION',
          'ACTOR', '', ?, 'ACTIVE', 1, 'registry', ?, 0, 0
        )`,
        [agentId, actorId, traceId],
      );
      assert.throws(
        () => driver.execute(
          `INSERT INTO web_interaction_action_grants(
            org_id, application_id, conversation_id, agent_id, action,
            subject_kind, subject_issuer, subject_id, status, row_version,
            updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
          ) VALUES (
            'org', 'web', 'conversation', ?, 'SESSION_TREE_NAVIGATION_ALIAS',
            'ACTOR', '', ?, 'ACTIVE', 1, 'registry', ?, 0, 0
          )`,
          [agentId, actorId, traceId],
        ),
        /constraint failed/iu,
      );
      driver.execute(insertAssertion, [
        id("asn_", "F"),
        actorId,
        authSessionId,
        "SESSION_TREE_NAVIGATION",
        "web",
        "conversation",
        agentId,
        sessionId,
        actorId,
        traceId,
      ]);
      assert.deepEqual(
        { ...driver.queryOne<Record<string, unknown>>(
          "SELECT action, session_id FROM platform_actor_assertions WHERE assertion_id = ?",
          [id("asn_", "F")],
        ) },
        { action: "SESSION_TREE_NAVIGATION", session_id: sessionId },
      );
      assert.throws(
        () => driver.execute(insertAssertion, [
          id("asn_", "G"),
          actorId,
          authSessionId,
          "SESSION_TREE_NAVIGATION",
          "web",
          "conversation",
          agentId,
          id("ses_", "H"),
          actorId,
          traceId,
        ]),
        /Web Session binding scope mismatch/iu,
      );
      assert.throws(
        () => driver.execute(insertAssertion, [
          id("asn_", "I"),
          actorId,
          authSessionId,
          "SESSION_TREE_NAVIGATION_ALIAS",
          "web",
          "conversation",
          agentId,
          sessionId,
          actorId,
          traceId,
        ]),
        /constraint failed/iu,
      );
      driver.rollback();
      assert.deepEqual(explicitSchemaBytes(driver), []);
    }
  } finally {
    for (const driver of drivers) driver.close();
  }
});
