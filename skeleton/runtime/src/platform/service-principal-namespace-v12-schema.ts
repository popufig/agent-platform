/**
 * Markerless authority-v12 service-principal attribution namespace seam.
 *
 * This fragment owns only the four-object namespace carrier and its local
 * no-replace, immutable, and retained guards selected by Decision #49. It reads the
 * already-implemented publication catalog solely to fail closed after the
 * `registry:7` seal. Initializer seed validation/writing, well-formed UTF-8
 * validation, consumers, marker writing, reopen, and the global manifest are
 * deliberately owned by later publication fragments.
 *
 * SQLite can enforce the stored TEXT byte length and NUL exclusion below, but
 * it can store malformed UTF-8 cast to TEXT. The future trusted initializer
 * codec and completed-reopen path must reject malformed UTF-8 fatally.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface ServicePrincipalNamespaceV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

interface ServicePrincipalNamespaceV12TableObject
  extends ServicePrincipalNamespaceV12SchemaObject {
  readonly type: "table";
}

interface ServicePrincipalNamespaceV12TriggerObject
  extends ServicePrincipalNamespaceV12SchemaObject {
  readonly type: "trigger";
}

function schemaObject<
  const Type extends ServicePrincipalNamespaceV12SchemaObject["type"],
>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<ServicePrincipalNamespaceV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const TABLE_NAME = "platform_service_principals";

const TABLE = schemaObject(
  "table",
  TABLE_NAME,
  TABLE_NAME,
  `CREATE TABLE platform_service_principals (
  service_principal_id TEXT COLLATE BINARY PRIMARY KEY CHECK (
    typeof(service_principal_id) = 'text'
    AND length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(service_principal_id, char(0)) = 0
  )
) STRICT, WITHOUT ROWID`,
);

const NO_REPLACE = schemaObject(
  "trigger",
  "platform_service_principals_no_replace",
  TABLE_NAME,
  `CREATE TRIGGER platform_service_principals_no_replace
BEFORE INSERT ON platform_service_principals
WHEN EXISTS (
  SELECT 1
  FROM platform_service_principals
)
OR EXISTS (
  SELECT 1
  FROM platform_schema_migrations AS marker
  WHERE marker.component COLLATE BINARY IS 'registry' COLLATE BINARY
    AND marker.version IS 7
)
BEGIN
  SELECT RAISE(ABORT, 'service-principal namespace is sealed or already populated');
END`,
);

const IMMUTABLE = schemaObject(
  "trigger",
  "platform_service_principals_immutable",
  TABLE_NAME,
  `CREATE TRIGGER platform_service_principals_immutable
BEFORE UPDATE ON platform_service_principals
BEGIN
  SELECT RAISE(ABORT, 'service-principal namespace rows are immutable');
END`,
);

const RETAINED = schemaObject(
  "trigger",
  "platform_service_principals_retained",
  TABLE_NAME,
  `CREATE TRIGGER platform_service_principals_retained
BEFORE DELETE ON platform_service_principals
BEGIN
  SELECT RAISE(ABORT, 'service-principal namespace rows are retained');
END`,
);

type ServicePrincipalNamespaceV12ObjectInventory = readonly [
  ServicePrincipalNamespaceV12TableObject,
  ServicePrincipalNamespaceV12TriggerObject,
  ServicePrincipalNamespaceV12TriggerObject,
  ServicePrincipalNamespaceV12TriggerObject,
];

export const SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS = Object.freeze([
  TABLE,
  NO_REPLACE,
  IMMUTABLE,
  RETAINED,
]) satisfies ServicePrincipalNamespaceV12ObjectInventory;

export const SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "service-principal-namespace-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class ServicePrincipalNamespaceV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServicePrincipalNamespaceV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
}

function schemaScopeQuery(schemaTable: "sqlite_schema" | "sqlite_temp_schema"): {
  readonly sql: string;
  readonly bindings: readonly string[];
} {
  const names = SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE IS ? COLLATE NOCASE
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, TABLE_NAME],
  };
}

/**
 * Assert this fragment's exact installation-phase manifest. Run after the
 * publication catalog and before consumer or global-manifest fragments.
 */
export function assertServicePrincipalNamespaceV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new ServicePrincipalNamespaceV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }
  const databases = read.queryAll<{ readonly name: unknown }>(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  );
  const attached = databases.filter(
    (database) => database.name !== "main" && database.name !== "temp",
  );
  if (attached.length > 0) {
    throw new ServicePrincipalNamespaceV12SchemaError(
      `attached schemas are outside service-principal-namespace-v12 ownership: ${attached.map((database) => JSON.stringify(database.name)).join(", ")}`,
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new ServicePrincipalNamespaceV12SchemaError(
        `unexpected service-principal-namespace-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new ServicePrincipalNamespaceV12SchemaError(
        `duplicate service-principal-namespace-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new ServicePrincipalNamespaceV12SchemaError(
        `service-principal-namespace-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new ServicePrincipalNamespaceV12SchemaError(
      `missing service-principal-namespace-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temporary.length > 0) {
    throw new ServicePrincipalNamespaceV12SchemaError(
      `TEMP schema shadows service-principal-namespace-v12 ownership: ${temporary.map((row) => row.name).join(", ")}`,
    );
  }
}
