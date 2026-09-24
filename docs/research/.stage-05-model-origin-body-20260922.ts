// Proposed pure codec-provenance assertion. This proves neither deployment
// selection nor same-source client wiring; those remain composition obligations.
export function assertCanonicalFinalV12ModelProfileOriginCandidate(profile:CanonicalFinalV12ModelProfile):void {
  if(!trustedProfiles.has(profile))throw invalid('profile','must be minted by this model codec');
}
