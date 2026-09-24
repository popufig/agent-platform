// U13 uses the same C04 ledger position, with one distinct opaque A construction.
import type { CompletedAU13DatabaseConstructionCandidate,CompletedAU13DatabaseRoleCandidate } from './.stage-05-a-u13-database-draft-20260922.ts';
interface AU13AcquisitionLedgerCandidate { aLocal:CompletedAU13DatabaseRoleCandidate|null }
function acquireCompletedAU13Candidate(
  state:BetterCleanupStateCandidate,
  ledger:AU13AcquisitionLedgerCandidate,
  factory:CompletedAU13DatabaseConstructionCandidate,
  lifetime:RegistryJointDatabaseSessionLifetimeV12,
  acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,
):void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.aLocal!==null)throw new TypeError('Completed U13 A acquisition unavailable');
  const aLocal=factory.createCompletedAU13DatabaseRole(lifetime,acceptor,state.raw);
  factory.assertCompletedAU13DatabaseRole(aLocal,lifetime,acceptor);
  ledger.aLocal=aLocal;
}
