import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import test from "node:test";
import {
  ALLOW_EPHEMERAL_FLEET_STATE_ENV,
  FLEET_STATE_ROOT_ENV,
  SKELETON,
  fleetAuthorityDatabasePath,
  fleetSandboxStorageRoot,
  resolveFleetStateStoragePolicy,
} from "./fleet.ts";

test("fleet executables fail closed without an explicit state-storage policy", () => {
  assert.throws(
    () => resolveFleetStateStoragePolicy({}),
    new RegExp(`${FLEET_STATE_ROOT_ENV} is required`),
  );
  assert.throws(
    () => resolveFleetStateStoragePolicy({ [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "true" }),
    /does not qualify as restart-durability evidence/,
  );
});

test("durable state requires an explicit absolute non-root path", () => {
  assert.equal(
    resolveFleetStateStoragePolicy({ [FLEET_STATE_ROOT_ENV]: "/opt/agent-platform-preview" }).mode,
    "configured",
  );
  assert.throws(
    () => resolveFleetStateStoragePolicy({ [FLEET_STATE_ROOT_ENV]: "relative/state" }),
    /non-empty absolute path/,
  );
  assert.throws(
    () => resolveFleetStateStoragePolicy({ [FLEET_STATE_ROOT_ENV]: "/" }),
    /must not be a filesystem root/,
  );
  for (const path of [
    nodePath.join(os.tmpdir(), "claimed-durable"),
    "/tmp/claimed-durable",
    "/var/tmp/claimed-durable",
  ]) {
    assert.throws(
      () => resolveFleetStateStoragePolicy({ [FLEET_STATE_ROOT_ENV]: path }),
      /temporary directory/,
    );
  }
  assert.throws(
    () => resolveFleetStateStoragePolicy({ [FLEET_STATE_ROOT_ENV]: nodePath.dirname(SKELETON) }),
    /source repository/,
  );
  assert.throws(
    () => resolveFleetStateStoragePolicy({
      [FLEET_STATE_ROOT_ENV]: "/opt/agent-platform-preview",
      [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "1",
    }),
    /mutually exclusive/,
  );
});

test("ephemeral fleet state is accepted only through the explicit preview marker", () => {
  const policy = resolveFleetStateStoragePolicy({ [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "1" });
  assert.equal(policy.mode, "ephemeral-preview");
  assert.equal(policy.baseRoot, nodePath.join(fs.realpathSync(os.tmpdir()), "agent-platform-rig"));
});

test("live sandbox roots are separate from durable authority state", () => {
  const fleet = { specPath: nodePath.join(os.tmpdir(), "fleet-root-separation.json") };
  const authorityRoot = nodePath.dirname(fleetAuthorityDatabasePath(fleet));
  const sandboxRoot = fleetSandboxStorageRoot(fleet);
  assert.notEqual(sandboxRoot, authorityRoot);
  assert.equal(nodePath.relative(authorityRoot, sandboxRoot).startsWith(".."), true);
  assert.equal(nodePath.relative(sandboxRoot, authorityRoot).startsWith(".."), true);
});
