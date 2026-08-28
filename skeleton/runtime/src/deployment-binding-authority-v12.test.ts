import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  DeploymentBindingV3Error,
  createDeploymentBindingV3,
  deploymentBindingV3ProductSetDigest,
  fullSha256DigestFromBare,
  type DeploymentBindingV3Document,
  type DeploymentBindingV3ProductMember,
} from "./deployment-binding-v3.ts";
import {
  PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL,
  installDeploymentBindingAuthoritySchemaV12,
} from "./deployment-binding-authority-schema-v12.ts";
import {
  DeploymentBindingPublicationAuthorityV12,
  DeploymentBindingPublicationAuthorityV12Error,
  type DeploymentBindingPointerV12,
} from "./deployment-binding-authority-v12.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import {
  openControlPlaneQueryOnlyDatabase,
  openControlPlaneWriterDatabase,
  SqliteControlPlaneError,
} from "./platform/sqlite-control-plane.ts";

const CONFIGURATION = Object.freeze({
  prompt: "Binding authority test Agent",
  tools: Object.freeze({ builtins: Object.freeze(["read", "write", "bash"]), manifests: Object.freeze([]) }),
  skills: Object.freeze([]),
  policy: Object.freeze({
    tenantNetworkEgress: "none",
    credentialProjection: "none",
    privilegedExternalEffects: "none",
    agentInvocation: "none",
  }),
});

const NULL_POINTER: DeploymentBindingPointerV12 = Object.freeze({
  bindingId: null,
  bindingDigest: null,
  publicationEpoch: null,
});

interface Fixture {
  readonly root: string;
  readonly databasePath: string;
  readonly document: (configuredImageReference: string) => DeploymentBindingV3Document;
}

async function fixture(): Promise<Fixture> {
  const root = await fs.mkdtemp(nodePath.join(os.tmpdir(), "binding-authority-v12-"));
  await fs.chmod(root, 0o700);
  const databasePath = nodePath.join(root, "authority.sqlite");
  const bootstrap = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-binding-test" });
  let agent = bootstrap.createAgent("Binding authority Agent", CONFIGURATION);
  const manifest = bootstrap.publishToolManifestVersion(agent.agentId, {
    name: "count_lines",
    label: "CountLines",
    description: "Count lines in a file.",
    parameters: {
      type: "object",
      properties: { path: { type: "string", description: "File path" } },
      required: ["path"],
    },
    run: { exec: { argv: ["wc", "-l", "{{path}}"], timeout: 30 } },
  });
  const skill = bootstrap.publishSkillVersion(agent.agentId, [
    {
      path: "SKILL.md",
      mode: 0o444,
      content: Buffer.from(
        "---\nname: line-helper\ndescription: Inspect line-oriented files.\n" +
        "allowed-tools: read count_lines\n---\nUse the approved tools.\n",
      ),
    },
    {
      path: "scripts/helper.sh",
      mode: 0o555,
      content: Buffer.from("#!/bin/sh\nexec wc -l -- \"$1\"\n"),
    },
  ]);
  agent = bootstrap.ensureAgent("Binding authority Agent", {
    ...CONFIGURATION,
    tools: { builtins: ["read"], manifests: [manifest.assetVersionId] },
    skills: [skill.assetVersionId],
  });
  const session = bootstrap.createSession(agent.agentId, "Binding authority Session");
  const resolved = bootstrap.resolveCurrentConfigurationAssets(agent.agentId);
  bootstrap.close();

  const assets = Object.freeze([
    ...resolved.toolManifests.map((asset, assetOrdinal) => Object.freeze({
      asset_digest: fullSha256DigestFromBare(asset.digest),
      asset_kind: "TOOL_MANIFEST" as const,
      asset_ordinal: assetOrdinal,
      asset_version_id: asset.assetVersionId,
    })),
    ...resolved.skills.map((asset, assetOrdinal) => Object.freeze({
      asset_digest: fullSha256DigestFromBare(asset.digest),
      asset_kind: "SKILL" as const,
      asset_ordinal: assetOrdinal,
      asset_version_id: asset.assetVersionId,
    })),
  ]);
  const member: DeploymentBindingV3ProductMember = Object.freeze({
    agent_id: agent.agentId,
    agent_key: "agent-a",
    assets,
    config_digest: fullSha256DigestFromBare(resolved.configDigest),
    config_version: resolved.configVersion,
    daemon_port: 12_401,
    org_id: resolved.orgId,
    resolved_bundle_digest: fullSha256DigestFromBare(resolved.resolvedBundleDigest),
    session_id: session.sessionId,
    session_key: "session-a",
    slot_id: "slot-a",
    slot_ordinal: 0,
    web_port: 13_401,
  });
  const members = Object.freeze([member]);
  // Test-fixture-only schema assembly. Production creation/publication belongs
  // exclusively to initializeControlPlaneV12; no creation-capable operational
  // opener is exported from sqlite-control-plane.
  const migration = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    migration.exec(
      "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
        "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
        "PRAGMA trusted_schema = OFF;",
    );
    const journal = migration.prepare("PRAGMA journal_mode = WAL").get() as {
      readonly journal_mode: string;
    };
    assert.equal(journal.journal_mode.toLowerCase(), "wal");
    migration.exec("PRAGMA synchronous = FULL;");
    migration.exec(`${PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL};`);
    installDeploymentBindingAuthoritySchemaV12(migration);
    migration.prepare(
      "INSERT INTO platform_authority_state(singleton, deployment_epoch, updated_at_ms) VALUES (1, 1, 0)",
    ).run();
  } finally {
    migration.close();
  }
  return Object.freeze({
    root,
    databasePath,
    document: (configuredImageReference: string) => createDeploymentBindingV3({
      configured_image_reference: configuredImageReference,
      daemon_container_port: 9090,
      document_version: 3,
      fleet_owner: "0123456789abcdef0123456789abcdef",
      full_image_identity: `sha256:${"a".repeat(64)}`,
      immutable_product_set_digest: deploymentBindingV3ProductSetDigest(members),
      product_members: members,
      scope_id: "0123456789abcdef0123456789abcdef",
    }),
  });
}

function attribution(traceId: string) {
  return Object.freeze({ servicePrincipalId: "service-provision", traceId, reason: "test provision" });
}

function expectCode(
  code: DeploymentBindingPublicationAuthorityV12Error["code"],
  operation: () => unknown,
): void {
  assert.throws(operation, (error: unknown) => {
    assert.ok(error instanceof DeploymentBindingPublicationAuthorityV12Error);
    assert.equal(error.code, code);
    return true;
  });
}

function expectInjectedSchemaAssertionFailureAsUnavailable(
  databasePath: string,
  injectedError: Error,
): void {
  const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "prepare");
  assert.ok(descriptor && typeof descriptor.value === "function");
  const originalPrepare = descriptor.value as (
    this: DatabaseSync,
    sql: string,
  ) => ReturnType<DatabaseSync["prepare"]>;
  let injected = false;
  Object.defineProperty(DatabaseSync.prototype, "prepare", {
    ...descriptor,
    value: function patchedPrepare(
      this: DatabaseSync,
      sql: string,
    ): ReturnType<DatabaseSync["prepare"]> {
      if (sql === "PRAGMA table_info(platform_authority_state)") {
        injected = true;
        throw injectedError;
      }
      return Reflect.apply(originalPrepare, this, [sql]) as ReturnType<DatabaseSync["prepare"]>;
    },
  });
  try {
    expectCode("UNAVAILABLE", () => new DeploymentBindingPublicationAuthorityV12(databasePath));
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "prepare", descriptor);
  }
  assert.equal(injected, true, "failure injection must reach the v12 schema assertion");
}

test("publishes once and exact retry preserves first attribution", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  const document = state.document("agent-platform:test-a");
  assert.deepEqual(authority.inspectActivePointer(), NULL_POINTER);
  const published = authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-first"),
  });
  assert.equal(published.outcome, "PUBLISHED");
  assert.deepEqual(authority.inspectActivePointer(), published.activePointer);
  const retried = authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-retry"),
  });
  assert.equal(retried.outcome, "ALREADY_ACTIVE");
  assert.deepEqual(retried.activePointer, published.activePointer);

  const reader = openControlPlaneQueryOnlyDatabase(state.databasePath);
  try {
    const row = reader.prepare(
      `SELECT created_by_service_principal_id, created_trace_id, created_reason,
              created_deployment_epoch, publication_epoch
       FROM fleet_deployment_bindings WHERE binding_id = ?`,
    ).get(document.bindingId) as Record<string, unknown>;
    assert.equal(row.created_by_service_principal_id, "service-provision");
    assert.equal(row.created_trace_id, "trace-first");
    assert.equal(row.created_reason, "test provision");
    assert.equal(row.created_deployment_epoch, 1);
    assert.equal(row.publication_epoch, 1);
  } finally {
    reader.close();
  }
});

test("absent stale pointer rolls back and retained inactive binding cannot reactivate", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  const first = state.document("agent-platform:test-a");
  const second = state.document("agent-platform:test-b");
  const firstResult = authority.publish({
    canonicalEnvelopeBytes: first.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-a"),
  });
  expectCode("DEPLOYMENT_BINDING_POINTER_STALE", () => authority.publish({
    canonicalEnvelopeBytes: second.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-stale"),
  }));
  const afterStale = openControlPlaneQueryOnlyDatabase(state.databasePath);
  try {
    const row = afterStale.prepare(
      `SELECT active_binding_publication_epoch, next_binding_publication_epoch,
              (SELECT count(*) FROM fleet_deployment_bindings) AS binding_count
       FROM platform_authority_state WHERE singleton = 1`,
    ).get() as Record<string, unknown>;
    assert.deepEqual({ ...row }, {
      active_binding_publication_epoch: 1,
      next_binding_publication_epoch: 2,
      binding_count: 1,
    });
  } finally {
    afterStale.close();
  }
  const secondResult = authority.publish({
    canonicalEnvelopeBytes: second.envelopeBytes,
    observedPointer: firstResult.activePointer,
    attribution: attribution("trace-b"),
  });
  assert.equal(secondResult.outcome, "PUBLISHED");
  expectCode("DEPLOYMENT_BINDING_REACTIVATION_FORBIDDEN", () => authority.publish({
    canonicalEnvelopeBytes: first.envelopeBytes,
    observedPointer: secondResult.activePointer,
    attribution: attribution("trace-reactivate"),
  }));

  const reader = openControlPlaneQueryOnlyDatabase(state.databasePath);
  try {
    const count = reader.prepare(
      `SELECT active_binding_publication_epoch, next_binding_publication_epoch,
              (SELECT count(*) FROM fleet_deployment_bindings) AS count
       FROM platform_authority_state WHERE singleton = 1`,
    ).get() as Record<string, unknown>;
    assert.deepEqual({ ...count }, {
      active_binding_publication_epoch: 2,
      next_binding_publication_epoch: 3,
      count: 2,
    });
  } finally {
    reader.close();
  }
});

test("same binding id with different retained scalar is a typed conflict", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const document = state.document("agent-platform:test-a");
  const writer = openControlPlaneWriterDatabase(state.databasePath);
  try {
    writer.prepare(
      `INSERT INTO fleet_deployment_bindings(
         binding_id, scope_id, fleet_owner, document_version, canonical_payload_bytes,
         binding_digest, canonical_envelope_bytes, configured_image_reference,
         full_image_identity, immutable_product_set_digest,
         created_by_service_principal_id, created_trace_id, created_reason,
         created_deployment_epoch, publication_epoch, created_at_ms
       ) VALUES (?, ?, ?, 3, ?, ?, ?, ?, ?, ?, 'seed', 'seed', 'seed', 1, 1, 1)`,
    ).run(
      document.bindingId,
      document.payload.scope_id,
      document.payload.fleet_owner,
      document.payloadBytes,
      document.bindingDigest,
      document.envelopeBytes,
      "different:image-reference",
      document.payload.full_image_identity,
      document.payload.immutable_product_set_digest,
    );
  } finally {
    writer.close();
  }
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  expectCode("DEPLOYMENT_BINDING_ID_CONFLICT", () => authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: authority.inspectActivePointer(),
    attribution: attribution("trace-conflict"),
  }));
});

test("same binding id with different retained canonical bytes is a typed conflict", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const document = state.document("agent-platform:test-a");
  const writer = openControlPlaneWriterDatabase(state.databasePath);
  try {
    writer.prepare(
      `INSERT INTO fleet_deployment_bindings(
         binding_id, scope_id, fleet_owner, document_version, canonical_payload_bytes,
         binding_digest, canonical_envelope_bytes, configured_image_reference,
         full_image_identity, immutable_product_set_digest,
         created_by_service_principal_id, created_trace_id, created_reason,
         created_deployment_epoch, publication_epoch, created_at_ms
       ) VALUES (?, ?, ?, 3, ?, ?, ?, ?, ?, ?, 'seed', 'seed', 'seed', 1, 1, 1)`,
    ).run(
      document.bindingId,
      document.payload.scope_id,
      document.payload.fleet_owner,
      Buffer.from("different canonical payload bytes"),
      document.bindingDigest,
      document.envelopeBytes,
      document.payload.configured_image_reference,
      document.payload.full_image_identity,
      document.payload.immutable_product_set_digest,
    );
  } finally {
    writer.close();
  }
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  expectCode("DEPLOYMENT_BINDING_ID_CONFLICT", () => authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: authority.inspectActivePointer(),
    attribution: attribution("trace-byte-conflict"),
  }));
});

test("current Registry configuration mismatch fails before binding creation", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const document = state.document("agent-platform:test-a");
  const bootstrap = new ExplicitRigProductBootstrap(state.databasePath, { orgId: "org-binding-test" });
  bootstrap.ensureAgent("Binding authority Agent", { ...CONFIGURATION, prompt: "changed after binding construction" });
  bootstrap.close();
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  expectCode("DEPLOYMENT_BINDING_PRODUCT_STALE", () => authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-stale-product"),
  }));
  const reader = openControlPlaneQueryOnlyDatabase(state.databasePath);
  try {
    const count = reader.prepare(
      "SELECT count(*) AS count FROM fleet_deployment_bindings",
    ).get() as { readonly count: number };
    assert.equal(count.count, 0);
  } finally {
    reader.close();
  }
});

test("exact active retry still revalidates current product facts", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const document = state.document("agent-platform:test-a");
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  const published = authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-before-archive"),
  });
  const member = document.payload.product_members[0]!;
  const bootstrap = new ExplicitRigProductBootstrap(state.databasePath, { orgId: "org-binding-test" });
  bootstrap.archiveSession(member.agent_id, member.session_id);
  bootstrap.close();
  expectCode("DEPLOYMENT_BINDING_PRODUCT_STALE", () => authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: published.activePointer,
    attribution: attribution("trace-after-archive"),
  }));
  assert.deepEqual(authority.inspectActivePointer(), published.activePointer);
});

test("archived Session and mismatched product facts fail product revalidation", async (t) => {
  await t.test("archived Session", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const document = state.document("agent-platform:test-a");
    const member = document.payload.product_members[0]!;
    const bootstrap = new ExplicitRigProductBootstrap(state.databasePath, { orgId: "org-binding-test" });
    bootstrap.archiveSession(member.agent_id, member.session_id);
    bootstrap.close();
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    expectCode("DEPLOYMENT_BINDING_PRODUCT_STALE", () => authority.publish({
      canonicalEnvelopeBytes: document.envelopeBytes,
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-archived-session"),
    }));
  });

  await t.test("binding asset digest differs from exact immutable product", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const original = state.document("agent-platform:test-a");
    const originalMember = original.payload.product_members[0]!;
    const assets = originalMember.assets.map((asset, index) => index === 0
      ? Object.freeze({ ...asset, asset_digest: fullSha256DigestFromBare("f".repeat(64)) })
      : asset);
    const members = Object.freeze([Object.freeze({ ...originalMember, assets: Object.freeze(assets) })]);
    const stale = createDeploymentBindingV3({
      ...original.payload,
      immutable_product_set_digest: deploymentBindingV3ProductSetDigest(members),
      product_members: members,
    });
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    expectCode("DEPLOYMENT_BINDING_PRODUCT_STALE", () => authority.publish({
      canonicalEnvelopeBytes: stale.envelopeBytes,
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-binding-asset-stale"),
    }));
  });

  await t.test("post-startup same-uid Registry tamper is operational corruption", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const document = state.document("agent-platform:test-a");
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    const writer = openControlPlaneWriterDatabase(state.databasePath);
    try {
      writer.exec("PRAGMA foreign_keys = OFF; DROP TRIGGER platform_agent_config_asset_refs_no_update;");
      writer.prepare(
        `UPDATE platform_agent_config_asset_refs SET asset_digest = ?
         WHERE org_id = ? AND agent_id = ? AND config_version = ?
           AND asset_kind = 'TOOL_MANIFEST' AND asset_ordinal = 0`,
      ).run(
        "f".repeat(64),
        document.payload.product_members[0]!.org_id,
        document.payload.product_members[0]!.agent_id,
        document.payload.product_members[0]!.config_version,
      );
    } finally {
      writer.close();
    }
    // This probe deliberately crosses the documented same-uid startup trust
    // boundary after exact schema assertion; the missing trigger also makes the
    // stored Registry fingerprint stale. It proves fail-closed classification,
    // not that runtime schema tamper is an ordinary product race.
    expectCode("UNAVAILABLE", () => authority.publish({
      canonicalEnvelopeBytes: document.envelopeBytes,
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-asset-stale"),
    }));
  });

  await t.test("retained Skill file ordinal swap is operational corruption", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const document = state.document("agent-platform:test-a");
    const member = document.payload.product_members[0]!;
    const skillId = member.assets.find((asset) => asset.asset_kind === "SKILL")!.asset_version_id;
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    const writer = openControlPlaneWriterDatabase(state.databasePath);
    try {
      writer.exec("DROP TRIGGER platform_skill_version_files_no_update;");
      const move = writer.prepare(
        `UPDATE platform_skill_version_files SET file_ordinal = ?
         WHERE org_id = ? AND agent_id = ? AND asset_version_id = ? AND file_ordinal = ?`,
      );
      move.run(99, member.org_id, member.agent_id, skillId, 0);
      move.run(0, member.org_id, member.agent_id, skillId, 1);
      move.run(1, member.org_id, member.agent_id, skillId, 99);
    } finally {
      writer.close();
    }
    expectCode("UNAVAILABLE", () => authority.publish({
      canonicalEnvelopeBytes: document.envelopeBytes,
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-skill-ordinal-corrupt"),
    }));
  });
});

test("strict writer transaction rolls back body and deferred COMMIT failures", async (t) => {
  await t.test("body failure", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    const writer = openControlPlaneWriterDatabase(state.databasePath);
    try {
      writer.exec(`
        CREATE TRIGGER test_binding_body_abort
        BEFORE INSERT ON fleet_deployment_bindings
        BEGIN SELECT RAISE(ABORT, 'injected body failure'); END;
      `);
    } finally {
      writer.close();
    }
    expectCode("UNAVAILABLE", () => authority.publish({
      canonicalEnvelopeBytes: state.document("agent-platform:test-a").envelopeBytes,
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-body-failure"),
    }));
    assert.deepEqual(authority.inspectActivePointer(), NULL_POINTER);
  });

  await t.test("deferred COMMIT failure", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    const writer = openControlPlaneWriterDatabase(state.databasePath);
    try {
      writer.exec(`
        CREATE TABLE test_binding_commit_parent(id INTEGER PRIMARY KEY) STRICT;
        CREATE TABLE test_binding_commit_child(
          id INTEGER PRIMARY KEY,
          parent_id INTEGER NOT NULL,
          FOREIGN KEY(parent_id) REFERENCES test_binding_commit_parent(id)
            DEFERRABLE INITIALLY DEFERRED
        ) STRICT;
        CREATE TRIGGER test_binding_commit_failure
        AFTER INSERT ON fleet_deployment_bindings
        BEGIN INSERT INTO test_binding_commit_child(id, parent_id) VALUES (1, 999); END;
      `);
    } finally {
      writer.close();
    }
    expectCode("UNAVAILABLE", () => authority.publish({
      canonicalEnvelopeBytes: state.document("agent-platform:test-a").envelopeBytes,
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-commit-failure"),
    }));
    assert.deepEqual(authority.inspectActivePointer(), NULL_POINTER);
    const reader = openControlPlaneQueryOnlyDatabase(state.databasePath);
    try {
      assert.equal(
        (reader.prepare("SELECT count(*) AS count FROM test_binding_commit_child").get() as { count: number }).count,
        0,
      );
    } finally {
      reader.close();
    }
  });

  await t.test("rollback failure permanently poisons the authority", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
    t.after(() => authority.close());
    const writer = openControlPlaneWriterDatabase(state.databasePath);
    try {
      writer.exec(`
        CREATE TRIGGER test_binding_rollback_abort
        BEFORE INSERT ON fleet_deployment_bindings
        BEGIN SELECT RAISE(ABORT, 'injected rollback path'); END;
      `);
    } finally {
      writer.close();
    }

    const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "exec");
    assert.ok(descriptor && typeof descriptor.value === "function");
    const originalExec = descriptor.value as (this: DatabaseSync, sql: string) => void;
    Object.defineProperty(DatabaseSync.prototype, "exec", {
      ...descriptor,
      value: function patchedExec(this: DatabaseSync, sql: string): void {
        if (sql === "ROLLBACK") throw new Error("injected rollback failure");
        return Reflect.apply(originalExec, this, [sql]) as void;
      },
    });
    try {
      expectCode("UNAVAILABLE", () => authority.publish({
        canonicalEnvelopeBytes: state.document("agent-platform:test-a").envelopeBytes,
        observedPointer: NULL_POINTER,
        attribution: attribution("trace-rollback-failure"),
      }));
    } finally {
      Object.defineProperty(DatabaseSync.prototype, "exec", descriptor);
    }
    expectCode("UNAVAILABLE", () => authority.inspectActivePointer());
  });
});

test("stored active pointer triple corruption fails closed as UNAVAILABLE", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  const document = state.document("agent-platform:test-a");
  authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-before-pointer-corrupt"),
  });
  const writer = openControlPlaneWriterDatabase(state.databasePath);
  try {
    writer.exec("PRAGMA foreign_keys = OFF; DROP TRIGGER platform_active_binding_publication_monotonic;");
    const differentSuffix = document.bindingDigest === `sha256:${"a".repeat(64)}`
      ? "b".repeat(64)
      : "a".repeat(64);
    writer.prepare(
      "UPDATE platform_authority_state SET active_binding_digest = ? WHERE singleton = 1",
    ).run(`sha256:${differentSuffix}`);
  } finally {
    writer.close();
  }
  expectCode("UNAVAILABLE", () => authority.inspectActivePointer());
});

test("stored publication-counter corruption fails closed as UNAVAILABLE", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  const document = state.document("agent-platform:test-a");
  authority.publish({
    canonicalEnvelopeBytes: document.envelopeBytes,
    observedPointer: NULL_POINTER,
    attribution: attribution("trace-before-counter-corrupt"),
  });
  const writer = openControlPlaneWriterDatabase(state.databasePath);
  try {
    writer.exec("DROP TRIGGER platform_active_binding_publication_monotonic;");
    writer.prepare(
      "UPDATE platform_authority_state SET next_binding_publication_epoch = 3 WHERE singleton = 1",
    ).run();
  } finally {
    writer.close();
  }
  expectCode("UNAVAILABLE", () => authority.inspectActivePointer());
});

test("malformed v3 envelope errors propagate without authority reclassification", async (t) => {
  const state = await fixture();
  t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
  const authority = new DeploymentBindingPublicationAuthorityV12(state.databasePath);
  t.after(() => authority.close());
  assert.throws(
    () => authority.publish({
      canonicalEnvelopeBytes: Buffer.from("{}"),
      observedPointer: NULL_POINTER,
      attribution: attribution("trace-malformed-v3"),
    }),
    (error: unknown) => {
      assert.ok(error instanceof DeploymentBindingV3Error);
      assert.equal(error.code, "INVALID_DEPLOYMENT_BINDING");
      return true;
    },
  );
});

test("startup rejects missing Registry, missing v12 authority, and altered Registry fingerprint", async (t) => {
  await t.test("missing Registry", async (t) => {
    const root = await fs.mkdtemp(nodePath.join(os.tmpdir(), "binding-authority-no-registry-"));
    t.after(async () => fs.rm(root, { recursive: true, force: true }));
    expectCode("REGISTRY_NOT_INITIALIZED", () => new DeploymentBindingPublicationAuthorityV12(
      nodePath.join(root, "authority.sqlite"),
    ));
  });

  await t.test("missing v12 authority", async (t) => {
    const root = await fs.mkdtemp(nodePath.join(os.tmpdir(), "binding-authority-no-v12-"));
    t.after(async () => fs.rm(root, { recursive: true, force: true }));
    const databasePath = nodePath.join(root, "authority.sqlite");
    const bootstrap = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-no-v12" });
    bootstrap.close();
    expectCode("UNSUPPORTED_SCHEMA", () => new DeploymentBindingPublicationAuthorityV12(databasePath));
  });

  await t.test("schema assertion SQLITE_BUSY is operational unavailability", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    expectInjectedSchemaAssertionFailureAsUnavailable(
      state.databasePath,
      Object.assign(new Error("injected database is busy"), { code: "SQLITE_BUSY" }),
    );
  });

  await t.test("schema assertion native SQLITE_IOERR is operational unavailability", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    expectInjectedSchemaAssertionFailureAsUnavailable(
      state.databasePath,
      Object.assign(new Error("injected disk I/O error"), {
        code: "ERR_SQLITE_ERROR",
        errcode: 10,
        errstr: "disk I/O error",
      }),
    );
  });

  await t.test("schema assertion control-plane failure is operational unavailability", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    expectInjectedSchemaAssertionFailureAsUnavailable(
      state.databasePath,
      new SqliteControlPlaneError("UNAVAILABLE", "injected control-plane I/O failure"),
    );
  });

  await t.test("altered Registry fingerprint", async (t) => {
    const state = await fixture();
    t.after(async () => fs.rm(state.root, { recursive: true, force: true }));
    const writer = openControlPlaneWriterDatabase(state.databasePath);
    try {
      writer.exec("DROP TRIGGER platform_registry_settings_no_update;");
      writer.prepare(
        `UPDATE platform_registry_settings SET setting_value = ?
         WHERE setting_key = 'registry_schema_fingerprint'`,
      ).run("0".repeat(64));
    } finally {
      writer.close();
    }
    expectCode("UNSUPPORTED_SCHEMA", () => new DeploymentBindingPublicationAuthorityV12(state.databasePath));
  });
});
