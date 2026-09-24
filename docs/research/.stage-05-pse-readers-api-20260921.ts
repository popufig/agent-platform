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

// Candidate upstream R authority cut; private frame binding is still B0-owned.
declare const contentOperationBrand: unique symbol, contentRecipientBrand: unique symbol;
export interface ContentOperationCandidate { readonly [contentOperationBrand]: true }
export interface ContentRecipientCandidate { readonly [contentRecipientBrand]: true }
export interface ContentOperationContextCandidate {
 readonly invocation: RegistryAdminPolicyUnknownCommitInvocationV12;
 readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
 readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
}
interface ContentOperationRecordCandidate { readonly context: ContentOperationContextCandidate }
const contentOperations = new WeakMap<ContentOperationCandidate,ContentOperationRecordCandidate>();
const contentRecipients = new WeakMap<ContentRecipientCandidate,ContentOperationRecordCandidate>();
const contentOperationInvocations = new WeakMap<RegistryAdminPolicyUnknownCommitInvocationV12,ContentOperationRecordCandidate>();
function requireContentOperationCandidate(operation: ContentOperationCandidate): ContentOperationRecordCandidate {
 const r=contentOperations.get(operation);
 if(!r || contentOperationInvocations.get(r.context.invocation)!==r) throw new TypeError('content operation identity');
 requireContentOperationContextCandidate(r.context); return r;
}
function requireContentOperationContextCandidate(context: ContentOperationContextCandidate): void {
 const session=jointSessionLifetimeRecordsV12.get(context.lifetime);
 if(!session || jointSessionLifetimeAcceptorRecordsV12.get(context.acceptor)!==session ||
    frameInvocationBindingsV12.get(context.invocation)?.session!==session) throw new TypeError('content operation context');
 assertFrameSessionActiveV12(context.invocation);
 const stage=frameInvocationsV12.get(context.invocation)?.stage;
 if(stage!=='ISSUED' && stage!=='WRITER_ACCEPTED') throw new TypeError('content operation stage');
}
// This research constructor runs AFTER an instrumented B0 bind. In a full
// generation, association must be internal to actual B0 construction, not a
// second public creator or independently supplied authority.
export function createContentOperationCandidate(context: ContentOperationContextCandidate): ContentOperationCandidate {
 requireContentOperationContextCandidate(context);
 if(contentOperationInvocations.has(context.invocation)) throw new TypeError('content operation already associated');
 const own=Object.freeze({invocation:context.invocation,lifetime:context.lifetime,acceptor:context.acceptor});
 const r=Object.freeze({context:own}), operation=Object.freeze(Object.create(null)) as ContentOperationCandidate;
 contentOperations.set(operation,r);contentOperationInvocations.set(context.invocation,r);return operation;
}
export function assertContentOperationCandidate(operation: ContentOperationCandidate): void { requireContentOperationCandidate(operation); }
// Source-only permitted importer: R join. No provider/root construction result
// contains this mint or the resulting token. Runtime cannot authenticate caller code.
export function issueContentRecipientCandidate(operation: ContentOperationCandidate): ContentRecipientCandidate {
 const r=requireContentOperationCandidate(operation), token=Object.freeze(Object.create(null)) as ContentRecipientCandidate;
 contentRecipients.set(token,r);return token;
}
export function assertContentRecipientCandidate(recipient: ContentRecipientCandidate, expected: ContentOperationCandidate): void {
 const r=requireContentOperationCandidate(expected);
 if(contentRecipients.get(recipient)!==r) throw new TypeError('content recipient operation');
}

// Separate PSE family: source-only issuer is PSE's own authenticated method.
declare const pseRecipientBrand:unique symbol;
export interface PSEScopeRecipientCandidate { readonly [pseRecipientBrand]:true }
const pseScopeRecipients=new WeakMap<PSEScopeRecipientCandidate,ContentOperationRecordCandidate>();
export function issuePSEScopeRecipientCandidate(operation:ContentOperationCandidate):PSEScopeRecipientCandidate {
 const record=requireContentOperationCandidate(operation),token=Object.freeze(Object.create(null)) as PSEScopeRecipientCandidate;
 pseScopeRecipients.set(token,record);return token;
}
export function assertPSEScopeRecipientCandidate(recipient:PSEScopeRecipientCandidate,expected:ContentOperationCandidate):void {
 const record=requireContentOperationCandidate(expected);
 if(pseScopeRecipients.get(recipient)!==record)throw new TypeError('PSE scope recipient operation');
}
