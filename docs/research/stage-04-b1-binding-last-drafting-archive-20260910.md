# Stage-4 B1 binding-last isolated drafting archive

**Status:** `[V] SIX COMPLETE ISOLATED FILES / [U] COMPLETE STAGE-4 ANNEX`

## Authority, invariant and limits

`[V]` Decision #60's accepted supplemental scope, section 5.4, retains frozen R object 089 and requires
the distinct `web_session_bindings_b1_genesis_authority_complete` guard. Both reject independently;
neither relies on SQLite trigger firing order. The control-plane Session creation transaction must not
commit a binding without its exact ten-node initial authority graph. No sandbox component owns this
decision. Decision #62 delegates routine digest acceptance, not review or test completion.

`[V]` The isolated successor is `/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/`.
The new sixth physical owner currently contains only the B1 cross-guard. It emits no tables, authority
rows, operational methods or replacement R objects. This is not the completed cross-owner source file.
Repository runtime postimages are unapplied, the sole complete-annex Opus review is unused, and no
Stage-4 completion receipt or Stage-5 handoff is justified. Stage-8/9 workflows remain unbuilt.

## Measured evidence and corrections

`[V]` [Current evidence](stage-04-b1-binding-last-drafting-evidence-20260910.json), SHA-256
`3ddccb5a3292b6b7ab80fab4a2e015545c124753ca5615c08cb173be55af25eb`, preserves commands, exact six
file identities, full test/typecheck output and inventory source pins. Ten combined suites pass 223/223,
zero skips/todos, and strict typecheck passes. The 22 real transaction cases are eleven per driver:
complete graph, missing Transcript, Workspace, execution, scope, allocator, audit, final binding,
wrong scope creation time, wrong allocator creation time, and a locally valid but non-genesis execution
payload CAS. Both drivers use complete real imported tables and the actual frozen R guard.

`[V]` Complete transactions COMMIT and their native stored rows classify as B1 COMPLETE. Missing late
children reject the binding; omission of the binding fails deferred FK COMMIT. Every rejected case then
ROLLBACKs and compares exact preexisting rows, not merely row counts. Missing Transcript/Workspace cases
also omit dependent execution/scope/allocator rows so an earlier immediate FK does not impersonate the
intended late-guard rejection. Missing audit accepts either independent R or B guard's rejection.

`[V]` Discovery with `--cross-guards-draft` installs all current physical owners, rotate/nested scope,
scope recovery/composition and the new guard. Both engines expose the same 480 objects / 76 tables,
zero missing FK parents, zero present-parent candidate-key gaps, and zero row DML. All 228 INSERT/UPDATE/
DELETE EXPLAIN programs compile per driver. The full raw inventory path, digest and generator digest are
in the evidence JSON. Structural compilation is not broader authority-transaction or publication credit.

`[R]` The old B1 classifier incorrectly equated execution `updated_at_ms` with the operation's earlier
`committed_at_ms`. The actual PSE birth trigger uses the authority database clock at its own INSERT;
`route-turn-authority.md:806` requires database time, not cross-statement millisecond equality.
The correction retains native INTEGER/nonnegative validation and all exact genesis state/version fields.
The semantic test permits independently sampled times, rejects negative/null values and still rejects
row-version advancement. No frozen PSE source, caller clock, synchronization loop or fallback was added.

`[V]` [Historical preparation output](stage-04-b1-binding-last-preparation-history-20260910.json) retains
the initial request-key-profile/clock setup failures, intended missing-guard/classifier failures and the
first 27-pass result. Setup failures are not intended RED. The PSE single-test RED terminal record has no
captured output; no complete log is claimed for it. These are isolated drafting observations, not the
future independently intended repository RED/GREEN gates. The final tests statically import the required
cross-guard; the temporary missing-module drafting branch was removed.

`[R]` Initial reuse of historical Agent/Grant test preparation referenced removed exports. It was rejected
instead of restoring aliases. The current test-only helper adapts the completed Stage-3 real-parent test,
uses current configuration operations and real R declarations, and captures the actual R-prepared request
before any Session DML. Its test capability/port is not a production request minter or opener. A mistaken
copied comment claiming a verifier covered the new helper was removed. The rejected historical helper is
preserved outside runtime at `../../rejected-historical-b1-test-support.ts`, not imported or certified.

## Adversarial check and remaining work

1. `[V]` **Missing child disguised by early FK:** dependent omissions reach the named late guard on both
   engines; no reduced parent DDL or dropped R guard is used.
2. `[V]` **Valid local row with wrong genesis meaning:** wrong scope/allocator times and a legal execution
   payload CAS reject at binding. Exact stored graph success is independently classified afterward.
3. `[V]` **Partial commit or collateral rollback changes:** no-binding COMMIT fails; every negative restores
   exact existing rows. This does not yet certify the production writer's uncertain-COMMIT protocol.
4. `[V]` **Clock coincidence mistaken for authority:** DB-owned PSE time remains independent of operation
   time; integer class, birth shape and version-zero remain mandatory.
5. `[V]` **Guard absent from full composition:** the composition test and inventory explicitly install it,
   and compile every table's trigger/FK programs. Both engines retain the original R object 089.

`[U]` Continue candidate/allocator coupling, remaining lifecycle/currentness/purpose/reconciliation/seal/
reverse guards, real-parent operational/fault schedules, B1/B2/B3/carrier repairs, exact-layout benchmark
and exhaustive position manifest. Then freeze the complete annex, use its one substantive Opus review,
repair ordinary findings and execute all formal implementation gates. No new Boss input is required.

## Complete literal drafting postimages

<!-- literal-postimages -->

### src/platform/session-authority-v12-cross-guards.ts

`[V]` SHA-256 `d859d1ad2a0465bbf813f38a12939b2cf998dbe63685a8d031c46f9bd5f58fc8`; 85 LF / 6125 bytes.

```typescript
/**
 * Isolated cross-owner declaration draft. This owner emits no tables or operational methods.
 * The B1 late guard complements, never replaces, frozen R object 089. Remaining cross-owner
 * lifecycle/purpose/candidate guards must join the complete Stage-4 annex before application.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export const SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS = Object.freeze([
  Object.freeze({type:"trigger" as const,name:"web_session_bindings_b1_genesis_authority_complete",table:"web_session_bindings",sql:`CREATE TRIGGER web_session_bindings_b1_genesis_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1 FROM web_registry_write_operations AS operation
  JOIN platform_sessions AS session
    ON session.org_id = operation.org_id AND session.agent_id = operation.agent_id
      AND session.session_id = operation.session_id
  JOIN platform_session_transcript_versions AS transcript
    ON transcript.org_id = session.org_id AND transcript.agent_id = session.agent_id
      AND transcript.session_id = session.session_id AND transcript.transcript_version = 0
  JOIN platform_session_workspace_versions AS workspace
    ON workspace.org_id = session.org_id AND workspace.agent_id = session.agent_id
      AND workspace.session_id = session.session_id AND workspace.workspace_version = 0
  JOIN platform_session_execution AS execution
    ON execution.org_id = session.org_id AND execution.agent_id = session.agent_id
      AND execution.session_id = session.session_id
  JOIN route_scopes AS scope
    ON scope.org_id = session.org_id AND scope.agent_id = session.agent_id
      AND scope.session_id = session.session_id AND scope.scope_kind = 'SESSION_LAZY'
  JOIN platform_workspace_generation_allocators AS allocator
    ON allocator.org_id = session.org_id AND allocator.agent_id = session.agent_id
      AND allocator.session_id = session.session_id
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id = operation.audit_event_id
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.authorizing_action = 'SESSION_CREATE' AND operation.fact_kind = 'SESSION_BINDING'
    AND session.status = 'ACTIVE'
    AND session.created_by_actor_assertion_id = operation.assertion_id
    AND session.created_by_actor_id = operation.actor_id
    AND session.created_trace_id = operation.trace_id AND session.created_at_ms = operation.committed_at_ms
    AND session.created_config_version = operation.config_version
    AND session.created_configuration_digest = operation.configuration_digest
    AND session.created_resolved_bundle_digest = operation.resolved_bundle_digest
    AND transcript.committed_transcript_head IS NULL AND transcript.publication_mutation_id IS NULL
    AND workspace.workspace_manifest_id IS NULL AND workspace.workspace_state = 'ABSENT'
    AND workspace.publication_mutation_id IS NULL
    AND execution.lifecycle_state = 'NEW' AND execution.admission_state = 'OPEN'
    AND execution.prepared_route_id IS NULL AND execution.current_route_id IS NULL
    AND execution.current_generation IS NULL AND execution.next_generation = 1
    AND execution.last_lifecycle_reconciliation_id IS NULL
    AND execution.current_turn_id IS NULL AND execution.current_admin_operation_id IS NULL
    AND execution.committed_transcript_head IS NULL AND execution.transcript_version = 0
    AND execution.workspace_manifest_id IS NULL AND execution.workspace_version = 0
    AND execution.cwd = '/workspace' AND execution.agent_env_json = '{}' AND execution.row_version = 0
    AND typeof(execution.updated_at_ms) = 'integer' AND execution.updated_at_ms >= 0
    AND scope.scope_id = 'session-lazy:' || hex(CAST(session.org_id AS BLOB)) || ':' ||
      hex(CAST(session.agent_id AS BLOB)) || ':' || hex(CAST(session.session_id AS BLOB))
    AND scope.state = 'IDLE' AND scope.epoch = 0 AND scope.current_batch_id IS NULL
    AND scope.next_command_claim_epoch = 1
    AND scope.created_at_ms = operation.committed_at_ms AND scope.updated_at_ms = scope.created_at_ms
    AND allocator.next_manifest_generation = 1 AND allocator.created_at_ms = operation.committed_at_ms
    AND audit.audit_action = 'SESSION_CREATED' AND audit.write_operation_id = operation.operation_id
    AND audit.org_id = session.org_id AND audit.agent_id = session.agent_id AND audit.session_id = session.session_id
    AND audit.application_id = operation.application_id AND audit.installation_id = operation.installation_id
    AND audit.conversation_id = operation.conversation_id
    AND audit.actor_assertion_id = session.created_by_actor_assertion_id AND audit.actor_id = session.created_by_actor_id
    AND audit.trace_id = session.created_trace_id AND audit.created_at_ms = operation.committed_at_ms
    AND audit.executor_service_principal_id = operation.executor_service_principal_id
    AND audit.config_version = session.created_config_version
    AND audit.configuration_digest = session.created_configuration_digest
    AND audit.resolved_bundle_digest = session.created_resolved_bundle_digest
)
BEGIN SELECT RAISE(ABORT, 'B1 genesis authority graph is incomplete'); END`}),
]);

export const SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT: PublicationFragment = Object.freeze({
  name:"session-authority-v12-cross-guards",
  install(sql:PublicationMutationSql):void {
    for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)sql.execute(object.sql);
  },
});
```

### src/platform/session-genesis-v12-real-parent-test-support.ts

`[V]` SHA-256 `e43c4f44c2dfcbdc576d0d03f47967fc48fab0027e609757554cf45c56ff4751`; 782 LF / 39208 bytes.

```typescript
/** Test-only current Stage-3 real R preparation, not the excluded historical Agent/Grant providers. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./agent-config-v1.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsFactoryInputV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "./registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./registry-agent-assets-v12-operations.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";
import {
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
} from "./registry-admin-policy-v12.ts";

// Test-only preparation adapted from the completed Stage-3 deployment-binding-v4-authority
// test, which already consumes the current Stage-2 configuration API and full real R schema.
// This helper does not certify a production opener, request minter or publication provider.
interface RegistryAdminPolicyV12MainlineTestContext {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly issuer: string;
  readonly servicePrincipalId: string;
  readonly groupSubjectId: string;
  readonly roleSubjectId: string;
}

interface RegistryAdminPolicyV12MainlineTestDatabase {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
}

const MAINLINE_CONTEXT: RegistryAdminPolicyV12MainlineTestContext = Object.freeze({
  orgId: "org-stage2-configuration",
  applicationId: "application-stage2-configuration",
  installationId: "ins_CCCCCCCCCCCCCCCCCCCCCC",
  actorId: "act_CCCCCCCCCCCCCCCCCCCCCC",
  authSessionId: "was_CCCCCCCCCCCCCCCCCCCCCC",
  issuer: "https://identity.stage2-configuration.test",
  servicePrincipalId: "registry-stage2-configuration-test",
  groupSubjectId: "group-stage2-configuration",
  roleSubjectId: "role-stage2-configuration",
});

const createStage2SqlFacade = (database: DatabaseSync): PublicationMutationSql => {
  let savepointOrdinal = 0;
  const facade: PublicationMutationSql = {
    execute(sql: string, bindings: PublicationBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    withSavepoint<Result>(_label: string, body: (sql: PublicationMutationSql) => Result): Result {
      const name = `stage2_configuration_fixture_${savepointOrdinal++}`;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(facade);
        database.exec(`RELEASE SAVEPOINT ${name}`);
        return result;
      } catch (cause) {
        try {
          database.exec(`ROLLBACK TO SAVEPOINT ${name}; RELEASE SAVEPOINT ${name}`);
        } catch (rollbackCause) {
          throw new AggregateError([cause, rollbackCause], "Stage-2 fixture savepoint cleanup failed");
        }
        throw cause;
      }
    },
  };
  return facade;
};

function seedStage2MainlineContext(database: DatabaseSync): void {
  const context = MAINLINE_CONTEXT;
  database.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)")
    .run(context.servicePrincipalId);
  database.prepare(
    `INSERT INTO web_application_installations(
       org_id, application_id, installation_id, identity_ingress_key_verifier,
       created_by_service_principal_id, created_trace_id, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  ).run(context.orgId, context.applicationId, context.installationId, new Uint8Array(32).fill(0x11), context.servicePrincipalId, "trc_CCCCCCCCCCCCCCCCCCCCCC");
  database.prepare(
    `INSERT INTO platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.actorId, context.issuer, new Uint8Array(32).fill(0x22), context.servicePrincipalId, "trc_DDDDDDDDDDDDDDDDDDDDDD");
  const subject = database.prepare(
    `INSERT INTO web_auth_session_subjects(
       org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
     ) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "GROUP", context.groupSubjectId);
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "ROLE", context.roleSubjectId);
  database.prepare(
    `INSERT INTO web_auth_sessions(
       org_id, application_id, installation_id, auth_session_id,
       token_digest, csrf_digest, actor_id, issuer,
       provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
       group_subject_count, role_subject_count, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) - 1000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 600000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 300000,
       1, 1, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.applicationId, context.installationId, context.authSessionId, new Uint8Array(32).fill(0x33), new Uint8Array(32).fill(0x44), context.actorId, context.issuer, context.servicePrincipalId, "trc_EEEEEEEEEEEEEEEEEEEEEE");
  const insertGrant = database.prepare(
    `INSERT INTO platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id, current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertRevision = database.prepare(
    `INSERT INTO platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id, changed_by_actor_id,
       changed_by_actor_assertion_id, changed_by_audit_event_id,
       seeded_by_service_principal_id, change_trace_id, changed_at_ms
     ) VALUES (?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL, NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  );
  for (const [action, traceId] of [
    ["AGENT_CREATE", "trc_FFFFFFFFFFFFFFFFFFFFFF"],
    ["AGENT_ADMIN_GRANT_MANAGE", "trc_GGGGGGGGGGGGGGGGGGGGGG"],
  ] as const) {
    insertGrant.run(context.orgId, action, context.issuer, context.roleSubjectId);
    insertRevision.run(context.orgId, action, context.issuer, context.roleSubjectId, context.servicePrincipalId, traceId);
  }
}

function createStage2Agent(database: DatabaseSync): string {
  const context = MAINLINE_CONTEXT;
  const agentId = platformId("agt_", "D");
  const operationId = platformId("rwo_", "D");
  const assertionId = platformId("asn_", "D");
  const auditEventId = platformId("aud_", "D");
  const traceId = platformId("trc_", "H");
  const requestBytes = new TextEncoder().encode("stage2-configuration-agent-create-v1");
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(database, "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms").get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
         authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id, executor_service_principal_id,
         issued_at_ms, expires_at_ms, committed_at_ms, agent_id, agent_fact_assertion_id
       ) VALUES (?, ?, ?, ?, ?, ?, 'AGENT_CREATE', 'AGENT', ?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?)`,
    ).run(operationId, context.orgId, context.applicationId, context.installationId, context.authSessionId, context.actorId, requestBytes, requestDigest, assertionId, auditEventId, traceId, context.servicePrincipalId, now, expiresAt, agentId, assertionId);
    const committedAt = bigintStatement(database, "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?").get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action, agent_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, trace_id, expires_at_ms, created_at_ms
       ) VALUES (?, ?, ?, ?, ?, 'AGENT_CREATE', 'ORG_ADMIN', 'AGENT_CREATE', ?, 'ROLE', ?, ?, 1, ?, ?, ?)`,
    ).run(assertionId, context.orgId, context.authSessionId, context.actorId, operationId, agentId, context.issuer, context.roleSubjectId, traceId, expiresAt, committedAt);
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id, audit_action,
         org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms, agent_id
       ) VALUES (?, ?, ?, 'AGENT_CREATED', ?, ?, ?, ?, ?, ?)`,
    ).run(auditEventId, assertionId, operationId, context.orgId, context.actorId, context.servicePrincipalId, traceId, committedAt, agentId);
    database.prepare(
      `INSERT INTO main.platform_agents(
         org_id, agent_id, display_name, status, current_config_version, next_config_version,
         row_version, created_by_actor_id, created_by_actor_assertion_id,
         created_by_write_operation_id, created_trace_id, created_at_ms, updated_at_ms
       ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, ?, ?, ?)`,
    ).run(context.orgId, agentId, "Configuration Test Agent", context.actorId, assertionId, operationId, traceId, committedAt, committedAt);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
  return agentId;
}

function createStage2MainlineTestDatabase(databasePath: string): RegistryAdminPolicyV12MainlineTestDatabase {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; PRAGMA trusted_schema = OFF; PRAGMA journal_mode = WAL;");
  database.exec("BEGIN IMMEDIATE");
  try {
    installRegistryAdminPolicyV12PublicationContribution(createStage2SqlFacade(database));
    seedStage2MainlineContext(database);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
    throw cause;
  }
  return Object.freeze({ database, databasePath, context: MAINLINE_CONTEXT });
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, { value: entry, enumerable: true });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function platformId(prefix: string, character: string): string {
  return `${prefix}${character.repeat(22)}`;
}

function openFreshReadOnly(databasePath: string): DatabaseSync {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
    PRAGMA query_only = ON;
  `);
  return database;
}

function openFreshReopen(
  databasePath: string,
): BetterSqlite3.Database {
  const database = new BetterSqlite3(databasePath, {
    readonly: true,
    fileMustExist: true,
  });
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  database.pragma("synchronous = FULL");
  database.pragma("query_only = ON");
  return database;
}

function requestFor(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(
    database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(context.authSessionId);
  assert.equal(typeof row?.expires_at_ms, "bigint");
  return exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", context.orgId],
    ["applicationId", context.applicationId],
    ["installationId", context.installationId],
    ["authSessionId", context.authSessionId],
    ["actorId", context.actorId],
    ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]);
}

function serviceFor(
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedServiceContextV12 {
  return exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", context.servicePrincipalId],
  ]);
}

function seedConfigurationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
): void {
  const operationId = platformId("rwo_", "M");
  const assertionId = platformId("asn_", "N");
  const auditEventId = platformId("aud_", "O");
  const traceId = platformId("trc_", "P");
  const requestBytes = new Uint8Array([0x43, 0x46, 0x47]);
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(
    database,
    "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms",
  ).get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, authorizing_action, fact_kind,
         canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id,
         executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
         agent_id, target_admin_action,
         subject_kind, subject_issuer, subject_id, desired_status,
         expected_revision, resulting_revision, agent_grant_fact_operation_id
       ) VALUES (
         ?, ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'AGENT_GRANT_REVISION',
         ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE', NULL, 1, ?
       ) RETURNING committed_at_ms`,
    ).get(
      operationId,
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
      context.actorId,
      requestBytes,
      requestDigest,
      assertionId,
      auditEventId,
      traceId,
      context.servicePrincipalId,
      now - 1n,
      expiresAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
    ) as Readonly<{ readonly committed_at_ms: bigint }>;
    const committedAt = bigintStatement(
      database,
      "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?",
    ).get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action,
         agent_id, session_id, conversation_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision,
         conversation_revision, conversation_agent_revision, interaction_grant_revision,
         expected_target_revision, expected_agent_row_version,
         trace_id, expires_at_ms, created_at_ms
       ) VALUES (
         ?, ?, NULL, NULL, ?, ?, ?,
         'AGENT_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'AGENT_ADMIN_GRANT_MANAGE',
         ?, NULL, NULL, 'ROLE', ?, ?, 1,
         NULL, NULL, NULL, NULL, NULL, ?, ?, ?
       )`,
    ).run(
      assertionId,
      context.orgId,
      context.authSessionId,
      context.actorId,
      operationId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      traceId,
      expiresAt,
      committedAt,
    );
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id,
         audit_action, org_id, actor_id, executor_service_principal_id,
         trace_id, created_at_ms, fact_revision,
         application_id, installation_id, conversation_id, agent_id, session_id,
         config_version, configuration_digest, resolved_bundle_digest,
         asset_version_id, asset_kind, asset_digest,
         policy_action, subject_kind, subject_issuer, subject_id, resulting_status
       ) VALUES (
         ?, ?, ?, 'AGENT_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, 1,
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL,
         NULL, NULL, NULL, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
    );
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         current_revision
       ) VALUES (?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, agentId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id, changed_by_actor_id,
         changed_by_actor_assertion_id, changed_by_audit_event_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?,
         1, 'ACTIVE', ?, ?, ?, ?, ?, ?
       )`,
    ).run(
      context.orgId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAt,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function emptyConfiguration(): AgentConfigurationV1 {
  return exactRecord<AgentConfigurationV1>([
    ["prompt", "You are exact."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])],
      ["manifests", Object.freeze([])],
    ])],
    ["skills", Object.freeze([])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"],
      ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"],
      ["agentInvocation", "none"],
    ])],
  ]);
}

type IdentifierOverrides = Readonly<Partial<Pick<
  RegistryWriteHandleIssueRequestV12,
  "operationId" | "assertionId" | "auditEventId" | "traceId"
>>>;

interface ConfigurationHandlePair {
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly recordFor: (operationHandle: string) => RegistryWriteHandleIssueRequestV12;
  readonly overrideIdentifiers: (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ) => void;
}

function createHandlePair(): Readonly<ConfigurationHandlePair> {
  const records = new Map<string, RegistryWriteHandleIssueRequestV12>();
  const identifierOverrides = new Map<string, IdentifierOverrides>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([
    ["issue", function issue(value: RegistryWriteHandleIssueRequestV12) {
      ordinal += 1;
      const token = `configuration-handle-${ordinal}`;
      records.set(token, value);
      return exactRecord([
        ["operationHandle", token],
        ["expiresAtMs", value.expiresAtMs.toString()],
      ]);
    }],
  ]);
  const acceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      const record = typeof value === "string" ? records.get(value) : undefined;
      if (record === undefined || !Buffer.from(record.requestCanonicalBytes).equals(requestCanonicalBytes)) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "test handle mismatch");
      }
      const overrides = identifierOverrides.get(value as string);
      return exactRecord<RegistryVerifiedWriteHandleComparisonV12>([
        ["action", record.action],
        ["operationId", overrides?.operationId ?? record.operationId],
        ["assertionId", overrides?.assertionId ?? record.assertionId],
        ["auditEventId", overrides?.auditEventId ?? record.auditEventId],
        ["factKind", record.factKind],
        ["orgId", record.orgId],
        ["actorId", record.actorId],
        ["authSessionId", record.authSessionId],
        ["applicationId", record.applicationId],
        ["installationId", record.installationId],
        ["conversationId", record.conversationId],
        ["agentId", record.agentId],
        ["sessionId", record.sessionId],
        ["factIdentityCanonicalBytes", new Uint8Array(record.factIdentityCanonicalBytes)],
        ["requestCanonicalBytes", new Uint8Array(record.requestCanonicalBytes)],
        ["requestDigest", new Uint8Array(record.requestDigest)],
        ["traceId", overrides?.traceId ?? record.traceId],
        ["issuedAtMs", record.issuedAtMs],
        ["expiresAtMs", record.expiresAtMs],
      ]);
    }],
  ]);
  const recordFor = (operationHandle: string): RegistryWriteHandleIssueRequestV12 => {
    const record = records.get(operationHandle);
    if (record === undefined) throw new Error("unknown configuration test handle");
    return record;
  };
  const overrideIdentifiers = (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ): void => {
    recordFor(operationHandle);
    identifierOverrides.set(operationHandle, Object.freeze({ ...overrides }));
  };
  return Object.freeze({ issuer, acceptor, recordFor, overrideIdentifiers });
}

interface Harness {
  readonly database: DatabaseSync;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly publication: RegistryPublishAgentConfigurationInputV12;
  readonly operations: ReturnType<typeof createRegistryAgentConfigurationOperationsV12>;
  readonly storedFacts: readonly RegistryStoredConfigurationPublicationFactV12[];
  readonly handlePair: ConfigurationHandlePair;
}

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-configuration-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createStage2MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const request = requestFor(fixture.database, fixture.context);
  const service = serviceFor(fixture.context);
  const agentId = createStage2Agent(fixture.database);
  seedConfigurationGrant(fixture.database, fixture.context, agentId);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    }],
  ]);
  const handlePair = createHandlePair();
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(value: RegistryVerifiedWriteHandleComparisonV12) {
      assert.equal(value.action, "CONFIG_PUBLISH");
      assert.equal(value.factKind, "CONFIGURATION");
    }],
  ]);
  const storedFacts: RegistryStoredConfigurationPublicationFactV12[] = [];
  const storedActorFactIntegrityPort = exactRecord<RegistryStoredActorFactIntegrityPortV12>([
    ["assertStoredAssetPublication", function assertStoredAssetPublication() {
      throw new Error("configuration test must not verify an asset fact");
    }],
    ["assertStoredConfigurationPublication", function assertStoredConfigurationPublication(
      fact: RegistryStoredConfigurationPublicationFactV12,
    ) {
      storedFacts.push(fact);
    }],
  ]);
  const assetResolverPort = exactRecord<RegistryAgentAssetResolverPortV12>([
      ["resolveToolManifestReference", function resolveToolManifestReference(): never {
        throw new Error("zero-reference configuration must not resolve a Tool");
      }],
      ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
        throw new Error("zero-reference configuration must not resolve a Skill");
      }],
    ]);
  const factoryInput: RegistryAgentConfigurationOperationsFactoryInputV12 = {
    openConfiguredWriterConnection: () => fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshReopenConnection: () => openFreshReopen(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    publishAgentConfigurationIssuer: handlePair.issuer,
    writeHandleAcceptor: handlePair.acceptor,
    actorFactIntegrityPort,
    storedActorFactIntegrityPort,
    assetResolverPort,
  };
  const operations = createRegistryAgentConfigurationOperationsV12(factoryInput);
  operations.lifetime.activateConfiguredWriter();
  t.after(() => {
    try {
      operations.lifetime.close();
    } catch {
      // Individual lifecycle tests assert any expected retained close failure.
    }
  });
  const publication = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", emptyConfiguration()],
  ]);
  return Object.freeze({
    database: fixture.database,
    context: fixture.context,
    request,
    service,
    agentId,
    publication,
    operations,
    storedFacts,
    handlePair,
  });
}


type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const id = (prefix: string, character: string) => prefix + character.repeat(22);
function insert(db: DatabaseSync, table: string, row: Row, clock = false): void {
  const keys = Object.keys(row);
  const values = keys.map(() => "?");
  if (clock) { keys.push("committed_at_ms"); values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)"); }
  db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${values.join(",")})`).run(...Object.values(row));
}

function seedInteractionContext(h: ReturnType<typeof createHarness>): void {
  const sessionCharacter = "V";
  const db = h.database;
  const c = h.context;
  const namespace = { org_id: c.orgId, application_id: c.applicationId, installation_id: c.installationId };
  const conversation = { ...namespace, conversation_id: id("cnv_", "U") };
  const membership = { ...conversation, agent_id: h.agentId };
  const subject = { subject_kind: "ROLE", subject_issuer: c.issuer, subject_id: c.roleSubjectId };
  const config = db.prepare("SELECT config_version, configuration_digest, resolved_bundle_digest FROM platform_agent_config_versions WHERE agent_id=?").get(h.agentId) as Row;
  function event(character: string, action: string, fact: string, plane: string, link: string,
    target: Row, assertionFields: Row, auditAction: string, auditFields: Row): Row {
    const operationId = id("rwo_", character), assertionId = id("asn_", character), auditId = id("aud_", character), traceId = id("trc_", character);
    const now = db.prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now").get()!.now as number;
    const request = Buffer.from(`binding-real-parent-test/${character}`);
    insert(db, "web_registry_write_operations", {
      ...namespace, operation_id: operationId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      authorizing_action: action, fact_kind: fact, canonical_request_bytes: request,
      canonical_request_digest: createHash("sha256").update(request).digest(), assertion_id: assertionId,
      audit_event_id: auditId, trace_id: traceId, executor_service_principal_id: c.servicePrincipalId,
      issued_at_ms: now, expires_at_ms: now + 60000, [link]: operationId, ...target,
    }, true);
    const committedAt = db.prepare("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?").get(operationId)!.committed_at_ms as number;
    insert(db, "platform_actor_assertions", {
      assertion_id: assertionId, org_id: c.orgId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      write_operation_id: operationId, action, authorization_plane: plane, authorizing_action: action,
      matched_subject_kind: "ROLE", matched_subject_issuer: c.issuer, matched_subject_id: c.roleSubjectId,
      authorization_revision: 1, trace_id: traceId, expires_at_ms: now + 60000, created_at_ms: committedAt,
      ...assertionFields,
    });
    insert(db, "platform_actor_audit_events", {
      audit_event_id: auditId, actor_assertion_id: assertionId, write_operation_id: operationId,
      audit_action: auditAction, org_id: c.orgId, actor_id: c.actorId,
      executor_service_principal_id: c.servicePrincipalId, trace_id: traceId, created_at_ms: committedAt,
      ...auditFields,
    });
    return { write_operation_id: operationId, changed_by_actor_id: c.actorId,
      changed_by_actor_assertion_id: assertionId, changed_by_audit_event_id: auditId,
      change_trace_id: traceId, changed_at_ms: committedAt };
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    if (sessionCharacter === "V") {
      // CONVERSATION_MANAGE is the only service-seeded grant needed in addition to the real R context.
      insert(db, "platform_org_admin_action_grants", { org_id: c.orgId, action: "CONVERSATION_MANAGE", ...subject, current_revision: 1 });
      db.prepare(`INSERT INTO platform_org_admin_action_grant_revisions
        (org_id,action,subject_kind,subject_issuer,subject_id,revision,status,seeded_by_service_principal_id,change_trace_id,changed_at_ms)
        VALUES (?,'CONVERSATION_MANAGE','ROLE',?,?,1,'ACTIVE',?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`)
        .run(c.orgId, c.issuer, c.roleSubjectId, c.servicePrincipalId, id("trc_", "R"));
      const grant = event("R", "AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION", "ORG_ADMIN", "agent_grant_fact_operation_id",
        { agent_id: h.agentId, target_admin_action: "INTERACTION_POLICY_MANAGE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { agent_id: h.agentId }, "AGENT_ADMIN_GRANT_CHANGED",
        { agent_id: h.agentId, fact_revision: 1, policy_action: "INTERACTION_POLICY_MANAGE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "platform_agent_admin_action_grants", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, current_revision: 1 });
      insert(db, "platform_agent_admin_action_grant_revisions", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, revision: 1, status: "ACTIVE", ...grant });
      const conversationFact = event("S", "CONVERSATION_MANAGE", "CONVERSATION_REVISION", "ORG_ADMIN", "conversation_fact_operation_id",
        { conversation_id: conversation.conversation_id, desired_status: "ACTIVE", resulting_revision: 1 }, conversation,
        "CONVERSATION_CHANGED", { ...conversation, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversations", { ...conversation, current_revision: 1 });
      insert(db, "web_conversation_revisions", { ...conversation, revision: 1, status: "ACTIVE", ...conversationFact });
      const membershipFact = event("T", "INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION", "AGENT_ADMIN", "conversation_agent_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1 }, "CONVERSATION_AGENT_CHANGED", { ...membership, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversation_agents", { ...membership, current_revision: 1 });
      insert(db, "web_conversation_agent_revisions", { ...membership, revision: 1, status: "ACTIVE", ...membershipFact });
      const interactionFact = event("U", "INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION", "AGENT_ADMIN", "interaction_grant_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, target_interaction_action: "SESSION_CREATE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1, conversation_agent_revision: 1 }, "INTERACTION_GRANT_CHANGED",
        { ...membership, fact_revision: 1, policy_action: "SESSION_CREATE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "web_interaction_action_grants", { ...membership, action: "SESSION_CREATE", ...subject, current_revision: 1 });
      insert(db, "web_interaction_action_grant_revisions", { ...membership, action: "SESSION_CREATE", ...subject, revision: 1, status: "ACTIVE", ...interactionFact });
    }
    db.exec("COMMIT");
  } catch (cause) { db.exec("ROLLBACK"); throw cause; }
}

import { createRegistrySessionCreateSqliteWriterV12 } from "./registry-admin-policy-v12-session-create-sqlite.ts";
import { createRegistrySessionCreateHandleAuthorityV12 } from "./registry-admin-policy-v12.ts";
import type { RegistrySessionGenesisRequestV12,RegistrySessionGenesisRequestIssuerV12,RegistrySessionGenesisPortV12,RegistryCreateSessionInputV12 } from "./registry-admin-policy-v12.ts";
export async function createB1RealParentContext(t: TestContext) {
  const h = createHarness(t);
  const preparedConfig=h.operations.writer.preparePublishAgentConfigurationV2(h.request,h.service,h.publication);
  h.operations.writer.commitPublishAgentConfigurationV2(h.request,h.service,h.publication,preparedConfig.operationHandle);
  seedInteractionContext(h);
  const databasePath=h.database.prepare("PRAGMA database_list").all().find(row=>row.name==="main")!.file as string;
  let genesis:RegistrySessionGenesisRequestV12|undefined;
  const capability=Object.freeze(Object.create(null) as object),captured=new Error("test-only B1 request captured before Session DML");
  const issuer=exactRecord<RegistrySessionGenesisRequestIssuerV12>([["issue",function(value:RegistrySessionGenesisRequestV12){assert.equal(genesis,undefined);genesis=value;return capability;}]]);
  const port=exactRecord<RegistrySessionGenesisPortV12>([["createSessionGenesis",async function(value:unknown):Promise<never>{assert.equal(value,capability);throw captured;}]]);
  const requestAcceptor=exactRecord<RegistryAuthenticatedRequestAcceptorV12>([["accept",function(value:unknown){assert.equal(value,h.request);return h.request;}]]);
  const serviceAcceptor=exactRecord<RegistryAuthenticatedServiceAcceptorV12>([["accept",function(value:unknown){assert.equal(value,h.service);return h.service;}]]);
  const authority=createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32).fill(0x5a));
  h.database.prepare(`INSERT INTO web_registry_request_key_profiles(org_id,application_id,installation_id,registry_request_key_verifier,
    created_by_service_principal_id,created_trace_id,created_at_ms)
    VALUES (?,?,?,?,?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(h.context.orgId,h.context.applicationId,h.context.installationId,
      authority.registryRequestVerifier(h.context.orgId,h.context.applicationId,h.context.installationId),h.context.servicePrincipalId,"trc_"+"Z".repeat(22));
  const writer=createRegistrySessionCreateSqliteWriterV12({openFreshClassifierConnection:()=>openFreshReadOnly(databasePath),requestAcceptor,serviceAcceptor,
    sessionCreateHandleAuthority:authority,sessionGenesisRequestIssuer:issuer,sessionGenesisPort:port});
  const input=exactRecord<RegistryCreateSessionInputV12>([["conversationId",id("cnv_","U")],["agentId",h.agentId],["title","B1 real graph"]]);
  const prepared=writer.prepareCreateSession(h.request,h.service,input);
  await assert.rejects(writer.commitCreateSession(h.request,h.service,input,prepared.operationHandle),error=>error===captured);
  assert.ok(genesis);assert.equal(h.database.prepare("SELECT count(*) AS n FROM platform_sessions").get()!.n,0);
  h.operations.lifetime.close();
  return Object.freeze({databasePath,context:h.context,genesis});
}
```

### src/platform/session-genesis-v12-binding-last.test.ts

`[V]` SHA-256 `9e8431108122bbefa388b8e92d8d614ee77c1fd445264970ad69c59708ceeb69`; 122 LF / 12852 bytes.

```typescript
/** Real full-parent B1 transactions in both drivers; no reduced physical parents. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./session-authority-v12-cross-guards.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "./session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "./session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "./session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "./assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "./ordinary-admin-mutation-purposes-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_FRAGMENT } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_FRAGMENT } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT } from "./session-workspace-v12-schema.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT } from "./session-retirement-v12-schema.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

const fragments=[SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];

import { createB1RealParentContext } from "./session-genesis-v12-real-parent-test-support.ts";
import { classifySessionGenesisV12, sealSessionGenesisObservationV12, type B1GenesisRawGraphV12 } from "./session-genesis-v12.ts";
import { SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL } from "./session-execution-v12-schema.ts";
type Value=string|bigint|number|Uint8Array|null;
type Row=Record<string,Value>;
const nodeTables=["web_registry_write_operations","platform_actor_assertions","platform_sessions",
  "platform_session_transcript_versions","platform_session_workspace_versions","platform_session_execution",
  "route_scopes","platform_workspace_generation_allocators","platform_actor_audit_events","web_session_bindings"];
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  for(const omit of ["none","transcript","workspace","execution","lazy","allocator","audit","binding","scope-time","allocator-time","execution-cwd"] as const)
    test(`${driver}: actual B1 binding-last ${omit}`,async(t)=>{
      const h=await createB1RealParentContext(t),r=h.genesis,o=r.operation,c=h.context;
      const db=driver==="node:sqlite"?new DatabaseSync(h.databasePath):new BetterSqlite(h.databasePath);
      try{
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        const publication:PublicationMutationSql={execute(sql,bindings=[]){assert.deepEqual(bindings,[]);db.exec(sql);},queryOne(){assert.fail("no fabricated read");},queryAll(){assert.fail("no fabricated read");},withSavepoint(){assert.fail("no fabricated transaction");}};
        for(const fragment of fragments)fragment.install(publication);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){const q=db.prepare(sql);return{all(...bindings){return q.all(...bindings) as Row[];},get(...bindings){return q.get(...bindings) as Row|undefined;}};}};
        installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
        for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)db.exec(object.sql);
        assert.ok(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='web_session_bindings_session_authority_complete'").get(),"frozen R guard remains required");
        function all(sql:string,bindings:readonly Value[]=[]):Row[]{
          const q=db.prepare(sql);if("setReadBigInts" in q)q.setReadBigInts(true);else q.safeIntegers(true);
          return q.all(...bindings) as Row[];
        }
        const baseline=nodeTables.map(table=>all(`SELECT count(*) AS n FROM ${table}`)[0]!.n);
        const baselineRows=nodeTables.map(table=>all(`SELECT * FROM ${table}`));
        function insert(table:string,row:Row,clock=false){
          const databaseTime=(name:string)=>table==="platform_session_execution"&&name==="updated_at_ms";
          const columns=Object.keys(row),values:string[]=columns.map(name=>databaseTime(name)?SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL:"?");
          if(clock){columns.push("committed_at_ms");values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)");}
          db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${values.join(",")})`).run(...Object.entries(row).filter(([name])=>!databaseTime(name)).map(([,value])=>value));
        }
        const S={org_id:r.orgId,agent_id:r.agentId,session_id:r.sessionId};
        const web={application_id:r.applicationId,installation_id:r.installationId,conversation_id:r.conversationId};
        const C={config_version:r.configVersion,configuration_digest:Buffer.from(r.configurationDigest).toString("hex"),resolved_bundle_digest:Buffer.from(r.resolvedBundleDigest).toString("hex")};
        db.exec("BEGIN IMMEDIATE");
        insert("web_registry_write_operations",{...S,...web,operation_id:o.operationId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          authorizing_action:"SESSION_CREATE",fact_kind:"SESSION_BINDING",canonical_request_bytes:o.requestCanonicalBytes,canonical_request_digest:o.requestDigest,
          assertion_id:o.assertionId,audit_event_id:o.auditEventId,trace_id:o.traceId,executor_service_principal_id:c.servicePrincipalId,
          issued_at_ms:o.issuedAtMs,expires_at_ms:o.expiresAtMs,...C,session_binding_fact_operation_id:o.operationId},true);
        const time=all("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?",[o.operationId])[0]!.committed_at_ms;
        assert.equal(typeof time,"bigint");const birthTime=time as bigint;
        insert("platform_actor_assertions",{...S,...web,assertion_id:o.assertionId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          write_operation_id:o.operationId,action:"SESSION_CREATE",authorization_plane:"INTERACTION",authorizing_action:"SESSION_CREATE",
          matched_subject_kind:"ROLE",matched_subject_issuer:c.issuer,matched_subject_id:c.roleSubjectId,authorization_revision:1n,
          conversation_revision:1n,conversation_agent_revision:1n,interaction_grant_revision:1n,trace_id:o.traceId,expires_at_ms:o.expiresAtMs,created_at_ms:birthTime});
        insert("platform_sessions",{...S,title:r.title,status:"ACTIVE",created_config_version:r.configVersion,created_configuration_digest:C.configuration_digest,
          created_resolved_bundle_digest:C.resolved_bundle_digest,created_by_actor_id:r.request.actorId,created_by_actor_assertion_id:o.assertionId,created_trace_id:o.traceId,created_at_ms:birthTime});
        if(omit!=="transcript")insert("platform_session_transcript_versions",{...S,transcript_version:0n,committed_transcript_head:null,publication_mutation_id:null});
        if(omit!=="workspace")insert("platform_session_workspace_versions",{...S,workspace_version:0n,workspace_manifest_id:null,workspace_state:"ABSENT",publication_mutation_id:null});
        const hasExecution=!["transcript","workspace","execution"].includes(omit);
        if(hasExecution){
          insert("platform_session_execution",{...S,lifecycle_state:"NEW",prepared_route_id:null,current_route_id:null,current_generation:null,next_generation:1n,
            admission_state:"OPEN",last_lifecycle_reconciliation_id:null,current_turn_id:null,current_admin_operation_id:null,committed_transcript_head:null,
            transcript_version:0n,workspace_manifest_id:null,workspace_version:0n,cwd:"/workspace",agent_env_json:"{}",row_version:0n,updated_at_ms:birthTime});
          const scopeTime=omit==="scope-time"?birthTime+1n:birthTime;
          if(omit!=="lazy")insert("route_scopes",{...S,scope_id:"session-lazy:"+[r.orgId,r.agentId,r.sessionId].map(v=>Buffer.from(v).toString("hex").toUpperCase()).join(":"),
            scope_kind:"SESSION_LAZY",epoch:0n,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1n,created_at_ms:scopeTime,updated_at_ms:scopeTime});
          if(omit!=="allocator")insert("platform_workspace_generation_allocators",{...S,next_manifest_generation:1n,created_at_ms:omit==="allocator-time"?birthTime+1n:birthTime});
          if(omit==="execution-cwd")db.exec(`UPDATE platform_session_execution SET cwd='/workspace/changed',row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})`);
        }
        if(omit!=="audit")insert("platform_actor_audit_events",{...S,...web,audit_event_id:o.auditEventId,actor_assertion_id:o.assertionId,write_operation_id:o.operationId,
          audit_action:"SESSION_CREATED",actor_id:r.request.actorId,executor_service_principal_id:c.servicePrincipalId,trace_id:o.traceId,created_at_ms:birthTime,...C});
        const bind=()=>insert("web_session_bindings",{...S,...web,write_operation_id:o.operationId});
        if(omit==="none"){
          bind();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
          const graph=Object.create(null) as Record<string,unknown> & B1GenesisRawGraphV12;
          for(const [index,name]of ["operation","assertion","session","transcript","workspace","execution","lazy","allocator","audit","binding"].entries()){
            const table=nodeTables[index]!;
            const rows=all(`SELECT * FROM ${table} WHERE org_id=? AND agent_id=? AND session_id=?`,[r.orgId,r.agentId,r.sessionId]);
            graph[name]=Object.freeze(rows.map(row=>Object.freeze(Object.assign(Object.create(null),Object.fromEntries(Object.entries(row).map(([key,value])=>[key,Object.freeze(Object.assign(Object.create(null),{
              storageClass:value===null?"null":typeof value==="bigint"?"integer":typeof value==="string"?"text":"blob",value:typeof value==="string"?Buffer.from(value):value}))]))))));
          }
          assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(r,Object.freeze(graph) as B1GenesisRawGraphV12)),"COMPLETE");
        }else{
          if(omit==="binding")assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
          else assert.throws(bind,omit==="audit"?/B1 genesis authority graph is incomplete|Registry Session authority graph is incomplete/u:/B1 genesis authority graph is incomplete/u);
          db.exec("ROLLBACK");assert.deepEqual(nodeTables.map(table=>all(`SELECT count(*) AS n FROM ${table}`)[0]!.n),baseline);
          assert.deepEqual(nodeTables.map(table=>all(`SELECT * FROM ${table}`)),baselineRows,"rollback retains exact preexisting rows");
        }
      }finally{if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
    });
}
```

### src/platform/session-genesis-v12.ts

`[V]` SHA-256 `38ff9f4996587da7135126a2cab257329a6f9565f410cc67635342d813da6737`; 554 LF / 30603 bytes.

```typescript
/**
 * Final-v12 B1 Session-genesis owner.
 *
 * The module owns the Workspace allocator and the locked ten-node
 * transaction protocol.  R supplies only its already-authenticated one-use
 * request capability and a fixed parent writer.  Neither surface exposes a
 * database handle, SQL text, a transaction callback, or a partial publisher.
 */
import { types as nativeTypes } from "node:util";
import { createHash } from "node:crypto";
import type {
  RegistrySessionGenesisRequestAcceptorV12,
  RegistrySessionGenesisRequestV12,
  RegistrySessionGenesisResultV12,
} from "./registry-admin-policy-v12.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface B1SessionGenesisSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function schemaObject(
  type: B1SessionGenesisSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): B1SessionGenesisSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const WORKSPACE_ALLOCATOR = "platform_workspace_generation_allocators";

const TABLES = Object.freeze([
  schemaObject("table", WORKSPACE_ALLOCATOR, WORKSPACE_ALLOCATOR,
    `CREATE TABLE platform_workspace_generation_allocators (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  next_manifest_generation INTEGER NOT NULL CHECK (
    typeof(next_manifest_generation) = 'integer' AND next_manifest_generation > 0
  ),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id)
) STRICT, WITHOUT ROWID`),
]);

const TRIGGERS = Object.freeze([
  schemaObject("trigger", "platform_workspace_generation_allocators_birth_no_replace", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_birth_no_replace
BEFORE INSERT ON platform_workspace_generation_allocators
WHEN NEW.next_manifest_generation IS NOT 1
  OR EXISTS (
    SELECT 1 FROM platform_workspace_generation_allocators AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
  )
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator birth is not exact');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocators_identity_immutable", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_identity_immutable
BEFORE UPDATE ON platform_workspace_generation_allocators
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator identity is immutable');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocators_retained", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_retained
BEFORE DELETE ON platform_workspace_generation_allocators
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator is retained');
END`),
]);

export const B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS: readonly B1SessionGenesisSchemaObjectV12[] =
  Object.freeze([...TABLES, ...TRIGGERS]);

export const B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "b1-session-genesis-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export type B1GenesisRawValueV12 = Readonly<{
  storageClass: "null" | "integer" | "text" | "blob";
  value: null | bigint | Uint8Array;
}>;
export type B1GenesisRawRowV12 = Readonly<Record<string, B1GenesisRawValueV12>>;
/** Fully stepped fixed RAW1 projections, including target/conflict occupants. */
export interface B1GenesisRawGraphV12 {
  readonly operation: readonly B1GenesisRawRowV12[];
  readonly assertion: readonly B1GenesisRawRowV12[];
  readonly session: readonly B1GenesisRawRowV12[];
  readonly transcript: readonly B1GenesisRawRowV12[];
  readonly workspace: readonly B1GenesisRawRowV12[];
  readonly execution: readonly B1GenesisRawRowV12[];
  readonly lazy: readonly B1GenesisRawRowV12[];
  readonly allocator: readonly B1GenesisRawRowV12[];
  readonly audit: readonly B1GenesisRawRowV12[];
  readonly binding: readonly B1GenesisRawRowV12[];
}

export type SessionGenesisClassificationV12 =
  | "CLEAN_PRESTATE"
  | "COMPLETE"
  | "CORRUPT";

export interface B1SessionGenesisObservationV12 {
  readonly kind: "B1_SESSION_GENESIS_OBSERVATION_V12";
}

type NativeValue = null | bigint | string | Uint8Array;
type NativeRow = Readonly<Record<string, NativeValue>>;
type StoredGenesisResult = Omit<RegistrySessionGenesisResultV12, "kind">;
const observations = new WeakMap<B1SessionGenesisObservationV12, Readonly<{
  request: RegistrySessionGenesisRequestV12;
  classification: SessionGenesisClassificationV12;
  result: StoredGenesisResult | null;
}>>();
const GENESIS_NODES = Object.freeze([
  "operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding",
] as const);

function dataRecord(value: unknown, keys?: readonly string[]): Record<string, unknown> {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      Object.getPrototypeOf(value) !== null || !Object.isFrozen(value)) throw new TypeError("invalid B1 RAW1 record");
  const names = Reflect.ownKeys(value);
  if (names.some((key) => typeof key !== "string") ||
      (keys && (names.length !== keys.length || keys.some((key) => !names.includes(key))))) {
    throw new TypeError("invalid B1 RAW1 columns");
  }
  for (const key of names) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!("value" in descriptor) || !descriptor.enumerable) throw new TypeError("B1 RAW1 accessor");
  }
  return value as Record<string, unknown>;
}

function dataArray(value: unknown): readonly unknown[] {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      !Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || !Object.isFrozen(value)) {
    throw new TypeError("invalid B1 RAW1 array");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1) throw new TypeError("B1 RAW1 sparse or extended array");
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) throw new TypeError("B1 RAW1 array accessor");
  }
  return value;
}

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object;
const backingBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const backingOffset = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const backingLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const resizableBuffer = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;
function fixedBytes(value: unknown): Uint8Array {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      !nativeTypes.isUint8Array(value)) throw new TypeError("invalid B1 RAW1 bytes");
  const buffer = backingBuffer.call(value) as ArrayBuffer;
  if (nativeTypes.isSharedArrayBuffer(buffer) || resizableBuffer.call(buffer)) throw new TypeError("invalid B1 RAW1 byte backing");
  return new Uint8Array(new Uint8Array(buffer, backingOffset.call(value) as number, backingLength.call(value) as number));
}

function nativeRow(value: unknown): NativeRow {
  const raw = dataRecord(value);
  const row = Object.create(null) as Record<string, NativeValue>;
  for (const key of Object.keys(raw)) {
    const cell = dataRecord(raw[key], ["storageClass", "value"]);
    if (cell.storageClass === "null" && cell.value === null) row[key] = null;
    else if (cell.storageClass === "integer" && typeof cell.value === "bigint" &&
        cell.value >= -9223372036854775808n && cell.value <= 9223372036854775807n) row[key] = cell.value;
    else if (cell.storageClass === "blob") row[key] = fixedBytes(cell.value);
    else if (cell.storageClass === "text") {
      const bytes = fixedBytes(cell.value);
      const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
      if (!Buffer.from(text, "utf8").equals(bytes) || text.includes("\0")) throw new TypeError("invalid B1 native TEXT");
      row[key] = text;
    } else throw new TypeError("invalid B1 native storage class/value");
  }
  return Object.freeze(row);
}

function exactRow(row: NativeRow, expected: NativeRow): void {
  const keys = Object.keys(expected);
  if (Object.keys(row).length !== keys.length) throw new TypeError("B1 graph projection is not complete");
  for (const key of keys) {
    const actual = row[key];
    const wanted = expected[key];
    if (wanted instanceof Uint8Array) {
      if (!(actual instanceof Uint8Array) || !Buffer.from(wanted).equals(actual)) throw new TypeError(`B1 byte mismatch: ${key}`);
    } else if (actual !== wanted) throw new TypeError(`B1 correlation mismatch: ${key}`);
  }
}

function positive(value: NativeValue | undefined): bigint {
  if (typeof value !== "bigint" || value < 1n || value > 9223372036854775807n) throw new TypeError("B1 positive INTEGER required");
  return value;
}

// This is the frozen R encoding, not a new request or fact-identity domain.
function frame(value: string | Uint8Array): Uint8Array {
  const bytes = typeof value === "string" ? Buffer.from(value, "utf8") : fixedBytes(value);
  const prefix = new Uint8Array(4);
  new DataView(prefix.buffer).setUint32(0, bytes.length, false);
  return Buffer.concat([prefix, bytes]);
}
function integerBytes(value: bigint): Uint8Array {
  if (value < 0n || value > 9223372036854775807n) throw new TypeError("B1 framed integer outside int64");
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, false);
  return bytes;
}
function verifyPreparedBytes(request: RegistrySessionGenesisRequestV12, assertion: NativeRow, service: string): void {
  const optionalRevision = (column: string) => Buffer.concat([Buffer.from([1]), integerBytes(positive(assertion[column]))]);
  const title = request.title === null ? Buffer.from([0]) : Buffer.concat([Buffer.from([1]), frame(request.title)]);
  const body = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(request.conversationId), frame(request.agentId), title]);
  const target = Buffer.concat([Buffer.from([0x0b]), frame(request.conversationId), frame(request.agentId),
    frame(request.sessionId), title, integerBytes(request.configVersion), frame(request.configurationDigest), frame(request.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame(service),
    frame(request.applicationId), frame(request.installationId), frame("SESSION_CREATE"),
    frame(assertion.matched_subject_kind as string), frame(assertion.matched_subject_issuer as string),
    frame(assertion.matched_subject_id as string), integerBytes(positive(assertion.authorization_revision)),
    optionalRevision("conversation_revision"), optionalRevision("conversation_agent_revision"),
    optionalRevision("interaction_grant_revision"), Buffer.from([0, 0]), frame(target)]);
  if (!body.equals(fixedBytes(request.operation.requestCanonicalBytes)) ||
      !createHash("sha256").update(body).digest().equals(fixedBytes(request.operation.requestDigest)) ||
      !fact.equals(fixedBytes(request.operation.factIdentityCanonicalBytes))) {
    throw new TypeError("B1 stored graph differs from the exact frozen R request or fact bytes");
  }
}

/** Verify every intrinsic ten-node column and request correlation before sealing. */
function validateCompleteGraph(request: RegistrySessionGenesisRequestV12, rows: readonly NativeRow[]): StoredGenesisResult {
  const [operation, assertion, session, transcript, workspace, execution, lazy, allocator, audit, binding] = rows as
    readonly [NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow];
  const handle = request.operation;
  const actor = request.request;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const configuration = Buffer.from(request.configurationDigest).toString("hex");
  const bundle = Buffer.from(request.resolvedBundleDigest).toString("hex");
  if (handle.action !== "SESSION_CREATE" || handle.factKind !== "SESSION_BINDING" ||
      handle.orgId !== scope.org_id || handle.agentId !== scope.agent_id || handle.sessionId !== scope.session_id ||
      handle.applicationId !== web.application_id || handle.installationId !== web.installation_id ||
      handle.conversationId !== web.conversation_id || actor.orgId !== scope.org_id ||
      actor.applicationId !== web.application_id || actor.installationId !== web.installation_id ||
      actor.actorId !== handle.actorId || actor.authSessionId !== handle.authSessionId ||
      configuration.length !== 64 || bundle.length !== 64) throw new TypeError("B1 request correlation differs");
  for (const [value, prefix] of [[scope.agent_id, "agt"], [scope.session_id, "ses"], [web.installation_id, "ins"],
    [web.conversation_id, "cnv"], [actor.actorId, "act"], [actor.authSessionId, "was"],
    [handle.operationId, "rwo"], [handle.assertionId, "asn"], [handle.auditEventId, "aud"], [handle.traceId, "trc"]] as const) {
    if (!new RegExp(`^${prefix}_[A-Za-z0-9_-]{22}$`, "u").test(value)) throw new TypeError("B1 identity grammar differs");
  }
  positive(request.configVersion);
  const time = operation.committed_at_ms;
  const service = operation.executor_service_principal_id;
  if (typeof time !== "bigint" || time < 0n || time < handle.issuedAtMs || time >= handle.expiresAtMs ||
      handle.expiresAtMs - handle.issuedAtMs < 1n || handle.expiresAtMs - handle.issuedAtMs > 300000n ||
      typeof service !== "string" || Buffer.byteLength(service) < 1 || Buffer.byteLength(service) > 1024) {
    throw new TypeError("B1 operation time or executor differs");
  }
  exactRow(operation, {
    operation_id: handle.operationId, ...scope, ...web, auth_session_id: actor.authSessionId, actor_id: actor.actorId,
    authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING", canonical_request_bytes: handle.requestCanonicalBytes,
    canonical_request_digest: handle.requestDigest, assertion_id: handle.assertionId, audit_event_id: handle.auditEventId,
    trace_id: handle.traceId, executor_service_principal_id: service, issued_at_ms: handle.issuedAtMs,
    expires_at_ms: handle.expiresAtMs, committed_at_ms: time, config_version: request.configVersion,
    configuration_digest: configuration, resolved_bundle_digest: bundle, session_binding_fact_operation_id: handle.operationId,
    target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
    desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
    expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
    expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
    expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
    asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
    org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
    asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
    interaction_grant_fact_operation_id: null,
  });
  const subject = assertion.matched_subject_kind;
  const issuer = assertion.matched_subject_issuer;
  const subjectId = assertion.matched_subject_id;
  if (subject === "ACTOR") {
    if (issuer !== "" || subjectId !== actor.actorId) throw new TypeError("B1 ACTOR subject mismatch");
  } else if ((subject !== "GROUP" && subject !== "ROLE") || typeof issuer !== "string" ||
      typeof subjectId !== "string" || Buffer.byteLength(issuer) < 1 || Buffer.byteLength(issuer) > 1024 ||
      Buffer.byteLength(subjectId) < 1 || Buffer.byteLength(subjectId) > 1024) throw new TypeError("B1 subject mismatch");
  const assertionExpiry = assertion.expires_at_ms;
  if (typeof assertionExpiry !== "bigint" || assertionExpiry <= time || assertionExpiry - time > 300000n ||
      assertionExpiry > actor.expiresAtMs) throw new TypeError("B1 assertion validity differs");
  const grantRevision = positive(assertion.interaction_grant_revision);
  exactRow(assertion, {
    assertion_id: handle.assertionId, ...scope, ...web, auth_session_id: actor.authSessionId, actor_id: actor.actorId,
    write_operation_id: handle.operationId, action: "SESSION_CREATE", authorization_plane: "INTERACTION",
    authorizing_action: "SESSION_CREATE", matched_subject_kind: subject, matched_subject_issuer: issuer,
    matched_subject_id: subjectId, authorization_revision: grantRevision,
    conversation_revision: positive(assertion.conversation_revision),
    conversation_agent_revision: positive(assertion.conversation_agent_revision), interaction_grant_revision: grantRevision,
    expected_target_revision: null, expected_agent_row_version: null, trace_id: handle.traceId,
    expires_at_ms: assertionExpiry, created_at_ms: time,
  });
  verifyPreparedBytes(request, assertion, service);
  exactRow(session, { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
    created_configuration_digest: configuration, created_resolved_bundle_digest: bundle, created_by_actor_id: actor.actorId,
    created_by_actor_assertion_id: handle.assertionId, created_trace_id: handle.traceId, created_at_ms: time });
  exactRow(transcript, { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null });
  exactRow(workspace, { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null });
  // The PSE birth statement samples its own authority-database clock. It need
  // not share an earlier statement's millisecond or establish wall-clock order.
  const executionTime = execution.updated_at_ms;
  if (typeof executionTime !== "bigint" || executionTime < 0n) throw new TypeError("B1 PSE time must be a database INTEGER");
  exactRow(execution, { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null,
    current_generation: null, next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null,
    current_turn_id: null, current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n,
    workspace_manifest_id: null, workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: executionTime });
  // The L0 node is the one route_scopes row, not a second lazy registry.
  // SQLite HEX is uppercase and frames the original identity bytes without aliases.
  const scopeId = "session-lazy:" + [scope.org_id, scope.agent_id, scope.session_id]
    .map((value) => Buffer.from(value, "utf8").toString("hex").toUpperCase()).join(":");
  exactRow(lazy, { ...scope, scope_id: scopeId, scope_kind: "SESSION_LAZY", state: "IDLE", epoch: 0n,
    current_batch_id: null, next_command_claim_epoch: 1n, created_at_ms: time, updated_at_ms: time });
  exactRow(allocator, { ...scope, next_manifest_generation: 1n, created_at_ms: time });
  exactRow(audit, { audit_event_id: handle.auditEventId, actor_assertion_id: handle.assertionId,
    write_operation_id: handle.operationId, audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: actor.actorId,
    executor_service_principal_id: service, trace_id: handle.traceId, created_at_ms: time, fact_revision: null,
    config_version: request.configVersion, configuration_digest: configuration, resolved_bundle_digest: bundle,
    asset_version_id: null, asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null,
    subject_issuer: null, subject_id: null, resulting_status: null });
  exactRow(binding, { ...scope, ...web, write_operation_id: handle.operationId });
  return Object.freeze({ operationId: operation.operation_id as string, orgId: binding.org_id as string,
    agentId: binding.agent_id as string, sessionId: binding.session_id as string, applicationId: binding.application_id as string,
    installationId: binding.installation_id as string, conversationId: binding.conversation_id as string,
    configVersion: (session.created_config_version as bigint).toString(), configurationDigest: session.created_configuration_digest as string,
    resolvedBundleDigest: session.created_resolved_bundle_digest as string });
}

export function sealSessionGenesisObservationV12(
  request: RegistrySessionGenesisRequestV12,
  graph: B1GenesisRawGraphV12,
): B1SessionGenesisObservationV12 {
  let classification: SessionGenesisClassificationV12 = "CORRUPT";
  let result: StoredGenesisResult | null = null;
  try {
    const raw = dataRecord(graph, GENESIS_NODES);
    const rows = GENESIS_NODES.map((name) => dataArray(raw[name]).map(nativeRow));
    if (rows.every((node) => node.length === 0)) classification = "CLEAN_PRESTATE";
    else if (rows.every((node) => node.length === 1)) {
      result = validateCompleteGraph(request, rows.map((node) => node[0]!));
      classification = "COMPLETE";
    }
  } catch { /* A complete obtained snapshot with invalid native values is corruption. */ }
  const observation = Object.freeze({
    kind: "B1_SESSION_GENESIS_OBSERVATION_V12" as const,
  });
  observations.set(observation, Object.freeze({ request, classification, result }));
  return observation;
}

export function classifySessionGenesisV12(
  observation: B1SessionGenesisObservationV12,
): SessionGenesisClassificationV12 {
  const stored = observations.get(observation);
  if (!stored) throw new TypeError("B1 observation was not sealed by its owner");
  return stored.classification;
}

function exactObservation(observation: B1SessionGenesisObservationV12, request: RegistrySessionGenesisRequestV12) {
  const stored = observations.get(observation);
  if (!stored || stored.request !== request) throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 observation belongs to another request");
  return stored;
}

/** Fixed parent methods are provider-owned.  Their order is the B1 authority order. */
export interface B1SessionGenesisDatabaseV12 {
  beginImmediate(): void;
  observeExactGraph(request: RegistrySessionGenesisRequestV12): B1SessionGenesisObservationV12;
  writeCompletedOperation(request: RegistrySessionGenesisRequestV12): void;
  writeActorAssertion(request: RegistrySessionGenesisRequestV12): void;
  writeProductSession(request: RegistrySessionGenesisRequestV12): void;
  writeTranscriptGenesis(request: RegistrySessionGenesisRequestV12): void;
  writeWorkspaceGenesis(request: RegistrySessionGenesisRequestV12): void;
  writeFreshSessionExecution(request: RegistrySessionGenesisRequestV12): void;
  writeSessionLazyScope(request: RegistrySessionGenesisRequestV12): void;
  writeWorkspaceGenerationAllocator(request: RegistrySessionGenesisRequestV12): void;
  writeSessionCreatedAudit(request: RegistrySessionGenesisRequestV12): void;
  writeWebSessionBindingLast(request: RegistrySessionGenesisRequestV12): void;
  /** Every outcome closes or discards the transaction-bearing connection before return. */
  commit(): "COMMITTED" | "KNOWN_ROLLBACK" | "UNKNOWN";
  rollback(): void;
}

export class B1SessionGenesisErrorV12 extends Error {
  constructor(
    readonly code:
      | "INVALID_ROLE"
      | "ALREADY_EXISTS"
      | "STORED_CORRUPTION"
      | "WRITE_FAILED"
      | "COMMIT_OUTCOME_UNKNOWN",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "B1SessionGenesisErrorV12";
  }
}

export interface B1SessionGenesisRoleV12 {
  writeSessionGenesisV12(requestCapability: unknown): Promise<RegistrySessionGenesisResultV12>;
  classifySessionGenesisV12(requestCapability: unknown): SessionGenesisClassificationV12;
  close(): void;
}

/**
 * Mint the sole B1 role for one provider.  Receiver identity, role lifetime and
 * the R-issued request's one-use identity are all checked before backend work.
 */
export function createB1SessionGenesisRoleV12(
  database: B1SessionGenesisDatabaseV12,
  requestAcceptor: RegistrySessionGenesisRequestAcceptorV12,
): B1SessionGenesisRoleV12 {
  const consumedCapabilities = new WeakSet<object>();
  let closed = false;
  const accept = (capability: unknown): RegistrySessionGenesisRequestV12 => {
    if (closed) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 role is closed");
    if ((typeof capability !== "object" && typeof capability !== "function") || capability === null) {
      throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 request capability has no identity");
    }
    if (consumedCapabilities.has(capability)) {
      throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 request capability was already consumed");
    }
    const request = requestAcceptor.accept(capability);
    consumedCapabilities.add(capability);
    return request;
  };

  const facade = Object.create(null) as B1SessionGenesisRoleV12;
  Object.defineProperties(facade, {
    writeSessionGenesisV12: {
      enumerable: true,
      value: async function writeSessionGenesisV12(
        this: B1SessionGenesisRoleV12,
        capability: unknown,
      ): Promise<RegistrySessionGenesisResultV12> {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        const request = accept(capability);
        database.beginImmediate();
        let transactionOpen = true;
        try {
          const before = exactObservation(database.observeExactGraph(request), request);
          if (before.classification === "COMPLETE") {
            const result = Object.freeze({ ...before.result!, kind: "REPLAYED" as const });
            database.rollback();
            transactionOpen = false;
            return result;
          }
          if (before.classification === "CORRUPT") {
            throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 ten-node graph is partial or mismatched");
          }
          database.writeCompletedOperation(request);
          database.writeActorAssertion(request);
          database.writeProductSession(request);
          database.writeTranscriptGenesis(request);
          database.writeWorkspaceGenesis(request);
          database.writeFreshSessionExecution(request);
          database.writeSessionLazyScope(request);
          database.writeWorkspaceGenerationAllocator(request);
          database.writeSessionCreatedAudit(request);
          database.writeWebSessionBindingLast(request);
          const after = exactObservation(database.observeExactGraph(request), request);
          if (after.classification !== "COMPLETE") {
            throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 graph did not close before COMMIT");
          }
          const result = Object.freeze({ ...after.result!, kind: "CREATED" as const });
          // The COMMIT port owns connection disposal from dispatch onward. An
          // exception or malformed response cannot prove rollback or success.
          transactionOpen = false;
          let commitOutcome: ReturnType<B1SessionGenesisDatabaseV12["commit"]>;
          try {
            commitOutcome = database.commit();
          } catch (cause) {
            throw new B1SessionGenesisErrorV12(
              "COMMIT_OUTCOME_UNKNOWN",
              "B1 COMMIT did not return a closed outcome; fresh reopen is required",
              { cause },
            );
          }
          if (commitOutcome !== "COMMITTED" && commitOutcome !== "KNOWN_ROLLBACK") {
            throw new B1SessionGenesisErrorV12(
              "COMMIT_OUTCOME_UNKNOWN",
              "B1 COMMIT outcome is unknown or invalid; fresh reopen is required",
            );
          }
          if (commitOutcome === "KNOWN_ROLLBACK") {
            throw new B1SessionGenesisErrorV12(
              "WRITE_FAILED",
              "B1 COMMIT is known not to have committed",
            );
          }
          return result;
        } catch (cause) {
          if (transactionOpen) {
            try { database.rollback(); } catch { /* preserve the primary failure */ }
          }
          if (cause instanceof B1SessionGenesisErrorV12) throw cause;
          throw new B1SessionGenesisErrorV12("WRITE_FAILED", "B1 Session genesis failed", { cause });
        }
      },
    },
    classifySessionGenesisV12: {
      enumerable: true,
      value: function classify(
        this: B1SessionGenesisRoleV12,
        capability: unknown,
      ): SessionGenesisClassificationV12 {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        const request = accept(capability);
        database.beginImmediate();
        try {
          const classification = exactObservation(database.observeExactGraph(request), request).classification;
          database.rollback();
          return classification;
        } catch (cause) {
          try { database.rollback(); } catch { /* preserve the primary failure */ }
          throw cause;
        }
      },
    },
    close: {
      enumerable: true,
      value: function close(this: B1SessionGenesisRoleV12): void {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
```

### src/platform/session-genesis-v12.test.ts

`[V]` SHA-256 `e4fbe47a2793afe26521d50e9dcadbc3a9efa2f9d53d7f608d715fe39272664d`; 441 LF / 28380 bytes.

```typescript
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { RegistrySessionGenesisRequestV12 } from "./registry-admin-policy-v12.ts";
import { REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS } from "./registry-admin-policy-v12-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import {
  B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,
  B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS,
  classifySessionGenesisV12,
  createB1SessionGenesisRoleV12,
  sealSessionGenesisObservationV12,
  type B1SessionGenesisDatabaseV12,
  type B1GenesisRawGraphV12,
  type B1GenesisRawRowV12,
} from "./session-genesis-v12.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  all(sql: string): readonly Record<string, unknown>[];
  begin(): void;
  commit(): void;
  close(): void;
}

// Independent semantic/native fixtures. These do not claim real-parent SQL composition.
const nodeNames = ["operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding"] as const;
function fixtureRequest(letter = "a"): RegistrySessionGenesisRequestV12 {
  const id = (prefix: string) => `${prefix}_${letter.repeat(22)}`;
  const request = { orgId: `org-${letter}`, applicationId: `app-${letter}`, installationId: id("ins"),
    authSessionId: id("was"), actorId: id("act"), providerIssuer: "verified", expiresAtMs: 10000n };
  const value: RegistrySessionGenesisRequestV12 = {
    request, operation: {
      action: "SESSION_CREATE", operationId: id("rwo"), assertionId: id("asn"), auditEventId: id("aud"),
      factKind: "SESSION_BINDING", ...request, agentId: id("agt"), sessionId: id("ses"), conversationId: id("cnv"),
      factIdentityCanonicalBytes: Buffer.from(`{"session":"${id("ses")}"}`),
      requestCanonicalBytes: Buffer.from(`{"fixture":"${letter}"}`), requestDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
      traceId: id("trc"), issuedAtMs: 100n, expiresAtMs: 10000n,
    },
    orgId: request.orgId, agentId: id("agt"), sessionId: id("ses"), applicationId: request.applicationId,
    installationId: request.installationId, conversationId: id("cnv"), title: `title-${letter}`,
    configVersion: BigInt(letter.charCodeAt(0)), configurationDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
    resolvedBundleDigest: new Uint8Array(32).fill(letter.charCodeAt(0) + 1),
  };
  const frame = (value: string | Uint8Array) => {
    const bytes = typeof value === "string" ? Buffer.from(value) : Buffer.from(value);
    const prefix = Buffer.alloc(4); prefix.writeUInt32BE(bytes.length);
    return Buffer.concat([prefix, bytes]);
  };
  const integer = (value: bigint) => { const bytes = Buffer.alloc(8); bytes.writeBigUInt64BE(value); return bytes; };
  const optional = (value: bigint) => Buffer.concat([Buffer.from([1]), integer(value)]);
  const title = Buffer.concat([Buffer.from([1]), frame(value.title!)]);
  const canonical = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(value.conversationId), frame(value.agentId), title]);
  const target = Buffer.concat([Buffer.from([11]), frame(value.conversationId), frame(value.agentId), frame(value.sessionId),
    title, integer(value.configVersion), frame(value.configurationDigest), frame(value.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame("web-executor"),
    frame(value.applicationId), frame(value.installationId), frame("SESSION_CREATE"), frame("ACTOR"), frame(""),
    frame(value.request.actorId), integer(2n), optional(3n), optional(4n), optional(2n), Buffer.from([0, 0]), frame(target)]);
  return { ...value, operation: { ...value.operation, factIdentityCanonicalBytes: fact,
    requestCanonicalBytes: canonical, requestDigest: createHash("sha256").update(canonical).digest() } };
}

type FixtureValue = string | bigint | Uint8Array | null;
function rawRow(row: Readonly<Record<string, FixtureValue>>): B1GenesisRawRowV12 {
  const result = Object.create(null) as Record<string, unknown>;
  for (const [key, value] of Object.entries(row)) {
    result[key] = Object.freeze(Object.assign(Object.create(null), {
      storageClass: value === null ? "null" : typeof value === "bigint" ? "integer" : typeof value === "string" ? "text" : "blob",
      value: typeof value === "string" ? Buffer.from(value) : value,
    }));
  }
  return Object.freeze(result) as B1GenesisRawRowV12;
}

function fixtureGraph(request: RegistrySessionGenesisRequestV12, present = Array(10).fill(true) as boolean[]): B1GenesisRawGraphV12 {
  const operation = request.operation;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const config = { config_version: request.configVersion, configuration_digest: Buffer.from(request.configurationDigest).toString("hex"),
    resolved_bundle_digest: Buffer.from(request.resolvedBundleDigest).toString("hex") };
  const rows: readonly Readonly<Record<string, FixtureValue>>[] = [
    { operation_id: operation.operationId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING",
      canonical_request_bytes: operation.requestCanonicalBytes, canonical_request_digest: operation.requestDigest,
      assertion_id: operation.assertionId, audit_event_id: operation.auditEventId, trace_id: operation.traceId,
      executor_service_principal_id: "web-executor", issued_at_ms: 100n, expires_at_ms: 10000n, committed_at_ms: 1000n,
      ...config, session_binding_fact_operation_id: operation.operationId,
      target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
      desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
      expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
      expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
      expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
      asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
      org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
      asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
      interaction_grant_fact_operation_id: null },
    { assertion_id: operation.assertionId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, write_operation_id: operation.operationId, action: "SESSION_CREATE",
      authorization_plane: "INTERACTION", authorizing_action: "SESSION_CREATE", matched_subject_kind: "ACTOR",
      matched_subject_issuer: "", matched_subject_id: request.request.actorId, authorization_revision: 2n,
      conversation_revision: 3n, conversation_agent_revision: 4n, interaction_grant_revision: 2n,
      expected_target_revision: null, expected_agent_row_version: null, trace_id: operation.traceId,
      expires_at_ms: 10000n, created_at_ms: 1000n },
    { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
      created_configuration_digest: config.configuration_digest, created_resolved_bundle_digest: config.resolved_bundle_digest,
      created_by_actor_id: request.request.actorId, created_by_actor_assertion_id: operation.assertionId,
      created_trace_id: operation.traceId, created_at_ms: 1000n },
    { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null },
    { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null },
    { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null, current_generation: null,
      next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null, current_turn_id: null,
      current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n, workspace_manifest_id: null,
      workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: 1000n },
    { ...scope, scope_id: "session-lazy:" + [request.orgId,request.agentId,request.sessionId]
      .map(value=>Buffer.from(value,"utf8").toString("hex").toUpperCase()).join(":"),
      scope_kind: "SESSION_LAZY", state: "IDLE", epoch: 0n, current_batch_id: null,
      next_command_claim_epoch: 1n, created_at_ms: 1000n, updated_at_ms: 1000n },
    { ...scope, next_manifest_generation: 1n, created_at_ms: 1000n },
    { audit_event_id: operation.auditEventId, actor_assertion_id: operation.assertionId, write_operation_id: operation.operationId,
      audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: request.request.actorId, executor_service_principal_id: "web-executor",
      trace_id: operation.traceId, created_at_ms: 1000n, fact_revision: null, ...config, asset_version_id: null,
      asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null, subject_issuer: null,
      subject_id: null, resulting_status: null },
    { ...scope, ...web, write_operation_id: operation.operationId },
  ];
  return Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
    [name, Object.freeze(present[index] ? [rawRow(rows[index]!)] : [])])))) as B1GenesisRawGraphV12;
}

function replaceNode(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], rows: readonly B1GenesisRawRowV12[]): B1GenesisRawGraphV12 {
  return Object.freeze(Object.assign(Object.create(null), graph, { [name]: Object.freeze(rows) }));
}

function replaceValues(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], values: Readonly<Record<string, FixtureValue>>) {
  const row = Object.assign(Object.create(null), graph[name][0], rawRow(values)) as B1GenesisRawRowV12;
  return replaceNode(graph, name, [Object.freeze(row)]);
}

test("B1 L0 requires every real scope birth field and the byte-framed Session identity",()=>{
  const request=fixtureRequest(),graph=fixtureGraph(request);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,graph)),"COMPLETE");
  const changes:Readonly<Record<string,FixtureValue>>[]=[{scope_id:"foreign"},{scope_kind:"FLEET"},{state:"ACTIVE"},{epoch:1n},
    {current_batch_id:"batch"},{next_command_claim_epoch:2n},{updated_at_ms:1001n},{created_at_ms:1001n}];
  for(const change of changes)
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,replaceValues(graph,"lazy",change))),"CORRUPT");
  for(const field of Object.keys(graph.lazy[0]!)){
    const row=Object.assign(Object.create(null),graph.lazy[0]);delete row[field];
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,replaceNode(graph,"lazy",[Object.freeze(row)]))),"CORRUPT",field);
  }
  const orgId="org/组织:β";
  const unicode={...request,orgId,request:{...request.request,orgId},operation:{...request.operation,orgId}};
  const unicodeGraph=fixtureGraph(unicode);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(unicode,unicodeGraph)),"COMPLETE");
  const scopeId="session-lazy:"+[orgId,unicode.agentId,unicode.sessionId].map(value=>Buffer.from(value).toString("hex").toUpperCase()).join(":");
  for(const db of [new DatabaseSync(":memory:"),new BetterSqlite3(":memory:")])try{
    const row=db.prepare("SELECT 'session-lazy:' || hex(CAST(? AS BLOB)) || ':' || hex(CAST(? AS BLOB)) || ':' || hex(CAST(? AS BLOB)) AS id").get(orgId,unicode.agentId,unicode.sessionId) as {id:string};
    assert.equal(row.id,scopeId);
  }finally{db.close();}
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(unicode,replaceValues(unicodeGraph,"lazy",{scope_id:scopeId.toLowerCase()}))),"CORRUPT");
});

test("B1 PSE time is database-owned, not a false cross-statement millisecond equality",()=>{
  const request=fixtureRequest(),graph=fixtureGraph(request);
  for(const time of [0n,999n,1001n])assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceValues(graph,"execution",{updated_at_ms:time}))),"COMPLETE");
  for(const time of [-1n,null])assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceValues(graph,"execution",{updated_at_ms:time}))),"CORRUPT");
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceValues(graph,"execution",{updated_at_ms:1001n,row_version:1n}))),"CORRUPT");
});

test("B1 internally matching executor or policy substitution cannot replace the frozen R fact", async (context) => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const service = replaceValues(replaceValues(graph, "operation", { executor_service_principal_id: "different-executor" }),
    "audit", { executor_service_principal_id: "different-executor" });
  const policy = replaceValues(graph, "assertion", { authorization_revision: 9n, interaction_grant_revision: 9n });
  for (const [name, modified] of [["executor", service], ["policy revision", policy]] as const) {
    await context.test(name, () => {
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, modified)), "CORRUPT");
    });
  }
});

test("B1 complete raw graphs reject all 1,022 cross-splices and every native-class mutation", () => {
  const alpha = fixtureRequest("a");
  const beta = fixtureRequest("b");
  const left = fixtureGraph(alpha);
  const right = fixtureGraph(beta);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, left)), "COMPLETE");
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(beta, right)), "COMPLETE");
  for (let mask = 1; mask < 1023; mask += 1) {
    const mixed = Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
      [name, (mask & (1 << index)) ? right[name] : left[name]])))) as B1GenesisRawGraphV12;
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, mixed)), "CORRUPT", `splice ${mask}`);
  }
  for (const name of nodeNames) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
      replaceNode(left, name, [...left[name], ...left[name]]))), "CORRUPT", `duplicate ${name}`);
    for (const [column, cell] of Object.entries(left[name][0]!)) {
      const wrongCell = Object.freeze(Object.assign(Object.create(null), cell, {
        storageClass: cell.storageClass === "text" ? "blob" : "text",
        value: cell.storageClass === "text" ? cell.value : Buffer.from("wrong-native"),
      }));
      const wrongRow = Object.freeze(Object.assign(Object.create(null), left[name][0], { [column]: wrongCell }));
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
        replaceNode(left, name, [wrongRow]))), "CORRUPT", `${name}.${column}`);
    }
  }
});

test("B1 raw fixtures enumerate every real owner column without abbreviated projections", () => {
  const tables = ["web_registry_write_operations", "platform_actor_assertions", "platform_sessions",
    "platform_session_transcript_versions", "platform_session_workspace_versions", "platform_session_execution",
    "route_scopes", "platform_workspace_generation_allocators", "platform_actor_audit_events", "web_session_bindings"];
  const objects = [...REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS, ...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
    ...SESSION_EXECUTION_V12_SCHEMA_OBJECTS, ...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS, ...SESSION_ROUTE_V12_SCHEMA_OBJECTS];
  const graph = fixtureGraph(fixtureRequest());
  for (let index = 0; index < tables.length; index += 1) {
    const table = objects.find((object) => object.type === "table" && object.name === tables[index]);
    assert.ok(table);
    const columns = [...table.sql.matchAll(/^  ([a-z_]+) (?:TEXT|INTEGER|BLOB)\b/gmu)].map((match) => match[1]!);
    assert.deepEqual(Object.keys(graph[nodeNames[index]!][0]!).sort(), columns.sort(), tables[index]);
  }
});

test("B1 raw snapshot rejects hostile containers without running accessors", () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  let called = 0;
  const getterGraph = Object.assign(Object.create(null), graph);
  Object.defineProperty(getterGraph, "operation", { enumerable: true, get() { called += 1; return graph.operation; } });
  Object.freeze(getterGraph);
  const proxy = new Proxy(graph, { ownKeys() { called += 1; return Reflect.ownKeys(graph); } });
  for (const bad of [getterGraph, proxy, Object.freeze({ ...graph })]) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, bad)), "CORRUPT");
  }
  const badRows = [...graph.operation];
  Object.defineProperty(badRows, "0", { get() { called += 1; return graph.operation[0]; } });
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceNode(graph, "operation", badRows))), "CORRUPT");
  assert.equal(called, 0);
});

test("B1 sealed replay result is stored-derived, request-bound and performs no writes", async () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const sealed = sealSessionGenesisObservationV12(request, graph);
  let rollbacks = 0;
  let begins = 0;
  const forbidden = () => assert.fail("complete replay cannot issue DML or COMMIT");
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate() { begins += 1; }, observeExactGraph: () => sealed,
    writeCompletedOperation: forbidden, writeActorAssertion: forbidden, writeProductSession: forbidden,
    writeTranscriptGenesis: forbidden, writeWorkspaceGenesis: forbidden, writeFreshSessionExecution: forbidden,
    writeSessionLazyScope: forbidden, writeWorkspaceGenerationAllocator: forbidden, writeSessionCreatedAudit: forbidden,
    writeWebSessionBindingLast: forbidden, commit: forbidden, rollback() { rollbacks += 1; },
  };
  // Mutating a borrowed raw byte view after sealing cannot change stored results.
  (graph.session[0]!.created_configuration_digest!.value as Uint8Array).fill(0);
  const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
  const result = await role.writeSessionGenesisV12(Object.freeze({}));
  assert.deepEqual(result, { kind: "REPLAYED", operationId: "rwo_" + "a".repeat(22), orgId: "org-a",
    agentId: "agt_" + "a".repeat(22), sessionId: "ses_" + "a".repeat(22), applicationId: "app-a",
    installationId: "ins_" + "a".repeat(22), conversationId: "cnv_" + "a".repeat(22), configVersion: "97",
    configurationDigest: "61".repeat(32), resolvedBundleDigest: "62".repeat(32) });
  const borrowed = createB1SessionGenesisRoleV12(backend, { accept: () => fixtureRequest() });
  await assert.rejects(borrowed.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
  assert.equal(begins, 2);
  assert.equal(rollbacks, 2);
  const failedRead = createB1SessionGenesisRoleV12({ ...backend, observeExactGraph() { throw new Error("snapshot read failed"); } },
    { accept: () => request });
  await assert.rejects(failedRead.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRITE_FAILED");
  assert.equal(rollbacks, 3);
});

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON"); db.pragma("recursive_triggers=ON"); db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`B1 owns only the allocator and consumes the sole complete scope declaration on ${label}`, () => {
    const driver = factory();
    try {
      // Declaration-only evidence. No reduced physical parent or authority DML.
      for(const object of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS])driver.exec(object.sql);
      driver.begin();
      const facade: PublicationMutationSql = {
        execute(sql, bindings = []) { assert.equal(driver.transaction, true); driver.run(sql, bindings); },
        queryOne() { return undefined; }, queryAll() { return []; },
        withSavepoint<Result>(): Result { return assert.fail("B1 fragment cannot request a savepoint"); },
      };
      B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT.install(facade);
      driver.commit();
      assert.deepEqual(B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS.filter((entry) => entry.type === "table").map(o=>o.name),["platform_workspace_generation_allocators"]);
      assert.deepEqual(driver.all("SELECT name FROM main.sqlite_schema WHERE name LIKE 'platform_session_lazy_scopes%'"),[]);
      assert.equal(driver.all("SELECT * FROM pragma_table_xinfo('route_scopes')").length,11);
      assert.equal(driver.all("SELECT total_changes() AS n")[0]!.n,0);
    } finally { driver.close(); }
  });
}

test("B1 classifier exhausts all 1,024 masks and the writer keeps binding last", async () => {
  const request = fixtureRequest();
  const counts = { clean: 0, complete: 0, corrupt: 0 };
  for (let mask = 0; mask < 1024; mask += 1) {
    const presence = Array.from({ length: 10 }, (_, index) => Boolean(mask & (1 << (9 - index))));
    const result = classifySessionGenesisV12(sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ));
    if (result === "CLEAN_PRESTATE") counts.clean += 1;
    else if (result === "COMPLETE") counts.complete += 1;
    else counts.corrupt += 1;
  }
  assert.deepEqual(counts, { clean: 1, complete: 1, corrupt: 1022 });

  const calls: string[] = [];
  let presence = Array(10).fill(false) as boolean[];
  const methodNames = ["operation", "assertion", "session", "transcript", "workspace",
    "execution", "lazy", "allocator", "audit", "binding"];
  const write = (index: number) => () => { calls.push(methodNames[index] as string); presence[index] = true; };
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate: () => calls.push("begin"),
    observeExactGraph: () => sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ),
    writeCompletedOperation: write(0), writeActorAssertion: write(1), writeProductSession: write(2),
    writeTranscriptGenesis: write(3), writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
    writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
    writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
    commit: () => { calls.push("commit"); return "COMMITTED"; },
    rollback: () => calls.push("rollback"),
  };
  const capability = Object.freeze({});
  const role = createB1SessionGenesisRoleV12(backend, { accept(value) {
    assert.equal(value, capability); return request;
  } });
  const result = await role.writeSessionGenesisV12(capability);
  assert.equal(result.kind, "CREATED");
  assert.deepEqual(calls, ["begin", ...methodNames, "commit"]);
  assert.throws(() => role.classifySessionGenesisV12(capability), /already consumed/);
});

test("B1 replay, corrupt graph and all three closed COMMIT outcomes are explicit", async () => {
  const request = fixtureRequest();

  const run = async (
    initial: boolean[],
    commit: B1SessionGenesisDatabaseV12["commit"],
  ): Promise<Readonly<{ readonly calls: string[]; readonly error?: unknown; readonly kind?: string }>> => {
    const calls: string[] = [];
    const presence = [...initial];
    const write = (index: number) => () => { calls.push(`write:${index}`); presence[index] = true; };
    const backend: B1SessionGenesisDatabaseV12 = {
      beginImmediate: () => calls.push("begin"),
      observeExactGraph: () => sealSessionGenesisObservationV12(
        request, fixtureGraph(request, presence),
      ),
      writeCompletedOperation: write(0), writeActorAssertion: write(1),
      writeProductSession: write(2), writeTranscriptGenesis: write(3),
      writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
      writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
      writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
      commit: () => { calls.push("commit"); return commit(); },
      rollback: () => calls.push("rollback"),
    };
    const capability = Object.freeze({});
    const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
    try {
      const output = await role.writeSessionGenesisV12(capability);
      return Object.freeze({ calls, kind: output.kind });
    } catch (error) {
      return Object.freeze({ calls, error });
    }
  };

  const replay = await run(Array(10).fill(true), () => "COMMITTED");
  assert.equal(replay.kind, "REPLAYED");
  assert.deepEqual(replay.calls, ["begin", "rollback"]);

  const corrupt = await run([true, ...Array(9).fill(false)], () => "COMMITTED");
  assert.equal((corrupt.error as { code?: unknown }).code, "STORED_CORRUPTION");
  assert.deepEqual(corrupt.calls, ["begin", "rollback"]);

  const unknown = await run(Array(10).fill(false), () => "UNKNOWN");
  assert.equal((unknown.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(unknown.calls?.at(-1), "commit");
  assert.equal(unknown.calls?.includes("rollback"), false);

  const rolledBack = await run(Array(10).fill(false), () => "KNOWN_ROLLBACK");
  assert.equal((rolledBack.error as { code?: unknown }).code, "WRITE_FAILED");
  assert.equal(rolledBack.calls?.at(-1), "commit");
  assert.equal(rolledBack.calls?.includes("rollback"), false);

  for (const malformed of [undefined, null, "COMMIT", "committed"]) {
    const invalid = await run(Array(10).fill(false),
      (() => malformed) as B1SessionGenesisDatabaseV12["commit"]);
    assert.equal((invalid.error as { code?: unknown } | undefined)?.code, "COMMIT_OUTCOME_UNKNOWN");
    assert.equal(invalid.kind, undefined);
    assert.equal(invalid.calls.at(-1), "commit");
    assert.equal(invalid.calls.includes("rollback"), false);
  }
  const transportFailure = await run(Array(10).fill(false), () => {
    throw new Error("COMMIT response transport lost after dispatch");
  });
  assert.equal((transportFailure.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(transportFailure.calls.at(-1), "commit");
  assert.equal(transportFailure.calls.includes("rollback"), false);
});
```

### src/platform/session-authority-composition-v12-draft.test.ts

`[V]` SHA-256 `c571155afdb583ed7194a2f32eee7575f1a096bcb07a43e0fcb1d69bf793e2af`; 89 LF / 8017 bytes.

```typescript
/** Complete imported physical-owner composition only; zero authority DML or publication credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS } from "./registry-admin-policy-v12-publication-contribution.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "./session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "./session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "./session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "./assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "./ordinary-admin-mutation-purposes-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_FRAGMENT } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_FRAGMENT } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT } from "./session-workspace-v12-schema.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT } from "./session-retirement-v12-schema.ts";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT } from "./session-authority-v12-cross-guards.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

const fragments=[...REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS,SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];
type Row=Record<string,null|number|bigint|string|Uint8Array>;
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  for(const tamper of ["none","blanket-claim","branch-bypass","nonbinary","local-claim","missing-lazy-owner","missing-failed-owner","nullable-fleet-claim"] as const)
    test(`${driver}: complete composition ${tamper}`,()=>{
      const db=driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");
      try{
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        let changed=0;
        const writer:PublicationMutationSql={
          execute(sql,bindings=[]){assert.deepEqual(bindings,[]);
            if(sql.startsWith("CREATE TABLE route_batches (")&&tamper!=="none"){
              const before=sql;
              if(tamper==="blanket-claim")sql=sql.replace("scope_claim_id TEXT COLLATE BINARY,","scope_claim_id TEXT COLLATE BINARY NOT NULL,");
              if(tamper==="branch-bypass")sql=sql.replace("scope_kind = 'FLEET' AND batch_kind = 'FLEET'","scope_kind = 'FLEET' OR batch_kind = 'FLEET'");
              if(tamper==="nonbinary")sql=sql.replace("scope_claim_kind TEXT COLLATE BINARY,","scope_claim_kind TEXT COLLATE NOCASE,");
              if(tamper==="local-claim")sql=sql.replace("scope_kind = 'SESSION_LAZY' AND scope_claim_id IS NULL", "scope_kind = 'SESSION_LAZY' AND 1");
              if(tamper==="missing-lazy-owner")sql=sql.replace("AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL", "AND failed_recovery_operation_id IS NULL");
              if(tamper==="missing-failed-owner")sql=sql.replace("AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL", "AND session_lazy_startup_id IS NULL");
              if(tamper==="nullable-fleet-claim")sql=sql.replace("scope_kind = 'FLEET' AND scope_claim_id IS NOT NULL", "scope_kind = 'FLEET' AND 1");
              assert.notEqual(sql,before);changed++;
            }db.exec(sql);
          },queryOne(){assert.fail("no fabricated installation read");},queryAll(){assert.fail("no fabricated installation read");},withSavepoint(){assert.fail("no fabricated transaction");},
        };
        for(const fragment of fragments)fragment.install(writer);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
          PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){
          const statement=db.prepare(sql);return {all(...bindings:string[]){return statement.all(...bindings) as Row[];},get(...bindings:string[]){return statement.get(...bindings) as Row|undefined;}};
        }};
        if(tamper==="none"){
          installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
          SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT.install(writer);
          assert.equal(db.prepare("SELECT * FROM pragma_foreign_key_check").all().length,0);
          assert.equal(db.prepare("SELECT * FROM fleet_rotate_concrete_child").all().length,0);
          assert.ok(db.prepare("SELECT name FROM sqlite_schema WHERE name='fleet_scope_claim_recovery'").get());
          // Compile every table's trigger/FK programs without executing row DML.
          // Empty foreign_key_check alone cannot detect missing trigger-body columns.
          const tables=db.prepare("SELECT name FROM main.sqlite_schema WHERE type='table' AND sql IS NOT NULL ORDER BY name").all() as Array<{name:string}>;
          for(const {name} of tables){
            const columns=db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE hidden=0 ORDER BY cid").all(name) as Array<{name:string}>;
            const quoted=JSON.stringify(name),assignments=columns.map(c=>`${JSON.stringify(c.name)}=${JSON.stringify(c.name)}`).join(",");
            for(const sql of [`INSERT INTO main.${quoted} DEFAULT VALUES`,`UPDATE main.${quoted} SET ${assignments} WHERE 0`,`DELETE FROM main.${quoted} WHERE 0`])
              assert.ok(db.prepare(`EXPLAIN ${sql}`).all().length>0,sql);
          }
        }else{
          assert.equal(changed,1);
          assert.throws(()=>installRotateAuthoritySchemaV12(facade),/route batch branch contract is not exact/u);
          assert.equal(db.prepare("SELECT name FROM sqlite_schema WHERE name='fleet_rotate_operation'").all().length,0,"failed nested installation rolls back");
        }
        assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
      }finally{db.close();}
    });
}
```
