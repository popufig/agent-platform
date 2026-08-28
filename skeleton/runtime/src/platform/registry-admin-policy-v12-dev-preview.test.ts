import assert from "node:assert/strict";
import {
  chmodSync,
  lstatSync,
  mkdtempSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  RegistryAdminPolicyV12DevPreviewError,
  startRegistryAdminPolicyV12DevPreview,
  type RegistryAdminPolicyV12DevPreview,
} from "./registry-admin-policy-v12-dev-preview.ts";
import type {
  RegistryCreateAgentInputV12,
  RegistryCreateWebConversationInputV12,
  RegistryLivePageInputV12,
} from "./registry-admin-policy-v12.ts";

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(result);
}

function mode(path: string): number {
  return lstatSync(path).mode & 0o7777;
}

function errorCode(error: unknown): unknown {
  return typeof error === "object" && error !== null && "code" in error
    ? error.code
    : undefined;
}

function openInspectionDatabase(databasePath: string): DatabaseSync {
  return new DatabaseSync(databasePath, {
    readOnly: true,
    readBigInts: true,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
}

test("DEV PREVIEW publishes only the fresh markerless v12 graph and drives real Registry writers", async () => {
  const parent = mkdtempSync(join(tmpdir(), "registry-v12-dev-preview-"));
  chmodSync(parent, 0o700);
  const stateRoot = join(parent, "state");
  const startedAtMs = Date.now();
  let preview: RegistryAdminPolicyV12DevPreview | null = null;
  try {
    preview = startRegistryAdminPolicyV12DevPreview({ stateRoot });
    assert.equal(preview.mode, "DEV_PREVIEW");
    assert.equal(preview.context.dataClassification, "SYNTHETIC_DISPOSABLE");
    assert.equal(preview.context.orgId, "org-dev-preview");
    assert.equal(preview.context.applicationId, "application-dev-preview");
    assert.equal(preview.context.issuer, "https://identity.dev-preview.invalid");
    assert.equal(preview.context.roleSubjectId, "role-registry-preview-root");
    assert.equal(preview.request.orgId, preview.context.orgId);
    assert.equal(preview.request.providerIssuer, preview.context.issuer);
    assert.equal(preview.request.expiresAtMs, preview.expiresAtMs);
    assert.ok(preview.expiresAtMs > BigInt(startedAtMs));
    assert.ok(preview.expiresAtMs <= BigInt(startedAtMs + 900_500));

    assert.equal(mode(stateRoot), 0o700);
    assert.equal(mode(dirname(preview.databasePath)), 0o700);
    assert.equal(mode(preview.databasePath), 0o600);
    assert.equal(lstatSync(preview.databasePath).nlink, 1);

    const inspection = openInspectionDatabase(preview.databasePath);
    try {
      const explicit = inspection.prepare(
        "SELECT COUNT(*) AS count FROM main.sqlite_schema WHERE sql IS NOT NULL",
      ).get();
      const implicit = inspection.prepare(
        "SELECT COUNT(*) AS count FROM main.sqlite_schema WHERE sql IS NULL",
      ).get();
      const markers = inspection.prepare(
        "SELECT COUNT(*) AS count FROM main.platform_schema_migrations",
      ).get();
      assert.equal(explicit!.count, 142n);
      assert.equal(implicit!.count, 47n);
      assert.equal(markers!.count, 0n);

      const actions = inspection.prepare(
        `SELECT action
           FROM main.platform_org_admin_action_grants
          ORDER BY action COLLATE BINARY`,
      ).all().map((row) => row.action);
      assert.deepEqual(actions, [
        "ADMIN_AGENT_LIST",
        "ADMIN_AGENT_READ",
        "AGENT_ADMIN_GRANT_MANAGE",
        "AGENT_CREATE",
        "CONVERSATION_MANAGE",
        "ORG_ADMIN_GRANT_MANAGE",
      ]);
      const auth = inspection.prepare(
        `SELECT expires_at_ms, group_subject_count, role_subject_count
           FROM main.web_auth_sessions`,
      ).get();
      assert.equal(auth!.expires_at_ms, preview.expiresAtMs);
      assert.equal(auth!.group_subject_count, 0n);
      assert.equal(auth!.role_subject_count, 1n);
      assert.deepEqual(inspection.prepare("PRAGMA main.foreign_key_check").all(), []);
    } finally {
      inspection.close();
    }

    const pageInput = exactRecord<RegistryLivePageInputV12>([
      ["pageSize", null],
      ["cursor", null],
    ]);
    assert.deepEqual(
      preview.runtime.registryReader.listAdminAgentsPage(
        preview.request,
        pageInput,
      ).items,
      [],
    );

    const createAgent = exactRecord<RegistryCreateAgentInputV12>([
      ["displayName", "Synthetic Preview Agent"],
    ]);
    const preparedAgent = preview.runtime.registryWriter.prepareCreateAgent(
      preview.request,
      preview.service,
      createAgent,
    );
    const agent = preview.runtime.registryWriter.commitCreateAgent(
      preview.request,
      preview.service,
      createAgent,
      preparedAgent.operationHandle,
    );
    assert.equal(agent.kind, "CREATED");

    const createConversation = exactRecord<RegistryCreateWebConversationInputV12>([]);
    const preparedConversation =
      preview.runtime.registryWriter.prepareCreateWebConversation(
        preview.request,
        preview.service,
        createConversation,
      );
    const conversation = preview.runtime.registryWriter.commitCreateWebConversation(
      preview.request,
      preview.service,
      createConversation,
      preparedConversation.operationHandle,
    );
    assert.equal(conversation.kind, "CREATED");
    assert.equal(conversation.orgId, preview.context.orgId);
    assert.equal(conversation.applicationId, preview.context.applicationId);

    const page = preview.runtime.registryReader.listAdminAgentsPage(
      preview.request,
      pageInput,
    );
    assert.deepEqual(page.items.map((item) => item.agentId), [agent.agentId]);

    const foreignRequest = Object.freeze({ ...preview.request });
    assert.throws(
      () => preview!.runtime.registryReader.listAdminAgentsPage(
        foreignRequest,
        pageInput,
      ),
      (error) => errorCode(error) === "UNAUTHENTICATED",
    );
    const foreignService = Object.freeze({ ...preview.service });
    assert.throws(
      () => preview!.runtime.registryWriter.prepareCreateAgent(
        preview!.request,
        foreignService,
        createAgent,
      ),
      (error) => errorCode(error) === "UNAUTHENTICATED",
    );

    await preview.shutdown();
    await preview.shutdown();
    assert.equal(mode(preview.databasePath), 0o600);
  } finally {
    if (preview !== null) await preview.shutdown().catch(() => undefined);
    rmSync(parent, { recursive: true, force: true });
  }
});

test("DEV PREVIEW creates a distinct disposable database for every start", async () => {
  const parent = mkdtempSync(join(tmpdir(), "registry-v12-dev-preview-fresh-"));
  chmodSync(parent, 0o700);
  const stateRoot = join(parent, "state");
  const first = startRegistryAdminPolicyV12DevPreview({ stateRoot });
  const second = startRegistryAdminPolicyV12DevPreview({ stateRoot });
  try {
    assert.notEqual(first.databasePath, second.databasePath);
    assert.equal(dirname(first.databasePath) === dirname(second.databasePath), false);
    assert.equal(readdirSync(stateRoot).length, 2);

    const input = exactRecord<RegistryCreateAgentInputV12>([
      ["displayName", "First Isolated Agent"],
    ]);
    const prepared = first.runtime.registryWriter.prepareCreateAgent(
      first.request,
      first.service,
      input,
    );
    first.runtime.registryWriter.commitCreateAgent(
      first.request,
      first.service,
      input,
      prepared.operationHandle,
    );

    const pageInput = exactRecord<RegistryLivePageInputV12>([
      ["pageSize", null],
      ["cursor", null],
    ]);
    assert.equal(
      first.runtime.registryReader.listAdminAgentsPage(first.request, pageInput)
        .items.length,
      1,
    );
    assert.equal(
      second.runtime.registryReader.listAdminAgentsPage(second.request, pageInput)
        .items.length,
      0,
    );
  } finally {
    await Promise.allSettled([first.shutdown(), second.shutdown()]);
    rmSync(parent, { recursive: true, force: true });
  }
});

test("DEV PREVIEW rejects an existing insecure state root without repairing it", () => {
  const parent = mkdtempSync(join(tmpdir(), "registry-v12-dev-preview-insecure-"));
  chmodSync(parent, 0o700);
  const stateRoot = join(parent, "state");
  mkdirSync(stateRoot, { mode: 0o755 });
  chmodSync(stateRoot, 0o755);
  try {
    assert.throws(
      () => startRegistryAdminPolicyV12DevPreview({ stateRoot }),
      (error) =>
        error instanceof RegistryAdminPolicyV12DevPreviewError &&
        /mode 0700/.test(error.message),
    );
    assert.equal(mode(stateRoot), 0o755);
    assert.deepEqual(readdirSync(stateRoot), []);
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
