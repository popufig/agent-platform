// Isolated literal-generation draft, not a runtime module or selected postimage.
// Final sole implementation owner remains registry-admin-policy-v12.ts.

export interface RegistryJointDatabaseSessionLifetimeV12 {
  assertJointSessionActive(): void;
}

export interface RegistryJointDatabaseSessionLifetimeAcceptorV12 {
  assertJointSessionLifetimeActive(
    lifetime: RegistryJointDatabaseSessionLifetimeV12,
  ): void;
}

export interface RegistryJointDatabaseSessionLifetimeInvalidatorV12 {
  invalidateJointSession(): void;
}

export interface RegistryJointDatabaseSessionLifetimePairV12 {
  readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly invalidator: RegistryJointDatabaseSessionLifetimeInvalidatorV12;
}

interface JointSessionLifetimeRecordV12 {
  state: "ACTIVE" | "INVALIDATED";
}

const jointSessionLifetimeRecordsV12 = new WeakMap<object, JointSessionLifetimeRecordV12>();
const jointSessionLifetimeAcceptorRecordsV12 = new WeakMap<object, JointSessionLifetimeRecordV12>();
const jointSessionLifetimeInvalidatorRecordsV12 = new WeakMap<object, JointSessionLifetimeRecordV12>();

export function createRegistryJointDatabaseSessionLifetimePairV12():
  RegistryJointDatabaseSessionLifetimePairV12 {
  const record: JointSessionLifetimeRecordV12 = { state: "ACTIVE" };
  const lifetime: RegistryJointDatabaseSessionLifetimeV12 = Object.freeze({
    assertJointSessionActive(this: RegistryJointDatabaseSessionLifetimeV12): void {
      const actual = jointSessionLifetimeRecordsV12.get(this);
      if (actual === undefined) throw new TypeError("Joint session lifetime receiver is not genuine");
      if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime is invalidated");
    },
  });
  const acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12 = Object.freeze({
    assertJointSessionLifetimeActive(
      this: RegistryJointDatabaseSessionLifetimeAcceptorV12,
      value: RegistryJointDatabaseSessionLifetimeV12,
    ): void {
      const expected = jointSessionLifetimeAcceptorRecordsV12.get(this);
      if (expected === undefined) throw new TypeError("Joint session lifetime acceptor is not genuine");
      const actual = jointSessionLifetimeRecordsV12.get(value);
      if (actual === undefined || actual !== expected) {
        throw new TypeError("Joint session lifetime does not belong to this pair");
      }
      if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime is invalidated");
    },
  });
  const invalidator: RegistryJointDatabaseSessionLifetimeInvalidatorV12 = Object.freeze({
    invalidateJointSession(this: RegistryJointDatabaseSessionLifetimeInvalidatorV12): void {
      const actual = jointSessionLifetimeInvalidatorRecordsV12.get(this);
      if (actual === undefined) throw new TypeError("Joint session lifetime invalidator is not genuine");
      if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime was already invalidated");
      actual.state = "INVALIDATED";
    },
  });
  const pair: RegistryJointDatabaseSessionLifetimePairV12 = Object.freeze({ lifetime, acceptor, invalidator });
  // All objects are prepared before publishing any half. These maps are private;
  // the record contains only the one shared active/invalidated protocol state.
  jointSessionLifetimeRecordsV12.set(lifetime, record);
  jointSessionLifetimeAcceptorRecordsV12.set(acceptor, record);
  jointSessionLifetimeInvalidatorRecordsV12.set(invalidator, record);
  return pair;
}
