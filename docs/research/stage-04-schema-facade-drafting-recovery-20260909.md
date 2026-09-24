# Stage 04 schema-facade isolated drafting recovery archive

**Status:** [V] ISOLATED DRAFT / [U] INCOMPLETE / DO NOT APPLY TO REPOSITORY RUNTIME.

Decision #60 permits preparation, not implementation. These deltas preserve only the work completed before
the frozen A-local/C domain contradiction was found. They are not the required complete literal annex and
have not been submitted for external review. Reconstruct only in an isolated directory from the exact
preimages below; never treat this archive as postimage authorization. The four candidate files pass 60/60
facade controls and their standalone strict TypeScript check, not final schema or Stage completion gates.
The complete scope/batch branch assertions and dependency ledgers remain unfinished.

| Runtime-relative path | Repository preimage SHA-256 | Isolated draft SHA-256 | LF / bytes |
|---|---|---|---:|
| src/scope-command-authority-schema-v12.ts | 80a718ba1a1bd7b113b25969d9a531f6a665fb6a26efd187d69fcc4cdb536b4a | ed3b940ca31efb40977997c4341f150e9ed53a5b30663c29c4f1d14109981945 | 1043 / 44589 |
| src/rotate-authority-schema-v12.ts | 51867d4322e53944b9867de1c01c0cb96648bb31f5bbd5658eafe0d0039c46e7 | 499ed575004854f93d783a8f01ff6948a0ff2e64c8bcf3237ac50a3d4f76ddf2 | 1659 / 76890 |
| src/scope-claim-recovery-authority-schema-v12.ts | 046872d9c890967afe48760c36394c0b9188792138eeacbfbd36474ed94b5466 | 065b5deb08b67a35a7e9dbd8e4f8781b45ddde06f0b37e9d0fab9d224a213b28 | 624 / 26439 |
| src/platform/session-authority-schema-facade-v12.test.ts | ABSENT | 9bf726bd29f351912fe6c09de21948848cbae4242bc9d7fbe32bc7c70b19fd17 | 113 / 5130 |

```diff
--- a/src/scope-command-authority-schema-v12.ts
+++ b/src/scope-command-authority-schema-v12.ts
@@ -5,14 +5,20 @@
  * projected outside owner-only authority, or written to logs.
  */
 
-import type { DatabaseSync } from "node:sqlite";
+/** Schema installation only. Never passed to a B1/B2/B3 operational role. */
+export interface AuthoritySchemaSqlV12 {
+  exec(sql: string): void;
+  prepare(sql: string): {
+    all(...bindings: string[]): Array<Record<string, null | number | bigint | string | Uint8Array>>;
+    get(...bindings: string[]): Record<string, null | number | bigint | string | Uint8Array> | undefined;
+  };
+}
 
 import {
   ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT,
   SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS,
 } from "./scope-command-rotate-composition-schema-v12.ts";
 import {
-  assertNoTemporaryAuthorityObjects,
   compactSqlStructure,
   normalizeSqlStructure,
 } from "./sqlite-schema-sql.ts";
@@ -588,7 +594,24 @@
   "fleet_scope_lifecycle_child_ref",
 ]);
 
-function pragmaInteger(database: DatabaseSync, pragma: string): number {
+function assertNoTemporaryAuthorityObjects(
+  database: AuthoritySchemaSqlV12,
+  protectedTableNames: readonly string[],
+  authorityName: string,
+): void {
+  if (protectedTableNames.length === 0) throw new Error(authorityName + " has no protected names");
+  // The complete authority composition permits neither an auxiliary database nor any TEMP object.
+  const databases = database.prepare("PRAGMA database_list").all();
+  if (databases.some((row) => row.name !== "main" && row.name !== "temp") ||
+      databases.filter((row) => row.name === "main").length !== 1) {
+    throw new Error(authorityName + " rejects attached databases");
+  }
+  if (database.prepare("SELECT 1 FROM sqlite_temp_schema LIMIT 1").get() !== undefined) {
+    throw new Error(authorityName + " rejects TEMP objects");
+  }
+}
+
+function pragmaInteger(database: AuthoritySchemaSqlV12, pragma: string): number {
   const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
   const value = row?.[pragma];
   if (typeof value !== "number" || !Number.isSafeInteger(value)) {
@@ -597,7 +620,7 @@
   return value;
 }
 
-function assertAuthorityConnection(database: DatabaseSync, requireWriter: boolean): void {
+function assertAuthorityConnection(database: AuthoritySchemaSqlV12, requireWriter: boolean): void {
   if (pragmaInteger(database, "foreign_keys") !== 1) {
     throw new Error("schema-v12 scope-command authority requires PRAGMA foreign_keys = 1");
   }
@@ -607,6 +630,12 @@
   if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
     throw new Error("schema-v12 scope-command authority requires PRAGMA ignore_check_constraints = 0");
   }
+  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
+    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
+  }
+  if (pragmaInteger(database, "trusted_schema") !== 0) {
+    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
+  }
   if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
     throw new Error("schema-v12 scope-command authority installer requires a writer connection");
   }
@@ -615,7 +644,7 @@
 type RequiredColumn = readonly [name: string, type: "TEXT" | "INTEGER" | "BLOB", notNull: 0 | 1];
 
 function assertRequiredColumns(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   required: readonly RequiredColumn[],
 ): void {
@@ -644,7 +673,7 @@
   }
 }
 
-function hasUniqueColumns(database: DatabaseSync, tableName: string, columns: readonly string[]): boolean {
+function hasUniqueColumns(database: AuthoritySchemaSqlV12, tableName: string, columns: readonly string[]): boolean {
   const indexes = database.prepare(
     `PRAGMA main.index_list(${JSON.stringify(tableName)})`,
   ).all() as Array<{
@@ -681,7 +710,7 @@
 }
 
 function assertUniqueColumns(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   columns: readonly string[],
 ): void {
@@ -693,7 +722,7 @@
 }
 
 function assertDeferredForeignKeyText(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   expectedSqlFragment: string,
 ): void {
@@ -709,7 +738,7 @@
 }
 
 function assertExactForeignKey(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   parentTable: string,
   mappings: readonly (readonly [from: string, to: string])[],
@@ -745,7 +774,7 @@
   }
 }
 
-function assertParentContracts(database: DatabaseSync): void {
+function assertParentContracts(database: AuthoritySchemaSqlV12): void {
   assertRequiredColumns(database, "route_scopes", [
     ["scope_id", "TEXT", 1],
     ["next_command_claim_epoch", "INTEGER", 1],
@@ -872,7 +901,7 @@
 }
 
 function assertSchemaObjects(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   composition: "standalone" | "rotate" | "full",
 ): void {
   // This owned table is the structural parent of the final-v12 claim-owned
@@ -962,7 +991,7 @@
  * guards, mutation-admission guards, and concrete rotate authority before writing
  * the route-authority v12 migration row.
  */
-export function installScopeCommandAuthoritySchemaV12(database: DatabaseSync): void {
+export function installScopeCommandAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
   assertAuthorityConnection(database, true);
   assertNoTemporaryAuthorityObjects(
     database,
@@ -996,7 +1025,7 @@
  * is not a caller-supplied auxiliary-object allowlist.
  */
 export function assertScopeCommandAuthoritySchemaV12(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   composition: "standalone" | "rotate" | "full" = "standalone",
 ): void {
   assertAuthorityConnection(database, false);

--- a/src/rotate-authority-schema-v12.ts
+++ b/src/rotate-authority-schema-v12.ts
@@ -1,13 +1,12 @@
-import type { DatabaseSync } from "node:sqlite";
+import type { AuthoritySchemaSqlV12 } from "./scope-command-authority-schema-v12.ts";
 
-import { assertDeploymentBindingAuthoritySchemaV12 } from "./deployment-binding-authority-schema-v12.ts";
+import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "./deployment-binding-authority-v4-schema.ts";
 import {
   assertScopeCommandAuthoritySchemaV12,
   installScopeCommandAuthoritySchemaV12,
 } from "./scope-command-authority-schema-v12.ts";
 import { ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT } from "./scope-command-rotate-composition-schema-v12.ts";
 import {
-  assertNoTemporaryAuthorityObjects,
   compactSqlStructure,
   normalizeSqlStructure,
 } from "./sqlite-schema-sql.ts";
@@ -1305,7 +1304,24 @@
   ...SHARED_CONCRETE_SPECS.map((spec) => spec.tableName),
 ]);
 
-function pragmaInteger(database: DatabaseSync, pragma: string): number {
+function assertNoTemporaryAuthorityObjects(
+  database: AuthoritySchemaSqlV12,
+  protectedTableNames: readonly string[],
+  authorityName: string,
+): void {
+  if (protectedTableNames.length === 0) throw new Error(authorityName + " has no protected names");
+  // The complete authority composition permits neither an auxiliary database nor any TEMP object.
+  const databases = database.prepare("PRAGMA database_list").all();
+  if (databases.some((row) => row.name !== "main" && row.name !== "temp") ||
+      databases.filter((row) => row.name === "main").length !== 1) {
+    throw new Error(authorityName + " rejects attached databases");
+  }
+  if (database.prepare("SELECT 1 FROM sqlite_temp_schema LIMIT 1").get() !== undefined) {
+    throw new Error(authorityName + " rejects TEMP objects");
+  }
+}
+
+function pragmaInteger(database: AuthoritySchemaSqlV12, pragma: string): number {
   const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
   const value = row?.[pragma];
   if (typeof value !== "number" || !Number.isSafeInteger(value)) {
@@ -1314,7 +1330,7 @@
   return value;
 }
 
-function assertAuthorityConnection(database: DatabaseSync, requireWriter: boolean): void {
+function assertAuthorityConnection(database: AuthoritySchemaSqlV12, requireWriter: boolean): void {
   if (pragmaInteger(database, "foreign_keys") !== 1) {
     throw new Error("schema-v12 rotate authority requires PRAGMA foreign_keys = 1");
   }
@@ -1324,12 +1340,33 @@
   if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
     throw new Error("schema-v12 rotate authority requires PRAGMA ignore_check_constraints = 0");
   }
+  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
+    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
+  }
+  if (pragmaInteger(database, "trusted_schema") !== 0) {
+    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
+  }
   if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
     throw new Error("schema-v12 rotate authority installer requires a writer connection");
   }
 }
 
-function tableSchemaSql(database: DatabaseSync, tableName: string): string {
+function assertFrozenALocalBindingV4(database: AuthoritySchemaSqlV12): void {
+  for (const expected of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) {
+    const match = /^CREATE (TABLE|TRIGGER) ([a-z0-9_]+)/u.exec(expected);
+    if (match === null) throw new Error("invalid frozen v4 schema inventory");
+    const row = database.prepare(
+      "SELECT type, sql FROM main.sqlite_schema WHERE name = ?",
+    ).get(match[2]!);
+    if (row === undefined || row.type !== match[1]!.toLowerCase() ||
+        typeof row.sql !== "string" ||
+        normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected)) {
+      throw new Error("schema-v12 rotate authority requires exact frozen A-local v4: " + match[2]);
+    }
+  }
+}
+
+function tableSchemaSql(database: AuthoritySchemaSqlV12, tableName: string): string {
   const row = database.prepare(
     "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?",
   ).get(tableName) as { readonly sql?: unknown } | undefined;
@@ -1340,7 +1377,7 @@
 }
 
 function assertRequiredColumns(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   required: readonly RequiredColumn[],
 ): void {
@@ -1372,7 +1409,7 @@
 }
 
 function assertExactForeignKey(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   parentTable: string,
   mappings: readonly (readonly [from: string, to: string])[],
@@ -1442,7 +1479,7 @@
   ["rotate_immutable_child_digest", "immutable_child_digest"],
 ] as const);
 
-function assertSharedConcreteFragments(database: DatabaseSync): void {
+function assertSharedConcreteFragments(database: AuthoritySchemaSqlV12): void {
   const fkFrom = CONCRETE_CHILD_FK_MAPPINGS.map(([from]) => from).join(",");
   const fkTo = CONCRETE_CHILD_FK_MAPPINGS.map(([, to]) => to).join(",");
   const deferredForeignKey = compactSqlStructure(
@@ -1471,7 +1508,7 @@
   }
 }
 
-function assertSchemaObjects(database: DatabaseSync): void {
+function assertSchemaObjects(database: AuthoritySchemaSqlV12): void {
   const triggerObjects = SCHEMA_OBJECTS.filter((object) => object.type === "trigger");
   const triggerCount = triggerObjects.length;
   if (SCHEMA_OBJECTS.length !== 48 || triggerCount !== 42) {
@@ -1569,14 +1606,14 @@
  * It does not publish a v12 migration marker and does not implement a controller,
  * CLI, recovery command, or compatibility migration.
  */
-export function installRotateAuthoritySchemaV12(database: DatabaseSync): void {
+export function installRotateAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
   assertAuthorityConnection(database, true);
   assertNoTemporaryAuthorityObjects(
     database,
     PROTECTED_TEMP_TABLE_NAMES,
     "schema-v12 rotate authority",
   );
-  assertDeploymentBindingAuthoritySchemaV12(database);
+  assertFrozenALocalBindingV4(database);
   assertSharedConcreteFragments(database);
 
   database.exec("SAVEPOINT install_rotate_authority_schema_v12");
@@ -1602,7 +1639,7 @@
 
 /** Fails closed on connection drift, parent-fragment drift, or any changed owned object. */
 export function assertRotateAuthoritySchemaV12(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   composition: "rotate" | "full" = "rotate",
 ): void {
   assertAuthorityConnection(database, false);
@@ -1611,7 +1648,7 @@
     PROTECTED_TEMP_TABLE_NAMES,
     "schema-v12 rotate authority",
   );
-  assertDeploymentBindingAuthoritySchemaV12(database);
+  assertFrozenALocalBindingV4(database);
   assertSharedConcreteFragments(database);
   assertScopeCommandAuthoritySchemaV12(database, composition);
   assertSchemaObjects(database);

--- a/src/scope-claim-recovery-authority-schema-v12.ts
+++ b/src/scope-claim-recovery-authority-schema-v12.ts
@@ -1,9 +1,8 @@
-import type { DatabaseSync } from "node:sqlite";
+import type { AuthoritySchemaSqlV12 } from "./scope-command-authority-schema-v12.ts";
 
 import { assertRotateAuthoritySchemaV12 } from "./rotate-authority-schema-v12.ts";
 import { SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS } from "./scope-command-rotate-composition-schema-v12.ts";
 import {
-  assertNoTemporaryAuthorityObjects,
   normalizeSqlStructure,
 } from "./sqlite-schema-sql.ts";
 
@@ -373,7 +372,24 @@
   "fleet_rotate_recovery",
 ]);
 
-function pragmaInteger(database: DatabaseSync, pragma: string): number {
+function assertNoTemporaryAuthorityObjects(
+  database: AuthoritySchemaSqlV12,
+  protectedTableNames: readonly string[],
+  authorityName: string,
+): void {
+  if (protectedTableNames.length === 0) throw new Error(authorityName + " has no protected names");
+  // The complete authority composition permits neither an auxiliary database nor any TEMP object.
+  const databases = database.prepare("PRAGMA database_list").all();
+  if (databases.some((row) => row.name !== "main" && row.name !== "temp") ||
+      databases.filter((row) => row.name === "main").length !== 1) {
+    throw new Error(authorityName + " rejects attached databases");
+  }
+  if (database.prepare("SELECT 1 FROM sqlite_temp_schema LIMIT 1").get() !== undefined) {
+    throw new Error(authorityName + " rejects TEMP objects");
+  }
+}
+
+function pragmaInteger(database: AuthoritySchemaSqlV12, pragma: string): number {
   const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
   const value = row?.[pragma];
   if (typeof value !== "number" || !Number.isSafeInteger(value)) {
@@ -382,7 +398,7 @@
   return value;
 }
 
-function assertAuthorityConnection(database: DatabaseSync, requireWriter: boolean): void {
+function assertAuthorityConnection(database: AuthoritySchemaSqlV12, requireWriter: boolean): void {
   if (pragmaInteger(database, "foreign_keys") !== 1) {
     throw new Error("schema-v12 scope-claim recovery requires PRAGMA foreign_keys = 1");
   }
@@ -392,13 +408,19 @@
   if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
     throw new Error("schema-v12 scope-claim recovery requires PRAGMA ignore_check_constraints = 0");
   }
+  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
+    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
+  }
+  if (pragmaInteger(database, "trusted_schema") !== 0) {
+    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
+  }
   if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
     throw new Error("schema-v12 scope-claim recovery installer requires a writer connection");
   }
 }
 
 function assertRequiredColumns(
-  database: DatabaseSync,
+  database: AuthoritySchemaSqlV12,
   tableName: string,
   required: readonly RequiredColumn[],
 ): void {
@@ -427,7 +449,7 @@
   }
 }
 
-function assertParentContracts(database: DatabaseSync): void {
+function assertParentContracts(database: AuthoritySchemaSqlV12): void {
   assertRequiredColumns(database, "route_scopes", [
     ["scope_id", "TEXT", 1],
     ["epoch", "INTEGER", 1],
@@ -441,7 +463,7 @@
   ]);
 }
 
-function assertExactRecoveryForeignKey(database: DatabaseSync): void {
+function assertExactRecoveryForeignKey(database: AuthoritySchemaSqlV12): void {
   const expected = [
     ["scope_claim_id", "claim_id"],
     ["expected_claim_epoch", "claim_epoch"],
@@ -481,7 +503,7 @@
   }
 }
 
-function assertSchemaObjects(database: DatabaseSync): void {
+function assertSchemaObjects(database: AuthoritySchemaSqlV12): void {
   const tableCount = SCHEMA_OBJECTS.filter((object) => object.type === "table").length;
   const triggerCount = SCHEMA_OBJECTS.filter((object) => object.type === "trigger").length;
   if (SCHEMA_OBJECTS.length !== 9 || tableCount !== 1 || triggerCount !== 8) {
@@ -552,7 +574,7 @@
  * the exact rotate fragment already exists. This intermediate slice publishes
  * no migration marker and exposes no controller or recovery command.
  */
-export function installScopeClaimRecoveryAuthoritySchemaV12(database: DatabaseSync): void {
+export function installScopeClaimRecoveryAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
   assertAuthorityConnection(database, true);
   assertNoTemporaryAuthorityObjects(
     database,
@@ -584,7 +606,7 @@
 }
 
 /** Fails closed on parent drift, TEMP/auxiliary drift, or any changed owned object. */
-export function assertScopeClaimRecoveryAuthoritySchemaV12(database: DatabaseSync): void {
+export function assertScopeClaimRecoveryAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
   assertAuthorityConnection(database, false);
   assertNoTemporaryAuthorityObjects(
     database,

--- a/src/platform/session-authority-schema-facade-v12.test.ts
+++ b/src/platform/session-authority-schema-facade-v12.test.ts
@@ -0,0 +1,113 @@
+/** Drafting-only facade controls; empty databases are not final parent fixtures. */
+import assert from "node:assert/strict";
+import { DatabaseSync } from "node:sqlite";
+import test from "node:test";
+import BetterSqlite from "better-sqlite3";
+import {
+  installScopeCommandAuthoritySchemaV12,
+  type AuthoritySchemaSqlV12,
+} from "../scope-command-authority-schema-v12.ts";
+import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
+import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";
+
+type Row = Record<string, null | number | bigint | string | Uint8Array>;
+const installers = [
+  ["scope", installScopeCommandAuthoritySchemaV12],
+  ["rotate", installRotateAuthoritySchemaV12],
+  ["recovery", installScopeClaimRecoveryAuthoritySchemaV12],
+] as const;
+const unsafe = [
+  ["foreign_keys", 0],
+  ["recursive_triggers", 0],
+  ["ignore_check_constraints", 1],
+  ["defer_foreign_keys", 1],
+  ["trusted_schema", 1],
+  ["query_only", 1],
+] as const;
+
+for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
+  function open() {
+    const node = driver === "node:sqlite" ? new DatabaseSync(":memory:") : undefined;
+    const better = driver === "better-sqlite3" ? new BetterSqlite(":memory:") : undefined;
+    // Exactly the schema-install operations; no cast between native driver classes.
+    const facade: AuthoritySchemaSqlV12 = Object.freeze({
+      exec(sql: string): void {
+        if (node !== undefined) node.exec(sql);
+        else better!.exec(sql);
+      },
+      prepare(sql: string) {
+        if (node !== undefined) {
+          const statement = node.prepare(sql);
+          return Object.freeze({
+            all: (...bindings: string[]): Row[] => statement.all(...bindings),
+            get: (...bindings: string[]): Row | undefined => statement.get(...bindings),
+          });
+        }
+        const statement = better!.prepare<string[], Row>(sql);
+        return Object.freeze({
+          all: (...bindings: string[]): Row[] => statement.all(...bindings),
+          get: (...bindings: string[]): Row | undefined => statement.get(...bindings),
+        });
+      },
+    });
+    facade.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; " +
+      "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; " +
+      "PRAGMA trusted_schema=OFF; PRAGMA query_only=OFF;");
+    return {
+      facade,
+      close() { node?.close(); better?.close(); },
+    };
+  }
+
+  for (const [owner, install] of installers) {
+    test(`${driver} ${owner}: safe facade reaches the genuinely missing parent without writing`, () => {
+      const database = open();
+      try {
+        assert.throws(() => install(database.facade), owner === "scope"
+          ? /route_scopes.scope_id is incompatible/u
+          : /requires exact frozen A-local v4/u);
+        assert.deepEqual(database.facade.prepare("SELECT name FROM main.sqlite_schema").all(), []);
+        assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
+      } finally { database.close(); }
+    });
+    for (const [pragma, value] of unsafe) {
+      test(`${driver} ${owner}: ${pragma}=${value} rejects before parent inspection`, () => {
+        const database = open();
+        try {
+          database.facade.exec(`PRAGMA ${pragma}=${value}`);
+          assert.throws(() => install(database.facade), pragma === "query_only"
+            ? /requires a writer connection/u : new RegExp(`PRAGMA ${pragma} = `, "u"));
+          assert.deepEqual(database.facade.prepare("SELECT name FROM main.sqlite_schema").all(), []);
+          assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
+        } finally { database.close(); }
+      });
+    }
+    for (const namespace of ["TEMP", "attached"] as const) {
+      test(`${driver} ${owner}: ${namespace} rejects before missing parent`, () => {
+        const database = open();
+        try {
+          database.facade.exec(namespace === "TEMP"
+            ? "CREATE TEMP VIEW unrelated AS SELECT 1"
+            : "ATTACH DATABASE ':memory:' AS extra");
+          assert.throws(() => install(database.facade), namespace === "TEMP"
+            ? /rejects TEMP objects/u : /rejects attached databases/u);
+          assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
+        } finally { database.close(); }
+      });
+    }
+    test(`${driver} ${owner}: driver INTEGER represented as text is not coerced`, () => {
+      const database = open();
+      try {
+        const fault: AuthoritySchemaSqlV12 = Object.freeze({
+          exec: database.facade.exec,
+          prepare(sql: string) {
+            if (sql !== "PRAGMA foreign_keys") return database.facade.prepare(sql);
+            return Object.freeze({ all: () => [{ foreign_keys: "1" }], get: () => ({ foreign_keys: "1" }) });
+          },
+        });
+        assert.throws(() => install(fault), /did not return an integer for PRAGMA foreign_keys/u);
+        assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
+      } finally { database.close(); }
+    });
+  }
+}
```

