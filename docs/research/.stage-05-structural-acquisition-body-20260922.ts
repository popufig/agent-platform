// Fixed C01 and A02 splices for the later complete acquisition vectors.
// Neither splice dispatches structural semantics or proves that omitted owner
// positions have run. The complete provider still owns the all-owner barrier.
import type {
  CompletedStructuralConstructionCandidate,
  ActiveStructuralConstructionCandidate,
  ControlPlanePublicationStructuralSessionRoleV12,
} from './.stage-05-structural-owner-draft-20260922-r2.ts';

interface StructuralAcquisitionLedgerCandidate {
  structural: ControlPlanePublicationStructuralSessionRoleV12 | null;
}
function acquireCompletedStructuralCandidate(
  state: BetterCleanupStateCandidate,
  ledger: StructuralAcquisitionLedgerCandidate,
  factory: CompletedStructuralConstructionCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.structural!==null) {
    throw new TypeError('Completed structural acquisition unavailable');
  }
  const structural=factory.createCompletedStructuralRole(lifetime,acceptor,state.raw);
  factory.assertCompletedStructuralRole(structural,lifetime,acceptor);
  ledger.structural=structural;
}
function acquireActiveStructuralCandidate(
  state: NodeCleanupStateCandidate,
  ledger: StructuralAcquisitionLedgerCandidate,
  factory: ActiveStructuralConstructionCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.structural!==null) {
    throw new TypeError('Active structural acquisition unavailable');
  }
  const structural=factory.createActiveStructuralRole(lifetime,acceptor,state.raw);
  factory.assertActiveStructuralRole(structural,lifetime,acceptor);
  ledger.structural=structural;
}
