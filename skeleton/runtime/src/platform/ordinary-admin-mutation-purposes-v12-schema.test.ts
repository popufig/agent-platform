import { createLazyFailedBoundaryForTestV12 } from "./session-lifecycle-v12-real-parent-test-support.ts";
import { createOrdinaryCarrierGraphForTestV12, ordinaryCarrierForRealGraphForTestV12, runOrdinaryPurposeGraphForTestV12, createOrdinaryHotGraphForTestV12, type OrdinaryPurposeTestRow } from "./ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts";
import { INTERACTION_TEST_NOW as NOW } from "./session-interaction-v12-real-parent-test-support.ts";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertOrdinaryAdminMutationPurposesV12Schema,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS,
  OrdinaryAdminMutationPurposesV12SchemaError,
} from "./ordinary-admin-mutation-purposes-v12-schema.ts";

const OPERATION_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const OTHER_OPERATION_ID = "bbbbbbbb-bbbb-4bbb-9bbb-bbbbbbbbbbbb";

type Purpose =
  | "CONFIG_RELOAD"
  | "COMPACTION"
  | "RESUME_EVENT"
  | "HIBERNATE"
  | "RESTORE"
  | "ROUTE_REPLACE"
  | "ROUTE_RETIRE";



function configuredDatabase(options: {
  readonly foreignKeys?: boolean;
  readonly recursiveTriggers?: boolean;
  readonly ignoreChecks?: boolean;
} = {}): DatabaseSync {
  const foreignKeys = options.foreignKeys ?? true;
  const recursiveTriggers = options.recursiveTriggers ?? true;
  const ignoreChecks = options.ignoreChecks ?? false;
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: foreignKeys,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${foreignKeys ? "ON" : "OFF"};
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = ${ignoreChecks ? "ON" : "OFF"};
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return database;
}

function readFacade(database: DatabaseSync): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
  };
}

function installSchema(
  database: DatabaseSync,
  afterExecute: (sql: string) => void = () => {},
): void {
  const facade: PublicationMutationSql = {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "ordinary-purpose DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "ordinary-purpose DDL may not end the transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("ordinary-purpose installation must not request a savepoint");
    },
  };
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT.install(facade);
}

/** Test-only exact parent interfaces, not final authority-v12 parent schemas. */


function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected SQLite operation to fail");
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function ownedSchemaBytes(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
    FROM sqlite_schema
    WHERE sql IS NOT NULL
      AND (
        name COLLATE NOCASE IN (
          'platform_ordinary_admin_mutation_purposes',
          'platform_ordinary_admin_mutation_purposes_birth_exact',
          'platform_ordinary_admin_mutation_purposes_no_replace',
          'platform_ordinary_admin_mutation_purposes_immutable',
          'platform_ordinary_admin_mutation_purposes_retained'
        )
        OR tbl_name COLLATE NOCASE IS
             'platform_ordinary_admin_mutation_purposes' COLLATE NOCASE
      )
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all() as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

function expectedSchemaBytes(): readonly Record<string, unknown>[] {
  return [...ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS]
    .sort((left, right) =>
      binaryCompare(left.type, right.type) || binaryCompare(left.name, right.name)
    )
    .map((object) => ({
      type: object.type,
      name: object.name,
      tbl_name: object.table,
      sql_hex: Buffer.from(object.sql, "utf8").toString("hex").toUpperCase(),
    }));
}



test("fragment owns exactly the frozen five objects in caller-controlled order", () => {
  assert.deepEqual(
    ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({
      type,
      name,
      table,
    })),
    [
      ["table", "platform_ordinary_admin_mutation_purposes"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_birth_exact"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_no_replace"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_immutable"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_retained"],
    ].map(([type, name]) => ({ type, name, table: "platform_ordinary_admin_mutation_purposes" })),
  );
  assert.equal(Object.isFrozen(ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS), true);
  for (const object of ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS) {
    assert.equal(Object.isFrozen(object), true);
  }

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    const installed: string[] = [];
    installSchema(database, (sql) => {
      const object = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.find(
        (candidate) => candidate.sql === sql,
      );
      assert.ok(object);
      installed.push(object.name);
    });
    assert.deepEqual(
      installed,
      ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map(({ name }) => name),
    );
    assertOrdinaryAdminMutationPurposesV12Schema(readFacade(database));
    assert.deepEqual(ownedSchemaBytes(database), expectedSchemaBytes());

    const manifest = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS
      .map(({ sql }) => sql)
      .join("\n");
    assert.equal((manifest.match(/CREATE TABLE/gu) ?? []).length, 1);
    assert.equal((manifest.match(/CREATE TRIGGER/gu) ?? []).length, 4);
    assert.equal((manifest.match(/DEFERRABLE INITIALLY DEFERRED/gu) ?? []).length, 1);
    assert.equal((manifest.match(/FOREIGN KEY/gu) ?? []).length, 7);
    assert.match(manifest, /STRICT, WITHOUT ROWID/u);
    assert.doesNotMatch(
      manifest,
      /CREATE (?:UNIQUE )?INDEX|DEFAULT|GENERATED|AUTOINCREMENT|schema_migrations|expected_route_id/iu,
    );
    database.exec("ROLLBACK");
    assert.deepEqual(ownedSchemaBytes(database), []);
  } finally {
    database.close();
  }
});

test("table freezes the exact 21 columns, sole composite primary key, and no rowid or secondary index", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    const columns = database.prepare(
      "PRAGMA table_xinfo(platform_ordinary_admin_mutation_purposes)",
    ).all() as Array<{
      readonly name: string;
      readonly type: string;
      readonly notnull: number;
      readonly dflt_value: string | null;
      readonly pk: number;
      readonly hidden: number;
    }>;
    assert.deepEqual(
      columns.map(({ name, type, notnull, dflt_value, pk, hidden }) => [
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      ]),
      [
        ["org_id", "TEXT", 1, null, 1, 0],
        ["agent_id", "TEXT", 1, null, 2, 0],
        ["session_id", "TEXT", 1, null, 3, 0],
        ["admin_operation_id", "TEXT", 1, null, 4, 0],
        ["purpose", "TEXT", 1, null, 0, 0],
        ["admission_deployment_epoch", "INTEGER", 1, null, 0, 0],
        ["expected_lifecycle_state", "TEXT", 1, null, 0, 0],
        ["expected_row_version", "INTEGER", 1, null, 0, 0],
        ["expected_previous_reconciliation_id", "TEXT", 0, null, 0, 0],
        ["config_version", "INTEGER", 1, null, 0, 0],
        ["configuration_digest", "TEXT", 1, null, 0, 0],
        ["resolved_bundle_digest", "TEXT", 1, null, 0, 0],
        ["route_id", "TEXT", 0, null, 0, 0],
        ["generation", "INTEGER", 0, null, 0, 0],
        ["sandbox_instance_id", "TEXT", 0, null, 0, 0],
        ["route_deployment_epoch", "INTEGER", 0, null, 0, 0],
        ["target_config_version", "INTEGER", 0, null, 0, 0],
        ["target_configuration_digest", "TEXT", 0, null, 0, 0],
        ["target_resolved_bundle_digest", "TEXT", 0, null, 0, 0],
        ["expected_workspace_last_used_at_ms", "INTEGER", 0, null, 0, 0],
        ["expected_workspace_last_use_mutation_id", "TEXT", 0, null, 0, 0],
      ],
    );
    const indexes = database.prepare(
      "PRAGMA index_list(platform_ordinary_admin_mutation_purposes)",
    ).all() as Array<{
      readonly name: string;
      readonly unique: number;
      readonly origin: string;
      readonly partial: number;
    }>;
    assert.equal(indexes.length, 1);
    assert.deepEqual(
      indexes.map(({ unique, origin, partial }) => ({ unique, origin, partial })),
      [{ unique: 1, origin: "pk", partial: 0 }],
    );
    const foreignKeyRows = database.prepare(
      "PRAGMA foreign_key_list(platform_ordinary_admin_mutation_purposes)",
    ).all() as Array<{
      readonly id: number;
      readonly seq: number;
      readonly table: string;
      readonly from: string;
      readonly to: string;
      readonly on_update: string;
      readonly on_delete: string;
      readonly match: string;
    }>;
    const grouped = new Map<number, typeof foreignKeyRows>();
    for (const row of foreignKeyRows) {
      const rows = grouped.get(row.id) ?? [];
      rows.push(row);
      grouped.set(row.id, rows);
      assert.equal(row.on_update, "NO ACTION");
      assert.equal(row.on_delete, "NO ACTION");
      assert.equal(row.match, "NONE");
    }
    assert.equal(grouped.size, 7);
    const foreignKeys = [...grouped.values()].map((rows) => {
      const ordered = [...rows].sort((left, right) => left.seq - right.seq);
      return {
        table: ordered[0]!.table,
        from: ordered.map((row) => row.from).join(","),
        to: ordered.map((row) => row.to).join(","),
      };
    }).sort((left, right) =>
      binaryCompare(left.table, right.table) || binaryCompare(left.from, right.from)
    );
    assert.deepEqual(foreignKeys, [
      {
        table: "mutations",
        from: "org_id,agent_id,session_id,admin_operation_id",
        to: "org_id,agent_id,session_id,turn_id",
      },
      {
        table: "mutations",
        from: "org_id,agent_id,session_id,expected_workspace_last_use_mutation_id",
        to: "org_id,agent_id,session_id,turn_id",
      },
      {
        table: "platform_agent_config_versions",
        from: "org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest",
        to: "org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest",
      },
      {
        table: "platform_agent_config_versions",
        from: "org_id,agent_id,target_config_version,target_configuration_digest,target_resolved_bundle_digest",
        to: "org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest",
      },
      {
        table: "platform_session_lifecycle_reconciliations",
        from: "org_id,agent_id,session_id,expected_previous_reconciliation_id",
        to: "org_id,agent_id,session_id,reconciliation_id",
      },
      {
        table: "platform_sessions",
        from: "org_id,agent_id,session_id",
        to: "org_id,agent_id,session_id",
      },
      {
        table: "route_generations",
        from: "org_id,agent_id,session_id,route_id,generation,sandbox_instance_id,route_deployment_epoch,config_version,configuration_digest,resolved_bundle_digest",
        to: "org_id,agent_id,session_id,route_id,generation,sandbox_instance_id,deployment_epoch,config_version,configuration_digest,resolved_bundle_digest",
      },
    ].sort((left, right) =>
      binaryCompare(left.table, right.table) || binaryCompare(left.from, right.from)
    ));
    const tableSql = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS[0]!.sql;
    const deferredRoot = `FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED`;
    assert.equal(tableSql.includes(deferredRoot), true);
    assert.doesNotMatch(
      tableSql.replace(deferredRoot, ""),
      /DEFERRABLE|INITIALLY|ON DELETE|ON UPDATE|\bMATCH\b/iu,
    );
    assert.throws(
      () => database.prepare("SELECT rowid FROM platform_ordinary_admin_mutation_purposes").all(),
      /no such column: rowid/iu,
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every successful installation prefix", () => {
  for (
    let failAfter = 1;
    failAfter <= ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.length;
    failAfter += 1
  ) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      let installed = 0;
      assert.throws(
        () => installSchema(database, () => {
          installed += 1;
          if (installed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(ownedSchemaBytes(database).length, failAfter);
      database.exec("ROLLBACK");
      assert.deepEqual(ownedSchemaBytes(database), []);
    } finally {
      database.close();
    }
  }
});

test("exact local assertion rejects missing, altered, extra, case-varied, TEMP, attached, and database-list shadow objects", async (t) => {
  const attacks = [
    {
      name: "missing",
      tamper(database: DatabaseSync) {
        database.exec("DROP TRIGGER platform_ordinary_admin_mutation_purposes_retained");
      },
    },
    {
      name: "altered",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_ordinary_admin_mutation_purposes_immutable;
          CREATE TRIGGER platform_ordinary_admin_mutation_purposes_immutable
          BEFORE UPDATE ON platform_ordinary_admin_mutation_purposes BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra index",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE INDEX unexpected_ordinary_purpose_index
          ON platform_ordinary_admin_mutation_purposes(purpose)`);
      },
    },
    {
      name: "case varied",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_ordinary_admin_mutation_purposes_retained;
          CREATE TRIGGER PLATFORM_ORDINARY_ADMIN_MUTATION_PURPOSES_RETAINED
          BEFORE DELETE ON platform_ordinary_admin_mutation_purposes
          BEGIN SELECT RAISE(ABORT, 'ordinary Admin mutation purposes are retained'); END;
        `);
      },
    },
    {
      name: "TEMP trigger",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER temp_ordinary_purpose_guard
          BEFORE INSERT ON main.platform_ordinary_admin_mutation_purposes BEGIN SELECT 1; END`);
      },
    },
    {
      name: "TEMP database-list shadow cannot hide an attached schema",
      tamper(database: DatabaseSync) {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT);
          INSERT INTO temp.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
      },
    },
    {
      name: "main FTS database-list shadow fails closed before it can hide an attached schema",
      tamper(database: DatabaseSync) {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE VIRTUAL TABLE main.pragma_database_list USING fts5(seq, name, file);
          INSERT INTO main.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
      },
    },
  ] as const;

  for (const attack of attacks) {
    await t.test(attack.name, () => {
      const database = configuredDatabase();
      try {
        database.exec("BEGIN IMMEDIATE");
        installSchema(database);
        attack.tamper(database);
        const failure = captureFailure(() =>
          assertOrdinaryAdminMutationPurposesV12Schema(readFacade(database))
        );
        assert.ok(failure instanceof OrdinaryAdminMutationPurposesV12SchemaError);
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("all seven ordinary purposes require the exact OPEN or DRAINING post-CAS PSE state", async t => {
  const cases:readonly [Purpose,"OPEN"|"DRAINING"][]=[
    ["CONFIG_RELOAD","OPEN"],["COMPACTION","OPEN"],["RESUME_EVENT","OPEN"],["HIBERNATE","DRAINING"],
    ["RESTORE","DRAINING"],["ROUTE_REPLACE","DRAINING"],["ROUTE_RETIRE","DRAINING"],
  ];
  for(const [purpose,admission] of cases)await t.test(purpose,async t=>{
    const h=await runOrdinaryPurposeGraphForTestV12(t,purpose,(row,_attempt,h)=>{
      const p=h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(h.S))[0]!;
      assert.equal(p.admission_state,admission);assert.equal(p.current_admin_operation_id,row.admin_operation_id);
      assert.equal(p.current_turn_id,null);assert.equal(p.lifecycle_state,row.expected_lifecycle_state);
      assert.equal(p.row_version,row.expected_row_version);
    });
    h.db.close();
  });
});

test("complete target C is permitted only for CONFIG_RELOAD and ROUTE_REPLACE", async t => {
  const purposes:readonly Purpose[]=["CONFIG_RELOAD","COMPACTION","RESUME_EVENT","HIBERNATE","RESTORE","ROUTE_REPLACE","ROUTE_RETIRE"];
  for(const purpose of purposes)await t.test(purpose,async t=>{
    const h=await runOrdinaryPurposeGraphForTestV12(t,purpose,(row,attempt,h)=>{
      const target={...row,target_config_version:h.C.config_version,target_configuration_digest:h.C.configuration_digest,
        target_resolved_bundle_digest:h.C.resolved_bundle_digest};
      if(purpose==="CONFIG_RELOAD"||purpose==="ROUTE_REPLACE")return target;
      const before=h.all("SELECT * FROM platform_ordinary_admin_mutation_purposes");
      assert.throws(()=>attempt(target),/CHECK constraint failed/iu);
      assert.deepEqual(h.all("SELECT * FROM platform_ordinary_admin_mutation_purposes"),before);
    });
    try{
      const row=h.all("SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[h.operationId])[0]!;
      assert.equal(row.target_config_version,purpose==="CONFIG_RELOAD"||purpose==="ROUTE_REPLACE"?BigInt(h.C.config_version):null);
    }finally{h.db.close();}
  });
});

test("parent-first succeeds, orphan COMMIT fails, and mutation-first or late attachment fails at birth", async t => {
    const h=await createOrdinaryCarrierGraphForTestV12(t,"node:sqlite");
    try {
      h.db.exec("BEGIN IMMEDIATE");const first=h.pending();first.insertParent();first.insertRoot();h.clean();h.db.exec("COMMIT");
      h.db.exec("BEGIN IMMEDIATE");
      h.db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(first.id);
      h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`).run(first.id);
      h.clean();h.db.exec("COMMIT");
      const before=h.snapshot();
      h.db.exec("BEGIN IMMEDIATE");const orphan=h.pending(1);orphan.insertParent();
      assert.throws(()=>h.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);
      h.db.exec("BEGIN IMMEDIATE");const wrong=h.pending(1);wrong.insertParent();
      assert.throws(()=>{wrong.insertRoot({...h.S});h.db.exec("COMMIT");},/purpose parent topology|Session authority|FOREIGN KEY/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);
      h.db.exec("BEGIN IMMEDIATE");const rootFirst=h.pending(1);
      assert.throws(()=>rootFirst.insertRoot(),/purpose parent topology/iu);
      assert.equal(h.all("SELECT * FROM mutations WHERE turn_id=?",[rootFirst.id]).length,0);
      h.rollback();assert.deepEqual(h.snapshot(),before);
      h.db.exec("BEGIN IMMEDIATE");const late=h.pending(1,first.id);
      assert.throws(()=>late.insertParent(),/birth is not exact/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    } finally {h.rollback();h.db.close();}
});

test("a present previous reconciliation round-trips only through its exact same-Session parent", async t => {
  const source=await createLazyFailedBoundaryForTestV12(t,"node:sqlite");
  const h=ordinaryCarrierForRealGraphForTestV12(source);
  try{
    h.db.exec("BEGIN IMMEDIATE");source.seal();h.db.exec("COMMIT");
    const p=h.current();
    assert.equal(p.lifecycle_state,"FAILED");assert.equal(p.last_lifecycle_reconciliation_id,source.adminId);
    assert.equal(h.all("SELECT * FROM platform_session_lifecycle_reconciliation_refs WHERE reconciliation_id=?",[source.adminId]).length,5);
    h.db.exec("BEGIN IMMEDIATE");const owner=h.pending();owner.insertParent();owner.insertRoot();h.clean();h.db.exec("COMMIT");
    const row=h.all("SELECT expected_previous_reconciliation_id FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[owner.id])[0]!;
    assert.equal(row.expected_previous_reconciliation_id,source.adminId);
    const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");const wrong=h.pending(1);
    assert.throws(()=>wrong.insertParent({expected_previous_reconciliation_id:source.adminId}),/birth is not exact|FOREIGN KEY constraint failed/iu);
    h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
  }finally{h.rollback();h.db.close();}
});

test("birth guard rejects every mismatched PSE snapshot and current deployment dimension", async t => {
  const cases:readonly [string,OrdinaryPurposeTestRow,OrdinaryPurposeTestRow][]=[
    ["current Turn present",{current_turn_id:OTHER_OPERATION_ID},{}],
    ["Admin owner differs",{}, {admin_operation_id:OTHER_OPERATION_ID}],
    ["Admin owner differs by case",{}, {admin_operation_id:OPERATION_ID.toUpperCase()}],
    ["lifecycle differs",{}, {expected_lifecycle_state:"WARM"}],
    ["lifecycle differs by case",{}, {expected_lifecycle_state:"new"}],
    ["row version differs",{}, {expected_row_version:9}],
    ["previous reconciliation differs",{}, {expected_previous_reconciliation_id:OTHER_OPERATION_ID}],
    ["admission differs",{admission_state:"DRAINING"},{}],
    ["current route id differs",{current_route_id:"missing-route",current_generation:null},{}],
    ["current generation differs",{current_route_id:null,current_generation:5},{}],
    ["deployment differs",{}, {admission_deployment_epoch:8}],
  ];
  for(const [name,pseOverrides,parentOverrides] of cases) await t.test(name,async t=>{
    const h=await createOrdinaryCarrierGraphForTestV12(t,"node:sqlite");
    try{
      const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");const owner=h.pending(0,OPERATION_ID);
      // Complete PSE constraints may refuse malformed state before carrier birth.
      // The invalid write is inside the assertion; missing SQL objects never qualify.
      assert.throws(()=>{
        if(Object.keys(pseOverrides).length)h.db.prepare("UPDATE platform_session_execution SET "+
          Object.keys(pseOverrides).map(k=>k+"=?").join(",")+" WHERE org_id=? AND agent_id=? AND session_id=?")
          .run(...Object.values(pseOverrides),...Object.values(h.S));
        owner.insertParent(parentOverrides);
      },/birth is not exact|CHECK constraint failed|FOREIGN KEY constraint failed|Session execution .*|current pointer requires its live exact route|current .*owner|admission .*|PSE .*/iu,name);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      h.db.exec("BEGIN IMMEDIATE");const valid=h.pending();valid.insertParent();valid.insertRoot();h.clean();h.db.exec("COMMIT");
    }finally{h.rollback();h.db.close();}
  });
});

test("route and target tuples are total, BINARY, same-Session, source-C exact, and immediately parented", async t => {
  const source=await createOrdinaryHotGraphForTestV12(t,"node:sqlite"),h=ordinaryCarrierForRealGraphForTestV12(source);
  try{
    const route=h.all("SELECT * FROM route_generations WHERE route_id=?",[source.routeId])[0]!;
    const alternate=h.all("SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version<>?",
      [h.S.org_id,h.S.agent_id,h.C.config_version])[0]!;
    assert.ok(alternate);assert.notEqual(alternate.config_version,BigInt(h.C.config_version));
    const target={target_config_version:alternate.config_version!,target_configuration_digest:alternate.configuration_digest!,
      target_resolved_bundle_digest:alternate.resolved_bundle_digest!};
    const cases:readonly [string,OrdinaryPurposeTestRow,RegExp][]=[
      ["partial route",{generation:null},/CHECK constraint failed|birth is not exact/iu],
      ["missing route",{route_id:"missing-route"},/birth is not exact|FOREIGN KEY constraint failed/iu],
      ["case-varied route",{route_id:source.routeId.toUpperCase()},/birth is not exact|FOREIGN KEY constraint failed/iu],
      ["wrong sandbox",{sandbox_instance_id:"wrong-instance"},/FOREIGN KEY constraint failed/iu],
      ["otherwise-valid alternate source C does not match the selected route",alternate,/FOREIGN KEY constraint failed/iu],
      ["otherwise-valid route in another Session is not a same-Session parent",{...h.sessions[1]!.S},/birth is not exact|FOREIGN KEY constraint failed/iu],
      ["partial target",{target_config_version:alternate.config_version!},/CHECK constraint failed/iu],
      ["missing target",{...target,target_config_version:99},/FOREIGN KEY constraint failed/iu],
      ["target on forbidden purpose",{...target,purpose:"COMPACTION"},/CHECK constraint failed/iu],
    ];
    for(const [name,overrides,expected] of cases){
      const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");const owner=h.pending();
      assert.equal(owner.parent.route_id,route.route_id);
      assert.throws(()=>owner.insertParent(overrides),expected,name);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    h.db.exec("BEGIN IMMEDIATE");const valid=h.pending();valid.insertParent(target);valid.insertRoot();h.clean();h.db.exec("COMMIT");
    assert.equal(h.all("SELECT target_config_version FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[valid.id])[0]!.target_config_version,alternate.config_version);
  }finally{h.rollback();h.db.close();}
});

test("Session, source C, and nullable reconciliation are immediate exact parents", async t => {
  const h=await createOrdinaryCarrierGraphForTestV12(t,"node:sqlite");
  try{
    const cases:readonly [string,OrdinaryPurposeTestRow][]=[
      ["missing Session",{session_id:"session-missing"}],
      ["case-varied Session",{org_id:h.S.org_id.toUpperCase()}],
      ["missing source C",{config_version:99}],
      ["case-varied source digest",{configuration_digest:h.C.configuration_digest.toUpperCase()}],
      ["missing reconciliation",{expected_previous_reconciliation_id:OTHER_OPERATION_ID}],
    ];
    for(const [name,overrides] of cases){
      const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");const owner=h.pending();
      assert.throws(()=>owner.insertParent(overrides),/FOREIGN KEY constraint failed|CHECK constraint failed|birth is not exact/iu,name);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    h.db.exec("BEGIN IMMEDIATE");const valid=h.pending();valid.insertParent();valid.insertRoot();h.clean();h.db.exec("COMMIT");
  }finally{h.rollback();h.db.close();}
});

test("canonical operation id, closed enums, positive domains, and digest bytes are structural", async t => {
  const h=await createOrdinaryCarrierGraphForTestV12(t,"node:sqlite");
  try{
    const cases:readonly [string,OrdinaryPurposeTestRow][]=[
      ["uppercase UUID",{admin_operation_id:OPERATION_ID.toUpperCase()}],
      ["non-v4 UUID",{admin_operation_id:"aaaaaaaa-aaaa-3aaa-8aaa-aaaaaaaaaaaa"}],
      ["unknown purpose",{purpose:"TREE_NAVIGATION"}],
      ["case-varied purpose",{purpose:"config_reload"}],
      ["unknown lifecycle",{expected_lifecycle_state:"BROKEN"}],
      ["zero deployment epoch",{admission_deployment_epoch:0}],
      ["zero row version",{expected_row_version:0}],
      ["negative row version",{expected_row_version:-1}],
      ["zero config version",{config_version:0}],
      ["short source digest",{configuration_digest:"a".repeat(63)}],
    ];
    for(const [name,overrides] of cases){
      const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");const owner=h.pending(0,OPERATION_ID);
      assert.throws(()=>owner.insertParent(overrides),/CHECK constraint failed|birth is not exact|FOREIGN KEY constraint failed/iu,name);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    h.db.exec("BEGIN IMMEDIATE");const valid=h.pending();valid.insertParent();valid.insertRoot();h.clean();h.db.exec("COMMIT");
  }finally{h.rollback();h.db.close();}
});

for (const recursiveTriggers of [true, false]) {
  test("immutable, retained, and all conflict writes preserve exact bytes with recursive_triggers="+(recursiveTriggers?"ON":"OFF"),async t=>{
      const h=await createOrdinaryCarrierGraphForTestV12(t,"node:sqlite");
      try {
        h.db.exec("PRAGMA recursive_triggers="+(recursiveTriggers?"ON":"OFF")+"; BEGIN IMMEDIATE");
        const owner=h.pending();owner.insertParent();owner.insertRoot();h.clean();h.db.exec("COMMIT");
        const before=h.snapshot(),table="platform_ordinary_admin_mutation_purposes";
        const attacks:readonly [string,RegExp][]=[
          ["UPDATE "+table+" SET purpose=purpose",/immutable/iu],
          ["UPDATE OR REPLACE "+table+" SET purpose=purpose",/immutable/iu],
          ["DELETE FROM "+table,/retained/iu],
          ["REPLACE INTO "+table+" SELECT * FROM "+table,/cannot be replaced/iu],
          ["INSERT OR REPLACE INTO "+table+" SELECT * FROM "+table,/cannot be replaced/iu],
          ["INSERT OR IGNORE INTO "+table+" SELECT * FROM "+table,/cannot be replaced/iu],
          ["INSERT INTO "+table+" SELECT * FROM "+table+" WHERE 1 ON CONFLICT(org_id,agent_id,session_id,admin_operation_id) DO UPDATE SET purpose=excluded.purpose",/cannot be replaced/iu],
          ["INSERT INTO "+table+" SELECT * FROM "+table+" WHERE 1 ON CONFLICT(org_id,agent_id,session_id,admin_operation_id) DO NOTHING",/cannot be replaced/iu],
        ];
        for (const [sql,expected] of attacks) {
          assert.throws(()=>{h.db.exec("BEGIN IMMEDIATE");h.db.exec(sql);h.db.exec("COMMIT");},expected);
          h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
        }
      } finally {h.rollback();h.db.close();}
  });
}

test("local seam exposes no marker, writer, root-XOR, typed-parent, or legacy compatibility surface", () => {
  const source = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS
    .map(({ sql }) => sql)
    .join("\n");
  for (const forbidden of [
    "platform_schema_migrations",
    "TREE_NAVIGATION",
    "SESSION_LAZY_RECOVERY",
    "scope_claim_id",
    "expected_route_id",
    "CREATE VIEW",
    "CREATE INDEX",
  ]) {
    assert.doesNotMatch(source, new RegExp(forbidden, "iu"));
  }
  assert.equal(
    normalizeSqlStructure(ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS[0]!.sql)
      .includes("platform_ordinary_admin_mutation_purposes"),
    true,
  );
});
