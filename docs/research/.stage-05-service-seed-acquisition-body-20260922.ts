// Fixed completed C02 acquisition. P_SERVICE proves its sole parent row;
// child attribution correlations remain with the child semantic owners.
// This splice does no semantic work and receives a factory, not a seed token.
import type {
  CompletedServiceSeedConstructionCandidate,
  CompletedServiceSeedRoleCandidate,
} from './.stage-05-service-seed-owner-draft-20260922.ts';

interface ServiceSeedAcquisitionLedgerCandidate {
  serviceSeed: CompletedServiceSeedRoleCandidate | null;
}
function acquireCompletedServiceSeedCandidate(
  state: BetterCleanupStateCandidate,
  ledger: ServiceSeedAcquisitionLedgerCandidate,
  factory: CompletedServiceSeedConstructionCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.serviceSeed!==null) {
    throw new TypeError('Completed service-seed acquisition unavailable');
  }
  const serviceSeed=factory.createCompletedServiceSeedRole(lifetime,acceptor,state.raw);
  factory.assertCompletedServiceSeedRole(serviceSeed,lifetime,acceptor);
  ledger.serviceSeed=serviceSeed;
}
