import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface RegistryIdentityIngressV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export interface RegistryIdentityIngressV12TableObject
  extends RegistryIdentityIngressV12SchemaObject {
  readonly type: "table";
}

export interface RegistryIdentityIngressV12TriggerObject
  extends RegistryIdentityIngressV12SchemaObject {
  readonly type: "trigger";
}

export type RegistryIdentityIngressV12ObjectInventory = readonly [
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TableObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
  RegistryIdentityIngressV12TriggerObject,
];

function schemaObject<
  const Type extends RegistryIdentityIngressV12SchemaObject["type"],
>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<RegistryIdentityIngressV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const INSTALLATIONS_TABLE = "web_application_installations";
const ACTORS_TABLE = "platform_actor_identities";
const SUBJECTS_TABLE = "web_auth_session_subjects";
const SESSIONS_TABLE = "web_auth_sessions";

const INSTALLATIONS_TABLE_OBJECT = schemaObject(
  "table",
  "web_application_installations",
  "web_application_installations",
  `CREATE TABLE web_application_installations (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("application_id") = 'text'
    AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("application_id", char(0)) = 0
  ),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("installation_id") = 'text'
    AND length(CAST("installation_id" AS BLOB)) = 26
    AND instr("installation_id", char(0)) = 0
    AND substr("installation_id", 1, 4) = 'ins_'
    AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  identity_ingress_key_verifier BLOB NOT NULL CHECK (
    typeof(identity_ingress_key_verifier) = 'blob'
    AND length(identity_ingress_key_verifier) = 32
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
  created_at_ms INTEGER NOT NULL CHECK (
    typeof(created_at_ms) = 'integer'
    AND created_at_ms BETWEEN 0 AND 9007199254740991
  ),
  PRIMARY KEY (org_id, application_id, installation_id),
  UNIQUE (org_id, application_id),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID`,
);

const ACTORS_TABLE_OBJECT = schemaObject(
  "table",
  "platform_actor_identities",
  "platform_actor_identities",
  `CREATE TABLE platform_actor_identities (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("actor_id") = 'text'
    AND length(CAST("actor_id" AS BLOB)) = 26
    AND instr("actor_id", char(0)) = 0
    AND substr("actor_id", 1, 4) = 'act_'
    AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  issuer TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("issuer") = 'text'
    AND length(CAST("issuer" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("issuer", char(0)) = 0
  ),
  provider_subject_lookup_v2 BLOB NOT NULL CHECK (
    typeof(provider_subject_lookup_v2) = 'blob'
    AND length(provider_subject_lookup_v2) = 32
  ),
  status TEXT COLLATE BINARY NOT NULL CHECK (
    status IN ('ACTIVE', 'REVOKED')
  ),
  row_version INTEGER NOT NULL CHECK (
    typeof(row_version) = 'integer'
    AND row_version BETWEEN 1 AND 9223372036854775807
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
  created_at_ms INTEGER NOT NULL CHECK (
    typeof(created_at_ms) = 'integer'
    AND created_at_ms BETWEEN 0 AND 9007199254740991
  ),
  revoked_by_service_principal_id TEXT COLLATE BINARY CHECK (
    revoked_by_service_principal_id IS NULL
    OR (
      typeof("revoked_by_service_principal_id") = 'text'
      AND length(CAST("revoked_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
      AND instr("revoked_by_service_principal_id", char(0)) = 0
    )
  ),
  revoked_trace_id TEXT COLLATE BINARY CHECK (
    revoked_trace_id IS NULL
    OR (
      typeof("revoked_trace_id") = 'text'
      AND length(CAST("revoked_trace_id" AS BLOB)) = 26
      AND instr("revoked_trace_id", char(0)) = 0
      AND substr("revoked_trace_id", 1, 4) = 'trc_'
      AND substr("revoked_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
    )
  ),
  revoked_at_ms INTEGER CHECK (
    revoked_at_ms IS NULL
    OR (
      typeof(revoked_at_ms) = 'integer'
      AND revoked_at_ms BETWEEN 0 AND 9007199254740991
    )
  ),
  PRIMARY KEY (org_id, actor_id),
  UNIQUE (org_id, issuer, provider_subject_lookup_v2),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (revoked_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  CHECK (
    (
      status = 'ACTIVE'
      AND revoked_by_service_principal_id IS NULL
      AND revoked_trace_id IS NULL
      AND revoked_at_ms IS NULL
    )
    OR
    (
      status = 'REVOKED'
      AND revoked_by_service_principal_id IS NOT NULL
      AND revoked_trace_id IS NOT NULL
      AND revoked_at_ms IS NOT NULL
      AND revoked_at_ms >= created_at_ms
    )
  )
) STRICT, WITHOUT ROWID`,
);

const SUBJECTS_TABLE_OBJECT = schemaObject(
  "table",
  "web_auth_session_subjects",
  "web_auth_session_subjects",
  `CREATE TABLE web_auth_session_subjects (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("application_id") = 'text'
    AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("application_id", char(0)) = 0
  ),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("installation_id") = 'text'
    AND length(CAST("installation_id" AS BLOB)) = 26
    AND instr("installation_id", char(0)) = 0
    AND substr("installation_id", 1, 4) = 'ins_'
    AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("auth_session_id") = 'text'
    AND length(CAST("auth_session_id" AS BLOB)) = 26
    AND instr("auth_session_id", char(0)) = 0
    AND substr("auth_session_id", 1, 4) = 'was_'
    AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (
    subject_kind IN ('GROUP', 'ROLE')
  ),
  subject_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("subject_id") = 'text'
    AND length(CAST("subject_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("subject_id", char(0)) = 0
  ),
  PRIMARY KEY (
    org_id, application_id, installation_id, auth_session_id,
    subject_kind, subject_id
  ),
  FOREIGN KEY (org_id, application_id, installation_id, auth_session_id)
    REFERENCES web_auth_sessions(
      org_id, application_id, installation_id, auth_session_id
    )
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const SESSIONS_TABLE_OBJECT = schemaObject(
  "table",
  "web_auth_sessions",
  "web_auth_sessions",
  `CREATE TABLE web_auth_sessions (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("application_id") = 'text'
    AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("application_id", char(0)) = 0
  ),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("installation_id") = 'text'
    AND length(CAST("installation_id" AS BLOB)) = 26
    AND instr("installation_id", char(0)) = 0
    AND substr("installation_id", 1, 4) = 'ins_'
    AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("auth_session_id") = 'text'
    AND length(CAST("auth_session_id" AS BLOB)) = 26
    AND instr("auth_session_id", char(0)) = 0
    AND substr("auth_session_id", 1, 4) = 'was_'
    AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  token_digest BLOB NOT NULL CHECK (
    typeof(token_digest) = 'blob'
    AND length(token_digest) = 32
  ),
  csrf_digest BLOB NOT NULL CHECK (
    typeof(csrf_digest) = 'blob'
    AND length(csrf_digest) = 32
  ),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("actor_id") = 'text'
    AND length(CAST("actor_id" AS BLOB)) = 26
    AND instr("actor_id", char(0)) = 0
    AND substr("actor_id", 1, 4) = 'act_'
    AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  issuer TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("issuer") = 'text'
    AND length(CAST("issuer" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("issuer", char(0)) = 0
  ),
  provider_issued_at_ms INTEGER NOT NULL CHECK (
    typeof(provider_issued_at_ms) = 'integer'
    AND provider_issued_at_ms BETWEEN 0 AND 9007199254740991
  ),
  provider_expires_at_ms INTEGER NOT NULL CHECK (
    typeof(provider_expires_at_ms) = 'integer'
    AND provider_expires_at_ms BETWEEN 0 AND 9007199254740991
  ),
  expires_at_ms INTEGER NOT NULL CHECK (
    typeof(expires_at_ms) = 'integer'
    AND expires_at_ms BETWEEN 0 AND 9007199254740991
  ),
  group_subject_count INTEGER NOT NULL CHECK (
    typeof(group_subject_count) = 'integer'
    AND group_subject_count BETWEEN 0 AND 128
  ),
  role_subject_count INTEGER NOT NULL CHECK (
    typeof(role_subject_count) = 'integer'
    AND role_subject_count BETWEEN 0 AND 128
  ),
  status TEXT COLLATE BINARY NOT NULL CHECK (
    status IN ('ACTIVE', 'REVOKED')
  ),
  row_version INTEGER NOT NULL CHECK (
    typeof(row_version) = 'integer'
    AND row_version BETWEEN 1 AND 9223372036854775807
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
  created_at_ms INTEGER NOT NULL CHECK (
    typeof(created_at_ms) = 'integer'
    AND created_at_ms BETWEEN 0 AND 9007199254740991
  ),
  revoked_by_service_principal_id TEXT COLLATE BINARY CHECK (
    revoked_by_service_principal_id IS NULL
    OR (
      typeof("revoked_by_service_principal_id") = 'text'
      AND length(CAST("revoked_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
      AND instr("revoked_by_service_principal_id", char(0)) = 0
    )
  ),
  revoked_trace_id TEXT COLLATE BINARY CHECK (
    revoked_trace_id IS NULL
    OR (
      typeof("revoked_trace_id") = 'text'
      AND length(CAST("revoked_trace_id" AS BLOB)) = 26
      AND instr("revoked_trace_id", char(0)) = 0
      AND substr("revoked_trace_id", 1, 4) = 'trc_'
      AND substr("revoked_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
    )
  ),
  revoked_at_ms INTEGER CHECK (
    revoked_at_ms IS NULL
    OR (
      typeof(revoked_at_ms) = 'integer'
      AND revoked_at_ms BETWEEN 0 AND 9007199254740991
    )
  ),
  PRIMARY KEY (org_id, application_id, installation_id, auth_session_id),
  UNIQUE (auth_session_id),
  UNIQUE (token_digest),
  UNIQUE (
    org_id, application_id, installation_id, auth_session_id, actor_id
  ),
  FOREIGN KEY (org_id, application_id, installation_id)
    REFERENCES web_application_installations(
      org_id, application_id, installation_id
    ),
  FOREIGN KEY (org_id, actor_id)
    REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (revoked_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  CHECK (
    provider_issued_at_ms <= created_at_ms
    AND created_at_ms < provider_expires_at_ms
    AND provider_expires_at_ms - provider_issued_at_ms BETWEEN 1 AND 900000
    AND expires_at_ms - created_at_ms BETWEEN 1 AND 900000
    AND expires_at_ms <= provider_expires_at_ms
  ),
  CHECK (
    (
      status = 'ACTIVE'
      AND revoked_by_service_principal_id IS NULL
      AND revoked_trace_id IS NULL
      AND revoked_at_ms IS NULL
    )
    OR
    (
      status = 'REVOKED'
      AND revoked_by_service_principal_id IS NOT NULL
      AND revoked_trace_id IS NOT NULL
      AND revoked_at_ms IS NOT NULL
      AND revoked_at_ms >= created_at_ms
    )
  )
) STRICT, WITHOUT ROWID`,
);

const INSTALLATIONS_NO_REPLACE = schemaObject(
  "trigger",
  "web_application_installations_no_replace",
  "web_application_installations",
  `CREATE TRIGGER web_application_installations_no_replace
BEFORE INSERT ON web_application_installations
WHEN NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR EXISTS (
  SELECT 1
  FROM web_application_installations AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web application installation birth or conflict invalid');
END`,
);

const INSTALLATIONS_IMMUTABLE = schemaObject(
  "trigger",
  "web_application_installations_immutable",
  "web_application_installations",
  `CREATE TRIGGER web_application_installations_immutable
BEFORE UPDATE ON web_application_installations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web application installations are immutable');
END`,
);

const INSTALLATIONS_RETAINED = schemaObject(
  "trigger",
  "web_application_installations_retained",
  "web_application_installations",
  `CREATE TRIGGER web_application_installations_retained
BEFORE DELETE ON web_application_installations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web application installations are retained');
END`,
);

const ACTORS_NO_REPLACE = schemaObject(
  "trigger",
  "platform_actor_identities_no_replace",
  "platform_actor_identities",
  `CREATE TRIGGER platform_actor_identities_no_replace
BEFORE INSERT ON platform_actor_identities
WHEN NEW.status COLLATE BINARY IS NOT 'ACTIVE' COLLATE BINARY
OR NEW.row_version IS NOT 1
OR NEW.revoked_by_service_principal_id IS NOT NULL
OR NEW.revoked_trace_id IS NOT NULL
OR NEW.revoked_at_ms IS NOT NULL
OR NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR EXISTS (
  SELECT 1
  FROM platform_actor_identities AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.issuer COLLATE BINARY = NEW.issuer COLLATE BINARY
    AND existing.provider_subject_lookup_v2 IS NEW.provider_subject_lookup_v2
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Actor identity birth or conflict invalid');
END`,
);

const ACTORS_REVOKE_ONLY = schemaObject(
  "trigger",
  "platform_actor_identities_revoke_only",
  "platform_actor_identities",
  `CREATE TRIGGER platform_actor_identities_revoke_only
BEFORE UPDATE ON platform_actor_identities
WHEN NOT (
  OLD.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND NEW.status COLLATE BINARY IS 'REVOKED' COLLATE BINARY
  AND CAST(NEW.org_id AS BLOB) IS CAST(OLD.org_id AS BLOB)
  AND CAST(NEW.actor_id AS BLOB) IS CAST(OLD.actor_id AS BLOB)
  AND CAST(NEW.issuer AS BLOB) IS CAST(OLD.issuer AS BLOB)
  AND NEW.provider_subject_lookup_v2 IS OLD.provider_subject_lookup_v2
  AND OLD.row_version < 9223372036854775807
  AND NEW.row_version IS OLD.row_version + 1
  AND CAST(NEW.created_by_service_principal_id AS BLOB)
        IS CAST(OLD.created_by_service_principal_id AS BLOB)
  AND CAST(NEW.created_trace_id AS BLOB) IS CAST(OLD.created_trace_id AS BLOB)
  AND NEW.created_at_ms IS OLD.created_at_ms
  AND OLD.revoked_by_service_principal_id IS NULL
  AND OLD.revoked_trace_id IS NULL
  AND OLD.revoked_at_ms IS NULL
  AND NEW.revoked_by_service_principal_id IS NOT NULL
  AND NEW.revoked_trace_id IS NOT NULL
  AND NEW.revoked_at_ms IS CAST(unixepoch('subsec') * 1000 AS INTEGER)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Actor identities permit only terminal revocation');
END`,
);

const ACTORS_RETAINED = schemaObject(
  "trigger",
  "platform_actor_identities_retained",
  "platform_actor_identities",
  `CREATE TRIGGER platform_actor_identities_retained
BEFORE DELETE ON platform_actor_identities
BEGIN
  SELECT RAISE(ABORT, 'Registry Actor identities are retained');
END`,
);

const SUBJECTS_NO_REPLACE = schemaObject(
  "trigger",
  "web_auth_session_subjects_no_replace",
  "web_auth_session_subjects",
  `CREATE TRIGGER web_auth_session_subjects_no_replace
BEFORE INSERT ON web_auth_session_subjects
WHEN EXISTS (
  SELECT 1
  FROM web_auth_sessions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND sealed.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND sealed.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
)
OR EXISTS (
  SELECT 1
  FROM web_auth_session_subjects AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are sealed or cannot be replaced');
END`,
);

const SUBJECTS_IMMUTABLE = schemaObject(
  "trigger",
  "web_auth_session_subjects_immutable",
  "web_auth_session_subjects",
  `CREATE TRIGGER web_auth_session_subjects_immutable
BEFORE UPDATE ON web_auth_session_subjects
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are immutable');
END`,
);

const SUBJECTS_RETAINED = schemaObject(
  "trigger",
  "web_auth_session_subjects_retained",
  "web_auth_session_subjects",
  `CREATE TRIGGER web_auth_session_subjects_retained
BEFORE DELETE ON web_auth_session_subjects
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are retained');
END`,
);

const SESSIONS_NO_REPLACE = schemaObject(
  "trigger",
  "web_auth_sessions_no_replace",
  "web_auth_sessions",
  `CREATE TRIGGER web_auth_sessions_no_replace
BEFORE INSERT ON web_auth_sessions
WHEN EXISTS (
  SELECT 1
  FROM web_auth_sessions AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  )
  OR existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  OR existing.token_digest IS NEW.token_digest
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND existing.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth sessions cannot be replaced');
END`,
);

const SESSIONS_REVOKE_ONLY = schemaObject(
  "trigger",
  "web_auth_sessions_revoke_only",
  "web_auth_sessions",
  `CREATE TRIGGER web_auth_sessions_revoke_only
BEFORE UPDATE ON web_auth_sessions
WHEN NOT (
  OLD.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND NEW.status COLLATE BINARY IS 'REVOKED' COLLATE BINARY
  AND CAST(NEW.org_id AS BLOB) IS CAST(OLD.org_id AS BLOB)
  AND CAST(NEW.application_id AS BLOB) IS CAST(OLD.application_id AS BLOB)
  AND CAST(NEW.installation_id AS BLOB) IS CAST(OLD.installation_id AS BLOB)
  AND CAST(NEW.auth_session_id AS BLOB) IS CAST(OLD.auth_session_id AS BLOB)
  AND NEW.token_digest IS OLD.token_digest
  AND NEW.csrf_digest IS OLD.csrf_digest
  AND CAST(NEW.actor_id AS BLOB) IS CAST(OLD.actor_id AS BLOB)
  AND CAST(NEW.issuer AS BLOB) IS CAST(OLD.issuer AS BLOB)
  AND NEW.provider_issued_at_ms IS OLD.provider_issued_at_ms
  AND NEW.provider_expires_at_ms IS OLD.provider_expires_at_ms
  AND NEW.expires_at_ms IS OLD.expires_at_ms
  AND NEW.group_subject_count IS OLD.group_subject_count
  AND NEW.role_subject_count IS OLD.role_subject_count
  AND OLD.row_version < 9223372036854775807
  AND NEW.row_version IS OLD.row_version + 1
  AND CAST(NEW.created_by_service_principal_id AS BLOB)
        IS CAST(OLD.created_by_service_principal_id AS BLOB)
  AND CAST(NEW.created_trace_id AS BLOB) IS CAST(OLD.created_trace_id AS BLOB)
  AND NEW.created_at_ms IS OLD.created_at_ms
  AND OLD.revoked_by_service_principal_id IS NULL
  AND OLD.revoked_trace_id IS NULL
  AND OLD.revoked_at_ms IS NULL
  AND NEW.revoked_by_service_principal_id IS NOT NULL
  AND NEW.revoked_trace_id IS NOT NULL
  AND NEW.revoked_at_ms IS CAST(unixepoch('subsec') * 1000 AS INTEGER)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth sessions permit only terminal revocation');
END`,
);

const SESSIONS_RETAINED = schemaObject(
  "trigger",
  "web_auth_sessions_retained",
  "web_auth_sessions",
  `CREATE TRIGGER web_auth_sessions_retained
BEFORE DELETE ON web_auth_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth sessions are retained');
END`,
);

const SESSIONS_ACTOR_SCOPE = schemaObject(
  "trigger",
  "web_auth_sessions_actor_scope",
  "web_auth_sessions",
  `CREATE TRIGGER web_auth_sessions_actor_scope
BEFORE INSERT ON web_auth_sessions
WHEN NOT (
  NEW.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND NEW.row_version IS 1
  AND NEW.revoked_by_service_principal_id IS NULL
  AND NEW.revoked_trace_id IS NULL
  AND NEW.revoked_at_ms IS NULL
  AND NEW.created_at_ms IS CAST(unixepoch('subsec') * 1000 AS INTEGER)
  AND EXISTS (
    SELECT 1
    FROM platform_actor_identities AS actor
    WHERE actor.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND actor.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
      AND actor.issuer COLLATE BINARY = NEW.issuer COLLATE BINARY
      AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session Actor scope or birth mismatch');
END`,
);

const SESSIONS_SUBJECTS_COMPLETE = schemaObject(
  "trigger",
  "web_auth_sessions_subjects_complete",
  "web_auth_sessions",
  `CREATE TRIGGER web_auth_sessions_subjects_complete
BEFORE INSERT ON web_auth_sessions
WHEN NOT (
  (SELECT COUNT(*)
   FROM web_auth_session_subjects AS subject
   WHERE subject.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IS 'GROUP' COLLATE BINARY)
    IS NEW.group_subject_count
  AND
  (SELECT COUNT(*)
   FROM web_auth_session_subjects AS subject
   WHERE subject.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IS 'ROLE' COLLATE BINARY)
    IS NEW.role_subject_count
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web auth-session subjects are incomplete');
END`,
);

export const REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS = Object.freeze([
  INSTALLATIONS_TABLE_OBJECT,
  ACTORS_TABLE_OBJECT,
  SUBJECTS_TABLE_OBJECT,
  SESSIONS_TABLE_OBJECT,
  INSTALLATIONS_NO_REPLACE,
  INSTALLATIONS_IMMUTABLE,
  INSTALLATIONS_RETAINED,
  ACTORS_NO_REPLACE,
  ACTORS_REVOKE_ONLY,
  ACTORS_RETAINED,
  SUBJECTS_NO_REPLACE,
  SUBJECTS_IMMUTABLE,
  SUBJECTS_RETAINED,
  SESSIONS_NO_REPLACE,
  SESSIONS_REVOKE_ONLY,
  SESSIONS_RETAINED,
  SESSIONS_ACTOR_SCOPE,
  SESSIONS_SUBJECTS_COMPLETE,
]) satisfies RegistryIdentityIngressV12ObjectInventory;

export const REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-identity-ingress-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryIdentityIngressV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryIdentityIngressV12SchemaError";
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
  const names = REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const tables = [
    INSTALLATIONS_TABLE,
    ACTORS_TABLE,
    SUBJECTS_TABLE,
    SESSIONS_TABLE,
  ] as const;
  const placeholders = (values: readonly string[]): string =>
    values.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders(names)})
    OR tbl_name COLLATE NOCASE IN (${placeholders(tables)})
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, ...tables],
  };
}

/** Assert only this fragment's exact installation-phase bytes. */
export function assertRegistryIdentityIngressV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryIdentityIngressV12SchemaError(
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
    throw new RegistryIdentityIngressV12SchemaError(
      `attached schemas are outside Registry-identity-ingress-v12 ownership: ${attached.map((database) => JSON.stringify(database.name)).join(", ")}`,
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new RegistryIdentityIngressV12SchemaError(
        `unexpected Registry-identity-ingress-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new RegistryIdentityIngressV12SchemaError(
        `duplicate Registry-identity-ingress-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryIdentityIngressV12SchemaError(
        `Registry-identity-ingress-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new RegistryIdentityIngressV12SchemaError(
      `missing Registry-identity-ingress-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(
    tempQuery.sql,
    tempQuery.bindings,
  );
  if (temporary.length > 0) {
    throw new RegistryIdentityIngressV12SchemaError(
      `TEMP schema shadows Registry-identity-ingress-v12 ownership: ${temporary.map((row) => row.name).join(", ")}`,
    );
  }
}
