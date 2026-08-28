import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  assertDeploymentBindingAuthoritySchemaV12,
  DEPLOYMENT_BINDING_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
  installDeploymentBindingAuthoritySchemaV12,
  PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL,
} from "./deployment-binding-authority-schema-v12.ts";

const HEX_0 = "0".repeat(64);
const HEX_A = "a".repeat(64);
const HEX_B = "b".repeat(64);
const MAX_CANONICAL_PATH_BYTES = 4096;

type BindingSeed = Readonly<{
  bindingId: string;
  bindingDigest: string;
  publicationEpoch: number;
  payload: Buffer;
  envelope: Buffer;
}>;

type BindingOverrides = Readonly<{
  bindingId?: string;
  scopeId?: string;
  fleetOwner?: string;
  bindingDigest?: string;
  fullImageIdentity?: string;
  immutableProductSetDigest?: string;
}>;

function createParentSchema(database: DatabaseSync): void {
  database.exec(`${PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL};`);
}

function openFixture(options: {
  readonly foreignKeys?: 0 | 1;
  readonly recursiveTriggers?: 0 | 1;
  readonly install?: boolean;
  readonly initialize?: boolean;
} = {}): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${options.foreignKeys ?? 1};
    PRAGMA recursive_triggers = ${options.recursiveTriggers ?? 1};
  `);
  createParentSchema(database);
  if (options.install ?? true) installDeploymentBindingAuthoritySchemaV12(database);
  if (options.initialize ?? true) {
    database.prepare(
      `INSERT INTO platform_authority_state(singleton, deployment_epoch, updated_at_ms)
       VALUES (1, 1, 100)`,
    ).run();
  }
  return database;
}

function bindingSeed(hex: string, publicationEpoch: number): BindingSeed {
  return Object.freeze({
    bindingId: `bdg_${hex}`,
    bindingDigest: `sha256:${hex}`,
    publicationEpoch,
    payload: Buffer.from(`{"binding":"${hex.slice(0, 1)}"}`, "utf8"),
    envelope: Buffer.from(`{"envelope":"${hex.slice(0, 1)}"}`, "utf8"),
  });
}

function insertBinding(
  database: DatabaseSync,
  seed: BindingSeed,
  overrides: BindingOverrides = {},
): void {
  database.prepare(
    `INSERT INTO fleet_deployment_bindings(
       binding_id, scope_id, fleet_owner, document_version,
       canonical_payload_bytes, binding_digest, canonical_envelope_bytes,
       configured_image_reference, full_image_identity, immutable_product_set_digest,
       created_by_service_principal_id, created_trace_id, created_reason,
       created_deployment_epoch, publication_epoch, created_at_ms
     ) VALUES (?, ?, ?, 3, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    overrides.bindingId ?? seed.bindingId,
    overrides.scopeId ?? HEX_0.slice(0, 32),
    overrides.fleetOwner ?? HEX_0.slice(0, 32),
    seed.payload,
    overrides.bindingDigest ?? seed.bindingDigest,
    seed.envelope,
    "agent-platform:test",
    overrides.fullImageIdentity ?? `sha256:${HEX_0}`,
    overrides.immutableProductSetDigest ?? `sha256:${HEX_A}`,
    "test-service-principal",
    `trace-${seed.publicationEpoch}`,
    "schema-v12 binding test",
    1,
    seed.publicationEpoch,
    1_000 + seed.publicationEpoch,
  );
}

function replacementBindingSql(prefix: "REPLACE" | "INSERT OR REPLACE"): string {
  return `${prefix} INTO fleet_deployment_bindings(
    binding_id, scope_id, fleet_owner, document_version,
    canonical_payload_bytes, binding_digest, canonical_envelope_bytes,
    configured_image_reference, full_image_identity, immutable_product_set_digest,
    created_by_service_principal_id, created_trace_id, created_reason,
    created_deployment_epoch, publication_epoch, created_at_ms
  ) VALUES (?, ?, ?, 3, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
}

function runReplacementBinding(
  database: DatabaseSync,
  prefix: "REPLACE" | "INSERT OR REPLACE",
  seed: BindingSeed,
): void {
  database.prepare(replacementBindingSql(prefix)).run(
    seed.bindingId,
    HEX_0.slice(0, 32),
    HEX_0.slice(0, 32),
    seed.payload,
    seed.bindingDigest,
    seed.envelope,
    "agent-platform:replacement",
    `sha256:${HEX_0}`,
    `sha256:${HEX_A}`,
    "replacement-principal",
    "replacement-trace",
    "replacement attempt",
    1,
    seed.publicationEpoch,
    2_000,
  );
}

function insertRestore(
  database: DatabaseSync,
  input: {
    readonly id: string;
    readonly expectedEpoch: number;
    readonly claimedEpoch: number;
    readonly createdAtMs: number;
    readonly limitsDigest?: string;
    readonly immutableInputDigest?: string;
    readonly canonicalBackupRoot?: string;
    readonly canonicalTargetRoot?: string;
    readonly canonicalFleetSpecPath?: string;
  },
  prefix: "INSERT" | "REPLACE" | "INSERT OR REPLACE" = "INSERT",
): void {
  database.prepare(
    `${prefix} INTO local_workspace_restore_operations(
       restore_operation_id, service_principal_id, trace_id, reason,
       canonical_backup_root, canonical_target_root, canonical_fleet_spec_path,
       limits_digest, immutable_input_digest, expected_deployment_epoch,
       claimed_deployment_epoch, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    input.id,
    "restore-service-principal",
    `restore-trace-${input.expectedEpoch}`,
    "offline restore test",
    input.canonicalBackupRoot ?? "/absolute/backup",
    input.canonicalTargetRoot ?? "/absolute/target",
    input.canonicalFleetSpecPath ?? "/absolute/fleet.yaml",
    input.limitsDigest ?? `sha256:${HEX_A}`,
    input.immutableInputDigest ?? `sha256:${HEX_B}`,
    input.expectedEpoch,
    input.claimedEpoch,
    input.createdAtMs,
  );
}

function expectSqlFailure(action: () => void, message: RegExp): void {
  assert.throws(action, (error: unknown) => error instanceof Error && message.test(error.message));
}

type AuthorityState = {
  readonly deployment_epoch: number;
  readonly active_binding_id: string | null;
  readonly active_binding_digest: string | null;
  readonly active_binding_publication_epoch: number | null;
  readonly next_binding_publication_epoch: number;
  readonly updated_at_ms: number;
};

function authorityState(database: DatabaseSync): AuthorityState {
  const row = database.prepare(
    `SELECT deployment_epoch, active_binding_id, active_binding_digest,
            active_binding_publication_epoch, next_binding_publication_epoch, updated_at_ms
     FROM platform_authority_state WHERE singleton = 1`,
  ).get() as AuthorityState;
  return { ...row };
}

function assertNoForeignKeyViolations(database: DatabaseSync): void {
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
}

test("the isolated v12 fragment requires the authority connection pragmas", () => {
  for (const options of [
    { foreignKeys: 0 as const, recursiveTriggers: 1 as const, expected: /foreign_keys = 1/ },
    { foreignKeys: 1 as const, recursiveTriggers: 0 as const, expected: /recursive_triggers = 1/ },
  ]) {
    const database = openFixture({ ...options, install: false, initialize: false });
    try {
      expectSqlFailure(() => installDeploymentBindingAuthoritySchemaV12(database), options.expected);
      const ownedObjects = database.prepare(
        `SELECT name FROM sqlite_schema
         WHERE name IN ('fleet_deployment_bindings', 'local_workspace_restore_operations')`,
      ).all();
      assert.deepEqual(ownedObjects, []);
    } finally {
      database.close();
    }
  }

  const ignoredChecks = openFixture({ install: false, initialize: false });
  try {
    ignoredChecks.exec("PRAGMA ignore_check_constraints = ON");
    expectSqlFailure(
      () => installDeploymentBindingAuthoritySchemaV12(ignoredChecks),
      /ignore_check_constraints = 0/,
    );
    assert.deepEqual(
      ignoredChecks.prepare(
        `SELECT name FROM sqlite_schema
         WHERE name IN ('fleet_deployment_bindings', 'local_workspace_restore_operations')`,
      ).all(),
      [],
    );
  } finally {
    ignoredChecks.close();
  }

  const driftedChecks = openFixture();
  try {
    driftedChecks.exec("PRAGMA ignore_check_constraints = ON");
    expectSqlFailure(
      () => assertDeploymentBindingAuthoritySchemaV12(driftedChecks),
      /ignore_check_constraints = 0/,
    );
  } finally {
    driftedChecks.close();
  }
});

test("a clean v12 singleton starts at epoch one and the fragment has its exact schema", () => {
  const database = openFixture();
  try {
    assert.equal(
      (database.prepare("PRAGMA foreign_keys").get() as { foreign_keys: number }).foreign_keys,
      1,
    );
    assert.equal(
      (database.prepare("PRAGMA recursive_triggers").get() as { recursive_triggers: number }).recursive_triggers,
      1,
    );
    assert.deepEqual(authorityState(database), {
      deployment_epoch: 1,
      active_binding_id: null,
      active_binding_digest: null,
      active_binding_publication_epoch: null,
      next_binding_publication_epoch: 1,
      updated_at_ms: 100,
    });
    assert.equal(DEPLOYMENT_BINDING_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.length, 12);
    assertDeploymentBindingAuthoritySchemaV12(database);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("canonical ASCII authority fields reject an embedded-NUL suffix", () => {
  const seed = bindingSeed(HEX_A, 1);
  const bindingAttacks: readonly BindingOverrides[] = [
    {
      bindingId: `${seed.bindingId}\0suffix`,
      bindingDigest: `${seed.bindingDigest}\0suffix`,
    },
    {
      scopeId: `${HEX_0.slice(0, 32)}\0suffix`,
      fleetOwner: `${HEX_0.slice(0, 32)}\0suffix`,
    },
    { fullImageIdentity: `sha256:${HEX_0}\0suffix` },
    { immutableProductSetDigest: `sha256:${HEX_A}\0suffix` },
  ];
  for (const attack of bindingAttacks) {
    const database = openFixture();
    try {
      expectSqlFailure(() => insertBinding(database, seed, attack), /CHECK constraint failed/);
      assert.equal(
        (database.prepare("SELECT count(*) AS count FROM fleet_deployment_bindings").get() as {
          count: number;
        }).count,
        0,
      );
      assert.equal(authorityState(database).active_binding_id, null);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }

  const restoreAttacks = [
    { id: "11111111-1111-1111-1111-111111111111\0suffix" },
    { id: "11111111-1111-1111-1111-111111111111", limitsDigest: `sha256:${HEX_A}\0suffix` },
    {
      id: "11111111-1111-1111-1111-111111111111",
      immutableInputDigest: `sha256:${HEX_B}\0suffix`,
    },
  ] as const;
  for (const attack of restoreAttacks) {
    const database = openFixture();
    try {
      expectSqlFailure(
        () => insertRestore(database, {
          ...attack,
          expectedEpoch: 1,
          claimedEpoch: 2,
          createdAtMs: 2_000,
        }),
        /CHECK constraint failed/,
      );
      assert.equal(
        (database.prepare("SELECT count(*) AS count FROM local_workspace_restore_operations").get() as {
          count: number;
        }).count,
        0,
      );
      assert.equal(authorityState(database).deployment_epoch, 1);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("offline restore canonical paths enforce the 4096 UTF-8 byte boundary", () => {
  const exactlyAtLimit = `/${"é".repeat(2047)}a`;
  const overLimit = `${exactlyAtLimit}b`;
  assert.equal(Buffer.byteLength(exactlyAtLimit, "utf8"), MAX_CANONICAL_PATH_BYTES);
  assert.equal(Buffer.byteLength(overLimit, "utf8"), MAX_CANONICAL_PATH_BYTES + 1);

  for (const [field, value] of [
    ["canonicalBackupRoot", ""],
    ["canonicalBackupRoot", overLimit],
    ["canonicalTargetRoot", ""],
    ["canonicalTargetRoot", overLimit],
    ["canonicalFleetSpecPath", ""],
    ["canonicalFleetSpecPath", overLimit],
  ] as const) {
    const database = openFixture();
    try {
      expectSqlFailure(
        () => insertRestore(database, {
          id: "11111111-1111-1111-1111-111111111111",
          expectedEpoch: 1,
          claimedEpoch: 2,
          createdAtMs: 2_000,
          [field]: value,
        }),
        /CHECK constraint failed/,
      );
      assert.equal(
        (database.prepare("SELECT count(*) AS count FROM local_workspace_restore_operations").get() as {
          count: number;
        }).count,
        0,
      );
      assert.equal(authorityState(database).deployment_epoch, 1);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }

  const boundary = openFixture();
  try {
    insertRestore(boundary, {
      id: "22222222-2222-2222-2222-222222222222",
      expectedEpoch: 1,
      claimedEpoch: 2,
      createdAtMs: 2_000,
      canonicalBackupRoot: exactlyAtLimit,
      canonicalTargetRoot: exactlyAtLimit,
      canonicalFleetSpecPath: exactlyAtLimit,
    });
    assert.deepEqual(
      {
        ...boundary.prepare(
          `SELECT length(CAST(canonical_backup_root AS BLOB)) AS backup_bytes,
                  length(CAST(canonical_target_root AS BLOB)) AS target_bytes,
                  length(CAST(canonical_fleet_spec_path AS BLOB)) AS fleet_spec_bytes
           FROM local_workspace_restore_operations`,
        ).get()!,
      },
      {
        backup_bytes: MAX_CANONICAL_PATH_BYTES,
        target_bytes: MAX_CANONICAL_PATH_BYTES,
        fleet_spec_bytes: MAX_CANONICAL_PATH_BYTES,
      },
    );
    assert.equal(authorityState(boundary).deployment_epoch, 2);
    assertNoForeignKeyViolations(boundary);
  } finally {
    boundary.close();
  }
});

test("binding inserts publish exactly the next epoch and forbid gaps or A to B to A", () => {
  const database = openFixture();
  const bindingA = bindingSeed(HEX_A, 1);
  const bindingBAtGap = bindingSeed(HEX_B, 2);
  try {
    expectSqlFailure(
      () => insertBinding(database, bindingBAtGap),
      /deployment binding publication epoch mismatch/,
    );
    assert.equal(
      (database.prepare("SELECT count(*) AS count FROM fleet_deployment_bindings").get() as { count: number }).count,
      0,
    );
    assert.deepEqual(authorityState(database), {
      deployment_epoch: 1,
      active_binding_id: null,
      active_binding_digest: null,
      active_binding_publication_epoch: null,
      next_binding_publication_epoch: 1,
      updated_at_ms: 100,
    });

    insertBinding(database, bindingA);
    assert.deepEqual(authorityState(database), {
      deployment_epoch: 1,
      active_binding_id: bindingA.bindingId,
      active_binding_digest: bindingA.bindingDigest,
      active_binding_publication_epoch: 1,
      next_binding_publication_epoch: 2,
      updated_at_ms: 100,
    });

    insertBinding(database, bindingBAtGap);
    assert.deepEqual(authorityState(database), {
      deployment_epoch: 1,
      active_binding_id: bindingBAtGap.bindingId,
      active_binding_digest: bindingBAtGap.bindingDigest,
      active_binding_publication_epoch: 2,
      next_binding_publication_epoch: 3,
      updated_at_ms: 100,
    });

    expectSqlFailure(
      () => database.prepare(
        `UPDATE platform_authority_state
         SET active_binding_id = ?, active_binding_digest = ?,
             active_binding_publication_epoch = 1
         WHERE singleton = 1`,
      ).run(bindingA.bindingId, bindingA.bindingDigest),
      /illegal deployment binding publication/,
    );
    expectSqlFailure(
      () => insertBinding(database, { ...bindingA, publicationEpoch: 3 }),
      /UNIQUE constraint failed/,
    );
    assert.deepEqual(authorityState(database), {
      deployment_epoch: 1,
      active_binding_id: bindingBAtGap.bindingId,
      active_binding_digest: bindingBAtGap.bindingDigest,
      active_binding_publication_epoch: 2,
      next_binding_publication_epoch: 3,
      updated_at_ms: 100,
    });
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("binding authority survives every SQLite replacement spelling", () => {
  const database = openFixture();
  const bindingA = bindingSeed(HEX_A, 1);
  const bindingB = bindingSeed(HEX_B, 2);
  try {
    insertBinding(database, bindingA);
    insertBinding(database, bindingB);
    const rowsBefore = database.prepare(
      `SELECT binding_id, binding_digest, publication_epoch, created_reason
       FROM fleet_deployment_bindings ORDER BY publication_epoch`,
    ).all();
    const stateBefore = authorityState(database);

    expectSqlFailure(
      () => database.prepare(
        "UPDATE fleet_deployment_bindings SET created_reason = 'rewritten' WHERE binding_id = ?",
      ).run(bindingA.bindingId),
      /deployment binding is immutable/,
    );
    expectSqlFailure(
      () => database.prepare("DELETE FROM fleet_deployment_bindings WHERE binding_id = ?").run(bindingA.bindingId),
      /deployment binding is retained/,
    );
    expectSqlFailure(
      () => runReplacementBinding(database, "REPLACE", { ...bindingA, publicationEpoch: 3 }),
      /deployment binding is retained/,
    );
    expectSqlFailure(
      () => runReplacementBinding(database, "INSERT OR REPLACE", { ...bindingA, publicationEpoch: 3 }),
      /deployment binding is retained/,
    );
    expectSqlFailure(
      () => database.prepare(
        "UPDATE OR REPLACE fleet_deployment_bindings SET publication_epoch = 2 WHERE binding_id = ?",
      ).run(bindingA.bindingId),
      /deployment binding is immutable/,
    );
    expectSqlFailure(
      () => database.prepare(
        `${replacementBindingSql("INSERT OR REPLACE").replace("INSERT OR REPLACE", "INSERT")}
         ON CONFLICT(binding_id) DO UPDATE SET created_reason = excluded.created_reason`,
      ).run(
        bindingA.bindingId,
        HEX_0.slice(0, 32),
        HEX_0.slice(0, 32),
        bindingA.payload,
        bindingA.bindingDigest,
        bindingA.envelope,
        "agent-platform:upsert",
        `sha256:${HEX_0}`,
        `sha256:${HEX_A}`,
        "upsert-principal",
        "upsert-trace",
        "upsert attempt",
        1,
        3,
        3_000,
      ),
      /deployment binding is immutable/,
    );

    assert.deepEqual(database.prepare(
      `SELECT binding_id, binding_digest, publication_epoch, created_reason
       FROM fleet_deployment_bindings ORDER BY publication_epoch`,
    ).all(), rowsBefore);
    assert.deepEqual(authorityState(database), stateBefore);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("the sacrificial pragma-off control proves replacement can bypass retained binding authority", () => {
  const database = openFixture();
  const bindingA = bindingSeed(HEX_A, 1);
  const bindingB = bindingSeed(HEX_B, 2);
  try {
    insertBinding(database, bindingA);
    insertBinding(database, bindingB);
    database.exec("PRAGMA recursive_triggers = OFF");
    assert.equal(
      (database.prepare("PRAGMA recursive_triggers").get() as { recursive_triggers: number })
        .recursive_triggers,
      0,
      "the red control must actually disable recursive delete-trigger dispatch",
    );

    runReplacementBinding(database, "INSERT OR REPLACE", { ...bindingA, publicationEpoch: 3 });

    assert.deepEqual(authorityState(database), {
      deployment_epoch: 1,
      active_binding_id: bindingA.bindingId,
      active_binding_digest: bindingA.bindingDigest,
      active_binding_publication_epoch: 3,
      next_binding_publication_epoch: 4,
      updated_at_ms: 100,
    });
    assert.deepEqual(
      database.prepare(
        `SELECT binding_id, publication_epoch, created_reason
         FROM fleet_deployment_bindings ORDER BY publication_epoch`,
      ).all().map((row) => ({ ...row })),
      [
        { binding_id: bindingB.bindingId, publication_epoch: 2, created_reason: "schema-v12 binding test" },
        { binding_id: bindingA.bindingId, publication_epoch: 3, created_reason: "replacement attempt" },
      ],
      "without recursive triggers, replacement must demonstrate the otherwise hidden A to B to A bypass",
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("the sacrificial pragma-off control proves UPDATE OR REPLACE can delete a second retained row", () => {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA recursive_triggers = OFF;
      CREATE TABLE sacrificial_retained_rows (
        row_id INTEGER PRIMARY KEY,
        collision_key TEXT NOT NULL UNIQUE
      ) STRICT;
      CREATE TRIGGER sacrificial_retained_rows_no_delete
      BEFORE DELETE ON sacrificial_retained_rows
      BEGIN SELECT RAISE(ABORT, 'sacrificial row is retained'); END;
      INSERT INTO sacrificial_retained_rows(row_id, collision_key)
      VALUES (1, 'first'), (2, 'second');
    `);
    assert.equal(
      (database.prepare("PRAGMA recursive_triggers").get() as { recursive_triggers: number })
        .recursive_triggers,
      0,
    );

    database.exec(
      "UPDATE OR REPLACE sacrificial_retained_rows SET collision_key = 'second' WHERE row_id = 1",
    );

    assert.deepEqual(
      database.prepare(
        "SELECT row_id, collision_key FROM sacrificial_retained_rows ORDER BY row_id",
      ).all().map((row) => ({ ...row })),
      [{ row_id: 1, collision_key: "second" }],
      "the red control must update one row and silently delete its retained unique-key peer",
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("only fresh retained restore rows advance deployment epoch by exactly one", () => {
  const database = openFixture();
  const restoreOne = {
    id: "11111111-1111-1111-1111-111111111111",
    expectedEpoch: 1,
    claimedEpoch: 2,
    createdAtMs: 2_000,
  } as const;
  const restoreTwo = {
    id: "22222222-2222-2222-2222-222222222222",
    expectedEpoch: 2,
    claimedEpoch: 3,
    createdAtMs: 3_000,
  } as const;
  try {
    insertRestore(database, restoreOne);
    assert.equal(authorityState(database).deployment_epoch, 2);
    assert.equal(authorityState(database).updated_at_ms, restoreOne.createdAtMs);

    for (const epoch of [1, 3, 4]) {
      expectSqlFailure(
        () => database.prepare(
          "UPDATE platform_authority_state SET deployment_epoch = ? WHERE singleton = 1",
        ).run(epoch),
        /deployment epoch change lacks offline restore authority/,
      );
    }
    expectSqlFailure(
      () => insertRestore(database, {
        id: "33333333-3333-3333-3333-333333333333",
        expectedEpoch: 2,
        claimedEpoch: 4,
        createdAtMs: 4_000,
      }),
      /CHECK constraint failed/,
    );
    expectSqlFailure(
      () => insertRestore(database, {
        id: "44444444-4444-4444-4444-444444444444",
        expectedEpoch: 4,
        claimedEpoch: 5,
        createdAtMs: 5_000,
      }),
      /offline restore deployment epoch CAS lost/,
    );
    expectSqlFailure(() => insertRestore(database, restoreOne), /UNIQUE constraint failed/);
    expectSqlFailure(
      () => insertRestore(database, restoreOne, "REPLACE"),
      /offline restore operation is retained/,
    );
    expectSqlFailure(
      () => insertRestore(database, restoreOne, "INSERT OR REPLACE"),
      /offline restore operation is retained/,
    );
    expectSqlFailure(
      () => database.prepare(
        `UPDATE OR REPLACE local_workspace_restore_operations
         SET expected_deployment_epoch = 2, claimed_deployment_epoch = 3
         WHERE restore_operation_id = ?`,
      ).run(restoreOne.id),
      /offline restore operation is immutable/,
    );
    expectSqlFailure(
      () => database.prepare(
        `INSERT INTO local_workspace_restore_operations(
           restore_operation_id, service_principal_id, trace_id, reason,
           canonical_backup_root, canonical_target_root, canonical_fleet_spec_path,
           limits_digest, immutable_input_digest, expected_deployment_epoch,
           claimed_deployment_epoch, created_at_ms
         ) VALUES (?, 'changed', 'changed', 'changed', '/b', '/t', '/f', ?, ?, 2, 3, 3000)
         ON CONFLICT(restore_operation_id) DO UPDATE SET reason = excluded.reason`,
      ).run(restoreOne.id, `sha256:${HEX_A}`, `sha256:${HEX_B}`),
      /offline restore operation is immutable/,
    );
    expectSqlFailure(
      () => database.prepare(
        "DELETE FROM local_workspace_restore_operations WHERE restore_operation_id = ?",
      ).run(restoreOne.id),
      /offline restore operation is retained/,
    );

    insertRestore(database, restoreTwo);
    assert.equal(authorityState(database).deployment_epoch, 3);
    assert.equal(authorityState(database).updated_at_ms, restoreTwo.createdAtMs);
    expectSqlFailure(
      () => database.prepare(
        "UPDATE platform_authority_state SET deployment_epoch = 4 WHERE singleton = 1",
      ).run(),
      /deployment epoch change lacks offline restore authority/,
    );
    assert.equal(
      (database.prepare("SELECT count(*) AS count FROM local_workspace_restore_operations").get() as {
        count: number;
      }).count,
      2,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("the singleton cannot be deleted, replaced, upserted backward, or reinserted", () => {
  const database = openFixture();
  try {
    const before = authorityState(database);
    expectSqlFailure(
      () => database.prepare("DELETE FROM platform_authority_state WHERE singleton = 1").run(),
      /platform authority singleton is retained/,
    );
    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectSqlFailure(
        () => database.prepare(
          `${prefix} INTO platform_authority_state(
             singleton, deployment_epoch, active_binding_id, active_binding_digest,
             active_binding_publication_epoch, next_binding_publication_epoch, updated_at_ms
           ) VALUES (1, 1, NULL, NULL, NULL, 1, 999)`,
        ).run(),
        /platform authority singleton is retained/,
      );
    }
    expectSqlFailure(
      () => database.prepare(
        "UPDATE OR REPLACE platform_authority_state SET deployment_epoch = 2 WHERE singleton = 1",
      ).run(),
      /deployment epoch change lacks offline restore authority/,
    );
    expectSqlFailure(
      () => database.prepare(
        `INSERT INTO platform_authority_state(
           singleton, deployment_epoch, active_binding_id, active_binding_digest,
           active_binding_publication_epoch, next_binding_publication_epoch, updated_at_ms
         ) VALUES (1, 2, NULL, NULL, NULL, 1, 999)
         ON CONFLICT(singleton) DO UPDATE SET deployment_epoch = excluded.deployment_epoch`,
      ).run(),
      /deployment epoch change lacks offline restore authority/,
    );
    expectSqlFailure(
      () => database.prepare(
        `INSERT INTO platform_authority_state(
           singleton, deployment_epoch, active_binding_id, active_binding_digest,
           active_binding_publication_epoch, next_binding_publication_epoch, updated_at_ms
         ) VALUES (1, 1, NULL, NULL, NULL, 1, 999)`,
      ).run(),
      /UNIQUE constraint failed/,
    );
    assert.deepEqual(authorityState(database), before);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("the singleton rejects counter-only drift and partial active-pointer rewrites", () => {
  const database = openFixture();
  const bindingA = bindingSeed(HEX_A, 1);
  const bindingB = bindingSeed(HEX_B, 2);
  try {
    insertBinding(database, bindingA);
    insertBinding(database, bindingB);
    const before = authorityState(database);
    const attacks: readonly (() => void)[] = [
      () => database.prepare(
        "UPDATE platform_authority_state SET next_binding_publication_epoch = 1 WHERE singleton = 1",
      ).run(),
      () => database.prepare(
        "UPDATE platform_authority_state SET next_binding_publication_epoch = 2 WHERE singleton = 1",
      ).run(),
      () => database.prepare(
        "UPDATE platform_authority_state SET next_binding_publication_epoch = 4 WHERE singleton = 1",
      ).run(),
      () => database.prepare(
        "UPDATE platform_authority_state SET active_binding_id = NULL WHERE singleton = 1",
      ).run(),
      () => database.prepare(
        `UPDATE platform_authority_state
         SET active_binding_id = NULL, active_binding_digest = NULL,
             active_binding_publication_epoch = NULL
         WHERE singleton = 1`,
      ).run(),
      () => database.prepare(
        `UPDATE platform_authority_state
         SET active_binding_id = ?, active_binding_digest = ?,
             active_binding_publication_epoch = 1,
             next_binding_publication_epoch = 4
         WHERE singleton = 1`,
      ).run(bindingA.bindingId, bindingA.bindingDigest),
    ];
    for (const attack of attacks) {
      expectSqlFailure(attack, /illegal deployment binding publication|CHECK constraint failed/);
      assert.deepEqual(authorityState(database), before);
      assertNoForeignKeyViolations(database);
    }
  } finally {
    database.close();
  }
});

test("the installer rejects every incompatible parent definition and query-only use", () => {
  const commentSpoofedParent = `
    CREATE TABLE platform_authority_state (
      singleton INTEGER PRIMARY KEY,
      deployment_epoch INTEGER NOT NULL,
      active_binding_id TEXT,
      active_binding_digest TEXT,
      active_binding_publication_epoch INTEGER,
      next_binding_publication_epoch INTEGER NOT NULL DEFAULT 1,
      updated_at_ms INTEGER NOT NULL,
      FOREIGN KEY (active_binding_id, active_binding_digest, active_binding_publication_epoch)
        REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
      /*
        CHECK (singleton = 1)
        CHECK (deployment_epoch > 0)
        CHECK (active_binding_digest IS NULL OR (length(CAST(active_binding_digest AS BLOB)) = 71
          AND instr(active_binding_digest, char(0)) = 0
          AND substr(active_binding_digest, 1, 7) = 'sha256:'
          AND substr(active_binding_digest, 8) NOT GLOB '*[^0-9a-f]*'))
        CHECK (active_binding_publication_epoch IS NULL OR active_binding_publication_epoch > 0)
        CHECK ((active_binding_id IS NULL AND active_binding_digest IS NULL
          AND active_binding_publication_epoch IS NULL) OR (active_binding_id IS NOT NULL
          AND active_binding_digest IS NOT NULL AND active_binding_publication_epoch IS NOT NULL))
        CHECK (next_binding_publication_epoch > 0)
        CHECK (next_binding_publication_epoch > COALESCE(active_binding_publication_epoch, 0))
      */
    ) STRICT
  `;
  const parentVariants = [
    commentSpoofedParent,
    PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL.replace(
      "CHECK (singleton = 1)",
      "CHECK (singleton > 0)",
    ),
    PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL.replace(
      "    updated_at_ms INTEGER NOT NULL,\n",
      "",
    ),
    PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL.replace(
      "REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)",
      `REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
       DEFERRABLE INITIALLY DEFERRED`,
    ),
    PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL.replace(/\) STRICT\s*$/, ")"),
  ];
  for (const parentSql of parentVariants) {
    const database = new DatabaseSync(":memory:", {
      allowExtension: false,
      enableDoubleQuotedStringLiterals: false,
    });
    try {
      database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
      database.exec(`${parentSql};`);
      expectSqlFailure(
        () => installDeploymentBindingAuthoritySchemaV12(database),
        /exact schema-v12 singleton definition|incompatible schema-v12 column|STRICT table/,
      );
      assert.deepEqual(
        database.prepare(
          `SELECT name FROM sqlite_schema
           WHERE name IN ('fleet_deployment_bindings', 'local_workspace_restore_operations')`,
        ).all(),
        [],
      );
    } finally {
      database.close();
    }
  }

  const queryOnly = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    queryOnly.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
    createParentSchema(queryOnly);
    queryOnly.exec("PRAGMA query_only = ON;");
    expectSqlFailure(
      () => installDeploymentBindingAuthoritySchemaV12(queryOnly),
      /requires a writer connection/,
    );
    assert.deepEqual(
      queryOnly.prepare(
        `SELECT name FROM sqlite_schema
         WHERE name IN ('fleet_deployment_bindings', 'local_workspace_restore_operations')`,
      ).all(),
      [],
    );
  } finally {
    queryOnly.close();
  }
});

test("a mid-install conflict rolls back only the fragment savepoint", () => {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
    createParentSchema(database);
    database.exec(`
      CREATE TABLE outer_transaction_probe (
        probe_id INTEGER PRIMARY KEY,
        value TEXT NOT NULL
      ) STRICT;
      CREATE TABLE fleet_deployment_bindings (
        binding_id TEXT NOT NULL,
        binding_digest TEXT NOT NULL,
        publication_epoch INTEGER NOT NULL,
        UNIQUE (binding_id, binding_digest, publication_epoch)
      ) STRICT;
      BEGIN IMMEDIATE;
      INSERT INTO outer_transaction_probe(probe_id, value) VALUES (1, 'preserve me');
    `);
    expectSqlFailure(
      () => installDeploymentBindingAuthoritySchemaV12(database),
      /already exists/,
    );
    assert.deepEqual(
      database.prepare(
        "SELECT probe_id, value FROM outer_transaction_probe",
      ).all().map((row) => ({ ...row })),
      [{ probe_id: 1, value: "preserve me" }],
      "the fragment rollback must not roll back its caller's transaction",
    );
    assert.equal(
      (database.prepare(
        `SELECT count(*) AS count FROM sqlite_schema
         WHERE name = 'local_workspace_restore_operations'`,
      ).get() as { count: number }).count,
      0,
      "the first fragment table must roll back after the second table conflicts",
    );
    assert.deepEqual(
      database.prepare(
        `SELECT name FROM sqlite_schema
         WHERE type = 'trigger' AND name IN (
           'platform_deployment_epoch_offline_restore_only',
           'platform_authority_state_retained',
           'local_workspace_restore_operation_epoch_cas',
           'local_workspace_restore_operation_immutable',
           'local_workspace_restore_operation_retained',
           'fleet_deployment_bindings_immutable',
           'fleet_deployment_bindings_retained',
           'fleet_deployment_binding_publication_epoch_exact',
           'platform_active_binding_publication_monotonic',
           'fleet_deployment_binding_publish'
         )`,
      ).all(),
      [],
    );
    database.exec("COMMIT");
    assert.deepEqual(
      database.prepare("SELECT probe_id, value FROM outer_transaction_probe").all()
        .map((row) => ({ ...row })),
      [{ probe_id: 1, value: "preserve me" }],
    );
  } finally {
    database.close();
  }
});

test("the exported assertion detects missing or unexpected owned schema objects", () => {
  const unexpectedIndex = openFixture();
  try {
    unexpectedIndex.exec(
      "CREATE INDEX unexpected_binding_index ON fleet_deployment_bindings(created_at_ms)",
    );
    expectSqlFailure(
      () => assertDeploymentBindingAuthoritySchemaV12(unexpectedIndex),
      /unexpected owned auxiliary objects/,
    );
  } finally {
    unexpectedIndex.close();
  }

  const unexpectedParentTrigger = openFixture();
  try {
    unexpectedParentTrigger.exec(`
      CREATE TRIGGER unexpected_parent_trigger
      AFTER UPDATE ON platform_authority_state
      BEGIN SELECT 1; END;
    `);
    expectSqlFailure(
      () => assertDeploymentBindingAuthoritySchemaV12(unexpectedParentTrigger),
      /unexpected owned auxiliary objects/,
    );
  } finally {
    unexpectedParentTrigger.close();
  }

  const unexpectedCaseVariedTrigger = openFixture();
  try {
    unexpectedCaseVariedTrigger.exec(`
      CREATE TRIGGER unexpected_case_varied_binding_trigger
      AFTER UPDATE ON FLEET_DEPLOYMENT_BINDINGS
      BEGIN SELECT 1; END;
    `);
    expectSqlFailure(
      () => assertDeploymentBindingAuthoritySchemaV12(unexpectedCaseVariedTrigger),
      /unexpected owned auxiliary objects/,
    );
  } finally {
    unexpectedCaseVariedTrigger.close();
  }

  const missingTrigger = openFixture();
  try {
    missingTrigger.exec("DROP TRIGGER fleet_deployment_binding_publish");
    expectSqlFailure(
      () => assertDeploymentBindingAuthoritySchemaV12(missingTrigger),
      /objects are missing/,
    );
  } finally {
    missingTrigger.close();
  }
});

test("exact schema comparison preserves whitespace inside quoted literals", () => {
  const database = openFixture();
  try {
    const name = "fleet_deployment_bindings_immutable";
    const row = database.prepare(
      "SELECT sql FROM sqlite_schema WHERE type = 'trigger' AND name = ?",
    ).get(name) as { readonly sql: string };
    const mutated = row.sql.replace(
      "'deployment binding is immutable'",
      "'deployment  binding is immutable'",
    );
    assert.notEqual(mutated, row.sql, "the red control must change only quoted content");
    database.exec(`DROP TRIGGER ${name}`);
    database.exec(mutated);
    expectSqlFailure(
      () => assertDeploymentBindingAuthoritySchemaV12(database),
      /object mismatch/,
    );
  } finally {
    database.close();
  }
});

test("TEMP objects cannot shadow or attach to deployment-binding authority tables", () => {
  for (const statement of [
    "CREATE TEMP TABLE PLATFORM_AUTHORITY_STATE (singleton INTEGER)",
    `CREATE TEMP TRIGGER unexpected_temp_binding_trigger
       BEFORE INSERT ON main.fleet_deployment_bindings BEGIN SELECT 1; END`,
  ]) {
    const database = openFixture();
    try {
      database.exec(statement);
      expectSqlFailure(
        () => assertDeploymentBindingAuthoritySchemaV12(database),
        /rejects TEMP objects/,
      );
    } finally {
      database.close();
    }
  }
});
