// Research-only B3-local retained Runtime source relation. All byte operands
// are owned copies from native decoding/full plan reconstruction, not callers.
import { createHash } from 'node:crypto';
export {};

interface RuntimeActionV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly actionKind: string;
  readonly producerServiceIdentity: string | null;
}
interface RuntimeMessagePlanV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly entryType: string;
  readonly messageRole: string | null;
  readonly canonicalBodyBytes: Uint8Array;
}
interface RuntimeProducerRowV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly producerEvidenceId: string;
  readonly producerServiceIdentity: string;
  readonly canonicalMessageBytes: Uint8Array;
  readonly canonicalMessageDigest: Uint8Array;
  readonly consumptionNonce: Uint8Array;
  readonly consumedAtMs: bigint;
}

function runtimeProducerRelationsMatchV12(
  actions: readonly RuntimeActionV12[],
  messages: readonly RuntimeMessagePlanV12[],
  producers: readonly RuntimeProducerRowV12[],
): boolean {
  const byAction = new Map<string, RuntimeActionV12>();
  for (const action of actions) {
    if (byAction.has(action.actionId)) return false;
    byAction.set(action.actionId, action);
  }
  const byMessage = new Map<string, RuntimeMessagePlanV12>();
  for (const message of messages) {
    const action = byAction.get(message.actionId);
    if (byMessage.has(message.actionId) || action === undefined || action.actionKind !== 'TURN_RUNTIME_OUTPUT' ||
        action.orgId !== message.orgId || action.agentId !== message.agentId || action.sessionId !== message.sessionId ||
        message.entryType !== 'message' || (message.messageRole !== 'assistant' && message.messageRole !== 'toolResult')) return false;
    byMessage.set(message.actionId, message);
  }
  const byProducer = new Map<string, RuntimeProducerRowV12>();
  const domains = new Map<string, Map<string, Map<string, {
    evidence: Set<string>; nonceByOwner: Map<string, Set<string>>;
  }>>>();
  for (const producer of producers) {
    const action = byAction.get(producer.actionId);
    const message = byMessage.get(producer.actionId);
    if (byProducer.has(producer.actionId) || action === undefined || message === undefined ||
        producer.orgId !== action.orgId || producer.agentId !== action.agentId || producer.sessionId !== action.sessionId ||
        producer.ownerMutationId !== message.ownerMutationId || producer.producerServiceIdentity !== action.producerServiceIdentity ||
        producer.producerEvidenceId.length === 0 || producer.producerEvidenceId.includes('\0') ||
        producer.consumptionNonce.byteLength !== 32 || producer.canonicalMessageDigest.byteLength !== 32 ||
        producer.consumedAtMs < 0n || producer.consumedAtMs > 9223372036854775807n ||
        producer.canonicalMessageBytes.byteLength > 16760832 ||
        !Buffer.from(producer.canonicalMessageBytes).equals(Buffer.from(message.canonicalBodyBytes)) ||
        !createHash('sha256').update(producer.canonicalMessageBytes).digest().equals(Buffer.from(producer.canonicalMessageDigest))) return false;
    let agents = domains.get(producer.orgId);
    if (agents === undefined) { agents = new Map(); domains.set(producer.orgId, agents); }
    let sessions = agents.get(producer.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(producer.agentId, sessions); }
    let domain = sessions.get(producer.sessionId);
    if (domain === undefined) { domain = { evidence: new Set(), nonceByOwner: new Map() }; sessions.set(producer.sessionId, domain); }
    if (domain.evidence.has(producer.producerEvidenceId)) return false;
    domain.evidence.add(producer.producerEvidenceId);
    let nonces = domain.nonceByOwner.get(producer.ownerMutationId);
    if (nonces === undefined) { nonces = new Set(); domain.nonceByOwner.set(producer.ownerMutationId, nonces); }
    const nonce = Buffer.from(producer.consumptionNonce).toString('hex');
    if (nonces.has(nonce)) return false;
    nonces.add(nonce); byProducer.set(producer.actionId, producer);
  }
  for (const action of actions) {
    if (action.actionKind === 'TURN_RUNTIME_OUTPUT') {
      if (action.producerServiceIdentity === null || !byMessage.has(action.actionId) || !byProducer.has(action.actionId)) return false;
    } else if (action.producerServiceIdentity !== null || byMessage.has(action.actionId) || byProducer.has(action.actionId)) return false;
  }
  // The message collection is the exact sole-message result of each complete
  // Runtime attempt, not an arbitrary entry subset. Full canonical AgentMessage
  // semantics, execution-origin authority and current issuance stay separate.
  return true;
}
