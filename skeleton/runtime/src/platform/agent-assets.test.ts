import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { prepareExistingRegistryTestDatabase } from "./registry-test-support.ts";
import {
  RegistryError,
  assertPlatformRegistrySchema,
  openPlatformAdministrationControlPlane,
  openPlatformRuntimeControlPlane,
  openPlatformWebIdentityCallbackControlPlane,
  openPlatformWebControlPlane,
  type AgentRecord,
  type OpenPlatformAdministrationControlPlane,
  type OpenPlatformWebControlPlane,
  type OperationAttribution,
  type SkillVersionRecord,
  type WebAuthCredential,
} from "./registry.ts";
import { createVerifiedWebIdentityPair } from "./verified-web-identity.ts";
import { createVerifiedWebInteractionPair } from "./verified-web-interaction.ts";

const IDENTITY_KEY = Buffer.alloc(32, 0x31);
const ADMINISTRATION_SECRET = Buffer.alloc(32, 0x42);
const INTERACTION_PAIR = createVerifiedWebInteractionPair({
  verify(evidence: { readonly applicationId: string; readonly conversationId: string }) {
    return evidence;
  },
});

interface OrgAuthority {
  readonly handle: OpenPlatformAdministrationControlPlane;
  readonly operator: OperationAttribution;
  readonly actorId: string;
  readonly credential: WebAuthCredential;
}

interface Fixture {
  readonly directory: string;
  readonly databasePath: string;
  readonly webHandle: OpenPlatformWebControlPlane;
  readonly authorities: OrgAuthority[];
  close(): void;
}

function expectCode(code: RegistryError["code"]): (error: unknown) => boolean {
  return (error) => error instanceof RegistryError && error.code === code;
}

function toolManifest(name = "count_lines") {
  return {
    name,
    label: "CountLines",
    description: "Count lines in a file.",
    parameters: {
      type: "object",
      properties: { path: { type: "string", description: "File path" } },
      required: ["path"],
    },
    run: { exec: { argv: ["wc", "-l", "{{path}}"], timeout: 30 } },
  };
}

function skillFiles(
  name = "line-helper",
  allowedTools = "read count_lines",
): Array<{ path: string; mode: 0o444 | 0o555; content: Uint8Array }> {
  return [
    {
      path: "SKILL.md",
      mode: 0o444,
      content: Buffer.from(
        `---\nname: ${name}\ndescription: Help inspect line-oriented files.\nallowed-tools: ${allowedTools}\n---\nUse the approved tools.\n`,
      ),
    },
    {
      path: "scripts/helper.sh",
      mode: 0o555,
      content: Buffer.from("#!/bin/sh\nexec wc -l -- \"$1\"\n"),
    },
  ];
}

function treeSkillFiles(
  name: string,
  directoryDepths: readonly number[],
): ReturnType<typeof skillFiles> {
  return [
    {
      path: "SKILL.md",
      mode: 0o444,
      content: Buffer.from(`---\nname: ${name}\ndescription: Bounded tree fixture.\n---\nbody\n`),
    },
    ...directoryDepths.map((depth, branch) => ({
      path: [
        ...Array.from({ length: depth }, (_, index) => index === 0 ? `b${branch}` : `d${index}`),
        "file.txt",
      ].join("/"),
      mode: 0o444 as const,
      content: Buffer.alloc(0),
    })),
  ];
}

function wideSkillFiles(name: string): ReturnType<typeof skillFiles> {
  return [
    {
      path: "SKILL.md",
      mode: 0o444,
      content: Buffer.from(`---\nname: ${name}\ndescription: Wide tree fixture.\n---\nbody\n`),
    },
    ...Array.from({ length: 1_023 }, (_, index) => ({
      path: `f${index.toString().padStart(4, "0")}.txt`,
      mode: 0o444 as const,
      content: Buffer.alloc(0),
    })),
  ];
}

function alphaConfiguration(
  manifests: readonly string[],
  skills: readonly string[],
  builtins: readonly ("read" | "write" | "bash")[] = ["read"],
) {
  return {
    prompt: "Use only the pinned Alpha assets.",
    tools: { builtins, manifests },
    skills,
    policy: {
      tenantNetworkEgress: "none",
      credentialProjection: "none",
      privilegedExternalEffects: "none",
      agentInvocation: "none",
    },
  };
}

function createFixture(): Fixture {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-assets-"));
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  prepareExistingRegistryTestDatabase(databasePath);
  const bootstrap = openPlatformAdministrationControlPlane(databasePath, {
    identitySubjectHmacKey: IDENTITY_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId: "org_bootstrap",
    serviceId: "asset-bootstrap",
  });
  bootstrap.close();
  const webHandle = openPlatformWebControlPlane(databasePath, {
    interactionAcceptor: INTERACTION_PAIR.acceptor,
  });
  const authorities: OrgAuthority[] = [];
  let closed = false;
  return {
    directory,
    databasePath,
    webHandle,
    authorities,
    close() {
      if (closed) return;
      closed = true;
      for (const authority of authorities) authority.handle.close();
      webHandle.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

async function createAuthority(
  fixture: Fixture,
  orgId: string,
  serviceId: string,
): Promise<OrgAuthority> {
  const handle = openPlatformAdministrationControlPlane(fixture.databasePath, {
    identitySubjectHmacKey: IDENTITY_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId,
    serviceId,
  });
  const operator = { orgId, actorId: serviceId, traceId: `trace-${serviceId}` };
  const now = Date.now();
  const identityPair = createVerifiedWebIdentityPair(
    {
      async verify() {
        return {
          issuer: `https://identity.${orgId}.internal`,
          subject: crypto.randomUUID(),
          providerIssuedAtMs: now,
          providerExpiresAtMs: now + 120_000,
        };
      },
    },
    { maxIdentityTtlMs: 60_000, clock: () => now },
  );
  const identity = await identityPair.issuer.verify(undefined);
  const identityCallback = openPlatformWebIdentityCallbackControlPlane(fixture.databasePath, {
    identityAcceptor: identityPair.acceptor,
    identitySubjectHmacKey: IDENTITY_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId,
    serviceId,
  });
  let actor;
  let issued;
  try {
    actor = identityCallback.identityCallback.provisionActorIdentity(operator, identity);
    issued = identityCallback.identityCallback.issueWebAuthSession(operator, identity);
  } finally {
    identityCallback.close();
  }
  handle.administration.setOrganizationAgentCreateGrant(operator, {
    subject: { kind: "ACTOR", id: actor.actorId },
    granted: true,
    expectedRowVersion: 0,
  });
  const authority = Object.freeze({
    handle,
    operator,
    actorId: actor.actorId,
    credential: issued.credential,
  });
  fixture.authorities.push(authority);
  return authority;
}

function createAgent(
  fixture: Fixture,
  authority: OrgAuthority,
  displayName: string,
): AgentRecord {
  const agent = fixture.webHandle.web.createAgent(authority.credential, { displayName }).value;
  authority.handle.administration.setAgentAdministrationGrant(authority.operator, {
    agentId: agent.agentId,
    action: "CONFIG_PUBLISH",
    subject: { kind: "ACTOR", id: authority.actorId },
    granted: true,
    expectedRowVersion: 0,
  });
  return agent;
}

function counts(databasePath: string): Record<string, number> {
  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const count = (table: string): number => {
      const row = database.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as { count: number };
      return row.count;
    };
    return {
      assertions: count("platform_actor_assertions"),
      configurations: count("platform_agent_config_versions"),
      refs: count("platform_agent_config_asset_refs"),
      audits: count("platform_audit_events"),
    };
  } finally {
    database.close();
  }
}

test("identical asset publication is idempotent by Agent, kind, and digest", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_asset_idempotency", "asset-idempotency-service");
    const agent = createAgent(fixture, authority, "Idempotent Asset Agent");
    const firstManifest = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      toolManifest(),
    );
    const secondManifest = authority.handle.administration.publishToolManifestVersion(
      { ...authority.operator, traceId: "asset-manifest-retry" },
      agent.agentId,
      toolManifest(),
    );
    const firstSkill = authority.handle.administration.publishSkillVersion(
      authority.operator,
      agent.agentId,
      skillFiles(),
    );
    const secondSkill = authority.handle.administration.publishSkillVersion(
      { ...authority.operator, traceId: "asset-skill-retry" },
      agent.agentId,
      skillFiles(),
    );
    assert.equal(secondManifest.assetVersionId, firstManifest.assetVersionId);
    assert.equal(secondSkill.assetVersionId, firstSkill.assetVersionId);

    const database = new DatabaseSync(fixture.databasePath, { readOnly: true });
    try {
      const assets = database.prepare(
        "SELECT COUNT(*) AS count FROM platform_agent_asset_versions WHERE org_id = ? AND agent_id = ?",
      ).get(authority.operator.orgId, agent.agentId) as { count: number };
      const audits = database.prepare(
        `SELECT COUNT(*) AS count FROM platform_administration_audit_events
         WHERE org_id = ? AND action IN ('TOOL_MANIFEST_VERSION_PUBLISHED', 'SKILL_VERSION_PUBLISHED')`,
      ).get(authority.operator.orgId) as { count: number };
      assert.equal(assets.count, 2);
      assert.equal(audits.count, 2, "content retries do not append false publication audit events");
    } finally {
      database.close();
    }
  } finally {
    fixture.close();
  }
});

test("immutable Tool and Skill versions pin one exact configuration across restart", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_assets", "asset-service");
    const agent = createAgent(fixture, authority, "Asset Agent");
    const manifest = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      toolManifest(),
    );
    const sourceFiles = skillFiles();
    const skill = authority.handle.administration.publishSkillVersion(
      authority.operator,
      agent.agentId,
      sourceFiles,
    );
    sourceFiles[0]!.content[0] = 0x78;
    assert.equal(skill.name, "line-helper");
    assert.deepEqual(skill.allowedTools, ["read", "count_lines"]);

    const published = fixture.webHandle.web.publishConfiguration(authority.credential, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration([manifest.assetVersionId], [skill.assetVersionId]),
    }).value;
    assert.deepEqual(published.configuration.tools.manifests, [manifest.assetVersionId]);
    assert.deepEqual(published.configuration.skills, [skill.assetVersionId]);
    const runtime = openPlatformRuntimeControlPlane(fixture.databasePath, {
      orgId: authority.operator.orgId,
    });
    try {
      const resolved = runtime.runtime.resolveConfigurationAssets(
        agent.agentId,
        published.configVersion,
        published.digest,
      );
      assert.equal(resolved.configurationRecord.digest, published.digest);
      assert.deepEqual(resolved.toolManifests.map((asset) => asset.assetVersionId), [manifest.assetVersionId]);
      assert.deepEqual(resolved.skills.map((asset) => asset.assetVersionId), [skill.assetVersionId]);
      assert.match(resolved.resolvedBundleDigest, /^[a-f0-9]{64}$/);
      assert.equal("publishSkillVersion" in runtime.runtime, false);
      assert.equal("getAgent" in runtime.runtime, false);
      assert.throws(
        () => runtime.runtime.resolveConfigurationAssets(
          agent.agentId,
          published.configVersion,
          "0".repeat(64),
        ),
        expectCode("REVISION_CONFLICT"),
      );
    } finally {
      runtime.close();
    }

    const spareManifest = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      toolManifest("spare_tool"),
    );
    const raw = new DatabaseSync(fixture.databasePath);
    try {
      assert.throws(
        () => raw.prepare(
          `UPDATE platform_tool_manifest_version_content SET manifest_json = '{}'
           WHERE asset_version_id = ?`,
        ).run(manifest.assetVersionId),
        /immutable/i,
      );
      assert.throws(
        () => raw.prepare(
          `DELETE FROM platform_skill_version_files WHERE asset_version_id = ?`,
        ).run(skill.assetVersionId),
        /immutable/i,
      );
      assert.throws(
        () => raw.prepare(
          `INSERT INTO platform_skill_version_files
             (org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
              file_path, file_mode, file_content, file_byte_size)
           VALUES (?, ?, ?, 'SKILL', 99, 'late.txt', 292, x'00', 1)`,
        ).run(authority.operator.orgId, agent.agentId, skill.assetVersionId),
        /immutable/i,
      );
      assert.throws(
        () => raw.prepare(
          `INSERT INTO platform_agent_config_asset_refs
             (org_id, agent_id, config_version, asset_kind, asset_ordinal,
              asset_version_id, asset_digest)
           VALUES (?, ?, ?, 'TOOL_MANIFEST', 99, ?, ?)`,
        ).run(
          authority.operator.orgId,
          agent.agentId,
          published.configVersion,
          spareManifest.assetVersionId,
          spareManifest.digest,
        ),
        /immutable/i,
      );
    } finally {
      raw.close();
    }

    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
    const reopened = openPlatformAdministrationControlPlane(fixture.databasePath, {
      identitySubjectHmacKey: IDENTITY_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: authority.operator.orgId,
      serviceId: authority.operator.actorId,
    });
    try {
      assert.deepEqual(
        reopened.administration.getConfiguration(authority.operator.orgId, agent.agentId, 1),
        published,
      );
      assert.deepEqual(
        reopened.administration.getToolManifestVersion(
          authority.operator.orgId,
          agent.agentId,
          manifest.assetVersionId,
        ),
        manifest,
      );
      const restoredSkill = reopened.administration.getSkillVersion(
        authority.operator.orgId,
        agent.agentId,
        skill.assetVersionId,
      );
      assert.equal(new TextDecoder().decode(restoredSkill.files[0]!.content).startsWith("---"), true);
      restoredSkill.files[0]!.content[0] = 0x78;
      assert.equal(
        new TextDecoder().decode(reopened.administration.getSkillVersion(
          authority.operator.orgId,
          agent.agentId,
          skill.assetVersionId,
        ).files[0]!.content).startsWith("---"),
        true,
      );
    } finally {
      reopened.close();
    }
  } finally {
    fixture.close();
  }
});

test("missing, wrong-kind, cross-Agent, and cross-organization asset refs fail atomically", async () => {
  const fixture = createFixture();
  try {
    const leftAuthority = await createAuthority(fixture, "org_left", "left-service");
    const left = createAgent(fixture, leftAuthority, "Left Agent");
    const sibling = createAgent(fixture, leftAuthority, "Sibling Agent");
    const siblingManifest = leftAuthority.handle.administration.publishToolManifestVersion(
      leftAuthority.operator,
      sibling.agentId,
      toolManifest(),
    );
    const siblingSkill = leftAuthority.handle.administration.publishSkillVersion(
      leftAuthority.operator,
      sibling.agentId,
      skillFiles(),
    );
    const otherAuthority = await createAuthority(fixture, "org_other", "other-service");
    const other = createAgent(fixture, otherAuthority, "Other Agent");
    const otherManifest = otherAuthority.handle.administration.publishToolManifestVersion(
      otherAuthority.operator,
      other.agentId,
      toolManifest("other_tool"),
    );

    const before = counts(fixture.databasePath);
    const attempt = (configuration: unknown, code: RegistryError["code"]): void => {
      assert.throws(
        () => fixture.webHandle.web.publishConfiguration(leftAuthority.credential, left.agentId, {
          expectedAgentRowVersion: left.rowVersion,
          schemaVersion: 1,
          configuration,
        }),
        expectCode(code),
      );
      assert.deepEqual(counts(fixture.databasePath), before);
      assert.equal(
        leftAuthority.handle.administration.getAgent(leftAuthority.operator.orgId, left.agentId).rowVersion,
        left.rowVersion,
      );
    };

    attempt(alphaConfiguration([`tmv_${"Z".repeat(22)}`], []), "NOT_FOUND");
    attempt(alphaConfiguration([siblingManifest.assetVersionId], []), "NOT_FOUND");
    attempt(alphaConfiguration([], [siblingSkill.assetVersionId]), "NOT_FOUND");
    attempt(alphaConfiguration([otherManifest.assetVersionId], []), "NOT_FOUND");
    attempt(alphaConfiguration([siblingSkill.assetVersionId], []), "INVALID_ARGUMENT");
  } finally {
    fixture.close();
  }
});

test("Skill publication rejects loader shrinkage, unsafe trees, and invalid authority metadata", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_skill_validation", "skill-service");
    const agent = createAgent(fixture, authority, "Skill Validation Agent");
    const publish = (files: ReturnType<typeof skillFiles>): void => {
      assert.throws(
        () => authority.handle.administration.publishSkillVersion(authority.operator, agent.agentId, files),
        expectCode("INVALID_ARGUMENT"),
      );
    };

    publish([{ path: "SKILL.md", mode: 0o444, content: Buffer.from("no frontmatter") }]);
    publish([
      {
        path: "SKILL.md",
        mode: 0o444,
        content: Buffer.from("---\nname: &n aliased\ndescription: *n\n---\nbody\n"),
      },
    ]);
    publish([
      ...skillFiles(),
      { path: ".gitignore", mode: 0o444, content: Buffer.from("SKILL.md\n") },
    ]);
    publish([
      ...skillFiles(),
      { path: "a", mode: 0o444, content: Buffer.from("file") },
      { path: "a-foo", mode: 0o444, content: Buffer.from("file") },
      { path: "a/b", mode: 0o444, content: Buffer.from("file") },
    ]);
    publish([
      ...skillFiles(),
      { path: `${"x".repeat(256)}.txt`, mode: 0o444, content: Buffer.from("file") },
    ]);
    publish([
      {
        path: "SKILL.md",
        mode: 0o444,
        content: Buffer.from("---\nname: extra\ndescription: test\ncredential: secret\n---\nbody\n"),
      },
    ]);
    publish(skillFiles("node_modules", "read"));
    publish([
      {
        path: "SKILL.md",
        mode: 0o444,
        content: Buffer.from("---\nname: empty-authority\ndescription: test\nallowed-tools: ''\n---\nbody\n"),
      },
    ]);
    publish(treeSkillFiles("too-deep", [32]));
    const exactDirectoryCap = authority.handle.administration.publishSkillVersion(
      authority.operator,
      agent.agentId,
      treeSkillFiles("exact-directory-cap", [...Array(66).fill(31), 1]),
    );
    assert.equal(exactDirectoryCap.fileCount, 68);
    publish(treeSkillFiles("too-many-directories", [...Array(66).fill(31), 2]));
  } finally {
    fixture.close();
  }
});

test("resolved configuration aggregate limits fail before configuration side effects", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_asset_aggregate", "aggregate-service");
    const agent = createAgent(fixture, authority, "Aggregate Agent");
    const skills: SkillVersionRecord[] = [];
    for (let index = 0; index < 5; index += 1) {
      skills.push(authority.handle.administration.publishSkillVersion(
        authority.operator,
        agent.agentId,
        wideSkillFiles(`wide-${index}`),
      ));
    }
    const directorySkills: SkillVersionRecord[] = [];
    for (let index = 0; index < 5; index += 1) {
      directorySkills.push(authority.handle.administration.publishSkillVersion(
        authority.operator,
        agent.agentId,
        treeSkillFiles(`directory-${index}`, [...Array(66).fill(31), 1]),
      ));
    }
    const before = counts(fixture.databasePath);
    const beforeAgent = authority.handle.administration.getAgent(authority.operator.orgId, agent.agentId);
    assert.throws(
      () => fixture.webHandle.web.publishConfiguration(authority.credential, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration([], directorySkills.map((skill) => skill.assetVersionId)),
      }),
      /exceeds 8192 Skill directories/,
    );
    assert.deepEqual(counts(fixture.databasePath), before);
    assert.throws(
      () => fixture.webHandle.web.publishConfiguration(authority.credential, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration([], skills.map((skill) => skill.assetVersionId)),
      }),
      /exceeds 4096 Skill files/,
    );
    assert.deepEqual(counts(fixture.databasePath), before);
    assert.deepEqual(
      authority.handle.administration.getAgent(authority.operator.orgId, agent.agentId),
      beforeAgent,
    );

    const raw = new DatabaseSync(fixture.databasePath);
    const trigger = raw.prepare(
      `SELECT sql FROM sqlite_master
       WHERE type = 'trigger' AND name = 'platform_agent_asset_versions_no_update'`,
    ).get() as { sql: string };
    raw.exec("DROP TRIGGER platform_agent_asset_versions_no_update;");
    raw.prepare(
      `UPDATE platform_agent_asset_versions SET byte_size = ? WHERE asset_version_id = ?`,
    ).run(64 * 1_024 * 1_024, skills[0]!.assetVersionId);
    raw.exec(trigger.sql);
    raw.close();
    assert.throws(
      () => fixture.webHandle.web.publishConfiguration(authority.credential, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration([], [skills[0]!.assetVersionId]),
      }),
      /exceeds 67108864 bytes/,
    );
    assert.deepEqual(counts(fixture.databasePath), before);
    assert.deepEqual(
      authority.handle.administration.getAgent(authority.operator.orgId, agent.agentId),
      beforeAgent,
    );
  } finally {
    fixture.close();
  }
});

test("configuration publication rejects semantic Tool and Skill shrinkage", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_asset_names", "name-service");
    const agent = createAgent(fixture, authority, "Name Agent");
    const builtinCollision = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      toolManifest("read"),
    );
    const duplicateA = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      toolManifest("duplicate_tool"),
    );
    const duplicateB = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      { ...toolManifest("duplicate_tool"), description: "Same semantic name, distinct immutable bytes." },
    );
    const unavailable = authority.handle.administration.publishSkillVersion(
      authority.operator,
      agent.agentId,
      skillFiles("needs-network", "network_tool"),
    );
    const duplicateSkillA = authority.handle.administration.publishSkillVersion(
      authority.operator,
      agent.agentId,
      skillFiles("duplicate-skill", "read"),
    );
    const duplicateSkillB = authority.handle.administration.publishSkillVersion(
      authority.operator,
      agent.agentId,
      skillFiles("duplicate-skill", "read").map((file) => file.path === "SKILL.md"
        ? { ...file, content: Buffer.from(`${Buffer.from(file.content).toString("utf8")}\nDistinct bytes.\n`) }
        : file),
    );
    const attempt = (configuration: unknown): void => {
      assert.throws(
        () => fixture.webHandle.web.publishConfiguration(authority.credential, agent.agentId, {
          expectedAgentRowVersion: agent.rowVersion,
          schemaVersion: 1,
          configuration,
        }),
        expectCode("INVALID_ARGUMENT"),
      );
    };
    attempt(alphaConfiguration([builtinCollision.assetVersionId], [], ["read"]));
    attempt(alphaConfiguration([duplicateA.assetVersionId, duplicateB.assetVersionId], []));
    attempt(alphaConfiguration([], [unavailable.assetVersionId]));
    attempt(alphaConfiguration([], [duplicateSkillA.assetVersionId, duplicateSkillB.assetVersionId]));
  } finally {
    fixture.close();
  }
});

test("schema tamper fails startup while unrelated component tables do not change the registry contract", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_schema", "schema-service");
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
    const raw = new DatabaseSync(fixture.databasePath);
    raw.exec("CREATE TABLE platform_future_component (id TEXT PRIMARY KEY) STRICT;");
    raw.close();
    const reopened = openPlatformAdministrationControlPlane(fixture.databasePath, {
      identitySubjectHmacKey: IDENTITY_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: authority.operator.orgId,
      serviceId: authority.operator.actorId,
    });
    reopened.close();

    const tamper = new DatabaseSync(fixture.databasePath);
    tamper.exec("DROP TRIGGER platform_skill_version_files_no_replace;");
    tamper.close();
    assert.throws(
      () => openPlatformAdministrationControlPlane(fixture.databasePath, {
        identitySubjectHmacKey: IDENTITY_KEY,
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: authority.operator.orgId,
        serviceId: authority.operator.actorId,
      }),
      expectCode("UNSUPPORTED_SCHEMA"),
    );
  } finally {
    fixture.close();
  }
});

test("startup rejects unknown triggers attached to registry-owned tables", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_extra_trigger", "schema-service");
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
    const raw = new DatabaseSync(fixture.databasePath);
    raw.exec(`
      CREATE TRIGGER unexpected_registry_trigger
      AFTER UPDATE OF current_config_version ON platform_agents
      BEGIN
        SELECT 1;
      END;
    `);
    raw.close();
    assert.throws(
      () => openPlatformAdministrationControlPlane(fixture.databasePath, {
        identitySubjectHmacKey: IDENTITY_KEY,
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: authority.operator.orgId,
        serviceId: authority.operator.actorId,
      }),
      expectCode("UNSUPPORTED_SCHEMA"),
    );
  } finally {
    fixture.close();
  }
});

test("startup rejects unknown persistent triggers with case-varied registry targets", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_case_trigger", "schema-service");
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
    const raw = new DatabaseSync(fixture.databasePath);
    try {
      raw.exec(`
        CREATE TRIGGER unexpected_case_varied_registry_trigger
        AFTER UPDATE OF current_config_version ON PLATFORM_AGENTS
        BEGIN
          SELECT 1;
        END;
      `);
      const stored = raw.prepare(
        "SELECT tbl_name FROM sqlite_schema WHERE name = 'unexpected_case_varied_registry_trigger'",
      ).get() as { readonly tbl_name: string };
      assert.equal(stored.tbl_name, "PLATFORM_AGENTS");
    } finally {
      raw.close();
    }
    assert.throws(
      () => openPlatformAdministrationControlPlane(fixture.databasePath, {
        identitySubjectHmacKey: IDENTITY_KEY,
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: authority.operator.orgId,
        serviceId: authority.operator.actorId,
      }),
      expectCode("UNSUPPORTED_SCHEMA"),
    );
  } finally {
    fixture.close();
  }
});

test("the exported registry assertion rejects TEMP shadows and attached triggers", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_temp_schema", "schema-service");
    for (const statement of [
      "CREATE TEMP TABLE PLATFORM_AGENTS (org_id TEXT)",
      `CREATE TEMP TRIGGER unexpected_temp_registry_trigger
         BEFORE UPDATE ON main.PLATFORM_AGENTS BEGIN SELECT 1; END`,
    ]) {
      const raw = new DatabaseSync(fixture.databasePath);
      try {
        raw.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON");
        raw.exec(statement);
        assert.throws(
          () => assertPlatformRegistrySchema(raw),
          expectCode("UNSUPPORTED_SCHEMA"),
        );
      } finally {
        raw.close();
      }
    }
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
  } finally {
    fixture.close();
  }
});

test("native SQLite failures during registry schema verification map to unavailable", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_schema_io", "schema-service");
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
    const raw = new DatabaseSync(fixture.databasePath);
    try {
      raw.exec("DROP TABLE platform_registry_settings");
      assert.throws(
        () => assertPlatformRegistrySchema(raw),
        expectCode("UNAVAILABLE"),
      );
    } finally {
      raw.close();
    }
  } finally {
    fixture.close();
  }
});

test("startup rejects unknown auxiliaries attached to the shared Session execution table", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_shared_trigger", "schema-service");
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);
    const raw = new DatabaseSync(fixture.databasePath);
    raw.exec(`
      CREATE TRIGGER unexpected_session_execution_trigger
      AFTER INSERT ON platform_session_execution
      BEGIN
        UPDATE platform_agents SET current_config_version = NULL
        WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id;
      END;
    `);
    raw.close();
    assert.throws(
      () => openPlatformAdministrationControlPlane(fixture.databasePath, {
        identitySubjectHmacKey: IDENTITY_KEY,
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: authority.operator.orgId,
        serviceId: authority.operator.actorId,
      }),
      expectCode("UNSUPPORTED_SCHEMA"),
    );
  } finally {
    fixture.close();
  }
});

test("valid-looking asset byte corruption is detected after restart", async () => {
  const fixture = createFixture();
  try {
    const authority = await createAuthority(fixture, "org_corruption", "corruption-service");
    const agent = createAgent(fixture, authority, "Corruption Agent");
    const manifest = authority.handle.administration.publishToolManifestVersion(
      authority.operator,
      agent.agentId,
      toolManifest(),
    );
    fixture.webHandle.web.publishConfiguration(authority.credential, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration([manifest.assetVersionId], []),
    });
    authority.handle.close();
    fixture.authorities.splice(fixture.authorities.indexOf(authority), 1);

    const raw = new DatabaseSync(fixture.databasePath);
    const trigger = raw.prepare(
      `SELECT sql FROM sqlite_master
       WHERE type = 'trigger' AND name = 'platform_tool_manifest_content_no_update'`,
    ).get() as { sql: string };
    raw.exec("DROP TRIGGER platform_tool_manifest_content_no_update;");
    raw.prepare(
      `UPDATE platform_tool_manifest_version_content SET manifest_json = ?
       WHERE asset_version_id = ?`,
    ).run(JSON.stringify(toolManifest("changed_tool")), manifest.assetVersionId);
    raw.exec(trigger.sql);
    raw.close();

    const reopened = openPlatformAdministrationControlPlane(fixture.databasePath, {
      identitySubjectHmacKey: IDENTITY_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: authority.operator.orgId,
      serviceId: authority.operator.actorId,
    });
    try {
      assert.throws(
        () => reopened.administration.getConfiguration(authority.operator.orgId, agent.agentId, 1),
        /corrupt registry row/,
      );
    } finally {
      reopened.close();
    }
  } finally {
    fixture.close();
  }
});
