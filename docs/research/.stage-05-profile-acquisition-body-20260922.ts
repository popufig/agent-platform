// Fixed completed C03 acquisition; no profile SQL or semantic dispatch here.
import type { CompletedProfileConstructionCandidate,CompletedProfileRoleCandidate } from './.stage-05-profile-owner-draft-20260922.ts';
interface ProfileAcquisitionLedgerCandidate { profile:CompletedProfileRoleCandidate|null }
function acquireCompletedProfileCandidate(
  state:BetterCleanupStateCandidate,
  ledger:ProfileAcquisitionLedgerCandidate,
  factory:CompletedProfileConstructionCandidate,
  lifetime:RegistryJointDatabaseSessionLifetimeV12,
  acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,
):void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.profile!==null)throw new TypeError('Completed profile acquisition unavailable');
  const profile=factory.createCompletedProfileRole(lifetime,acceptor,state.raw);
  factory.assertCompletedProfileRole(profile,lifetime,acceptor);
  ledger.profile=profile;
}
