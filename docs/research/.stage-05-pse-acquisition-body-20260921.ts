// Concrete C08 provider splice only. This private function performs neither
// semantic dispatch nor lifecycle minting; the complete C01-C12 sequence must
// call it after native admission and before any owner's semantic method.
import type {
  CompletedPSEIntrinsicFactoryCandidate,
  CompletedPSEIntrinsicRoleCandidate,
} from './.stage-05-pse-acquisition-owner-20260921.ts';
import type {
  RegistryJointDatabaseSessionLifetimeV12,
  RegistryJointDatabaseSessionLifetimeAcceptorV12,
} from './.stage-05-frame-auth-literal-draft-20260921.ts';

interface CompletedPSEAcquisitionLedgerCandidate {
  pse: CompletedPSEIntrinsicRoleCandidate | null;
}

function acquireCompletedPSEIntrinsicCandidate(
  state: BetterCleanupStateCandidate,
  ledger: CompletedPSEAcquisitionLedgerCandidate,
  factory: CompletedPSEIntrinsicFactoryCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if (state.raw === null || state.cleanupStarted || !state.startDispatched || ledger.pse !== null) {
    throw new TypeError('Completed PSE acquisition is unavailable');
  }
  const pse = factory.createCompletedPSEIntrinsic(lifetime, acceptor, state.raw);
  factory.assertCompletedPSEIntrinsicRole(pse, lifetime, acceptor);
  ledger.pse = pse;
}
