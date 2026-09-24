// Research-only R-private relation unit, not an exported reader or final R API.
// Call only after authenticating all complete owner evidence for this operation,
// phase and F04. Inputs here are already decoded immutable owner-private facts.
export {};

interface AFleetBindingIdentityForRV12 {
  readonly bindingId: string;
  readonly bindingDigest: string;
  readonly bindingPublicationEpoch: bigint;
  readonly scopeId: string;
  readonly declaredMemberCount: bigint;
}
interface B1FleetBatchBindingForRV12 {
  readonly bindingId: string;
  readonly bindingDigest: string;
  readonly bindingPublicationEpoch: bigint;
  readonly scopeId: string;
  readonly declaredMemberCount: bigint;
}
interface AFleetMemberForRV12 {
  readonly bindingId: string;
  readonly bindingDigest: string;
  readonly bindingPublicationEpoch: bigint;
  readonly memberOrdinal: bigint;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}
interface B1FleetRouteMemberForRV12 {
  readonly bindingId: string;
  readonly bindingDigest: string;
  readonly bindingPublicationEpoch: bigint;
  readonly memberOrdinal: bigint;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}

// This private boolean adjudicates only these two already-observed relations.
// It is not an owner evidence value, a durable class or a global success bit.
function fleetBindingRelationsMatchV12(
  bindings: readonly AFleetBindingIdentityForRV12[],
  members: readonly AFleetMemberForRV12[],
  batches: readonly B1FleetBatchBindingForRV12[],
  routes: readonly B1FleetRouteMemberForRV12[],
): boolean {
  // Nested exact primitive keys preserve tuple boundaries without hashing,
  // locale normalization, ambiguous concatenation or integer narrowing.
  const byBinding = new Map<string, Map<string, Map<bigint, AFleetBindingIdentityForRV12>>>();
  for (const binding of bindings) {
    let byDigest = byBinding.get(binding.bindingId);
    if (byDigest === undefined) { byDigest = new Map(); byBinding.set(binding.bindingId, byDigest); }
    let byEpoch = byDigest.get(binding.bindingDigest);
    if (byEpoch === undefined) { byEpoch = new Map(); byDigest.set(binding.bindingDigest, byEpoch); }
    if (byEpoch.has(binding.bindingPublicationEpoch)) return false;
    byEpoch.set(binding.bindingPublicationEpoch, binding);
  }
  const byMember = new Map<string, Map<string, Map<bigint, Map<bigint, AFleetMemberForRV12>>>>();
  for (const member of members) {
    if (!byBinding.get(member.bindingId)?.get(member.bindingDigest)?.has(member.bindingPublicationEpoch)) return false;
    let byDigest = byMember.get(member.bindingId);
    if (byDigest === undefined) { byDigest = new Map(); byMember.set(member.bindingId, byDigest); }
    let byEpoch = byDigest.get(member.bindingDigest);
    if (byEpoch === undefined) { byEpoch = new Map(); byDigest.set(member.bindingDigest, byEpoch); }
    let byOrdinal = byEpoch.get(member.bindingPublicationEpoch);
    if (byOrdinal === undefined) { byOrdinal = new Map(); byEpoch.set(member.bindingPublicationEpoch, byOrdinal); }
    if (byOrdinal.has(member.memberOrdinal)) return false;
    byOrdinal.set(member.memberOrdinal, member);
  }
  for (const batch of batches) {
    const binding = byBinding.get(batch.bindingId)?.get(batch.bindingDigest)?.get(batch.bindingPublicationEpoch);
    if (binding === undefined || binding.scopeId !== batch.scopeId ||
        binding.declaredMemberCount !== batch.declaredMemberCount) return false;
  }
  for (const route of routes) {
    const member = byMember.get(route.bindingId)?.get(route.bindingDigest)
      ?.get(route.bindingPublicationEpoch)?.get(route.memberOrdinal);
    if (member === undefined || member.orgId !== route.orgId || member.agentId !== route.agentId ||
        member.sessionId !== route.sessionId || member.configVersion !== route.configVersion ||
        member.configurationDigest !== route.configurationDigest ||
        member.resolvedBundleDigest !== route.resolvedBundleDigest) return false;
  }
  return true;
}
