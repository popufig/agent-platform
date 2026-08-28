import assert from "node:assert/strict";
import test from "node:test";

import {
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS,
} from "./control-plane-publication-catalog-v12.ts";
import type {
  PublicationBindings,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertRegistryAdminPolicyV12Schema,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS,
} from "./registry-admin-policy-v12-schema.ts";
import {
  createRegistryAdminPolicyV12MainlineTestFixture,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  assertRegistryAdminPolicyV12GlobalSchemaContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";
import {
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS,
} from "./registry-agent-assets-v12-schema.ts";
import {
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS,
} from "./registry-configuration-c-v12-schema.ts";
import {
  assertRegistryIdentityIngressV12Schema,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS,
} from "./registry-identity-ingress-v12-schema.ts";
import {
  assertRegistryOperationsCrossGuardsV12Schema,
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS,
} from "./registry-operations-cross-guards-v12-schema.ts";
import {
  assertServicePrincipalNamespaceV12Schema,
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS,
} from "./service-principal-namespace-v12-schema.ts";

const EXPECTED_EXPLICIT_SCHEMA_OBJECTS =
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS.length +
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.length +
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.length +
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.length +
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.length +
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.length +
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.length;

test("final-v12 mainline fixture installs the real 142-object graph and its local assertions pass", () => {
  const { database } = createRegistryAdminPolicyV12MainlineTestFixture();
  try {
    assert.equal(EXPECTED_EXPLICIT_SCHEMA_OBJECTS, 142);
    assert.equal(database.isTransaction, false);
    assert.equal(
      database.prepare(
        "SELECT COUNT(*) AS count FROM main.sqlite_schema WHERE sql IS NOT NULL",
      ).get()?.count,
      EXPECTED_EXPLICIT_SCHEMA_OBJECTS,
    );
    assert.deepEqual(
      database.prepare("PRAGMA foreign_key_check").all().map((row) => ({ ...row })),
      [],
    );

    const read: PublicationReadSql = {
      queryOne<Row extends object>(
        sql: string,
        bindings: PublicationBindings = [],
      ) {
        return database.prepare(sql).get(...bindings) as Row | undefined;
      },
      queryAll<Row extends object>(
        sql: string,
        bindings: PublicationBindings = [],
      ) {
        return database.prepare(sql).all(...bindings) as Row[];
      },
    };
    assertRegistryAdminPolicyV12GlobalSchemaContribution(read);
    assertServicePrincipalNamespaceV12Schema(read);
    assertRegistryIdentityIngressV12Schema(read);
    assertRegistryAdminPolicyV12Schema(read);
    assertRegistryOperationsCrossGuardsV12Schema(read);
  } finally {
    database.close();
  }
});

test("mainline seed carries a live ROLE subject to a seeded AGENT_CREATE grant", () => {
  const { database, context } = createRegistryAdminPolicyV12MainlineTestFixture();
  try {
    const relation = database.prepare(
      `SELECT
         actor.status AS actor_status,
         auth.status AS auth_status,
         auth.group_subject_count,
         auth.role_subject_count,
         subject.subject_kind,
         subject.subject_id,
         selector.action,
         selector.current_revision,
         revision.status AS grant_status,
         revision.seeded_by_service_principal_id
       FROM web_auth_sessions AS auth
       JOIN web_application_installations AS installation
         ON installation.org_id = auth.org_id
        AND installation.application_id = auth.application_id
        AND installation.installation_id = auth.installation_id
       JOIN platform_actor_identities AS actor
         ON actor.org_id = auth.org_id
        AND actor.actor_id = auth.actor_id
        AND actor.issuer = auth.issuer
       JOIN web_auth_session_subjects AS subject
         ON subject.org_id = auth.org_id
        AND subject.application_id = auth.application_id
        AND subject.installation_id = auth.installation_id
        AND subject.auth_session_id = auth.auth_session_id
       JOIN platform_org_admin_action_grants AS selector
         ON selector.org_id = auth.org_id
        AND selector.action = 'AGENT_CREATE'
        AND selector.subject_kind = subject.subject_kind
        AND selector.subject_issuer = auth.issuer
        AND selector.subject_id = subject.subject_id
       JOIN platform_org_admin_action_grant_revisions AS revision
         ON revision.org_id = selector.org_id
        AND revision.action = selector.action
        AND revision.subject_kind = selector.subject_kind
        AND revision.subject_issuer = selector.subject_issuer
        AND revision.subject_id = selector.subject_id
        AND revision.revision = selector.current_revision
       WHERE auth.org_id = ?
         AND auth.application_id = ?
         AND auth.installation_id = ?
         AND auth.auth_session_id = ?
         AND auth.actor_id = ?
         AND subject.subject_kind = 'ROLE'
         AND subject.subject_id = ?`,
    ).get(
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
      context.actorId,
      context.roleSubjectId,
    );

    assert.deepEqual(
      relation === undefined ? undefined : { ...relation },
      {
        actor_status: "ACTIVE",
        auth_status: "ACTIVE",
        group_subject_count: 1,
        role_subject_count: 1,
        subject_kind: "ROLE",
        subject_id: context.roleSubjectId,
        action: "AGENT_CREATE",
        current_revision: 1,
        grant_status: "ACTIVE",
        seeded_by_service_principal_id: context.servicePrincipalId,
      },
    );
    assert.deepEqual(
      database.prepare(
        `SELECT subject_kind, subject_id
           FROM web_auth_session_subjects
          WHERE org_id = ? AND application_id = ?
            AND installation_id = ? AND auth_session_id = ?
          ORDER BY subject_kind`,
      ).all(
        context.orgId,
        context.applicationId,
        context.installationId,
        context.authSessionId,
      ).map((row) => ({ ...row })),
      [
        { subject_kind: "GROUP", subject_id: context.groupSubjectId },
        { subject_kind: "ROLE", subject_id: context.roleSubjectId },
      ],
    );
    assert.deepEqual(
      database.prepare("PRAGMA foreign_key_check").all().map((row) => ({ ...row })),
      [],
    );
  } finally {
    database.close();
  }
});
