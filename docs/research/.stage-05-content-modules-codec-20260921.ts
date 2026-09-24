/** Candidate pure request codecs; no accepted runtime/protocol or evidence authority. */
import { createHash } from 'node:crypto';
import { types } from 'node:util';

const REQUEST_MAX = 16_760_832;
const USER_TIMESTAMP_RESERVE = 29; // Exact bytes of ,"timestamp":8640000000000000.
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const arrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const arrayBuffer = Object.getOwnPropertyDescriptor(arrayPrototype, 'buffer')!.get!;
const arrayOffset = Object.getOwnPropertyDescriptor(arrayPrototype, 'byteOffset')!.get!;
const arrayLength = Object.getOwnPropertyDescriptor(arrayPrototype, 'byteLength')!.get!;
const resizable = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'resizable')!.get!;
function invalid(message: string): never { throw new TypeError('candidate request: ' + message); }
function fixedBytes(input: unknown, maximum: number): Uint8Array {
  if (types.isProxy(input) || !types.isUint8Array(input)) invalid('native byte input required');
  const backing = arrayBuffer.call(input);
  if (!types.isArrayBuffer(backing) || resizable.call(backing)) invalid('fixed non-shared backing required');
  const size = arrayLength.call(input) as number;
  if (size > maximum) invalid('byte limit');
  return new Uint8Array(new Uint8Array(backing, arrayOffset.call(input), size));
}
function scalarText(text: string): void {
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const low = text.charCodeAt(++i);
      if (!(low >= 0xdc00 && low <= 0xdfff)) invalid('unpaired surrogate');
    } else if (c >= 0xdc00 && c <= 0xdfff) invalid('unpaired surrogate');
  }
}
/** Exact bounded canonical capture. No user getters/toJSON/iterator execute. */
function captureJson(input: unknown, maximum = REQUEST_MAX, reserveTimestamp = false): { value: unknown; bytes: Uint8Array } {
  const chunks: string[] = [];
  let bytes = 0, values = reserveTimestamp ? 1 : 0, members = reserveTimestamp ? 1 : 0;
  const active = new WeakSet<object>();
  const emit = (s: string): void => { bytes += Buffer.byteLength(s); if (bytes > maximum) invalid('canonical byte limit'); chunks.push(s); };
  const quote = (s: string): void => {
    scalarText(s);
    let size = 2;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c === 34 || c === 92 || c === 8 || c === 9 || c === 10 || c === 12 || c === 13) size += 2;
      else if (c < 32) size += 6;
      else if (c < 128) size++;
      else if (c < 2048) size += 2;
      else if (c >= 0xd800 && c <= 0xdbff) { size += 4; i++; }
      else size += 3;
      if (size > maximum - bytes) invalid('escaped string byte limit');
    }
    if (size > maximum - bytes) invalid('escaped string byte limit');
    emit(JSON.stringify(s));
  };
  const data = (v: object, key: string): unknown => {
    const d = Object.getOwnPropertyDescriptor(v, key);
    if (!d || !Object.hasOwn(d, 'value') || d.enumerable !== true) invalid('own enumerable data required');
    return d.value;
  };
  const visit = (v: unknown, depth: number): unknown => {
    if (depth > 64 || ++values > 100_000) invalid('JSON depth/value limit');
    if (v === null || typeof v === 'boolean') { emit(JSON.stringify(v)); return v; }
    if (typeof v === 'string') { quote(v); return v; }
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) invalid('finite JSON number required');
      const n = Object.is(v, -0) ? 0 : v; emit(JSON.stringify(n)); return n;
    }
    if (typeof v !== 'object' || v === null || types.isProxy(v)) invalid('plain JSON value required');
    if (active.has(v)) invalid('JSON cycle');
    active.add(v);
    try {
      if (Array.isArray(v)) {
        const length = Object.getOwnPropertyDescriptor(v, 'length')!.value as number;
        members += length; if (members > 100_000) invalid('JSON member limit');
        const keys = Reflect.ownKeys(v);
        if (keys.length !== length + 1) invalid('dense array without extra fields required');
        const out: unknown[] = []; emit('[');
        for (let i = 0; i < length; i++) { if (i) emit(','); out.push(visit(data(v, String(i)), depth + 1)); }
        emit(']'); return out;
      }
      const prototype = Object.getPrototypeOf(v);
      if (prototype !== null && prototype !== Object.prototype) invalid('plain JSON object required');
      const keys = Reflect.ownKeys(v);
      members += keys.length; if (members > 100_000) invalid('JSON member limit');
      if (keys.some(k => typeof k !== 'string')) invalid('no JSON symbol keys');
      const names = (keys as string[]).sort();
      const out: Record<string, unknown> = Object.create(null); emit('{');
      for (let i = 0; i < names.length; i++) {
        const key = names[i]; scalarText(key);
        if (Buffer.byteLength(key) > 1024) invalid('JSON key byte limit');
        if (i) emit(','); quote(key); emit(':'); out[key] = visit(data(v, key), depth + 1);
      }
      emit('}'); return out;
    } finally { active.delete(v); }
  };
  const value = visit(input, 0);
  return { value, bytes: Uint8Array.from(Buffer.from(chunks.join(''), 'utf8')) };
}
function record(v: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v) ||
      Object.keys(v).length !== keys.length || keys.some(k => !Object.hasOwn(v, k))) invalid('closed object fields');
  return v as Record<string, unknown>;
}
function boundedText(v: unknown, maximum = 1024): string {
  if (typeof v !== 'string' || !v.length || v.includes('\0')) invalid('nonempty no-NUL text');
  scalarText(v); if (Buffer.byteLength(v) > maximum) invalid('text byte limit'); return v;
}
function canonicalRecord(bytes: Uint8Array): unknown {
  const parsed: unknown = JSON.parse(decoder.decode(bytes));
  const captured = captureJson(parsed);
  if (!Buffer.from(captured.bytes).equals(bytes)) invalid('noncanonical retained JSON');
  return captured.value;
}
function digest(domain: string, fields: readonly Uint8Array[]): Uint8Array {
  const h = createHash('sha256').update(domain, 'ascii').update(Buffer.from([0]));
  for (const field of fields) { const n = Buffer.alloc(8); n.writeBigUInt64BE(BigInt(field.length)); h.update(n).update(field); }
  return Uint8Array.from(h.digest());
}
function interactionFields(scope: unknown): readonly Uint8Array[] {
  const names = ['eventKind', 'orgId', 'agentId', 'sessionId', 'applicationId', 'installationId', 'conversationId', 'eventId'];
  const s = record(captureJson(scope, 65_536).value, names);
  if (s.eventKind !== 'INGRESS' && s.eventKind !== 'STEERING') invalid('event kind');
  return names.map(k => Buffer.from(boundedText(s[k]), 'utf8'));
}
function navigationFields(scope: unknown): readonly Uint8Array[] {
  const names = ['orgId', 'agentId', 'sessionId', 'navigationRequestId'];
  const s = record(captureJson(scope, 65_536).value, names);
  const id = boundedText(s.navigationRequestId);
  if (!/^tnr_[A-Za-z0-9_-]{22}$/.test(id) || Buffer.from(id.slice(4), 'base64url').toString('base64url') !== id.slice(4)) invalid('canonical Request id');
  return names.map(k => Buffer.from(boundedText(s[k]), 'utf8'));
}
declare const contentBrand: unique symbol;
interface OpaqueContentCandidateV1 { readonly [contentBrand]: true }
const contents = new WeakMap<OpaqueContentCandidateV1, Uint8Array>();
function contentToken(content: unknown): OpaqueContentCandidateV1 {
  const bytes = captureJson({ content }).bytes;
  const token = Object.freeze(Object.create(null)) as OpaqueContentCandidateV1;
  contents.set(token, bytes); return token;
}
function sameContentCandidateV1(a: OpaqueContentCandidateV1, b: OpaqueContentCandidateV1): boolean {
  const left = contents.get(a), right = contents.get(b);
  if (!left || !right) invalid('genuine content tokens required');
  return Buffer.from(left).equals(right);
}
function encodeInteractionCandidateV1(scope: unknown, input: unknown): Readonly<{
  canonicalRequestBytes: Uint8Array; canonicalRequestDigest: Uint8Array; content: OpaqueContentCandidateV1;
}> {
  const fields = interactionFields(scope), captured = captureJson(input, REQUEST_MAX, true);
  const body = record(captured.value, ['content']);
  if (!messageBodyMatchesCandidateV1('user', { content: body.content, timestamp: 0 })) invalid('user content grammar');
  if (captured.bytes.length + USER_TIMESTAMP_RESERVE > REQUEST_MAX) invalid('user timestamp reserve');
  return Object.freeze({ canonicalRequestBytes: captured.bytes,
    canonicalRequestDigest: digest('agent-platform/interaction-request/v1', [...fields, captured.bytes]), content: contentToken(body.content) });
}
function parseInteractionCandidateV1(scope: unknown, input: unknown, suppliedDigest: unknown): ReturnType<typeof encodeInteractionCandidateV1> {
  const fields = interactionFields(scope), bytes = fixedBytes(input, REQUEST_MAX), expected = fixedBytes(suppliedDigest, 32);
  if (expected.length !== 32 || !Buffer.from(digest('agent-platform/interaction-request/v1', [...fields, bytes])).equals(expected)) invalid('request digest');
  const result = encodeInteractionCandidateV1(scope, canonicalRecord(bytes));
  return result;
}
function userBodyContentCandidateV1(input: unknown): OpaqueContentCandidateV1 {
  const body = canonicalRecord(fixedBytes(input, REQUEST_MAX));
  if (!messageBodyMatchesCandidateV1('user', body)) invalid('canonical user body');
  return contentToken((body as Record<string, unknown>).content);
}
function encodeNavigationCandidateV1(scope: unknown, input: unknown): Readonly<{
  canonicalRequestBytes: Uint8Array; canonicalRequestDigest: Uint8Array;
  targetEntryId: string | null; canonicalOptionsBytes: Uint8Array; callerSummary: string | null;
}> {
  const fields = navigationFields(scope), captured = captureJson(input);
  const body = record(captured.value, ['targetEntryId', 'options', 'callerSummary']);
  const target = body.targetEntryId === null ? null : boundedText(body.targetEntryId);
  const summary = body.callerSummary === null ? null : boundedText(body.callerSummary, 65_536);
  const options = record(body.options, ['summarize']); if (options.summarize !== false) invalid('summary generation disabled');
  return Object.freeze({ canonicalRequestBytes: captured.bytes,
    canonicalRequestDigest: digest('agent-platform/tree-navigation-request/v1', [...fields, captured.bytes]),
    targetEntryId: target, canonicalOptionsBytes: captureJson(options, 65_536).bytes, callerSummary: summary });
}
function parseNavigationCandidateV1(scope: unknown, input: unknown, suppliedDigest: unknown,
  target: unknown, optionsInput: unknown, summary: unknown): ReturnType<typeof encodeNavigationCandidateV1> {
  const fields = navigationFields(scope), bytes = fixedBytes(input, REQUEST_MAX), expected = fixedBytes(suppliedDigest, 32);
  if (expected.length !== 32 || !Buffer.from(digest('agent-platform/tree-navigation-request/v1', [...fields, bytes])).equals(expected)) invalid('navigation digest');
  const result = encodeNavigationCandidateV1(scope, canonicalRecord(bytes));
  const options = fixedBytes(optionsInput, 65_536);
  if (target !== result.targetEntryId || summary !== result.callerSummary || !Buffer.from(options).equals(result.canonicalOptionsBytes)) invalid('navigation projection bytes');
  return result;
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

export { encodeInteractionCandidateV1, parseInteractionCandidateV1, userBodyContentCandidateV1, sameContentCandidateV1 };
export type { OpaqueContentCandidateV1 };
