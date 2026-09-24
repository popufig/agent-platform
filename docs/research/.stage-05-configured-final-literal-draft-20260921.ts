// Configured-private frame/outer-resolution body only, not the whole F13/C3
// provider. No public frame, pair half, target, class or consume API is exported.
import { createRegistryAdminPolicyUnknownCommitFramePairV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type {
  RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12,
  RegistryAdminPolicyUnknownCommitFrameTargetV12,
  RegistryAdminPolicyUnknownCommitFrameTargetAcceptorV12,
  RegistryAdminPolicyUnknownCommitInvocationV12,
} from './.stage-05-frame-auth-literal-draft-20260921.ts';

type ConfiguredClassCandidate = 'UNKNOWN' | 'EXACT_CURRENT' | 'CLEAN_ABSENCE' |
  'FOREIGN_COLLISION' | 'CORRUPT_STORED_STATE';
interface ConfiguredFrameCandidate {
  durable: ConfiguredClassCandidate;
  targetPhase: 'NEW' | 'RESERVED' | 'TERMINAL';
  consumed: boolean;
  collaboratorReturned: boolean;
  retirementSucceeded: boolean;
}

// This private creator is a body-generation unit. Its proposed private resolve
// operands are not selected F13 input/output declarations or a new seam.
function createConfiguredFrameCoreCandidate(collaborator: RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12) {
  // Capture the required collaborator before minting target, acceptor or pair.
  // Genuine foreign origin remains a source/wiring proof, not a shape claim.
  if (typeof collaborator !== 'object' || collaborator === null) throw new TypeError('Configured collaborator is required');
  const method = Object.getOwnPropertyDescriptor(collaborator, 'classifyUnknownCommit');
  if (!method || !('value' in method) || typeof method.value !== 'function') throw new TypeError('Configured collaborator requires its own method');
  const classify = method.value as RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12['classifyUnknownCommit'];
  const frame: ConfiguredFrameCandidate = {
    durable: 'UNKNOWN', targetPhase: 'NEW', consumed: false,
    collaboratorReturned: false, retirementSucceeded: false,
  };
  const targetFrames = new WeakMap<object, ConfiguredFrameCandidate>();
  const invocationFrames = new WeakMap<object, ConfiguredFrameCandidate>();
  // Decision #72 distinguishes final outer resolution from the inner temporal
  // classifier call. This body still is not the complete public F13 writer.
  let resolutionStarted = false;
  let outerState: 'READY' | 'IN_FLIGHT' | 'SUCCEEDED' | 'FAILED' = 'READY';
  let finalPrimary: unknown;
  let primary: unknown;
  let failed = false;
  let ledger: readonly unknown[] = Object.freeze([]);
  const reentry = new Error('Configured resolution is already in flight');
  const closed = new Error('Configured resolution is closed');
  const nonVoid = new TypeError('Configured collaborator must return synchronous void');
  const noCurrent = new TypeError('Configured collaborator returned without exact current completion');
  const badTarget = new TypeError('Configured target is not live and genuine');
  const badConsume = new TypeError('Configured exact-current consume is not available');
  function assertTarget(receiver: object): void {
    if (targetFrames.get(receiver) !== frame || !resolutionStarted ||
        frame.targetPhase !== 'RESERVED' || frame.durable !== 'UNKNOWN') throw badTarget;
  }
  const target: RegistryAdminPolicyUnknownCommitFrameTargetV12 = Object.freeze({
    recordExactCurrentCompletionInConfiguredFrame(this: RegistryAdminPolicyUnknownCommitFrameTargetV12): void {
      assertTarget(this);
      frame.durable = 'EXACT_CURRENT';
    },
    recordCleanAbsenceInConfiguredFrame(this: RegistryAdminPolicyUnknownCommitFrameTargetV12): void {
      assertTarget(this);
      frame.durable = 'CLEAN_ABSENCE';
    },
    recordForeignCollisionInConfiguredFrame(this: RegistryAdminPolicyUnknownCommitFrameTargetV12): void {
      assertTarget(this);
      frame.durable = 'FOREIGN_COLLISION';
    },
    recordCorruptStoredStateInConfiguredFrame(this: RegistryAdminPolicyUnknownCommitFrameTargetV12): void {
      assertTarget(this);
      frame.durable = 'CORRUPT_STORED_STATE';
    },
  });
  targetFrames.set(target, frame);
  const targetAcceptor: RegistryAdminPolicyUnknownCommitFrameTargetAcceptorV12 = Object.freeze({
    acceptUnknownCommitFrameTarget(this: RegistryAdminPolicyUnknownCommitFrameTargetAcceptorV12,
      value: RegistryAdminPolicyUnknownCommitFrameTargetV12): void {
      if (this !== targetAcceptor || targetFrames.get(value) !== frame ||
          !resolutionStarted || frame.targetPhase !== 'NEW' || frame.durable !== 'UNKNOWN') throw badTarget;
      frame.targetPhase = 'RESERVED';
    },
  });
  const pair = createRegistryAdminPolicyUnknownCommitFramePairV12({ targetAcceptor });
  function terminalizeTarget(): void {
    if (frame.targetPhase === 'TERMINAL') throw badTarget;
    frame.targetPhase = 'TERMINAL';
  }
  function consumeExactCurrent(): void {
    if (frame.durable !== 'EXACT_CURRENT' || frame.targetPhase !== 'TERMINAL' || frame.consumed ||
        !frame.collaboratorReturned || !frame.retirementSucceeded || failed) throw badConsume;
    frame.consumed = true;
  }
  const facade = Object.freeze({
    resolve(this: object, originalUnknown: unknown, retainedSuccess: unknown): unknown {
      if (this !== facade) throw new TypeError('Configured resolution receiver is not genuine');
      if (outerState === 'FAILED') throw finalPrimary;
      if (outerState === 'SUCCEEDED') throw closed;
      if (outerState === 'IN_FLIGHT') throw reentry;
      outerState = 'IN_FLIGHT';
      try {
        resolutionStarted = true;
        primary = originalUnknown;
        const subordinates: unknown[] = [];
        let invocation: RegistryAdminPolicyUnknownCommitInvocationV12 | undefined;
        let issued = false;
        try {
          invocation = pair.issuer.issueUnknownCommitInvocation(target);
          issued = true;
          invocationFrames.set(invocation, frame);
          const result = Reflect.apply(classify, collaborator, [invocation]);
          if (result !== undefined) throw nonVoid;
          frame.collaboratorReturned = true;
          // A normal return cannot release absence/foreign/corrupt/UNKNOWN.
          if ((frame.durable as ConfiguredClassCandidate) !== 'EXACT_CURRENT') throw noCurrent;
        } catch (error) {
          failed = true;
          if (frame.durable === 'UNKNOWN') {
            primary = originalUnknown;
            subordinates.push(error);
          } else {
            // Valid R failure arms throw their already-created semantic primary;
            // an exact-current cleanup failure is likewise forwarded unchanged.
            primary = error;
          }
        } finally {
          try {
            if (issued) {
              try {
                pair.issuer.retireUnknownCommitInvocation(invocation!);
                frame.retirementSucceeded = true;
              } catch (error) {
                if (failed) subordinates.push(error);
                else { failed = true; primary = error; }
              }
            }
          } finally {
            terminalizeTarget();
          }
        }
        ledger = Object.freeze(subordinates);
        if (failed) throw primary;
        consumeExactCurrent();
        outerState = 'SUCCEEDED';
        return retainedSuccess;
      } catch (error) {
        finalPrimary = error;
        outerState = 'FAILED';
        throw finalPrimary;
      }
    },
  });
  return facade;
}
