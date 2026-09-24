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
