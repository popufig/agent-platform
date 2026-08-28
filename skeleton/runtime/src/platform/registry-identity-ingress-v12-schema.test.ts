import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import * as schemaModule from "./registry-identity-ingress-v12-schema.ts";

const {
  assertRegistryIdentityIngressV12Schema,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS,
  RegistryIdentityIngressV12SchemaError,
} = schemaModule;

const EXPECTED_OBJECTS = [
  ["table", "web_application_installations", "web_application_installations", 1_861, "e3a36f57d30891a20576aadc4add616ead290c587ba08fc5e928a56053bc962f"],
  ["table", "platform_actor_identities", "platform_actor_identities", 3_356, "83f68e607714712f19214883c5de242adb3767c2f2dc032817ae9c60fdd172a6"],
  ["table", "web_auth_session_subjects", "web_auth_session_subjects", 1_681, "f9c942c83fdea86d7b4d991c7b869ec1c8f70690df2effbb0ce0e6133f4cd4f8"],
  ["table", "web_auth_sessions", "web_auth_sessions", 5_649, "7d73811b7b7a28d753df94537ceb65a21be002ffd1313f69167a6124542d8a65"],
  ["trigger", "web_application_installations_no_replace", "web_application_installations", 752, "e181e6c3f9e659d92192d104eadce82e27c4f79e4a32f97691b0d0aa1cf3dcd7"],
  ["trigger", "web_application_installations_immutable", "web_application_installations", 190, "c36e496f760b5e241b2962f2d788efe0fe96a1026d543368475ed4ff465fb2bb"],
  ["trigger", "web_application_installations_retained", "web_application_installations", 188, "3f18b9007ddf6d6f710018e89799a34b3a7431606ae56fb0807912c9c72230e3"],
  ["trigger", "platform_actor_identities_no_replace", "platform_actor_identities", 899, "2b11b0405176a7733481c0e1eff70d3a54dcfcc6644d5dd8c8d4a2922188fb7a"],
  ["trigger", "platform_actor_identities_revoke_only", "platform_actor_identities", 1_180, "a7ce9c6c488f8cae542d229cb11c5e6fff805083e8281e0e46615b3877d323d4"],
  ["trigger", "platform_actor_identities_retained", "platform_actor_identities", 167, "41e4cd04459aea43bc0ab3ca679f4bf2bd003df9dd64f86cfb59e63206a16a37"],
  ["trigger", "web_auth_session_subjects_no_replace", "web_auth_session_subjects", 1_116, "4215d65755f6de61a6676cc4c65d9825be77cc202c2c3d22810d3a42601e5325"],
  ["trigger", "web_auth_session_subjects_immutable", "web_auth_session_subjects", 178, "4e0d72689490015a51289f4387ae1a1a1b6c6e0928e71b1d019af9a9cfe64367"],
  ["trigger", "web_auth_session_subjects_retained", "web_auth_session_subjects", 176, "fc68a7a232d8a6d4be2eab28568c0153f82682959e2bbb534dc531de827bc644"],
  ["trigger", "web_auth_sessions_no_replace", "web_auth_sessions", 1_081, "4ab46fc1e6b421f1152a5674c655a81954d4628e8f905c3938bf694ea8c2d299"],
  ["trigger", "web_auth_sessions_revoke_only", "web_auth_sessions", 1_688, "155496394116f31f9e4b57d4fea214589a9fc0d5cf2d6cc7f08b9a9fc813d082"],
  ["trigger", "web_auth_sessions_retained", "web_auth_sessions", 152, "8ec064fe13b63856704182d18a77aa0deedd474e198b57f44d316cdda13dcd52"],
  ["trigger", "web_auth_sessions_actor_scope", "web_auth_sessions", 797, "b5a04c3683f1321d192f79dc498827ac40a43a15cd1b290640c4586c9d934d33"],
  ["trigger", "web_auth_sessions_subjects_complete", "web_auth_sessions", 1_162, "dc38301ad059e613cd2814d8901702b18ea83f00fb5808cd7c447b3768cea688"],
] as const;

const OWNED_TABLES = [
  "web_application_installations",
  "platform_actor_identities",
  "web_auth_session_subjects",
  "web_auth_sessions",
] as const;

const ORG_ID = "org-A";
const APPLICATION_ID = "application-A";
const INSTALLATION_ID = `ins_${"I".repeat(22)}`;
const ACTOR_ID = `act_${"A".repeat(22)}`;
const AUTH_SESSION_ID = `was_${"S".repeat(22)}`;
const TRACE_ID = `trc_${"T".repeat(22)}`;
const REVOKE_TRACE_ID = `trc_${"R".repeat(22)}`;
const SERVICE_ID = "service/control-plane";
const ISSUER = "https://issuer.example";
const LOOKUP = Buffer.alloc(32, 0x11);
const INSTALLATION_VERIFIER = Buffer.alloc(32, 0x22);
const TOKEN_DIGEST = Buffer.alloc(32, 0x33);
const CSRF_DIGEST = Buffer.alloc(32, 0x44);

function configuredDatabase(recursiveTriggers = true): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return database;
}

function readFacade(database: DatabaseSync): PublicationReadSql {
  return {
    queryOne<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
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
      assert.equal(database.isTransaction, true, "DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "fragment may not end caller transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("identity-ingress fragment must not request a savepoint");
    },
  };
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT.install(facade);
}

function createServiceFixture(database: DatabaseSync): void {
  database.exec(`CREATE TABLE platform_service_principals (
    service_principal_id TEXT COLLATE BINARY PRIMARY KEY
  ) STRICT, WITHOUT ROWID`);
}

function beginInstalled(database: DatabaseSync): void {
  createServiceFixture(database);
  database.exec("BEGIN IMMEDIATE");
  installSchema(database);
}

function closeDatabase(database: DatabaseSync): void {
  if (database.isTransaction) database.exec("ROLLBACK");
  database.close();
}

function seedService(database: DatabaseSync, serviceId = SERVICE_ID): void {
  database.prepare(
    "INSERT INTO platform_service_principals(service_principal_id) VALUES (?)",
  ).run(serviceId);
}

function insertInstallation(database: DatabaseSync): void {
  database.prepare(`INSERT INTO web_application_installations(
    org_id, application_id, installation_id, identity_ingress_key_verifier,
    created_by_service_principal_id, created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(
    ORG_ID,
    APPLICATION_ID,
    INSTALLATION_ID,
    INSTALLATION_VERIFIER,
    SERVICE_ID,
    TRACE_ID,
  );
}

function insertActor(
  database: DatabaseSync,
  overrides: { readonly actorId?: string; readonly issuer?: string } = {},
): void {
  database.prepare(`INSERT INTO platform_actor_identities(
    org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
    created_by_service_principal_id, created_trace_id, created_at_ms,
    revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
  ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`).run(
    ORG_ID,
    overrides.actorId ?? ACTOR_ID,
    overrides.issuer ?? ISSUER,
    LOOKUP,
    SERVICE_ID,
    TRACE_ID,
  );
}

function insertSubjects(database: DatabaseSync): void {
  const statement = database.prepare(`INSERT INTO web_auth_session_subjects(
    org_id, application_id, installation_id, auth_session_id,
    subject_kind, subject_id
  ) VALUES (?, ?, ?, ?, ?, ?)`);
  statement.run(ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "group-A");
  statement.run(ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "ROLE", "role-A");
}

function insertSession(
  database: DatabaseSync,
  overrides: {
    readonly actorId?: string;
    readonly issuer?: string;
    readonly groupCount?: number;
    readonly roleCount?: number;
    readonly tokenDigest?: Uint8Array;
  } = {},
): void {
  database.prepare(`INSERT INTO web_auth_sessions(
    org_id, application_id, installation_id, auth_session_id,
    token_digest, csrf_digest, actor_id, issuer,
    provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
    group_subject_count, role_subject_count, status, row_version,
    created_by_service_principal_id, created_trace_id, created_at_ms,
    revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER),
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + 900000,
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + 900000,
    ?, ?, 'ACTIVE', 1, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL
  )`).run(
    ORG_ID,
    APPLICATION_ID,
    INSTALLATION_ID,
    AUTH_SESSION_ID,
    overrides.tokenDigest ?? TOKEN_DIGEST,
    CSRF_DIGEST,
    overrides.actorId ?? ACTOR_ID,
    overrides.issuer ?? ISSUER,
    overrides.groupCount ?? 1,
    overrides.roleCount ?? 1,
    SERVICE_ID,
    TRACE_ID,
  );
}

function seedCompleteSession(database: DatabaseSync): void {
  seedService(database);
  insertInstallation(database);
  insertActor(database);
  insertSubjects(database);
  insertSession(database);
}

function ownedSchema(database: DatabaseSync): readonly object[] {
  return database.prepare(`SELECT type, name, tbl_name, sql
    FROM sqlite_schema
    WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
      AND (name IN (${EXPECTED_OBJECTS.map(() => "?").join(", ")})
        OR tbl_name IN (${OWNED_TABLES.map(() => "?").join(", ")}))
    ORDER BY type, name`).all(
      ...EXPECTED_OBJECTS.map((object) => object[1]),
      ...OWNED_TABLES,
    ) as object[];
}

test("exports the frozen exact 18-object manifest and markerless fragment", () => {
  assert.deepEqual(Object.keys(schemaModule).sort(), [
    "REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT",
    "REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS",
    "RegistryIdentityIngressV12SchemaError",
    "assertRegistryIdentityIngressV12Schema",
  ]);
  assert.equal(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT.name, "registry-identity-ingress-v12-schema");
  assert.equal(Object.isFrozen(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT), true);
  assert.equal(Object.isFrozen(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS), true);
  assert.equal(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.length, 18);
  const moduleDescriptors = Object.getOwnPropertyDescriptors(schemaModule);
  for (const name of Object.keys(schemaModule)) {
    assert.deepEqual(
      {
        writable: moduleDescriptors[name]!.writable,
        enumerable: moduleDescriptors[name]!.enumerable,
        configurable: moduleDescriptors[name]!.configurable,
      },
      { writable: true, enumerable: true, configurable: false },
    );
  }
  assert.deepEqual(
    Object.keys(Object.getOwnPropertyDescriptors(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT)),
    ["name", "install"],
  );
  for (const descriptor of Object.values(
    Object.getOwnPropertyDescriptors(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT),
  )) {
    assert.deepEqual(
      { writable: descriptor.writable, enumerable: descriptor.enumerable, configurable: descriptor.configurable },
      { writable: false, enumerable: true, configurable: false },
    );
  }
  assert.deepEqual(
    {
      writable: Object.getOwnPropertyDescriptor(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS, "length")!.writable,
      enumerable: Object.getOwnPropertyDescriptor(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS, "length")!.enumerable,
      configurable: Object.getOwnPropertyDescriptor(REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS, "length")!.configurable,
    },
    { writable: false, enumerable: false, configurable: false },
  );
  assert.equal(RegistryIdentityIngressV12SchemaError.length, 1);
  assert.equal(assertRegistryIdentityIngressV12Schema.length, 1);
  const sampleError = new RegistryIdentityIngressV12SchemaError("sample");
  assert.equal(sampleError.name, "RegistryIdentityIngressV12SchemaError");
  assert.equal(sampleError.message, "sample");
  assert.equal(sampleError instanceof Error, true);

  for (const [index, object] of REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.entries()) {
    const [type, name, table, byteLength, hash] = EXPECTED_OBJECTS[index]!;
    assert.equal(Object.isFrozen(object), true);
    assert.deepEqual(Object.keys(Object.getOwnPropertyDescriptors(object)), ["type", "name", "table", "sql"]);
    for (const descriptor of Object.values(Object.getOwnPropertyDescriptors(object))) {
      assert.deepEqual(
        { writable: descriptor.writable, enumerable: descriptor.enumerable, configurable: descriptor.configurable },
        { writable: false, enumerable: true, configurable: false },
      );
    }
    assert.deepEqual([object.type, object.name, object.table], [type, name, table]);
    assert.equal(Buffer.byteLength(object.sql, "utf8"), byteLength);
    assert.equal(createHash("sha256").update(object.sql).digest("hex"), hash);
  }

  const manifestMessage = REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS
    .map((object) => `${Buffer.byteLength(object.sql, "utf8")}:${object.sql}`)
    .join("\n");
  assert.equal(
    createHash("sha256").update(manifestMessage).digest("hex"),
    "f96285591de26f83641ce7d85828c1bd82a842a45fa990751c20c81488a9f091",
  );
});

test("freezes the exact two-declaration production import, resolved graph, and public surface", async () => {
  const sourcePath = fileURLToPath(new URL("./registry-identity-ingress-v12-schema.ts", import.meta.url));
  const source = fs.readFileSync(sourcePath, "utf8");
  const expectedDeclarationPrefix = `import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";\nimport type {\n  PublicationFragment,\n  PublicationMutationSql,\n  PublicationReadSql,\n} from "./control-plane-publication-kernel.ts";\n`;
  const expectedSourceExports = [
    "RegistryIdentityIngressV12SchemaObject",
    "RegistryIdentityIngressV12TableObject",
    "RegistryIdentityIngressV12TriggerObject",
    "RegistryIdentityIngressV12ObjectInventory",
    "REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS",
    "REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT",
    "RegistryIdentityIngressV12SchemaError",
    "assertRegistryIdentityIngressV12Schema",
  ] as const;
  const loaderEscapePattern = /\b(?:process|globalThis|module|eval|Function|fetch|navigator|WebSocket|XMLHttpRequest|Worker|SharedWorker|Bun|Deno)\b/u;
  const assertDeclarationSurface = (candidate: string): void => {
    assert.equal(candidate.startsWith(expectedDeclarationPrefix), true);
    const remainder = candidate.slice(expectedDeclarationPrefix.length);
    assert.doesNotMatch(remainder, /\b(?:import|require|createRequire)\b|\bmodule\s*\.\s*require\b/u);
    assert.doesNotMatch(remainder, /\bexport\s+(?:type\s+)?(?:\*|\{)/u);
    assert.doesNotMatch(remainder, loaderEscapePattern);
    assert.doesNotMatch(remainder, /\bdeclare\b/u);
    assert.equal((remainder.match(/\bexport\b/gu) ?? []).length, expectedSourceExports.length);
    assert.deepEqual(
      [...remainder.matchAll(/^export (?:interface|type|const|class|function) ([A-Za-z0-9_]+)/gm)]
        .map((match) => match[1]),
      expectedSourceExports,
    );
  };
  assertDeclarationSurface(source);
  for (const mutation of [
    `${source}\nvoid import("./forbidden.ts");`,
    `${source}\nconst target = "./forbidden.ts"; void import(target);`,
    `${source}\nimport "./forbidden.ts";`,
    source.replace("../sqlite-schema-sql.ts", "../sqlite-schema-sql.js"),
    `${source}\nrequire("./forbidden.ts");`,
    `${source}\nmodule.require("./forbidden.ts");`,
    `${source}\nconst hiddenFs = process.getBuiltinModule("node:fs");`,
    `${source}\nimport.meta.resolve("./forbidden.ts");`,
    `${source}\nexport * from "./forbidden.ts";`,
    `${source}\nexport type { Forbidden } from "./forbidden.ts";`,
    `${source}\ntype ForbiddenExpansion = string; export type { ForbiddenExpansion };`,
    `${source}\nexport default interface ForbiddenExpansion {}`,
    `${source}\nexport declare interface ForbiddenExpansion {}`,
    `${source}\nexport /* gap */ interface ForbiddenExpansion {}`,
    `${source}\ndeclare global { interface ForbiddenExpansion {} }`,
    `${source}\nimport forbidden = require("./forbidden.ts");`,
  ]) {
    assert.throws(() => assertDeclarationSurface(mutation));
  }
  assert.equal(source.startsWith(expectedDeclarationPrefix), true);
  assert.equal((source.match(/^import\b/gm) ?? []).length, 2);
  assert.deepEqual(
    [...source.matchAll(/^export (?:interface|type|const|class|function) ([A-Za-z0-9_]+)/gm)].map((match) => match[1]),
    expectedSourceExports,
  );
  assert.equal(
    REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.some((object) =>
      /^\s*(?:BEGIN|COMMIT|ROLLBACK|SAVEPOINT)(?:\s|$)/i.test(object.sql)
    ),
    false,
  );

  const runtimeRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
  const graphOptions = {
    absWorkingDir: runtimeRoot,
    entryPoints: [sourcePath],
    bundle: true,
    format: "esm" as const,
    platform: "node" as const,
    packages: "external" as const,
    metafile: true,
    write: false,
    logLevel: "silent" as const,
  };
  const graph = await build(graphOptions);
  assert.ok(graph.metafile);
  const assertNoEmittedDependencyEscape = (result: Awaited<ReturnType<typeof build>>): void => {
    assert.ok(result.metafile);
    assert.deepEqual(Object.values(result.metafile.outputs).flatMap((output) => output.imports), []);
    assert.doesNotMatch(
      (result.outputFiles ?? []).map((output) => output.text).join("\n"),
      new RegExp(
        String.raw`\bimport\s*\(|\brequire\s*\(|\bcreateRequire\s*\(|\bimport\.meta\b|${loaderEscapePattern.source}`,
        "u",
      ),
    );
  };
  const resolvedInputs = Object.keys(graph.metafile.inputs)
    .map((input) => fs.realpathSync(path.resolve(runtimeRoot, input)))
    .sort();
  const expectedInputs = [
    fs.realpathSync(sourcePath),
    fs.realpathSync(fileURLToPath(new URL("../sqlite-schema-sql.ts", import.meta.url))),
  ].sort();
  assert.deepEqual(resolvedInputs, expectedInputs);
  assertNoEmittedDependencyEscape(graph);

  const dynamicControl = await build({
    ...graphOptions,
    plugins: [{
      name: "forbidden-dynamic-control",
      setup(api): void {
        api.onLoad({ filter: /registry-identity-ingress-v12-schema\.ts$/ }, (args) => ({
          contents: `${fs.readFileSync(args.path, "utf8")}\nconst forbiddenTarget = "./forbidden-dynamic-control.ts"; void import(forbiddenTarget);`,
          loader: "ts",
        }));
      },
    }],
  });
  assert.throws(() => assertNoEmittedDependencyEscape(dynamicControl));

  const globalLoaderControl = await build({
    ...graphOptions,
    plugins: [{
      name: "forbidden-global-loader-control",
      setup(api): void {
        api.onLoad({ filter: /registry-identity-ingress-v12-schema\.ts$/ }, (args) => ({
          contents: `${fs.readFileSync(args.path, "utf8")}\nconst hiddenFs = process.getBuiltinModule("node:fs"); void hiddenFs;`,
          loader: "ts",
        }));
      },
    }],
  });
  assert.throws(() => assertNoEmittedDependencyEscape(globalLoaderControl));

  const transitiveControl = await build({
    ...graphOptions,
    plugins: [{
      name: "forbidden-transitive-control",
      setup(api): void {
        api.onLoad({ filter: /sqlite-schema-sql\.ts$/ }, (args) => ({
          contents: `${fs.readFileSync(args.path, "utf8")}\nimport "./forbidden-transitive-control.ts";`,
          loader: "ts",
        }));
        api.onResolve({ filter: /forbidden-transitive-control\.ts$/ }, () => ({
          path: "forbidden-transitive-control.ts",
          namespace: "control",
        }));
        api.onLoad({ filter: /.*/, namespace: "control" }, () => ({
          contents: "export {};",
          loader: "ts",
        }));
      },
    }],
  });
  assert.ok(transitiveControl.metafile);
  const transitiveInputs = Object.keys(transitiveControl.metafile.inputs)
    .map((input) => input.startsWith("control:")
      ? input
      : fs.realpathSync(path.resolve(runtimeRoot, input)))
    .sort();
  assert.throws(() => assert.deepEqual(transitiveInputs, expectedInputs));
});

test("executes exact order inside the caller transaction and every prefix rolls back", () => {
  for (let failAfter = 0; failAfter <= EXPECTED_OBJECTS.length; failAfter += 1) {
    const database = configuredDatabase();
    try {
      createServiceFixture(database);
      const before = database.prepare("SELECT type, name, tbl_name, sql FROM sqlite_schema ORDER BY type, name").all();
      database.exec("BEGIN IMMEDIATE");
      let executions = 0;
      const run = (): void => installSchema(database, () => {
          executions += 1;
          if (executions === failAfter) throw new Error(`fault-${failAfter}`);
        });
      if (failAfter === 0) run();
      else assert.throws(run, new RegExp(`fault-${failAfter}`));
      if (failAfter === 0) {
        assert.equal(executions, 18);
      } else {
        assert.equal(ownedSchema(database).length, failAfter);
      }
      database.exec("ROLLBACK");
      assert.deepEqual(database.prepare("SELECT type, name, tbl_name, sql FROM sqlite_schema ORDER BY type, name").all(), before);
    } finally {
      closeDatabase(database);
    }
  }
});

test("installs exact strict/without-rowid shape, semantic indexes, and FK timing", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    assert.equal(ownedSchema(database).length, 18);
    assertRegistryIdentityIngressV12Schema(readFacade(database));

    const expectedColumns = [7, 12, 6, 21] as const;
    const expectedIndexDomains = [2, 2, 1, 4] as const;
    for (const [index, table] of OWNED_TABLES.entries()) {
      const tableRow = database.prepare("SELECT strict, wr FROM pragma_table_list WHERE schema = 'main' AND name = ?").get(table) as { strict: number; wr: number };
      assert.equal(tableRow.strict, 1);
      assert.equal(tableRow.wr, 1);
      const columns = database.prepare("SELECT * FROM pragma_table_xinfo(?) ORDER BY cid").all(table) as Array<{ dflt_value: unknown; hidden: number }>;
      assert.equal(columns.length, expectedColumns[index]);
      assert.equal(columns.every((column) => column.dflt_value === null && column.hidden === 0), true);
      const indexes = database.prepare("SELECT * FROM pragma_index_list(?)").all(table) as Array<{ origin: string; partial: number; unique: number }>;
      assert.equal(indexes.length, expectedIndexDomains[index]);
      assert.equal(indexes.every((entry) => entry.origin !== "c" && entry.partial === 0 && entry.unique === 1), true);
      assert.throws(() => database.prepare(`SELECT rowid FROM ${table}`).all(), /no such column: rowid/);
    }

    assert.deepEqual(
      (database.prepare("SELECT [from], [to], seq, id FROM pragma_foreign_key_list('web_auth_session_subjects') ORDER BY id DESC, seq").all() as Array<{ from: string; to: string; seq: number; id: number }>).map((row) => ({ ...row })),
      [
        { from: "org_id", to: "org_id", seq: 0, id: 0 },
        { from: "application_id", to: "application_id", seq: 1, id: 0 },
        { from: "installation_id", to: "installation_id", seq: 2, id: 0 },
        { from: "auth_session_id", to: "auth_session_id", seq: 3, id: 0 },
      ],
    );
    const actorFk = (database.prepare("SELECT [from], [to] FROM pragma_foreign_key_list('web_auth_sessions') WHERE [table] = 'platform_actor_identities' ORDER BY seq").all() as Array<{ from: string; to: string }>).map((row) => ({ ...row }));
    assert.deepEqual(actorFk, [
      { from: "org_id", to: "org_id" },
      { from: "actor_id", to: "actor_id" },
    ]);
  } finally {
    closeDatabase(database);
  }
});

test("seals a parent-last GROUP/ROLE snapshot and permits retained Actor revocation", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    seedCompleteSession(database);
    assert.equal((database.prepare("SELECT COUNT(*) AS count FROM web_auth_sessions").get() as { count: number }).count, 1);
    assert.equal((database.prepare("SELECT COUNT(*) AS count FROM web_auth_session_subjects").get() as { count: number }).count, 2);

    assert.throws(
      () => database.prepare(`INSERT INTO web_auth_session_subjects VALUES (?, ?, ?, ?, 'ROLE', 'late-role')`).run(ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID),
      /Registry Web auth-session subjects are sealed or cannot be replaced/,
    );
    database.prepare(`UPDATE platform_actor_identities SET
      status = 'REVOKED', row_version = row_version + 1,
      revoked_by_service_principal_id = ?, revoked_trace_id = ?,
      revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
      WHERE org_id = ? AND actor_id = ? AND row_version = 1`).run(
        SERVICE_ID,
        REVOKE_TRACE_ID,
        ORG_ID,
        ACTOR_ID,
      );
    assert.deepEqual({ ...(database.prepare("SELECT status, row_version FROM platform_actor_identities").get() as object) }, { status: "REVOKED", row_version: 2 });
    assert.equal((database.prepare("SELECT COUNT(*) AS count FROM web_auth_sessions").get() as { count: number }).count, 1);
    assert.equal((database.prepare(`SELECT COUNT(*) AS count
      FROM web_auth_sessions AS session
      JOIN platform_actor_identities AS actor
        ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
       AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
       AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
      WHERE session.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
        AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
        AND CAST(unixepoch('subsec') * 1000 AS INTEGER) < session.expires_at_ms
        AND CAST(unixepoch('subsec') * 1000 AS INTEGER) < session.provider_expires_at_ms`).get() as { count: number }).count, 0);
    assert.equal(database.prepare("PRAGMA foreign_key_check").all().length, 0);
    assert.throws(
      () => database.prepare("UPDATE platform_actor_identities SET row_version = row_version + 1 WHERE org_id = ? AND actor_id = ?").run(ORG_ID, ACTOR_ID),
      /Registry Actor identities permit only terminal revocation/,
    );
  } finally {
    closeDatabase(database);
  }
});

test("rejects wrong Actor scope, incomplete children, deferred orphans, and replacement syntax", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    seedService(database);
    insertInstallation(database);
    insertActor(database);
    insertSubjects(database);

    assert.throws(() => insertSession(database, { issuer: `${ISSUER}/wrong` }), /Actor scope or birth mismatch/);
    assert.throws(() => insertSession(database, { groupCount: 0 }), /subjects are incomplete/);
    insertSession(database);

    for (const prefix of ["INSERT", "INSERT OR ABORT", "INSERT OR FAIL", "INSERT OR IGNORE", "INSERT OR REPLACE", "REPLACE"] as const) {
      assert.throws(
        () => database.prepare(`${prefix} INTO web_application_installations(
          org_id, application_id, installation_id, identity_ingress_key_verifier,
          created_by_service_principal_id, created_trace_id, created_at_ms
        ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(
          ORG_ID, APPLICATION_ID, INSTALLATION_ID, INSTALLATION_VERIFIER, SERVICE_ID, TRACE_ID,
        ),
        /Registry Web application installation birth or conflict invalid/,
      );
    }

    assert.throws(
      () => database.prepare("UPDATE web_auth_sessions SET status = status WHERE auth_session_id = ?").run(AUTH_SESSION_ID),
      /permit only terminal revocation/,
    );
    assert.throws(
      () => database.prepare("DELETE FROM web_auth_sessions WHERE auth_session_id = ?").run(AUTH_SESSION_ID),
      /Registry Web auth sessions are retained/,
    );
  } finally {
    closeDatabase(database);
  }

  const orphanDatabase = configuredDatabase();
  try {
    beginInstalled(orphanDatabase);
    orphanDatabase.prepare(`INSERT INTO web_auth_session_subjects VALUES (?, ?, ?, ?, 'GROUP', 'orphan')`).run(
      ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID,
    );
    assert.throws(() => orphanDatabase.exec("COMMIT"), /FOREIGN KEY constraint failed/);
    assert.equal(orphanDatabase.isTransaction, true);
  } finally {
    closeDatabase(orphanDatabase);
  }
});

test("local assertion rejects missing, extra, TEMP, attached, and authority-shadow state", () => {
  const attacks: ReadonlyArray<readonly [string, (database: DatabaseSync) => void, RegExp]> = [
    ["missing", (database) => database.exec("DROP TRIGGER web_auth_sessions_retained"), /missing Registry-identity-ingress-v12 objects/],
    ["extra index", (database) => database.exec("CREATE INDEX identity_extra ON web_auth_sessions(csrf_digest)"), /unexpected Registry-identity-ingress-v12 object/],
    ["TEMP target", (database) => database.exec("CREATE TEMP TRIGGER identity_temp BEFORE DELETE ON main.web_auth_sessions BEGIN SELECT 1; END"), /TEMP schema shadows/],
    ["attachment", (database) => database.exec("ATTACH ':memory:' AS other"), /attached schemas/],
    ["authority shadow", (database) => database.exec("CREATE TABLE pragma_database_list(value TEXT)"), /shadows the database-list authority/],
  ];

  for (const [label, attack, expected] of attacks) {
    const database = configuredDatabase();
    try {
      beginInstalled(database);
      attack(database);
      assert.throws(
        () => assertRegistryIdentityIngressV12Schema(readFacade(database)),
        (error: unknown) => error instanceof RegistryIdentityIngressV12SchemaError && expected.test(error.message),
        label,
      );
    } finally {
      closeDatabase(database);
    }
  }
});
