import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test, { type TestContext } from "node:test";
import { readCompleteSessionSchemaForTestV12 } from "./session-authority-v12-real-session-test-support.ts";
import { createPublishedProofHistoryForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertSessionProofLedgerV12Schema,
  SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
  SessionProofLedgerV12SchemaError,
} from "./session-proof-ledger-v12-schema.ts";

const ORG_ID = "org-A";
const AGENT_ID = "agent-A";
const SESSION_ID = "session-A";
const SESSION_KEY = [ORG_ID, AGENT_ID, SESSION_ID] as const;
type SessionKey = readonly [string, string, string];

function configuredDatabase(options: {
  readonly foreignKeys?: boolean;
  readonly recursiveTriggers?: boolean;
} = {}): DatabaseSync {
  const foreignKeys = options.foreignKeys ?? true;
  const recursiveTriggers = options.recursiveTriggers ?? true;
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: foreignKeys,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${foreignKeys ? "ON" : "OFF"};
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = OFF;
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
      assert.equal(database.isTransaction, true, "proof-ledger DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "proof-ledger DDL may not end the transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("the proof-ledger fragment must not create a savepoint");
    },
  };
  SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(facade);
}

function insertTranscriptProof(
  database: DatabaseSync,
  values: readonly [string, string, string, number, string | null, string | null],
): void {
  database.prepare(`INSERT INTO platform_session_transcript_versions(
    org_id, agent_id, session_id, transcript_version,
    committed_transcript_head, publication_mutation_id
  ) VALUES (?, ?, ?, ?, ?, ?)`).run(...values);
}

function insertWorkspaceProof(
  database: DatabaseSync,
  values: readonly [string, string, string, number, string | null, string, string | null],
): void {
  database.prepare(`INSERT INTO platform_session_workspace_versions(
    org_id, agent_id, session_id, workspace_version,
    workspace_manifest_id, workspace_state, publication_mutation_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(...values);
}

function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected operation to fail");
}

function assertSchemaFailure(run: () => void): SessionProofLedgerV12SchemaError {
  const failure = captureFailure(run);
  assert.ok(
    failure instanceof SessionProofLedgerV12SchemaError,
    `schema attribution must use SessionProofLedgerV12SchemaError, got ${failure.name}`,
  );
  assert.equal(failure.name, "SessionProofLedgerV12SchemaError");
  return failure;
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function columnsForPrimaryKey(table: string): readonly string[] {
  return table === "platform_session_transcript_versions"
    ? ["org_id", "agent_id", "session_id", "transcript_version"]
    : ["org_id", "agent_id", "session_id", "workspace_version"];
}

function columnsForPointerUnique(table: string): readonly string[] {
  return table === "platform_session_transcript_versions"
    ? [...columnsForPrimaryKey(table), "committed_transcript_head"]
    : [...columnsForPrimaryKey(table), "workspace_manifest_id"];
}

function ownedSchemaBytes(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
    FROM sqlite_schema
    WHERE sql IS NOT NULL
      AND (
        tbl_name IN (
          'platform_session_transcript_versions',
          'platform_session_workspace_versions'
        )
        OR name IN (
          'platform_session_transcript_versions',
          'platform_session_workspace_versions'
        )
      )
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all() as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

function expectedSchemaBytes(): readonly Record<string, unknown>[] {
  return [...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS]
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

function proofSnapshot(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`
    SELECT 'T' AS kind,
           hex(CAST(org_id AS BLOB)) AS org_hex,
           hex(CAST(agent_id AS BLOB)) AS agent_hex,
           hex(CAST(session_id AS BLOB)) AS session_hex,
           transcript_version AS version,
           CASE WHEN committed_transcript_head IS NULL THEN NULL
                ELSE hex(CAST(committed_transcript_head AS BLOB)) END AS pointer_hex,
           NULL AS workspace_state_hex,
           CASE WHEN publication_mutation_id IS NULL THEN NULL
                ELSE hex(CAST(publication_mutation_id AS BLOB)) END AS publisher_hex
      FROM platform_session_transcript_versions
    UNION ALL
    SELECT 'W' AS kind,
           hex(CAST(org_id AS BLOB)),
           hex(CAST(agent_id AS BLOB)),
           hex(CAST(session_id AS BLOB)),
           workspace_version,
           CASE WHEN workspace_manifest_id IS NULL THEN NULL
                ELSE hex(CAST(workspace_manifest_id AS BLOB)) END,
           hex(CAST(workspace_state AS BLOB)),
           CASE WHEN publication_mutation_id IS NULL THEN NULL
                ELSE hex(CAST(publication_mutation_id AS BLOB)) END
      FROM platform_session_workspace_versions
    ORDER BY kind COLLATE BINARY, version
  `).all() as Record<string, unknown>[]).map((row) => ({ ...row }));
}

async function withSeededLedger(
  t: TestContext,
  body: (database: DatabaseSync, key: SessionKey) => void,
  options: { readonly recursiveTriggers?: boolean } = {},
): Promise<void> {
  const h = await createPublishedProofHistoryForTestV12(t, "node:sqlite"), database = h.db;
  assert.ok(database instanceof DatabaseSync);
  try {
    database.exec(`PRAGMA recursive_triggers=${options.recursiveTriggers === false ? "OFF" : "ON"}; BEGIN IMMEDIATE`);
    body(database, Object.values(h.S) as [string, string, string]);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
}

test("fragment exposes the exact frozen eight-object manifest and installs exact bytes in caller order", () => {
  assert.deepEqual(
    SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({
      type,
      name,
      table,
    })),
    [
      {
        type: "table",
        name: "platform_session_transcript_versions",
        table: "platform_session_transcript_versions",
      },
      {
        type: "trigger",
        name: "platform_session_transcript_version_immutable",
        table: "platform_session_transcript_versions",
      },
      {
        type: "trigger",
        name: "platform_session_transcript_version_retained",
        table: "platform_session_transcript_versions",
      },
      {
        type: "trigger",
        name: "platform_session_transcript_version_no_replace",
        table: "platform_session_transcript_versions",
      },
      {
        type: "table",
        name: "platform_session_workspace_versions",
        table: "platform_session_workspace_versions",
      },
      {
        type: "trigger",
        name: "platform_session_workspace_version_immutable",
        table: "platform_session_workspace_versions",
      },
      {
        type: "trigger",
        name: "platform_session_workspace_version_retained",
        table: "platform_session_workspace_versions",
      },
      {
        type: "trigger",
        name: "platform_session_workspace_version_no_replace",
        table: "platform_session_workspace_versions",
      },
    ],
  );
  assert.equal(Object.isFrozen(SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS), true);
  for (const object of SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS) {
    assert.equal(Object.isFrozen(object), true);
  }

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    const installed: string[] = [];
    installSchema(database, (sql) => {
      const object = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.find(
        (candidate) => candidate.sql === sql,
      );
      assert.ok(object);
      installed.push(object.name);
    });
    assert.deepEqual(installed, SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map(({ name }) => name));
    assertSessionProofLedgerV12Schema(readFacade(database));
    assert.deepEqual(ownedSchemaBytes(database), expectedSchemaBytes());
    assert.equal(database.isTransaction, true);

    const manifest = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map(({ sql }) => sql).join("\n");
    assert.equal((manifest.match(/CREATE TABLE/gu) ?? []).length, 2);
    assert.equal((manifest.match(/CREATE TRIGGER/gu) ?? []).length, 6);
    assert.equal((manifest.match(/STRICT, WITHOUT ROWID/gu) ?? []).length, 2);
    assert.doesNotMatch(manifest, /schema_migrations|CREATE INDEX|DEFAULT|AUTOINCREMENT/iu);

    database.exec("ROLLBACK");
    assert.deepEqual(ownedSchemaBytes(database), []);
  } finally {
    database.close();
  }
});

test("tables freeze exact columns, BINARY keys, immediate ancestry and deferred publisher settlement", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);

    const expectedColumns = new Map<string, readonly (readonly [string, string, number, null, number, number])[]>([
      [
        "platform_session_transcript_versions",
        [
          ["org_id", "TEXT", 1, null, 1, 0],
          ["agent_id", "TEXT", 1, null, 2, 0],
          ["session_id", "TEXT", 1, null, 3, 0],
          ["transcript_version", "INTEGER", 1, null, 4, 0],
          ["committed_transcript_head", "TEXT", 0, null, 0, 0],
          ["publication_mutation_id", "TEXT", 0, null, 0, 0],
        ],
      ],
      [
        "platform_session_workspace_versions",
        [
          ["org_id", "TEXT", 1, null, 1, 0],
          ["agent_id", "TEXT", 1, null, 2, 0],
          ["session_id", "TEXT", 1, null, 3, 0],
          ["workspace_version", "INTEGER", 1, null, 4, 0],
          ["workspace_manifest_id", "TEXT", 0, null, 0, 0],
          ["workspace_state", "TEXT", 1, null, 0, 0],
          ["publication_mutation_id", "TEXT", 0, null, 0, 0],
          ["required_publication_status", "TEXT", 0, null, 0, 2],
        ],
      ],
    ]);

    for (const [table, expected] of expectedColumns) {
      const actual = database.prepare(`PRAGMA table_xinfo(${table})`).all() as Array<{
        readonly name: string;
        readonly type: string;
        readonly notnull: number;
        readonly dflt_value: null;
        readonly pk: number;
        readonly hidden: number;
      }>;
      assert.deepEqual(
        actual.map(({ name, type, notnull, dflt_value, pk, hidden }) => [
          name,
          type,
          notnull,
          dflt_value,
          pk,
          hidden,
        ]),
        expected,
      );

      const tableFlags = database.prepare("PRAGMA table_list").all().find(
        (row) => row.name === table,
      ) as { readonly wr: number; readonly strict: number } | undefined;
      assert.deepEqual(tableFlags === undefined
        ? undefined
        : { wr: tableFlags.wr, strict: tableFlags.strict }, { wr: 1, strict: 1 });
      const hiddenRowid = captureFailure(() => database.prepare(`SELECT rowid FROM ${table}`).all());
      assert.match(hiddenRowid.message, /no such column: rowid/iu);
    }

    const expectedForeignKeys = new Map<string, readonly string[]>([
      [
        "platform_session_transcript_versions",
        [
          "mutations|org_id,agent_id,session_id,publication_mutation_id|org_id,agent_id,session_id,turn_id",
          "platform_sessions|org_id,agent_id,session_id|org_id,agent_id,session_id",
          "platform_transcript_entries|org_id,agent_id,session_id,committed_transcript_head|org_id,agent_id,session_id,entry_id",
        ].sort(),
      ],
      [
        "platform_session_workspace_versions",
        [
          "mutations|publication_mutation_id,required_publication_status|turn_id,status",
          "mutations|org_id,agent_id,session_id,publication_mutation_id|org_id,agent_id,session_id,turn_id",
          "platform_sessions|org_id,agent_id,session_id|org_id,agent_id,session_id",
          "platform_workspace_manifest_candidates|org_id,agent_id,session_id,workspace_manifest_id|org_id,agent_id,session_id,manifest_id",
        ].sort(),
      ],
    ]);

    for (const [table, expected] of expectedForeignKeys) {
      const rows = database.prepare(`PRAGMA foreign_key_list(${table})`).all() as Array<{
        readonly id: number;
        readonly seq: number;
        readonly table: string;
        readonly from: string;
      readonly to: string;
      readonly on_update: string;
      readonly on_delete: string;
    }>;
      const groups = new Map<number, typeof rows>();
      for (const row of rows) {
        assert.equal(row.on_update, "NO ACTION");
        assert.equal(row.on_delete, "NO ACTION");
        const group = groups.get(row.id) ?? [];
        group.push(row);
        groups.set(row.id, group);
      }
      const actual = [...groups.values()].map((group) => {
        const ordered = [...group].sort((left, right) => left.seq - right.seq);
        return `${ordered[0]!.table}|${ordered.map(({ from }) => from).join(",")}|${ordered.map(({ to }) => to).join(",")}`;
      }).sort();
      assert.deepEqual(actual, expected);
    }

    const tableObjects = new Map(
      SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS
        .filter((object) => object.type === "table")
        .map((object) => [object.name, object]),
    );
    const expectedTextColumns = new Map<string, readonly string[]>([
      [
        "platform_session_transcript_versions",
        [
          "org_id",
          "agent_id",
          "session_id",
          "committed_transcript_head",
          "publication_mutation_id",
        ],
      ],
      [
        "platform_session_workspace_versions",
        [
          "org_id",
          "agent_id",
          "session_id",
          "workspace_manifest_id",
          "workspace_state",
          "publication_mutation_id",
        ],
      ],
    ]);
    for (const [table, columns] of expectedTextColumns) {
      const tableSql = tableObjects.get(table)?.sql;
      assert.ok(tableSql);
      for (const column of columns) {
        assert.match(
          tableSql,
          new RegExp(`^  ${column} TEXT COLLATE BINARY(?: NOT NULL)?,$`, "mu"),
          `${table}.${column} must declare BINARY in its own table DDL`,
        );
      }

      const indexes = database.prepare(`PRAGMA index_list(${table})`).all() as Array<{
        readonly seq: number;
        readonly name: string;
        readonly unique: number;
        readonly origin: string;
        readonly partial: number;
      }>;
      assert.deepEqual(
        indexes
          .map(({ unique, origin, partial }) => ({ unique, origin, partial }))
          .sort((left, right) => binaryCompare(left.origin, right.origin)),
        [
          { unique: 1, origin: "pk", partial: 0 },
          { unique: 1, origin: "u", partial: 0 },
          ...(table === "platform_session_workspace_versions" ? [{ unique: 1, origin: "u", partial: 0 }] : []),
        ],
      );
      const primaryKeyStorage = indexes.find(({ origin }) => origin === "pk");
      assert.ok(primaryKeyStorage);
      const uniqueKeys = indexes.filter(({ origin }) => origin === "u").map(index => {
        const uniqueColumns = database.prepare(`PRAGMA index_xinfo(${index.name})`).all() as Array<{
        readonly seqno: number;
        readonly name: string;
        readonly coll: string;
        readonly key: number;
      }>;
        assert.equal(uniqueColumns.some(({ key }) => key === 0), false);
        return uniqueColumns
          .filter(({ key }) => key === 1)
          .sort((left, right) => left.seqno - right.seqno)
          .map(({ name, coll, key }) => ({ name, coll, key }));
      });
      const expectedUniqueKeys = [columnsForPointerUnique(table)];
      if (table === "platform_session_workspace_versions") expectedUniqueKeys.push([
        "org_id", "agent_id", "session_id", "workspace_version", "publication_mutation_id", "workspace_state",
      ]);
      const sortKeys = (keys: readonly object[][]) => [...keys].sort((a, b) => binaryCompare(JSON.stringify(a), JSON.stringify(b)));
      assert.deepEqual(sortKeys(uniqueKeys), sortKeys(expectedUniqueKeys.map(columns => columns.map(name => ({ name, coll: "BINARY", key: 1 })))));
      const primaryColumns = database.prepare(
        `PRAGMA index_xinfo(${primaryKeyStorage.name})`,
      ).all() as Array<{
        readonly seqno: number;
        readonly name: string;
        readonly coll: string;
        readonly key: number;
      }>;
      assert.deepEqual(
        primaryColumns
          .filter(({ key }) => key === 1)
          .sort((left, right) => left.seqno - right.seqno)
          .map(({ name, coll }) => ({ name, coll })),
        columnsForPrimaryKey(table).map((name) => ({ name, coll: "BINARY" })),
      );
      // In a WITHOUT ROWID table the origin='pk' entry describes the table's
      // primary-key B-tree and includes non-key columns as payload. Only the
      // origin='u' entries are the exact pointer and committed-expiry proof keys.
      assert.equal(primaryColumns.some(({ key }) => key === 0), true);
    }

    const manifest = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map(({ sql }) => sql).join("\n");
    assert.equal((manifest.match(/FOREIGN KEY/gu) ?? []).length, 7);
    const workspaceSql = tableObjects.get("platform_session_workspace_versions")!.sql;
    assert.match(workspaceSql, /required_publication_status TEXT COLLATE BINARY GENERATED ALWAYS AS \(\s*CASE WHEN workspace_version > 0 THEN 'COMMITTED' END\s*\) VIRTUAL/u);
    const settlement = "FOREIGN KEY (publication_mutation_id, required_publication_status)\n    REFERENCES mutations(turn_id, status) DEFERRABLE INITIALLY DEFERRED";
    assert.ok(workspaceSql.includes(settlement));
    assert.equal((manifest.match(/DEFERRABLE INITIALLY DEFERRED/gu) ?? []).length, 1);
    assert.doesNotMatch(
      manifest.replace(settlement, ""),
      /DEFERRABLE|INITIALLY|ON DELETE|ON UPDATE|\bMATCH\b|COLLATE NOCASE/iu,
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every successful installation prefix", () => {
  for (let failAfter = 1; failAfter <= SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.length; failAfter += 1) {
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
      assert.equal(ownedSchemaBytes(database).length, failAfter);
      database.exec("ROLLBACK");
      assert.deepEqual(ownedSchemaBytes(database), []);
    } finally {
      database.close();
    }
  }
});

test("exact assertion rejects missing, altered, extra, case-varied, and TEMP ownership attacks", async (t) => {
  const attacks = [
    {
      name: "missing object",
      tamper(database: DatabaseSync) {
        database.exec("DROP TRIGGER platform_session_transcript_version_immutable");
      },
    },
    {
      name: "altered SQL",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_session_workspace_version_retained;
          CREATE TRIGGER platform_session_workspace_version_retained
          BEFORE DELETE ON platform_session_workspace_versions BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra attached object",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TRIGGER unexpected_proof_guard
          BEFORE INSERT ON platform_session_transcript_versions BEGIN SELECT 1; END`);
      },
    },
    {
      name: "case-varied owned name",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_session_workspace_version_immutable;
          CREATE TRIGGER PLATFORM_SESSION_WORKSPACE_VERSION_IMMUTABLE
          BEFORE UPDATE ON platform_session_workspace_versions
          BEGIN SELECT RAISE(ABORT, 'platform Session Workspace versions are immutable'); END;
        `);
      },
    },
    {
      name: "TEMP table shadow",
      tamper(database: DatabaseSync) {
        database.exec("CREATE TEMP TABLE platform_session_transcript_versions(value TEXT)");
      },
    },
    {
      name: "TEMP trigger attached to owned main table",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER temp_workspace_proof_guard
          BEFORE INSERT ON main.platform_session_workspace_versions BEGIN SELECT 1; END`);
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
        const failure = assertSchemaFailure(() =>
          assertSessionProofLedgerV12Schema(readFacade(database))
        );
        assert.match(failure.message, /proof-ledger|TEMP/iu);
        assert.equal(database.isTransaction, true);
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }

  await t.test("read-facade failure keeps its original attribution", () => {
    const original = new RangeError("reader failed before schema attribution");
    const facade: PublicationReadSql = {
      queryOne(): never {
        throw original;
      },
      queryAll(): never {
        throw original;
      },
    };
    const failure = captureFailure(() => assertSessionProofLedgerV12Schema(facade));
    assert.equal(failure, original);
    assert.equal(failure instanceof SessionProofLedgerV12SchemaError, false);
  });

  await t.test("read-facade duplicate rows fail closed with schema attribution", () => {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      installSchema(database);
      const base = readFacade(database);
      const facade: PublicationReadSql = {
        queryOne<Row extends object>(
          sql: string,
          bindings: PublicationBindings = [],
        ): Row | undefined {
          return base.queryOne<Row>(sql, bindings);
        },
        queryAll<Row extends object>(
          sql: string,
          bindings: PublicationBindings = [],
        ): readonly Row[] {
          const rows = base.queryAll<Row>(sql, bindings);
          return sql.includes("FROM sqlite_schema") && rows.length > 0
            ? [...rows, rows[0]!]
            : rows;
        },
      };
      const failure = assertSchemaFailure(() => assertSessionProofLedgerV12Schema(facade));
      assert.match(failure.message, /duplicate Session-proof-ledger-v12 object name/iu);
      assert.equal(database.isTransaction, true);
      database.exec("ROLLBACK");
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  });
});

test("with foreign_keys ON, each singly missing ledger parent has exact INSERT attribution", async t => {
  const schema = await readCompleteSessionSchemaForTestV12(t, "node:sqlite");
  for (const [missingParent, ledgerTable] of [
    ["platform_sessions", "platform_session_transcript_versions"],
    ["mutations", "platform_session_transcript_versions"],
    ["platform_transcript_entries", "platform_session_transcript_versions"],
    ["platform_workspace_manifest_candidates", "platform_session_workspace_versions"],
  ] as const) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      for (const object of schema) database.exec(object.sql);
      // Full composition retains cross-guards; the eight-object fragment assertion alone
      // cannot certify this larger ownership domain. Check exact installed bytes.
      for (const object of schema) assert.equal(database.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(object.name)?.sql, object.sql);
      database.exec(`DROP TABLE ${missingParent}`);

      const attempt = missingParent === "platform_sessions"
        ? () => insertTranscriptProof(database, [...SESSION_KEY, 0, null, null])
        : missingParent === "mutations"
          ? () => insertTranscriptProof(
            database,
            [...SESSION_KEY, 1, "entry-one", "turn-missing"],
          )
          : missingParent === "platform_transcript_entries"
            ? () => insertTranscriptProof(
              database,
              [...SESSION_KEY, 1, "entry-missing", "turn-one"],
            )
            : () => insertWorkspaceProof(
              database,
              [...SESSION_KEY, 1, "manifest-missing", "PRESENT", "turn-one"],
            );
      const failure = captureFailure(attempt);
      assert.equal(failure instanceof SessionProofLedgerV12SchemaError, false);
      assert.equal(failure.message, `no such table: main.${missingParent}`);
      assert.equal(database.isTransaction, true);
      assert.equal(
        database.prepare(`SELECT COUNT(*) AS count FROM ${ledgerTable}`).get()?.count,
        0,
      );
      assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
      database.exec("ROLLBACK");
      assert.deepEqual(ownedSchemaBytes(database), []);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("static proof shapes accept only exact genesis and declared non-genesis forms", () => {
  const database = configuredDatabase({ foreignKeys: false });
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);

    const transcriptInvalid: ReadonlyArray<
      readonly [number, string | null, string | null]
    > = [
      [-1, null, null],
      [0, "entry", null],
      [0, null, "turn"],
      [0, "entry", "turn"],
      [1, null, null],
      [1, "entry", null],
      [1, null, "turn"],
    ];
    transcriptInvalid.forEach(([version, head, publisher], index) => {
      const failure = captureFailure(() =>
        insertTranscriptProof(database, [
          ORG_ID,
          AGENT_ID,
          `transcript-invalid-${index}`,
          version,
          head,
          publisher,
        ])
      );
      assert.match(failure.message, /CHECK constraint failed/iu);
    });
    insertTranscriptProof(database, [ORG_ID, AGENT_ID, "transcript-genesis", 0, null, null]);
    insertTranscriptProof(database, [ORG_ID, AGENT_ID, "transcript-later", 7, "entry", "turn"]);

    const workspaceInvalid: ReadonlyArray<
      readonly [number, string | null, string, string | null]
    > = [
      [-1, null, "ABSENT", null],
      [0, "manifest", "ABSENT", null],
      [0, null, "PRESENT", null],
      [0, null, "EXPIRED", null],
      [0, null, "ABSENT", "turn"],
      [1, null, "ABSENT", null],
      [1, null, "EXPIRED", null],
      [1, "manifest", "PRESENT", null],
      [1, null, "PRESENT", "turn"],
      [1, "manifest", "ABSENT", "turn"],
      [1, "manifest", "EXPIRED", "turn"],
      [1, null, "UNKNOWN", "turn"],
    ];
    workspaceInvalid.forEach(([version, manifest, state, publisher], index) => {
      const failure = captureFailure(() =>
        insertWorkspaceProof(database, [
          ORG_ID,
          AGENT_ID,
          `workspace-invalid-${index}`,
          version,
          manifest,
          state,
          publisher,
        ])
      );
      assert.match(failure.message, /CHECK constraint failed/iu);
    });
    insertWorkspaceProof(database, [ORG_ID, AGENT_ID, "workspace-genesis", 0, null, "ABSENT", null]);
    insertWorkspaceProof(database, [ORG_ID, AGENT_ID, "workspace-present", 1, "manifest", "PRESENT", "turn"]);
    insertWorkspaceProof(database, [ORG_ID, AGENT_ID, "workspace-absent", 2, null, "ABSENT", "turn"]);
    insertWorkspaceProof(database, [ORG_ID, AGENT_ID, "workspace-expired", 3, null, "EXPIRED", "turn"]);

    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_session_transcript_versions").get()?.count,
      2,
    );
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_session_workspace_versions").get()?.count,
      4,
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("valid parent-backed shapes satisfy exact FKs and database integrity", async t => {
  const h = await createPublishedProofHistoryForTestV12(t, "node:sqlite");
  const database = h.db; assert.ok(database instanceof DatabaseSync);
  try {
    const key = Object.values(h.S) as [string, string, string];
    const before = proofSnapshot(database);
    assert.equal(database.prepare("SELECT count(*) AS n FROM platform_session_transcript_versions WHERE session_id=?").get(h.S.session_id)?.n, 2);
    assert.equal(database.prepare("SELECT count(*) AS n FROM platform_session_workspace_versions WHERE session_id=?").get(h.S.session_id)?.n, 2);
    database.exec("BEGIN IMMEDIATE");
    // Retain the old ABSENT/EXPIRED vectors but correct their authority claim: a historical
    // publisher FK is not a fresh operation, even when every static parent exists.
    for (const [version, state] of [[2, "ABSENT"], [3, "EXPIRED"]] as const)
      assert.throws(() => insertWorkspaceProof(database, [...key, version, null, state, h.retirement.adminId]),
        /Workspace proof birth requires its exact current publisher/u);
    assert.deepEqual(proofSnapshot(database), before);
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    assert.deepEqual(database.prepare("PRAGMA quick_check").all().map(row => ({ ...row })), [{ quick_check: "ok" }]);
    database.exec("ROLLBACK");
    assert.deepEqual(proofSnapshot(database), before);
  } finally { if (database.isTransaction) database.exec("ROLLBACK"); database.close(); }
});

test("BINARY parent keys reject case variation and cross-Session publisher/pointer substitution", async t => {
  const h = await createPublishedProofHistoryForTestV12(t, "node:sqlite");
  const database = h.db; assert.ok(database instanceof DatabaseSync);
  try {
    const other = Object.values(h.sessions[1]!.S) as [string, string, string];
    assert.notEqual(other[2], h.S.session_id);
    const before = proofSnapshot(database);
    database.exec("BEGIN IMMEDIATE");
    assert.throws(() => insertTranscriptProof(database, [h.S.org_id.toUpperCase(), h.S.agent_id, h.S.session_id, 0, null, null]), /FOREIGN KEY constraint failed/u);
    assert.throws(() => insertTranscriptProof(database, [...other, 1, h.entryId, h.turnId]), /FOREIGN KEY constraint failed/u);
    assert.throws(() => insertWorkspaceProof(database, [...other, 1, String(h.retirement.manifestId), "PRESENT", h.retirement.adminId]),
      /Workspace proof birth requires its exact current publisher/u);
    assert.deepEqual(proofSnapshot(database), before);
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    database.exec("ROLLBACK");
    assert.deepEqual(proofSnapshot(database), before);
  } finally { if (database.isTransaction) database.exec("ROLLBACK"); database.close(); }
});

test("trusted raw DDL can drop a ledger table and the local assertion detects the lost boundary", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    assertSessionProofLedgerV12Schema(readFacade(database));

    // DML triggers do not and cannot authorize schema DDL. Operational roles
    // are not granted this raw trusted capability; this is a boundary control.
    database.exec("DROP TABLE platform_session_transcript_versions");
    assert.equal(database.isTransaction, true);
    const failure = assertSchemaFailure(() =>
      assertSessionProofLedgerV12Schema(readFacade(database))
    );
    assert.match(
      failure.message,
      /missing Session-proof-ledger-v12 objects: platform_session_transcript_versions/iu,
    );

    database.exec("ROLLBACK");
    assert.deepEqual(ownedSchemaBytes(database), []);
  } finally {
    database.close();
  }
});

test("all update/delete/replace/upsert forms reject both genesis and history with byte-identical state", async (t) => {
  for (const recursiveTriggers of [true, false]) {
    await t.test(`recursive_triggers ${recursiveTriggers ? "ON" : "OFF"}`, async child => {
      await withSeededLedger(child, (database, key) => {
        assert.equal(
          database.prepare("PRAGMA recursive_triggers").get()?.recursive_triggers,
          recursiveTriggers ? 1 : 0,
        );
        const initial = proofSnapshot(database);

        const attacksForVersion = (version: number): readonly (readonly [string, () => void, RegExp])[] => [
          [
            `Transcript UPDATE v${version}`,
            () => database.prepare(`UPDATE platform_session_transcript_versions
              SET publication_mutation_id = publication_mutation_id
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = ?`).run(
                ...key,
                version,
              ),
            /Transcript versions are immutable/iu,
          ],
          [
            `Transcript DELETE v${version}`,
            () => database.prepare(`DELETE FROM platform_session_transcript_versions
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = ?`).run(
                ...key,
                version,
              ),
            /Transcript versions are retained/iu,
          ],
          [
            `Transcript REPLACE v${version}`,
            () => database.prepare(`REPLACE INTO platform_session_transcript_versions
              SELECT * FROM platform_session_transcript_versions
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = ?`).run(
                ...key,
                version,
              ),
            /Transcript versions cannot be replaced/iu,
          ],
          [
            `Transcript INSERT OR REPLACE v${version}`,
            () => database.prepare(`INSERT OR REPLACE INTO platform_session_transcript_versions
              SELECT * FROM platform_session_transcript_versions
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = ?`).run(
                ...key,
                version,
              ),
            /Transcript versions cannot be replaced/iu,
          ],
          [
            `Transcript UPDATE OR REPLACE v${version}`,
            () => database.prepare(`UPDATE OR REPLACE platform_session_transcript_versions
              SET publication_mutation_id = publication_mutation_id
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = ?`).run(
                ...key,
                version,
              ),
            /Transcript versions are immutable/iu,
          ],
          [
            `Transcript UPSERT v${version}`,
            () => database.prepare(`INSERT INTO platform_session_transcript_versions(
                org_id, agent_id, session_id, transcript_version,
                committed_transcript_head, publication_mutation_id
              ) SELECT org_id, agent_id, session_id, transcript_version,
                       committed_transcript_head, publication_mutation_id
                  FROM platform_session_transcript_versions
                 WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = ?
              ON CONFLICT(org_id, agent_id, session_id, transcript_version)
              DO UPDATE SET publication_mutation_id = excluded.publication_mutation_id`).run(
                ...key,
                version,
              ),
            /Transcript versions cannot be replaced/iu,
          ],
          [
            `Workspace UPDATE v${version}`,
            () => database.prepare(`UPDATE platform_session_workspace_versions
              SET publication_mutation_id = publication_mutation_id
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = ?`).run(
                ...key,
                version,
              ),
            /Workspace versions are immutable/iu,
          ],
          [
            `Workspace DELETE v${version}`,
            () => database.prepare(`DELETE FROM platform_session_workspace_versions
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = ?`).run(
                ...key,
                version,
              ),
            /Workspace versions are retained/iu,
          ],
          [
            `Workspace REPLACE v${version}`,
            () => database.prepare(`REPLACE INTO platform_session_workspace_versions
              SELECT org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id FROM platform_session_workspace_versions
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = ?`).run(
                ...key,
                version,
              ),
            /Workspace versions cannot be replaced|Workspace proof birth requires its exact current publisher/iu,
          ],
          [
            `Workspace INSERT OR REPLACE v${version}`,
            () => database.prepare(`INSERT OR REPLACE INTO platform_session_workspace_versions
              SELECT org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id FROM platform_session_workspace_versions
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = ?`).run(
                ...key,
                version,
              ),
            /Workspace versions cannot be replaced|Workspace proof birth requires its exact current publisher/iu,
          ],
          [
            `Workspace UPDATE OR REPLACE v${version}`,
            () => database.prepare(`UPDATE OR REPLACE platform_session_workspace_versions
              SET publication_mutation_id = publication_mutation_id
              WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = ?`).run(
                ...key,
                version,
              ),
            /Workspace versions are immutable/iu,
          ],
          [
            `Workspace UPSERT v${version}`,
            () => database.prepare(`INSERT INTO platform_session_workspace_versions(
                org_id, agent_id, session_id, workspace_version,
                workspace_manifest_id, workspace_state, publication_mutation_id
              ) SELECT org_id, agent_id, session_id, workspace_version,
                       workspace_manifest_id, workspace_state, publication_mutation_id
                  FROM platform_session_workspace_versions
                 WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = ?
              ON CONFLICT(org_id, agent_id, session_id, workspace_version)
              DO UPDATE SET publication_mutation_id = excluded.publication_mutation_id`).run(
                ...key,
                version,
              ),
            /Workspace versions cannot be replaced|Workspace proof birth requires its exact current publisher/iu,
          ],
        ];

        for (const version of [0, 1]) {
          for (const [name, attack, message] of attacksForVersion(version)) {
            const failure = captureFailure(attack);
            assert.equal(
              failure instanceof SessionProofLedgerV12SchemaError,
              false,
              `${name} must remain a SQLite guard failure`,
            );
            assert.match(failure.message, message, name);
            assert.equal(database.isTransaction, true, name);
            assert.deepEqual(proofSnapshot(database), initial, name);
            assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), [], name);
          }
        }
      }, { recursiveTriggers });
    });
  }
});
