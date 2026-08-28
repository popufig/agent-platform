import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { types as utilTypes } from "node:util";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT,
} from "./control-plane-publication-catalog-v12.ts";
import {
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT,
} from "./service-principal-namespace-v12-schema.ts";
import {
  assertExactPlatformServicePrincipalSeed,
  capturePlatformServicePrincipalSeed,
  PlatformServicePrincipalSeedError,
  writeFreshPlatformServicePrincipalSeed,
  type PlatformServicePrincipalSeed,
  type PlatformServicePrincipalSeedErrorCode,
} from "./service-principal-seed-v1.ts";

const INSERT_SQL =
  "INSERT INTO main.platform_service_principals(service_principal_id) VALUES (?)";
const ASSERT_SQL = `SELECT CAST(service_principal_id AS BLOB) AS service_principal_id_bytes
FROM main.platform_service_principals`;

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  queryAll<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): readonly Row[];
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
    label: "better-sqlite3",
    get inTransaction() {
      return database.inTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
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
    label: "node:sqlite",
    get inTransaction() {
      return database.isTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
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

const DRIVER_FACTORIES = [
  ["better-sqlite3", configureBetter],
  ["node:sqlite", configureNode],
] as const;

function mutationFacade(driver: Driver): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label} write must stay caller-owned`);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true, `${driver.label} write may not end the transaction`);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings)[0];
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("service-principal seed seam must not request a savepoint");
    },
  };
}

function installNamespace(driver: Driver): PublicationMutationSql {
  driver.begin();
  const sql = mutationFacade(driver);
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT.install(sql);
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT.install(sql);
  return sql;
}

function staticRead(rows: readonly object[], calls: string[] = []): PublicationReadSql {
  return {
    queryOne(): never {
      assert.fail("the exact seed assertion must not use queryOne");
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      calls.push(sql);
      assert.equal(sql, ASSERT_SQL);
      assert.deepEqual(bindings, []);
      return rows as readonly Row[];
    },
  };
}

function row(bytes: unknown): object {
  return { service_principal_id_bytes: bytes };
}

function expectSeedError(
  run: () => unknown,
  code: PlatformServicePrincipalSeedErrorCode,
): PlatformServicePrincipalSeedError {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof PlatformServicePrincipalSeedError);
    assert.equal(error.code, code);
    assert.equal(error.name, "PlatformServicePrincipalSeedError");
    return error;
  }
  assert.fail(`expected ${code}`);
}

test("capture returns one frozen runtime-opaque token and preserves the exact primitive id", () => {
  const text = " \t\n\ufeffruntime-é-😀 ";
  const token = capturePlatformServicePrincipalSeed(text);

  assert.equal(token.servicePrincipalId, text);
  assert.equal(Object.isFrozen(token), true);
  assert.deepEqual(Reflect.ownKeys(token), ["servicePrincipalId"]);
  assert.equal(Reflect.get(token, "bytes"), undefined);
  assert.equal(Reflect.get(token, "text"), undefined);
  assert.equal(Reflect.get(token, "value"), undefined);
  assert.equal(Reflect.set(token, "servicePrincipalId", "changed"), false);
  assert.equal(token.servicePrincipalId, text);
});

test("capture accepts exact byte boundaries, astral scalars, whitespace, BOM, NFC, and NFD without normalization", () => {
  const values = [
    "x",
    "x".repeat(1_024),
    "é".repeat(512),
    "😀".repeat(256),
    " \t\r\n ",
    "\ufeff",
    "é",
    "e\u0301",
  ];

  const tokens = values.map(capturePlatformServicePrincipalSeed);
  assert.deepEqual(tokens.map((token) => token.servicePrincipalId), values);
  assert.notEqual(
    tokens.at(-2)?.servicePrincipalId,
    tokens.at(-1)?.servicePrincipalId,
  );
});

test("capture rejects every non-primitive-string input without coercion", () => {
  let coercionCalls = 0;
  const coercionTrap = new Proxy(Object("service"), {
    get() {
      coercionCalls += 1;
      throw new Error("must not inspect boxed input");
    },
  });
  for (const value of [
    undefined,
    null,
    false,
    1,
    1n,
    Symbol("service"),
    ["service"],
    Object("service"),
    coercionTrap,
    {
      toString: () => {
        coercionCalls += 1;
        return "service";
      },
      valueOf: () => {
        coercionCalls += 1;
        return "service";
      },
    },
  ]) {
    expectSeedError(() => capturePlatformServicePrincipalSeed(value), "INVALID_INPUT");
  }
  assert.equal(coercionCalls, 0);
});

test("capture rejects empty, oversized, and NUL-containing strings", () => {
  for (const value of [
    "",
    "x".repeat(1_025),
    "é".repeat(513),
    "before\0after",
  ]) {
    expectSeedError(() => capturePlatformServicePrincipalSeed(value), "INVALID_INPUT");
  }
});

test("capture rejects lone or malformed UTF-16 surrogate sequences but accepts scalar pairs", () => {
  for (const value of ["\ud800", "\udfff", "a\ud800b", "\ud800\ud800", "\udfff\udfff"]) {
    expectSeedError(() => capturePlatformServicePrincipalSeed(value), "INVALID_INPUT");
  }
  assert.equal(
    capturePlatformServicePrincipalSeed("\ud83d\ude00").servicePrincipalId,
    "😀",
  );
});

test("forged, inherited, proxied, and structurally copied tokens fail before any SQL call", () => {
  const genuine = capturePlatformServicePrincipalSeed("runtime-service");
  const candidates = [
    Object.freeze({ servicePrincipalId: genuine.servicePrincipalId }),
    Object.create(genuine) as object,
    new Proxy(genuine, {}),
    null,
    "runtime-service",
  ];

  for (const candidate of candidates) {
    let calls = 0;
    const read: PublicationReadSql = {
      queryOne(): never {
        assert.fail("invalid tokens must fail before SQL");
      },
      queryAll<Row extends object>(): readonly Row[] {
        calls += 1;
        return [];
      },
    };
    expectSeedError(
      () => assertExactPlatformServicePrincipalSeed(
        read,
        candidate as PlatformServicePrincipalSeed,
      ),
      "INVALID_INPUT",
    );
    assert.equal(calls, 0);
  }
});

test("a genuine token captured by another module instance has no local provenance", async () => {
  const otherModule = await import(new URL(
    "./service-principal-seed-v1.ts?isolated-token-owner=1",
    import.meta.url,
  ).href);
  const foreignToken = otherModule.capturePlatformServicePrincipalSeed(
    "runtime-service",
  );
  let queryCalls = 0;
  const read: PublicationReadSql = {
    queryOne(): never {
      assert.fail("foreign token must fail before SQL");
    },
    queryAll<Row extends object>(): readonly Row[] {
      queryCalls += 1;
      return [];
    },
  };

  expectSeedError(
    () => assertExactPlatformServicePrincipalSeed(read, foreignToken),
    "INVALID_INPUT",
  );
  assert.equal(queryCalls, 0);
});

test("exact assertion consumes one unconditional fixed raw-BLOB query and is reusable", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-é");
  const calls: string[] = [];
  const read = staticRead([
    row(Buffer.from("runtime-é", "utf8")),
  ], calls);

  assertExactPlatformServicePrincipalSeed(read, token);
  assertExactPlatformServicePrincipalSeed(read, token);
  assert.deepEqual(calls, [ASSERT_SQL, ASSERT_SQL]);
});

test("writer executes only the fixed qualified plain INSERT then immediately asserts", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  const events: string[] = [];
  const sql: PublicationMutationSql = {
    execute(statement, bindings = []) {
      events.push("execute");
      assert.equal(statement, INSERT_SQL);
      assert.deepEqual(bindings, ["runtime-service"]);
    },
    queryOne(): never {
      assert.fail("writer assertion must not use queryOne");
    },
    queryAll<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ) {
      events.push("queryAll");
      assert.equal(statement, ASSERT_SQL);
      assert.deepEqual(bindings, []);
      return [
        row(new Uint8Array(Buffer.from("runtime-service"))),
      ] as unknown as readonly Row[];
    },
    withSavepoint(): never {
      assert.fail("writer must not use a savepoint");
    },
  };

  writeFreshPlatformServicePrincipalSeed(sql, token);
  writeFreshPlatformServicePrincipalSeed(sql, token);
  assert.deepEqual(events, ["execute", "queryAll", "execute", "queryAll"]);
});

test("writer and assertion propagate SQL errors by identity without reclassification", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  const executeFailure = new Error("raw execute failure");
  const queryFailure = new Error("raw query failure");

  const failedWrite: PublicationMutationSql = {
    execute(): never {
      throw executeFailure;
    },
    queryOne(): never {
      assert.fail("unreachable");
    },
    queryAll(): never {
      assert.fail("unreachable");
    },
    withSavepoint(): never {
      assert.fail("unreachable");
    },
  };
  assert.throws(
    () => writeFreshPlatformServicePrincipalSeed(failedWrite, token),
    (error) => error === executeFailure,
  );

  const failedRead: PublicationReadSql = {
    queryOne(): never {
      assert.fail("unreachable");
    },
    queryAll(): never {
      throw queryFailure;
    },
  };
  assert.throws(
    () => assertExactPlatformServicePrincipalSeed(failedRead, token),
    (error) => error === queryFailure,
  );
});

test("zero or multiple stored rows are corruption, not a mismatch", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  expectSeedError(
    () => assertExactPlatformServicePrincipalSeed(staticRead([]), token),
    "CORRUPT_STORED_SEED",
  );
  expectSeedError(
    () => assertExactPlatformServicePrincipalSeed(staticRead([
      row(Buffer.from("runtime-service")),
      row(Buffer.from("other-service")),
    ]), token),
    "CORRUPT_STORED_SEED",
  );
});

test("stored query row must expose one exact own data property without invoking traps", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  const bytes = Buffer.from("runtime-service");
  let accessorCalls = 0;
  const inherited = Object.create({ service_principal_id_bytes: bytes }) as object;
  const accessor = Object.defineProperty({}, "service_principal_id_bytes", {
    enumerable: true,
    get() {
      accessorCalls += 1;
      return bytes;
    },
  });
  const proxied = new Proxy(row(bytes), {
    ownKeys() {
      accessorCalls += 1;
      throw new Error("must not inspect a proxied row");
    },
  });
  for (const storedRow of [
    {},
    inherited,
    accessor,
    { service_principal_id_bytes: bytes, extra: true },
    proxied,
    null,
  ]) {
    expectSeedError(
      () => assertExactPlatformServicePrincipalSeed(
        staticRead([storedRow as object]),
        token,
      ),
      "CORRUPT_STORED_SEED",
    );
  }
  assert.equal(accessorCalls, 0);
});

test("non-byte, proxy, subclass, shared, resizable, and detached stored values are corruption", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  class ByteSubclass extends Uint8Array {}
  const candidates: unknown[] = [
    undefined,
    null,
    "runtime-service",
    Buffer.from("runtime-service").buffer,
    new Proxy(new Uint8Array([0x78]), {}),
    new ByteSubclass([0x78]),
    new Uint8Array(new SharedArrayBuffer(1)),
  ];

  const ResizableArrayBuffer = ArrayBuffer as unknown as {
    new(byteLength: number, options: { readonly maxByteLength: number }): ArrayBuffer;
  };
  const resizable = new ResizableArrayBuffer(16, { maxByteLength: 32 });
  if (Reflect.get(resizable, "resizable") === true) {
    candidates.push(new Uint8Array(resizable, 0, 1));
  }

  const detached = new Uint8Array([0x78]);
  structuredClone(detached.buffer, { transfer: [detached.buffer] });
  candidates.push(detached);

  for (const candidate of candidates) {
    expectSeedError(
      () => assertExactPlatformServicePrincipalSeed(staticRead([row(candidate)]), token),
      "CORRUPT_STORED_SEED",
    );
  }
});

test("malformed, overlong, surrogate, truncated, and out-of-range stored UTF-8 are corruption", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  for (const bytes of [
    [0x80],
    [0xc0, 0xaf],
    [0xed, 0xa0, 0x80],
    [0xe2, 0x82],
    [0xf4, 0x90, 0x80, 0x80],
  ]) {
    expectSeedError(
      () => assertExactPlatformServicePrincipalSeed(
        staticRead([row(new Uint8Array(bytes))]),
        token,
      ),
      "CORRUPT_STORED_SEED",
    );
  }
});

test("empty, oversized, and NUL-containing decoded stored values are corruption", () => {
  const token = capturePlatformServicePrincipalSeed("runtime-service");
  for (const bytes of [
    Buffer.alloc(0),
    Buffer.alloc(1_025, 0x78),
    Buffer.from("before\0after"),
  ]) {
    expectSeedError(
      () => assertExactPlatformServicePrincipalSeed(staticRead([row(bytes)]), token),
      "CORRUPT_STORED_SEED",
    );
  }
});

test("BOM remains a scalar and byte-exact rather than being stripped by decoding", () => {
  const withBom = capturePlatformServicePrincipalSeed("\ufeffruntime-service");
  assertExactPlatformServicePrincipalSeed(
    staticRead([row(Buffer.from("\ufeffruntime-service", "utf8"))]),
    withBom,
  );
  expectSeedError(
    () => assertExactPlatformServicePrincipalSeed(
      staticRead([row(Buffer.from("runtime-service", "utf8"))]),
      withBom,
    ),
    "SEED_MISMATCH",
  );
});

test("one well-formed in-domain but byte-different row is a seed mismatch", () => {
  for (const [expected, actual] of [
    ["runtime-service", "other-service"],
    ["runtime-service", " runtime-service"],
    ["é", "e\u0301"],
    ["e\u0301", "é"],
  ] as const) {
    const token = capturePlatformServicePrincipalSeed(expected);
    expectSeedError(
      () => assertExactPlatformServicePrincipalSeed(
        staticRead([row(Buffer.from(actual, "utf8"))]),
        token,
      ),
      "SEED_MISMATCH",
    );
  }
});

for (const [label, configure] of DRIVER_FACTORIES) {
  test(`${label} writes and immediately verifies the exact seed inside the caller transaction`, () => {
    const driver = configure();
    try {
      const sql = installNamespace(driver);
      const token = capturePlatformServicePrincipalSeed(" \ufeffruntime-é-😀\n");
      writeFreshPlatformServicePrincipalSeed(sql, token);
      assertExactPlatformServicePrincipalSeed(sql, token);
      assert.equal(driver.inTransaction, true);
      assert.deepEqual(
        driver.queryAll<{ readonly id_hex: string }>(`SELECT
          hex(CAST(service_principal_id AS BLOB)) AS id_hex
        FROM main.platform_service_principals`).map((row) => ({ ...row })),
        [{
          id_hex: Buffer.from(token.servicePrincipalId, "utf8")
            .toString("hex").toUpperCase(),
        }],
      );
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} exposes namespace INSERT failures as raw SQL errors and preserves the first seed`, () => {
    const driver = configure();
    try {
      const sql = installNamespace(driver);
      const first = capturePlatformServicePrincipalSeed("runtime-service");
      const second = capturePlatformServicePrincipalSeed("other-service");
      writeFreshPlatformServicePrincipalSeed(sql, first);

      assert.throws(
        () => writeFreshPlatformServicePrincipalSeed(sql, second),
        (error) => error instanceof Error &&
          !(error instanceof PlatformServicePrincipalSeedError) &&
          /already populated/iu.test(error.message),
      );
      assertExactPlatformServicePrincipalSeed(sql, first);
      expectSeedError(
        () => assertExactPlatformServicePrincipalSeed(sql, second),
        "SEED_MISMATCH",
      );
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });
}

test("both drivers classify a SQL-injected malformed TEXT row as stored corruption", () => {
  for (const [, configure] of DRIVER_FACTORIES) {
    const driver = configure();
    try {
      const sql = installNamespace(driver);
      driver.execute(`INSERT INTO main.platform_service_principals(service_principal_id)
        VALUES (CAST(X'80' AS TEXT))`);
      expectSeedError(
        () => assertExactPlatformServicePrincipalSeed(
          sql,
          capturePlatformServicePrincipalSeed("runtime-service"),
        ),
        "CORRUPT_STORED_SEED",
      );
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  }
});

test("both drivers keep registry:7 marker-first seed refusal as a raw SQL error without assertion", () => {
  for (const [, configure] of DRIVER_FACTORIES) {
    const driver = configure();
    try {
      const base = installNamespace(driver);
      driver.execute(`INSERT INTO main.platform_schema_migrations(
        component, version, applied_at_ms
      ) VALUES ('registry', 7, 0)`);
      let assertionCalls = 0;
      const observed: PublicationMutationSql = {
        execute: base.execute.bind(base),
        queryOne(): never {
          assert.fail("failed seed INSERT must not assert");
        },
        queryAll(): readonly never[] {
          assertionCalls += 1;
          return [];
        },
        withSavepoint(): never {
          assert.fail("seed writer must not request a savepoint");
        },
      };

      assert.throws(
        () => writeFreshPlatformServicePrincipalSeed(
          observed,
          capturePlatformServicePrincipalSeed("runtime-service"),
        ),
        (error) => error instanceof Error &&
          !(error instanceof PlatformServicePrincipalSeedError) &&
          /sealed or already populated/iu.test(error.message),
      );
      assert.equal(assertionCalls, 0);
      assert.deepEqual(
        driver.queryAll("SELECT service_principal_id FROM main.platform_service_principals"),
        [],
      );
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  }
});

test("returned driver BLOBs are genuine accepted Buffer or plain Uint8Array views", () => {
  for (const [label, configure] of DRIVER_FACTORIES) {
    const driver = configure();
    try {
      const sql = installNamespace(driver);
      writeFreshPlatformServicePrincipalSeed(
        sql,
        capturePlatformServicePrincipalSeed("runtime-service"),
      );
      const value = driver.queryAll<{ readonly bytes: unknown }>(
        "SELECT CAST(service_principal_id AS BLOB) AS bytes FROM main.platform_service_principals",
      )[0]?.bytes;
      assert.equal(utilTypes.isUint8Array(value), true, label);
      assert.equal(
        Object.getPrototypeOf(value) === Uint8Array.prototype ||
          Object.getPrototypeOf(value) === Buffer.prototype,
        true,
        label,
      );
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  }
});
