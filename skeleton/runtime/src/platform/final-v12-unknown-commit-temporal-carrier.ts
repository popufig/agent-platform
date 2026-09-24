/** Fixed B1 -> B2 -> B3 same-snapshot temporal carrier. */
export interface FinalV12TemporalOwnerReferralAcceptor {
  validateOwnerReferralV12(referral: unknown, frame: unknown, ownerKind: "B1" | "B2" | "B3"): void;
  consumeOwnerReferralV12(referral: unknown, frame: unknown): unknown;
  validateOwnerContributionV12(contribution: unknown, frame: unknown): void;
  invalidateOwnerReferralV12(referral: unknown): void;
}

/** Construction-private provider guard; both inputs are opaque identities, never rows or scope DTOs. */
export interface FinalV12TemporalSnapshotGuard {
  assertOwnerSnapshotV12(frame: unknown, ownerRole: unknown): void;
}

export interface FinalV12TemporalFrameSink {
  openUnknownCommitFrameV12(): unknown;
  attachB1ContributionV12(frame: unknown, ownerSealedContribution: unknown): void;
  attachB2ContributionV12(frame: unknown, ownerSealedContribution: unknown): void;
  attachB3ContributionV12(frame: unknown, ownerSealedContribution: unknown): void;
  sealUnknownCommitFrameV12(frame: unknown): void;
  invalidateUnknownCommitFrameV12(frame: unknown): void;
}

export interface FinalV12UnknownCommitTemporalCarrier {
  observeSameSnapshotV12(): void;
}

export type FinalV12CapturedTemporalOwner = Readonly<{
  readonly referral: unknown;
  readonly acceptor: FinalV12TemporalOwnerReferralAcceptor;
}>;

export function createFinalV12UnknownCommitTemporalCarrier(
  b1: FinalV12CapturedTemporalOwner,
  b2: FinalV12CapturedTemporalOwner,
  b3: FinalV12CapturedTemporalOwner,
  sink: FinalV12TemporalFrameSink,
): FinalV12UnknownCommitTemporalCarrier {
  const owners = Object.freeze([
    Object.freeze({ referral: b1.referral, acceptor: b1.acceptor }),
    Object.freeze({ referral: b2.referral, acceptor: b2.acceptor }),
    Object.freeze({ referral: b3.referral, acceptor: b3.acceptor }),
  ] as const);
  let used = false;
  const carrier = Object.create(null) as FinalV12UnknownCommitTemporalCarrier;
  Object.defineProperty(carrier, "observeSameSnapshotV12", {
    enumerable: true,
    value: function observeSameSnapshotV12(this: FinalV12UnknownCommitTemporalCarrier): void {
      if (this !== carrier) throw new TypeError("temporal carrier receiver is forged");
      if (used) throw new TypeError("temporal carrier is replayed");
      used = true;
      let frame: unknown;
      let frameReturned = false;
      try {
        frame = sink.openUnknownCommitFrameV12();
        frameReturned = true;
        if (typeof frame !== "object" || frame === null || Object.getPrototypeOf(frame) !== null ||
            !Object.isFrozen(frame) || Reflect.ownKeys(frame).length !== 0) {
          throw new TypeError("temporal frame must be an opaque provider identity");
        }
        for (const [index, owner] of owners.entries()) {
          if (owner.acceptor.validateOwnerReferralV12(owner.referral, frame, (["B1", "B2", "B3"] as const)[index]!) !== undefined) {
            throw new TypeError("temporal owner validation must complete synchronously");
          }
        }
        const consume = (owner: FinalV12CapturedTemporalOwner): unknown => {
          const contribution = owner.acceptor.consumeOwnerReferralV12(owner.referral, frame);
          if (owner.acceptor.validateOwnerContributionV12(contribution, frame) !== undefined) {
            throw new TypeError("temporal owner contribution must be synchronously validated");
          }
          return contribution;
        };
        const sync = (value: void): void => {
          if (value !== undefined) throw new TypeError("temporal sink must complete synchronously");
        };
        sync(sink.attachB1ContributionV12(
          frame,
          consume(owners[0]),
        ));
        sync(sink.attachB2ContributionV12(
          frame,
          consume(owners[1]),
        ));
        sync(sink.attachB3ContributionV12(
          frame,
          consume(owners[2]),
        ));
        sync(sink.sealUnknownCommitFrameV12(frame));
      } catch (cause) {
        for (const owner of owners) {
          try { owner.acceptor.invalidateOwnerReferralV12(owner.referral); } catch { /* preserve primary failure */ }
        }
        try {
          if (frameReturned) sink.invalidateUnknownCommitFrameV12(frame);
        } catch {
          // The original owner/sink failure remains authoritative.
        }
        throw cause;
      }
    },
  });
  return Object.freeze(carrier);
}
