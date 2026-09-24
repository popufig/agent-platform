import assert from "node:assert/strict";
import test from "node:test";

import {
  createFinalV12UnknownCommitTemporalCarrier,
  type FinalV12TemporalFrameSink,
  type FinalV12TemporalOwnerReferralAcceptor,
} from "./final-v12-unknown-commit-temporal-carrier.ts";

function owner(
  name: "b1" | "b2" | "b3",
  log: string[],
  failAt: "validate" | "consume" | null = null,
): Readonly<{ readonly referral: unknown; readonly acceptor: FinalV12TemporalOwnerReferralAcceptor }> {
  const referral = Object.freeze(Object.create(null));
  let consumed = false;
  const contribution = Object.freeze(Object.create(null));
  return Object.freeze({
    referral,
    acceptor: Object.freeze({
      validateOwnerReferralV12(candidate: unknown): void {
        log.push(`validate:${name}`);
        if (failAt === "validate") throw new Error(`validate:${name}`);
        if (candidate !== referral || consumed) throw new TypeError(`invalid ${name} referral`);
      },
      consumeOwnerReferralV12(candidate: unknown): unknown {
        log.push(`consume:${name}`);
        if (failAt === "consume") throw new Error(`consume:${name}`);
        if (candidate !== referral || consumed) throw new TypeError(`invalid ${name} referral`);
        consumed = true;
        return contribution;
      },
      validateOwnerContributionV12(candidate: unknown): void {
        assert.equal(candidate, contribution);
        assert.equal(consumed, true);
      },
      invalidateOwnerReferralV12(candidate: unknown): void {
        assert.equal(candidate, referral);
        consumed = true;
      },
    }),
  });
}

function sink(log: string[]): FinalV12TemporalFrameSink {
  let frame: unknown;
  return Object.freeze({
    openUnknownCommitFrameV12(): unknown {
      frame = Object.freeze(Object.create(null));
      return frame;
    },
    attachB1ContributionV12(candidate: unknown): void {
      log.push("attach:b1");
      frame ??= candidate;
      assert.equal(candidate, frame);
    },
    attachB2ContributionV12(candidate: unknown): void {
      log.push("attach:b2");
      assert.equal(candidate, frame);
    },
    attachB3ContributionV12(candidate: unknown): void {
      log.push("attach:b3");
      assert.equal(candidate, frame);
    },
    sealUnknownCommitFrameV12(candidate: unknown): void {
      log.push("seal");
      assert.equal(candidate, frame);
    },
    invalidateUnknownCommitFrameV12(candidate: unknown): void {
      log.push("invalidate");
      frame ??= candidate;
      assert.equal(candidate, frame);
    },
  });
}

test("temporal carrier validates all owners, then consumes B1 -> B2 -> B3 and seals once", () => {
  const log: string[] = [];
  const carrier = createFinalV12UnknownCommitTemporalCarrier(
    owner("b1", log), owner("b2", log), owner("b3", log), sink(log),
  );
  assert.deepEqual(Reflect.ownKeys(carrier), ["observeSameSnapshotV12"]);
  assert.equal(carrier.observeSameSnapshotV12(), undefined);
  assert.deepEqual(log, [
    "validate:b1", "validate:b2", "validate:b3",
    "consume:b1", "attach:b1",
    "consume:b2", "attach:b2",
    "consume:b3", "attach:b3", "seal",
  ]);
  assert.throws(() => carrier.observeSameSnapshotV12(), /replayed/);
  assert.throws(() => carrier.observeSameSnapshotV12.call({}), /forged/);
});

test("validation and partial-consumption failures invalidate the private frame", () => {
  for (const [failureOwner, failurePoint] of [
    ["b2", "validate"],
    ["b2", "consume"],
  ] as const) {
    const log: string[] = [];
    const carrier = createFinalV12UnknownCommitTemporalCarrier(
      owner("b1", log),
      owner("b2", log, failurePoint),
      owner("b3", log),
      sink(log),
    );
    assert.throws(() => carrier.observeSameSnapshotV12(), new RegExp(`${failurePoint}:${failureOwner}`));
    assert.equal(log.at(-1), "invalidate");
    assert.equal(log.includes("seal"), false);
    assert.throws(() => carrier.observeSameSnapshotV12(), /replayed/);
  }
});


test("fresh receiver forgery rejects before consuming the real carrier", () => {
  const log: string[] = [];
  const carrier = createFinalV12UnknownCommitTemporalCarrier(owner("b1", log), owner("b2", log), owner("b3", log), sink(log));
  assert.throws(() => carrier.observeSameSnapshotV12.call({}), { name: "TypeError", message: "temporal carrier receiver is forged" });
  assert.deepEqual(log, []);
  assert.equal(carrier.observeSameSnapshotV12(), undefined);
  assert.equal(log.at(-1), "seal");
  assert.throws(() => carrier.observeSameSnapshotV12(), { name: "TypeError", message: "temporal carrier is replayed" });
});

test("failed frame opening invalidates all owners without inventing a frame", () => {
  const log: string[] = [], owners = [owner("b1", log), owner("b2", log), owner("b3", log)] as const;
  const primary = new Error("open failed"), original = sink(log);
  const carrier = createFinalV12UnknownCommitTemporalCarrier(...owners, {
    ...original,
    openUnknownCommitFrameV12() { throw primary; },
    invalidateUnknownCommitFrameV12() { log.push("unexpected-frame-invalidation"); },
  });
  assert.throws(() => carrier.observeSameSnapshotV12(), error => error === primary);
  assert.deepEqual(log, []);
  for (const captured of owners) assert.throws(() => captured.acceptor.validateOwnerReferralV12(captured.referral, undefined, "B1"), /invalid/);
  assert.throws(() => carrier.observeSameSnapshotV12(), /replayed/);
});
