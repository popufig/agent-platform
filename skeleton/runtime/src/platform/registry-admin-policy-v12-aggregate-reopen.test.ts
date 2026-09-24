import assert from "node:assert/strict";
import test from "node:test";

import {
  createRegistryStoredActorFactAggregateReopenPortV12,
} from "./registry-admin-policy-v12-aggregate-reopen.ts";
import type {
  RegistryAgentAssetReopenPortV12,
} from "./registry-agent-assets-v12-operations.ts";
import type {
  RegistryAgentConfigurationReopenPortV12,
} from "./registry-agent-configuration-v12-operations.ts";
import type {
  RegistryAdminPolicyLocalReopenPortV12,
} from "./registry-admin-policy-v12.ts";

function role<MethodName extends string>(
  methodName: MethodName,
  run: () => void,
): Readonly<Record<MethodName, () => void>> {
  const value = Object.create(null) as Record<MethodName, () => void>;
  Object.defineProperty(value, methodName, {
    value: run,
    enumerable: true,
    configurable: false,
    writable: false,
  });
  return Object.freeze(value);
}

function input(
  calls: string[],
  configurationRun: () => void = () => calls.push("configuration"),
) {
  return {
    assetReopen: role(
      "assertAllAssetPublicationsExact",
      () => calls.push("asset"),
    ) as RegistryAgentAssetReopenPortV12,
    configurationReopen: role(
      "assertAllConfigurationPublicationsExact",
      configurationRun,
    ) as RegistryAgentConfigurationReopenPortV12,
    registryAdminPolicyReopen: role(
      "assertAllRegistryAdminPolicyFactsExact",
      () => calls.push("registry"),
    ) as RegistryAdminPolicyLocalReopenPortV12,
  };
}

test("aggregate reopen is exact, reusable, and invokes asset then configuration then R", () => {
  const calls: string[] = [];
  const aggregate = createRegistryStoredActorFactAggregateReopenPortV12(input(calls));
  assert.equal(Object.getPrototypeOf(aggregate), null);
  assert.equal(Object.isFrozen(aggregate), true);
  assert.deepEqual(Reflect.ownKeys(aggregate), ["assertAllStoredActorFactsExact"]);
  aggregate.assertAllStoredActorFactsExact();
  aggregate.assertAllStoredActorFactsExact();
  assert.deepEqual(calls, [
    "asset", "configuration", "registry",
    "asset", "configuration", "registry",
  ]);
});

test("aggregate reopen is synchronous and fail-fast", () => {
  const calls: string[] = [];
  const failure = new Error("configuration scan failed");
  const aggregate = createRegistryStoredActorFactAggregateReopenPortV12(input(
    calls,
    () => {
      calls.push("configuration");
      throw failure;
    },
  ));
  assert.throws(() => aggregate.assertAllStoredActorFactsExact(), (error) => error === failure);
  assert.deepEqual(calls, ["asset", "configuration"]);
});

test("aggregate reopen rejects detached, copied, and proxied receivers", () => {
  const aggregate = createRegistryStoredActorFactAggregateReopenPortV12(input([]));
  const detached = aggregate.assertAllStoredActorFactsExact;
  assert.throws(() => detached(), /invalid aggregate reopen receiver/);
  assert.throws(
    () => detached.call({ assertAllStoredActorFactsExact: detached }),
    /invalid aggregate reopen receiver/,
  );
  assert.throws(
    () => detached.call(new Proxy(aggregate, {})),
    /invalid aggregate reopen receiver/,
  );
});

test("aggregate factory captures exact own data dependencies without invoking getters", () => {
  let getterCalls = 0;
  const malicious = Object.create(null) as Record<string, unknown>;
  Object.defineProperty(malicious, "assetReopen", {
    enumerable: true,
    get() {
      getterCalls += 1;
      return role("assertAllAssetPublicationsExact", () => undefined);
    },
  });
  Object.defineProperty(malicious, "configurationReopen", {
    enumerable: true,
    value: role("assertAllConfigurationPublicationsExact", () => undefined),
  });
  Object.defineProperty(malicious, "registryAdminPolicyReopen", {
    enumerable: true,
    value: role("assertAllRegistryAdminPolicyFactsExact", () => undefined),
  });
  assert.throws(
    () => createRegistryStoredActorFactAggregateReopenPortV12(
      malicious as unknown as Parameters<typeof createRegistryStoredActorFactAggregateReopenPortV12>[0],
    ),
    /own data property/,
  );
  assert.equal(getterCalls, 0);
  assert.throws(
    () => createRegistryStoredActorFactAggregateReopenPortV12({
      ...input([]),
      extra: true,
    } as unknown as Parameters<typeof createRegistryStoredActorFactAggregateReopenPortV12>[0]),
    /property set or order/,
  );
});

test("aggregate factory fails closed when either owner reopen port is absent", () => {
  const complete = input([]);
  assert.throws(
    () => createRegistryStoredActorFactAggregateReopenPortV12({
      configurationReopen: complete.configurationReopen,
      registryAdminPolicyReopen: complete.registryAdminPolicyReopen,
    } as unknown as Parameters<typeof createRegistryStoredActorFactAggregateReopenPortV12>[0]),
    /property set or order/,
  );
  assert.throws(
    () => createRegistryStoredActorFactAggregateReopenPortV12({
      assetReopen: complete.assetReopen,
      registryAdminPolicyReopen: complete.registryAdminPolicyReopen,
    } as unknown as Parameters<typeof createRegistryStoredActorFactAggregateReopenPortV12>[0]),
    /property set or order/,
  );
});
