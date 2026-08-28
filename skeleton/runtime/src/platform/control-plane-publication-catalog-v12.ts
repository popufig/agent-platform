import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";
import {
  REGISTRY_V7_COMPONENT_VERSION,
  ROUTE_TURN_AUTHORITY_V12_COMPONENT_VERSION,
} from "./registry-v7-schema-primitives.ts";

export interface ControlPlaneSchemaObject {
  readonly type: "table" | "index" | "trigger" | "view";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

const MIGRATIONS_TABLE_SQL = `CREATE TABLE platform_schema_migrations (
  component TEXT NOT NULL PRIMARY KEY CHECK (
    component IN ('registry', 'route-turn-authority')
    AND instr(component, char(0)) = 0
  ),
  version INTEGER NOT NULL,
  applied_at_ms INTEGER NOT NULL CHECK (applied_at_ms >= 0),
  CHECK (
    (component = 'registry' AND version = ${REGISTRY_V7_COMPONENT_VERSION})
    OR
    (component = 'route-turn-authority' AND version = ${ROUTE_TURN_AUTHORITY_V12_COMPONENT_VERSION})
  )
) STRICT, WITHOUT ROWID`;

export const CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS: readonly ControlPlaneSchemaObject[] =
  Object.freeze([
    Object.freeze({
      type: "table" as const,
      name: "platform_schema_migrations",
      table: "platform_schema_migrations",
      sql: MIGRATIONS_TABLE_SQL,
    }),
    Object.freeze({
      type: "trigger" as const,
      name: "platform_schema_migrations_no_update",
      table: "platform_schema_migrations",
      sql: `CREATE TRIGGER platform_schema_migrations_no_update
BEFORE UPDATE ON platform_schema_migrations
BEGIN
  SELECT RAISE(ABORT, 'control-plane publication markers are immutable');
END`,
    }),
    Object.freeze({
      type: "trigger" as const,
      name: "platform_schema_migrations_no_replace",
      table: "platform_schema_migrations",
      sql: `CREATE TRIGGER platform_schema_migrations_no_replace
BEFORE INSERT ON platform_schema_migrations
WHEN EXISTS (
  SELECT 1 FROM platform_schema_migrations WHERE component = NEW.component
)
BEGIN
  SELECT RAISE(ABORT, 'control-plane publication markers cannot be replaced');
END`,
    }),
    Object.freeze({
      type: "trigger" as const,
      name: "platform_schema_migrations_no_delete",
      table: "platform_schema_migrations",
      sql: `CREATE TRIGGER platform_schema_migrations_no_delete
BEFORE DELETE ON platform_schema_migrations
BEGIN
  SELECT RAISE(ABORT, 'control-plane publication markers are retained');
END`,
    }),
  ]);

/**
 * Global publication catalog fragment. It is deliberately not Registry-owned
 * and writes no component marker by itself.
 */
export const CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "control-plane-publication-catalog-v12",
    install(sql: PublicationMutationSql) {
      for (const object of CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });
