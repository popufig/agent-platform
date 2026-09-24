// Research-only R-private relation body. This is neither an exported reader
// nor a classifier. Call only after authenticating complete, non-corrupt PS/A
// evidence for the same operation/phase/F04. Source owners retain native reads,
// exact byte/domain decoding, selection coverage and immutable issuance.
export {};

interface PSServiceParentForRCandidate {
  readonly servicePrincipalId: string;
}
interface AFleetServiceParentsForRCandidate {
  readonly rotateOperationServicePrincipalIds: readonly string[];
  readonly rotateRecoveryServicePrincipalIds: readonly string[];
  readonly scopeClaimRecoveryServicePrincipalIds: readonly string[];
}

// These three fields map only to the three known A-owned non-FK service
// positions. They are not a generic table/field registry or all service facts.
// Strings are already losslessly decoded Unicode scalars. Exact JS equality
// therefore preserves their UTF-8/BINARY distinction without normalization.
function fleetServiceParentsMatchCandidate(
  parent: PSServiceParentForRCandidate,
  children: AFleetServiceParentsForRCandidate,
): boolean {
  for (const servicePrincipalId of children.rotateOperationServicePrincipalIds) {
    if (servicePrincipalId !== parent.servicePrincipalId) return false;
  }
  for (const servicePrincipalId of children.rotateRecoveryServicePrincipalIds) {
    if (servicePrincipalId !== parent.servicePrincipalId) return false;
  }
  for (const servicePrincipalId of children.scopeClaimRecoveryServicePrincipalIds) {
    if (servicePrincipalId !== parent.servicePrincipalId) return false;
  }
  return true;
}
