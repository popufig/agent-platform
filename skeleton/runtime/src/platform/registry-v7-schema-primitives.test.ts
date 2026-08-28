import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  bareSha256CheckSql,
  boundedJsonSqliteTextBytesCheckSql,
  boundedSqliteTextBytesCheckSql,
  fullSha256CheckSql,
  nullableBoundedSqliteTextBytesCheckSql,
  REGISTRY_V7_PLATFORM_ID_DOMAINS,
  registryV7PlatformIdCheckSql,
  sandboxProfileIdentityCheckSql,
  type RegistryV7PlatformIdDomain,
} from "./registry-v7-schema-primitives.ts";

function withDatabase(body: (database: DatabaseSync) => void): void {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    body(database);
  } finally {
    database.close();
  }
}

function insertAccepted(database: DatabaseSync, sql: string, value: string): void {
  database.exec(`CREATE TABLE checked_value (value TEXT NOT NULL CHECK ${sql}) STRICT`);
  database.prepare("INSERT INTO checked_value(value) VALUES (?)").run(value);
}

function insertRejected(database: DatabaseSync, sql: string, value: string): void {
  database.exec(`CREATE TABLE checked_value (value TEXT NOT NULL CHECK ${sql}) STRICT`);
  assert.throws(
    () => database.prepare("INSERT INTO checked_value(value) VALUES (?)").run(value),
    /constraint failed/iu,
  );
}

function insertExpressionRejected(
  database: DatabaseSync,
  sql: string,
  expression: string,
): void {
  database.exec(`CREATE TABLE checked_value (value TEXT NOT NULL CHECK ${sql}) STRICT`);
  assert.throws(
    () => database.exec(`INSERT INTO checked_value(value) VALUES (${expression})`),
    /constraint failed/iu,
  );
}

test("every Registry-v7 platform-id domain preserves exact base64url bytes and case", async (t) => {
  for (const [domain, descriptor] of Object.entries(REGISTRY_V7_PLATFORM_ID_DOMAINS)) {
    await t.test(domain, () => {
      const check = registryV7PlatformIdCheckSql("value", domain as RegistryV7PlatformIdDomain);
      const valid = descriptor.prefix + "Aa0_-Bb1_Cc2-Dd3_Ee4XY";
      assert.equal(Buffer.byteLength(valid), descriptor.prefix.length + descriptor.bodyBytes);
      withDatabase((database) => insertAccepted(database, check, valid));

      const invalidValues = [
        descriptor.prefix + "a".repeat(descriptor.bodyBytes - 1),
        descriptor.prefix + "a".repeat(descriptor.bodyBytes + 1),
        descriptor.prefix + "a".repeat(descriptor.bodyBytes - 1) + "+",
        descriptor.prefix + "a".repeat(descriptor.bodyBytes - 1) + "/",
        descriptor.prefix.toUpperCase() + "a".repeat(descriptor.bodyBytes),
        descriptor.prefix + "a".repeat(descriptor.bodyBytes - 2) + "é",
        descriptor.prefix + "a".repeat(descriptor.bodyBytes - 1) + "\0",
        descriptor.prefix + "a".repeat(descriptor.bodyBytes) + "\0suffix",
      ];
      for (const invalid of invalidValues) {
        withDatabase((database) => insertRejected(database, check, invalid));
      }
    });
  }
});

test("bare and full SHA-256 checks use exact UTF-8 bytes and lowercase hex", () => {
  const bare = bareSha256CheckSql("value");
  const full = fullSha256CheckSql("value");
  withDatabase((database) => insertAccepted(database, bare, "a".repeat(64)));
  withDatabase((database) => insertAccepted(database, full, `sha256:${"0f".repeat(32)}`));

  for (const invalid of [
    "a".repeat(63),
    "a".repeat(65),
    "A" + "a".repeat(63),
    "g" + "a".repeat(63),
    "a".repeat(62) + "é",
    "a".repeat(63) + "\0",
    "a".repeat(64) + "\0suffix",
  ]) {
    withDatabase((database) => insertRejected(database, bare, invalid));
  }
  for (const invalid of [
    `sha256:${"a".repeat(63)}`,
    `SHA256:${"a".repeat(64)}`,
    `sha256:${"A"}${"a".repeat(63)}`,
    `sha256:${"a".repeat(63)}\0`,
    `sha256:${"a".repeat(64)}\0suffix`,
  ]) {
    withDatabase((database) => insertRejected(database, full, invalid));
  }
});

test("platform-id and digest checks reject malformed UTF-8 stored as SQLite TEXT", () => {
  const malformedByteHex = ["80", "c0", "c1", "f5", "ff"] as const;
  for (const hex of malformedByteHex) {
    withDatabase((database) => insertExpressionRejected(
      database,
      registryV7PlatformIdCheckSql("value", "agent"),
      `'agt_${"a".repeat(21)}' || CAST(X'${hex}' AS TEXT)`,
    ));
    withDatabase((database) => insertExpressionRejected(
      database,
      bareSha256CheckSql("value"),
      `'${"a".repeat(63)}' || CAST(X'${hex}' AS TEXT)`,
    ));
    withDatabase((database) => insertExpressionRejected(
      database,
      fullSha256CheckSql("value"),
      `'sha256:${"a".repeat(63)}' || CAST(X'${hex}' AS TEXT)`,
    ));
  }
});

test("sandbox profile id is the exact checked digest-derived identity", () => {
  const check = sandboxProfileIdentityCheckSql("profile_id", "profile_digest");
  const digest = "ab".repeat(32);
  withDatabase((database) => {
    database.exec(`
      CREATE TABLE checked_profile (
        profile_id TEXT NOT NULL,
        profile_digest TEXT NOT NULL,
        CHECK ${check}
      ) STRICT
    `);
    database.prepare(
      "INSERT INTO checked_profile(profile_id, profile_digest) VALUES (?, ?)",
    ).run(`sbp_${digest}`, digest);
  });

  const invalidRows = [
    [`sbp_${"cd".repeat(32)}`, digest],
    [`SBP_${digest}`, digest],
    [`sbp_${digest.toUpperCase()}`, digest.toUpperCase()],
    [`sbp_${digest}\0x`, digest],
    [`sbp_${digest}`, `${digest}\0x`],
  ] as const;
  for (const [id, storedDigest] of invalidRows) {
    withDatabase((database) => {
      database.exec(`
        CREATE TABLE checked_profile (
          profile_id TEXT NOT NULL,
          profile_digest TEXT NOT NULL,
          CHECK ${check}
        ) STRICT
      `);
      assert.throws(
        () => database.prepare(
          "INSERT INTO checked_profile(profile_id, profile_digest) VALUES (?, ?)",
        ).run(id, storedDigest),
        /constraint failed/iu,
      );
    });
  }
});

test("bounded SQLite TEXT checks use stored bytes, reject NUL, and preserve nullable semantics", () => {
  const bounded = boundedSqliteTextBytesCheckSql("value", 1, 4);
  withDatabase((database) => insertAccepted(database, bounded, "a"));
  withDatabase((database) => insertAccepted(database, bounded, "éé"));
  for (const invalid of ["", "abcde", "ééa", "a\0", "a\0suffix"]) {
    withDatabase((database) => insertRejected(database, bounded, invalid));
  }

  const nullable = nullableBoundedSqliteTextBytesCheckSql("value", 1, 4);
  withDatabase((database) => {
    database.exec(`CREATE TABLE checked_value (value TEXT CHECK ${nullable}) STRICT`);
    database.prepare("INSERT INTO checked_value(value) VALUES (?)").run(null);
    database.prepare("INSERT INTO checked_value(value) VALUES (?)").run("é");
    assert.throws(
      () => database.prepare("INSERT INTO checked_value(value) VALUES (?)").run(""),
      /constraint failed/iu,
    );
  });
});

test("bounded JSON checks enforce only SQLite syntax and stored byte limits", () => {
  const check = boundedJsonSqliteTextBytesCheckSql("value", 1, 8);
  withDatabase((database) => insertAccepted(database, check, "{}"));
  withDatabase((database) => insertAccepted(database, check, "[1,2]"));
  for (const invalid of ["", "not-json", '{"x":123}', "{}\0"]) {
    withDatabase((database) => insertRejected(database, check, invalid));
  }
});

test("schema check generators reject untrusted SQL identifiers", () => {
  assert.throws(
    () => registryV7PlatformIdCheckSql("value) OR 1 --", "agent"),
    /invalid Registry-v7 SQL column/u,
  );
  assert.throws(
    () => bareSha256CheckSql("main.value"),
    /invalid Registry-v7 SQL column/u,
  );
  assert.throws(
    () => sandboxProfileIdentityCheckSql("profile-id", "profile_digest"),
    /invalid Registry-v7 SQL column/u,
  );
  assert.throws(
    () => registryV7PlatformIdCheckSql(
      "value",
      "not-a-domain" as RegistryV7PlatformIdDomain,
    ),
    /unknown Registry-v7 platform-id domain/u,
  );
  assert.throws(
    () => boundedSqliteTextBytesCheckSql("main.value", 1, 2),
    /invalid Registry-v7 SQL column/u,
  );
  assert.throws(
    () => nullableBoundedSqliteTextBytesCheckSql("value", -1, 2),
    /invalid Registry-v7 SQL byte bounds/u,
  );
  assert.throws(
    () => boundedJsonSqliteTextBytesCheckSql("value", 3, 2),
    /invalid Registry-v7 SQL byte bounds/u,
  );
});
