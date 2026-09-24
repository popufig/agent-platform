// Research-only R-private comparison of independently authenticated B2/B3
// projections. Not provider authorization, canonical decoding or publication.
export {};
interface InteractionEventForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly sourceApplicationId: string;
  readonly sourceInstallationId: string;
  readonly sourceConversationId: string;
  readonly sourceEventId: string;
  readonly eventKind: 'INGRESS' | 'STEERING';
  readonly acceptedOwnerMutationId: string;
  readonly originActorId: string;
  readonly originActorAssertionId: string;
  readonly originTraceId: string;
  readonly canonicalRequestDigest: Uint8Array;
  readonly consumed: boolean;
}
interface InteractionActionForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly sourceApplicationId: string;
  readonly sourceInstallationId: string;
  readonly sourceConversationId: string;
  readonly sourceEventId: string;
  readonly actionKind: 'TURN_INGRESS_USER' | 'TURN_STEERING_USER';
  readonly originActorId: string;
  readonly originActorAssertionId: string;
  readonly originTraceId: string;
  readonly actionInputDigest: Uint8Array;
}
interface InteractionAttemptForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly ownerMutationId: string;
}

function interactionActionRelationsMatchV12(
  events: readonly InteractionEventForRV12[],
  actions: readonly InteractionActionForRV12[],
  attempts: readonly InteractionAttemptForRV12[],
): boolean {
  // Seven independent BINARY coordinates: S plus the indivisible provider
  // four-tuple. No concatenated namespace, normalizer, digest or global event id.
  const byOrg = new Map<string, Map<string, Map<string, Map<string, Map<string, Map<string, Map<string, InteractionEventForRV12>>>>>>>();
  for (const event of events) {
    let agents = byOrg.get(event.orgId);
    if (agents === undefined) { agents = new Map(); byOrg.set(event.orgId, agents); }
    let sessions = agents.get(event.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(event.agentId, sessions); }
    let apps = sessions.get(event.sessionId);
    if (apps === undefined) { apps = new Map(); sessions.set(event.sessionId, apps); }
    let installs = apps.get(event.sourceApplicationId);
    if (installs === undefined) { installs = new Map(); apps.set(event.sourceApplicationId, installs); }
    let conversations = installs.get(event.sourceInstallationId);
    if (conversations === undefined) { conversations = new Map(); installs.set(event.sourceInstallationId, conversations); }
    let ids = conversations.get(event.sourceConversationId);
    if (ids === undefined) { ids = new Map(); conversations.set(event.sourceConversationId, ids); }
    if (ids.has(event.sourceEventId)) return false;
    ids.set(event.sourceEventId, event);
  }
  const byAction = new Map<string, InteractionActionForRV12>();
  const sourceByAction = new Map<string, InteractionEventForRV12>();
  const claimed = new Set<InteractionEventForRV12>();
  for (const action of actions) {
    if (byAction.has(action.actionId)) return false;
    const event = byOrg.get(action.orgId)?.get(action.agentId)?.get(action.sessionId)
      ?.get(action.sourceApplicationId)?.get(action.sourceInstallationId)?.get(action.sourceConversationId)?.get(action.sourceEventId);
    if (event === undefined || claimed.has(event) || event.consumed !== true ||
        event.eventKind !== (action.actionKind === 'TURN_INGRESS_USER' ? 'INGRESS' : 'STEERING') ||
        event.originActorId !== action.originActorId || event.originActorAssertionId !== action.originActorAssertionId ||
        event.originTraceId !== action.originTraceId) return false;
    if (event.canonicalRequestDigest.length !== 32 || action.actionInputDigest.length !== 32) return false;
    for (let i = 0; i < 32; i++) {
      if (event.canonicalRequestDigest[i] !== action.actionInputDigest[i]) return false;
    }
    byAction.set(action.actionId, action);
    sourceByAction.set(action.actionId, event);
    claimed.add(event);
  }
  const attempted = new Set<string>();
  for (const attempt of attempts) {
    const action = byAction.get(attempt.actionId);
    const event = sourceByAction.get(attempt.actionId);
    if (action === undefined || event === undefined || attempted.has(attempt.actionId) ||
        attempt.orgId !== action.orgId || attempt.agentId !== action.agentId || attempt.sessionId !== action.sessionId ||
        attempt.ownerMutationId !== event.acceptedOwnerMutationId) return false;
    attempted.add(attempt.actionId);
  }
  for (const action of actions) if (!attempted.has(action.actionId)) return false;
  for (const event of events) if (event.consumed && !claimed.has(event)) return false;
  // CONSUMED is irreversible Action claim, not publication. A complete retained
  // attempt can be PENDING/ABORTED/COMMITTED according to separate B3 predicates.
  // Neither ingress nor steering gains navigation's cross-owner attempt reuse.
  return true;
}
