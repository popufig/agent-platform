import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  ALLOW_EPHEMERAL_FLEET_STATE_ENV,
  FLEET_STATE_ROOT_ENV,
  RIG_ORG_ID,
  SKELETON,
  assertCurrentSessionRoute,
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  provisionFleetProducts,
  writeRigFleetProductBindings,
} from "./fleet.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import { captureAgentAssets } from "./resolved-agent-assets.ts";
import {
  syntheticRouteSpecInfrastructureForTests,
  unsafeActivatePreparedRouteBatchForTests,
} from "./authority-test-route-support.ts";

function productionTypeScriptFiles(root: string): readonly string[] {
  const files: string[] = [];
  const visit = (directory: string): void => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const path = nodePath.join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile() && entry.name.endsWith(".ts")) files.push(path);
    }
  };
  visit(root);
  return files.sort();
}

test("production Runtime modules cannot import the authority-only test activation helper", () => {
  const runtimeSource = nodePath.join(SKELETON, "runtime/src");
  const helperName = "authority-test-route-support.ts";
  const forbiddenImport = /\b(?:from\s+|import\s*(?:\(\s*)?)["'][^"']*authority-test-route-support(?:\.ts)?["']/;
  const offenders = productionTypeScriptFiles(runtimeSource)
    .filter((path) => nodePath.basename(path) !== helperName)
    .filter((path) => !path.endsWith(".test.ts"))
    .filter((path) => forbiddenImport.test(fs.readFileSync(path, "utf8")))
    .map((path) => nodePath.relative(runtimeSource, path));
  assert.deepEqual(offenders, [], "synthetic startup receipts must never enter production Runtime modules");
});

test("provisioning recovers an asset-only crash without minting replacement versions", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-fleet-asset-crash-"));
  const specPath = nodePath.join(directory, "fleet.json");
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  fs.cpSync(nodePath.join(SKELETON, "demo/kits/text/tools"), toolsDir, { recursive: true });
  fs.cpSync(nodePath.join(SKELETON, "demo/kits/text/skills"), skillsDir, { recursive: true });
  fs.writeFileSync(specPath, JSON.stringify({
    agents: [{
      id: "asset-crash",
      agentKey: "asset-agent",
      sessionKey: "asset-session",
      actorId: "rig:test/asset-crash",
      daemonPort: 19301,
      webPort: 19302,
      toolsDir,
      skillsDir,
      prompt: "Recovered immutable assets.",
    }],
  }));
  const fleetPath = { specPath } as const;
  const databasePath = fleetAuthorityDatabasePath(fleetPath);
  const owner = fleetOwnerOf(fleetPath);
  const partial = new ExplicitRigProductBootstrap(databasePath, {
    orgId: RIG_ORG_ID,
    applicationId: "web-rig",
    conversationId: `fleet-${owner}`,
  });
  try {
    const agent = partial.ensureAgentIdentity(`[rig-fleet:${owner}] Agent asset-agent`);
    const captured = await captureAgentAssets(toolsDir, skillsDir, ["read", "write", "bash"]);
    captured.toolManifests.forEach((source) => partial.publishToolManifestVersion(agent.agentId, source.manifest));
    captured.skills.forEach((source) => partial.publishSkillVersion(agent.agentId, source.files));
  } finally {
    partial.close();
  }
  const before = new DatabaseSync(databasePath, { readOnly: true });
  let assetCount: number;
  let assetAuditCount: number;
  try {
    assetCount = (before.prepare("SELECT COUNT(*) AS count FROM platform_agent_asset_versions").get() as { count: number }).count;
    assetAuditCount = (before.prepare(
      `SELECT COUNT(*) AS count FROM platform_administration_audit_events
       WHERE action IN ('TOOL_MANIFEST_VERSION_PUBLISHED', 'SKILL_VERSION_PUBLISHED')`,
    ).get() as { count: number }).count;
  } finally {
    before.close();
  }
  try {
    const fleet = await provisionFleetProducts(specPath);
    const after = new DatabaseSync(databasePath, { readOnly: true });
    try {
      assert.equal(
        (after.prepare("SELECT COUNT(*) AS count FROM platform_agent_asset_versions").get() as { count: number }).count,
        assetCount,
      );
      assert.equal(
        (after.prepare(
          `SELECT COUNT(*) AS count FROM platform_administration_audit_events
           WHERE action IN ('TOOL_MANIFEST_VERSION_PUBLISHED', 'SKILL_VERSION_PUBLISHED')`,
        ).get() as { count: number }).count,
        assetAuditCount,
      );
      assert.equal(
        (after.prepare("SELECT COUNT(*) AS count FROM platform_agent_config_versions").get() as { count: number }).count,
        1,
      );
    } finally {
      after.close();
    }
    assert.equal(fleet.agents[0]!.configVersion, 1);
  } finally {
    await prepareRigFleetStateRemoval(fleetPath);
    fs.rmSync(nodePath.dirname(databasePath), { recursive: true, force: true });
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("source preflight rejects symlinks before creating product Registry state", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-fleet-source-preflight-"));
  const specPath = nodePath.join(directory, "fleet.json");
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  fs.mkdirSync(toolsDir);
  fs.mkdirSync(skillsDir);
  fs.symlinkSync(nodePath.join(SKELETON, "demo/kits/text/tools/word_count.json"), nodePath.join(toolsDir, "word_count.json"));
  fs.writeFileSync(specPath, JSON.stringify({
    agents: [{
      id: "bad-source",
      agentKey: "bad-source",
      sessionKey: "bad-source",
      actorId: "rig:test/bad-source",
      daemonPort: 19401,
      webPort: 19402,
      toolsDir,
      skillsDir,
    }],
  }));
  const databasePath = fleetAuthorityDatabasePath({ specPath });
  try {
    await assert.rejects(() => provisionFleetProducts(specPath), /only regular \*\.json files/);
    assert.equal(fs.existsSync(databasePath), false, "source failure occurs before Registry initialization");
    assert.equal(fs.existsSync(nodePath.join(nodePath.dirname(databasePath), "product-bindings.json")), false);
  } finally {
    fs.rmSync(nodePath.dirname(databasePath), { recursive: true, force: true });
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("explicit rig provisioning is idempotent and recovers a lost binding without duplicate product facts", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-fleet-provision-"));
  const specPath = nodePath.join(directory, "fleet.json");
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  fs.cpSync(nodePath.join(SKELETON, "demo/kits/text/tools"), toolsDir, { recursive: true });
  fs.cpSync(nodePath.join(SKELETON, "demo/kits/text/skills"), skillsDir, { recursive: true });
  fs.writeFileSync(specPath, JSON.stringify({
    agents: [{
      id: "provision-slot",
      agentKey: "provision-agent",
      sessionKey: "provision-one",
      label: "provision fixture",
      actorId: "rig:test/provision",
      daemonPort: 19201,
      webPort: 19202,
      toolsDir,
      skillsDir,
      prompt: "Provision exactly once.",
    }],
  }));
  const fleetShape = { specPath } as const;
  const databaseRoot = nodePath.dirname(fleetAuthorityDatabasePath(fleetShape));
  try {
    await assert.rejects(() => loadFleet(specPath), /product bindings are absent.*provision/i);
    const first = await provisionFleetProducts(specPath);
    const firstSpec = first.agents[0]!;
    const databasePath = fleetAuthorityDatabasePath(first);
    const durableCounts = (): Record<string, number> => {
      const database = new DatabaseSync(databasePath, { readOnly: true });
      try {
        const count = (sql: string): number => (database.prepare(sql).get() as { count: number }).count;
        return {
          assets: count("SELECT COUNT(*) AS count FROM platform_agent_asset_versions"),
          configurations: count("SELECT COUNT(*) AS count FROM platform_agent_config_versions"),
          assetAudits: count(
            "SELECT COUNT(*) AS count FROM platform_administration_audit_events " +
              "WHERE action IN ('TOOL_MANIFEST_VERSION_PUBLISHED', 'SKILL_VERSION_PUBLISHED')",
          ),
          configAudits: count("SELECT COUNT(*) AS count FROM platform_audit_events WHERE action = 'CONFIG_PUBLISHED'"),
        };
      } finally {
        database.close();
      }
    };
    const firstCounts = durableCounts();
    const renamed = JSON.parse(fs.readFileSync(specPath, "utf8")) as { agents: Array<{ label: string }> };
    renamed.agents[0]!.label = "renamed provision fixture";
    fs.writeFileSync(specPath, JSON.stringify(renamed));
    const bindingPath = nodePath.join(databaseRoot, "product-bindings.json");
    fs.rmSync(bindingPath);
    const childEnv = { ...process.env };
    delete childEnv[FLEET_STATE_ROOT_ENV];
    delete childEnv[ALLOW_EPHEMERAL_FLEET_STATE_ENV];
    const recoveredRun = spawnSync(process.execPath, ["--import", "tsx", "src/fleet.ts", "provision"], {
      cwd: nodePath.join(SKELETON, "runtime"),
      env: {
        ...childEnv,
        FLEET_SPEC: specPath,
        [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "1",
      },
      encoding: "utf8",
    });
    assert.equal(
      recoveredRun.status,
      0,
      `cross-process binding recovery failed:\n${recoveredRun.stdout}${recoveredRun.stderr}`,
    );
    const recovered = await loadFleet(specPath);
    const recoveredSpec = recovered.agents[0]!;
    assert.deepEqual(
      { agentId: recoveredSpec.agentId, sessionId: recoveredSpec.sessionId },
      { agentId: firstSpec.agentId, sessionId: firstSpec.sessionId },
      "deterministic product names recover the original IDs after binding-file loss",
    );
    assert.deepEqual(
      durableCounts(),
      firstCounts,
      "binding-loss recovery reuses exact asset IDs and configuration version without publication audits",
    );
    assert.equal(recoveredSpec.configVersion, firstSpec.configVersion);
    assert.equal(recoveredSpec.configDigest, firstSpec.configDigest);
    assert.equal(recoveredSpec.resolvedBundleDigest, firstSpec.resolvedBundleDigest);
    const unprovisioned = JSON.parse(fs.readFileSync(specPath, "utf8")) as {
      agents: Array<{ prompt: string }>;
    };
    unprovisioned.agents[0]!.prompt = "UNPROVISIONED SOURCE PROMPT MUST NOT RUN";
    fs.writeFileSync(specPath, JSON.stringify(unprovisioned));
    fs.appendFileSync(nodePath.join(toolsDir, "word_count.json"), "\n");
    const sourceDrifted = await loadFleet(specPath);
    assert.equal(sourceDrifted.agents[0]!.prompt, "Provision exactly once.");
    assert.deepEqual(
      sourceDrifted.agents[0]!.toolManifests.map((asset) => [asset.assetVersionId, asset.digest]),
      firstSpec.toolManifests.map((asset) => [asset.assetVersionId, asset.digest]),
      "mutable operator source cannot change a completed Runtime projection",
    );
    fs.chmodSync(bindingPath, 0o644);
    await assert.rejects(() => loadFleet(specPath), /owner-only/);
    fs.chmodSync(bindingPath, 0o600);
    const forbiddenModel = JSON.parse(fs.readFileSync(specPath, "utf8")) as {
      agents: Array<Record<string, unknown>>;
    };
    forbiddenModel.agents[0]!.model = "tenant-selected-model";
    fs.writeFileSync(specPath, JSON.stringify(forbiddenModel));
    await assert.rejects(() => loadFleet(specPath), /unknown keys: model/);
    delete forbiddenModel.agents[0]!.model;
    forbiddenModel.agents[0]!.effort = "low";
    fs.writeFileSync(specPath, JSON.stringify(forbiddenModel));
    await assert.rejects(() => loadFleet(specPath), /unknown keys: effort/);
    delete forbiddenModel.agents[0]!.effort;
    fs.writeFileSync(specPath, JSON.stringify(forbiddenModel));
    fs.rmSync(toolsDir, { recursive: true, force: true });
    fs.rmSync(skillsDir, { recursive: true, force: true });
    const withoutSource = await loadFleet(specPath);
    assert.equal(withoutSource.agents[0]!.resolvedBundleDigest, firstSpec.resolvedBundleDigest);
    assert.equal(
      withoutSource.agents[0]!.skillsDir,
      firstSpec.skillsDir,
      "runtime load consumes the completed immutable projection after operator source removal",
    );
    const projectionRoot = withoutSource.agents[0]!.skillsDir;
    const injected = nodePath.join(projectionRoot, "unexpected-link");
    fs.chmodSync(projectionRoot, 0o755);
    fs.symlinkSync(".agent-platform-bundle.json", injected);
    fs.chmodSync(projectionRoot, 0o555);
    await assert.rejects(() => loadFleet(specPath), /projection contains a symlink/);
    fs.chmodSync(projectionRoot, 0o755);
    fs.unlinkSync(injected);
    fs.chmodSync(projectionRoot, 0o555);

    const markerPath = nodePath.join(projectionRoot, ".agent-platform-bundle.json");
    fs.chmodSync(markerPath, 0o644);
    await assert.rejects(() => loadFleet(specPath), /bytes, owner, or mode do not match/);
    fs.chmodSync(markerPath, 0o444);
    assert.equal((await loadFleet(specPath)).agents[0]!.resolvedBundleDigest, firstSpec.resolvedBundleDigest);
    const inspector = new ExplicitRigProductBootstrap(fleetAuthorityDatabasePath(recovered), {
      orgId: RIG_ORG_ID,
      conversationId: `fleet-${fleetOwnerOf(recovered)}`,
    });
    try {
      assert.equal(inspector.listAgents().filter((agent) => agent.agentId === firstSpec.agentId).length, 1);
      assert.equal(inspector.listSessions(firstSpec.agentId).filter((session) => session.sessionId === firstSpec.sessionId).length, 1);
    } finally {
      inspector.close();
    }
  } finally {
    await prepareRigFleetStateRemoval({ specPath });
    fs.rmSync(databaseRoot, { recursive: true, force: true });
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("fleet authority accepts equal per-Session generations after explicit old-batch retirement", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-fleet-authority-"));
  const specPath = nodePath.join(directory, "fleet.json");
  const toolsDir = nodePath.join(SKELETON, "demo/kits/data/tools");
  const skillsDir = nodePath.join(SKELETON, "demo/kits/data/skills");
  fs.writeFileSync(
    specPath,
    JSON.stringify({
      agents: [
        {
          id: "slot-a",
          agentKey: "agent",
          sessionKey: "session-a",
          label: "agent",
          actorId: "actor-a",
          daemonPort: 19101,
          webPort: 19788,
          toolsDir,
          skillsDir,
        },
        {
          id: "slot-b",
          agentKey: "agent",
          sessionKey: "session-b",
          label: "agent",
          actorId: "actor-b",
          daemonPort: 19102,
          webPort: 19789,
          toolsDir,
          skillsDir,
        },
      ],
    }),
  );
  const fleetShape = { specPath } as const;
  const databaseRoot = nodePath.dirname(fleetAuthorityDatabasePath(fleetShape));
  const product = new ExplicitRigProductBootstrap(fleetAuthorityDatabasePath(fleetShape), { orgId: RIG_ORG_ID });
  const productAgent = product.createAgent("Fleet authority Agent");
  const resolved = product.resolveCurrentConfigurationAssets(productAgent.agentId);
  const productSessions = [
    product.createSession(productAgent.agentId, "Fleet Session A"),
    product.createSession(productAgent.agentId, "Fleet Session B"),
  ];
  await writeRigFleetProductBindings(fleetShape, productSessions.map((session, index) => ({
    slotId: index === 0 ? "slot-a" : "slot-b",
    agentKey: "agent",
    sessionKey: index === 0 ? "session-a" : "session-b",
    agentId: productAgent.agentId,
    sessionId: session.sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  })));
  const fleet = await loadFleet(specPath);
  assert.equal(
    fleet.agents[0]!.skillsDir,
    fleet.agents[1]!.skillsDir,
    "same-Agent Sessions share one immutable read-only Skill projection",
  );
  const authority = openFleetAuthority(fleet);
  try {
    const specs = fleet.agents.map((slot) => ({
      orgId: RIG_ORG_ID,
      agentId: slot.agentId,
      sessionId: slot.sessionId,
      rigSlotId: slot.id,
      expectedConfigVersion: slot.configVersion,
      expectedConfigDigest: slot.configDigest,
      ...syntheticRouteSpecInfrastructureForTests(`fleet-authority-${slot.id}`, slot.daemonPort),
      skillsMountSource: slot.skillsDir,
    }));
    const firstBatch = authority.prepareRouteBatch({
      scopeId: fleetOwnerOf(fleet),
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: specs,
    });
    const firstActive = unsafeActivatePreparedRouteBatchForTests(authority, firstBatch);
    const first = await loadSessionRoutes(fleet);
    assert.deepEqual([...first.values()].map((route) => route.generation), [1, 1]);
    await Promise.all([...first.values()].map((route) => assertCurrentSessionRoute(fleet, route)));

    for (const route of first.values()) {
      authority.retireCurrentRouteAfterCommittedComputeFailure(route, {
        servicePrincipalId: "service:test/fleet-replacement",
        traceId: `trace_${route.routeId}`,
        reason: "authority-only test has no guest bytes to capture",
      });
    }

    const secondBatch = authority.prepareRouteBatch({
      scopeId: fleetOwnerOf(fleet),
      expectedScopeEpoch: 2,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: specs,
    });
    await assert.rejects(() => assertCurrentSessionRoute(fleet, first.get("slot-a")!), /stale Session route/);
    const secondActive = unsafeActivatePreparedRouteBatchForTests(authority, secondBatch);
    assert.deepEqual([...((await loadSessionRoutes(fleet)).values())].map((route) => route.generation), [2, 2]);
    assert.deepEqual(
      secondActive.map((route, index) => ({
        routeChanged: route.routeId !== firstActive[index]!.routeId,
        instanceChanged: route.sandboxInstanceId !== firstActive[index]!.sandboxInstanceId,
        containerNameChanged: route.containerName !== firstActive[index]!.containerName,
      })),
      [
        { routeChanged: true, instanceChanged: true, containerNameChanged: true },
        { routeChanged: true, instanceChanged: true, containerNameChanged: true },
      ],
      "authority mints fresh generation-owned physical identities from unchanged caller placement",
    );
  } finally {
    authority.close();
    product.close();
    fs.rmSync(directory, { recursive: true, force: true });
    await prepareRigFleetStateRemoval({ specPath });
    fs.rmSync(databaseRoot, { recursive: true, force: true });
  }
});
