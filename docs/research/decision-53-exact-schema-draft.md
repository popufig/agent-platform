# Decision #53 exact-schema draft: final Agent asset parent and child content

**Status:** `[U] DRAFT FOR EXACT-BYTE CONFIRMATION — DO NOT IMPLEMENT.` Boss has selected the six high-level
recommended directions retained from the Decision #53 preparation packet. This draft converts only the three-table local asset
fragment into one non-optional physical proposal. It is not an accepted decision, buildable specification,
implementation authorization, executable evidence, or global control-plane manifest.

This document deliberately does **not** define or install an actor-audit carrier, trusted publication writer,
product route, marker, initializer, configuration writer, or completed reopen. The future Agent, assertion,
and service-principal relations are external parents. A local fixture may prove the child-side interfaces,
but earns zero implementation or global-manifest credit for those parents.

## 1. Product invariant and closed scope

The asset row is the immutable Agent-owned identity of exactly one complete canonical Tool manifest or Skill
version. Child content is born first. The parent is born last and seals exact count and raw stored byte size.
No content may be added after that seal, and no retained row may be replaced, updated, or deleted. The exact
five-column BINARY parent interface required by Decision #51 is directly addressable:

```text
(org_id, agent_id, asset_version_id, asset_kind, asset_digest)
```

The trusted publisher will eventually authenticate actor and service context before SQL. This local fragment
does not attempt to authenticate a service from namespace membership. It records the selected non-null actor,
actor assertion, service-principal spelling, trace, and a nonnegative `created_at_ms`; the future trusted
writer, not this CHECK, must derive that value from authority database time. `creator_scope` checks only the
exact already-existing assertion and ACTIVE Agent predicates frozen below. It neither creates nor substitutes
for the separately required actor audit.

The physical proposal has exactly three `STRICT, WITHOUT ROWID` tables, no explicit index, and eleven
triggers. It has no compatibility view, alias, migration, historical v1 table, redundant Skill byte-size
column, or alternate asset digest domain.

## 2. Exact fourteen-object manifest

Application-owned objects are installed in exactly this order:

| Ordinal | Type | Name | Target table |
|---:|---|---|---|
| 1 | table | `platform_tool_manifest_version_content` | `platform_tool_manifest_version_content` |
| 2 | table | `platform_skill_version_files` | `platform_skill_version_files` |
| 3 | table | `platform_agent_asset_versions` | `platform_agent_asset_versions` |
| 4 | trigger | `platform_tool_manifest_version_content_no_replace` | `platform_tool_manifest_version_content` |
| 5 | trigger | `platform_tool_manifest_version_content_immutable` | `platform_tool_manifest_version_content` |
| 6 | trigger | `platform_tool_manifest_version_content_retained` | `platform_tool_manifest_version_content` |
| 7 | trigger | `platform_skill_version_files_no_replace` | `platform_skill_version_files` |
| 8 | trigger | `platform_skill_version_files_immutable` | `platform_skill_version_files` |
| 9 | trigger | `platform_skill_version_files_retained` | `platform_skill_version_files` |
| 10 | trigger | `platform_agent_asset_versions_no_replace` | `platform_agent_asset_versions` |
| 11 | trigger | `platform_agent_asset_versions_immutable` | `platform_agent_asset_versions` |
| 12 | trigger | `platform_agent_asset_versions_retained` | `platform_agent_asset_versions` |
| 13 | trigger | `platform_agent_asset_versions_creator_scope` | `platform_agent_asset_versions` |
| 14 | trigger | `platform_agent_asset_versions_content_complete` | `platform_agent_asset_versions` |

The SQL statement for each object is exactly the content of its fence below, excluding the Markdown fence
and its terminating document line break. Statements use LF, have no leading/trailing blank line, and omit a
semicolon. Installers execute the fourteen strings individually in manifest order inside the caller-owned
publication transaction.

`[V]` A direct UTF-8 extraction of those fourteen fence payloads on this draft produced these independent
byte counts and bare SHA-256 checksums. They identify proposal bytes only and are not implementation evidence:

| Ordinal | UTF-8 bytes | SHA-256 |
|---:|---:|---|
| 1 | 1,436 | `ecbf82c7676f893b9fce453005138e375e5f0c5e2ac62699372159de8d357a5a` |
| 2 | 1,679 | `f5d106ce6b71373bf11cb0ecb056f38b310e6c210158eac99903d81ba8fd772f` |
| 3 | 3,751 | `cb73383ec082b926dc773c117cf4230c90566cfddc1bdf0e7f5595159dcb4b26` |
| 4 | 913 | `b842c72131cfc1482d705857fa8cda5e399e6af007d2d136425cb0914db846c4` |
| 5 | 199 | `048fefe20c8dd93425d9deba460b0ca2e482b3b4bd65eabc16c9693e2ca83552` |
| 6 | 197 | `2cf4fbdca615c09cf4792baa59899a370dc9bd9a60c908f22aba86bb7561e48e` |
| 7 | 1,249 | `3dbc33e33594588daf794607713cbcbeb00c7af17b4ef7355c6dfb2a4af4b038` |
| 8 | 170 | `009f8f6b7c72724df4fb5530de9b45bd7c2dcf69f1eda4a5b05b42a39c9b0b05` |
| 9 | 168 | `726d9f82070bc82370723f057b9d106f84451662728b14fbefbfdc4258286602` |
| 10 | 1,728 | `161b300af822e798f65e84959043bf86de058a7a16b7b89eeef702d55e6c5757` |
| 11 | 181 | `0fd13170a6ebf94d3f04ff2ed788b18beef15b9e47bff73d7ac9bd068c663af1` |
| 12 | 179 | `13e9cdbd67211152a1b90d26196e86387341a24089eb01ef9ccac67ce73d2050` |
| 13 | 1,177 | `91b42ca26c9f709035d1ef9ba5dc9e5e0e0a09564d535e4f262283f63e3027b4` |
| 14 | 3,037 | `48ef2380a2eb12cb99ca22df4bcae09e7968da70f3864cf61eb7f58f686a6709` |

## 3. Exact table SQL

### 3.1 Object 1 — Tool-manifest content

```sql
CREATE TABLE platform_tool_manifest_version_content (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("agent_id") = 'text'
    AND length(CAST("agent_id" AS BLOB)) = 26
    AND instr("agent_id", char(0)) = 0
    AND substr("agent_id", 1, 4) = 'agt_'
    AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("asset_version_id") = 'text'
    AND length(CAST("asset_version_id" AS BLOB)) = 26
    AND instr("asset_version_id", char(0)) = 0
    AND substr("asset_version_id", 1, 4) = 'tmv_'
    AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (asset_kind = 'TOOL_MANIFEST'),
  manifest_json TEXT COLLATE BINARY NOT NULL CHECK (
    (
      typeof("manifest_json") = 'text'
      AND length(CAST("manifest_json" AS BLOB)) BETWEEN 1 AND 1048576
      AND instr("manifest_json", char(0)) = 0
    )
    AND json_valid("manifest_json")
  ),
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
    REFERENCES platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind
    )
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID
```

`json_valid` is only a storage backstop. It does not prove canonical Tool-v2 JSON or well-formed retained
UTF-8; those remain pure-codec and raw-reader obligations.

### 3.2 Object 2 — Skill files

```sql
CREATE TABLE platform_skill_version_files (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("agent_id") = 'text'
    AND length(CAST("agent_id" AS BLOB)) = 26
    AND instr("agent_id", char(0)) = 0
    AND substr("agent_id", 1, 4) = 'agt_'
    AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("asset_version_id") = 'text'
    AND length(CAST("asset_version_id" AS BLOB)) = 26
    AND instr("asset_version_id", char(0)) = 0
    AND substr("asset_version_id", 1, 4) = 'skv_'
    AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (asset_kind = 'SKILL'),
  file_ordinal INTEGER NOT NULL CHECK (file_ordinal BETWEEN 0 AND 1023),
  file_path TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("file_path") = 'text'
    AND length(CAST("file_path" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("file_path", char(0)) = 0
  ),
  file_mode INTEGER NOT NULL CHECK (file_mode IN (292, 365)),
  file_content BLOB NOT NULL CHECK (
    typeof(file_content) = 'blob'
    AND length(file_content) BETWEEN 0 AND 1048576
  ),
  PRIMARY KEY (org_id, agent_id, asset_version_id, file_ordinal),
  UNIQUE (org_id, agent_id, asset_version_id, file_path),
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
    REFERENCES platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind
    )
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID
```

There is deliberately no `file_byte_size`; `length(file_content)` is the only retained per-file byte-count
authority. POSIX/NFC/path topology and `SKILL.md` semantics remain codec checks rather than SQL claims.

### 3.3 Object 3 — Agent asset parent

```sql
CREATE TABLE platform_agent_asset_versions (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("agent_id") = 'text'
    AND length(CAST("agent_id" AS BLOB)) = 26
    AND instr("agent_id", char(0)) = 0
    AND substr("agent_id", 1, 4) = 'agt_'
    AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL,
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (
    asset_kind IN ('TOOL_MANIFEST', 'SKILL')
  ),
  asset_digest TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("asset_digest") = 'text'
    AND length(CAST("asset_digest" AS BLOB)) = 64
    AND instr("asset_digest", char(0)) = 0
    AND "asset_digest" NOT GLOB '*[^0-9a-f]*'
  ),
  file_count INTEGER NOT NULL,
  byte_size INTEGER NOT NULL,
  created_by_actor_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_actor_id") = 'text'
    AND length(CAST("created_by_actor_id" AS BLOB)) = 26
    AND instr("created_by_actor_id", char(0)) = 0
    AND substr("created_by_actor_id", 1, 4) = 'act_'
    AND substr("created_by_actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_actor_assertion_id") = 'text'
    AND length(CAST("created_by_actor_assertion_id" AS BLOB)) = 26
    AND instr("created_by_actor_assertion_id", char(0)) = 0
    AND substr("created_by_actor_assertion_id", 1, 4) = 'asn_'
    AND substr("created_by_actor_assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_service_principal_id") = 'text'
    AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("created_by_service_principal_id", char(0)) = 0
  ),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_trace_id") = 'text'
    AND length(CAST("created_trace_id" AS BLOB)) = 26
    AND instr("created_trace_id", char(0)) = 0
    AND substr("created_trace_id", 1, 4) = 'trc_'
    AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  UNIQUE (asset_version_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind, asset_digest),
  UNIQUE (org_id, agent_id, asset_kind, asset_digest),
  FOREIGN KEY (org_id, agent_id)
    REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (created_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  CHECK (
    (
      asset_kind = 'TOOL_MANIFEST'
      AND typeof("asset_version_id") = 'text'
      AND length(CAST("asset_version_id" AS BLOB)) = 26
      AND instr("asset_version_id", char(0)) = 0
      AND substr("asset_version_id", 1, 4) = 'tmv_'
      AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
      AND file_count = 1
      AND byte_size BETWEEN 1 AND 1048576
    )
    OR
    (
      asset_kind = 'SKILL'
      AND typeof("asset_version_id") = 'text'
      AND length(CAST("asset_version_id" AS BLOB)) = 26
      AND instr("asset_version_id", char(0)) = 0
      AND substr("asset_version_id", 1, 4) = 'skv_'
      AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
      AND file_count BETWEEN 1 AND 1024
      AND byte_size BETWEEN 1 AND 16777216
    )
  )
) STRICT, WITHOUT ROWID
```

The six constraints declared from `PRIMARY KEY` through the last `UNIQUE` are the complete parent conflict
domain list in that declaration order. The final `(org_id, agent_id, asset_kind, asset_digest)` key is the
sole content-idempotency selector. The five-column key immediately before it is the exact Decision #51
parent interface. All three FKs are immediate. Assertion deferral is neither required nor permitted here:
`creator_scope` also requires the assertion to exist before this INSERT.

## 4. Exact trigger SQL

### 4.1 Objects 4–6 — Tool content history

```sql
CREATE TRIGGER platform_tool_manifest_version_content_no_replace
BEFORE INSERT ON platform_tool_manifest_version_content
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_asset_versions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND sealed.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND sealed.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
)
OR EXISTS (
  SELECT 1
  FROM platform_tool_manifest_version_content AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Tool-manifest content is sealed or cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_tool_manifest_version_content_immutable
BEFORE UPDATE ON platform_tool_manifest_version_content
BEGIN
  SELECT RAISE(ABORT, 'Registry Tool-manifest content is immutable');
END
```

```sql
CREATE TRIGGER platform_tool_manifest_version_content_retained
BEFORE DELETE ON platform_tool_manifest_version_content
BEGIN
  SELECT RAISE(ABORT, 'Registry Tool-manifest content is retained');
END
```

### 4.2 Objects 7–9 — Skill file history

```sql
CREATE TRIGGER platform_skill_version_files_no_replace
BEFORE INSERT ON platform_skill_version_files
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_asset_versions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND sealed.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND sealed.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
)
OR EXISTS (
  SELECT 1
  FROM platform_skill_version_files AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.file_ordinal IS NEW.file_ordinal
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.file_path COLLATE BINARY = NEW.file_path COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Skill files are sealed or cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_skill_version_files_immutable
BEFORE UPDATE ON platform_skill_version_files
BEGIN
  SELECT RAISE(ABORT, 'Registry Skill files are immutable');
END
```

```sql
CREATE TRIGGER platform_skill_version_files_retained
BEFORE DELETE ON platform_skill_version_files
BEGIN
  SELECT RAISE(ABORT, 'Registry Skill files are retained');
END
```

### 4.3 Objects 10–14 — Parent history, attribution, and content seal

The parent insert guard intentionally retains all six arms even though global `asset_version_id` uniqueness
makes several valid-row collisions overlap. This is the required complete replacement closure: adding or
changing any parent conflict domain requires changing this trigger and the global manifest together.

```sql
CREATE TRIGGER platform_agent_asset_versions_no_replace
BEFORE INSERT ON platform_agent_asset_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_asset_versions AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
  )
  OR existing.asset_version_id COLLATE BINARY
       = NEW.asset_version_id COLLATE BINARY
  OR existing.created_by_actor_assertion_id COLLATE BINARY
       = NEW.created_by_actor_assertion_id COLLATE BINARY
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    AND existing.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    AND existing.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset versions cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_agent_asset_versions_immutable
BEFORE UPDATE ON platform_agent_asset_versions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset versions are immutable');
END
```

```sql
CREATE TRIGGER platform_agent_asset_versions_retained
BEFORE DELETE ON platform_agent_asset_versions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset versions are retained');
END
```

`creator_scope` consumes only the predicates confirmed for this asset slice. In particular, it does not add
or assume an installation column on the future assertion parent.

```sql
CREATE TRIGGER platform_agent_asset_versions_creator_scope
BEFORE INSERT ON platform_agent_asset_versions
WHEN NOT (
  EXISTS (
    SELECT 1
    FROM platform_agents AS agent
    WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND agent.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  )
  AND EXISTS (
    SELECT 1
    FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY
            = NEW.created_by_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY
            = NEW.created_by_actor_id COLLATE BINARY
      AND assertion.action COLLATE BINARY IS 'ASSET_PUBLISH' COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND assertion.session_id IS NULL
      AND assertion.application_id IS NULL
      AND assertion.conversation_id IS NULL
      AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset creator scope mismatch');
END
```

The completeness trigger calculates no digest and trusts no redundant child aggregate. It reads the raw
stored Tool JSON byte length or each Skill BLOB length directly. The Skill count plus primary key plus
`MIN = 0` and `MAX = file_count - 1` proves the exact dense ordinal interval.

```sql
CREATE TRIGGER platform_agent_asset_versions_content_complete
BEFORE INSERT ON platform_agent_asset_versions
WHEN NOT (
  (
    NEW.asset_kind COLLATE BINARY IS 'TOOL_MANIFEST' COLLATE BINARY
    AND (SELECT COUNT(*)
         FROM platform_tool_manifest_version_content AS content
         WHERE content.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
           AND content.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
           AND content.asset_version_id COLLATE BINARY
                 = NEW.asset_version_id COLLATE BINARY
           AND content.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY)
        IS 1
    AND NEW.byte_size IS (
      SELECT length(CAST(content.manifest_json AS BLOB))
      FROM platform_tool_manifest_version_content AS content
      WHERE content.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND content.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND content.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND content.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    )
  )
  OR
  (
    NEW.asset_kind COLLATE BINARY IS 'SKILL' COLLATE BINARY
    AND (SELECT COUNT(*)
         FROM platform_skill_version_files AS file
         WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
           AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
           AND file.asset_version_id COLLATE BINARY
                 = NEW.asset_version_id COLLATE BINARY
           AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY)
        IS NEW.file_count
    AND COALESCE((
      SELECT SUM(length(file.file_content))
      FROM platform_skill_version_files AS file
      WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND file.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    ), 0) IS NEW.byte_size
    AND COALESCE((
      SELECT MIN(file.file_ordinal)
      FROM platform_skill_version_files AS file
      WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND file.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    ), -1) IS 0
    AND COALESCE((
      SELECT MAX(file.file_ordinal)
      FROM platform_skill_version_files AS file
      WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND file.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    ), -1) IS NEW.file_count - 1
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset content is incomplete');
END
```

These triggers are order-independent for correctness. Every history trigger independently covers its named
DML family; neither completeness nor creator scope is relied on to protect a conflict. Operational
connections still require `foreign_keys = 1`, `recursive_triggers = 1`,
`ignore_check_constraints = 0`, and `defer_foreign_keys = 0` before use.

## 5. Exact fragment and assertion API

The proposed implementation module is exactly
`skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts`. Its public schema-only surface is:

```ts
export interface RegistryAgentAssetsV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export interface RegistryAgentAssetsV12TableObject
  extends RegistryAgentAssetsV12SchemaObject {
  readonly type: "table";
}

export interface RegistryAgentAssetsV12TriggerObject
  extends RegistryAgentAssetsV12SchemaObject {
  readonly type: "trigger";
}

export type RegistryAgentAssetsV12ObjectInventory = readonly [
  RegistryAgentAssetsV12TableObject,
  RegistryAgentAssetsV12TableObject,
  RegistryAgentAssetsV12TableObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
];

export const REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS:
  RegistryAgentAssetsV12ObjectInventory;

export const REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT: PublicationFragment;

export class RegistryAgentAssetsV12SchemaError extends Error {
  constructor(message: string);
}

export function assertRegistryAgentAssetsV12Schema(
  read: PublicationReadSql,
): void;
```

The exported array is runtime-frozen and statically constrained to a fourteen-element tuple of three table
objects followed by eleven trigger objects in section 2 order. Every object and its `{type,name,table,sql}`
record is frozen. `REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT` is frozen, has exact
`name = "registry-agent-assets-v12-schema"`, and its only method executes each fixed SQL string once in that
order. It accepts only the publication kernel's mutation facade, emits no `BEGIN`, savepoint, COMMIT,
ROLLBACK, marker, seed, DML, or assertion call, and retains no facade.

The module may import only the publication kernel facade types, `normalizeSqlStructure`, and the frozen
Registry-v7 representation-check helpers used to generate the literal table SQL. It imports no Registry,
driver, codec, audit, writer, marker, initializer, or legacy schema module.

`assertRegistryAgentAssetsV12Schema` is a read-only installation-phase local assertion with this exact
contract:

1. Reject a case-insensitive main-schema object named `pragma_database_list` before invoking
   `main.pragma_database_list()`.
2. Require the database list to contain only `main` and `temp`; any attachment rejects.
3. Query non-internal, non-null-SQL main objects whose name case-insensitively equals one of the fourteen
   manifest names **or** whose target table case-insensitively equals one of the three owned tables.
4. Require exactly one case-exact row per manifest object, exact type, exact `tbl_name`, and
   `normalizeSqlStructure(actual.sql) = normalizeSqlStructure(expected.sql)`. Missing, altered, duplicate,
   case-varied, or extra table/index/trigger/view objects reject.
5. Run the same protected-name/target-table query over `sqlite_temp_schema` and require no rows. A TEMP table,
   view, index, or trigger that shadows a protected name or targets an owned main table rejects.

SQLite-owned `sqlite_autoindex_*` rows have null SQL and are not application-owned manifest entries. The
gate below separately proves their exact non-partial unique domains, ordered key columns, descending flags,
and BINARY collations. The local assertion proves only these fourteen objects. It does not assert or award
credit for the external Agent/assertion/service parents, their future extra columns, or the global manifest.

## 6. Exact external-parent interface and test-only fixture

This fragment requires, but does not own, these external interfaces:

- `platform_agents`: one exact candidate key `(org_id, agent_id)` whose parent columns use BINARY collation,
  plus a BINARY `status` column consumed by `creator_scope`.
- `platform_actor_assertions`: one exact globally unique BINARY `assertion_id` parent key; BINARY
  `org_id, actor_id, action, agent_id, trace_id`; and nullable `session_id, application_id,
  conversation_id` consumed by `creator_scope`. Its closed action vocabulary must contain the exact
  `ASSET_PUBLISH` arm. A future parent may add columns, but this asset slice neither consumes nor proves them.
- `platform_service_principals`: the exact BINARY `service_principal_id` primary key accepted by Decision
  #49. Existence supplies attribution vocabulary only.

The completed global schema assertion must inspect those parent candidates and reject a non-BINARY,
partial, expression, reordered, or otherwise incompatible key. Child-declared `COLLATE BINARY` cannot repair
a NOCASE parent because SQLite FK equality uses the parent key's collations.

The isolated dual-driver gate creates only this unowned fixture before installing the fragment:

```sql
CREATE TABLE platform_agents (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  status TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE platform_actor_assertions (
  assertion_id TEXT COLLATE BINARY PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  actor_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY,
  application_id TEXT COLLATE BINARY,
  conversation_id TEXT COLLATE BINARY,
  trace_id TEXT COLLATE BINARY NOT NULL
) STRICT, WITHOUT ROWID;

CREATE TABLE platform_service_principals (
  service_principal_id TEXT COLLATE BINARY PRIMARY KEY
) STRICT, WITHOUT ROWID;
```

Fixture table layout beyond the named keys/columns is test convenience, not a selected final parent shape.
The fixture creates no actor audit and is never included in the fourteen-object manifest or implementation
credit.

## 7. Mandatory two-driver executable gate

One future named gate, `registry-agent-assets-v12-schema`, must run the same behavioral matrix against Node
`DatabaseSync` and `better-sqlite3`. Driver-version differences are reported; neither driver may be skipped.
The checked-in test owns an independent literal copy of the expected object inventory and critical SQL
predicates rather than deriving every expectation from production constants.

### 7.1 Installation and physical shape

1. Install all fourteen objects inside `BEGIN IMMEDIATE`, assert the exact filtered
   `sqlite_schema(rowid,type,name,tbl_name,sql)` order and normalized SQL, then roll back to zero owned
   objects. Inject failure after each ordinal 1..14 and prove the visible prefix is exact and rollback leaves
   zero owned objects.
2. Freeze `table_xinfo` exactly: Tool `5`, Skill `8`, parent `12` columns in section 3 order; exact declared
   affinity, `NOT NULL`, no default, no generated/hidden column, and the exact primary-key ordinal. Assert
   `PRAGMA table_list` gives `strict = 1` and `wr = 1`; `rowid`, `_rowid_`, and `oid` are absent.
3. Require no application-owned index. Normalize `PRAGMA index_list/index_xinfo` into
   `(origin,partial,unique,ordered key columns,collation,descending)` and compare the exact domains:
   Tool PK only; Skill PK plus path UNIQUE; parent PK plus its five declared UNIQUEs. Every key column is
   BINARY, every index is unique/non-partial/ascending, and internal autoindex names are not treated as a
   semantic API.
4. Assert exact FK mappings and `NO ACTION/NONE`: each child four-column edge is
   `DEFERRABLE INITIALLY DEFERRED`; all three parent external edges are immediate. Child-first rows without a
   parent may exist inside the transaction but fail COMMIT; external-parent absence fails the parent INSERT
   statement rather than being deferred.

### 7.2 Representation, creator, and completeness matrices

5. Exercise every TEXT/BLOB/integer boundary: stored-byte min/max and off-by-one; embedded NUL; id prefix,
   22-character base64url body and forbidden byte; lower-hex digest; JSON syntax and size; Skill ordinal,
   path size, mode `292|365`, BLOB storage and per-file bytes; parent kind/id/count/aggregate bytes; service
   bytes; trace/actor/assertion ids; and the nonnegative time scalar. Prove Tool-v2 canonicality, Skill path
   semantics, well-formed opaque UTF-8, and digest correspondence are intentionally not inferred from these
   SQL checks.
6. Vary every `creator_scope` predicate independently in the presence of a correctly scoped decoy:
   missing/inactive/wrong Agent; assertion id, organization, actor, action, Agent, non-null Session,
   non-null application, non-null conversation, and trace. The sole positive is exact `ASSET_PUBLISH` plus
   all three nulls. Missing/wrong service parent separately fails the immediate FK. No case variant satisfies
   a BINARY comparison.
7. Positive Tool publication inserts one child then one parent with `file_count = 1` and exact raw JSON
   bytes. Negatives cover zero/two/wrong-scope child rows and every byte-size mismatch.
8. Positive Skill publication covers one file, multiple files, empty non-`SKILL.md` content, both modes, and
   maximum legal endpoints. Negatives cover parent-only, count under/overstatement, shifted/gapped/duplicate
   ordinals, wrong scope/kind, per-file and total-byte excess, and aggregate-byte mismatch. Parent insertion
   must use `SUM(length(file_content))`, never a supplied per-file size. The later fixed reader and stored
   pure parser project `file_path` as raw `filePathBytes`; a driver-decoded string cannot establish fatal
   UTF-8/re-encode equality for the retained path.
9. After a valid parent seal, every late Tool or Skill child INSERT fails with the exact child no-replace
   message even though its FK parent exists. Removing that parent leaves a deferred orphan whose COMMIT
   fails; inserting the matching parent last succeeds.

### 7.3 Complete history and replacement closure

10. Attack Tool PK, Skill PK/path, and each of the six parent conflict arms independently where physically
    constructible. For every domain run plain INSERT, `OR ABORT`, `OR FAIL`, `OR IGNORE`, `OR REPLACE`,
    `REPLACE INTO`, conflict-target `DO NOTHING`, and conflict-target `DO UPDATE`. All attempts preserve the
    original complete rows byte-for-byte; a valid colliding candidate reaches the exact no-replace message.
11. Attack every column with plain UPDATE and `UPDATE OR REPLACE`, including a same-value write and a change
    that collides with another valid UNIQUE row. Attack direct DELETE. Repeat the entire matrix with
    `recursive_triggers` ON and OFF; immutable/retained/no-replace protection does not depend on implicit
    victim DELETE trigger dispatch.
12. Add a sacrificial new UNIQUE to a copied parent DDL without extending `no_replace`; the manifest or
    explicit conflict-domain assertion must fail. This is the positive control proving the six-arm inventory
    can detect schema growth rather than merely testing current collisions.

### 7.4 Assertion and unsafe-connection attacks

13. The local assertion rejects each missing/changed/extra/case-varied object, an explicit index, wrong
    target, rowid/ordinary/NOCASE table substitution, altered CHECK/FK timing, TEMP name shadow, TEMP trigger
    on an owned main table, attached schema, and main/TEMP `pragma_database_list` shadow attempts.
14. Configured positive runs verify `foreign_keys=1`, `recursive_triggers=1`,
    `ignore_check_constraints=0`, and `defer_foreign_keys=0`. Sacrificial unsafe-pragma probes demonstrate
    that FK, CHECK, or immediate-parent timing can otherwise be bypassed or deferred; those are negative
    boundary controls, never supported modes.
15. Run `foreign_key_check` only as a secondary diagnostic after positive commits. It must not substitute for
    creator predicates, content completeness, history retention, parent collation inspection, or canonical
    codec/read evidence.
16. In a separate integration fixture, install the accepted Decision #51 configuration-C fragment against
    this real asset parent rather than its unowned asset stub. A zero-reference configuration commits without
    an asset; a nonzero Tool/Skill reference commits only for the exact five-column parent; wrong kind,
    digest, id, organization, Agent, ordinal, reorder, missing parent, and NOCASE-parent substitutions fail.
    This proves interface compatibility only and supplies no configuration writer/current-pointer/audit or
    global-manifest credit.

This gate supplies only local three-table/eleven-trigger evidence. Even a complete pass grants zero trusted
writer, actor audit, authorization, exact semantic codec, raw fixed reader, global manifest, marker,
initializer, completed reopen, configuration integration, product route/UI, Stage 04, or O12 credit.

## 8. No compatibility path

The historical rowid asset tables, explicit content-identity index, `created_by_service_id`, redundant
`file_byte_size`, `no_update/no_delete` trigger names, Tool/Skill v1 digest domains, source-tree reader, and
old writer are not inputs to this fragment. They are neither installed beside it nor migrated, aliased,
dual-read, repaired, or accepted as fallback. Fresh databases are reprovisioned after the complete final-v12
graph is accepted and implemented.

## 9. Adversarial review of this draft

The draft was attacked against the core principles, Decisions #34/#45/#51/#52, the falsified-mechanism
catalog, and the O12 route specification.

- **P0: 0 known.** The parent directly owns Agent identity, immutable content identity, non-null attribution,
  and the five-column C-reference interface. No sandbox or caller input becomes authority.
- **P1: 0 known after correction.** The most likely replacement hole was checking only the parent PK/global
  id. The final trigger names all six PK/UNIQUE domains explicitly, while both child alternate conflict and
  parent-already-sealed paths are separately guarded. The most likely topology hole was making the assertion
  FK deferred; it is now immediate and `creator_scope` independently requires the row at birth.
- **P2: 0 known within this local slice.** Skill aggregation uses raw BLOB lengths, not a redundant scalar;
  Tool size uses raw stored JSON bytes; dense Skill ordinals use count/min/max plus the primary key; every
  cross-row TEXT comparison explicitly selects BINARY. External parent implementation, actor audit, writer,
  codecs, reader, and global publication remain honestly outside scope rather than implied by fixtures.
- **P3: 0 known.** The manifest count is `3 + 11 = 14`, column counts are `5/8/12`, messages and predicates
  are fixed once, and every legacy spelling is explicitly excluded.

Most likely future regression points that the mandatory gate must keep red are: a seventh parent conflict
domain without a seventh `no_replace` arm; a child INSERT after parent seal; a NOCASE external parent key;
`file_byte_size` reappearing as a second authority; and a local green result being reported as writer/audit/
global-product completion.

**Draft verdict:** `READY_FOR_EXACT-BYTE REVIEW ONLY / DO NOT IMPLEMENT`.
