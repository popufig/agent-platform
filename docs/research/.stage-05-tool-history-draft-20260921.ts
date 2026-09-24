/** Candidate B3-local body-history predicate. Complete owned native/codec/source
 * selection precedes it. It never grants tool permission or dispatch authority. */
interface ToolHistoryOwnerCandidateV1 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
}
interface ToolHistoryMessageCandidateV1 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly entryId: string;
  readonly ownerMutationId: string;
  readonly mutationSequence: bigint;
  readonly visibility: string;
  readonly publicationVersion: bigint | null;
  readonly messageRole: string;
  readonly body: unknown;
}
interface ToolHistoryBoundCandidateV1 extends ToolHistoryOwnerCandidateV1 {
  readonly minimumVisibleVersion: bigint;
}
interface TypedHistoryBoundCandidateV1 extends ToolHistoryBoundCandidateV1 {
  readonly initialSemanticParent: string | null;
}
function toolHistoryBoundCandidateV1(owner: ToolHistoryOwnerCandidateV1,
  messages: readonly ToolHistoryMessageCandidateV1[]): ToolHistoryBoundCandidateV1 | null {
  const max = 9223372036854775807n;
  const ids = new Set<string>();
  const ownSequences = new Set<bigint>();
  let ownState: ToolHistoryMessageCandidateV1 | undefined;
  const calls: { source: ToolHistoryMessageCandidateV1; id: string; name: string }[] = [];
  const results: { source: ToolHistoryMessageCandidateV1; id: string; name: string }[] = [];
  for (const row of messages) {
    if (row.orgId !== owner.orgId || row.agentId !== owner.agentId || row.sessionId !== owner.sessionId ||
        ids.has(row.entryId) || row.mutationSequence <= 0n || row.mutationSequence > max ||
        !messageBodyMatchesCandidateV1(row.messageRole, row.body)) return null;
    ids.add(row.entryId);
    if (row.visibility === 'COMMITTED') {
      if (row.publicationVersion === null || row.publicationVersion <= 0n || row.publicationVersion > max) return null;
    } else if (row.visibility === 'PENDING' || row.visibility === 'ABORTED') {
      if (row.publicationVersion !== null) return null;
    } else return null;
    const body = row.body as Record<string, unknown>;
    if (row.ownerMutationId === owner.mutationId) {
      if (ownSequences.has(row.mutationSequence) || ownState &&
          (row.visibility !== ownState.visibility || row.publicationVersion !== ownState.publicationVersion)) return null;
      ownSequences.add(row.mutationSequence); ownState = row;
      if (row.messageRole === 'toolResult') results.push({ source: row, id: body.toolCallId as string, name: body.toolName as string });
    }
    if (row.messageRole === 'assistant') {
      for (const block of body.content as Record<string, unknown>[]) {
        if (block.type === 'toolCall') calls.push({ source: row, id: block.id as string, name: block.name as string });
      }
    }
  }
  let minimumVisibleVersion = 0n;
  for (const result of results) {
    let earliestExternal: bigint | null = null;
    let priorOwn = false;
    for (const call of calls) {
      if (call.id !== result.id || call.name !== result.name || call.source.entryId === result.source.entryId) continue;
      if (call.source.ownerMutationId === owner.mutationId) {
        if (call.source.mutationSequence < result.source.mutationSequence) priorOwn = true;
      } else if (call.source.visibility === 'COMMITTED') {
        const v = call.source.publicationVersion!;
        if (earliestExternal === null || v < earliestExternal) earliestExternal = v;
      }
    }
    if (priorOwn) continue;
    if (earliestExternal === null) return null;
    if (earliestExternal > minimumVisibleVersion) minimumVisibleVersion = earliestExternal;
  }
  return Object.freeze({ orgId: owner.orgId, agentId: owner.agentId, sessionId: owner.sessionId,
    mutationId: owner.mutationId, minimumVisibleVersion });
}
function mergeToolHistoryBoundCandidateV1(typed: TypedHistoryBoundCandidateV1,
  body: ToolHistoryBoundCandidateV1): TypedHistoryBoundCandidateV1 | null {
  if (typed.orgId !== body.orgId || typed.agentId !== body.agentId || typed.sessionId !== body.sessionId ||
      typed.mutationId !== body.mutationId) return null;
  return Object.freeze({ orgId: typed.orgId, agentId: typed.agentId, sessionId: typed.sessionId,
    mutationId: typed.mutationId, initialSemanticParent: typed.initialSemanticParent,
    minimumVisibleVersion: typed.minimumVisibleVersion > body.minimumVisibleVersion ? typed.minimumVisibleVersion : body.minimumVisibleVersion });
}

/** Candidate pure nested grammar, not selected protocol/runtime code. Input is
 * owned canonical JSON already decoded/re-encoded by the B3 codec. No caller
 * object, Proxy, getter, sparse array, unbounded graph or unchecked UTF-8 input. */
function messageBodyMatchesCandidateV1(role: string, value: unknown): boolean {
  const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
  const shape = (v: unknown, required: readonly string[], optional: readonly string[] = []): v is Record<string, unknown> =>
    object(v) && required.every(k => Object.hasOwn(v, k)) && Object.keys(v).every(k => required.includes(k) || optional.includes(k));
  const text = (v: unknown): v is string => typeof v === 'string';
  const optionalText = (v: Record<string, unknown>, k: string): boolean => !Object.hasOwn(v, k) || text(v[k]);
  const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
  const nonnegative = (v: unknown): boolean => finite(v) && v >= 0;
  const timestamp = (v: unknown): boolean => nonnegative(v) && Number.isSafeInteger(v) && (v as number) <= 8_640_000_000_000_000;
  const identifier = (v: unknown): v is string => text(v) && v.length > 0 && !v.includes('\0');
  const textBlock = (v: unknown): boolean => shape(v, ['type', 'text'], ['textSignature']) && v.type === 'text' && text(v.text) && optionalText(v, 'textSignature');
  // Encoding/content validation and MIME policy are separate from the installed
  // ImageContent data shape. This function does not decode or authorize images.
  const imageBlock = (v: unknown): boolean => shape(v, ['type', 'data', 'mimeType']) && v.type === 'image' && text(v.data) && text(v.mimeType);
  const thinkingBlock = (v: unknown): boolean => shape(v, ['type', 'thinking'], ['thinkingSignature', 'redacted']) &&
    v.type === 'thinking' && text(v.thinking) && optionalText(v, 'thinkingSignature') &&
    (!Object.hasOwn(v, 'redacted') || typeof v.redacted === 'boolean');
  const toolCall = (v: unknown): boolean => shape(v, ['type', 'id', 'name', 'arguments'], ['thoughtSignature']) &&
    v.type === 'toolCall' && identifier(v.id) && identifier(v.name) && object(v.arguments) && optionalText(v, 'thoughtSignature');
  const userContent = (v: unknown): boolean => text(v) || Array.isArray(v) && v.every(x => textBlock(x) || imageBlock(x));
  const resultContent = (v: unknown): boolean => Array.isArray(v) && v.every(x => textBlock(x) || imageBlock(x));
  const assistantContent = (v: unknown): boolean => Array.isArray(v) && v.every(x => textBlock(x) || thinkingBlock(x) || toolCall(x));
  const usage = (v: unknown): boolean => shape(v, ['input', 'output', 'cacheRead', 'cacheWrite', 'totalTokens', 'cost'], ['cacheWrite1h', 'reasoning']) &&
    ['input', 'output', 'cacheRead', 'cacheWrite', 'totalTokens'].every(k => nonnegative(v[k])) &&
    ['cacheWrite1h', 'reasoning'].every(k => !Object.hasOwn(v, k) || nonnegative(v[k])) &&
    shape(v.cost, ['input', 'output', 'cacheRead', 'cacheWrite', 'total']) && Object.values(v.cost).every(nonnegative);
  const error = (v: unknown): boolean => shape(v, ['message'], ['name', 'stack', 'code']) && text(v.message) &&
    optionalText(v, 'name') && optionalText(v, 'stack') && (!Object.hasOwn(v, 'code') || text(v.code) || finite(v.code));
  const diagnostic = (v: unknown): boolean => shape(v, ['type', 'timestamp'], ['error', 'details']) &&
    identifier(v.type) && timestamp(v.timestamp) && (!Object.hasOwn(v, 'error') || error(v.error)) &&
    (!Object.hasOwn(v, 'details') || object(v.details));
  if (role === 'user') return shape(value, ['content', 'timestamp']) && userContent(value.content) && timestamp(value.timestamp);
  if (role === 'assistant') return shape(value, ['content', 'api', 'provider', 'model', 'usage', 'stopReason', 'timestamp'],
    ['responseModel', 'responseId', 'diagnostics', 'errorMessage']) && assistantContent(value.content) &&
    ['api', 'provider', 'model'].every(k => identifier(value[k])) && usage(value.usage) &&
    ['stop', 'length', 'toolUse', 'error', 'aborted'].includes(value.stopReason as string) && timestamp(value.timestamp) &&
    ['responseModel', 'responseId', 'errorMessage'].every(k => optionalText(value, k)) &&
    (!Object.hasOwn(value, 'diagnostics') || Array.isArray(value.diagnostics) && value.diagnostics.every(diagnostic));
  if (role === 'toolResult') return shape(value, ['toolCallId', 'toolName', 'content', 'isError', 'timestamp'], ['details', 'addedToolNames']) &&
    identifier(value.toolCallId) && identifier(value.toolName) && resultContent(value.content) && typeof value.isError === 'boolean' &&
    timestamp(value.timestamp) && (!Object.hasOwn(value, 'addedToolNames') || Array.isArray(value.addedToolNames) && value.addedToolNames.every(identifier));
  // Other codec-supported roles remain outside the closed four-Action matrix.
  // This candidate supplements those three admitted message roles only; it is
  // not a replacement codec silently dropping the other four codec variants.
  return false;
}
