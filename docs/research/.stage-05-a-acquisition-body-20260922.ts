// Fixed standard C04 intrinsic acquisition candidate; U13 is a separate input.
import type { CompletedAStandardConstructionCandidate,CompletedALocalIntrinsicRoleCandidate } from './.stage-05-a-standard-draft-20260922.ts';
interface AStandardAcquisitionLedgerCandidate { aLocal:CompletedALocalIntrinsicRoleCandidate|null }
function acquireCompletedAStandardCandidate(
  state:BetterCleanupStateCandidate,
  ledger:AStandardAcquisitionLedgerCandidate,
  factory:CompletedAStandardConstructionCandidate,
  lifetime:RegistryJointDatabaseSessionLifetimeV12,
  acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,
):void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.aLocal!==null)throw new TypeError('Completed A acquisition unavailable');
  const aLocal=factory.createCompletedALocalIntrinsicRole(lifetime,acceptor,state.raw);
  factory.assertCompletedALocalIntrinsicRole(aLocal,lifetime,acceptor);
  ledger.aLocal=aLocal;
}
