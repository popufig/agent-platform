// Isolated literal-generation draft, not a runtime module or selected postimage.
// Final sole implementation owner remains registry-admin-policy-v12.ts.

export interface RegistryJointDatabaseSessionLifetimeV12 {
  assertJointSessionActive(): void;
}

export interface RegistryJointDatabaseSessionLifetimeAcceptorV12 {
  assertJointSessionLifetimeActive(
    lifetime: RegistryJointDatabaseSessionLifetimeV12,
  ): void;
}

export interface RegistryJointDatabaseSessionLifetimeInvalidatorV12 {
  invalidateJointSession(): void;
}

export interface RegistryJointDatabaseSessionLifetimePairV12 {
  readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly invalidator: RegistryJointDatabaseSessionLifetimeInvalidatorV12;
}

interface JointSessionLifetimeRecordV12 {
  state: "ACTIVE" | "INVALIDATED";
}

const jointSessionLifetimeRecordsV12 = new WeakMap<object, JointSessionLifetimeRecordV12>();
const jointSessionLifetimeAcceptorRecordsV12 = new WeakMap<object, JointSessionLifetimeRecordV12>();
const jointSessionLifetimeInvalidatorRecordsV12 = new WeakMap<object, JointSessionLifetimeRecordV12>();

export function createRegistryJointDatabaseSessionLifetimePairV12():
  RegistryJointDatabaseSessionLifetimePairV12 {
  const record: JointSessionLifetimeRecordV12 = { state: "ACTIVE" };
  const lifetime: RegistryJointDatabaseSessionLifetimeV12 = Object.freeze({
    assertJointSessionActive(this: RegistryJointDatabaseSessionLifetimeV12): void {
      const actual = jointSessionLifetimeRecordsV12.get(this);
      if (actual === undefined) throw new TypeError("Joint session lifetime receiver is not genuine");
      if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime is invalidated");
    },
  });
  const acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12 = Object.freeze({
    assertJointSessionLifetimeActive(
      this: RegistryJointDatabaseSessionLifetimeAcceptorV12,
      value: RegistryJointDatabaseSessionLifetimeV12,
    ): void {
      const expected = jointSessionLifetimeAcceptorRecordsV12.get(this);
      if (expected === undefined) throw new TypeError("Joint session lifetime acceptor is not genuine");
      const actual = jointSessionLifetimeRecordsV12.get(value);
      if (actual === undefined || actual !== expected) {
        throw new TypeError("Joint session lifetime does not belong to this pair");
      }
      if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime is invalidated");
    },
  });
  const invalidator: RegistryJointDatabaseSessionLifetimeInvalidatorV12 = Object.freeze({
    invalidateJointSession(this: RegistryJointDatabaseSessionLifetimeInvalidatorV12): void {
      const actual = jointSessionLifetimeInvalidatorRecordsV12.get(this);
      if (actual === undefined) throw new TypeError("Joint session lifetime invalidator is not genuine");
      if (actual.state !== "ACTIVE") throw new Error("Joint session lifetime was already invalidated");
      actual.state = "INVALIDATED";
    },
  });
  const pair: RegistryJointDatabaseSessionLifetimePairV12 = Object.freeze({ lifetime, acceptor, invalidator });
  // All objects are prepared before publishing any half. These maps are private;
  // the record contains only the one shared active/invalidated protocol state.
  jointSessionLifetimeRecordsV12.set(lifetime, record);
  jointSessionLifetimeAcceptorRecordsV12.set(acceptor, record);
  jointSessionLifetimeInvalidatorRecordsV12.set(invalidator, record);
  return pair;
}

const registryAdminPolicyUnknownCommitInvocationBrandV12: unique symbol = Symbol("invocation");

export interface RegistryAdminPolicyUnknownCommitInvocationV12 {
  readonly [registryAdminPolicyUnknownCommitInvocationBrandV12]: true;
}

export interface RegistryJointDatabaseUnknownCommitClassifierOperationV12 {
  classifyUnknownCommitInJointSession(
    invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
  ): void;
}

export interface RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12 {
  assertCompletedForActivation(): void;

  classifyUnknownCommit(
    invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
  ): void;
}

export interface RegistryAdminPolicyUnknownCommitClassifierCompletionInputV12 {
  readonly classifierOperation:
    RegistryJointDatabaseUnknownCommitClassifierOperationV12;
}

export interface RegistryAdminPolicyUnknownCommitClassifierCompletionV12 {
  completeUnknownCommitClassifier(
    input: RegistryAdminPolicyUnknownCommitClassifierCompletionInputV12,
  ): void;
}

export interface RegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12 {
  readonly collaborator:
    RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12;
  readonly completion:
    RegistryAdminPolicyUnknownCommitClassifierCompletionV12;
}


export interface RegistryAdminPolicyUnknownCommitFrameTargetV12 {
  recordExactCurrentCompletionInConfiguredFrame(): void;
  recordCleanAbsenceInConfiguredFrame(): void;
  recordForeignCollisionInConfiguredFrame(): void;
  recordCorruptStoredStateInConfiguredFrame(): void;
}

export interface RegistryAdminPolicyUnknownCommitFrameTargetAcceptorV12 {
  acceptUnknownCommitFrameTarget(
    target: RegistryAdminPolicyUnknownCommitFrameTargetV12,
  ): void;
}

export interface RegistryAdminPolicyUnknownCommitFramePairFactoryInputV12 {
  readonly targetAcceptor:
    RegistryAdminPolicyUnknownCommitFrameTargetAcceptorV12;
}

export interface RegistryAdminPolicyUnknownCommitFrameWriterV12 {
  writeExactCurrentCompletion(): void;
  writeCleanAbsence(): void;
  writeForeignCollision(): void;
  writeCorruptStoredState(): void;
}

export interface RegistryAdminPolicyUnknownCommitFrameIssuerV12 {
  issueUnknownCommitInvocation(
    target: RegistryAdminPolicyUnknownCommitFrameTargetV12,
  ): RegistryAdminPolicyUnknownCommitInvocationV12;
  retireUnknownCommitInvocation(
    invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
  ): void;
}

export interface RegistryAdminPolicyUnknownCommitFrameAcceptorV12 {
  acceptUnknownCommitFrameWriter(
    invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
  ): RegistryAdminPolicyUnknownCommitFrameWriterV12;
}

export interface RegistryAdminPolicyUnknownCommitFramePairV12 {
  readonly issuer: RegistryAdminPolicyUnknownCommitFrameIssuerV12;
  readonly acceptor: RegistryAdminPolicyUnknownCommitFrameAcceptorV12;
}


export function createRegistryAdminPolicyUnknownCommitFramePairV12(
  input: RegistryAdminPolicyUnknownCommitFramePairFactoryInputV12,
): RegistryAdminPolicyUnknownCommitFramePairV12 {
  const pairRecord: FramePairRecordV12 = { targetAcceptor: input.targetAcceptor };
  const issuer: RegistryAdminPolicyUnknownCommitFrameIssuerV12 = Object.freeze({
    issueUnknownCommitInvocation(
      this: RegistryAdminPolicyUnknownCommitFrameIssuerV12,
      target: RegistryAdminPolicyUnknownCommitFrameTargetV12,
    ): RegistryAdminPolicyUnknownCommitInvocationV12 {
      if (this !== issuer || frameIssuersV12.get(this) !== pairRecord) {
        throw new TypeError("Frame issuer receiver is not genuine");
      }
      const bridge = framePairBridgesV12.get(pairRecord);
      if (bridge === undefined || bridge.route === null ||
          frameRouteBridgesV12.get(bridge.route) !== bridge || bridge.binding !== null) {
        throw new Error("Frame bridge is not ready for issuance");
      }
      // Allocation/freeze precedes the configured reservation. Publication and
      // private association alone follow it; no user callback follows reservation.
      const invocation: RegistryAdminPolicyUnknownCommitInvocationV12 = Object.freeze({
        [registryAdminPolicyUnknownCommitInvocationBrandV12]: true as const,
      });
      const record: FrameInvocationRecordV12 = { target, stage: "ISSUED", writer: null };
      const binding: FrameBindingRecordV12 = { bridge, invocation, session: null };
      pairRecord.targetAcceptor.acceptUnknownCommitFrameTarget(target);
      frameInvocationsV12.set(invocation, record);
      frameInvocationPairsV12.set(invocation, pairRecord);
      frameInvocationBindingsV12.set(invocation, binding);
      bridge.binding = binding;
      return invocation;
    },
    retireUnknownCommitInvocation(
      this: RegistryAdminPolicyUnknownCommitFrameIssuerV12,
      invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
    ): void {
      if (this !== issuer || frameIssuersV12.get(this) !== pairRecord ||
          frameInvocationPairsV12.get(invocation) !== pairRecord) {
        throw new TypeError("Frame retirement identities do not match");
      }
      const record = frameInvocationsV12.get(invocation);
      if (record === undefined || record.stage === "RETIRED") throw new Error("Frame is already retired");
      // No fallible release/reporting is needed. Weak associations retain the
      // terminal identity and prevent reissue/rebind; they confer no live right.
      record.stage = "RETIRED";
    },
  });
  const acceptor: RegistryAdminPolicyUnknownCommitFrameAcceptorV12 = Object.freeze({
    acceptUnknownCommitFrameWriter(
      this: RegistryAdminPolicyUnknownCommitFrameAcceptorV12,
      invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
    ): RegistryAdminPolicyUnknownCommitFrameWriterV12 {
      if (this !== acceptor || frameAcceptorsV12.get(this) !== pairRecord ||
          frameInvocationPairsV12.get(invocation) !== pairRecord) {
        throw new TypeError("Frame accept identities do not match");
      }
      const record = frameInvocationsV12.get(invocation);
      if (record === undefined || record.stage !== "ISSUED") throw new Error("Frame is not issued");
      assertFrameSessionActiveV12(invocation);
      const begin = (receiver: RegistryAdminPolicyUnknownCommitFrameWriterV12): void => {
        if (receiver !== writer || frameWritersV12.get(receiver) !== invocation || record.writer !== receiver) {
          throw new TypeError("Frame writer receiver is not genuine");
        }
        if (record.stage !== "WRITER_ACCEPTED") throw new Error("Frame command is not available");
        assertFrameSessionActiveV12(invocation);
        record.stage = "COMMANDING";
      };
      const writer: RegistryAdminPolicyUnknownCommitFrameWriterV12 = Object.freeze({
        writeExactCurrentCompletion(this: RegistryAdminPolicyUnknownCommitFrameWriterV12): void {
          begin(this);
          try { record.target.recordExactCurrentCompletionInConfiguredFrame(); }
          catch (error) { if (record.stage === "COMMANDING") record.stage = "COMMAND_FAILED"; throw error; }
          if (record.stage === "COMMANDING") record.stage = "COMMAND_RECORDED";
        },
        writeCleanAbsence(this: RegistryAdminPolicyUnknownCommitFrameWriterV12): void {
          begin(this);
          try { record.target.recordCleanAbsenceInConfiguredFrame(); }
          catch (error) { if (record.stage === "COMMANDING") record.stage = "COMMAND_FAILED"; throw error; }
          if (record.stage === "COMMANDING") record.stage = "COMMAND_RECORDED";
        },
        writeForeignCollision(this: RegistryAdminPolicyUnknownCommitFrameWriterV12): void {
          begin(this);
          try { record.target.recordForeignCollisionInConfiguredFrame(); }
          catch (error) { if (record.stage === "COMMANDING") record.stage = "COMMAND_FAILED"; throw error; }
          if (record.stage === "COMMANDING") record.stage = "COMMAND_RECORDED";
        },
        writeCorruptStoredState(this: RegistryAdminPolicyUnknownCommitFrameWriterV12): void {
          begin(this);
          try { record.target.recordCorruptStoredStateInConfiguredFrame(); }
          catch (error) { if (record.stage === "COMMANDING") record.stage = "COMMAND_FAILED"; throw error; }
          if (record.stage === "COMMANDING") record.stage = "COMMAND_RECORDED";
        },
      });
      frameWritersV12.set(writer, invocation);
      record.writer = writer;
      record.stage = "WRITER_ACCEPTED";
      return writer;
    },
  });
  const pair = Object.freeze({ issuer, acceptor });
  frameIssuersV12.set(issuer, pairRecord);
  frameAcceptorsV12.set(acceptor, pairRecord);
  return pair;
}

const registryAdminPolicyUnknownCommitJointSessionBridgeBrandV12: unique symbol = Symbol("bridge");

export interface RegistryAdminPolicyUnknownCommitJointSessionBridgeV12 {
  readonly [registryAdminPolicyUnknownCommitJointSessionBridgeBrandV12]: true;
}

export function createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(
  frameAcceptor: RegistryAdminPolicyUnknownCommitFrameAcceptorV12,
): RegistryAdminPolicyUnknownCommitJointSessionBridgeV12 {
  const pair = frameAcceptorsV12.get(frameAcceptor);
  if (pair === undefined) throw new TypeError("Frame acceptor is not genuine");
  if (framePairBridgesV12.has(pair)) throw new Error("Frame pair already has a bridge");
  const bridge: RegistryAdminPolicyUnknownCommitJointSessionBridgeV12 = Object.freeze({
    [registryAdminPolicyUnknownCommitJointSessionBridgeBrandV12]: true as const,
  });
  const record: FrameBridgeRecordV12 = { pair, acceptor: frameAcceptor, route: null, binding: null };
  frameBridgesV12.set(bridge, record);
  framePairBridgesV12.set(pair, record);
  return bridge;
}

type FrameStageV12 = "ISSUED" | "WRITER_ACCEPTED" | "COMMANDING" |
  "COMMAND_RECORDED" | "COMMAND_FAILED" | "RETIRED";
interface FrameInvocationRecordV12 {
  readonly target: RegistryAdminPolicyUnknownCommitFrameTargetV12;
  stage: FrameStageV12;
  writer: RegistryAdminPolicyUnknownCommitFrameWriterV12 | null;
}
interface FramePairRecordV12 {
  readonly targetAcceptor: RegistryAdminPolicyUnknownCommitFrameTargetAcceptorV12;
}
interface FrameBridgeRecordV12 {
  readonly pair: FramePairRecordV12;
  readonly acceptor: RegistryAdminPolicyUnknownCommitFrameAcceptorV12;
  route: object | null;
  binding: FrameBindingRecordV12 | null;
}
interface FrameBindingRecordV12 {
  readonly bridge: FrameBridgeRecordV12;
  readonly invocation: RegistryAdminPolicyUnknownCommitInvocationV12;
  session: JointSessionLifetimeRecordV12 | null;
}
const frameIssuersV12 = new WeakMap<object, FramePairRecordV12>();
const frameAcceptorsV12 = new WeakMap<object, FramePairRecordV12>();
const frameInvocationsV12 = new WeakMap<object, FrameInvocationRecordV12>();
const frameInvocationPairsV12 = new WeakMap<object, FramePairRecordV12>();
const frameWritersV12 = new WeakMap<object, RegistryAdminPolicyUnknownCommitInvocationV12>();
const frameBridgesV12 = new WeakMap<object, FrameBridgeRecordV12>();
const framePairBridgesV12 = new WeakMap<FramePairRecordV12, FrameBridgeRecordV12>();
const frameRouteBridgesV12 = new WeakMap<object, FrameBridgeRecordV12>();
const frameInvocationBindingsV12 = new WeakMap<object, FrameBindingRecordV12>();
const frameSessionBindingsV12 = new WeakMap<JointSessionLifetimeRecordV12, FrameBindingRecordV12>();

// Private final binding cut only. The eventual B0 caller must first validate
// every provable raw/construction fact (#68); this helper grants no raw authority.
// No B0 public factory or raw admission is implemented by this isolated unit.
function bindFrameSessionV12(
  route: object,
  invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  const bridge = frameRouteBridgesV12.get(route);
  const binding = frameInvocationBindingsV12.get(invocation);
  const record = frameInvocationsV12.get(invocation);
  const session = jointSessionLifetimeRecordsV12.get(lifetime);
  if (bridge === undefined || bridge.route !== route || binding === undefined ||
      binding.bridge !== bridge || bridge.binding !== binding ||
      binding.invocation !== invocation || record === undefined ||
      frameInvocationPairsV12.get(invocation) !== bridge.pair) {
    throw new TypeError("Frame binding identities do not match");
  }
  if (record.stage !== "ISSUED" || binding.session !== null) {
    throw new Error("Frame binding is not available");
  }
  if (session === undefined || jointSessionLifetimeAcceptorRecordsV12.get(acceptor) !== session) {
    throw new TypeError("Frame binding lifetime pair does not match");
  }
  if (session.state !== "ACTIVE" || frameSessionBindingsV12.has(session)) {
    throw new Error("Frame binding session is not available");
  }
  binding.session = session;
  frameSessionBindingsV12.set(session, binding);
}

function assertFrameSessionActiveV12(invocation: RegistryAdminPolicyUnknownCommitInvocationV12): void {
  const binding = frameInvocationBindingsV12.get(invocation);
  if (binding === undefined || binding.invocation !== invocation ||
      binding.bridge.binding !== binding || binding.session === null ||
      frameSessionBindingsV12.get(binding.session) !== binding ||
      binding.session.state !== "ACTIVE") {
    throw new Error("Frame invocation has no active bound session");
  }
}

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

// Candidate private binding experiment, NOT a production ABI or F18 source graph.
// R, B2 and B3 sections share this research module only to test the relation.
// Native construction, source selection and first-origin wiring are NOT proved.
interface ContentScopeCandidate { readonly orgId: string; readonly agentId: string; readonly sessionId: string; readonly mutationId: string }
declare const rContentRoleBrand: unique symbol, rContentRecipientBrand: unique symbol;
declare const b2ContentRoleBrand: unique symbol, b3ContentRoleBrand: unique symbol;
declare const b2ContentEvidenceBrand: unique symbol, b3ContentEvidenceBrand: unique symbol;
interface RContentRoleCandidate { readonly [rContentRoleBrand]: true }
interface RContentRecipientCandidate { readonly [rContentRecipientBrand]: true }
interface B2ContentRoleCandidate { readonly [b2ContentRoleBrand]: true }
interface B3ContentRoleCandidate { readonly [b3ContentRoleBrand]: true }
interface B2ContentEvidenceCandidate { readonly [b2ContentEvidenceBrand]: true }
interface B3ContentEvidenceCandidate { readonly [b3ContentEvidenceBrand]: true }
interface ContentContextCandidate {
  readonly invocation: RegistryAdminPolicyUnknownCommitInvocationV12;
  readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
}
interface RContentRecordCandidate {
  readonly context: ContentContextCandidate;
  readonly recipient: RContentRecipientCandidate;
  readonly b2: ReturnType<typeof createB2ContentFactoryCandidate>;
  readonly b3: ReturnType<typeof createB3ContentFactoryCandidate>;
}
const rContentRoles = new WeakMap<RContentRoleCandidate, RContentRecordCandidate>();
const rContentRecipients = new WeakMap<RContentRecipientCandidate, RContentRecordCandidate>();
const rContentInvocations = new WeakMap<RegistryAdminPolicyUnknownCommitInvocationV12, RContentRecordCandidate>();
const b2ContentFactories = new WeakSet<ReturnType<typeof createB2ContentFactoryCandidate>>();
const b3ContentFactories = new WeakSet<ReturnType<typeof createB3ContentFactoryCandidate>>();

function requireContentContextCandidate(context: ContentContextCandidate): void {
  const session = jointSessionLifetimeRecordsV12.get(context.lifetime);
  const binding = frameInvocationBindingsV12.get(context.invocation);
  if (session === undefined || jointSessionLifetimeAcceptorRecordsV12.get(context.acceptor) !== session ||
      binding?.session !== session) throw new TypeError('content context identities');
  assertFrameSessionActiveV12(context.invocation);
  const stage = frameInvocationsV12.get(context.invocation)?.stage;
  if (stage !== 'ISSUED' && stage !== 'WRITER_ACCEPTED') throw new TypeError('content frame unavailable');
}
function requireRContentCandidate(role: RContentRoleCandidate): RContentRecordCandidate {
  const r = rContentRoles.get(role);
  if (r === undefined || rContentInvocations.get(r.context.invocation) !== r) throw new TypeError('content R identity');
  requireContentContextCandidate(r.context);
  return r;
}
// R-first acquisition: fixed composition factories already exist, but no B role
// or evidence has been created. No recipient token is returned to composition.
function createRContentCandidate(context: ContentContextCandidate,
  b2: ReturnType<typeof createB2ContentFactoryCandidate>, b3: ReturnType<typeof createB3ContentFactoryCandidate>,
): RContentRoleCandidate {
  if (!b2ContentFactories.has(b2) || !b3ContentFactories.has(b3)) throw new TypeError('content factory provenance');
  requireContentContextCandidate(context);
  if (rContentInvocations.has(context.invocation)) throw new TypeError('content R already associated');
  const role = Object.freeze(Object.create(null)) as RContentRoleCandidate;
  const recipient = Object.freeze(Object.create(null)) as RContentRecipientCandidate;
  const ownContext = Object.freeze({ invocation: context.invocation, lifetime: context.lifetime, acceptor: context.acceptor });
  const r = Object.freeze({ context: ownContext, recipient, b2, b3 });
  rContentRoles.set(role, r); rContentRecipients.set(recipient, r); rContentInvocations.set(context.invocation, r);
  return role;
}
function contentScopeCandidate(scope: ContentScopeCandidate): ContentScopeCandidate {
  // This private input is owned decoded data, not a public hostile-object parser.
  return Object.freeze({ orgId: boundedText(scope.orgId), agentId: boundedText(scope.agentId),
    sessionId: boundedText(scope.sessionId), mutationId: boundedText(scope.mutationId) });
}
function createB2ContentFactoryCandidate() {
  const roles = new WeakMap<B2ContentRoleCandidate, RContentRecordCandidate>();
  const evidence = new WeakMap<B2ContentEvidenceCandidate, Readonly<{
    role: B2ContentRoleCandidate; r: RContentRecordCandidate; scope: ContentScopeCandidate; content: OpaqueContentCandidateV1;
  }>>();
  function owner(role: B2ContentRoleCandidate): RContentRecordCandidate {
    const r = roles.get(role);
    if (r === undefined || r.b2 !== factory) throw new TypeError('content B2 owner/factory');
    requireContentContextCandidate(r.context); return r;
  }
  const factory = Object.freeze({
    create(role: RContentRoleCandidate): B2ContentRoleCandidate {
      if (this !== factory) throw new TypeError('content B2 factory receiver');
      const r = requireRContentCandidate(role);
      if (r.b2 !== factory) throw new TypeError('content B2 expected factory');
      const result = Object.freeze(Object.create(null)) as B2ContentRoleCandidate;
      roles.set(result, r); return result;
    },
    assert(role: B2ContentRoleCandidate, expected: RContentRoleCandidate): void {
      if (this !== factory || owner(role) !== requireRContentCandidate(expected)) throw new TypeError('content B2 expected operation');
    },
    issue(role: B2ContentRoleCandidate, scope: ContentScopeCandidate, requestScope: unknown,
      bytes: unknown, digestBytes: unknown): B2ContentEvidenceCandidate {
      if (this !== factory) throw new TypeError('content B2 factory receiver');
      const r = owner(role), ownScope = contentScopeCandidate(scope);
      // Native source/Action first-owner totality is a separate prerequisite.
      const parsed = parseInteractionCandidateV1(requestScope, bytes, digestBytes);
      const rs = record(requestScope, ['eventKind','orgId','agentId','sessionId','applicationId','installationId','conversationId','eventId']);
      if (rs.orgId !== ownScope.orgId || rs.agentId !== ownScope.agentId || rs.sessionId !== ownScope.sessionId) {
        throw new TypeError('content B2 source scope');
      }
      requireContentContextCandidate(r.context);
      const result = Object.freeze(Object.create(null)) as B2ContentEvidenceCandidate;
      evidence.set(result, Object.freeze({ role, r, scope: ownScope, content: parsed.content })); return result;
    },
    read(role: B2ContentRoleCandidate, value: B2ContentEvidenceCandidate, recipient: RContentRecipientCandidate) {
      if (this !== factory) throw new TypeError('content B2 factory receiver');
      const r = owner(role), item = evidence.get(value);
      if (rContentRecipients.get(recipient) !== r || item === undefined || item.role !== role || item.r !== r) {
        throw new TypeError('content B2 evidence/recipient');
      }
      return Object.freeze({ scope: item.scope, content: item.content });
    },
  });
  b2ContentFactories.add(factory); return factory;
}
function createB3ContentFactoryCandidate() {
  const roles = new WeakMap<B3ContentRoleCandidate, RContentRecordCandidate>();
  const evidence = new WeakMap<B3ContentEvidenceCandidate, Readonly<{
    role: B3ContentRoleCandidate; r: RContentRecordCandidate; scope: ContentScopeCandidate; content: OpaqueContentCandidateV1;
  }>>();
  function owner(role: B3ContentRoleCandidate): RContentRecordCandidate {
    const r = roles.get(role);
    if (r === undefined || r.b3 !== factory) throw new TypeError('content B3 owner/factory');
    requireContentContextCandidate(r.context); return r;
  }
  const factory = Object.freeze({
    create(role: RContentRoleCandidate): B3ContentRoleCandidate {
      if (this !== factory) throw new TypeError('content B3 factory receiver');
      const r = requireRContentCandidate(role);
      if (r.b3 !== factory) throw new TypeError('content B3 expected factory');
      const result = Object.freeze(Object.create(null)) as B3ContentRoleCandidate;
      roles.set(result, r); return result;
    },
    assert(role: B3ContentRoleCandidate, expected: RContentRoleCandidate): void {
      if (this !== factory || owner(role) !== requireRContentCandidate(expected)) throw new TypeError('content B3 expected operation');
    },
    issue(role: B3ContentRoleCandidate, scope: ContentScopeCandidate, body: unknown): B3ContentEvidenceCandidate {
      if (this !== factory) throw new TypeError('content B3 factory receiver');
      const r = owner(role), ownScope = contentScopeCandidate(scope);
      // Entry/Action/ordinal/source membership remains B3's native prerequisite.
      const content = userBodyContentCandidateV1(body);
      requireContentContextCandidate(r.context);
      const result = Object.freeze(Object.create(null)) as B3ContentEvidenceCandidate;
      evidence.set(result, Object.freeze({ role, r, scope: ownScope, content })); return result;
    },
    read(role: B3ContentRoleCandidate, value: B3ContentEvidenceCandidate, recipient: RContentRecipientCandidate) {
      if (this !== factory) throw new TypeError('content B3 factory receiver');
      const r = owner(role), item = evidence.get(value);
      if (rContentRecipients.get(recipient) !== r || item === undefined || item.role !== role || item.r !== r) {
        throw new TypeError('content B3 evidence/recipient');
      }
      return Object.freeze({ scope: item.scope, content: item.content });
    },
  });
  b3ContentFactories.add(factory); return factory;
}
// R-private predicate, never a provider/classifier result or public comparison API.
function compareContentInRCandidate(role: RContentRoleCandidate,
  b2Role: B2ContentRoleCandidate, b2Evidence: B2ContentEvidenceCandidate,
  b3Role: B3ContentRoleCandidate, b3Evidence: B3ContentEvidenceCandidate,
): boolean {
  const r = requireRContentCandidate(role);
  const left = r.b2.read(b2Role, b2Evidence, r.recipient);
  const right = r.b3.read(b3Role, b3Evidence, r.recipient);
  requireContentContextCandidate(r.context);
  return left.scope.orgId === right.scope.orgId && left.scope.agentId === right.scope.agentId &&
    left.scope.sessionId === right.scope.sessionId && left.scope.mutationId === right.scope.mutationId &&
    sameContentCandidateV1(left.content, right.content);
}
