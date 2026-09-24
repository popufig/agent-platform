import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { randomUUID } from "node:crypto";
import { createAttachedLazyGraphForTestV12, createLazyFailedBoundaryForTestV12, createFailedRecoveryIntentForTestV12 } from "./session-lifecycle-v12-real-parent-test-support.ts";
import { createPublishedProofHistoryForTestV12, completeOrdinaryRetirementForTestV12, type ProofPublicationProbeForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";
import { createOrdinaryHotGraphForTestV12, runOrdinaryPurposeGraphForTestV12 } from "./ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts";
import { createExecutionGraphForTestV12, executionForRealGraphForTestV12, requirePseCasForNextChangeForTestV12 } from "./session-execution-v12-real-parent-test-support.ts";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test, { type TestContext } from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
  PublicationSqlValue,
} from "./control-plane-publication-kernel.ts";
import {
  assertSessionExecutionV12Schema,
  SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_LIMITS,
  SESSION_EXECUTION_V12_SCHEMA_OBJECTS,
} from "./session-execution-v12-schema.ts";

const ORG_ID = "org-A";
const AGENT_ID = "agent-A";
const SESSION_ID = "session-A";

function configuredDatabase(foreignKeys = true): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: foreignKeys,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${foreignKeys ? "ON" : "OFF"};
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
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

function installSchema(database: DatabaseSync, afterExecute: () => void = () => {}): void {
  const facade: PublicationMutationSql = {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "fragment DDL must remain in the outer transaction");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "fragment DDL may not end the outer transaction");
      afterExecute();
    },
    withSavepoint<Result>(): Result {
      assert.fail("the Session-execution fragment must leave savepoints to its caller");
    },
  };
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(facade);
}

interface FreshRow {
  readonly org_id: string;
  readonly agent_id: string;
  readonly session_id: string;
  readonly lifecycle_state: string;
  readonly prepared_route_id: string | null;
  readonly current_route_id: string | null;
  readonly current_generation: number | null;
  readonly next_generation: number;
  readonly admission_state: string;
  readonly last_lifecycle_reconciliation_id: string | null;
  readonly current_turn_id: string | null;
  readonly current_admin_operation_id: string | null;
  readonly committed_transcript_head: string | null;
  readonly transcript_version: number;
  readonly workspace_manifest_id: string | null;
  readonly workspace_version: number;
  readonly cwd: string;
  readonly agent_env_json: string;
  readonly row_version: number;
}

function freshRow(overrides: Partial<FreshRow> = {}): FreshRow {
  return {
    org_id: ORG_ID,
    agent_id: AGENT_ID,
    session_id: SESSION_ID,
    lifecycle_state: "NEW",
    prepared_route_id: null,
    current_route_id: null,
    current_generation: null,
    next_generation: 1,
    admission_state: "OPEN",
    last_lifecycle_reconciliation_id: null,
    current_turn_id: null,
    current_admin_operation_id: null,
    committed_transcript_head: null,
    transcript_version: 0,
    workspace_manifest_id: null,
    workspace_version: 0,
    cwd: "/workspace",
    agent_env_json: "{}",
    row_version: 0,
    ...overrides,
  };
}

const INSERT_COLUMNS = [
  "org_id",
  "agent_id",
  "session_id",
  "lifecycle_state",
  "prepared_route_id",
  "current_route_id",
  "current_generation",
  "next_generation",
  "admission_state",
  "last_lifecycle_reconciliation_id",
  "current_turn_id",
  "current_admin_operation_id",
  "committed_transcript_head",
  "transcript_version",
  "workspace_manifest_id",
  "workspace_version",
  "cwd",
  "agent_env_json",
  "row_version",
] as const;

function insertFresh(
  database: DatabaseSync,
  overrides: Partial<FreshRow> = {},
  explicitTime?: number,
): void {
  const row = freshRow(overrides);
  const bindings: PublicationSqlValue[] = INSERT_COLUMNS.map((column) => row[column]);
  if (explicitTime !== undefined) bindings.push(explicitTime);
  database.prepare(`INSERT INTO platform_session_execution(
    ${INSERT_COLUMNS.join(", ")}, updated_at_ms
  ) VALUES (
    ${INSERT_COLUMNS.map(() => "?").join(", ")},
    ${explicitTime === undefined ? SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL : "?"}
  )`).run(...bindings);
}

function updateChanged(
  database: DatabaseSync,
  assignments: string,
  bindings: readonly PublicationSqlValue[] = [],
  sessionId = SESSION_ID,
): void {
  database.prepare(`UPDATE platform_session_execution
    SET ${assignments},
        row_version = row_version + 1,
        updated_at_ms = max(updated_at_ms, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})
    WHERE org_id = ? AND agent_id = ? AND session_id = ?`).run(
      ...bindings,
      ORG_ID,
      AGENT_ID,
      sessionId,
    );
}

async function withRealExecution(t:TestContext,body:(database:DatabaseSync,update:typeof updateChanged)=>void){
 const h=await createExecutionGraphForTestV12(t,"node:sqlite",undefined,1);
 try{assert.ok(h.db instanceof DatabaseSync);body(h.db,(_database,assignments,bindings=[])=>{h.update(assignments,bindings);});h.clean();}
 finally{h.rollback();h.db.close();}
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

test("fragment installs the exact markerless five-object manifest in its caller transaction", () => {
  assert.deepEqual(
    SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({ type, name, table })),
    [
      { type: "table", name: "platform_session_execution", table: "platform_session_execution" },
      {
        type: "trigger",
        name: "platform_session_execution_birth_shape",
        table: "platform_session_execution",
      },
      {
        type: "trigger",
        name: "platform_session_execution_update_shape",
        table: "platform_session_execution",
      },
      {
        type: "trigger",
        name: "platform_session_execution_no_replace",
        table: "platform_session_execution",
      },
      {
        type: "trigger",
        name: "platform_session_execution_retained",
        table: "platform_session_execution",
      },
    ],
  );

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    assertSessionExecutionV12Schema(readFacade(database));
    const actual = database.prepare(`SELECT type, name, tbl_name, sql
      FROM sqlite_schema
      WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
      ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all() as Array<{
        readonly type: string;
        readonly name: string;
        readonly tbl_name: string;
        readonly sql: string;
      }>;
    const expected = [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS].sort(
      (left, right) => binaryCompare(left.type, right.type) || binaryCompare(left.name, right.name),
    );
    assert.deepEqual(
      actual.map((object) => ({
        type: object.type,
        name: object.name,
        table: object.tbl_name,
        sql: normalizeSqlStructure(object.sql),
      })),
      expected.map((object) => ({
        type: object.type,
        name: object.name,
        table: object.table,
        sql: normalizeSqlStructure(object.sql),
      })),
    );
    const manifest = SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map((object) => object.sql).join("\n");
    for (const forbidden of [
      "platform_schema_migrations",
      "route_turn_authority",
      "prepared_route_expires_at_ms",
      "current_route_expires_at_ms",
      "running_mutation_id",
      "committed_leaf_id",
      " revision ",
    ]) {
      assert.doesNotMatch(manifest, new RegExp(forbidden, "iu"));
    }
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.deepEqual(database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(), []);
  } finally {
    database.close();
  }
});

test("table has the exact 23 xinfo columns, no defaults, and the frozen FK timing declarations", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    const columns = database.prepare("PRAGMA table_xinfo(platform_session_execution)").all() as Array<{
      readonly name: string;
      readonly type: string;
      readonly notnull: number;
      readonly dflt_value: string | null;
      readonly pk: number;
      readonly hidden: number;
    }>;
    assert.deepEqual(
      columns.map(({ name, type, notnull, dflt_value, pk, hidden }) => ({
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      })),
      [
        ["org_id", "TEXT", 1, null, 1, 0],
        ["agent_id", "TEXT", 1, null, 2, 0],
        ["session_id", "TEXT", 1, null, 3, 0],
        ["lifecycle_state", "TEXT", 1, null, 0, 0],
        ["prepared_route_id", "TEXT", 0, null, 0, 0],
        ["current_route_id", "TEXT", 0, null, 0, 0],
        ["current_generation", "INTEGER", 0, null, 0, 0],
        ["next_generation", "INTEGER", 1, null, 0, 0],
        ["admission_state", "TEXT", 1, null, 0, 0],
        ["last_lifecycle_reconciliation_id", "TEXT", 0, null, 0, 0],
        ["current_turn_id", "TEXT", 0, null, 0, 0],
        ["current_admin_operation_id", "TEXT", 0, null, 0, 0],
        ["committed_transcript_head", "TEXT", 0, null, 0, 0],
        ["transcript_version", "INTEGER", 1, null, 0, 0],
        ["workspace_manifest_id", "TEXT", 0, null, 0, 0],
        ["workspace_version", "INTEGER", 1, null, 0, 0],
        ["cwd", "TEXT", 1, null, 0, 0],
        ["agent_env_json", "TEXT", 1, null, 0, 0],
        ["row_version", "INTEGER", 1, null, 0, 0],
        ["updated_at_ms", "INTEGER", 1, null, 0, 0],
        ["ownerless_restoring_session_id", "TEXT", 0, null, 0, 2],
        ["workspace_last_used_at_ms", "INTEGER", 0, null, 0, 0],
        ["workspace_last_use_mutation_id", "TEXT", 0, null, 0, 0],
      ].map(([name, type, notnull, dflt_value, pk, hidden]) => ({
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      })),
    );
    const tableSql = SESSION_EXECUTION_V12_SCHEMA_OBJECTS[0]!.sql;
    assert.equal((tableSql.match(/FOREIGN KEY/gu) ?? []).length, 11);
    assert.equal((tableSql.match(/DEFERRABLE INITIALLY DEFERRED/gu) ?? []).length, 4);
    assert.doesNotMatch(tableSql, /ON DELETE|ON UPDATE|\bMATCH\b|NOT DEFERRABLE/iu);
    assert.equal(
      (tableSql.match(/REFERENCES route_generations/gu) ?? []).length,
      2,
    );
    assert.match(tableSql, /REFERENCES mutations\(org_id, agent_id, session_id, turn_id\)[\s\S]*DEFERRABLE INITIALLY DEFERRED/u);
    const foreignKeys = database.prepare("PRAGMA foreign_key_list(platform_session_execution)").all() as Array<{
      readonly id: number;
      readonly seq: number;
      readonly table: string;
      readonly from: string;
      readonly to: string;
      readonly on_update: string;
      readonly on_delete: string;
      readonly match: string;
    }>;
    const grouped = new Map<number, typeof foreignKeys>();
    for (const foreignKey of foreignKeys) {
      const group = grouped.get(foreignKey.id) ?? [];
      group.push(foreignKey);
      grouped.set(foreignKey.id, group);
      assert.equal(foreignKey.on_update, "NO ACTION");
      assert.equal(foreignKey.on_delete, "NO ACTION");
      assert.equal(foreignKey.match, "NONE");
    }
    const actualForeignKeys = [...grouped.values()].map((entries) => {
      const ordered = [...entries].sort((left, right) => left.seq - right.seq);
      return `${ordered[0]!.table}|${ordered.map((entry) => entry.from).join(",")}|${ordered.map((entry) => entry.to).join(",")}`;
    }).sort();
    assert.deepEqual(actualForeignKeys, [
      "mutations|org_id,agent_id,session_id,current_admin_operation_id|org_id,agent_id,session_id,running_admin_operation_id",
      "mutations|org_id,agent_id,session_id,workspace_last_use_mutation_id|org_id,agent_id,session_id,turn_id",
      "mutations|org_id,agent_id,session_id,current_turn_id|org_id,agent_id,session_id,turn_id",
      "platform_session_lifecycle_reconciliations|org_id,agent_id,session_id,last_lifecycle_reconciliation_id|org_id,agent_id,session_id,reconciliation_id",
      "platform_session_transcript_versions|org_id,agent_id,session_id,transcript_version,committed_transcript_head|org_id,agent_id,session_id,transcript_version,committed_transcript_head",
      "platform_session_transcript_versions|org_id,agent_id,session_id,transcript_version|org_id,agent_id,session_id,transcript_version",
      "platform_session_workspace_versions|org_id,agent_id,session_id,workspace_version,workspace_manifest_id|org_id,agent_id,session_id,workspace_version,workspace_manifest_id",
      "platform_session_workspace_versions|org_id,agent_id,session_id,workspace_version|org_id,agent_id,session_id,workspace_version",
      "platform_sessions|org_id,agent_id,session_id|org_id,agent_id,session_id",
      "route_generations|org_id,agent_id,session_id,current_route_id,current_generation|org_id,agent_id,session_id,route_id,generation",
      "route_generations|org_id,agent_id,session_id,prepared_route_id|org_id,agent_id,session_id,route_id",
    ].sort());
    const indexes=database.prepare("PRAGMA index_list(platform_session_execution)").all();
    assert.equal(indexes.length,8);const keys:string[]=[];
    for(const index of indexes){assert.equal(index.unique,1);assert.equal(index.partial,0);assert.ok(index.origin==="pk"||index.origin==="u");
      const key=database.prepare("PRAGMA index_xinfo("+index.name+")").all().filter(row=>row.key===1);
      for(const column of key)assert.equal(column.coll,"BINARY");keys.push(key.map(row=>row.name).join(","));}
    assert.deepEqual(keys.sort(),["org_id,agent_id,session_id",...["current_turn_id","ownerless_restoring_session_id","current_admin_operation_id","row_version","prepared_route_id","current_route_id","lifecycle_state"].map(name=>"org_id,agent_id,session_id,"+name)].sort());
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every partially installed fragment prefix", () => {
  for (let failAfter = 1; failAfter <= SESSION_EXECUTION_V12_SCHEMA_OBJECTS.length; failAfter += 1) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      let executed = 0;
      assert.throws(
        () => installSchema(database, () => {
          executed += 1;
          if (executed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(database.isTransaction, true);
      database.exec("ROLLBACK");
      assert.deepEqual(database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(), []);
    } finally {
      database.close();
    }
  }
});

test("exact assertion rejects missing, altered, extra, case-varied, and TEMP-owned objects", async (t) => {
  const tamperCases = [
    {
      name: "missing",
      tamper(database: DatabaseSync) {
        database.exec("DROP TRIGGER platform_session_execution_birth_shape");
      },
    },
    {
      name: "altered SQL",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_session_execution_retained;
          CREATE TRIGGER platform_session_execution_retained
          BEFORE DELETE ON platform_session_execution BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra attached trigger",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TRIGGER unexpected_session_execution_guard
          BEFORE INSERT ON platform_session_execution BEGIN SELECT 1; END`);
      },
    },
    {
      name: "case-varied name",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_session_execution_retained;
          CREATE TRIGGER PLATFORM_SESSION_EXECUTION_RETAINED
          BEFORE DELETE ON platform_session_execution
          BEGIN SELECT RAISE(ABORT, 'platform Session execution is retained'); END;
        `);
      },
    },
    {
      name: "TEMP table shadow",
      tamper(database: DatabaseSync) {
        database.exec("CREATE TEMP TABLE platform_session_execution(value TEXT)");
      },
    },
    {
      name: "TEMP trigger on owned table",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER temp_session_execution_guard
          BEFORE INSERT ON main.platform_session_execution BEGIN SELECT 1; END`);
      },
    },
  ] as const;

  for (const tamperCase of tamperCases) {
    await t.test(tamperCase.name, () => {
      const database = configuredDatabase();
      try {
        database.exec("BEGIN IMMEDIATE");
        installSchema(database);
        tamperCase.tamper(database);
        assert.throws(
          () => assertSessionExecutionV12Schema(readFacade(database)),
          /Session-execution-v12|TEMP/iu,
        );
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("schema can be installed before parents but cannot execute a child INSERT", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    assertSessionExecutionV12Schema(readFacade(database));
    assert.throws(() => insertFresh(database), /no such table|foreign key mismatch/iu);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("immediate Session, route, proof, and Workspace selector dependencies fail in the mutating statement",async t=>{
  for(const [name,missing] of [["product Session","product"],["Transcript version and nullable head proof","transcript"],["Workspace version and nullable pointer proof","workspace"]] as const){
    await t.test(name,async t=>{
      // Deliberately omit one actual genesis parent; the builder checks exact rollback.
      // With a missing product Session, the complete proof ancestry refuses even earlier.
      await assert.rejects(()=>createRealSessionGraphV12(t,"node:sqlite",1,1,undefined,undefined,missing),
        missing==="product"?/FOREIGN KEY constraint failed/iu:/birth shape mismatch/iu);
      const control=await createExecutionGraphForTestV12(t,"node:sqlite",undefined,1);
      try{assert.equal(control.current().lifecycle_state,"NEW");control.clean();}finally{control.db.close();}
    });
  }
  const cases:readonly [string,string][]=[
    ["prepared route tuple","lifecycle_state='RESTORING',prepared_route_id='route-missing'"],
    ["current route/generation tuple","lifecycle_state='HOT',current_route_id='route-missing',current_generation=1,next_generation=2"],
    ["Transcript version/head tuple","transcript_version=1,committed_transcript_head='entry-missing'"],
    ["Workspace version proof","workspace_version=2,workspace_manifest_id=NULL"],
    ["Workspace nullable pointer proof","workspace_version=1,workspace_manifest_id='manifest-missing'"],
  ];
  for(const [name,assignments] of cases)await t.test(name,async t=>{
    const source=await createPublishedProofHistoryForTestV12(t,"node:sqlite"),h=executionForRealGraphForTestV12(source);
    try{
      const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.update(assignments),/constraint failed|update shape mismatch|prepared pointer requires its allocated PREPARED route|current pointer requires its live exact route|Workspace selector requires its exact next proof and previous owner/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }finally{h.rollback();h.db.close();}
  });
});

test("fresh birth is exact and derives its timestamp in the INSERT sqlite3_step",async t=>{
  let before=0n;
  const h=await createExecutionGraphForTestV12(t,"node:sqlite",(_row,_attempt,read)=>{
    before=read("SELECT "+SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL+" AS now_ms")[0]!.now_ms as bigint;
  },1);
  try{
    const after=h.all("SELECT "+SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL+" AS now_ms")[0]!.now_ms as bigint;
    const row=h.current();
    assert.deepEqual(Object.keys(row),[
      "org_id","agent_id","session_id","lifecycle_state","prepared_route_id","current_route_id","current_generation",
      "next_generation","admission_state","last_lifecycle_reconciliation_id","current_turn_id","current_admin_operation_id",
      "committed_transcript_head","transcript_version","workspace_manifest_id","workspace_version","cwd","agent_env_json",
      "row_version","updated_at_ms","ownerless_restoring_session_id","workspace_last_used_at_ms","workspace_last_use_mutation_id",
    ]);
    assert.equal(row.lifecycle_state,"NEW");assert.equal(row.row_version,0n);
    assert.equal(row.workspace_last_used_at_ms,null);assert.equal(row.workspace_last_use_mutation_id,null);
    assert.ok((row.updated_at_ms as bigint)>=before&&(row.updated_at_ms as bigint)<=after);h.clean();
    assert.deepEqual(h.all("PRAGMA quick_check").map(row=>({...row})),[{quick_check:"ok"}]);
    assert.equal(h.all("SELECT * FROM web_session_bindings WHERE session_id=?",[h.S.session_id]).length,1);
  }finally{h.rollback();h.db.close();}
});

test("every caller-overridable birth field is rejected, including caller time",async t=>{
  const cases:readonly [string,Partial<FreshRow>][]=[
    ["lifecycle",{lifecycle_state:"WARM"}],["prepared route",{prepared_route_id:"route-A"}],
    ["current route",{current_route_id:"route-A",current_generation:1}],["next generation",{next_generation:2}],
    ["admission",{admission_state:"DRAINING",current_admin_operation_id:"admin-A"}],
    ["reconciliation",{last_lifecycle_reconciliation_id:"reconciliation-A"}],["Turn owner",{current_turn_id:"turn-A"}],
    ["Admin owner",{current_admin_operation_id:"admin-A"}],["Transcript",{committed_transcript_head:"entry-A",transcript_version:1}],
    ["Workspace",{workspace_manifest_id:"manifest-A",workspace_version:1}],["cwd",{cwd:"/workspace/sub"}],
    ["env",{agent_env_json:'{"A":"1"}'}],["row version",{row_version:1}],
  ];
  for(const [name,overrides] of cases)await t.test(name,async t=>{
    let reached=false;
    const h=await createExecutionGraphForTestV12(t,"node:sqlite",(row,attempt,read)=>{
      const before=read("SELECT * FROM platform_session_execution");
      assert.throws(()=>attempt({...row,...overrides}),/birth shape mismatch/iu);
      assert.deepEqual(read("SELECT * FROM platform_session_execution"),before);reached=true;
    },1);
    try{assert.ok(reached);assert.equal(h.current().lifecycle_state,"NEW");h.clean();}finally{h.db.close();}
  });
  await t.test("timestamp selected in an earlier statement",async t=>{
    let reached=false;
    const h=await createExecutionGraphForTestV12(t,"node:sqlite",(row,attempt,read)=>{
      const before=read("SELECT * FROM platform_session_execution");
      assert.throws(()=>attempt({...row},0n),/birth shape mismatch/iu);
      assert.deepEqual(read("SELECT * FROM platform_session_execution"),before);reached=true;
    },1);
    try{assert.ok(reached);h.clean();}finally{h.db.close();}
  });
});

test("lifecycle pointer matrix, owner shape, version proofs, and generation bounds are structural",async t=>{
  const source=await createAttachedLazyGraphForTestV12(t,"node:sqlite"),h=executionForRealGraphForTestV12(source);
  try{
    assert.equal(h.current().lifecycle_state,"RESTORING");
    h.db.exec("BEGIN IMMEDIATE");source.activate();h.clean();h.db.exec("COMMIT");
    assert.equal(h.current().lifecycle_state,"HOT");
    h.db.exec("BEGIN IMMEDIATE");h.db.prepare("UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms="+SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL+" WHERE turn_id=?").run(source.turnId);
    h.update("current_turn_id=NULL");h.clean();h.db.exec("COMMIT");
    let captured=false;
    completeOrdinaryRetirementForTestV12(h,"HIBERNATE",undefined,(point,graph)=>{
      if(point==="before"){assert.equal(executionForRealGraphForTestV12(graph).current().lifecycle_state,"CAPTURING");captured=true;}
    });
    assert.ok(captured);assert.equal(h.current().lifecycle_state,"COLD");
    const before=h.snapshot();
    for(const assignments of [
      "lifecycle_state='RESTORING'","lifecycle_state='HOT'","admission_state='DRAINING'",
      "current_turn_id='same',current_admin_operation_id='same'","transcript_version=1",
      "workspace_version=0,workspace_manifest_id='manifest-at-genesis'","next_generation=0",
    ]){
      h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.update(assignments),/constraint failed|update shape mismatch|requires|lifecycle edge is outside the accepted closed transition set/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    // Alpha may omit WARM execution, but not its shared physical detached shape.
    // Evaluate the actual unchanged CHECK expression without minting any WARM row.
    const sql=SESSION_EXECUTION_V12_SCHEMA_OBJECTS[0]!.sql;
    const start=sql.indexOf("  CHECK (\n    (\n      lifecycle_state IN");
    const end=sql.indexOf("\n  CHECK (\n    prepared_route_id",start);
    assert.ok(start>0&&end>start);const check=sql.slice(start,end).trim();
    assert.ok(check.startsWith("CHECK (")&&check.endsWith("),"));
    const expression=check.slice(7,-2);
    const projection=h.db.prepare("SELECT ("+expression+") AS admitted FROM (SELECT ? AS lifecycle_state,? AS prepared_route_id,? AS current_route_id,? AS current_generation)");
    assert.equal((projection.get("WARM",null,null,null) as {admitted:number}).admitted,1);
    assert.equal((projection.get("WARM",null,source.routeId,source.generation) as {admitted:number}).admitted,0);
    assert.deepEqual(h.snapshot(),before);h.clean();
  }finally{h.rollback();h.db.close();}
});

test("Transcript selector compares its nullable head with the exact same-Session version proof",async t=>{
  const source=await createPublishedProofHistoryForTestV12(t,"node:sqlite"),h=executionForRealGraphForTestV12(source);
  try{
    assert.equal(h.current().transcript_version,1n);assert.equal(h.current().committed_transcript_head,source.entryId);
    const rows=h.all("SELECT transcript_version,committed_transcript_head FROM platform_session_transcript_versions WHERE session_id=? ORDER BY transcript_version",[h.S.session_id]);
    assert.deepEqual(rows.map(row=>({...row})),[{transcript_version:0n,committed_transcript_head:null},{transcript_version:1n,committed_transcript_head:source.entryId}]);
    const before=h.snapshot();
    for(const [assignments,index] of [
      ["transcript_version=1,committed_transcript_head=NULL",0],
      ["transcript_version=1,committed_transcript_head='entry-wrong'",0],
      ["transcript_version=2,committed_transcript_head='entry-missing'",0],
      ["transcript_version=0,committed_transcript_head=NULL",0],
      ["transcript_version=1,committed_transcript_head=?",1],
    ] as const){
      h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.update(assignments,index===1?[source.entryId]:[],index),/update shape mismatch|FOREIGN KEY constraint failed/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    for(const version of [0,1]){
      h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.db.prepare("UPDATE platform_session_transcript_versions SET committed_transcript_head='entry-decoy' WHERE session_id=? AND transcript_version=?")
        .run(h.S.session_id,version),/immutable/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    assert.equal(h.current(1).transcript_version,0n);assert.equal(h.current(1).committed_transcript_head,null);
  }finally{h.rollback();h.db.close();}
});

test("Workspace selector compares its nullable manifest with the exact same-Session version proof",async t=>{
  const source=await createPublishedProofHistoryForTestV12(t,"node:sqlite"),h=executionForRealGraphForTestV12(source);
  try{
    assert.equal(h.current().workspace_version,1n);assert.equal(h.current().workspace_manifest_id,source.retirement.manifestId);
    assert.equal(h.current(1).workspace_version,0n);assert.equal(h.current(1).workspace_manifest_id,null);
    const before=h.snapshot();
    for(const [assignments,bindings,index] of [
      ["workspace_version=1,workspace_manifest_id=NULL",[],0],
      ["workspace_version=1,workspace_manifest_id='manifest-wrong'",[],0],
      ["workspace_version=2,workspace_manifest_id='manifest-on-missing-proof'",[],0],
      ["workspace_version=2,workspace_manifest_id=NULL",[],0],
      ["workspace_version=0,workspace_manifest_id=NULL",[],0],
      ["workspace_version=0,workspace_manifest_id='manifest-on-null-proof'",[],1],
      ["workspace_version=1,workspace_manifest_id=?",[source.retirement.manifestId],1],
    ] as const){
      h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.update(assignments,bindings,index),/update shape mismatch|FOREIGN KEY constraint failed|Workspace selector requires its exact next proof and previous owner/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    for(const version of [0,1]){
      h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.db.prepare("UPDATE platform_session_workspace_versions SET workspace_manifest_id='manifest-decoy' WHERE session_id=? AND workspace_version=?")
        .run(h.S.session_id,version),/immutable/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
    // Above-zero NULL is now exclusively the real WORKSPACE_EXPIRE graph, covered
    // by the separately pinned atomic-expiry suite. It is not an ABSENT publisher.
  }finally{h.rollback();h.db.close();}
});

test("Transcript and Workspace proof selectors reject exact historical version rollback independently",async t=>{
  for(const name of ["Transcript","Workspace"] as const)await t.test(name,async t=>{
    const source=await createPublishedProofHistoryForTestV12(t,"node:sqlite"),h=executionForRealGraphForTestV12(source);
    try{
      const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.update(name==="Transcript"?"transcript_version=0,committed_transcript_head=NULL":"workspace_version=0,workspace_manifest_id=NULL"),
        /update shape mismatch|Workspace selector requires its exact next proof and previous owner/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }finally{h.rollback();h.db.close();}
  });
});

test("row_version is the only CAS and database time is audit-only", async t => {
  await withRealExecution(t,(database,updateChanged) => {
    updateChanged(database, "cwd = '/workspace/project'");
    const changed = database.prepare(`SELECT cwd, row_version, updated_at_ms
      FROM platform_session_execution`).get() as {
        readonly cwd: string;
        readonly row_version: number;
        readonly updated_at_ms: number;
      };
    assert.equal(changed.cwd, "/workspace/project");
    assert.equal(changed.row_version, 1);

    database.prepare(`UPDATE platform_session_execution
      SET cwd = cwd, row_version = row_version, updated_at_ms = updated_at_ms`).run();
    assert.deepEqual(
      { ...database.prepare("SELECT row_version, updated_at_ms FROM platform_session_execution").get()! },
      { row_version: 1, updated_at_ms: changed.updated_at_ms },
    );

    for (const statement of [
      "UPDATE platform_session_execution SET row_version = row_version + 1",
      "UPDATE platform_session_execution SET updated_at_ms = updated_at_ms + 1",
      "UPDATE platform_session_execution SET cwd = '/workspace/other'",
      "UPDATE platform_session_execution SET cwd = '/workspace/other', row_version = row_version + 2, updated_at_ms = max(updated_at_ms, " + SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL + ")",
      "UPDATE platform_session_execution SET cwd = '/workspace/other', row_version = row_version + 1, updated_at_ms = 0",
      "UPDATE platform_session_execution SET session_id = 'session-B'",
    ]) {
      assert.throws(
        () => database.prepare(statement).run(),
        /update shape mismatch|constraint failed/iu,
        statement,
      );
    }

    updateChanged(database, "next_generation = next_generation + 9");
    assert.deepEqual(
      { ...database.prepare("SELECT next_generation, row_version FROM platform_session_execution").get()! },
      { next_generation: 10, row_version: 2 },
    );
    assert.throws(
      () => updateChanged(database, "next_generation = next_generation - 1"),
      /update shape mismatch/iu,
    );
  });
});

test("every independently writable payload dimension and coupled proof selector participates in the one-row CAS",async t=>{
  const fields:readonly [string,string][]=[
    ["lifecycle_state","lifecycle_state"],["prepared_route_id","prepared_route_id"],["current_route_id","current_route_id"],
    ["current_generation","current_generation"],["next_generation","next_generation"],["admission_state","admission_state"],
    ["last_lifecycle_reconciliation_id","last_lifecycle_reconciliation_id"],["current_turn_id","current_turn_id"],
    ["current_admin_operation_id","current_admin_operation_id"],["committed_transcript_head","committed_transcript_head"],
    ["transcript_version","transcript_version"],["Workspace selector tuple","workspace_version"],["cwd","cwd"],["agent_env_json","agent_env_json"],
    ["workspace_last_used_at_ms","workspace_last_used_at_ms"],["workspace_last_use_mutation_id","workspace_last_use_mutation_id"],
  ];
  for(const [name,field] of fields)await t.test(name,async t=>{
    let h:Parameters<typeof executionForRealGraphForTestV12>[0]|undefined;
    let cas:ReturnType<typeof requirePseCasForNextChangeForTestV12>|undefined;
    const arm=(graph:Parameters<typeof executionForRealGraphForTestV12>[0])=>{
      assert.equal(cas,undefined);cas=requirePseCasForNextChangeForTestV12(graph,field);
    };
    try{
      if(field==="committed_transcript_head"||field==="transcript_version"||field==="workspace_version"){
        const probe:ProofPublicationProbeForTestV12=(point,graph)=>{if(point==="before")arm(graph);};
        h=await createPublishedProofHistoryForTestV12(t,"node:sqlite",field==="workspace_version"?{workspace:probe}:{transcript:probe});
      }else if(field==="last_lifecycle_reconciliation_id"){
        const graph=await createLazyFailedBoundaryForTestV12(t,"node:sqlite");h=graph;arm(h);
        h.db.exec("BEGIN IMMEDIATE");graph.seal();h.db.exec("COMMIT");
      }else if(field==="admission_state"||field==="current_admin_operation_id"){
        h=await createOrdinaryHotGraphForTestV12(t,"node:sqlite");arm(h);completeOrdinaryRetirementForTestV12(h);
      }else if(["next_generation","cwd","agent_env_json"].includes(field)){
        const graph=await createExecutionGraphForTestV12(t,"node:sqlite",undefined,1);h=graph;arm(h);
        h.db.exec("BEGIN IMMEDIATE");
        graph.update(field==="next_generation"?"next_generation=next_generation+1":field==="cwd"?"cwd='/workspace/project'":"agent_env_json='{\"A\":\"1\"}'");
        h.db.exec("COMMIT");
      }else{
        const graph=await createAttachedLazyGraphForTestV12(t,"node:sqlite");h=graph;
        if(field==="current_turn_id"){
          h.db.exec("BEGIN IMMEDIATE");graph.activate();h.db.exec("COMMIT");
          h.db.exec("BEGIN IMMEDIATE");h.db.prepare("UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms="+SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL+" WHERE turn_id=?").run(graph.turnId);
          arm(h);executionForRealGraphForTestV12(h).update("current_turn_id=NULL");h.db.exec("COMMIT");
        }else{
          arm(h);h.db.exec("BEGIN IMMEDIATE");graph.activate();h.db.exec("COMMIT");
        }
      }
      assert.ok(cas);cas.verify();assert.ok(h);assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);
    }finally{
      cas?.restore();
      if(h){if("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec("ROLLBACK");h.db.close();}
    }
  });
});

test("FAILED reconciliation selector changes exactly at each boundary and is deferred",async t=>{
  const source=await createLazyFailedBoundaryForTestV12(t,"node:sqlite"),h=executionForRealGraphForTestV12(source);
  try{
    const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");
    assert.throws(()=>h.update("lifecycle_state='FAILED',prepared_route_id=NULL,last_lifecycle_reconciliation_id=NULL"),
      /constraint failed|update shape mismatch|FAILED boundary|reconciliation/iu);
    h.rollback();assert.deepEqual(h.snapshot(),before);let deferred=false;
    h.db.exec("BEGIN IMMEDIATE");source.seal({checkpoint(point){if(point==="pse"){
      assert.throws(()=>h.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);deferred=true;
    }}});h.clean();h.db.exec("COMMIT");
    assert.ok(deferred);assert.equal(h.current().lifecycle_state,"FAILED");
    assert.equal(h.current().last_lifecycle_reconciliation_id,source.adminId);
    const retained=h.snapshot();
    for(const assignments of ["last_lifecycle_reconciliation_id=NULL","lifecycle_state='COLD',last_lifecycle_reconciliation_id='foreign'"]){
      h.db.exec("BEGIN IMMEDIATE");assert.throws(()=>h.update(assignments),/constraint failed|update shape mismatch|lifecycle edge is outside the accepted closed transition set|reconciliation/iu);
      h.rollback();assert.deepEqual(h.snapshot(),retained);h.clean();
    }
  }finally{h.rollback();h.db.close();}
  const recovery=await createFailedRecoveryIntentForTestV12(t,"node:sqlite"),r=executionForRealGraphForTestV12(recovery);
  try{
    const before=r.snapshot();
    r.db.exec("BEGIN IMMEDIATE");
    assert.throws(()=>r.update("lifecycle_state='RESTORING',prepared_route_id=?,last_lifecycle_reconciliation_id=NULL",[recovery.newRouteId]),
      /update shape mismatch|reconciliation/iu);
    r.rollback();assert.deepEqual(r.snapshot(),before);
    r.db.exec("BEGIN IMMEDIATE");
    r.update("lifecycle_state='RESTORING',prepared_route_id=?,last_lifecycle_reconciliation_id=?",[recovery.newRouteId,recovery.failedAdminId]);
    assert.throws(()=>r.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);
    r.rollback();assert.deepEqual(r.snapshot(),before);r.clean();
    r.db.exec("BEGIN IMMEDIATE");recovery.boundary();r.clean();r.db.exec("COMMIT");
    assert.equal(r.current().lifecycle_state,"RESTORING");
    assert.equal(r.current().last_lifecycle_reconciliation_id,recovery.failedAdminId);
  }finally{r.rollback();r.db.close();}
});

test("Turn and Admin owner FKs are exact and deferred until COMMIT",async t=>{
  const h=await createExecutionGraphForTestV12(t,"node:sqlite",undefined,1);
  try{
    const before=h.snapshot();
    for(const column of ["current_turn_id","current_admin_operation_id"]){
      h.db.exec("BEGIN IMMEDIATE");h.update(column+"=?",[randomUUID()]);
      assert.throws(()=>h.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    }
  }finally{h.rollback();h.db.close();}
  const turn=await createAttachedLazyGraphForTestV12(t,"node:sqlite");
  try{
    assert.equal(executionForRealGraphForTestV12(turn).current().current_turn_id,turn.turnId);
    assert.deepEqual(turn.all("PRAGMA foreign_key_check"),[]);
  }finally{turn.db.close();}
  const admin=await runOrdinaryPurposeGraphForTestV12(t,"CONFIG_RELOAD");
  try{
    assert.equal(executionForRealGraphForTestV12(admin).current().current_admin_operation_id,admin.operationId);
    assert.deepEqual(admin.all("PRAGMA foreign_key_check"),[]);
  }finally{admin.db.close();}
});

test("cwd is rooted, bounded, NUL-free, and segment-canonical", async t => {
  await withRealExecution(t,(database,updateChanged) => {
    const maximumCwd = `/workspace/${"a".repeat(
      SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes - Buffer.byteLength("/workspace/", "utf8"),
    )}`;
    assert.equal(Buffer.byteLength(maximumCwd, "utf8"), SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes);
    for (const cwd of [
      "/workspace/project",
      "/workspace/.hidden",
      "/workspace/a..b",
      "/workspace/back\\slash",
      maximumCwd,
    ]) {
      updateChanged(database, "cwd = ?", [cwd]);
    }
    for (const cwd of [
      "",
      "/",
      "/workspaces",
      "/workspace/",
      "/workspace//a",
      "/workspace/./a",
      "/workspace/a/.",
      "/workspace/../a",
      "/workspace/a/..",
      "/workspace/a\0b",
      `${maximumCwd}a`,
    ]) {
      assert.throws(
        () => updateChanged(database, "cwd = ?", [cwd]),
        /constraint failed/iu,
        JSON.stringify(cwd),
      );
    }
  });
});

test("Agent env SQL backstop enforces object shape, bounds, flat strings, ASCII keys, decoded NUL, and duplicate keys", async t => {
  await withRealExecution(t,(database,updateChanged) => {
    const maximumEntries = `{${Array.from(
      { length: SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries },
      (_, index) => `\"K${index.toString().padStart(3, "0")}\":\"v\"`,
    ).join(",")}}`;
    const maximumBytes = `{\"A\":\"${"x".repeat(
      SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes - Buffer.byteLength('{"A":""}', "utf8"),
    )}\"}`;
    assert.equal(
      Buffer.byteLength(maximumBytes, "utf8"),
      SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes,
    );
    for (const value of [
      "{\"A\":\"😀\",\"_\":\"é\",\"z\":\"\\u000a\"}",
      "{\"A\":\"\\u0008\",\"B\":\"\\u000d\",\"C\":\"\\u001f\"}",
      "{\"A0\":\"\",\"A_\":\"value\",\"a\":\"/\"}",
      maximumEntries,
      maximumBytes,
      "{}",
    ]) {
      updateChanged(database, "agent_env_json = ?", [value]);
    }

    for (const value of [
      "{\"b\":\"2\",\"a\":\"1\"}",
      "{ \"A\": \"v\" }",
      "{\"A\":\"\\n\"}",
      "{\"A\":\"\\u0062\"}",
      "{\"A\":\"\\/\"}",
    ]) {
      updateChanged(database, "agent_env_json = ?", [value]);
      assert.equal(
        database.prepare("SELECT agent_env_json FROM platform_session_execution").get()!.agent_env_json,
        value,
        "the SQL backstop deliberately leaves canonical byte validation to the trusted codec",
      );
    }

    updateChanged(database, "agent_env_json = ?", [maximumBytes]);
    const beforeUnrelatedUpdate = database.prepare(`SELECT agent_env_json, row_version
      FROM platform_session_execution`).get() as {
        readonly agent_env_json: string;
        readonly row_version: number;
      };
    updateChanged(database, "cwd = '/workspace/project'");
    assert.deepEqual(
      {
        ...database.prepare(`SELECT agent_env_json, row_version
          FROM platform_session_execution`).get()!,
      },
      {
        agent_env_json: beforeUnrelatedUpdate.agent_env_json,
        row_version: beforeUnrelatedUpdate.row_version + 1,
      },
    );

    const tooManyEntries = `{${Array.from(
      { length: SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries + 1 },
      (_, index) => `\"K${index.toString().padStart(3, "0")}\":\"v\"`,
    ).join(",")}}`;
    const invalid = [
      "{\"a\":\"1\",\"a\":\"2\"}",
      "{\"a\":1}",
      "{\"a\":null}",
      "{\"a\":{}}",
      "{\"a\":[]}",
      "{\"A\":\"\\u0000\"}",
      "{\"\\u0000A\":\"v\"}",
      "{\"A\\u0000B\":\"v\"}",
      "{\"A\\u0000\":\"v\"}",
      "[]",
      "null",
      "12345",
      "\"abc\"",
      "true",
      "{\"A\":",
      "{\"\":\"v\"}",
      "{\"1A\":\"v\"}",
      "{\"A-B\":\"v\"}",
      tooManyEntries,
      `${maximumBytes.slice(0, -2)}x\"}`,
    ];
    for (const value of invalid) {
      const before = {
        ...database.prepare(`SELECT agent_env_json, row_version, updated_at_ms
          FROM platform_session_execution`).get()!,
      };
      assert.throws(
        () => updateChanged(database, "agent_env_json = ?", [value]),
        /constraint failed|update shape mismatch/iu,
        value.slice(0, 120),
      );
      assert.deepEqual(
        {
          ...database.prepare(`SELECT agent_env_json, row_version, updated_at_ms
            FROM platform_session_execution`).get()!,
        },
        before,
        value.slice(0, 120),
      );
    }
  });
});

test("retention blocks delete, logical replace, and UPSERT without exposing hidden rowid",async t=>{
  const h=await createExecutionGraphForTestV12(t,"node:sqlite",undefined,1);
  try{
    const columns=h.all("PRAGMA table_xinfo(platform_session_execution)").filter(row=>row.hidden===0n).map(row=>row.name);
    assert.equal(columns.length,22);
    const list=columns.join(","),table="platform_session_execution";
    const before=h.snapshot();
    for(const recursive of [true,false]){
      h.db.exec("PRAGMA recursive_triggers="+(recursive?"ON":"OFF"));
      for(const sql of [
        "DELETE FROM "+table,
        "REPLACE INTO "+table+"("+list+") SELECT "+list+" FROM "+table,
        "INSERT OR REPLACE INTO "+table+"("+list+") SELECT "+list+" FROM "+table,
        "INSERT OR IGNORE INTO "+table+"("+list+") SELECT "+list+" FROM "+table,
        "INSERT INTO "+table+"("+list+") SELECT "+list+" FROM "+table+" WHERE 1 ON CONFLICT(org_id,agent_id,session_id) DO UPDATE SET cwd=excluded.cwd",
        "INSERT INTO "+table+"("+list+") SELECT "+list+" FROM "+table+" WHERE 1 ON CONFLICT(org_id,agent_id,session_id) DO NOTHING",
      ]){
        h.db.exec("BEGIN IMMEDIATE");assert.throws(()=>h.db.exec(sql),/cannot be replaced|is retained/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
    }
    assert.throws(()=>h.db.prepare("SELECT rowid FROM platform_session_execution").get(),/no such column: rowid/iu);
    assert.equal(h.current().session_id,h.S.session_id);
  }finally{h.rollback();h.db.close();}
});
