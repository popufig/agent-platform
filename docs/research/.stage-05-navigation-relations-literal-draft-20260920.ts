// Research-only R-private residual relations, not navigation admission/retry.
// Inputs must be complete, decoded, same-snapshot authenticated B2/B3 evidence.
// B2 owns Request/binding semantics. B3 owns Action arms and complete plans.
export {};
interface NavigationRequestForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly navigationRequestId: string;
  readonly originActorId: string;
  readonly originActorAssertionId: string;
  readonly originTraceId: string;
  readonly canonicalRequestDigest: Uint8Array;
}
interface NavigationBindingForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly navigationRequestId: string;
  readonly adminMutationId: string;
}
interface NavigationActionForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly navigationRequestId: string;
  readonly originActorId: string;
  readonly originActorAssertionId: string;
  readonly originTraceId: string;
  readonly actionInputDigest: Uint8Array;
}
interface NavigationAttemptForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly ownerMutationId: string;
}

function navigationActionRelationsMatchV12(
  requests: readonly NavigationRequestForRV12[],
  bindings: readonly NavigationBindingForRV12[],
  actions: readonly NavigationActionForRV12[],
  attempts: readonly NavigationAttemptForRV12[],
): boolean {
  // Both Request id and Action id are globally UNIQUE in the actual tables.
  // Admin id is the globally unique mutation identity; scope is still compared.
  const byRequest = new Map<string, NavigationRequestForRV12>();
  for (const request of requests) {
    if (byRequest.has(request.navigationRequestId)) return false;
    byRequest.set(request.navigationRequestId, request);
  }
  const byAdmin = new Map<string, NavigationBindingForRV12>();
  for (const binding of bindings) {
    if (byAdmin.has(binding.adminMutationId)) return false;
    const request = byRequest.get(binding.navigationRequestId);
    if (request === undefined || binding.orgId !== request.orgId || binding.agentId !== request.agentId ||
        binding.sessionId !== request.sessionId) return false;
    byAdmin.set(binding.adminMutationId, binding);
  }
  const byAction = new Map<string, NavigationActionForRV12>();
  const actionByRequest = new Set<string>();
  for (const action of actions) {
    if (byAction.has(action.actionId) || actionByRequest.has(action.navigationRequestId)) return false;
    const request = byRequest.get(action.navigationRequestId);
    if (request === undefined || action.orgId !== request.orgId || action.agentId !== request.agentId ||
        action.sessionId !== request.sessionId || action.originActorId !== request.originActorId ||
        action.originActorAssertionId !== request.originActorAssertionId || action.originTraceId !== request.originTraceId) return false;
    // Compare every raw digest byte. This is a necessary retained source
    // correlation, NOT complete canonical request/plan byte equality.
    if (action.actionInputDigest.length !== 32 || request.canonicalRequestDigest.length !== 32) return false;
    for (let i = 0; i < 32; i++) {
      if (action.actionInputDigest[i] !== request.canonicalRequestDigest[i]) return false;
    }
    byAction.set(action.actionId, action);
    actionByRequest.add(action.navigationRequestId);
  }
  const ownersByAction = new Map<string, Set<string>>();
  for (const attempt of attempts) {
    const action = byAction.get(attempt.actionId);
    const binding = byAdmin.get(attempt.ownerMutationId);
    if (action === undefined || binding === undefined || attempt.orgId !== action.orgId ||
        attempt.agentId !== action.agentId || attempt.sessionId !== action.sessionId ||
        binding.navigationRequestId !== action.navigationRequestId) return false;
    // Binding and Action were independently scoped to this exact Request
    // above, so another binding-to-attempt scope comparison is redundant.
    let owners = ownersByAction.get(action.actionId);
    if (owners === undefined) { owners = new Set(); ownersByAction.set(action.actionId, owners); }
    if (owners.has(attempt.ownerMutationId)) return false;
    owners.add(attempt.ownerMutationId);
  }
  // A retained Action needs physical attempt evidence. A Request binding does
  // not: its owner may fail before Action birth. First-plan anchor/dense plan
  // and all attempted owners' outcomes remain separately B3/B2-owned duties.
  for (const action of actions) if (!ownersByAction.has(action.actionId)) return false;
  return true;
}
