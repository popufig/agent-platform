import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertRegistryV7CoreSchema,
  REGISTRY_V7_CORE_LIMITS,
  REGISTRY_V7_CORE_SCHEMA_FRAGMENT,
  REGISTRY_V7_CORE_SCHEMA_OBJECTS,
  REGISTRY_V7_CORE_TABLE_NAMES,
} from "./registry-v7-core-schema.ts";
import {
  bareSha256CheckSql,
  registryV7PlatformIdCheckSql,
  type RegistryV7PlatformIdDomain,
} from "./registry-v7-schema-primitives.ts";

function configuredDatabase(foreignKeys = true): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: foreignKeys,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(
    `PRAGMA foreign_keys = ${foreignKeys ? "ON" : "OFF"};
     PRAGMA recursive_triggers = ON;
     PRAGMA ignore_check_constraints = OFF;
     PRAGMA defer_foreign_keys = OFF;
     PRAGMA trusted_schema = OFF;`,
  );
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

function installCore(
  database: DatabaseSync,
  afterExecute: () => void = () => {},
): void {
  const facade: PublicationMutationSql = {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "core DDL must remain in the caller's transaction");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "core DDL may not end the caller's transaction");
      afterExecute();
    },
    withSavepoint<Result>(): Result {
      assert.fail("the Registry-v7 core fragment must leave savepoints to its caller");
    },
  };
  REGISTRY_V7_CORE_SCHEMA_FRAGMENT.install(facade);
}

function tableSql(name: string): string {
  const object = REGISTRY_V7_CORE_SCHEMA_OBJECTS.find(
    (candidate) => candidate.type === "table" && candidate.name === name,
  );
  assert.ok(object, `missing table manifest entry ${name}`);
  return object.sql;
}

function triggerSql(name: string): string {
  const object = REGISTRY_V7_CORE_SCHEMA_OBJECTS.find(
    (candidate) => candidate.type === "trigger" && candidate.name === name,
  );
  assert.ok(object, `missing trigger manifest entry ${name}`);
  return object.sql;
}

function withIsolatedTable(name: string, body: (database: DatabaseSync) => void): void {
  const database = configuredDatabase(false);
  try {
    database.prepare(tableSql(name)).run();
    body(database);
  } finally {
    database.close();
  }
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

const id = (prefix: string, character: string): string => prefix + character.repeat(22);
const AGENT_ID = id("agt_", "A");
const ACTOR_ID = id("act_", "B");
const AUTH_SESSION_ID = id("was_", "C");
const AGENT_ASSERTION_ID = id("asn_", "D");
const CONFIG_ASSERTION_ID = id("asn_", "E");
const SESSION_ASSERTION_ID = id("asn_", "F");
const SESSION_ID = id("ses_", "G");
const TRACE_ID = id("trc_", "H");
const DIGEST = "a".repeat(64);

type FixedFieldKind = RegistryV7PlatformIdDomain | "bareSha256";

interface ForeignKeyMapping {
  readonly from: string;
  readonly to: string;
}

interface FixedFieldBase {
  readonly table: string;
  readonly column: string;
  readonly kind: FixedFieldKind;
  readonly nullable: boolean;
}

interface LocalFixedField extends FixedFieldBase {
  readonly mode: "LOCAL_CHECK";
  readonly guardSql?: string;
}

interface DirectFixedField extends FixedFieldBase {
  readonly mode: "DIRECT_FK_TO_LOCAL_CHECKED_PARENT";
  readonly parent: Readonly<{ table: string; column: string }>;
  readonly foreignKey: readonly ForeignKeyMapping[];
  readonly guardSql?: string;
}

type FixedFieldProvenance = Readonly<LocalFixedField | DirectFixedField>;

function localField(
  table: string,
  column: string,
  kind: FixedFieldKind,
  options: Readonly<{ nullable?: boolean; guardSql?: string }> = {},
): FixedFieldProvenance {
  return Object.freeze({
    table,
    column,
    kind,
    mode: "LOCAL_CHECK" as const,
    nullable: options.nullable ?? false,
    ...(options.guardSql === undefined ? {} : { guardSql: options.guardSql }),
  });
}

function directField(
  table: string,
  column: string,
  kind: FixedFieldKind,
  parentTable: string,
  parentColumn: string,
  foreignKey: readonly ForeignKeyMapping[],
  options: Readonly<{ nullable?: boolean; guardSql?: string }> = {},
): FixedFieldProvenance {
  return Object.freeze({
    table,
    column,
    kind,
    mode: "DIRECT_FK_TO_LOCAL_CHECKED_PARENT" as const,
    nullable: options.nullable ?? false,
    parent: Object.freeze({ table: parentTable, column: parentColumn }),
    foreignKey,
    ...(options.guardSql === undefined ? {} : { guardSql: options.guardSql }),
  });
}

function frozenForeignKey(
  ...mappings: ReadonlyArray<readonly [from: string, to: string]>
): readonly ForeignKeyMapping[] {
  return Object.freeze(mappings.map(([from, to]) => Object.freeze({ from, to })));
}

const FK_ORG_AGENT = frozenForeignKey(["org_id", "org_id"], ["agent_id", "agent_id"]);
const FK_ORG_AGENT_CONFIG = frozenForeignKey(
  ["org_id", "org_id"],
  ["agent_id", "agent_id"],
  ["config_version", "config_version"],
);
const FK_ORG_AGENT_ASSET = frozenForeignKey(
  ["org_id", "org_id"],
  ["agent_id", "agent_id"],
  ["asset_version_id", "asset_version_id"],
  ["asset_kind", "asset_kind"],
);
const FK_ORG_AGENT_ASSET_DIGEST = frozenForeignKey(
  ["org_id", "org_id"],
  ["agent_id", "agent_id"],
  ["asset_version_id", "asset_version_id"],
  ["asset_kind", "asset_kind"],
  ["asset_digest", "asset_digest"],
);
const FK_ORG_AGENT_SESSION = frozenForeignKey(
  ["org_id", "org_id"],
  ["agent_id", "agent_id"],
  ["session_id", "session_id"],
);
const FK_ORG_ACTOR = frozenForeignKey(["org_id", "org_id"], ["actor_id", "actor_id"]);
const FK_ORG_AUTH_SESSION = frozenForeignKey(
  ["org_id", "org_id"],
  ["auth_session_id", "auth_session_id"],
);
const FK_CONVERSATION_AGENT = frozenForeignKey(
  ["org_id", "org_id"],
  ["application_id", "application_id"],
  ["conversation_id", "conversation_id"],
  ["agent_id", "agent_id"],
);
const FK_ACTOR_ASSERTION = frozenForeignKey(["actor_assertion_id", "assertion_id"]);

const toolAssetLocalGuard = `asset_kind = 'TOOL_MANIFEST'
      AND ${registryV7PlatformIdCheckSql("asset_version_id", "toolManifestVersion")}`;
const skillAssetLocalGuard = `asset_kind = 'SKILL'
      AND ${registryV7PlatformIdCheckSql("asset_version_id", "skillVersion")}`;
const actorSubjectLocalGuard = (column: "subject_id" | "matched_subject_id"): string => {
  const kindColumn = column === "subject_id" ? "subject_kind" : "matched_subject_kind";
  const issuerColumn = column === "subject_id" ? "subject_issuer" : "matched_subject_issuer";
  return `${kindColumn} = 'ACTOR' AND ${issuerColumn} = '' AND ${registryV7PlatformIdCheckSql(column, "actor")}`;
};
const assetKindGuard = `asset_kind IN ('TOOL_MANIFEST', 'SKILL')`;

/**
 * Exhaustive Registry-v7 fixed-field obligations: 69 domain/digest proofs over
 * 67 physical columns. The two asset-version columns each carry both the Tool
 * and Skill conditional domains.
 */
const FIXED_FIELD_PROVENANCE: readonly FixedFieldProvenance[] = Object.freeze([
  localField("platform_registry_settings", "setting_value", "bareSha256"),

  localField("platform_agents", "agent_id", "agent"),
  localField("platform_agents", "created_by_actor_id", "actor"),
  localField("platform_agents", "created_by_actor_assertion_id", "assertion"),
  localField("platform_agents", "created_trace_id", "trace"),

  localField("platform_agent_config_versions", "agent_id", "agent"),
  localField("platform_agent_config_versions", "configuration_digest", "bareSha256"),
  localField("platform_agent_config_versions", "created_by_actor_id", "actor"),
  localField("platform_agent_config_versions", "created_by_actor_assertion_id", "assertion"),
  localField("platform_agent_config_versions", "created_trace_id", "trace"),

  localField("platform_agent_asset_versions", "agent_id", "agent"),
  localField("platform_agent_asset_versions", "asset_version_id", "toolManifestVersion", {
    guardSql: toolAssetLocalGuard,
  }),
  localField("platform_agent_asset_versions", "asset_version_id", "skillVersion", {
    guardSql: skillAssetLocalGuard,
  }),
  localField("platform_agent_asset_versions", "asset_digest", "bareSha256"),
  localField("platform_agent_asset_versions", "created_trace_id", "trace"),

  directField(
    "platform_tool_manifest_version_content", "agent_id", "agent",
    "platform_agent_asset_versions", "agent_id", FK_ORG_AGENT_ASSET,
  ),
  directField(
    "platform_tool_manifest_version_content", "asset_version_id", "toolManifestVersion",
    "platform_agent_asset_versions", "asset_version_id", FK_ORG_AGENT_ASSET,
    { guardSql: `asset_kind = 'TOOL_MANIFEST'` },
  ),

  directField(
    "platform_skill_version_files", "agent_id", "agent",
    "platform_agent_asset_versions", "agent_id", FK_ORG_AGENT_ASSET,
  ),
  directField(
    "platform_skill_version_files", "asset_version_id", "skillVersion",
    "platform_agent_asset_versions", "asset_version_id", FK_ORG_AGENT_ASSET,
    { guardSql: `asset_kind = 'SKILL'` },
  ),

  directField(
    "platform_agent_config_asset_refs", "agent_id", "agent",
    "platform_agent_config_versions", "agent_id", FK_ORG_AGENT_CONFIG,
  ),
  directField(
    "platform_agent_config_asset_refs", "asset_version_id", "toolManifestVersion",
    "platform_agent_asset_versions", "asset_version_id", FK_ORG_AGENT_ASSET_DIGEST,
    { guardSql: assetKindGuard },
  ),
  directField(
    "platform_agent_config_asset_refs", "asset_version_id", "skillVersion",
    "platform_agent_asset_versions", "asset_version_id", FK_ORG_AGENT_ASSET_DIGEST,
    { guardSql: assetKindGuard },
  ),
  directField(
    "platform_agent_config_asset_refs", "asset_digest", "bareSha256",
    "platform_agent_asset_versions", "asset_digest", FK_ORG_AGENT_ASSET_DIGEST,
    { guardSql: assetKindGuard },
  ),

  localField("platform_sessions", "agent_id", "agent"),
  localField("platform_sessions", "session_id", "session"),
  localField("platform_sessions", "created_by_actor_id", "actor"),
  localField("platform_sessions", "created_by_actor_assertion_id", "assertion"),
  localField("platform_sessions", "created_trace_id", "trace"),
  localField("platform_sessions", "archived_by_actor_id", "actor", { nullable: true }),
  localField("platform_sessions", "archived_by_actor_assertion_id", "assertion", { nullable: true }),
  localField("platform_sessions", "archived_trace_id", "trace", { nullable: true }),

  localField("platform_audit_events", "event_id", "audit"),
  localField("platform_audit_events", "agent_id", "agent"),
  directField(
    "platform_audit_events", "session_id", "session",
    "platform_sessions", "session_id", FK_ORG_AGENT_SESSION,
    { nullable: true },
  ),
  localField("platform_audit_events", "actor_id", "actor"),
  directField(
    "platform_audit_events", "actor_assertion_id", "assertion",
    "platform_actor_assertions", "assertion_id", FK_ACTOR_ASSERTION,
  ),
  localField("platform_audit_events", "trace_id", "trace"),

  localField("platform_actor_identities", "actor_id", "actor"),
  localField("platform_actor_identities", "provider_subject_digest", "bareSha256"),
  localField("platform_actor_identities", "created_trace_id", "trace"),
  localField("platform_actor_identities", "revoked_trace_id", "trace", { nullable: true }),

  localField("web_auth_sessions", "auth_session_id", "authSession"),
  localField("web_auth_sessions", "token_digest", "bareSha256"),
  directField(
    "web_auth_sessions", "actor_id", "actor",
    "platform_actor_identities", "actor_id", FK_ORG_ACTOR,
  ),
  localField("web_auth_sessions", "created_trace_id", "trace"),
  localField("web_auth_sessions", "revoked_trace_id", "trace", { nullable: true }),

  directField(
    "web_auth_session_subjects", "auth_session_id", "authSession",
    "web_auth_sessions", "auth_session_id", FK_ORG_AUTH_SESSION,
  ),

  localField("web_conversations", "updated_trace_id", "trace"),

  localField("web_conversation_agents", "agent_id", "agent"),
  localField("web_conversation_agents", "updated_trace_id", "trace"),

  directField(
    "web_session_bindings", "agent_id", "agent",
    "platform_sessions", "agent_id", FK_ORG_AGENT_SESSION,
  ),
  directField(
    "web_session_bindings", "session_id", "session",
    "platform_sessions", "session_id", FK_ORG_AGENT_SESSION,
  ),

  directField(
    "web_interaction_action_grants", "agent_id", "agent",
    "web_conversation_agents", "agent_id", FK_CONVERSATION_AGENT,
  ),
  localField("web_interaction_action_grants", "subject_id", "actor", {
    guardSql: actorSubjectLocalGuard("subject_id"),
  }),
  localField("web_interaction_action_grants", "updated_trace_id", "trace"),

  localField("platform_org_admin_action_grants", "subject_id", "actor", {
    guardSql: actorSubjectLocalGuard("subject_id"),
  }),
  localField("platform_org_admin_action_grants", "updated_trace_id", "trace"),

  directField(
    "platform_agent_admin_action_grants", "agent_id", "agent",
    "platform_agents", "agent_id", FK_ORG_AGENT,
  ),
  localField("platform_agent_admin_action_grants", "subject_id", "actor", {
    guardSql: actorSubjectLocalGuard("subject_id"),
  }),
  localField("platform_agent_admin_action_grants", "updated_trace_id", "trace"),

  localField("platform_actor_assertions", "assertion_id", "assertion"),
  directField(
    "platform_actor_assertions", "actor_id", "actor",
    "platform_actor_identities", "actor_id", FK_ORG_ACTOR,
  ),
  directField(
    "platform_actor_assertions", "auth_session_id", "authSession",
    "web_auth_sessions", "auth_session_id", FK_ORG_AUTH_SESSION,
  ),
  directField(
    "platform_actor_assertions", "agent_id", "agent",
    "platform_agents", "agent_id", FK_ORG_AGENT,
  ),
  localField("platform_actor_assertions", "session_id", "session", { nullable: true }),
  localField("platform_actor_assertions", "matched_subject_id", "actor", {
    guardSql: actorSubjectLocalGuard("matched_subject_id"),
  }),
  localField("platform_actor_assertions", "trace_id", "trace"),

  localField("platform_administration_audit_events", "event_id", "administrationAudit"),
  localField("platform_administration_audit_events", "trace_id", "trace"),
]);

interface TableInfoRow {
  readonly name: string;
  readonly notnull: 0 | 1;
}

interface ForeignKeyRow {
  readonly id: number;
  readonly seq: number;
  readonly table: string;
  readonly from: string;
  readonly to: string;
}

interface IndexListRow {
  readonly name: string;
  readonly unique: 0 | 1;
  readonly partial: 0 | 1;
}

interface IndexXInfoRow {
  readonly seqno: number;
  readonly name: string | null;
  readonly coll: string | null;
  readonly key: 0 | 1;
}

const CONDITIONAL_ACTOR_ID_COLUMNS = new Set([
  "web_interaction_action_grants.subject_id",
  "platform_org_admin_action_grants.subject_id",
  "platform_agent_admin_action_grants.subject_id",
  "platform_actor_assertions.matched_subject_id",
]);

const FIXED_FIELD_SUFFIXES = Object.freeze([
  "agent_id",
  "session_id",
  "event_id",
  "actor_id",
  "auth_session_id",
  "assertion_id",
  "trace_id",
  "asset_version_id",
]);

function physicalFieldKey(table: string, column: string): string {
  return `${table}.${column}`;
}

function obligationKey(entry: FixedFieldProvenance): string {
  return `${physicalFieldKey(entry.table, entry.column)}:${entry.kind}`;
}

function isFixedFieldCandidate(table: string, column: string): boolean {
  const key = physicalFieldKey(table, column);
  return key === "platform_registry_settings.setting_value" ||
    CONDITIONAL_ACTOR_ID_COLUMNS.has(key) ||
    column.endsWith("_digest") ||
    FIXED_FIELD_SUFFIXES.some((suffix) => column === suffix || column.endsWith(`_${suffix}`));
}

function pragmaTableInfo(database: DatabaseSync, table: string): readonly TableInfoRow[] {
  assert.match(table, /^[a-z][a-z0-9_]*$/u);
  return database.prepare(`PRAGMA table_xinfo("${table}")`).all() as unknown as TableInfoRow[];
}

function pragmaForeignKeys(database: DatabaseSync, table: string): readonly ForeignKeyRow[] {
  assert.match(table, /^[a-z][a-z0-9_]*$/u);
  return database.prepare(`PRAGMA foreign_key_list("${table}")`).all() as unknown as ForeignKeyRow[];
}

function pragmaIndexes(database: DatabaseSync, table: string): readonly IndexListRow[] {
  assert.match(table, /^[a-z][a-z0-9_]*$/u);
  return database.prepare(`PRAGMA index_list("${table}")`).all() as unknown as IndexListRow[];
}

function pragmaIndexColumns(database: DatabaseSync, index: string): readonly IndexXInfoRow[] {
  assert.match(index, /^[A-Za-z0-9_]+$/u);
  return database.prepare(`PRAGMA index_xinfo("${index}")`).all() as unknown as IndexXInfoRow[];
}

function expectedLocalCheck(entry: LocalFixedField): string {
  return entry.kind === "bareSha256"
    ? bareSha256CheckSql(entry.column)
    : registryV7PlatformIdCheckSql(entry.column, entry.kind);
}

function assertSqlContains(table: string, fragment: string, message: string): void {
  assert.ok(
    normalizeSqlStructure(tableSql(table)).includes(normalizeSqlStructure(fragment)),
    message,
  );
}

function assertFixedFieldProvenance(database: DatabaseSync): void {
  assert.equal(FIXED_FIELD_PROVENANCE.length, 69, "fixed-field catalog obligation count drifted");
  assert.equal(new Set(FIXED_FIELD_PROVENANCE.map(obligationKey)).size, 69, "duplicate obligation");
  assert.ok(Object.isFrozen(FIXED_FIELD_PROVENANCE));
  assert.equal(
    FIXED_FIELD_PROVENANCE.every((entry) => Object.isFrozen(entry)),
    true,
    "every fixed-field obligation must be frozen",
  );

  const catalogPhysicalFields = new Set(
    FIXED_FIELD_PROVENANCE.map((entry) => physicalFieldKey(entry.table, entry.column)),
  );
  assert.equal(catalogPhysicalFields.size, 67, "fixed-field physical-column count drifted");

  const discoveredPhysicalFields = new Set<string>();
  const tableInfoByName = new Map<string, readonly TableInfoRow[]>();
  for (const table of REGISTRY_V7_CORE_TABLE_NAMES) {
    const columns = pragmaTableInfo(database, table);
    tableInfoByName.set(table, columns);
    for (const column of columns) {
      if (isFixedFieldCandidate(table, column.name)) {
        discoveredPhysicalFields.add(physicalFieldKey(table, column.name));
      }
    }
  }
  assert.deepEqual(
    [...catalogPhysicalFields].sort(binaryCompare),
    [...discoveredPhysicalFields].sort(binaryCompare),
    "fixed-field catalog must cover exactly every discovered physical candidate",
  );

  const byObligation = new Map(
    FIXED_FIELD_PROVENANCE.map((entry) => [obligationKey(entry), entry] as const),
  );
  const checkedParentKeys = new Set<string>();

  for (const entry of FIXED_FIELD_PROVENANCE) {
    const column = tableInfoByName.get(entry.table)?.find((candidate) => candidate.name === entry.column);
    assert.ok(column, `missing catalog column ${physicalFieldKey(entry.table, entry.column)}`);
    assert.equal(
      column.notnull === 0,
      entry.nullable,
      `${physicalFieldKey(entry.table, entry.column)} nullability drifted`,
    );

    if (entry.mode === "LOCAL_CHECK") {
      assertSqlContains(
        entry.table,
        expectedLocalCheck(entry),
        `${obligationKey(entry)} lost its local representation check`,
      );
      if (entry.guardSql !== undefined) {
        assertSqlContains(
          entry.table,
          entry.guardSql,
          `${obligationKey(entry)} lost its conditional local-check guard`,
        );
      }
      continue;
    }

    const parent = byObligation.get(
      `${physicalFieldKey(entry.parent.table, entry.parent.column)}:${entry.kind}`,
    );
    assert.ok(parent, `${obligationKey(entry)} has no cataloged parent obligation`);
    assert.equal(
      parent.mode,
      "LOCAL_CHECK",
      `${obligationKey(entry)} may inherit only from a locally checked one-hop parent`,
    );

    const parentColumns = tableInfoByName.get(entry.parent.table)!;
    const parentColumn = parentColumns.find((candidate) => candidate.name === entry.parent.column);
    assert.ok(parentColumn, `${obligationKey(entry)} references a missing parent column`);
    assert.equal(parentColumn.notnull, 1, `${obligationKey(entry)} parent must be non-null`);

    const parentKeyColumns = entry.foreignKey.map((mapping) => mapping.to);
    const parentKey = `${entry.parent.table}(${parentKeyColumns.join(",")})`;
    if (!checkedParentKeys.has(parentKey)) {
      checkedParentKeys.add(parentKey);
      for (const parentKeyColumn of parentKeyColumns) {
        assert.equal(
          parentColumns.find((candidate) => candidate.name === parentKeyColumn)?.notnull,
          1,
          `${parentKey} requires every parent-key column to be non-null`,
        );
      }
      const exactUniqueIndexes = pragmaIndexes(database, entry.parent.table)
        .filter((index) => index.unique === 1 && index.partial === 0)
        .map((index) => ({
          index,
          columns: pragmaIndexColumns(database, index.name)
            .filter((column) => column.key === 1)
            .sort((left, right) => left.seqno - right.seqno),
        }))
        .filter(({ columns }) =>
          columns.length === parentKeyColumns.length &&
          columns.every((column, index) => column.name === parentKeyColumns[index])
        );
      assert.ok(exactUniqueIndexes.length > 0, `${parentKey} lacks an exact UNIQUE or PRIMARY key`);
      for (const { index, columns } of exactUniqueIndexes) {
        assert.equal(
          columns.every((column) => column.coll === "BINARY"),
          true,
          `${parentKey} exact key ${index.name} must use BINARY collation on every column`,
        );
      }
    }

    const groups = new Map<number, ForeignKeyRow[]>();
    for (const row of pragmaForeignKeys(database, entry.table)) {
      const group = groups.get(row.id) ?? [];
      group.push(row);
      groups.set(row.id, group);
    }
    const matchingGroups = [...groups.values()].filter((group) => {
      const ordered = [...group].sort((left, right) => left.seq - right.seq);
      return ordered.every((row) => row.table === entry.parent.table) &&
        ordered.length === entry.foreignKey.length &&
        ordered.every((row, index) =>
          row.from === entry.foreignKey[index]!.from && row.to === entry.foreignKey[index]!.to
        );
    });
    assert.equal(
      matchingGroups.length,
      1,
      `${obligationKey(entry)} must use its exact declared direct foreign key`,
    );

    const childColumns = tableInfoByName.get(entry.table)!;
    for (const mapping of entry.foreignKey) {
      const childColumn = childColumns.find((candidate) => candidate.name === mapping.from);
      assert.ok(childColumn, `${obligationKey(entry)} foreign-key leg ${mapping.from} is missing`);
      const nullableTarget: boolean = mapping.from === entry.column && entry.nullable;
      assert.equal(
        childColumn.notnull,
        nullableTarget ? 0 : 1,
        `${obligationKey(entry)} foreign-key leg ${mapping.from} creates a partial-null bypass`,
      );
    }
    if (entry.guardSql !== undefined) {
      assertSqlContains(
        entry.table,
        entry.guardSql,
        `${obligationKey(entry)} lost its direct-inheritance discriminator guard`,
      );
    }
  }
}

test("core fragment installs the exact markerless 76-object manifest in one caller-owned transaction", () => {
  assert.equal(REGISTRY_V7_CORE_TABLE_NAMES.length, 20);
  assert.equal(REGISTRY_V7_CORE_SCHEMA_OBJECTS.length, 76);
  assert.deepEqual(
    Object.fromEntries(
      ["table", "index", "trigger"].map((type) => [
        type,
        REGISTRY_V7_CORE_SCHEMA_OBJECTS.filter((object) => object.type === type).length,
      ]),
    ),
    { table: 20, index: 2, trigger: 54 },
  );

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCore(database);
    assertRegistryV7CoreSchema(readFacade(database));

    const actual = database.prepare(
      `SELECT type, name, tbl_name, sql
         FROM sqlite_schema
        WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
        ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    ).all() as Array<{
      readonly type: string;
      readonly name: string;
      readonly tbl_name: string;
      readonly sql: string;
    }>;
    const expected = [...REGISTRY_V7_CORE_SCHEMA_OBJECTS].sort(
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
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_registry_settings").get()!.count,
      0,
      "schema installation must not seed settings",
    );
    const manifestText = REGISTRY_V7_CORE_SCHEMA_OBJECTS.map((object) => object.sql).join("\n");
    for (const forbidden of [
      "platform_schema_migrations",
      "registry_schema_fingerprint",
      "platform_session_execution",
      "route_turn_authority",
    ]) {
      assert.doesNotMatch(manifestText, new RegExp(forbidden, "iu"));
    }
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.deepEqual(
      database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(),
      [],
    );
  } finally {
    database.close();
  }
});

test("exhaustive fixed-field catalog proves local checks or exact direct one-hop inheritance", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCore(database);
    assertFixedFieldProvenance(database);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every partially installed Registry-v7 prefix", () => {
  for (let failAfter = 1; failAfter <= REGISTRY_V7_CORE_SCHEMA_OBJECTS.length; failAfter += 1) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      let executed = 0;
      assert.throws(
        () => installCore(database, () => {
          executed += 1;
          if (executed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(database.isTransaction, true);
      database.exec("ROLLBACK");
      assert.deepEqual(
        database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(),
        [],
      );
    } finally {
      database.close();
    }
  }
});

test("exact assertion rejects missing, altered, extra, case-varied, and TEMP-owned objects", async (t) => {
  const tamperCases = [
    {
      name: "missing object",
      tamper(database: DatabaseSync) {
        database.exec("DROP INDEX platform_agent_asset_versions_content_identity");
      },
    },
    {
      name: "altered object SQL",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP INDEX web_session_bindings_conversation_list;
          CREATE INDEX web_session_bindings_conversation_list
            ON web_session_bindings(org_id, agent_id, session_id);
        `);
      },
    },
    {
      name: "extra object attached to an owned table",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TRIGGER registry_v7_unexpected
          BEFORE INSERT ON platform_registry_settings BEGIN SELECT 1; END`);
      },
    },
    {
      name: "case-varied expected name",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP INDEX platform_agent_asset_versions_content_identity;
          CREATE UNIQUE INDEX PLATFORM_AGENT_ASSET_VERSIONS_CONTENT_IDENTITY
            ON platform_agent_asset_versions(org_id, agent_id, asset_kind, asset_digest);
        `);
      },
    },
    {
      name: "TEMP name shadow",
      tamper(database: DatabaseSync) {
        database.exec("CREATE TEMP TABLE platform_registry_settings(value TEXT)");
      },
    },
    {
      name: "TEMP object attached to an owned-name table",
      tamper(database: DatabaseSync) {
        database.exec(`
          CREATE TEMP TRIGGER temp_owned_trigger
          BEFORE INSERT ON main.platform_registry_settings
          BEGIN SELECT 1; END;
        `);
      },
    },
  ] as const;

  for (const tamperCase of tamperCases) {
    await t.test(tamperCase.name, () => {
      const database = configuredDatabase();
      try {
        database.exec("BEGIN IMMEDIATE");
        installCore(database);
        tamperCase.tamper(database);
        assert.throws(
          () => assertRegistryV7CoreSchema(readFacade(database)),
          /Registry-v7|TEMP/iu,
        );
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("actual Registry tables enforce settings, origin identities, digests, malformed bytes, and subjects", async (t) => {
  await t.test("settings admit only the two secret-verifier keys with bare digests", () => {
    withIsolatedTable("platform_registry_settings", (database) => {
      const insert = database.prepare(
        "INSERT INTO platform_registry_settings(setting_key, setting_value) VALUES (?, ?)",
      );
      insert.run("identity_subject_key_verifier", DIGEST);
      assert.throws(
        () => insert.run("administration_secret_verifier", "A".repeat(64)),
        /constraint failed/iu,
      );
      insert.run("administration_secret_verifier", "b".repeat(64));
      for (const [key, value] of [
        ["registry_schema_fingerprint", DIGEST],
        ["identity_subject_key_verifier\0suffix", DIGEST],
        ["unknown", DIGEST],
      ] as const) {
        assert.throws(() => insert.run(key, value), /constraint failed/iu);
      }
    });
  });

  await t.test("Agent ids use exact bytes and reject NUL and malformed UTF-8", () => {
    withIsolatedTable("platform_agents", (database) => {
      const insert = database.prepare(`INSERT INTO platform_agents(
        org_id, agent_id, display_name, status, current_config_version,
        next_config_version, row_version, created_by_actor_id,
        created_by_actor_assertion_id, created_trace_id, created_at_ms, updated_at_ms
      ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, 0, 0)`);
      insert.run("org", AGENT_ID, "Agent", ACTOR_ID, AGENT_ASSERTION_ID, TRACE_ID);
      for (const invalid of [
        "AGT_" + "a".repeat(22),
        "agt_" + "a".repeat(21),
        "agt_" + "a".repeat(21) + "+",
        "agt_" + "a".repeat(21) + "\0",
        "agt_" + "a".repeat(22) + "\0suffix",
      ]) {
        assert.throws(
          () => insert.run(`org-${invalid.length}`, invalid, "Agent", ACTOR_ID, id("asn_", "I"), TRACE_ID),
          /constraint failed/iu,
        );
      }
      assert.throws(
        () => database.exec(`INSERT INTO platform_agents(
          org_id, agent_id, display_name, status, current_config_version,
          next_config_version, row_version, created_by_actor_id,
          created_by_actor_assertion_id, created_trace_id, created_at_ms, updated_at_ms
        ) VALUES (
          'malformed', 'agt_${"a".repeat(21)}' || CAST(X'80' AS TEXT), 'Agent',
          'ACTIVE', NULL, 1, 1, '${ACTOR_ID}', '${id("asn_", "J")}', '${TRACE_ID}', 0, 0
        )`),
        /constraint failed/iu,
      );
    });
  });

  await t.test("asset kind selects the exact origin-id domain and bounded count shape", () => {
    withIsolatedTable("platform_agent_asset_versions", (database) => {
      const insert = database.prepare(`INSERT INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'registry', ?, 0)`);
      insert.run("org", AGENT_ID, id("tmv_", "K"), "TOOL_MANIFEST", DIGEST, 1, 2, TRACE_ID);
      insert.run("org", AGENT_ID, id("skv_", "L"), "SKILL", "b".repeat(64), 1, 0, TRACE_ID);
      for (const row of [
        [id("skv_", "M"), "TOOL_MANIFEST", DIGEST, 1, 2, TRACE_ID],
        [id("tmv_", "N"), "SKILL", DIGEST, 1, 2, TRACE_ID],
        [id("tmv_", "O"), "TOOL_MANIFEST", "A".repeat(64), 1, 2, TRACE_ID],
        [id("tmv_", "P"), "TOOL_MANIFEST", DIGEST, 2, 2, TRACE_ID],
        [id("skv_", "Q"), "SKILL", DIGEST, REGISTRY_V7_CORE_LIMITS.skillFiles + 1, 2, TRACE_ID],
        [id("skv_", "R"), "SKILL", DIGEST, 1, REGISTRY_V7_CORE_LIMITS.skillTotalBytes + 1, TRACE_ID],
        [id("tmv_", "S"), "TOOL_MANIFEST", DIGEST, 1, 2, "TRC_" + "a".repeat(22)],
      ] as const) {
        assert.throws(
          () => insert.run("org", AGENT_ID, ...row),
          /constraint failed/iu,
        );
      }
    });
  });

  await t.test("conversation Agent rows locally close the action-grant one-hop ID proof", () => {
    withIsolatedTable("web_conversation_agents", (database) => {
      const insert = database.prepare(`INSERT INTO web_conversation_agents(
        org_id, application_id, conversation_id, agent_id, status, row_version,
        updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
      ) VALUES ('org', 'web', ?, ?, 'ACTIVE', 1, 'web', ?, 0, 0)`);
      insert.run("valid", AGENT_ID, TRACE_ID);
      assert.throws(
        () => insert.run("invalid", "external-agent", TRACE_ID),
        /constraint failed/iu,
      );
    });
  });

  await t.test("revocation traces and ACTOR/GROUP/ROLE subjects keep their distinct representations", () => {
    withIsolatedTable("platform_actor_identities", (database) => {
      const insert = database.prepare(`INSERT INTO platform_actor_identities(
        org_id, actor_id, issuer, provider_subject_digest, status,
        created_by_service_id, created_trace_id, created_at_ms,
        revoked_by_service_id, revoked_trace_id, revoked_at_ms
      ) VALUES (?, ?, 'issuer', ?, ?, 'registry', ?, 0, ?, ?, ?)`);
      insert.run("org", ACTOR_ID, DIGEST, "ACTIVE", TRACE_ID, null, null, null);
      insert.run(
        "org",
        id("act_", "T"),
        "b".repeat(64),
        "REVOKED",
        TRACE_ID,
        "registry",
        id("trc_", "U"),
        1,
      );
      assert.throws(
        () => insert.run(
          "org",
          id("act_", "V"),
          "c".repeat(64),
          "REVOKED",
          TRACE_ID,
          "registry",
          "bad-trace",
          1,
        ),
        /constraint failed/iu,
      );
    });

    withIsolatedTable("platform_org_admin_action_grants", (database) => {
      const insert = database.prepare(`INSERT INTO platform_org_admin_action_grants(
        org_id, action, subject_kind, subject_issuer, subject_id, status,
        row_version, updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
      ) VALUES (?, 'AGENT_CREATE', ?, ?, ?, 'ACTIVE', 1, 'registry', ?, 0, 0)`);
      insert.run("org", "ACTOR", "", ACTOR_ID, TRACE_ID);
      insert.run("org", "GROUP", "issuer", "group", TRACE_ID);
      assert.throws(
        () => insert.run("org2", "ACTOR", "", "external-actor", TRACE_ID),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run("org3", "GROUP", "", "group", TRACE_ID),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run("org4", "ROLE", "issuer", "x".repeat(1_025), TRACE_ID),
        /constraint failed/iu,
      );
    });
  });
});

test("SESSION_TREE_NAVIGATION is a closed Session-scoped Registry-v7 grant and assertion action", () => {
  assert.deepEqual(
    REGISTRY_V7_CORE_SCHEMA_OBJECTS
      .filter((object) => object.sql.includes("SESSION_TREE_NAVIGATION"))
      .map((object) => object.name),
    [
      "web_interaction_action_grants",
      "platform_actor_assertions",
      "platform_actor_assertions_web_session_binding_scope",
    ],
    "the navigation action belongs only to interaction grants, actor assertions, and Session scope",
  );
  const database = configuredDatabase(false);
  try {
    database.exec("BEGIN IMMEDIATE");
    database.prepare(tableSql("web_session_bindings")).run();
    database.prepare(tableSql("web_interaction_action_grants")).run();
    database.prepare(tableSql("platform_org_admin_action_grants")).run();
    database.prepare(tableSql("platform_agent_admin_action_grants")).run();
    database.prepare(tableSql("platform_actor_assertions")).run();
    database.prepare(triggerSql("platform_actor_assertions_web_session_binding_scope")).run();

    database.prepare(`INSERT INTO web_session_bindings(
      org_id, agent_id, session_id, application_id, conversation_id
    ) VALUES ('org', ?, ?, 'web', 'conversation')`).run(AGENT_ID, SESSION_ID);
    const insertGrant = database.prepare(`INSERT INTO web_interaction_action_grants(
      org_id, application_id, conversation_id, agent_id, action,
      subject_kind, subject_issuer, subject_id, status, row_version,
      updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
    ) VALUES (
      'org', 'web', 'conversation', ?, ?,
      'ACTOR', '', ?, 'ACTIVE', 1, 'registry', ?, 0, 0
    )`);
    insertGrant.run(AGENT_ID, "SESSION_TREE_NAVIGATION", ACTOR_ID, TRACE_ID);
    assert.throws(
      () => insertGrant.run(AGENT_ID, "SESSION_TREE_NAVIGATION_ALIAS", ACTOR_ID, TRACE_ID),
      /constraint failed/iu,
    );
    assert.throws(
      () => database.prepare(`INSERT INTO platform_org_admin_action_grants(
        org_id, action, subject_kind, subject_issuer, subject_id, status,
        row_version, updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
      ) VALUES (
        'org', 'SESSION_TREE_NAVIGATION', 'ACTOR', '', ?, 'ACTIVE',
        1, 'registry', ?, 0, 0
      )`).run(ACTOR_ID, TRACE_ID),
      /constraint failed/iu,
    );
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_admin_action_grants(
        org_id, agent_id, action, subject_kind, subject_issuer, subject_id, status,
        row_version, updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
      ) VALUES (
        'org', ?, 'SESSION_TREE_NAVIGATION', 'ACTOR', '', ?, 'ACTIVE',
        1, 'registry', ?, 0, 0
      )`).run(AGENT_ID, ACTOR_ID, TRACE_ID),
      /constraint failed/iu,
    );

    const insertAssertion = database.prepare(`INSERT INTO platform_actor_assertions(
      assertion_id, org_id, actor_id, auth_session_id, action,
      application_id, conversation_id, agent_id, session_id,
      matched_subject_kind, matched_subject_issuer, matched_subject_id,
      conversation_row_version, allowlist_row_version, grant_row_version,
      trace_id, identity_expires_at_ms, created_at_ms
    ) VALUES (
      ?, 'org', ?, ?, ?, ?, ?, ?, ?,
      'ACTOR', '', ?, 1, 1, 1, ?, 900000, 0
    )`);
    insertAssertion.run(
      id("asn_", "N"),
      ACTOR_ID,
      AUTH_SESSION_ID,
      "SESSION_TREE_NAVIGATION",
      "web",
      "conversation",
      AGENT_ID,
      SESSION_ID,
      ACTOR_ID,
      TRACE_ID,
    );
    assert.deepEqual(
      { ...database.prepare(`SELECT action, application_id, conversation_id, agent_id, session_id
        FROM platform_actor_assertions WHERE assertion_id = ?`).get(id("asn_", "N"))! },
      {
        action: "SESSION_TREE_NAVIGATION",
        application_id: "web",
        conversation_id: "conversation",
        agent_id: AGENT_ID,
        session_id: SESSION_ID,
      },
    );

    for (const [assertionId, action, applicationId, conversationId, sessionId] of [
      [id("asn_", "O"), "SESSION_TREE_NAVIGATION", "other-web", "conversation", SESSION_ID],
      [id("asn_", "P"), "SESSION_TREE_NAVIGATION", "web", "other-conversation", SESSION_ID],
      [id("asn_", "Q"), "SESSION_TREE_NAVIGATION", "web", "conversation", id("ses_", "R")],
      [id("asn_", "S"), "SESSION_TREE_NAVIGATION", "web", "conversation", null],
      [id("asn_", "T"), "SESSION_TREE_NAVIGATION_ALIAS", "web", "conversation", SESSION_ID],
      [id("asn_", "U"), "SESSION_TREE_NAVIGATION", null, "conversation", SESSION_ID],
      [id("asn_", "V"), "SESSION_TREE_NAVIGATION", "web", null, SESSION_ID],
    ] as const) {
      assert.throws(
        () => insertAssertion.run(
          assertionId,
          ACTOR_ID,
          AUTH_SESSION_ID,
          action,
          applicationId,
          conversationId,
          AGENT_ID,
          sessionId,
          ACTOR_ID,
          TRACE_ID,
        ),
        /constraint failed|Web Session binding scope mismatch/iu,
      );
    }
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("mapped TEXT, JSON backstop, path, BLOB, byte-count, and title limits are enforced by actual tables", async (t) => {
  await t.test("display and nullable title limits use stored SQLite TEXT bytes", () => {
    withIsolatedTable("platform_agents", (database) => {
      const insert = database.prepare(`INSERT INTO platform_agents(
        org_id, agent_id, display_name, status, current_config_version,
        next_config_version, row_version, created_by_actor_id,
        created_by_actor_assertion_id, created_trace_id, created_at_ms, updated_at_ms
      ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, 0, 0)`);
      insert.run("org", AGENT_ID, "x".repeat(256), ACTOR_ID, AGENT_ASSERTION_ID, TRACE_ID);
      assert.throws(
        () => insert.run("org2", id("agt_", "W"), "x".repeat(257), ACTOR_ID, id("asn_", "X"), TRACE_ID),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run("org3", id("agt_", "Y"), "é".repeat(129), ACTOR_ID, id("asn_", "Z"), TRACE_ID),
        /constraint failed/iu,
      );
    });

    withIsolatedTable("platform_sessions", (database) => {
      const insert = database.prepare(`INSERT INTO platform_sessions(
        org_id, agent_id, session_id, title, status, created_config_version,
        created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
        archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms
      ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?, ?, 0, NULL, NULL, NULL, NULL)`);
      insert.run("org", AGENT_ID, SESSION_ID, null, ACTOR_ID, SESSION_ASSERTION_ID, TRACE_ID);
      insert.run("org", AGENT_ID, id("ses_", "I"), "x".repeat(512), ACTOR_ID, id("asn_", "K"), TRACE_ID);
      assert.throws(
        () => insert.run("org", AGENT_ID, id("ses_", "L"), "x".repeat(513), ACTOR_ID, id("asn_", "M"), TRACE_ID),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run("org", AGENT_ID, id("ses_", "N"), "", ACTOR_ID, id("asn_", "O"), TRACE_ID),
        /constraint failed/iu,
      );
    });
  });

  await t.test("configuration and manifest TEXT passes SQLite JSON syntax and stays within one MiB", () => {
    const exactJson = JSON.stringify("x".repeat(REGISTRY_V7_CORE_LIMITS.jsonBytes - 2));
    const oversizedJson = JSON.stringify("x".repeat(REGISTRY_V7_CORE_LIMITS.jsonBytes - 1));
    assert.equal(Buffer.byteLength(exactJson), REGISTRY_V7_CORE_LIMITS.jsonBytes);
    assert.equal(Buffer.byteLength(oversizedJson), REGISTRY_V7_CORE_LIMITS.jsonBytes + 1);

    withIsolatedTable("platform_agent_config_versions", (database) => {
      const insert = database.prepare(`INSERT INTO platform_agent_config_versions(
        org_id, agent_id, config_version, schema_version, configuration_digest,
        configuration_json, created_by_actor_id, created_by_actor_assertion_id,
        created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 1, ?, ?, ?, ?, ?, 0)`);
      insert.run(AGENT_ID, 1, DIGEST, exactJson, ACTOR_ID, CONFIG_ASSERTION_ID, TRACE_ID);
      assert.throws(
        () => insert.run(AGENT_ID, 2, "b".repeat(64), oversizedJson, ACTOR_ID, id("asn_", "P"), TRACE_ID),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run(AGENT_ID, 3, "c".repeat(64), "not-json", ACTOR_ID, id("asn_", "Q"), TRACE_ID),
        /constraint failed/iu,
      );
    });

    withIsolatedTable("platform_tool_manifest_version_content", (database) => {
      const insert = database.prepare(`INSERT INTO platform_tool_manifest_version_content(
        org_id, agent_id, asset_version_id, asset_kind, manifest_json
      ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', ?)`);
      insert.run(AGENT_ID, id("tmv_", "R"), exactJson);
      assert.throws(
        () => insert.run(AGENT_ID, id("tmv_", "S"), oversizedJson),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run(AGENT_ID, id("tmv_", "T"), "{"),
        /constraint failed/iu,
      );
    });
  });

  await t.test("Skill paths, BLOB sizes, and declared byte sizes are exact", () => {
    withIsolatedTable("platform_skill_version_files", (database) => {
      const insert = database.prepare(`INSERT INTO platform_skill_version_files(
        org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
        file_path, file_mode, file_content, file_byte_size
      ) VALUES ('org', ?, ?, 'SKILL', ?, ?, 292, ?, ?)`);
      const maximum = Buffer.alloc(REGISTRY_V7_CORE_LIMITS.skillFileBytes);
      insert.run(AGENT_ID, id("skv_", "U"), 0, "x".repeat(1_024), maximum, maximum.byteLength);
      assert.throws(
        () => insert.run(AGENT_ID, id("skv_", "V"), 0, "x".repeat(1_025), Buffer.alloc(0), 0),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run(
          AGENT_ID,
          id("skv_", "W"),
          0,
          "file",
          Buffer.alloc(REGISTRY_V7_CORE_LIMITS.skillFileBytes + 1),
          REGISTRY_V7_CORE_LIMITS.skillFileBytes + 1,
        ),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run(AGENT_ID, id("skv_", "X"), 0, "file", Buffer.from("abc"), 2),
        /constraint failed/iu,
      );
      assert.throws(
        () => insert.run(AGENT_ID, id("skv_", "Y"), REGISTRY_V7_CORE_LIMITS.skillFiles, "file", Buffer.alloc(0), 0),
        /constraint failed/iu,
      );
    });
  });

  await t.test("configuration asset ordinals enforce the accepted per-kind 128-reference cap", () => {
    withIsolatedTable("platform_agent_config_asset_refs", (database) => {
      const insert = database.prepare(`INSERT INTO platform_agent_config_asset_refs(
        org_id, agent_id, config_version, asset_kind, asset_ordinal,
        asset_version_id, asset_digest
      ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', ?, ?, ?)`);
      insert.run(
        AGENT_ID,
        1,
        REGISTRY_V7_CORE_LIMITS.configurationAssetRefsPerKind - 1,
        id("tmv_", "Z"),
        DIGEST,
      );
      assert.throws(
        () => insert.run(
          AGENT_ID,
          2,
          REGISTRY_V7_CORE_LIMITS.configurationAssetRefsPerKind,
          id("tmv_", "Y"),
          DIGEST,
        ),
        /constraint failed/iu,
      );
    });
  });

  await t.test("both audit payload tables inherit the SQLite JSON syntax and size backstop", () => {
    for (const table of ["platform_audit_events", "platform_administration_audit_events"] as const) {
      const sql = tableSql(table);
      assert.match(sql, /json_valid\s*\(/iu);
      assert.match(sql, new RegExp(String(REGISTRY_V7_CORE_LIMITS.jsonBytes), "u"));
    }
  });
});

function insertAssertion(
  database: DatabaseSync,
  input: Readonly<{
    assertionId: string;
    action: "AGENT_CREATE" | "CONFIG_PUBLISH" | "SESSION_CREATE";
    applicationId?: string;
    conversationId?: string;
    agentId?: string;
    sessionId?: string;
    traceId: string;
  }>,
): void {
  const interaction = input.action === "SESSION_CREATE";
  database.prepare(`INSERT INTO platform_actor_assertions(
    assertion_id, org_id, actor_id, auth_session_id, action,
    application_id, conversation_id, agent_id, session_id,
    matched_subject_kind, matched_subject_issuer, matched_subject_id,
    conversation_row_version, allowlist_row_version, grant_row_version,
    trace_id, identity_expires_at_ms, created_at_ms
  ) VALUES (
    ?, 'org', ?, ?, ?, ?, ?, ?, ?,
    'ACTOR', '', ?, ?, ?, 1, ?, 900000, 0
  )`).run(
    input.assertionId,
    ACTOR_ID,
    AUTH_SESSION_ID,
    input.action,
    input.applicationId ?? null,
    input.conversationId ?? null,
    input.agentId ?? AGENT_ID,
    input.sessionId ?? null,
    ACTOR_ID,
    interaction ? 1 : null,
    interaction ? 1 : null,
    input.traceId,
  );
}

function seedAgentAndConfiguration(database: DatabaseSync): void {
  database.prepare(`INSERT INTO platform_actor_identities(
    org_id, actor_id, issuer, provider_subject_digest, status,
    created_by_service_id, created_trace_id, created_at_ms,
    revoked_by_service_id, revoked_trace_id, revoked_at_ms
  ) VALUES ('org', ?, 'issuer', ?, 'ACTIVE', 'registry', ?, 0, NULL, NULL, NULL)`).run(
    ACTOR_ID,
    DIGEST,
    TRACE_ID,
  );
  database.prepare(`INSERT INTO web_auth_sessions(
    org_id, auth_session_id, token_digest, actor_id, issuer,
    verified_at_ms, expires_at_ms, created_by_service_id, created_trace_id,
    created_at_ms, revoked_by_service_id, revoked_trace_id, revoked_at_ms
  ) VALUES ('org', ?, ?, ?, 'issuer', 0, 900000, 'web', ?, 0, NULL, NULL, NULL)`).run(
    AUTH_SESSION_ID,
    "b".repeat(64),
    ACTOR_ID,
    TRACE_ID,
  );
  database.prepare(`INSERT INTO platform_org_admin_action_grants(
    org_id, action, subject_kind, subject_issuer, subject_id, status,
    row_version, updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
  ) VALUES ('org', 'AGENT_CREATE', 'ACTOR', '', ?, 'ACTIVE', 1, 'registry', ?, 0, 0)`).run(
    ACTOR_ID,
    TRACE_ID,
  );

  insertAssertion(database, {
    assertionId: AGENT_ASSERTION_ID,
    action: "AGENT_CREATE",
    traceId: TRACE_ID,
  });
  database.prepare(`INSERT INTO platform_agents(
    org_id, agent_id, display_name, status, current_config_version,
    next_config_version, row_version, created_by_actor_id,
    created_by_actor_assertion_id, created_trace_id, created_at_ms, updated_at_ms
  ) VALUES ('org', ?, 'Agent', 'ACTIVE', NULL, 1, 1, ?, ?, ?, 0, 0)`).run(
    AGENT_ID,
    ACTOR_ID,
    AGENT_ASSERTION_ID,
    TRACE_ID,
  );
  database.prepare(`INSERT INTO platform_agent_admin_action_grants(
    org_id, agent_id, action, subject_kind, subject_issuer, subject_id, status,
    row_version, updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
  ) VALUES ('org', ?, 'CONFIG_PUBLISH', 'ACTOR', '', ?, 'ACTIVE', 1, 'registry', ?, 0, 0)`).run(
    AGENT_ID,
    ACTOR_ID,
    TRACE_ID,
  );
  insertAssertion(database, {
    assertionId: CONFIG_ASSERTION_ID,
    action: "CONFIG_PUBLISH",
    traceId: id("trc_", "I"),
  });
  database.prepare(`INSERT INTO platform_agent_config_versions(
    org_id, agent_id, config_version, schema_version, configuration_digest,
    configuration_json, created_by_actor_id, created_by_actor_assertion_id,
    created_trace_id, created_at_ms
  ) VALUES ('org', ?, 1, 1, ?, '{}', ?, ?, ?, 0)`).run(
    AGENT_ID,
    DIGEST,
    ACTOR_ID,
    CONFIG_ASSERTION_ID,
    id("trc_", "I"),
  );
  database.prepare(`UPDATE platform_agents
    SET current_config_version = 1,
        next_config_version = 2,
        row_version = 2,
        updated_at_ms = 0
    WHERE org_id = 'org' AND agent_id = ?`).run(AGENT_ID);
}

test("Agent rows have one canonical birth shape, immutable creation identity, and one-way archive status", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCore(database);
    seedAgentAndConfiguration(database);

    assert.deepEqual(
      { ...database.prepare(`SELECT
        status, current_config_version, next_config_version, row_version,
        created_at_ms, updated_at_ms
        FROM platform_agents
        WHERE org_id = 'org' AND agent_id = ?`).get(AGENT_ID)! },
      {
        status: "ACTIVE",
        current_config_version: 1,
        next_config_version: 2,
        row_version: 2,
        created_at_ms: 0,
        updated_at_ms: 0,
      },
      "the canonical birth must still permit the explicit first configuration publication",
    );

    const invalidBirths = [
      { character: "J", status: "ARCHIVED", current: null, next: 1, row: 1, created: 0, updated: 0 },
      { character: "K", status: "ACTIVE", current: 1, next: 1, row: 1, created: 0, updated: 0 },
      { character: "L", status: "ACTIVE", current: null, next: 2, row: 1, created: 0, updated: 0 },
      { character: "M", status: "ACTIVE", current: null, next: 1, row: 2, created: 0, updated: 0 },
      { character: "N", status: "ACTIVE", current: null, next: 1, row: 1, created: 0, updated: 1 },
    ] as const;
    const insertAgent = database.prepare(`INSERT INTO platform_agents(
      org_id, agent_id, display_name, status, current_config_version,
      next_config_version, row_version, created_by_actor_id,
      created_by_actor_assertion_id, created_trace_id, created_at_ms, updated_at_ms
    ) VALUES (?, ?, 'Agent', ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const invalid of invalidBirths) {
      const agentId = id("agt_", invalid.character);
      const assertionId = id("asn_", invalid.character);
      const traceId = id("trc_", invalid.character);
      database.exec("SAVEPOINT invalid_agent_birth");
      insertAssertion(database, {
        assertionId,
        action: "AGENT_CREATE",
        agentId,
        traceId,
      });
      assert.throws(
        () => insertAgent.run(
          "org",
          agentId,
          invalid.status,
          invalid.current,
          invalid.next,
          invalid.row,
          ACTOR_ID,
          assertionId,
          traceId,
          invalid.created,
          invalid.updated,
        ),
        /birth shape mismatch/iu,
      );
      database.exec("ROLLBACK TO invalid_agent_birth");
      database.exec("RELEASE invalid_agent_birth");
    }

    const assertionScopeMismatches = [
      {
        character: "R",
        agentOrgId: "other-org",
        createdByActorId: ACTOR_ID,
        assertionAction: "AGENT_CREATE",
        assertionAgentId: id("agt_", "R"),
        assertionSessionId: undefined,
        assertionTraceId: id("trc_", "R"),
        createdTraceId: id("trc_", "R"),
      },
      {
        character: "S",
        agentOrgId: "org",
        createdByActorId: id("act_", "S"),
        assertionAction: "AGENT_CREATE",
        assertionAgentId: id("agt_", "S"),
        assertionSessionId: undefined,
        assertionTraceId: id("trc_", "S"),
        createdTraceId: id("trc_", "S"),
      },
      {
        character: "T",
        agentOrgId: "org",
        createdByActorId: ACTOR_ID,
        assertionAction: "CONFIG_PUBLISH",
        assertionAgentId: id("agt_", "T"),
        assertionSessionId: undefined,
        assertionTraceId: id("trc_", "T"),
        createdTraceId: id("trc_", "T"),
      },
      {
        character: "U",
        agentOrgId: "org",
        createdByActorId: ACTOR_ID,
        assertionAction: "AGENT_CREATE",
        assertionAgentId: id("agt_", "X"),
        assertionSessionId: undefined,
        assertionTraceId: id("trc_", "U"),
        createdTraceId: id("trc_", "U"),
      },
      {
        character: "V",
        agentOrgId: "org",
        createdByActorId: ACTOR_ID,
        assertionAction: "AGENT_CREATE",
        assertionAgentId: id("agt_", "V"),
        assertionSessionId: id("ses_", "V"),
        assertionTraceId: id("trc_", "V"),
        createdTraceId: id("trc_", "V"),
      },
      {
        character: "W",
        agentOrgId: "org",
        createdByActorId: ACTOR_ID,
        assertionAction: "AGENT_CREATE",
        assertionAgentId: id("agt_", "W"),
        assertionSessionId: undefined,
        assertionTraceId: id("trc_", "W"),
        createdTraceId: id("trc_", "Z"),
      },
    ] as const;
    for (const mismatch of assertionScopeMismatches) {
      const agentId = id("agt_", mismatch.character);
      const assertionId = id("asn_", mismatch.character);
      database.exec("SAVEPOINT invalid_agent_assertion_scope");
      insertAssertion(database, {
        assertionId,
        action: mismatch.assertionAction,
        agentId: mismatch.assertionAgentId,
        sessionId: mismatch.assertionSessionId,
        traceId: mismatch.assertionTraceId,
      });
      assert.throws(
        () => insertAgent.run(
          mismatch.agentOrgId,
          agentId,
          "ACTIVE",
          null,
          1,
          1,
          mismatch.createdByActorId,
          assertionId,
          mismatch.createdTraceId,
          0,
          0,
        ),
        /creation assertion scope mismatch/iu,
      );
      database.exec("ROLLBACK TO invalid_agent_assertion_scope");
      database.exec("RELEASE invalid_agent_assertion_scope");
    }

    const correlationAgentId = id("agt_", "Y");
    const referencedAssertionId = id("asn_", "Y");
    const matchingDecoyAssertionId = id("asn_", "Z");
    const referencedTraceId = id("trc_", "Y");
    const matchingTraceId = id("trc_", "Z");
    database.exec("SAVEPOINT invalid_agent_assertion_correlation");
    insertAssertion(database, {
      assertionId: referencedAssertionId,
      action: "AGENT_CREATE",
      agentId: correlationAgentId,
      traceId: referencedTraceId,
    });
    insertAssertion(database, {
      assertionId: matchingDecoyAssertionId,
      action: "AGENT_CREATE",
      agentId: correlationAgentId,
      traceId: matchingTraceId,
    });
    assert.throws(
      () => insertAgent.run(
        "org",
        correlationAgentId,
        "ACTIVE",
        null,
        1,
        1,
        ACTOR_ID,
        referencedAssertionId,
        matchingTraceId,
        0,
        0,
      ),
      /creation assertion scope mismatch/iu,
      "a different matching assertion must not validate the assertion referenced by the Agent",
    );
    database.exec("ROLLBACK TO invalid_agent_assertion_correlation");
    database.exec("RELEASE invalid_agent_assertion_correlation");

    const canonicalExistingAgentSql = `(
      org_id, agent_id, display_name, status, current_config_version,
      next_config_version, row_version, created_by_actor_id,
      created_by_actor_assertion_id, created_trace_id, created_at_ms, updated_at_ms
    ) VALUES (
      'org', '${AGENT_ID}', 'Replacement', 'ACTIVE', NULL, 1, 1,
      '${ACTOR_ID}', '${AGENT_ASSERTION_ID}', '${TRACE_ID}', 0, 0
    )`;
    assert.throws(
      () => database.exec(`INSERT OR REPLACE INTO platform_agents ${canonicalExistingAgentSql}`),
      /cannot be replaced/iu,
    );
    assert.throws(
      () => database.exec(`INSERT INTO platform_agents ${canonicalExistingAgentSql}
        ON CONFLICT(org_id, agent_id) DO UPDATE SET display_name = excluded.display_name`),
      /cannot be replaced/iu,
    );
    assert.throws(
      () => database.exec(`DELETE FROM platform_agents
        WHERE org_id = 'org' AND agent_id = '${AGENT_ID}'`),
      /cannot be deleted/iu,
    );

    for (const mutation of [
      "org_id = 'other-org'",
      `agent_id = '${id("agt_", "O")}'`,
      `created_by_actor_id = '${id("act_", "P")}'`,
      `created_by_actor_assertion_id = '${CONFIG_ASSERTION_ID}'`,
      `created_trace_id = '${id("trc_", "Q")}'`,
      "created_at_ms = 1",
    ]) {
      assert.throws(
        () => database.exec(`UPDATE platform_agents SET ${mutation}
          WHERE org_id = 'org' AND agent_id = '${AGENT_ID}'`),
        /update shape mismatch/iu,
      );
    }

    database.prepare(`UPDATE platform_agents
      SET display_name = 'Renamed Agent', row_version = 3, updated_at_ms = 1
      WHERE org_id = 'org' AND agent_id = ?`).run(AGENT_ID);
    database.prepare(`UPDATE platform_agents
      SET status = 'ARCHIVED', row_version = 4, updated_at_ms = 2
      WHERE org_id = 'org' AND agent_id = ?`).run(AGENT_ID);
    assert.throws(
      () => database.prepare(`UPDATE platform_agents
        SET status = 'ACTIVE', row_version = 5, updated_at_ms = 3
        WHERE org_id = 'org' AND agent_id = ?`).run(AGENT_ID),
      /update shape mismatch/iu,
    );
    assert.throws(
      () => database.prepare(`UPDATE OR REPLACE platform_agents
        SET status = 'ACTIVE', row_version = 5, updated_at_ms = 3
        WHERE org_id = 'org' AND agent_id = ?`).run(AGENT_ID),
      /update shape mismatch/iu,
    );
    assert.deepEqual(
      { ...database.prepare(`SELECT display_name, status, row_version
        FROM platform_agents WHERE org_id = 'org' AND agent_id = ?`).get(AGENT_ID)! },
      { display_name: "Renamed Agent", status: "ARCHIVED", row_version: 4 },
    );
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("deferred Agent/assertion and Session/binding cycles commit as one valid Registry graph", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCore(database);
    seedAgentAndConfiguration(database);

    database.prepare(`INSERT INTO web_conversations(
      org_id, application_id, conversation_id, status, row_version,
      updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
    ) VALUES ('org', 'web', 'conversation', 'ACTIVE', 1, 'web', ?, 0, 0)`).run(
      id("trc_", "J"),
    );
    database.prepare(`INSERT INTO web_conversation_agents(
      org_id, application_id, conversation_id, agent_id, status, row_version,
      updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
    ) VALUES ('org', 'web', 'conversation', ?, 'ACTIVE', 1, 'web', ?, 0, 0)`).run(
      AGENT_ID,
      id("trc_", "K"),
    );
    database.prepare(`INSERT INTO web_interaction_action_grants(
      org_id, application_id, conversation_id, agent_id, action,
      subject_kind, subject_issuer, subject_id, status, row_version,
      updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
    ) VALUES (
      'org', 'web', 'conversation', ?, 'SESSION_CREATE',
      'ACTOR', '', ?, 'ACTIVE', 1, 'web', ?, 0, 0
    )`).run(AGENT_ID, ACTOR_ID, id("trc_", "L"));
    insertAssertion(database, {
      assertionId: SESSION_ASSERTION_ID,
      action: "SESSION_CREATE",
      applicationId: "web",
      conversationId: "conversation",
      sessionId: SESSION_ID,
      traceId: id("trc_", "M"),
    });
    database.prepare(`INSERT INTO platform_sessions(
      org_id, agent_id, session_id, title, status, created_config_version,
      created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
      archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms
    ) VALUES (
      'org', ?, ?, NULL, 'ACTIVE', 1, ?, ?, ?, 0,
      NULL, NULL, NULL, NULL
    )`).run(AGENT_ID, SESSION_ID, ACTOR_ID, SESSION_ASSERTION_ID, id("trc_", "M"));
    database.prepare(`INSERT INTO web_session_bindings(
      org_id, agent_id, session_id, application_id, conversation_id
    ) VALUES ('org', ?, ?, 'web', 'conversation')`).run(AGENT_ID, SESSION_ID);

    database.exec("COMMIT");
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    assert.deepEqual(
      { ...database.prepare(`SELECT
        (SELECT COUNT(*) FROM platform_agents) AS agents,
        (SELECT COUNT(*) FROM platform_sessions) AS sessions,
        (SELECT COUNT(*) FROM web_session_bindings) AS bindings`).get() },
      { agents: 1, sessions: 1, bindings: 1 },
    );

    const missingBindingSessionId = id("ses_", "4");
    const missingBindingAssertionId = id("asn_", "4");
    const missingBindingTraceId = id("trc_", "4");
    database.exec("BEGIN IMMEDIATE");
    insertAssertion(database, {
      assertionId: missingBindingAssertionId,
      action: "SESSION_CREATE",
      applicationId: "web",
      conversationId: "conversation",
      sessionId: missingBindingSessionId,
      traceId: missingBindingTraceId,
    });
    database.prepare(`INSERT INTO platform_sessions(
      org_id, agent_id, session_id, title, status, created_config_version,
      created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
      archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms
    ) VALUES (
      'org', ?, ?, NULL, 'ACTIVE', 1, ?, ?, ?, 0,
      NULL, NULL, NULL, NULL
    )`).run(
      AGENT_ID,
      missingBindingSessionId,
      ACTOR_ID,
      missingBindingAssertionId,
      missingBindingTraceId,
    );
    assert.throws(() => database.exec("COMMIT"), /foreign key/iu);
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_sessions WHERE session_id = ?")
        .get(missingBindingSessionId)!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("Asset completeness and configuration references enforce child-first sealing", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCore(database);
    seedAgentAndConfiguration(database);
    database.exec("COMMIT");

    const parentOnlyToolId = id("tmv_", "0");
    database.exec("BEGIN IMMEDIATE");
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', ?, 1, 2, 'registry', ?, 0)`).run(
        AGENT_ID,
        parentOnlyToolId,
        "1".repeat(64),
        id("trc_", "0"),
      ),
      /content is incomplete/iu,
    );
    database.exec("ROLLBACK");

    const missingParentToolId = id("tmv_", "1");
    database.exec("BEGIN IMMEDIATE");
    database.prepare(`INSERT INTO platform_tool_manifest_version_content(
      org_id, agent_id, asset_version_id, asset_kind, manifest_json
    ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', '{}')`).run(AGENT_ID, missingParentToolId);
    assert.throws(() => database.exec("COMMIT"), /foreign key/iu);
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.equal(
      database.prepare(`SELECT COUNT(*) AS count
        FROM platform_tool_manifest_version_content
        WHERE asset_version_id = ?`).get(missingParentToolId)!.count,
      0,
    );

    const wrongBytesToolId = id("tmv_", "2");
    database.exec("BEGIN IMMEDIATE");
    database.prepare(`INSERT INTO platform_tool_manifest_version_content(
      org_id, agent_id, asset_version_id, asset_kind, manifest_json
    ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', '{}')`).run(AGENT_ID, wrongBytesToolId);
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', ?, 1, 3, 'registry', ?, 0)`).run(
        AGENT_ID,
        wrongBytesToolId,
        "2".repeat(64),
        id("trc_", "2"),
      ),
      /content is incomplete/iu,
    );
    database.exec("ROLLBACK");

    const gappedSkillId = id("skv_", "3");
    database.exec("BEGIN IMMEDIATE");
    const insertGappedFile = database.prepare(`INSERT INTO platform_skill_version_files(
      org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
      file_path, file_mode, file_content, file_byte_size
    ) VALUES ('org', ?, ?, 'SKILL', ?, ?, 292, ?, 1)`);
    insertGappedFile.run(AGENT_ID, gappedSkillId, 0, "a", Buffer.from("a"));
    insertGappedFile.run(AGENT_ID, gappedSkillId, 2, "b", Buffer.from("b"));
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 'SKILL', ?, 2, 2, 'registry', ?, 0)`).run(
        AGENT_ID,
        gappedSkillId,
        "3".repeat(64),
        id("trc_", "3"),
      ),
      /content is incomplete/iu,
    );
    database.exec("ROLLBACK");

    const countMismatchSkillId = id("skv_", "4");
    database.exec("BEGIN IMMEDIATE");
    const insertCountMismatchFile = database.prepare(`INSERT INTO platform_skill_version_files(
      org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
      file_path, file_mode, file_content, file_byte_size
    ) VALUES ('org', ?, ?, 'SKILL', ?, ?, 292, ?, 1)`);
    insertCountMismatchFile.run(AGENT_ID, countMismatchSkillId, 0, "a", Buffer.from("a"));
    insertCountMismatchFile.run(AGENT_ID, countMismatchSkillId, 2, "b", Buffer.from("b"));
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 'SKILL', ?, 3, 2, 'registry', ?, 0)`).run(
        AGENT_ID,
        countMismatchSkillId,
        "4".repeat(64),
        id("trc_", "4"),
      ),
      /content is incomplete/iu,
    );
    database.exec("ROLLBACK");

    const byteMismatchSkillId = id("skv_", "6");
    database.exec("BEGIN IMMEDIATE");
    const insertByteMismatchFile = database.prepare(`INSERT INTO platform_skill_version_files(
      org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
      file_path, file_mode, file_content, file_byte_size
    ) VALUES ('org', ?, ?, 'SKILL', ?, ?, 292, ?, 1)`);
    insertByteMismatchFile.run(AGENT_ID, byteMismatchSkillId, 0, "a", Buffer.from("a"));
    insertByteMismatchFile.run(AGENT_ID, byteMismatchSkillId, 1, "b", Buffer.from("b"));
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 'SKILL', ?, 2, 3, 'registry', ?, 0)`).run(
        AGENT_ID,
        byteMismatchSkillId,
        "6".repeat(64),
        id("trc_", "6"),
      ),
      /content is incomplete/iu,
    );
    database.exec("ROLLBACK");

    const toolId = id("tmv_", "N");
    database.exec("BEGIN IMMEDIATE");
    database.prepare(`INSERT INTO platform_tool_manifest_version_content(
      org_id, agent_id, asset_version_id, asset_kind, manifest_json
    ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', '{}')`).run(AGENT_ID, toolId);
    database.prepare(`INSERT INTO platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind, asset_digest,
      file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
    ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', ?, 1, 2, 'registry', ?, 0)`).run(
      AGENT_ID,
      toolId,
      "c".repeat(64),
      id("trc_", "O"),
    );
    database.exec("COMMIT");

    const replacementToolId = id("tmv_", "5");
    database.exec("BEGIN IMMEDIATE");
    database.prepare(`INSERT INTO platform_tool_manifest_version_content(
      org_id, agent_id, asset_version_id, asset_kind, manifest_json
    ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', '{}')`).run(AGENT_ID, replacementToolId);
    assert.throws(
      () => database.prepare(`INSERT OR REPLACE INTO platform_agent_asset_versions(
        org_id, agent_id, asset_version_id, asset_kind, asset_digest,
        file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
      ) VALUES ('org', ?, ?, 'TOOL_MANIFEST', ?, 1, 2, 'registry', ?, 0)`).run(
        AGENT_ID,
        replacementToolId,
        "c".repeat(64),
        id("trc_", "5"),
      ),
      /immutable/iu,
    );
    database.exec("ROLLBACK");
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_agent_asset_versions WHERE asset_version_id = ?")
        .get(toolId)!.count,
      1,
    );
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_agent_asset_versions WHERE asset_version_id = ?")
        .get(replacementToolId)!.count,
      0,
    );

    const skillId = id("skv_", "R");
    database.exec("BEGIN IMMEDIATE");
    database.prepare(`INSERT INTO platform_skill_version_files(
      org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
      file_path, file_mode, file_content, file_byte_size
    ) VALUES ('org', ?, ?, 'SKILL', 0, 'SKILL.md', 292, ?, 3)`).run(
      AGENT_ID,
      skillId,
      Buffer.from("abc"),
    );
    database.prepare(`INSERT INTO platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind, asset_digest,
      file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
    ) VALUES ('org', ?, ?, 'SKILL', ?, 1, 3, 'registry', ?, 0)`).run(
      AGENT_ID,
      skillId,
      "e".repeat(64),
      id("trc_", "S"),
    );
    database.exec("COMMIT");

    database.exec("BEGIN IMMEDIATE");
    assert.throws(
      () => database.prepare(`INSERT INTO platform_skill_version_files(
        org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
        file_path, file_mode, file_content, file_byte_size
      ) VALUES ('org', ?, ?, 'SKILL', 1, 'late.txt', 292, ?, 1)`).run(
        AGENT_ID,
        skillId,
        Buffer.from("x"),
      ),
      /immutable/iu,
    );
    database.exec("ROLLBACK");

    const config2Assertion = id("asn_", "T");
    const config2Trace = id("trc_", "U");
    database.exec("BEGIN IMMEDIATE");
    insertAssertion(database, {
      assertionId: config2Assertion,
      action: "CONFIG_PUBLISH",
      traceId: config2Trace,
    });
    database.prepare(`INSERT INTO platform_agent_config_asset_refs(
      org_id, agent_id, config_version, asset_kind, asset_ordinal,
      asset_version_id, asset_digest
    ) VALUES ('org', ?, 2, 'TOOL_MANIFEST', 0, ?, ?)`).run(
      AGENT_ID,
      toolId,
      "c".repeat(64),
    );
    database.prepare(`INSERT INTO platform_agent_config_versions(
      org_id, agent_id, config_version, schema_version, configuration_digest,
      configuration_json, created_by_actor_id, created_by_actor_assertion_id,
      created_trace_id, created_at_ms
    ) VALUES ('org', ?, 2, 1, ?, '{}', ?, ?, ?, 0)`).run(
      AGENT_ID,
      "f".repeat(64),
      ACTOR_ID,
      config2Assertion,
      config2Trace,
    );
    database.exec("COMMIT");

    const config3Assertion = id("asn_", "V");
    const config3Trace = id("trc_", "W");
    database.exec("BEGIN IMMEDIATE");
    insertAssertion(database, {
      assertionId: config3Assertion,
      action: "CONFIG_PUBLISH",
      traceId: config3Trace,
    });
    database.prepare(`INSERT INTO platform_agent_config_versions(
      org_id, agent_id, config_version, schema_version, configuration_digest,
      configuration_json, created_by_actor_id, created_by_actor_assertion_id,
      created_trace_id, created_at_ms
    ) VALUES ('org', ?, 3, 1, ?, '{}', ?, ?, ?, 0)`).run(
      AGENT_ID,
      "0".repeat(64),
      ACTOR_ID,
      config3Assertion,
      config3Trace,
    );
    assert.throws(
      () => database.prepare(`INSERT INTO platform_agent_config_asset_refs(
        org_id, agent_id, config_version, asset_kind, asset_ordinal,
        asset_version_id, asset_digest
      ) VALUES ('org', ?, 3, 'TOOL_MANIFEST', 0, ?, ?)`).run(
        AGENT_ID,
        toolId,
        "c".repeat(64),
      ),
      /immutable/iu,
    );
    database.exec("ROLLBACK");

    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    database.close();
  }
});

test("representative retained rows reject UPDATE, DELETE, REPLACE, and UPSERT bypasses", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCore(database);
    database.prepare(`INSERT INTO platform_registry_settings(setting_key, setting_value)
      VALUES ('identity_subject_key_verifier', ?)`).run(DIGEST);
    database.prepare(`INSERT INTO platform_administration_audit_events(
      event_id, org_id, action, service_id, trace_id, payload_json, created_at_ms
    ) VALUES (?, 'org', 'TEST', 'registry', ?, '{}', 0)`).run(
      id("paa_", "X"),
      TRACE_ID,
    );
    database.exec("COMMIT");

    const attempts = [
      () => database.exec(`UPDATE platform_registry_settings
        SET setting_value = '${"b".repeat(64)}'
        WHERE setting_key = 'identity_subject_key_verifier'`),
      () => database.exec(`DELETE FROM platform_registry_settings
        WHERE setting_key = 'identity_subject_key_verifier'`),
      () => database.exec(`INSERT OR REPLACE INTO platform_registry_settings(setting_key, setting_value)
        VALUES ('identity_subject_key_verifier', '${"b".repeat(64)}')`),
      () => database.exec(`INSERT INTO platform_registry_settings(setting_key, setting_value)
        VALUES ('identity_subject_key_verifier', '${"b".repeat(64)}')
        ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value`),
      () => database.exec("UPDATE platform_administration_audit_events SET action = 'CHANGED'"),
      () => database.exec("DELETE FROM platform_administration_audit_events"),
      () => database.exec(`INSERT OR REPLACE INTO platform_administration_audit_events(
        event_id, org_id, action, service_id, trace_id, payload_json, created_at_ms
      ) VALUES ('${id("paa_", "X")}', 'org', 'CHANGED', 'registry', '${TRACE_ID}', '{}', 1)`),
      () => database.exec(`INSERT INTO platform_administration_audit_events(
        event_id, org_id, action, service_id, trace_id, payload_json, created_at_ms
      ) VALUES ('${id("paa_", "X")}', 'org', 'CHANGED', 'registry', '${TRACE_ID}', '{}', 1)
      ON CONFLICT(event_id) DO UPDATE SET action = excluded.action`),
    ];
    for (const attempt of attempts) {
      assert.throws(attempt, /immutable|append-only/iu);
    }
    assert.deepEqual(
      { ...database.prepare(
        "SELECT setting_key, setting_value FROM platform_registry_settings",
      ).get() },
      { setting_key: "identity_subject_key_verifier", setting_value: DIGEST },
    );
    assert.deepEqual(
      { ...database.prepare(
        "SELECT action, created_at_ms FROM platform_administration_audit_events",
      ).get() },
      { action: "TEST", created_at_ms: 0 },
    );
  } finally {
    database.close();
  }
});
