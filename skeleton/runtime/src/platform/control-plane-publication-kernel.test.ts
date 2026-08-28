/**
 * Transaction-kernel tests over deliberately tiny demo tables.
 *
 * These tests are not evidence that any production schema or initializer
 * exists. Their marker names and versions are intentionally unrelated to the
 * production publication contract.
 */
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import Database from "better-sqlite3";

import {
  adoptConfiguredPublicationConnection,
  disposeConfiguredPublicationConnection,
  PublicationCommitOutcomeUnknownError,
  PublicationKernelError,
  PublicationRejectedError,
  PublicationResponseLostError,
  runAtomicPublication,
  runAtomicPublicationWithUnsafeTestHooks,
  type AtomicPublicationInput,
  type AtomicPublicationPlan,
  type ConfiguredPublicationConnection,
  type LockedPublicationState,
  type PublicationFaultPoint,
  type PublicationBindings,
  type PublicationFragment,
  type PublicationMutationSql,
  type PublicationReadSql,
  type PublicationSingleWriteSql,
} from "./control-plane-publication-kernel.ts";

type DemoSeed = {
  readonly value: string;
  readonly digest: string;
};

type DemoAttribution = {
  readonly principal: string;
};

type DemoCalls = {
  readonly fragments: string[];
  seedWrites: number;
  registryMarkerWrites: number;
  finalMarkerWrites: number;
  completeAssertions: number;
};

type DemoPlanOptions = {
  readonly finalVerificationSql?: readonly string[];
  readonly fragmentOverride?: (
    name: "demo-base" | "demo-state",
    sql: PublicationMutationSql,
  ) => void;
  readonly registryMarkerOverride?: AtomicPublicationPlan<
    DemoSeed,
    DemoAttribution
  >["writeRegistryMarker"];
  readonly finalMarkerOverride?: AtomicPublicationPlan<
    DemoSeed,
    DemoAttribution
  >["writeFinalMarker"];
  readonly finalAssertionOverride?: (
    read: PublicationReadSql,
    seed: DemoSeed,
    escapedMutation: PublicationMutationSql | undefined,
  ) => void;
  readonly nestedMutationObserver?: (sql: PublicationMutationSql) => void;
};

const DEMO_SEED_A = Object.freeze({
  value: "alpha",
  digest: "demo-digest-alpha",
});

const DEMO_SEED_B = Object.freeze({
  value: "beta",
  digest: "demo-digest-beta",
});

const DEMO_ATTRIBUTION = Object.freeze({ principal: "demo-publisher" });

const EXPECTED_TABLES = Object.freeze([
  "demo_fragment_log",
  "demo_markers",
  "demo_seed",
]);

const FINAL_SEED_SQL = `SELECT seed_key, seed_value, seed_digest
         FROM demo_seed
        ORDER BY seed_key COLLATE BINARY`;

const FINAL_MARKERS_SQL = `SELECT component, version
         FROM demo_markers
        ORDER BY component COLLATE BINARY`;

const FINAL_FRAGMENTS_SQL = `SELECT ordinal, fragment_name
         FROM demo_fragment_log
        ORDER BY ordinal`;

const DEFAULT_FINAL_VERIFICATION_SQL = Object.freeze([
  FINAL_SEED_SQL,
  FINAL_MARKERS_SQL,
  FINAL_FRAGMENTS_SQL,
]);

function temporaryDatabase(t: test.TestContext): string {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "publication-kernel-"));
  fs.chmodSync(directory, 0o700);
  t.after(() => fs.rmSync(directory, { force: true, recursive: true }));
  const databasePath = path.join(directory, "demo.sqlite");
  const descriptor = fs.openSync(
    databasePath,
    fs.constants.O_CREAT |
      fs.constants.O_EXCL |
      fs.constants.O_RDWR |
      fs.constants.O_NOFOLLOW,
    0o600,
  );
  fs.closeSync(descriptor);
  fs.chmodSync(databasePath, 0o600);

  const directoryStat = fs.lstatSync(directory);
  const databaseStat = fs.lstatSync(databasePath);
  assert.equal(directoryStat.mode & 0o7777, 0o700);
  assert.equal(databaseStat.mode & 0o7777, 0o600);
  assert.equal(databaseStat.isFile(), true);
  assert.equal(databaseStat.isSymbolicLink(), false);
  assert.equal(databaseStat.nlink, 1);
  if (typeof process.getuid === "function") {
    assert.equal(directoryStat.uid, process.getuid());
    assert.equal(databaseStat.uid, process.getuid());
  }
  return databasePath;
}

function configurePublicationDatabase(database: Database.Database): void {
  assert.equal(database.pragma("journal_mode = WAL", { simple: true }), "wal");
  database.pragma("synchronous = FULL");
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("query_only = OFF");
  database.pragma("trusted_schema = OFF");
}

function openConfiguredPublicationDatabase(
  databasePath: string,
): Database.Database {
  const database = new Database(databasePath, {
    fileMustExist: true,
    timeout: 5_000,
  });
  try {
    configurePublicationDatabase(database);
    return database;
  } catch (error) {
    if (database.open) database.close();
    throw error;
  }
}

function configuredConnection(
  databasePath: string,
  mutateDatabase?: (database: Database.Database) => void,
): {
  readonly database: Database.Database;
  readonly connection: ConfiguredPublicationConnection;
} {
  const database = openConfiguredPublicationDatabase(databasePath);
  try {
    mutateDatabase?.(database);
    return Object.freeze({
      database,
      connection: adoptConfiguredPublicationConnection(database),
    });
  } catch (error) {
    if (database.open) database.close();
    throw error;
  }
}

function queryApplicationTables(read: PublicationReadSql): readonly string[] {
  return read.queryAll<{ readonly name: string }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name COLLATE BINARY`,
  ).map((row) => row.name);
}

function assertExactRows(read: PublicationReadSql, seed: DemoSeed): void {
  assert.deepEqual(
    read.queryAll<{ readonly seed_key: string; readonly seed_value: string; readonly seed_digest: string }>(
      FINAL_SEED_SQL,
    ),
    [{ seed_key: "singleton", seed_value: seed.value, seed_digest: seed.digest }],
  );
  assert.deepEqual(
    read.queryAll<{ readonly component: string; readonly version: number }>(
      FINAL_MARKERS_SQL,
    ),
    [
      { component: "demo-authority", version: 2 },
      { component: "demo-registry", version: 1 },
    ],
  );
  assert.deepEqual(
    read.queryAll<{ readonly ordinal: number; readonly fragment_name: string }>(
      FINAL_FRAGMENTS_SQL,
    ),
    [
      { ordinal: 1, fragment_name: "demo-base" },
      { ordinal: 2, fragment_name: "demo-state" },
    ],
  );
}

function makeDemoPlan(options: DemoPlanOptions = {}): {
  readonly plan: AtomicPublicationPlan<DemoSeed, DemoAttribution>;
  readonly calls: DemoCalls;
  readonly escapedMutation: () => PublicationMutationSql | undefined;
} {
  const calls: DemoCalls = {
    fragments: [],
    seedWrites: 0,
    registryMarkerWrites: 0,
    finalMarkerWrites: 0,
    completeAssertions: 0,
  };
  let escapedMutation: PublicationMutationSql | undefined;

  const plan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    finalVerificationSql:
      options.finalVerificationSql ?? DEFAULT_FINAL_VERIFICATION_SQL,

    fragments: [
      {
        name: "demo-base",
        install(sql) {
          calls.fragments.push("demo-base");
          if (options.fragmentOverride) {
            options.fragmentOverride("demo-base", sql);
            return;
          }
          sql.execute(`
            CREATE TABLE demo_fragment_log (
              ordinal INTEGER PRIMARY KEY,
              fragment_name TEXT NOT NULL UNIQUE
            ) STRICT
          `);
          sql.withSavepoint("record-base", (nested) => {
            options.nestedMutationObserver?.(nested);
            nested.execute(
              "INSERT INTO demo_fragment_log(ordinal, fragment_name) VALUES (?, ?)",
              [1, "demo-base"],
            );
          });
        },
      },
      {
        name: "demo-state",
        install(sql) {
          calls.fragments.push("demo-state");
          if (options.fragmentOverride) {
            options.fragmentOverride("demo-state", sql);
            return;
          }
          sql.execute(`
            CREATE TABLE demo_seed (
              seed_key TEXT PRIMARY KEY CHECK (seed_key = 'singleton'),
              seed_value TEXT NOT NULL,
              seed_digest TEXT NOT NULL
            ) STRICT
          `);
          sql.execute(`
            CREATE TABLE demo_markers (
              component TEXT PRIMARY KEY,
              version INTEGER NOT NULL CHECK (version > 0)
            ) STRICT
          `);
          sql.execute(
            "INSERT INTO demo_fragment_log(ordinal, fragment_name) VALUES (?, ?)",
            [2, "demo-state"],
          );
        },
      },
    ],

    classifyLocked(read) {
      const tables = queryApplicationTables(read);
      if (tables.length === 0) return { kind: "EMPTY" };
      if (!isExactStringArray(tables, EXPECTED_TABLES)) {
        return { kind: "REJECT", reason: "demo schema is partial or unexpected" };
      }
      const markers = read.queryAll<{ readonly component: string; readonly version: number }>(
        `SELECT component, version
           FROM demo_markers
          ORDER BY component COLLATE BINARY`,
      );
      if (markers.length === 2 &&
          markers[0]?.component === "demo-authority" && markers[0].version === 2 &&
          markers[1]?.component === "demo-registry" && markers[1].version === 1) {
        return { kind: "COMPLETE" };
      }
      return { kind: "REJECT", reason: "demo markers are incomplete or changed" };
    },

    assertExactComplete(read, seed) {
      calls.completeAssertions += 1;
      try {
        assert.deepEqual(queryApplicationTables(read), EXPECTED_TABLES);
        assertExactRows(read, seed);
      } catch (error) {
        throw new PublicationRejectedError("demo completed seed does not match", { cause: error });
      }
    },

    writeFreshSeed(sql, seed, attribution) {
      calls.seedWrites += 1;
      escapedMutation = sql;
      assert.equal(attribution.principal, DEMO_ATTRIBUTION.principal);
      sql.execute(
        `INSERT INTO demo_seed(seed_key, seed_value, seed_digest)
         VALUES ('singleton', ?, ?)`,
        [seed.value, seed.digest],
      );
    },

    writeRegistryMarker(sql) {
      calls.registryMarkerWrites += 1;
      if (options.registryMarkerOverride) {
        options.registryMarkerOverride(sql);
        return;
      }
      sql.execute(
        "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
        ["demo-registry", 1],
      );
    },

    assertBeforeFinalMarker(read, seed) {
      assert.deepEqual(
        read.queryAll<{ readonly component: string; readonly version: number }>(
          "SELECT component, version FROM demo_markers ORDER BY component COLLATE BINARY",
        ),
        [{ component: "demo-registry", version: 1 }],
      );
      assert.deepEqual(
        read.queryOne<{ readonly seed_value: string; readonly seed_digest: string }>(
          "SELECT seed_value, seed_digest FROM demo_seed WHERE seed_key = 'singleton'",
        ),
        { seed_value: seed.value, seed_digest: seed.digest },
      );
    },

    writeFinalMarker(sql) {
      calls.finalMarkerWrites += 1;
      if (options.finalMarkerOverride) {
        options.finalMarkerOverride(sql);
        return;
      }
      sql.execute(
        "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
        ["demo-authority", 2],
      );
    },

    assertFinalComplete(read, seed) {
      if (options.finalAssertionOverride) {
        options.finalAssertionOverride(read, seed, escapedMutation);
        return;
      }
      assertExactRows(read, seed);
    },
  };

  return Object.freeze({
    plan,
    calls,
    escapedMutation: () => escapedMutation,
  });
}

function isExactStringArray(
  actual: readonly string[],
  expected: readonly string[],
): boolean {
  return actual.length === expected.length &&
    actual.every((value, index) => value === expected[index]);
}

function assertNoEngineCapability(surface: object): void {
  assert.equal(Reflect.get(surface, "engine"), undefined);
  assert.equal(Reflect.get(surface, "expectedPhase"), undefined);
  assert.equal(Reflect.get(surface, "executeScopedWrite"), undefined);
  assert.equal(Reflect.get(surface, "withScopedSavepoint"), undefined);
  assert.equal(Reflect.get(surface, "deactivate"), undefined);
  assert.equal(Reflect.get(surface, "finish"), undefined);
  assert.deepEqual(
    Reflect.ownKeys(surface),
    [],
    "a scoped SQL facade must expose no runtime-owned state",
  );
}

function aggregateErrors(cause: unknown): readonly unknown[] {
  assert.ok(cause instanceof AggregateError);
  return cause.errors as readonly unknown[];
}

function normalizedControlStatement(sql: string): string {
  return sql.trim().replace(/;+$/u, "").trim().toUpperCase();
}

test("publication and completed-reopen addon imports remain on closed source allowlists", () => {
  const sourceRoot = fileURLToPath(new URL("../", import.meta.url));
  const sourceFiles = fs.readdirSync(sourceRoot, {
    encoding: "utf8",
    recursive: true,
  }).filter((relativePath) => /\.(?:[cm]?[jt]sx?)$/u.test(relativePath));
  const usersOf = (needle: string): readonly string[] => sourceFiles
    .filter((relativePath) => fs.readFileSync(path.join(sourceRoot, relativePath), "utf8").includes(needle))
    .map((relativePath) => relativePath.replaceAll(path.sep, "/"))
    .sort();

  assert.deepEqual(usersOf("better-sqlite3"), [
    "platform/control-plane-publication-bootstrap.test.ts",
    "platform/control-plane-publication-bootstrap.ts",
    "platform/control-plane-publication-kernel.test.ts",
    "platform/control-plane-publication-kernel.ts",
    "platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts",
    "platform/registry-admin-policy-v12-kernel.test.ts",
    "platform/registry-admin-policy-v12-local-kernel.ts",
    "platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
    "platform/registry-admin-policy-v12-local-reopen-sqlite.ts",
    "platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
    "platform/registry-admin-policy-v12-production-assembly.test.ts",
    "platform/registry-admin-policy-v12-production-runtime.test.ts",
    "platform/registry-admin-policy-v12-production-runtime.ts",
    "platform/registry-admin-policy-v12-publication-contribution.test.ts",
    "platform/registry-admin-policy-v12-schema.test.ts",
    "platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
    "platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts",
    "platform/registry-agent-assets-v12-operations.test.ts",
    "platform/registry-agent-assets-v12-operations.ts",
    "platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
    "platform/registry-agent-configuration-v12-operations.test.ts",
    "platform/registry-agent-configuration-v12-operations.ts",
    "platform/registry-configuration-c-v12-schema-cross-driver.test.ts",
    "platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
    "platform/registry-operations-cross-guards-v12-schema.test.ts",
    "platform/registry-v7-core-schema-cross-driver.test.ts",
    "platform/registry-v7-replacement-exclusion.test.ts",
    "platform/service-principal-namespace-v12-schema-cross-driver.test.ts",
    "platform/service-principal-seed-v1.test.ts",
    "platform/session-context-v1.test.ts",
    "platform/session-execution-v12-schema-cross-driver.test.ts",
    "platform/session-proof-ledger-v12-schema-cross-driver.test.ts",
    "platform/sqlite-driver-conformance.test.ts",
    "platform/sqlite-publication-handoff.test.ts",
  ]);
  const ordinaryPurposeFragmentPrefix = [
    "ordinary-admin-mutation",
    "purposes-v12",
  ].join("-");
  const ordinaryPurposeFragmentNeedle = `${ordinaryPurposeFragmentPrefix}-schema`;
  assert.deepEqual(usersOf(ordinaryPurposeFragmentNeedle), [
    "platform/control-plane-publication-kernel.test.ts",
    `platform/${ordinaryPurposeFragmentPrefix}-schema-cross-driver.test.ts`,
    `platform/${ordinaryPurposeFragmentPrefix}-schema.test.ts`,
    `platform/${ordinaryPurposeFragmentPrefix}-schema.ts`,
  ]);
  const servicePrincipalFragmentPrefix = [
    "service",
    "principal",
    "namespace",
    "v12",
  ].join("-");
  const servicePrincipalFragmentNeedle = `${servicePrincipalFragmentPrefix}-schema`;
  assert.deepEqual(usersOf(servicePrincipalFragmentNeedle), [
    "platform/control-plane-publication-kernel.test.ts",
    "platform/registry-admin-policy-v12-mainline-test-support.test.ts",
    "platform/registry-admin-policy-v12-publication-contribution.test.ts",
    "platform/registry-admin-policy-v12-publication-contribution.ts",
    "platform/registry-operations-cross-guards-v12-schema.test.ts",
    `platform/${servicePrincipalFragmentPrefix}-schema-cross-driver.test.ts`,
    `platform/${servicePrincipalFragmentPrefix}-schema.test.ts`,
    `platform/${servicePrincipalFragmentPrefix}-schema.ts`,
    "platform/service-principal-seed-v1.test.ts",
  ]);
  const registryConfigurationCFragmentPrefix = [
    "registry",
    "configuration",
    "c",
    "v12",
  ].join("-");
  const registryConfigurationCFragmentNeedle =
    `${registryConfigurationCFragmentPrefix}-schema`;
  assert.deepEqual(usersOf(registryConfigurationCFragmentNeedle), [
    "platform/control-plane-publication-kernel.test.ts",
    "platform/registry-admin-policy-v12-mainline-test-support.test.ts",
    "platform/registry-admin-policy-v12-publication-contribution.test.ts",
    "platform/registry-admin-policy-v12-publication-contribution.ts",
    "platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
    `platform/${registryConfigurationCFragmentPrefix}-schema-cross-driver.test.ts`,
    `platform/${registryConfigurationCFragmentPrefix}-schema.test.ts`,
    `platform/${registryConfigurationCFragmentPrefix}-schema.ts`,
    "platform/registry-operations-cross-guards-v12-schema.test.ts",
    "platform/registry-v7-replacement-exclusion.test.ts",
  ]);
  const servicePrincipalSeedPrefix = [
    "service",
    "principal",
    "seed",
    "v1",
  ].join("-");
  assert.deepEqual(usersOf(servicePrincipalSeedPrefix), [
    "platform/control-plane-publication-kernel.test.ts",
    "platform/registry-admin-policy-v12-kernel.test.ts",
    "platform/registry-admin-policy-v12-local-kernel.ts",
    "platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
    `platform/${servicePrincipalSeedPrefix}.test.ts`,
    `platform/${servicePrincipalSeedPrefix}.ts`,
  ]);
  assert.deepEqual(usersOf("runAtomicPublicationWithUnsafeTestHooks"), [
    "platform/control-plane-publication-kernel.test.ts",
    "platform/control-plane-publication-kernel.ts",
  ]);
  assert.deepEqual(usersOf("control-plane-publication-bootstrap"), [
    "platform/control-plane-publication-bootstrap.test.ts",
    "platform/control-plane-publication-kernel.test.ts",
  ]);
  const initializerPathHelperOwners = [
    "platform/control-plane-publication-bootstrap.ts",
    "platform/control-plane-publication-kernel.test.ts",
    "platform/sqlite-control-plane.ts",
  ];
  const existingPathIdentityHelperOwners = [
    "platform/control-plane-publication-bootstrap.ts",
    "platform/control-plane-publication-kernel.test.ts",
    "platform/registry-admin-policy-v12-local-kernel.ts",
    "platform/registry-admin-policy-v12-production-runtime.ts",
    "platform/sqlite-control-plane.ts",
  ];
  const unchangedPathIdentityHelperOwners = [
    "platform/control-plane-publication-bootstrap.ts",
    "platform/control-plane-publication-kernel.test.ts",
    "platform/registry-admin-policy-v12-kernel.test.ts",
    "platform/registry-admin-policy-v12-local-kernel.ts",
    "platform/registry-admin-policy-v12-production-runtime.ts",
    "platform/sqlite-control-plane.ts",
  ];
  assert.deepEqual(
    usersOf("assertCanonicalControlPlaneDatabasePath"),
    existingPathIdentityHelperOwners,
  );
  assert.deepEqual(
    usersOf("assertSecureControlPlaneDatabaseParent"),
    initializerPathHelperOwners,
  );
  assert.deepEqual(
    usersOf("assertUnchangedControlPlaneDatabasePath"),
    unchangedPathIdentityHelperOwners,
  );
  assert.deepEqual(
    usersOf("ControlPlaneDatabaseFingerprint"),
    existingPathIdentityHelperOwners,
  );
  assert.deepEqual(usersOf("assertExistingSecureControlPlaneDatabasePath"), [
    "platform/control-plane-publication-bootstrap.ts",
    "platform/control-plane-publication-kernel.test.ts",
    "platform/registry-admin-policy-v12-kernel.test.ts",
    "platform/registry-admin-policy-v12-local-kernel.ts",
    "platform/registry-admin-policy-v12-production-runtime.test.ts",
    "platform/sqlite-control-plane-roles.test.ts",
    "platform/sqlite-control-plane.ts",
  ]);
});

function publish(
  databasePath: string,
  plan: AtomicPublicationPlan<DemoSeed, DemoAttribution>,
  options: {
    readonly seed?: DemoSeed;
    readonly attribution?: DemoAttribution;
    readonly at?: (point: PublicationFaultPoint) => void;
    readonly attemptCommit?: (commit: () => void) => void;
    readonly mutateDatabase?: (database: Database.Database) => void;
  } = {},
) {
  const fixture = configuredConnection(databasePath, options.mutateDatabase);
  const input = {
    connection: fixture.connection,
    seed: options.seed ?? DEMO_SEED_A,
    freshAttribution: options.attribution ?? DEMO_ATTRIBUTION,
    plan,
  };
  if (options.at || options.attemptCommit) {
    return runAtomicPublicationWithUnsafeTestHooks(input, {
      at: options.at,
      attemptCommit: options.attemptCommit,
    });
  }
  return runAtomicPublication(input);
}

function applicationTablesFromFile(databasePath: string): readonly string[] {
  const database = new Database(databasePath, {
    fileMustExist: true,
    readonly: true,
  });
  try {
    return database.prepare(
      `SELECT name
         FROM main.sqlite_schema
        WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name COLLATE BINARY`,
    ).all().map((row) => (row as { readonly name: string }).name);
  } finally {
    database.close();
  }
}

function logicalSnapshot(databasePath: string): unknown {
  const database = new Database(databasePath, {
    fileMustExist: true,
    readonly: true,
  });
  try {
    return {
      tables: applicationTablesFromDatabase(database),
      markers: database.prepare(
        "SELECT component, version FROM demo_markers ORDER BY component COLLATE BINARY",
      ).all(),
      seed: database.prepare(
        "SELECT seed_key, seed_value, seed_digest FROM demo_seed ORDER BY seed_key COLLATE BINARY",
      ).all(),
      fragments: database.prepare(
        "SELECT ordinal, fragment_name FROM demo_fragment_log ORDER BY ordinal",
      ).all(),
    };
  } finally {
    database.close();
  }
}

function applicationTablesFromDatabase(database: Database.Database): readonly string[] {
  return database.prepare(
    `SELECT name
       FROM main.sqlite_schema
      WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name COLLATE BINARY`,
  ).all().map((row) => (row as { readonly name: string }).name);
}

test("configured-connection adoption rejects every broken publication invariant and closes the rejected connection", async (t) => {
  const cases: readonly {
    readonly name: string;
    readonly open: (databasePath: string) => Database.Database;
  }[] = [
    {
      name: "memory database",
      open: () => new Database(":memory:"),
    },
    {
      name: "readonly connection",
      open(databasePath) {
        const initializer = openConfiguredPublicationDatabase(databasePath);
        initializer.close();
        return new Database(databasePath, { fileMustExist: true, readonly: true });
      },
    },
    {
      name: "active transaction",
      open(databasePath) {
        const database = openConfiguredPublicationDatabase(databasePath);
        database.exec("BEGIN IMMEDIATE");
        return database;
      },
    },
    {
      name: "non-WAL journal",
      open(databasePath) {
        const database = new Database(databasePath, { fileMustExist: true });
        database.pragma("trusted_schema = OFF");
        return database;
      },
    },
    ...([
      ["synchronous is not FULL", "synchronous = NORMAL"],
      ["foreign keys are disabled", "foreign_keys = OFF"],
      ["recursive triggers are disabled", "recursive_triggers = OFF"],
      ["CHECK constraints are ignored", "ignore_check_constraints = ON"],
      ["connection is query-only", "query_only = ON"],
      ["trusted schema is enabled", "trusted_schema = ON"],
    ] as const).map(([name, pragma]) => ({
      name,
      open(databasePath: string) {
        const database = openConfiguredPublicationDatabase(databasePath);
        database.pragma(pragma);
        return database;
      },
    })),
    {
      name: "attached auxiliary database",
      open(databasePath) {
        const database = openConfiguredPublicationDatabase(databasePath);
        database.exec("ATTACH ':memory:' AS auxiliary");
        return database;
      },
    },
    {
      name: "TEMP table",
      open(databasePath) {
        const database = openConfiguredPublicationDatabase(databasePath);
        database.exec("CREATE TEMP TABLE adoption_shadow (value TEXT)");
        return database;
      },
    },
    {
      name: "TEMP view",
      open(databasePath) {
        const database = openConfiguredPublicationDatabase(databasePath);
        database.exec("CREATE TEMP VIEW adoption_shadow AS SELECT 1 AS value");
        return database;
      },
    },
    {
      name: "TEMP trigger",
      open(databasePath) {
        const database = openConfiguredPublicationDatabase(databasePath);
        database.exec(`
          CREATE TEMP TABLE adoption_target (value TEXT);
          CREATE TEMP TRIGGER adoption_shadow
          AFTER INSERT ON adoption_target BEGIN SELECT 1; END;
        `);
        return database;
      },
    },
  ];

  for (const fixtureCase of cases) {
    await t.test(fixtureCase.name, (child) => {
      const databasePath = temporaryDatabase(child);
      const database = fixtureCase.open(databasePath);
      assert.throws(
        () => adoptConfiguredPublicationConnection(database),
        (error: unknown) => error instanceof PublicationKernelError &&
          error.code === "CONNECTION_CONTRACT",
      );
      assert.equal(database.open, false, "a rejected transferred connection must close");
      assert.deepEqual(applicationTablesFromFile(databasePath), []);
    });
  }
});

test("adoption permits a materialized but empty TEMP schema", (t) => {
  const databasePath = temporaryDatabase(t);
  const database = openConfiguredPublicationDatabase(databasePath);
  database.exec("CREATE TEMP TABLE discarded_temp (value TEXT); DROP TABLE discarded_temp;");
  assert.deepEqual(
    database.prepare("SELECT name FROM temp.sqlite_schema").all(),
    [],
  );
  const connection = adoptConfiguredPublicationConnection(database);
  const { plan } = makeDemoPlan();

  assert.deepEqual(
    runAtomicPublication({
      connection,
      seed: DEMO_SEED_A,
      freshAttribution: DEMO_ATTRIBUTION,
      plan,
    }),
    { status: "PUBLISHED" },
  );
  assert.equal(database.open, false);
});

test("adoption rejects structural fakes without invoking their methods", () => {
  let closeCalled = false;
  const fake = {
    open: true,
    memory: false,
    readonly: false,
    inTransaction: false,
    pragma() {
      return "wal";
    },
    close() {
      closeCalled = true;
    },
  } as unknown as Database.Database;

  assert.throws(
    () => adoptConfiguredPublicationConnection(fake),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT",
  );
  assert.equal(closeCalled, false);
});

test("adoption keeps the connection-contract error primary when rejection cleanup also fails", (t) => {
  const databasePath = temporaryDatabase(t);
  const database = new Database(databasePath, { fileMustExist: true });
  const nativeClose = database.close.bind(database);
  const closeFailure = new Error("adoption rejection could not close");
  database.close = (() => {
    throw closeFailure;
  }) as typeof database.close;

  t.after(() => {
    if (database.open) nativeClose();
  });
  assert.throws(
    () => adoptConfiguredPublicationConnection(database),
    (error: unknown) => {
      if (!(error instanceof PublicationKernelError) ||
          error.code !== "CONNECTION_CONTRACT") {
        return false;
      }
      const failures = aggregateErrors(error.cause);
      assert.equal(failures.length, 2);
      assert.ok(failures[0] instanceof PublicationKernelError);
      assert.equal((failures[0] as PublicationKernelError).code, "CONNECTION_CONTRACT");
      assert.equal(failures[1], closeFailure);
      return true;
    },
  );
  assert.equal(database.open, true);
  nativeClose();
});

test("one raw Database cannot be adopted twice, while its first handle remains usable and one-shot", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  const { plan } = makeDemoPlan();

  assert.throws(
    () => adoptConfiguredPublicationConnection(fixture.database),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT",
  );
  assert.equal(fixture.database.open, true, "duplicate adoption must not close the first owner's connection");
  assert.deepEqual(
    runAtomicPublication({
      connection: fixture.connection,
      seed: DEMO_SEED_A,
      freshAttribution: DEMO_ATTRIBUTION,
      plan,
    }),
    { status: "PUBLISHED" },
  );
  assert.equal(fixture.database.open, false);

  assert.throws(
    () => runAtomicPublication({
      connection: fixture.connection,
      seed: DEMO_SEED_A,
      plan,
    }),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT",
  );
});

test("reentrant adoption cannot mint two handles for one Database", (t) => {
  const databasePath = temporaryDatabase(t);
  const database = openConfiguredPublicationDatabase(databasePath);
  const nativePragma = database.pragma.bind(database);
  let attemptedReentry = false;
  let reentryFailure: unknown;
  let reentrantHandle: ConfiguredPublicationConnection | undefined;
  database.pragma = ((...args: Parameters<typeof database.pragma>) => {
    if (!attemptedReentry) {
      attemptedReentry = true;
      try {
        reentrantHandle = adoptConfiguredPublicationConnection(database);
      } catch (error) {
        reentryFailure = error;
      }
    }
    return nativePragma(...args);
  }) as typeof database.pragma;

  const handle = adoptConfiguredPublicationConnection(database);
  assert.equal(attemptedReentry, true);
  assert.equal(reentrantHandle, undefined);
  assert.ok(reentryFailure instanceof PublicationKernelError);
  assert.equal(reentryFailure.code, "CONNECTION_CONTRACT");
  assert.match(reentryFailure.message, /being adopted/u);
  assert.equal(database.open, true);

  disposeConfiguredPublicationConnection(handle);
  assert.equal(database.open, false);
});

test("transparent Proxy wrappers cannot mint two handles for one Database", (t) => {
  const databasePath = temporaryDatabase(t);
  const database = openConfiguredPublicationDatabase(databasePath);
  const wrap = (): Database.Database => new Proxy(database, {
    get(target, property) {
      const value: unknown = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  const firstWrapper = wrap();
  const secondWrapper = wrap();

  assert.equal(firstWrapper instanceof Database, true);
  assert.equal(secondWrapper instanceof Database, true);
  const handle = adoptConfiguredPublicationConnection(firstWrapper);
  assert.throws(
    () => adoptConfiguredPublicationConnection(secondWrapper),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT" &&
      /being adopted or was already adopted/u.test(error.message),
  );
  assert.equal(database.open, true, "duplicate wrapper adoption must not close the first owner");

  disposeConfiguredPublicationConnection(handle);
  assert.equal(database.open, false);
});

test("an adopted-but-unused connection has an idempotent deterministic disposer", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  let closeAttempts = 0;
  const nativeClose = fixture.database.close.bind(fixture.database);
  fixture.database.close = (() => {
    closeAttempts += 1;
    return nativeClose();
  }) as typeof fixture.database.close;

  disposeConfiguredPublicationConnection(fixture.connection);
  disposeConfiguredPublicationConnection(fixture.connection);

  assert.equal(closeAttempts, 1);
  assert.equal(fixture.database.open, false);
});

test("finally-disposal after publication does not close the consumed handle twice", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  const { plan } = makeDemoPlan();
  let closeAttempts = 0;
  const nativeClose = fixture.database.close.bind(fixture.database);
  fixture.database.close = (() => {
    closeAttempts += 1;
    return nativeClose();
  }) as typeof fixture.database.close;

  try {
    assert.deepEqual(
      runAtomicPublication({
        connection: fixture.connection,
        seed: DEMO_SEED_A,
        freshAttribution: DEMO_ATTRIBUTION,
        plan,
      }),
      { status: "PUBLISHED" },
    );
  } finally {
    disposeConfiguredPublicationConnection(fixture.connection);
  }

  assert.equal(closeAttempts, 1);
  assert.equal(fixture.database.open, false);
});

test("the configured-connection disposer rejects a forged handle", () => {
  assert.throws(
    () => disposeConfiguredPublicationConnection(
      Object.freeze({}) as ConfiguredPublicationConnection,
    ),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT",
  );
});

test("unused-handle disposal reports one close failure without retrying", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  const nativeClose = fixture.database.close.bind(fixture.database);
  const closeFailure = new Error("unused connection close failed");
  let closeAttempts = 0;
  fixture.database.close = (() => {
    closeAttempts += 1;
    throw closeFailure;
  }) as typeof fixture.database.close;
  t.after(() => {
    if (fixture.database.open) nativeClose();
  });

  assert.throws(
    () => disposeConfiguredPublicationConnection(fixture.connection),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CLEANUP_FAILED" &&
      error.cause === closeFailure,
  );
  disposeConfiguredPublicationConnection(fixture.connection);
  assert.equal(closeAttempts, 1);
  assert.equal(fixture.database.open, true);
});

test("invalid plan validation consumes and closes the transferred connection before BEGIN", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  const { plan, calls } = makeDemoPlan({
    finalVerificationSql: ["PRAGMA optimize"],
  });

  assert.throws(
    () => runAtomicPublication({
      connection: fixture.connection,
      seed: DEMO_SEED_A,
      freshAttribution: DEMO_ATTRIBUTION,
      plan,
    }),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "SQL_POLICY_VIOLATION",
  );
  assert.equal(fixture.database.open, false);
  assert.deepEqual(calls.fragments, []);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("connection invariants are rechecked after adoption and immediately before BEGIN", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  fixture.database.pragma("recursive_triggers = OFF");
  const { plan } = makeDemoPlan();

  assert.throws(
    () => runAtomicPublication({
      connection: fixture.connection,
      seed: DEMO_SEED_A,
      freshAttribution: DEMO_ATTRIBUTION,
      plan,
    }),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT",
  );
  assert.equal(fixture.database.open, false);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("a structurally forged configured handle is rejected by identity before SQL", () => {
  const { plan } = makeDemoPlan();
  assert.throws(
    () => runAtomicPublication({
      connection: Object.freeze({}) as ConfiguredPublicationConnection,
      seed: DEMO_SEED_A,
      freshAttribution: DEMO_ATTRIBUTION,
      plan,
    }),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "CONNECTION_CONTRACT",
  );
});

test("publishes fragments in fixed order, retains one outer transaction, and permits nested savepoints", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan, calls } = makeDemoPlan();
  const observed: string[] = [];

  const result = publish(databasePath, plan, {
    at(point) {
      observed.push(point);
      if (point.startsWith("after-fragment:")) {
        assert.deepEqual(
          applicationTablesFromFile(databasePath),
          [],
          "a second connection must not see a fragment before outer COMMIT",
        );
      }
    },
  });

  assert.deepEqual(result, { status: "PUBLISHED" });
  assert.deepEqual(calls.fragments, ["demo-base", "demo-state"]);
  assert.deepEqual(applicationTablesFromFile(databasePath), EXPECTED_TABLES);
  assert.deepEqual(observed, [
    "after-begin-immediate",
    "after-fragment:demo-base",
    "after-fragment:demo-state",
    "after-fresh-seed",
    "after-registry-marker",
    "after-global-assertion",
    "after-final-marker",
    "before-commit",
    "after-commit-before-return",
  ]);
});

test("fragment descriptors are captured exactly once before BEGIN", (t) => {
  const databasePath = temporaryDatabase(t);
  const base = makeDemoPlan();
  const first = base.plan.fragments[0];
  assert.ok(first);
  let nameReads = 0;
  let installReads = 0;
  const unstableDescriptor = Object.defineProperties({}, {
    name: {
      enumerable: true,
      get() {
        nameReads += 1;
        return nameReads === 1 ? first.name : "invalid fragment name";
      },
    },
    install: {
      enumerable: true,
      get() {
        installReads += 1;
        return first.install;
      },
    },
  }) as PublicationFragment;
  const plan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    ...base.plan,
    fragments: [unstableDescriptor, base.plan.fragments[1]!],
  };

  assert.deepEqual(publish(databasePath, plan), { status: "PUBLISHED" });
  assert.equal(nameReads, 1);
  assert.equal(installReads, 1);
});

test("the complete plan, seed, and attribution are captured once before BEGIN", (t) => {
  const databasePath = temporaryDatabase(t);
  const fixture = configuredConnection(databasePath);
  const base = makeDemoPlan();
  const callbackNames = Object.freeze([
    "classifyLocked",
    "assertExactComplete",
    "writeFreshSeed",
    "writeRegistryMarker",
    "assertBeforeFinalMarker",
    "writeFinalMarker",
    "assertFinalComplete",
  ] as const);
  const callbackReads = new Map<string, number>();
  const sourcePlan: Record<string, unknown> = {
    fragments: base.plan.fragments,
    finalVerificationSql: base.plan.finalVerificationSql,
  };
  for (const name of callbackNames) {
    Object.defineProperty(sourcePlan, name, {
      enumerable: true,
      get() {
        callbackReads.set(name, (callbackReads.get(name) ?? 0) + 1);
        return base.plan[name];
      },
    });
  }

  let seedReads = 0;
  let attributionReads = 0;
  const inputSource: Record<string, unknown> = {
    connection: fixture.connection,
    plan: sourcePlan,
  };
  Object.defineProperties(inputSource, {
    seed: {
      enumerable: true,
      get() {
        seedReads += 1;
        return DEMO_SEED_A;
      },
    },
    freshAttribution: {
      enumerable: true,
      get() {
        attributionReads += 1;
        return DEMO_ATTRIBUTION;
      },
    },
  });

  assert.deepEqual(
    runAtomicPublicationWithUnsafeTestHooks(
      inputSource as unknown as AtomicPublicationInput<DemoSeed, DemoAttribution>,
      {
        at(point) {
          if (point !== "after-begin-immediate") return;
          assert.equal(seedReads, 1);
          assert.equal(attributionReads, 1);
          assert.deepEqual(
            callbackNames.map((name) => callbackReads.get(name)),
            callbackNames.map(() => 1),
          );
        },
      },
    ),
    { status: "PUBLISHED" },
  );
  assert.equal(seedReads, 1);
  assert.equal(attributionReads, 1);
  assert.deepEqual(
    callbackNames.map((name) => callbackReads.get(name)),
    callbackNames.map(() => 1),
  );
});

test("a callback cannot replace the BEGIN-time final-marker plan", (t) => {
  const databasePath = temporaryDatabase(t);
  const base = makeDemoPlan();
  let originalFinalCalled = false;
  let replacementFinalCalled = false;
  let selectedFinalMarker: AtomicPublicationPlan<DemoSeed, DemoAttribution>["writeFinalMarker"] =
    (sql) => {
      originalFinalCalled = true;
      base.plan.writeFinalMarker(sql);
    };
  const sourcePlan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    ...base.plan,
    writeRegistryMarker(sql) {
      base.plan.writeRegistryMarker(sql);
      selectedFinalMarker = (marker) => {
        replacementFinalCalled = true;
        base.plan.writeFinalMarker(marker);
      };
    },
    get writeFinalMarker() {
      return selectedFinalMarker;
    },
  };

  assert.deepEqual(publish(databasePath, sourcePlan), { status: "PUBLISHED" });
  assert.equal(originalFinalCalled, true);
  assert.equal(replacementFinalCalled, false);
});

test("the locked classifier state is normalized from one kind read", (t) => {
  const databasePath = temporaryDatabase(t);
  const base = makeDemoPlan();
  let kindReads = 0;
  const plan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    ...base.plan,
    classifyLocked() {
      return Object.defineProperty({}, "kind", {
        enumerable: true,
        get() {
          kindReads += 1;
          return kindReads <= 3 ? "EMPTY" : "COMPLETE";
        },
      }) as LockedPublicationState;
    },
  };

  assert.deepEqual(publish(databasePath, plan), { status: "PUBLISHED" });
  assert.equal(kindReads, 1);
});

test("fragment facade rejects outer transaction, direct savepoint, journal, attachment, and VACUUM SQL", async (t) => {
  const forbidden = [
    "BEGIN",
    "COMMIT",
    "END",
    "ROLLBACK",
    "SAVEPOINT rogue",
    "RELEASE rogue",
    "PRAGMA journal_mode = WAL",
    "PRAGMA synchronous(FULL)",
    "VACUUM",
    "ATTACH ':memory:' AS auxiliary",
    "DETACH auxiliary",
    "/* leading comment */ COMMIT",
  ] as const;

  for (const statement of forbidden) {
    await t.test(statement, (child) => {
      const databasePath = temporaryDatabase(child);
      const { plan, calls } = makeDemoPlan({
        fragmentOverride(name, sql) {
          if (name === "demo-base") sql.execute(statement);
        },
      });
      assert.throws(
        () => publish(databasePath, plan),
        (error: unknown) => error instanceof PublicationKernelError &&
          error.code === "SQL_POLICY_VIOLATION",
      );
      assert.deepEqual(applicationTablesFromFile(databasePath), []);
    });
  }
});

test("publication rejects every TEMP-schema creation spelling before it can shadow main", async (t) => {
  const cases = Object.freeze([
    {
      name: "CREATE TEMP TABLE",
      statements: ["CREATE TEMP TABLE shadow_table (value TEXT)"],
    },
    {
      name: "qualified TEMP table",
      statements: ["CREATE TABLE temp.shadow_table (value TEXT)"],
    },
    {
      name: "quoted qualified TEMP table",
      statements: ['CREATE TABLE "temp".shadow_table (value TEXT)'],
    },
    {
      name: "qualified TEMP trigger",
      statements: [
        "CREATE TABLE shadow_target (value TEXT)",
        `CREATE TRIGGER temp.shadow_trigger
         AFTER INSERT ON main.shadow_target
         BEGIN SELECT 1; END`,
      ],
    },
  ]);

  for (const candidate of cases) {
    await t.test(candidate.name, (child) => {
      const databasePath = temporaryDatabase(child);
      const { plan } = makeDemoPlan({
        fragmentOverride(name, sql) {
          if (name !== "demo-base") return;
          for (const statement of candidate.statements) sql.execute(statement);
        },
      });

      assert.throws(
        () => publish(databasePath, plan),
        (error: unknown) => error instanceof PublicationKernelError &&
          error.code === "SQL_POLICY_VIOLATION",
      );
      assert.deepEqual(applicationTablesFromFile(databasePath), []);
    });
  }
});

test("publication rejects an async fragment before it can escape the synchronous transaction", (t) => {
  const databasePath = temporaryDatabase(t);
  const base = makeDemoPlan();
  const asyncInstall = async (): Promise<void> => {};
  const plan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    ...base.plan,
    fragments: [{
      name: "async-demo",
      install: asyncInstall,
    }],
  };

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "INVALID_PLAN" &&
      /must be synchronous/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("every pre-COMMIT fault window rolls back all demo schema, seed, and markers", async (t) => {
  const faultPoints = [
    "after-begin-immediate",
    "after-fragment:demo-base",
    "after-fragment:demo-state",
    "after-fresh-seed",
    "after-registry-marker",
    "after-global-assertion",
    "after-final-marker",
    "before-commit",
  ] as const satisfies readonly PublicationFaultPoint[];

  for (const faultPoint of faultPoints) {
    await t.test(faultPoint, (child) => {
      const databasePath = temporaryDatabase(child);
      const { plan } = makeDemoPlan();
      const fault = new Error(`injected ${faultPoint}`);
      assert.throws(
        () => publish(databasePath, plan, {
          at(point) {
            if (point === faultPoint) throw fault;
          },
        }),
        (error: unknown) => error === fault,
      );
      assert.deepEqual(applicationTablesFromFile(databasePath), []);
    });
  }
});

test("marker writers are one-shot and omission or reuse rolls back", async (t) => {
  const cases: readonly DemoPlanOptions[] = [
    {
      registryMarkerOverride() {
        // Deliberately omit the marker write.
      },
    },
    {
      registryMarkerOverride(sql) {
        sql.execute(
          "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
          ["demo-registry", 1],
        );
        sql.execute(
          "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
          ["demo-registry-extra", 1],
        );
      },
    },
    {
      finalMarkerOverride(sql) {
        sql.execute(
          "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
          ["demo-authority", 2],
        );
        sql.execute(
          "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
          ["demo-authority-extra", 2],
        );
      },
    },
  ];

  for (const [index, options] of cases.entries()) {
    await t.test(`one-shot case ${index + 1}`, (child) => {
      const databasePath = temporaryDatabase(child);
      const { plan } = makeDemoPlan(options);
      assert.throws(
        () => publish(databasePath, plan),
        (error: unknown) => error instanceof PublicationKernelError &&
          (error.code === "INVALID_PLAN" || error.code === "SQL_POLICY_VIOLATION"),
      );
      assert.deepEqual(applicationTablesFromFile(databasePath), []);
    });
  }
});

test("a caught failed marker statement does not consume the one-shot write", (t) => {
  const databasePath = temporaryDatabase(t);
  const base = makeDemoPlan({
    registryMarkerOverride(sql) {
      assert.throws(
        () => sql.execute("INSERT INTO absent_marker_table(value) VALUES (1)"),
        /absent_marker_table/u,
      );
    },
    finalVerificationSql: ["SELECT 1 AS ok"],
    finalAssertionOverride(read) {
      assert.deepEqual(read.queryOne("SELECT 1 AS ok"), { ok: 1 });
    },
  });
  const plan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    ...base.plan,
    assertBeforeFinalMarker() {
      // Deliberately weak negative-control plan: the kernel itself must reject
      // the unsuccessful one-shot marker instead of inheriting plan quality.
    },
  };

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "INVALID_PLAN" &&
      /did not consume/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("reentrant marker bindings cannot execute the one-shot capability twice", (t) => {
  const databasePath = temporaryDatabase(t);
  let reentrantFailure: unknown;
  const { plan } = makeDemoPlan({
    registryMarkerOverride(sql) {
      const bindings: Array<string | number> = ["placeholder", 1];
      Object.defineProperty(bindings, 0, {
        configurable: true,
        enumerable: true,
        get() {
          try {
            sql.execute(
              "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
              ["reentrant-marker", 1],
            );
          } catch (error) {
            reentrantFailure = error;
          }
          return "demo-registry";
        },
      });
      sql.execute(
        "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
        bindings as PublicationBindings,
      );
    },
  });

  assert.deepEqual(publish(databasePath, plan), { status: "PUBLISHED" });
  assert.ok(reentrantFailure instanceof PublicationKernelError);
  assert.equal(reentrantFailure.code, "SQL_POLICY_VIOLATION");
  assert.match(reentrantFailure.message, /in flight/u);
  assert.deepEqual(logicalSnapshot(databasePath), {
    tables: EXPECTED_TABLES,
    markers: [
      { component: "demo-authority", version: 2 },
      { component: "demo-registry", version: 1 },
    ],
    seed: [{
      seed_key: "singleton",
      seed_value: DEMO_SEED_A.value,
      seed_digest: DEMO_SEED_A.digest,
    }],
    fragments: [
      { ordinal: 1, fragment_name: "demo-base" },
      { ordinal: 2, fragment_name: "demo-state" },
    ],
  });
});

test("a dispatched marker stays consumed when a post-write invariant check fails", (t) => {
  const databasePath = temporaryDatabase(t);
  const postWriteFailure = new Error("injected post-marker namespace inspection failure");
  let markerPreparations = 0;
  let failNextNamespaceInspection = false;
  let observedPostWriteFailure: unknown;
  let retryFailure: unknown;
  const { plan } = makeDemoPlan({
    registryMarkerOverride(sql) {
      try {
        sql.execute(
          "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
          ["demo-registry", 1],
        );
      } catch (error) {
        observedPostWriteFailure = error;
      }
      try {
        sql.execute(
          "INSERT OR IGNORE INTO demo_markers(component, version) VALUES (?, ?)",
          ["demo-registry", 1],
        );
      } catch (error) {
        retryFailure = error;
      }
    },
  });

  assert.deepEqual(
    publish(databasePath, plan, {
      mutateDatabase(database) {
        const nativePrepare = database.prepare.bind(database);
        database.prepare = ((sql: string) => {
          if (failNextNamespaceInspection && /FROM\s+temp\.sqlite_schema/iu.test(sql)) {
            failNextNamespaceInspection = false;
            throw postWriteFailure;
          }
          const statement = nativePrepare(sql);
          if (/INSERT(?:\s+OR\s+IGNORE)?\s+INTO\s+demo_markers/iu.test(sql)) {
            markerPreparations += 1;
            if (markerPreparations === 1) failNextNamespaceInspection = true;
          }
          return statement;
        }) as typeof database.prepare;
      },
    }),
    { status: "PUBLISHED" },
  );
  assert.equal(observedPostWriteFailure, postWriteFailure);
  assert.ok(retryFailure instanceof PublicationKernelError);
  assert.equal(retryFailure.code, "SQL_POLICY_VIOLATION");
  assert.match(retryFailure.message, /already consumed/u);
  assert.equal(markerPreparations, 2, "only the registry and final marker statements may prepare");
});

test("then getters run only after the callback SQL capability is revoked", (t) => {
  const databasePath = temporaryDatabase(t);
  let escapedFailure: unknown;
  const base = makeDemoPlan();
  const plan: AtomicPublicationPlan<DemoSeed, DemoAttribution> = {
    ...base.plan,
    writeFinalMarker(sql) {
      return Object.defineProperty({}, "then", {
        get() {
          try {
            sql.execute(
              "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
              ["demo-authority", 2],
            );
          } catch (error) {
            escapedFailure = error;
          }
          return undefined;
        },
      });
    },
  };

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "INVALID_PLAN" &&
      /did not consume/u.test(error.message),
  );
  assert.ok(escapedFailure instanceof PublicationKernelError);
  assert.equal(escapedFailure.code, "SQL_POLICY_VIOLATION");
  assert.match(escapedFailure.message, /escaped its callback scope/u);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("final marker seals all earlier write capabilities", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan({
    finalAssertionOverride(read, seed, escapedMutation) {
      assert.ok(escapedMutation);
      assert.throws(
        () => escapedMutation.execute(
          "UPDATE demo_seed SET seed_value = 'escaped' WHERE seed_key = 'singleton'",
        ),
        /escaped its callback scope/,
      );
      assertExactRows(read, seed);
    },
  });

  assert.deepEqual(publish(databasePath, plan), { status: "PUBLISHED" });
  assert.deepEqual(
    (logicalSnapshot(databasePath) as { seed: readonly unknown[] }).seed,
    [{ seed_key: "singleton", seed_value: "alpha", seed_digest: "demo-digest-alpha" }],
  );
});

test("runtime-private facades expose no Engine through mutation, savepoint, marker, or sealed-read capabilities", (t) => {
  const databasePath = temporaryDatabase(t);
  let nestedMutation: PublicationMutationSql | undefined;
  let markerWrite: PublicationSingleWriteSql | undefined;
  let sealedRead: PublicationReadSql | undefined;
  const { plan } = makeDemoPlan({
    nestedMutationObserver(sql) {
      nestedMutation = sql;
      assertNoEngineCapability(sql as object);
    },
    registryMarkerOverride(sql) {
      markerWrite = sql;
      assertNoEngineCapability(sql as object);
      sql.execute(
        "INSERT INTO demo_markers(component, version) VALUES (?, ?)",
        ["demo-registry", 1],
      );
    },
    finalAssertionOverride(read, seed, escapedMutation) {
      sealedRead = read;
      assert.ok(escapedMutation);
      assertNoEngineCapability(escapedMutation as object);
      assertNoEngineCapability(read as object);
      assert.throws(
        () => (Reflect.get(escapedMutation as object, "engine") as { commit(): void }).commit(),
        TypeError,
      );
      assert.throws(
        () => (Reflect.get(read as object, "executeScopedWrite") as (
          sql: string,
          bindings: readonly unknown[],
        ) => void).call(
          read,
          "UPDATE demo_seed SET seed_value = 'prototype-escaped'",
          [],
        ),
        TypeError,
      );
      assertExactRows(read, seed);
    },
  });

  assert.deepEqual(publish(databasePath, plan), { status: "PUBLISHED" });
  const escapedNestedMutation = nestedMutation;
  const escapedMarkerWrite = markerWrite;
  const escapedSealedRead = sealedRead;
  assert.ok(escapedNestedMutation);
  assert.ok(escapedMarkerWrite);
  assert.ok(escapedSealedRead);
  assert.throws(
    () => escapedNestedMutation.execute("DELETE FROM demo_seed"),
    /escaped its callback scope/u,
  );
  assert.throws(
    () => escapedMarkerWrite.execute("DELETE FROM demo_seed"),
    /escaped its callback scope/u,
  );
  assert.throws(
    () => escapedSealedRead.queryAll("SELECT 1 AS escaped"),
    /escaped its callback scope/u,
  );
  assert.deepEqual(
    (logicalSnapshot(databasePath) as { seed: readonly unknown[] }).seed,
    [{ seed_key: "singleton", seed_value: "alpha", seed_digest: "demo-digest-alpha" }],
  );
});

test("callback shadow properties cannot suppress facade deactivation across repeated fragment phases", (t) => {
  const databasePath = temporaryDatabase(t);
  let escaped: PublicationMutationSql | undefined;
  const { plan } = makeDemoPlan({
    fragmentOverride(name, sql) {
      if (name === "demo-base") {
        escaped = sql;
        Object.defineProperty(sql, "deactivate", {
          configurable: true,
          value() {
            // The kernel must not dispatch lifecycle control through this property.
          },
        });
        sql.execute("CREATE TABLE demo_fragment_log(ordinal INTEGER PRIMARY KEY) STRICT");
        return;
      }
      assert.ok(escaped);
      escaped.execute("CREATE TABLE escaped_fragment_write(value TEXT) STRICT");
    },
  });

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "SQL_POLICY_VIOLATION" &&
      /escaped its callback scope/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("callback shadow properties cannot fake marker consumption or frozen-inventory completion", async (t) => {
  await t.test("single-write marker", (child) => {
    const databasePath = temporaryDatabase(child);
    const { plan } = makeDemoPlan({
      registryMarkerOverride(sql) {
        Object.defineProperty(sql, "finish", {
          configurable: true,
          value() {
            // The kernel must not dispatch completion through this property.
          },
        });
      },
    });
    assert.throws(
      () => publish(databasePath, plan),
      (error: unknown) => error instanceof PublicationKernelError &&
        error.code === "INVALID_PLAN" &&
        /did not consume/u.test(error.message),
    );
    assert.deepEqual(applicationTablesFromFile(databasePath), []);
  });

  await t.test("frozen read inventory", (child) => {
    const databasePath = temporaryDatabase(child);
    const { plan } = makeDemoPlan({
      finalVerificationSql: [
        ...DEFAULT_FINAL_VERIFICATION_SQL,
        "SELECT 1 AS deliberately_unconsumed",
      ],
      finalAssertionOverride(read, seed) {
        assertExactRows(read, seed);
        Object.defineProperty(read, "finish", {
          configurable: true,
          value() {
            // The kernel must use its module-private cursor state instead.
          },
        });
      },
    });
    assert.throws(
      () => publish(databasePath, plan),
      (error: unknown) => error instanceof PublicationKernelError &&
        error.code === "INVALID_PLAN" &&
        /consumed 3 of 4/u.test(error.message),
    );
    assert.deepEqual(applicationTablesFromFile(databasePath), []);
  });
});

test("sealed reads prove sqlite3_stmt_readonly before executing a statement", (t) => {
  const databasePath = temporaryDatabase(t);
  const readonlyFalseWithAllowedKeyword =
    "WITH source(value) AS (SELECT 'forbidden-returning') " +
    "INSERT INTO demo_markers(component, version) " +
    "SELECT value, 3 FROM source RETURNING component";
  const { plan } = makeDemoPlan({
    finalVerificationSql: [readonlyFalseWithAllowedKeyword],
    finalAssertionOverride(read) {
      read.queryAll(readonlyFalseWithAllowedKeyword);
    },
  });

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "SQL_POLICY_VIOLATION" &&
      /sqlite3_stmt_readonly = true/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("sealed verification rejects readonly-but-connection-mutating and non-SELECT SQL", async (t) => {
  const probe = new Database(":memory:");
  try {
    assert.equal(
      probe.prepare("PRAGMA optimize").readonly,
      true,
      "the negative control must really be sqlite3_stmt_readonly=true",
    );
  } finally {
    probe.close();
  }

  const forbidden = [
    "PRAGMA optimize",
    "PRAGMA foreign_keys = OFF",
    "ATTACH ':memory:' AS auxiliary",
    "DETACH auxiliary",
    "BEGIN",
    "COMMIT",
    "ROLLBACK",
    "EXPLAIN SELECT 1",
  ] as const;

  for (const statement of forbidden) {
    await t.test(statement, (child) => {
      const databasePath = temporaryDatabase(child);
      const { plan, calls } = makeDemoPlan({
        finalVerificationSql: [statement],
        finalAssertionOverride(read) {
          read.queryAll(statement);
        },
      });
      assert.throws(
        () => publish(databasePath, plan),
        (error: unknown) => error instanceof PublicationKernelError &&
          error.code === "SQL_POLICY_VIOLATION",
      );
      assert.deepEqual(
        applicationTablesFromFile(databasePath),
        [],
        "a forbidden sealed statement must roll back the final marker and all prior work",
      );
      assert.deepEqual(
        calls.fragments,
        [],
        "invalid frozen verification SQL must be rejected before BEGIN and DDL",
      );
    });
  }
});

test("sealed verification consumes its frozen SQL inventory exactly once and in order", async (t) => {
  const cases: readonly DemoPlanOptions[] = [
    {
      finalVerificationSql: [FINAL_MARKERS_SQL, FINAL_SEED_SQL, FINAL_FRAGMENTS_SQL],
    },
    {
      finalVerificationSql: [
        FINAL_SEED_SQL,
        FINAL_MARKERS_SQL,
        FINAL_FRAGMENTS_SQL,
        "SELECT 1 AS unused",
      ],
    },
  ];

  for (const [index, options] of cases.entries()) {
    await t.test(`inventory misuse ${index + 1}`, (child) => {
      const databasePath = temporaryDatabase(child);
      const { plan } = makeDemoPlan(options);
      assert.throws(
        () => publish(databasePath, plan),
        (error: unknown) => error instanceof PublicationKernelError &&
          (error.code === "SQL_POLICY_VIOLATION" || error.code === "INVALID_PLAN"),
      );
      assert.deepEqual(applicationTablesFromFile(databasePath), []);
    });
  }
});

test("a caught preparation or execution failure does not consume a frozen verification entry", (t) => {
  const databasePath = temporaryDatabase(t);
  const failingVerification = "SELECT absent_column FROM demo_seed";
  const { plan } = makeDemoPlan({
    finalVerificationSql: [
      failingVerification,
      ...DEFAULT_FINAL_VERIFICATION_SQL,
    ],
    finalAssertionOverride(read, seed) {
      assert.throws(() => read.queryAll(failingVerification), /absent_column/u);
      assertExactRows(read, seed);
    },
  });

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "SQL_POLICY_VIOLATION" &&
      /absent from or out of order/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("reentrant binding access cannot execute one frozen statement twice and skip the next", (t) => {
  const databasePath = temporaryDatabase(t);
  const firstSql = "SELECT ? AS value";
  const secondSql = "SELECT 2 AS value";
  const { plan } = makeDemoPlan({
    finalVerificationSql: [firstSql, secondSql],
    finalAssertionOverride(read) {
      const bindings: unknown[] = [];
      Object.defineProperty(bindings, 0, {
        enumerable: true,
        get() {
          read.queryOne(firstSql, [1]);
          return 1;
        },
      });
      try {
        read.queryOne(firstSql, bindings as PublicationBindings);
      } catch {
        // A malicious verifier could swallow the reentrancy error; the private
        // cursor must still prove that neither inventory entry completed.
      }
    },
  });

  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "INVALID_PLAN" &&
      /consumed 0 of 2/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("exact completed reopen performs zero publication writes and ignores fresh attribution", (t) => {
  const databasePath = temporaryDatabase(t);
  const first = makeDemoPlan();
  assert.deepEqual(publish(databasePath, first.plan), { status: "PUBLISHED" });
  const before = logicalSnapshot(databasePath);

  const reopen = makeDemoPlan();
  const reopenConnection = configuredConnection(databasePath);
  const result = runAtomicPublication({
    connection: reopenConnection.connection,
    seed: DEMO_SEED_A,
    plan: reopen.plan,
    // Completed reopen deliberately supplies no fresh attribution.
  });

  assert.deepEqual(result, { status: "EXACT_COMPLETE" });
  assert.deepEqual(reopen.calls, {
    fragments: [],
    seedWrites: 0,
    registryMarkerWrites: 0,
    finalMarkerWrites: 0,
    completeAssertions: 1,
  });
  assert.deepEqual(logicalSnapshot(databasePath), before);
});

test("completed reopen rejects a mismatched semantic seed without mutation", (t) => {
  const databasePath = temporaryDatabase(t);
  const first = makeDemoPlan();
  publish(databasePath, first.plan);
  const before = logicalSnapshot(databasePath);

  const mismatch = makeDemoPlan();
  assert.throws(
    () => publish(databasePath, mismatch.plan, {
      seed: DEMO_SEED_B,
    }),
    (error: unknown) => error instanceof PublicationRejectedError &&
      /seed does not match/u.test(error.message),
  );
  assert.deepEqual(mismatch.calls.fragments, []);
  assert.equal(mismatch.calls.seedWrites, 0);
  assert.deepEqual(logicalSnapshot(databasePath), before);
});

test("under-lock partial state is REJECT and receives no repair", (t) => {
  const databasePath = temporaryDatabase(t);
  const database = openConfiguredPublicationDatabase(databasePath);
  database.exec("CREATE TABLE unexpected_demo(value TEXT) STRICT");
  database.close();
  const before = applicationTablesFromFile(databasePath);

  const { plan } = makeDemoPlan();
  assert.throws(
    () => publish(databasePath, plan),
    (error: unknown) => error instanceof PublicationRejectedError &&
      /partial or unexpected/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), before);
});

test("fresh EMPTY publication requires attribution", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const fixture = configuredConnection(databasePath);
  assert.throws(
    () => runAtomicPublication({
      connection: fixture.connection,
      seed: DEMO_SEED_A,
      plan,
    }),
    (error: unknown) => error instanceof PublicationRejectedError &&
      /requires explicit creation attribution/u.test(error.message),
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("a fault after successful COMMIT is a lost response and exact reopen succeeds", (t) => {
  const databasePath = temporaryDatabase(t);
  const first = makeDemoPlan();
  const lost = new Error("response channel disappeared");

  assert.throws(
    () => publish(databasePath, first.plan, {
      at(point) {
        if (point === "after-commit-before-return") throw lost;
      },
    }),
    (error: unknown) => error instanceof PublicationResponseLostError && error.cause === lost,
  );

  const reopen = makeDemoPlan();
  assert.deepEqual(
    publish(databasePath, reopen.plan),
    { status: "EXACT_COMPLETE" },
  );
});

test("a failure after COMMIT returned is classified as a lost response", (t) => {
  const databasePath = temporaryDatabase(t);
  const first = makeDemoPlan();
  const transportFailure = new Error("connection failed at COMMIT boundary");

  assert.throws(
    () => publish(databasePath, first.plan, {
      attemptCommit(commit) {
        commit();
        throw transportFailure;
      },
    }),
    (error: unknown) => error instanceof PublicationResponseLostError &&
      error.cause === transportFailure,
  );

  const reopen = makeDemoPlan();
  assert.deepEqual(
    publish(databasePath, reopen.plan),
    { status: "EXACT_COMPLETE" },
  );
});

test("a COMMIT seam failure before calling COMMIT is a known rollback", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const failure = new Error("failed before COMMIT reached SQLite");

  assert.throws(
    () => publish(databasePath, plan, {
      attemptCommit() {
        throw failure;
      },
    }),
    (error: unknown) => error === failure,
  );
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("a transaction that disappears before COMMIT is not mislabeled as an unknown COMMIT", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const failure = new Error("SQLite automatically rolled back before COMMIT");
  let transferred: Database.Database | undefined;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
      },
      at(point) {
        if (point !== "before-commit") return;
        assert.ok(transferred);
        transferred.exec("ROLLBACK");
        throw failure;
      },
    }),
    (error: unknown) => error === failure,
  );
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("a missing outer transaction fails before the native COMMIT dispatch boundary", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  let transferred: Database.Database | undefined;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
      },
      at(point) {
        if (point === "before-commit") {
          assert.ok(transferred);
          transferred.exec("ROLLBACK");
        }
      },
    }),
    (error: unknown) => error instanceof PublicationKernelError &&
      !(error instanceof PublicationCommitOutcomeUnknownError) &&
      error.code === "TRANSACTION_INVARIANT" &&
      /before COMMIT/u.test(error.message),
  );
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("a driver failure before native COMMIT is a known rollback with the original error", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const failure = new Error("native COMMIT was never called");
  let transferred: Database.Database | undefined;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        const nativeExec = database.exec.bind(database);
        database.exec = ((sql: string) => {
          if (normalizedControlStatement(sql) === "COMMIT") throw failure;
          return nativeExec(sql);
        }) as typeof database.exec;
      },
    }),
    (error: unknown) => error === failure,
  );
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("native COMMIT followed by a driver throw is outcome-unknown and exact reopen classifies completion", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const failure = new Error("driver failed after native COMMIT");
  let transferred: Database.Database | undefined;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        const nativeExec = database.exec.bind(database);
        database.exec = ((sql: string) => {
          const result = nativeExec(sql);
          if (normalizedControlStatement(sql) === "COMMIT") throw failure;
          return result;
        }) as typeof database.exec;
      },
    }),
    (error: unknown) => error instanceof PublicationCommitOutcomeUnknownError &&
      error.cause === failure,
  );
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  const reopen = makeDemoPlan();
  assert.deepEqual(publish(databasePath, reopen.plan), { status: "EXACT_COMPLETE" });
});

test("a second COMMIT call after the first returned is response-lost, never outcome-unknown", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();

  assert.throws(
    () => publish(databasePath, plan, {
      attemptCommit(commit) {
        commit();
        commit();
      },
    }),
    (error: unknown) => error instanceof PublicationResponseLostError &&
      error.cause instanceof PublicationKernelError &&
      error.cause.code === "TRANSACTION_INVARIANT",
  );
  const reopen = makeDemoPlan();
  assert.deepEqual(publish(databasePath, reopen.plan), { status: "EXACT_COMPLETE" });
});

test("the test-only COMMIT capability is deactivated after its synchronous scope", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  let escapedCommit: (() => void) | undefined;

  assert.deepEqual(
    publish(databasePath, plan, {
      attemptCommit(commit) {
        escapedCommit = commit;
        commit();
      },
    }),
    { status: "PUBLISHED" },
  );
  const inactiveCommit = escapedCommit;
  assert.ok(inactiveCommit);
  assert.throws(
    () => inactiveCommit(),
    (error: unknown) => error instanceof PublicationKernelError &&
      error.code === "TRANSACTION_INVARIANT" &&
      /escaped its callback scope/u.test(error.message),
  );
});

test("pre-COMMIT rollback failure preserves the primary error and reports cleanup failure", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const primary = new Error("publication failed before COMMIT");
  const rollbackFailure = new Error("ROLLBACK failed");
  let transferred: Database.Database | undefined;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        const nativeExec = database.exec.bind(database);
        database.exec = ((sql: string) => {
          if (normalizedControlStatement(sql) === "ROLLBACK") {
            throw rollbackFailure;
          }
          return nativeExec(sql);
        }) as typeof database.exec;
      },
      at(point) {
        if (point === "before-commit") throw primary;
      },
    }),
    (error: unknown) => {
      if (!(error instanceof PublicationKernelError) || error.code !== "CLEANUP_FAILED") {
        return false;
      }
      assert.deepEqual(aggregateErrors(error.cause), [primary, rollbackFailure]);
      return true;
    },
  );
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("pre-COMMIT close failure cannot mask the primary error", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const primary = new Error("publication failed before COMMIT");
  const closeFailure = new Error("close failed before native close");
  let transferred: Database.Database | undefined;
  let nativeClose: (() => Database.Database) | undefined;

  t.after(() => {
    if (transferred?.open) nativeClose?.();
  });
  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        nativeClose = database.close.bind(database);
        database.close = (() => {
          throw closeFailure;
        }) as typeof database.close;
      },
      at(point) {
        if (point === "before-commit") throw primary;
      },
    }),
    (error: unknown) => {
      if (!(error instanceof PublicationKernelError) || error.code !== "CLEANUP_FAILED") {
        return false;
      }
      assert.deepEqual(aggregateErrors(error.cause), [primary, closeFailure]);
      return true;
    },
  );
  assert.ok(transferred);
  assert.equal(transferred.open, true);
  nativeClose?.();
  assert.deepEqual(applicationTablesFromFile(databasePath), []);
});

test("known COMMIT plus close-before-native failure remains response-lost", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const closeFailure = new Error("close never reached native driver");
  let transferred: Database.Database | undefined;
  let nativeClose: (() => Database.Database) | undefined;
  let closeAttempts = 0;

  t.after(() => {
    if (transferred?.open) nativeClose?.();
  });
  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        nativeClose = database.close.bind(database);
        database.close = (() => {
          closeAttempts += 1;
          throw closeFailure;
        }) as typeof database.close;
      },
    }),
    (error: unknown) => error instanceof PublicationResponseLostError &&
      error.cause === closeFailure,
  );
  assert.equal(closeAttempts, 1, "the kernel must never retry close after a known COMMIT");
  assert.ok(transferred);
  assert.equal(transferred.open, true);
  nativeClose?.();
  const reopen = makeDemoPlan();
  assert.deepEqual(publish(databasePath, reopen.plan), { status: "EXACT_COMPLETE" });
});

test("known COMMIT plus close-after-native failure remains response-lost", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const closeFailure = new Error("close response failed after native close");
  let transferred: Database.Database | undefined;
  let closeAttempts = 0;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        const nativeClose = database.close.bind(database);
        database.close = (() => {
          closeAttempts += 1;
          nativeClose();
          throw closeFailure;
        }) as typeof database.close;
      },
    }),
    (error: unknown) => error instanceof PublicationResponseLostError &&
      error.cause === closeFailure,
  );
  assert.equal(closeAttempts, 1, "the kernel must never retry close after a known COMMIT");
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  const reopen = makeDemoPlan();
  assert.deepEqual(publish(databasePath, reopen.plan), { status: "EXACT_COMPLETE" });
});

test("post-COMMIT hook and close failures are each reported exactly once", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const hookFailure = new Error("response hook failed after COMMIT");
  const closeFailure = new Error("close failed after committed response hook");
  let transferred: Database.Database | undefined;
  let nativeClose: (() => Database.Database) | undefined;
  let closeAttempts = 0;

  t.after(() => {
    if (transferred?.open) nativeClose?.();
  });
  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        nativeClose = database.close.bind(database);
        database.close = (() => {
          closeAttempts += 1;
          throw closeFailure;
        }) as typeof database.close;
      },
      at(point) {
        if (point === "after-commit-before-return") throw hookFailure;
      },
    }),
    (error: unknown) => {
      if (!(error instanceof PublicationResponseLostError)) return false;
      assert.deepEqual(aggregateErrors(error.cause), [hookFailure, closeFailure]);
      return true;
    },
  );
  assert.equal(closeAttempts, 1);
  nativeClose?.();
  const reopen = makeDemoPlan();
  assert.deepEqual(publish(databasePath, reopen.plan), { status: "EXACT_COMPLETE" });
});

test("outcome-unknown remains primary when connection close also fails", (t) => {
  const databasePath = temporaryDatabase(t);
  const { plan } = makeDemoPlan();
  const commitFailure = new Error("driver failed after native COMMIT");
  const closeFailure = new Error("close response failed after native close");
  let transferred: Database.Database | undefined;
  let closeAttempts = 0;

  assert.throws(
    () => publish(databasePath, plan, {
      mutateDatabase(database) {
        transferred = database;
        const nativeExec = database.exec.bind(database);
        database.exec = ((sql: string) => {
          const result = nativeExec(sql);
          if (normalizedControlStatement(sql) === "COMMIT") throw commitFailure;
          return result;
        }) as typeof database.exec;
        const nativeClose = database.close.bind(database);
        database.close = (() => {
          closeAttempts += 1;
          nativeClose();
          throw closeFailure;
        }) as typeof database.close;
      },
    }),
    (error: unknown) => {
      if (!(error instanceof PublicationCommitOutcomeUnknownError)) return false;
      assert.deepEqual(aggregateErrors(error.cause), [commitFailure, closeFailure]);
      return true;
    },
  );
  assert.equal(closeAttempts, 1);
  assert.ok(transferred);
  assert.equal(transferred.open, false);
  const reopen = makeDemoPlan();
  assert.deepEqual(publish(databasePath, reopen.plan), { status: "EXACT_COMPLETE" });
});
