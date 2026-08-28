import type {
  RegistryAgentAssetReopenPortV12,
} from "./registry-agent-assets-v12-operations.ts";
import type {
  RegistryAgentConfigurationReopenPortV12,
} from "./registry-agent-configuration-v12-operations.ts";
import type {
  RegistryAdminPolicyLocalReopenPortV12,
  RegistryStoredActorFactAggregateReopenPortV12,
} from "./registry-admin-policy-v12.ts";

export interface RegistryStoredActorFactAggregateReopenFactoryInputV12 {
  readonly assetReopen: RegistryAgentAssetReopenPortV12;
  readonly configurationReopen: RegistryAgentConfigurationReopenPortV12;
  readonly registryAdminPolicyReopen: RegistryAdminPolicyLocalReopenPortV12;
}

const objectCreate = Object.create;
const objectDefineProperty = Object.defineProperty;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const weakSetAdd = WeakSet.prototype.add;
const weakSetHas = WeakSet.prototype.has;

function captureFactoryInput(
  value: RegistryStoredActorFactAggregateReopenFactoryInputV12,
): RegistryStoredActorFactAggregateReopenFactoryInputV12 {
  if (typeof value !== "object" || value === null) {
    throw new TypeError("aggregate reopen input must be an object");
  }
  const descriptors = objectGetOwnPropertyDescriptors(value);
  const keys = reflectOwnKeys(descriptors);
  const expected = [
    "assetReopen",
    "configurationReopen",
    "registryAdminPolicyReopen",
  ] as const;
  if (
    keys.length !== expected.length ||
    keys.some((key, index) => key !== expected[index])
  ) {
    throw new TypeError("aggregate reopen input has an invalid property set or order");
  }
  const captured = objectCreate(null) as Record<string, unknown>;
  for (const key of expected) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(`aggregate reopen input.${key} must be an own data property`);
    }
    objectDefineProperty(captured, key, {
      value: descriptor.value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(captured) as unknown as RegistryStoredActorFactAggregateReopenFactoryInputV12;
}

function requireOwnDataMethod(
  value: unknown,
  name: string,
  methodName: string,
): void {
  if (typeof value !== "object" || value === null) {
    throw new TypeError(`${name} must be an object`);
  }
  const descriptor = objectGetOwnPropertyDescriptor(value, methodName);
  if (
    descriptor === undefined ||
    !("value" in descriptor) ||
    typeof descriptor.value !== "function" ||
    descriptor.enumerable !== true
  ) {
    throw new TypeError(`${name}.${methodName} must be an own enumerable data method`);
  }
}

/**
 * Closes the stored Actor-fact verifier DAG in its sole accepted order:
 * assets, then configurations/references, then R-local common reverse edges.
 */
export function createRegistryStoredActorFactAggregateReopenPortV12(
  input: RegistryStoredActorFactAggregateReopenFactoryInputV12,
): RegistryStoredActorFactAggregateReopenPortV12 {
  const captured = captureFactoryInput(input);
  requireOwnDataMethod(
    captured.assetReopen,
    "assetReopen",
    "assertAllAssetPublicationsExact",
  );
  requireOwnDataMethod(
    captured.configurationReopen,
    "configurationReopen",
    "assertAllConfigurationPublicationsExact",
  );
  requireOwnDataMethod(
    captured.registryAdminPolicyReopen,
    "registryAdminPolicyReopen",
    "assertAllRegistryAdminPolicyFactsExact",
  );

  const assetReopen = captured.assetReopen;
  const configurationReopen = captured.configurationReopen;
  const registryAdminPolicyReopen = captured.registryAdminPolicyReopen;
  const aggregatePorts = new WeakSet<object>();
  const aggregate = objectCreate(null) as RegistryStoredActorFactAggregateReopenPortV12;
  objectDefineProperty(aggregate, "assertAllStoredActorFactsExact", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function assertAllStoredActorFactsExact(
      this: RegistryStoredActorFactAggregateReopenPortV12,
    ): void {
      if (!(reflectApply(weakSetHas, aggregatePorts, [this as object]) as boolean)) {
        throw new TypeError("invalid aggregate reopen receiver");
      }
      assetReopen.assertAllAssetPublicationsExact();
      configurationReopen.assertAllConfigurationPublicationsExact();
      registryAdminPolicyReopen.assertAllRegistryAdminPolicyFactsExact();
    },
  });
  reflectApply(weakSetAdd, aggregatePorts, [aggregate as object]);
  return objectFreeze(aggregate);
}
