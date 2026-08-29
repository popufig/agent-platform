import {
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type {
  RegistryActorFactActionV12,
  RegistryActorFactKindV12,
} from "./registry-admin-policy-v12-schema.ts";

const objectCreate = Object.create;
const objectDefineProperty = Object.defineProperty;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
const objectGetPrototypeOf = Object.getPrototypeOf;
const objectIsFrozen = Object.isFrozen;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const numberIsInteger = Number.isInteger;
const bigintFrom = BigInt;
const bigintToString = BigInt.prototype.toString;

const arrayPush = Array.prototype.push;
const arraySome = Array.prototype.some;
const setHas = Set.prototype.has;
const stringCharCodeAt = String.prototype.charCodeAt;
const stringIncludes = String.prototype.includes;
const stringStartsWith = String.prototype.startsWith;
const stringSlice = String.prototype.slice;
const stringIndexOf = String.prototype.indexOf;
const stringLastIndexOf = String.prototype.lastIndexOf;
const regExpTest = RegExp.prototype.test;

const intrinsicWeakMap = WeakMap;
const weakMapGet = intrinsicWeakMap.prototype.get;
const weakMapSet = intrinsicWeakMap.prototype.set;
const intrinsicWeakSet = WeakSet;
const weakSetHas = intrinsicWeakSet.prototype.has;
const weakSetAdd = intrinsicWeakSet.prototype.add;

const intrinsicUint8Array = Uint8Array;
const intrinsicUint8ArrayPrototype = intrinsicUint8Array.prototype;
const intrinsicArrayBufferPrototype = ArrayBuffer.prototype;
const intrinsicDataView = DataView;
const dataViewGetUint32 = intrinsicDataView.prototype.getUint32;
const dataViewGetBigUint64 = intrinsicDataView.prototype.getBigUint64;
const dataViewSetUint32 = intrinsicDataView.prototype.setUint32;
const dataViewSetBigUint64 = intrinsicDataView.prototype.setBigUint64;
const uint8ArrayOf = intrinsicUint8Array.of;
const uint8ArraySet = intrinsicUint8ArrayPrototype.set;

const intrinsicBuffer = Buffer;
const bufferFrom = intrinsicBuffer.from;
const bufferIsBuffer = intrinsicBuffer.isBuffer;
const bufferToString = intrinsicBuffer.prototype.toString;

const intrinsicTextEncoder = TextEncoder;
const textEncoderEncode = intrinsicTextEncoder.prototype.encode;
const intrinsicTextDecoder = TextDecoder;
const textDecoderDecode = intrinsicTextDecoder.prototype.decode;

const createHashIntrinsic = createHash;
const createHmacIntrinsic = createHmac;
const hkdfSyncIntrinsic = hkdfSync;
const randomBytesIntrinsic = randomBytes;
const timingSafeEqualIntrinsic = timingSafeEqual;

export type RegistryWriterErrorCodeV12 =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INACTIVE_PARENT"
  | "REVISION_CONFLICT"
  | "ID_COLLISION"
  | "IDEMPOTENCY_EXPIRED"
  | "INVALID_CURSOR"
  | "CURSOR_EXPIRED"
  | "CONTENT_DIGEST_COLLISION"
  | "RESOLUTION_REJECTED"
  | "VERSION_EXHAUSTED"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN"
  | "UNAVAILABLE";

const writerErrorMetadata = new intrinsicWeakMap<
  object,
  Readonly<{ readonly code: RegistryWriterErrorCodeV12; readonly message: string }>
>();

export type RegistryAssetCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "CONTENT_CONVERGED_NO_CAUSAL_PROOF"
  | "ROLLED_BACK_CONTENT_DIGEST_COLLISION"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryConfigurationCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "ROLLED_BACK_REVISION_LOST"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryAssetPublishResultV12 =
  | Readonly<{
      readonly kind: "PUBLISHED" | "REPLAYED";
      readonly operationId: string;
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: true;
    }>
  | Readonly<{
      readonly kind: "CONTENT_EXISTS";
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: false;
    }>;

export type RegistryConfigurationPublishResultV12 = Readonly<{
  readonly kind: "PUBLISHED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly agentRowVersion: string;
}>;

export type RegistryPreparedWriteResultV12 = Readonly<{
  readonly operationHandle: string;
  readonly expiresAtMs: string;
}>;

export type RegistrySessionGenesisResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export class RegistryWriterErrorV12 extends Error {
  declare readonly name: "RegistryWriterErrorV12";
  declare readonly code: RegistryWriterErrorCodeV12;
  constructor(code: RegistryWriterErrorCodeV12, message: string) {
    super(message);
    objectDefineProperty(this, "name", {
      value: "RegistryWriterErrorV12",
      enumerable: false,
      configurable: false,
      writable: false,
    });
    objectDefineProperty(this, "code", {
      value: code,
      enumerable: true,
      configurable: false,
      writable: false,
    });
    reflectApply(weakMapSet, writerErrorMetadata, [
      this,
      objectFreeze({ code, message }),
    ]);
  }
}

export type RegistryStoredAssetPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: "TOOL_MANIFEST" | "SKILL";
  readonly assetDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdByServicePrincipalId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export type RegistryStoredConfigurationPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly expectedAgentRowVersion: bigint;
  readonly agentRowVersion: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export interface RegistryAuthenticatedRequestContextV12 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly providerIssuer: string;
  readonly expiresAtMs: bigint;
}

export interface RegistryAuthenticatedRequestAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedRequestContextV12;
}

export interface RegistryAuthenticatedServiceContextV12 {
  readonly servicePrincipalId: string;
}

export interface RegistryAuthenticatedServiceAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedServiceContextV12;
}

export interface RegistryVerifiedWriteHandleComparisonV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssueRequestV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssuerV12 {
  issue(input: RegistryWriteHandleIssueRequestV12): RegistryPreparedWriteResultV12;
}

export interface RegistryVerifiedWriteHandleAcceptorV12 {
  accept(
    value: unknown,
    requestCanonicalBytes: Uint8Array,
  ): RegistryVerifiedWriteHandleComparisonV12;
}

export interface RegistryActorFactIntegrityPortV12 {
  assertExactActorFact(
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ): void;
}

export interface RegistryStoredActorFactIntegrityPortV12 {
  assertStoredAssetPublication(fact: RegistryStoredAssetPublicationFactV12): void;
  assertStoredConfigurationPublication(
    fact: RegistryStoredConfigurationPublicationFactV12,
  ): void;
}

export interface RegistryAdminPolicyLocalReopenPortV12 {
  assertAllRegistryAdminPolicyFactsExact(): void;
}

export interface RegistryStoredActorFactAggregateReopenPortV12 {
  assertAllStoredActorFactsExact(): void;
}

export interface RegistrySessionGenesisRequestV12 {
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly operation: RegistryVerifiedWriteHandleComparisonV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly title: string | null;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
}

export interface RegistrySessionGenesisRequestIssuerV12 {
  issue(input: RegistrySessionGenesisRequestV12): unknown;
}

export interface RegistrySessionGenesisRequestAcceptorV12 {
  accept(value: unknown): RegistrySessionGenesisRequestV12;
}

export interface RegistrySessionGenesisPortV12 {
  createSessionGenesis(
    requestCapability: unknown,
  ): Promise<RegistrySessionGenesisResultV12>;
}

export type RegistryLivePageInputV12 = Readonly<{
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryLivePageResultV12<T> = Readonly<{
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly pageSize: number;
  readonly consistency: "LIVE";
}>;

export type RegistryReadAdminAgentBootstrapInputV12 = Readonly<{
  readonly agentId: string;
  readonly conversationId: string | null;
}>;

export type RegistryListSelectableAgentsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryListSessionsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryOpenSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}>;

export type RegistryAuthorizeSessionMessageInputV12 = RegistryOpenSessionInputV12;

export type RegistryAdminAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly status: "ACTIVE";
  readonly currentConfigVersion: string | null;
  readonly nextConfigVersion: string;
  readonly rowVersion: string;
}>;

export type RegistryCurrentConfigurationIdentityV12 = Readonly<{
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistryAgentAdminGrantProjectionV12 = Readonly<{
  readonly targetAction: "CONFIG_PUBLISH" | "INTERACTION_POLICY_MANAGE" | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistryInteractionGrantProjectionV12 = Readonly<{
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistrySelectedConversationPolicyV12 = Readonly<{
  readonly conversationId: string;
  readonly conversationStatus: "ACTIVE" | "REVOKED";
  readonly conversationRevision: string;
  readonly membershipStatus: "ACTIVE" | "REVOKED" | null;
  readonly membershipRevision: string | null;
  readonly interactionGrants: readonly RegistryInteractionGrantProjectionV12[];
}>;

export type RegistryAdminAgentBootstrapV12 = Readonly<{
  readonly agent: RegistryAdminAgentListItemV12;
  readonly currentConfiguration: RegistryCurrentConfigurationIdentityV12 | null;
  readonly currentAgentAdminGrants: readonly RegistryAgentAdminGrantProjectionV12[];
  readonly selectedConversation: RegistrySelectedConversationPolicyV12 | null;
}>;

export type RegistrySelectableAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly currentConfigVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistrySessionListItemV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
}>;

export type RegistryOpenSessionResultV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
}>;

/**
 * Read-only current-policy evidence for the developer-preview message adapter.
 *
 * This is not a Turn assertion and cannot authorize Runtime work by itself. The
 * preview adapter retains it only as explanation evidence while its disposable
 * sidecar revalidates this method immediately before delivery.
 */
export type RegistrySessionMessageAuthorizationV12 = Readonly<{
  readonly session: RegistryOpenSessionResultV12;
  readonly action: "SESSION_MESSAGE";
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly conversationRevision: string;
  readonly conversationAgentRevision: string;
  readonly interactionGrantRevision: string;
  readonly authorizedAtMs: string;
  readonly authorityExpiresAtMs: string;
}>;

export interface RegistryAdminPolicyReaderV12 {
  listAdminAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryLivePageInputV12,
  ): RegistryLivePageResultV12<RegistryAdminAgentListItemV12>;
  readAdminAgentBootstrap(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryReadAdminAgentBootstrapInputV12,
  ): RegistryAdminAgentBootstrapV12;
  listSelectableAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSelectableAgentsInputV12,
  ): RegistryLivePageResultV12<RegistrySelectableAgentListItemV12>;
  listSessionsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSessionsInputV12,
  ): RegistryLivePageResultV12<RegistrySessionListItemV12>;
  openSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryOpenSessionInputV12,
  ): RegistryOpenSessionResultV12;
  authorizeSessionMessage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryAuthorizeSessionMessageInputV12,
  ): RegistrySessionMessageAuthorizationV12;
}

export type RegistryCreateAgentInputV12 = Readonly<{
  readonly displayName: string;
}>;

export type RegistrySetOrgAdminActionGrantInputV12 = Readonly<{
  readonly targetAction:
    | "ADMIN_AGENT_LIST"
    | "ADMIN_AGENT_READ"
    | "AGENT_CREATE"
    | "CONVERSATION_MANAGE"
    | "ORG_ADMIN_GRANT_MANAGE"
    | "AGENT_ADMIN_GRANT_MANAGE";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetAgentAdminActionGrantInputV12 = Readonly<{
  readonly agentId: string;
  readonly targetAction:
    | "CONFIG_PUBLISH"
    | "INTERACTION_POLICY_MANAGE"
    | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateWebConversationInputV12 = Readonly<Record<never, never>>;

export type RegistrySetWebConversationStatusInputV12 = Readonly<{
  readonly conversationId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string;
}>;

export type RegistrySetConversationAgentMembershipInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetInteractionActionGrantInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly title: string | null;
}>;

export type RegistryAgentCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly currentConfigVersion: null;
  readonly nextConfigVersion: "1";
  readonly rowVersion: "1";
}>;

export type RegistryConversationCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly revision: "1";
  readonly status: "ACTIVE";
}>;

export type RegistryPolicyChangeResultV12 =
  | Readonly<{
      readonly kind: "CHANGED" | "REPLAYED";
      readonly operationId: string;
      readonly revision: string;
    }>
  | Readonly<{
      readonly kind: "UNCHANGED";
      readonly currentRevision: string;
    }>;

export interface RegistryAdminPolicyWriterV12 {
  prepareCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
    operationHandle: string,
  ): RegistryAgentCreateResultV12;
  prepareSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
    operationHandle: string,
  ): RegistryConversationCreateResultV12;
  prepareSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
    operationHandle: string,
  ): Promise<RegistrySessionGenesisResultV12>;
}

type RegistryRouteTagV12 =
  | 0x01
  | 0x02
  | 0x03
  | 0x04
  | 0x05
  | 0x06
  | 0x07
  | 0x08
  | 0x09
  | 0x0a
  | 0x0b;

type RegistryCursorTagV12 = 0x01 | 0x02 | 0x03;

const INT64_MAX = 9_223_372_036_854_775_807n;
const MAX_REQUEST_BYTES = 67_108_864;
const MAX_CLAIMS_BYTES = 32_768;
const MAX_CURSOR_CLAIMS_BYTES = 2_266;
const MAX_CURSOR_CLAIMS_BASE64URL = 3_022;
const MAX_CURSOR_TOKEN_CHARACTERS = 3_071;
const textEncoder = new intrinsicTextEncoder();
const fatalTextDecoder = new intrinsicTextDecoder(
  "utf-8",
  { fatal: true, ignoreBOM: true },
);

function requireIntrinsicGetter(
  value: (() => unknown) | undefined,
  name: string,
): () => unknown {
  if (value === undefined) throw new Error(`required ${name} intrinsic is unavailable`);
  return value;
}

const typedArrayPrototype = objectGetPrototypeOf(intrinsicUint8ArrayPrototype) as object;
const typedArrayBufferGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "buffer")?.get,
  "TypedArray buffer getter",
);
const typedArrayByteLengthGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "byteLength")?.get,
  "TypedArray byteLength getter",
);
const typedArrayByteOffsetGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")?.get,
  "TypedArray byteOffset getter",
);
const arrayBufferByteLengthGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(intrinsicArrayBufferPrototype, "byteLength")?.get,
  "ArrayBuffer byteLength getter",
);
const arrayBufferResizableGetter = objectGetOwnPropertyDescriptor(
  intrinsicArrayBufferPrototype,
  "resizable",
)?.get;

const hashProbe = createHashIntrinsic("sha256");
const hashUpdate = hashProbe.update;
const hashDigest = hashProbe.digest;
reflectApply(hashDigest, hashProbe, []);
const hmacProbe = createHmacIntrinsic("sha256", new intrinsicUint8Array(0));
const hmacUpdate = hmacProbe.update;
const hmacDigest = hmacProbe.digest;
reflectApply(hmacDigest, hmacProbe, []);

function writerError(
  code: RegistryWriterErrorCodeV12,
  message: string,
): never {
  throw new RegistryWriterErrorV12(code, message);
}

function bytesOf(...values: number[]): Uint8Array {
  return reflectApply(uint8ArrayOf, intrinsicUint8Array, values) as Uint8Array;
}

function byteLengthOf(value: Uint8Array): number {
  return reflectApply(typedArrayByteLengthGetter, value, []) as number;
}

function pushValues<T>(target: T[], ...values: T[]): void {
  reflectApply(arrayPush, target, values);
}

function someValue<T>(
  values: readonly T[],
  predicate: (value: T, index: number) => boolean,
): boolean {
  return reflectApply(arraySome, values, [predicate]) as boolean;
}

function setContains<T>(values: ReadonlySet<T>, value: unknown): boolean {
  return reflectApply(setHas, values, [value]) as boolean;
}

function matches(pattern: RegExp, value: string): boolean {
  return reflectApply(regExpTest, pattern, [value]) as boolean;
}

function hasUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = reflectApply(stringCharCodeAt, value, [index]) as number;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = reflectApply(stringCharCodeAt, value, [index + 1]) as number;
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function utf8(value: string): Uint8Array {
  if (!hasUnicodeScalarText(value)) {
    writerError("INVALID_INPUT", "text contains a non-scalar surrogate");
  }
  return reflectApply(textEncoderEncode, textEncoder, [value]) as Uint8Array;
}

function requireBoundedText(
  value: unknown,
  minimum: number,
  maximum: number,
  allowNul = false,
): string {
  if (
    typeof value !== "string" ||
    value.length > maximum ||
    !hasUnicodeScalarText(value)
  ) {
    writerError("INVALID_INPUT", "text input is not canonical Unicode-scalar text");
  }
  const bytes = reflectApply(textEncoderEncode, textEncoder, [value]) as Uint8Array;
  if (
    byteLengthOf(bytes) < minimum ||
    byteLengthOf(bytes) > maximum ||
    (!allowNul && (reflectApply(stringIncludes, value, ["\0"]) as boolean))
  ) {
    writerError("INVALID_INPUT", "text input is outside its byte domain");
  }
  return value;
}

function requireUint8ArrayView(
  value: unknown,
  minimum: number,
  maximum: number,
  allowNodeBuffer: boolean,
): asserts value is Uint8Array {
  if (typeof value !== "object" || value === null) {
    writerError("INVALID_INPUT", "byte input is not an exact Uint8Array view");
  }
  let byteLength: number;
  let byteOffset: number;
  let buffer: ArrayBuffer;
  let backingByteLength: number;
  let resizable = false;
  try {
    byteLength = reflectApply(typedArrayByteLengthGetter, value, []) as number;
    byteOffset = reflectApply(typedArrayByteOffsetGetter, value, []) as number;
    buffer = reflectApply(typedArrayBufferGetter, value, []) as ArrayBuffer;
    backingByteLength = reflectApply(arrayBufferByteLengthGetter, buffer, []) as number;
    if (arrayBufferResizableGetter !== undefined) {
      resizable = reflectApply(arrayBufferResizableGetter, buffer, []) as boolean;
    }
  } catch {
    writerError("INVALID_INPUT", "byte input is detached, shared, or not a built-in view");
  }
  const exactPrototype = objectGetPrototypeOf(value) === intrinsicUint8ArrayPrototype;
  if (
    (!exactPrototype && (!allowNodeBuffer || !bufferIsBuffer(value))) ||
    objectGetPrototypeOf(buffer) !== intrinsicArrayBufferPrototype ||
    resizable ||
    byteOffset > backingByteLength ||
    byteLength > backingByteLength - byteOffset ||
    byteLength < minimum ||
    byteLength > maximum
  ) {
    writerError("INVALID_INPUT", "byte input has an invalid backing store or length");
  }
}

function exactUint8ArrayView(
  value: unknown,
  minimum: number,
  maximum: number,
): asserts value is Uint8Array {
  requireUint8ArrayView(value, minimum, maximum, false);
}

function exactOrNodeBufferView(
  value: unknown,
  minimum: number,
  maximum: number,
): asserts value is Uint8Array {
  requireUint8ArrayView(value, minimum, maximum, true);
}

function copyExactUint8ArrayUnchecked(value: Uint8Array): Uint8Array {
  try {
    const byteLength = reflectApply(
      typedArrayByteLengthGetter,
      value,
      [],
    ) as number;
    const result = new intrinsicUint8Array(byteLength);
    reflectApply(uint8ArraySet, result, [value]);
    return result;
  } catch {
    writerError("INVALID_INPUT", "byte input detached during capture");
  }
}

function byteViewsOverlap(left: Uint8Array, right: Uint8Array): boolean {
  const leftBuffer = reflectApply(typedArrayBufferGetter, left, []) as ArrayBuffer;
  const rightBuffer = reflectApply(typedArrayBufferGetter, right, []) as ArrayBuffer;
  if (leftBuffer !== rightBuffer) return false;
  const leftOffset = reflectApply(typedArrayByteOffsetGetter, left, []) as number;
  const rightOffset = reflectApply(typedArrayByteOffsetGetter, right, []) as number;
  const leftLength = reflectApply(typedArrayByteLengthGetter, left, []) as number;
  const rightLength = reflectApply(typedArrayByteLengthGetter, right, []) as number;
  return leftOffset < rightOffset + rightLength &&
    rightOffset < leftOffset + leftLength;
}

function exactUint8ArraySpan(
  value: Uint8Array,
  start: number,
  end?: number,
): Uint8Array {
  let byteLength: number;
  let buffer: ArrayBuffer;
  let byteOffset: number;
  try {
    byteLength = reflectApply(
      typedArrayByteLengthGetter,
      value,
      [],
    ) as number;
    buffer = reflectApply(typedArrayBufferGetter, value, []) as ArrayBuffer;
    byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      value,
      [],
    ) as number;
  } catch {
    writerError("INVALID_INPUT", "byte input detached during span creation");
  }
  const spanEnd = end ?? byteLength;
  if (
      !numberIsInteger(start) ||
      !numberIsInteger(spanEnd) ||
    start < 0 ||
    spanEnd < start ||
    spanEnd > byteLength
  ) {
    writerError("INVALID_INPUT", "byte span is outside the captured view");
  }
  try {
    return new intrinsicUint8Array(buffer, byteOffset + start, spanEnd - start);
  } catch {
    writerError("INVALID_INPUT", "byte input detached during span creation");
  }
}

function ownBytes(value: unknown, minimum: number, maximum: number): Uint8Array {
  exactUint8ArrayView(value, minimum, maximum);
  return copyExactUint8ArrayUnchecked(value);
}

function ownBytesOrNodeBuffer(
  value: unknown,
  minimum: number,
  maximum: number,
): Uint8Array {
  exactOrNodeBufferView(value, minimum, maximum);
  return copyExactUint8ArrayUnchecked(value);
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  const leftLength = byteLengthOf(left);
  if (leftLength !== byteLengthOf(right)) return false;
  let difference = 0;
  for (let index = 0; index < leftLength; index += 1) {
    difference |= left[index]! ^ right[index]!;
  }
  return difference === 0;
}

function u32(value: number): Uint8Array {
  if (!numberIsInteger(value) || value < 0 || value > 0xffff_ffff) {
    writerError("INVALID_INPUT", "u32 value is outside range");
  }
  const result = new intrinsicUint8Array(4);
  const buffer = reflectApply(typedArrayBufferGetter, result, []) as ArrayBuffer;
  const view = new intrinsicDataView(buffer);
  reflectApply(dataViewSetUint32, view, [0, value, false]);
  return result;
}

function u64(value: bigint): Uint8Array {
  if (value < 0n || value > INT64_MAX) {
    writerError("INVALID_INPUT", "u64 value is outside signed-64 authority range");
  }
  const result = new intrinsicUint8Array(8);
  const buffer = reflectApply(typedArrayBufferGetter, result, []) as ArrayBuffer;
  const view = new intrinsicDataView(buffer);
  reflectApply(dataViewSetBigUint64, view, [0, value, false]);
  return result;
}

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    const partLength = byteLengthOf(part);
    if (length > MAX_REQUEST_BYTES + MAX_CLAIMS_BYTES + 65_536 - partLength) {
      writerError("INVALID_INPUT", "framed byte sequence is too large");
    }
    length += partLength;
  }
  const result = new intrinsicUint8Array(length);
  let offset = 0;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    reflectApply(uint8ArraySet, result, [part, offset]);
    offset += byteLengthOf(part);
  }
  return result;
}

function frameText(value: string): Uint8Array {
  const bytes = utf8(value);
  return concatBytes([u32(byteLengthOf(bytes)), bytes]);
}

function frameBytes(value: Uint8Array): Uint8Array {
  return concatBytes([u32(byteLengthOf(value)), value]);
}

function optionalText(value: string | null): Uint8Array {
  return value === null
    ? bytesOf(0)
    : concatBytes([bytesOf(1), frameText(value)]);
}

function optionalU64(value: bigint | null): Uint8Array {
  return value === null
    ? bytesOf(0)
    : concatBytes([bytesOf(1), u64(value)]);
}

function domain(value: string): Uint8Array {
  return concatBytes([utf8(value), bytesOf(0)]);
}

function exactDataRecord(
  entries: readonly (readonly [string, unknown])[],
): Readonly<Record<string, unknown>> {
  const result = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(result);
}

function captureExactDataRecord(
  value: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" ||
    value === null ||
    objectGetPrototypeOf(value) !== null
  ) {
    writerError("INVALID_INPUT", "input must be a null-prototype data record");
  }
  if (!objectIsFrozen(value)) {
    writerError("INVALID_INPUT", "input data record must be frozen");
  }
  const descriptors = objectGetOwnPropertyDescriptors(value);
  const ownKeys = reflectOwnKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    someValue(
      ownKeys,
      (key, index) => typeof key !== "string" || key !== keys[index],
    )
  ) {
    writerError("INVALID_INPUT", "input property order or set is invalid");
  }
  const captured = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true ||
      descriptor.configurable !== false ||
      descriptor.writable !== false
    ) {
      writerError("INVALID_INPUT", "input property descriptor is invalid");
    }
    objectDefineProperty(captured, key, {
      value: descriptor.value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(captured);
}

function captureFactoryDataRecord(
  value: unknown,
  keys: readonly string[],
  label: string,
): Readonly<Record<string, unknown>> {
  if (typeof value !== "object" || value === null) {
    throw new TypeError(`${label} must be an object`);
  }
  const descriptors = objectGetOwnPropertyDescriptors(value);
  const ownKeys = reflectOwnKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    someValue(
      ownKeys,
      (key, index) => typeof key !== "string" || key !== keys[index],
    )
  ) {
    throw new TypeError(`${label} has an invalid property set or order`);
  }
  const entries: (readonly [string, unknown])[] = [];
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(`${label}.${key} must be an own enumerable data property`);
    }
    reflectApply(arrayPush, entries, [[key, descriptor.value]]);
  }
  return exactDataRecord(entries);
}

function requireCanonicalPositiveDecimal(value: unknown): bigint {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 19 ||
    !matches(/^[1-9][0-9]*$/, value)
  ) {
    writerError("INVALID_INPUT", "positive decimal input is not canonical");
  }
  const parsed = bigintFrom(value);
  if (parsed > INT64_MAX) writerError("INVALID_INPUT", "positive decimal exceeds int64");
  return parsed;
}

function requireOptionalCanonicalPositiveDecimal(value: unknown): bigint | null {
  return value === null ? null : requireCanonicalPositiveDecimal(value);
}

function requireInt64(
  value: unknown,
  minimum: bigint,
  description: string,
): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    writerError("INVALID_INPUT", `${description} is outside the signed-64 range`);
  }
  return value;
}

function requireNullableBoundedText(
  value: unknown,
  minimum: number,
  maximum: number,
): string | null {
  return value === null ? null : requireBoundedText(value, minimum, maximum);
}

function requireNullablePlatformId(
  value: unknown,
  prefix: "agt_" | "cnv_" | "ins_" | "ses_",
): string | null {
  return value === null ? null : requirePlatformId(value, prefix);
}

function requirePlatformId(
  value: unknown,
  prefix:
    | "act_"
    | "agt_"
    | "asn_"
    | "aud_"
    | "cnv_"
    | "ins_"
    | "rwo_"
    | "ses_"
    | "skv_"
    | "tmv_"
    | "trc_"
    | "was_",
): string {
  if (
    typeof value !== "string" ||
    value.length !== 26 ||
    !(reflectApply(stringStartsWith, value, [prefix]) as boolean) ||
    !matches(
      /^[A-Za-z0-9_-]{22}$/,
      reflectApply(stringSlice, value, [4]) as string,
    )
  ) {
    writerError("INVALID_INPUT", "platform id is not canonical");
  }
  return value;
}

function requireDigestHex(value: unknown): string {
  if (
    typeof value !== "string" ||
    !matches(/^[0-9a-f]{64}$/, value)
  ) {
    writerError("INVALID_INPUT", "digest text is not canonical lowercase SHA-256");
  }
  return value;
}

function decodeDigestHex(value: string): Uint8Array {
  requireDigestHex(value);
  return new intrinsicUint8Array(
    reflectApply(bufferFrom, intrinsicBuffer, [value, "hex"]) as Uint8Array,
  );
}

function sha256(value: Uint8Array): Uint8Array {
  const hash = createHashIntrinsic("sha256");
  reflectApply(hashUpdate, hash, [value]);
  return new intrinsicUint8Array(
    reflectApply(hashDigest, hash, []) as Uint8Array,
  );
}

function base64url(value: Uint8Array): string {
  const encoded = reflectApply(
    bufferFrom,
    intrinsicBuffer,
    [value],
  ) as Uint8Array;
  return reflectApply(bufferToString, encoded, ["base64url"]) as string;
}

function isAscii(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    if ((reflectApply(stringCharCodeAt, value, [index]) as number) > 0x7f) {
      return false;
    }
  }
  return true;
}

function isBase64urlRange(value: string, start: number, end: number): boolean {
  for (let index = start; index < end; index += 1) {
    const code = reflectApply(stringCharCodeAt, value, [index]) as number;
    if (
      !(
        (code >= 0x41 && code <= 0x5a) ||
        (code >= 0x61 && code <= 0x7a) ||
        (code >= 0x30 && code <= 0x39) ||
        code === 0x5f ||
        code === 0x2d
      )
    ) {
      return false;
    }
  }
  return true;
}

function decodeCanonicalBase64url(
  value: string,
  minimumBytes: number,
  maximumBytes: number,
): Uint8Array {
  if (!matches(/^[A-Za-z0-9_-]+$/, value) || value.length % 4 === 1) {
    writerError("INVALID_INPUT", "base64url segment grammar is invalid");
  }
  const decoded = new intrinsicUint8Array(
    reflectApply(bufferFrom, intrinsicBuffer, [value, "base64url"]) as Uint8Array,
  );
  const decodedLength = byteLengthOf(decoded);
  if (
    decodedLength < minimumBytes ||
    decodedLength > maximumBytes ||
    base64url(decoded) !== value
  ) {
    writerError("INVALID_INPUT", "base64url segment is not canonical or bounded");
  }
  return decoded;
}

export function encodeRegistryRandomIdV12(
  kind:
    | "WRITE_OPERATION"
    | "ACTOR_ASSERTION"
    | "ACTOR_AUDIT_EVENT"
    | "TRACE"
    | "AGENT"
    | "CONVERSATION"
    | "SESSION"
    | "TOOL_MANIFEST_VERSION"
    | "SKILL_VERSION",
  raw16: Uint8Array,
): string {
  let prefix: string;
  switch (kind as unknown) {
    case "WRITE_OPERATION": prefix = "rwo_"; break;
    case "ACTOR_ASSERTION": prefix = "asn_"; break;
    case "ACTOR_AUDIT_EVENT": prefix = "aud_"; break;
    case "TRACE": prefix = "trc_"; break;
    case "AGENT": prefix = "agt_"; break;
    case "CONVERSATION": prefix = "cnv_"; break;
    case "SESSION": prefix = "ses_"; break;
    case "TOOL_MANIFEST_VERSION": prefix = "tmv_"; break;
    case "SKILL_VERSION": prefix = "skv_"; break;
    default:
      writerError("INVALID_INPUT", "random-id kind is outside the closed set");
  }
  const bytes = ownBytesOrNodeBuffer(raw16, 16, 16);
  const result = prefix + base64url(bytes);
  if (result.length !== 26) writerError("INVALID_INPUT", "random-id encoding failed");
  return result;
}

class ByteReader {
  readonly bytes: Uint8Array;
  offset = 0;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  readByte(): number {
    if (this.offset >= byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated bytes");
    }
    return this.bytes[this.offset++]!;
  }

  readU32(): number {
    if (this.offset + 4 > byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated u32");
    }
    const buffer = reflectApply(
      typedArrayBufferGetter,
      this.bytes,
      [],
    ) as ArrayBuffer;
    const byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      this.bytes,
      [],
    ) as number;
    const view = new intrinsicDataView(
      buffer,
      byteOffset + this.offset,
      4,
    );
    const value = reflectApply(dataViewGetUint32, view, [0, false]) as number;
    this.offset += 4;
    return value;
  }

  readU64(): bigint {
    if (this.offset + 8 > byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated u64");
    }
    const buffer = reflectApply(
      typedArrayBufferGetter,
      this.bytes,
      [],
    ) as ArrayBuffer;
    const byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      this.bytes,
      [],
    ) as number;
    const view = new intrinsicDataView(
      buffer,
      byteOffset + this.offset,
      8,
    );
    const value = reflectApply(dataViewGetBigUint64, view, [0, false]) as bigint;
    this.offset += 8;
    if (value > INT64_MAX) writerError("INVALID_INPUT", "u64 exceeds int64");
    return value;
  }

  readPositiveU64(): bigint {
    const value = this.readU64();
    if (value === 0n) writerError("INVALID_INPUT", "revision/version u64 must be positive");
    return value;
  }

  readView(length: number): Uint8Array {
    if (
      !numberIsInteger(length) ||
      length < 0 ||
      this.offset + length > byteLengthOf(this.bytes)
    ) {
      writerError("INVALID_INPUT", "truncated framed bytes");
    }
    const result = exactUint8ArraySpan(
      this.bytes,
      this.offset,
      this.offset + length,
    );
    this.offset += length;
    return result;
  }

  readFrame(maximum = MAX_REQUEST_BYTES): Uint8Array {
    const length = this.readU32();
    if (length > maximum) writerError("INVALID_INPUT", "framed bytes exceed route cap");
    return this.readView(length);
  }

  readText(maximum = 1_024, minimum = 0): string {
    const bytes = this.readFrame(maximum);
    if (byteLengthOf(bytes) < minimum) {
      writerError("INVALID_INPUT", "framed text is too short");
    }
    let value: string;
    try {
      value = reflectApply(
        textDecoderDecode,
        fatalTextDecoder,
        [bytes],
      ) as string;
    } catch {
      writerError("INVALID_INPUT", "framed text is not UTF-8");
    }
    if (
      !hasUnicodeScalarText(value) ||
      (reflectApply(stringIncludes, value, ["\0"]) as boolean) ||
      !equalBytes(utf8(value), bytes)
    ) {
      writerError("INVALID_INPUT", "framed text is not canonical");
    }
    return value;
  }

  readOptionalText(maximum = 1_024, minimum = 0): string | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) writerError("INVALID_INPUT", "optional text tag is invalid");
    return this.readText(maximum, minimum);
  }

  readOptionalU64(): bigint | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) writerError("INVALID_INPUT", "optional u64 tag is invalid");
    return this.readU64();
  }

  readOptionalPositiveU64(): bigint | null {
    const value = this.readOptionalU64();
    if (value === 0n) writerError("INVALID_INPUT", "optional revision u64 must be positive");
    return value;
  }

  requireEnd(): void {
    if (this.offset !== byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "canonical bytes contain an unknown tail");
    }
  }
}

type ParsedRouteTargetV12 = Readonly<{
  readonly tag: RegistryRouteTagV12;
  readonly values: readonly unknown[];
}>;

type ParsedRequestV12 = Readonly<{
  readonly tag: RegistryRouteTagV12;
  readonly values: readonly unknown[];
  readonly encoded: Uint8Array;
}>;

export type RegistryCanonicalRequestInspectionV12 = Readonly<{
  readonly routeTag: number;
  readonly values: readonly unknown[];
}>;

type ParsedFactIdentityV12 = Readonly<{
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly authorizingAction: RegistryActorFactActionV12;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint | null;
  readonly conversationAgentRevision: bigint | null;
  readonly interactionGrantRevision: bigint | null;
  readonly expectedTargetRevision: bigint | null;
  readonly expectedAgentRowVersion: bigint | null;
  readonly routeTarget: ParsedRouteTargetV12;
}>;

type ParsedClaimsV12 = Readonly<{
  readonly routeTag: RegistryRouteTagV12;
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

const actorFactActions = new Set<RegistryActorFactActionV12>([
  "AGENT_CREATE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
  "CONFIG_PUBLISH",
  "ASSET_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "SESSION_CREATE",
]);

const actorFactKinds = new Set<RegistryActorFactKindV12>([
  "AGENT",
  "ORG_GRANT_REVISION",
  "AGENT_GRANT_REVISION",
  "CONFIGURATION",
  "ASSET",
  "CONVERSATION_REVISION",
  "CONVERSATION_AGENT_REVISION",
  "INTERACTION_GRANT_REVISION",
  "SESSION_BINDING",
]);

const orgAdminGrantTargetActions = new Set([
  "ADMIN_AGENT_LIST",
  "ADMIN_AGENT_READ",
  "AGENT_CREATE",
  "CONVERSATION_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
]);

const agentAdminGrantTargetActions = new Set([
  "CONFIG_PUBLISH",
  "INTERACTION_POLICY_MANAGE",
  "ASSET_PUBLISH",
]);

const interactionGrantTargetActions = new Set([
  "AGENT_SELECT",
  "SESSION_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
]);

function requireClosedText(
  value: unknown,
  allowed: ReadonlySet<string>,
  description: string,
): string {
  if (typeof value !== "string" || !setContains(allowed, value)) {
    writerError("INVALID_INPUT", `${description} is outside the closed set`);
  }
  return value;
}

function requireDesiredStatus(value: unknown): "ACTIVE" | "REVOKED" {
  if (value !== "ACTIVE" && value !== "REVOKED") {
    writerError("INVALID_INPUT", "desired status is outside the closed set");
  }
  return value;
}

function requireSubject(
  kind: unknown,
  issuer: unknown,
  id: unknown,
): void {
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    writerError("INVALID_INPUT", "subject kind is outside the closed set");
  }
  if (kind === "ACTOR") {
    if (issuer !== "") writerError("INVALID_INPUT", "ACTOR subject issuer must be empty");
    requirePlatformId(id, "act_");
    return;
  }
  requireBoundedText(issuer, 1, 1_024);
  requireBoundedText(id, 1, 1_024);
}

function validateRouteTarget(target: ParsedRouteTargetV12): void {
  const values = target.values;
  switch (target.tag) {
    case 0x02:
      requireClosedText(values[0], orgAdminGrantTargetActions, "organization-admin target action");
      requireSubject(values[1], values[2], values[3]);
      requireDesiredStatus(values[4]);
      break;
    case 0x03:
      requireClosedText(values[1], agentAdminGrantTargetActions, "Agent-admin target action");
      requireSubject(values[2], values[3], values[4]);
      requireDesiredStatus(values[5]);
      break;
    case 0x05:
      if (values[2] !== "TOOL_MANIFEST") {
        writerError("INVALID_INPUT", "Tool route target kind is invalid");
      }
      break;
    case 0x06:
      if (values[2] !== "SKILL") {
        writerError("INVALID_INPUT", "Skill route target kind is invalid");
      }
      break;
    case 0x08:
      requireDesiredStatus(values[1]);
      break;
    case 0x09:
      requireDesiredStatus(values[2]);
      break;
    case 0x0a:
      requireClosedText(values[2], interactionGrantTargetActions, "interaction target action");
      requireSubject(values[3], values[4], values[5]);
      requireDesiredStatus(values[6]);
      break;
    default:
      break;
  }
}

function parseRouteTarget(bytes: Uint8Array): ParsedRouteTargetV12 {
  const reader = new ByteReader(bytes);
  const tag = reader.readByte() as RegistryRouteTagV12;
  const values: unknown[] = [];
  switch (tag) {
    case 0x01:
      pushValues(values, requirePlatformId(reader.readText(26, 26), "agt_"));
      break;
    case 0x02:
      pushValues(
        values,
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x03:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x04:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readPositiveU64(),
        reader.readPositiveU64(),
        ownBytes(reader.readFrame(32), 32, 32),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    case 0x05:
    case 0x06:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        requirePlatformId(
          reader.readText(26, 26),
          tag === 0x05 ? "tmv_" : "skv_",
        ),
        reader.readText(16, 1),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    case 0x07:
      pushValues(values, requirePlatformId(reader.readText(26, 26), "cnv_"));
      break;
    case 0x08:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        reader.readText(8, 1),
        reader.readPositiveU64(),
      );
      break;
    case 0x09:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x0a:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x0b:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        requirePlatformId(reader.readText(26, 26), "ses_"),
        reader.readOptionalText(512, 1),
        reader.readPositiveU64(),
        ownBytes(reader.readFrame(32), 32, 32),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    default:
      writerError("INVALID_INPUT", "route target tag is outside the closed set");
  }
  reader.requireEnd();
  const target = objectFreeze({ tag, values: objectFreeze(values) });
  validateRouteTarget(target);
  return target;
}

function parseFactIdentity(bytes: Uint8Array): ParsedFactIdentityV12 {
  const prefix = domain("agent-platform/registry-fact-identity/v1");
  const prefixLength = byteLengthOf(prefix);
  if (
    byteLengthOf(bytes) < prefixLength ||
    !equalBytes(exactUint8ArraySpan(bytes, 0, prefixLength), prefix)
  ) {
    writerError("INVALID_INPUT", "fact identity domain is invalid");
  }
  const reader = new ByteReader(exactUint8ArraySpan(bytes, prefixLength));
  const servicePrincipalId = reader.readText(1_024, 1);
  const requestApplicationId = reader.readText(1_024, 1);
  const requestInstallationId = requirePlatformId(reader.readText(26, 26), "ins_");
  const authorizingAction = reader.readText(1_024, 1) as RegistryActorFactActionV12;
  if (!setContains(actorFactActions, authorizingAction)) {
    writerError("INVALID_INPUT", "fact identity action is invalid");
  }
  const matchedSubjectKind = reader.readText(16, 1) as "ACTOR" | "GROUP" | "ROLE";
  if (
    matchedSubjectKind !== "ACTOR" &&
    matchedSubjectKind !== "GROUP" &&
    matchedSubjectKind !== "ROLE"
  ) {
    writerError("INVALID_INPUT", "fact identity subject kind is invalid");
  }
  const matchedSubjectIssuer = reader.readText(1_024);
  const matchedSubjectId = reader.readText(1_024, 1);
  requireSubject(matchedSubjectKind, matchedSubjectIssuer, matchedSubjectId);
  const authorizationRevision = reader.readPositiveU64();
  const conversationRevision = reader.readOptionalPositiveU64();
  const conversationAgentRevision = reader.readOptionalPositiveU64();
  const interactionGrantRevision = reader.readOptionalPositiveU64();
  const expectedTargetRevision = reader.readOptionalPositiveU64();
  const expectedAgentRowVersion = reader.readOptionalPositiveU64();
  const routeTarget = parseRouteTarget(reader.readFrame(MAX_CLAIMS_BYTES));
  reader.requireEnd();
  return objectFreeze({
    servicePrincipalId,
    requestApplicationId,
    requestInstallationId,
    authorizingAction,
    matchedSubjectKind,
    matchedSubjectIssuer,
    matchedSubjectId,
    authorizationRevision,
    conversationRevision,
    conversationAgentRevision,
    interactionGrantRevision,
    expectedTargetRevision,
    expectedAgentRowVersion,
    routeTarget,
  });
}

function encodeFactIdentity(input: ParsedFactIdentityV12): Uint8Array {
  const target = encodeRouteTarget(input.routeTarget);
  return concatBytes([
    domain("agent-platform/registry-fact-identity/v1"),
    frameText(input.servicePrincipalId),
    frameText(input.requestApplicationId),
    frameText(input.requestInstallationId),
    frameText(input.authorizingAction),
    frameText(input.matchedSubjectKind),
    frameText(input.matchedSubjectIssuer),
    frameText(input.matchedSubjectId),
    u64(input.authorizationRevision),
    optionalU64(input.conversationRevision),
    optionalU64(input.conversationAgentRevision),
    optionalU64(input.interactionGrantRevision),
    optionalU64(input.expectedTargetRevision),
    optionalU64(input.expectedAgentRowVersion),
    frameBytes(target),
  ]);
}

function encodeRouteTarget(target: ParsedRouteTargetV12): Uint8Array {
  const value = target.values;
  const parts: Uint8Array[] = [bytesOf(target.tag)];
  const text = (index: number): Uint8Array => frameText(value[index] as string);
  const integer = (index: number): Uint8Array => u64(value[index] as bigint);
  const optionalInteger = (index: number): Uint8Array => optionalU64(value[index] as bigint | null);
  const bytes = (index: number): Uint8Array => frameBytes(value[index] as Uint8Array);
  switch (target.tag) {
    case 0x01: pushValues(parts, text(0)); break;
    case 0x02: pushValues(parts, text(0), text(1), text(2), text(3), text(4), optionalInteger(5)); break;
    case 0x03: pushValues(parts, text(0), text(1), text(2), text(3), text(4), text(5), optionalInteger(6)); break;
    case 0x04: pushValues(parts, text(0), integer(1), integer(2), bytes(3), bytes(4)); break;
    case 0x05:
    case 0x06: pushValues(parts, text(0), text(1), text(2), bytes(3)); break;
    case 0x07: pushValues(parts, text(0)); break;
    case 0x08: pushValues(parts, text(0), text(1), integer(2)); break;
    case 0x09: pushValues(parts, text(0), text(1), text(2), optionalInteger(3)); break;
    case 0x0a: pushValues(parts, text(0), text(1), text(2), text(3), text(4), text(5), text(6), optionalInteger(7)); break;
    case 0x0b:
      pushValues(
        parts,
        text(0),
        text(1),
        text(2),
        value[3] === null
          ? bytesOf(0)
          : concatBytes([bytesOf(1), frameText(value[3] as string)]),
        integer(4),
        bytes(5),
        bytes(6),
      );
      break;
  }
  return concatBytes(parts);
}

function parseClaims(bytes: Uint8Array): ParsedClaimsV12 {
  const reader = new ByteReader(bytes);
  if (reader.readByte() !== 1) writerError("INVALID_INPUT", "claims version is invalid");
  const routeTag = reader.readByte() as RegistryRouteTagV12;
  if (routeTag < 0x01 || routeTag > 0x0b) writerError("INVALID_INPUT", "claims route tag is invalid");
  const action = reader.readText(1_024, 1) as RegistryActorFactActionV12;
  if (!setContains(actorFactActions, action)) {
    writerError("INVALID_INPUT", "claims action is invalid");
  }
  const operationId = requirePlatformId(reader.readText(26, 26), "rwo_");
  const assertionId = requirePlatformId(reader.readText(26, 26), "asn_");
  const auditEventId = requirePlatformId(reader.readText(26, 26), "aud_");
  const factKind = reader.readText(64, 1) as RegistryActorFactKindV12;
  if (!setContains(actorFactKinds, factKind)) {
    writerError("INVALID_INPUT", "claims fact kind is invalid");
  }
  const orgId = reader.readText(1_024, 1);
  const actorId = requirePlatformId(reader.readText(26, 26), "act_");
  const authSessionId = requirePlatformId(reader.readText(26, 26), "was_");
  const applicationId = reader.readOptionalText(1_024, 1);
  const installationId = reader.readOptionalText(26, 26);
  const conversationId = reader.readOptionalText(26, 26);
  const agentId = reader.readOptionalText(26, 26);
  const sessionId = reader.readOptionalText(26, 26);
  if (conversationId !== null) requirePlatformId(conversationId, "cnv_");
  if (installationId !== null) requirePlatformId(installationId, "ins_");
  if (agentId !== null) requirePlatformId(agentId, "agt_");
  if (sessionId !== null) requirePlatformId(sessionId, "ses_");
  const factIdentityCanonicalBytes = ownBytes(reader.readFrame(MAX_CLAIMS_BYTES), 1, MAX_CLAIMS_BYTES);
  const requestDigest = ownBytes(reader.readFrame(32), 32, 32);
  const traceId = requirePlatformId(reader.readText(26, 26), "trc_");
  const issuedAtMs = reader.readU64();
  const expiresAtMs = reader.readU64();
  reader.requireEnd();
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 300_000n) {
    writerError("INVALID_INPUT", "claims expiry interval is invalid");
  }
  return objectFreeze({
    routeTag,
    action,
    operationId,
    assertionId,
    auditEventId,
    factKind,
    orgId,
    actorId,
    authSessionId,
    applicationId,
    installationId,
    conversationId,
    agentId,
    sessionId,
    factIdentityCanonicalBytes,
    requestDigest,
    traceId,
    issuedAtMs,
    expiresAtMs,
  });
}

function encodeClaims(input: ParsedClaimsV12): Uint8Array {
  return concatBytes([
    bytesOf(1, input.routeTag),
    frameText(input.action),
    frameText(input.operationId),
    frameText(input.assertionId),
    frameText(input.auditEventId),
    frameText(input.factKind),
    frameText(input.orgId),
    frameText(input.actorId),
    frameText(input.authSessionId),
    optionalText(input.applicationId),
    optionalText(input.installationId),
    optionalText(input.conversationId),
    optionalText(input.agentId),
    optionalText(input.sessionId),
    frameBytes(input.factIdentityCanonicalBytes),
    frameBytes(input.requestDigest),
    frameText(input.traceId),
    u64(input.issuedAtMs),
    u64(input.expiresAtMs),
  ]);
}

function encodeCreateAgentRequest(
  input: RegistryCreateAgentInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/create-agent/v1"),
    frameText(requireBoundedText(input.displayName, 1, 256)),
  ]);
}

function encodeSetOrgAdminGrantRequest(
  input: RegistrySetOrgAdminActionGrantInputV12,
): Uint8Array {
  const targetAction = requireClosedText(
    input.targetAction,
    orgAdminGrantTargetActions,
    "organization-admin target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  const expectedRevision = requireOptionalCanonicalPositiveDecimal(input.expectedRevision);
  return concatBytes([
    domain("agent-platform/registry-request/set-org-admin-grant/v1"),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(expectedRevision),
  ]);
}

function encodeSetAgentAdminGrantRequest(
  input: RegistrySetAgentAdminActionGrantInputV12,
): Uint8Array {
  const agentId = requirePlatformId(input.agentId, "agt_");
  const targetAction = requireClosedText(
    input.targetAction,
    agentAdminGrantTargetActions,
    "Agent-admin target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  const expectedRevision = requireOptionalCanonicalPositiveDecimal(input.expectedRevision);
  return concatBytes([
    domain("agent-platform/registry-request/set-agent-admin-grant/v1"),
    frameText(agentId),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(expectedRevision),
  ]);
}

function encodeCreateConversationRequest(): Uint8Array {
  return domain("agent-platform/registry-request/create-conversation/v1");
}

function encodeSetConversationStatusRequest(
  input: RegistrySetWebConversationStatusInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/set-conversation-status/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requireDesiredStatus(input.desiredStatus)),
    u64(requireCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeSetConversationAgentRequest(
  input: RegistrySetConversationAgentMembershipInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/set-conversation-agent/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(requireOptionalCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeSetInteractionGrantRequest(
  input: RegistrySetInteractionActionGrantInputV12,
): Uint8Array {
  const targetAction = requireClosedText(
    input.targetAction,
    interactionGrantTargetActions,
    "interaction target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  return concatBytes([
    domain("agent-platform/registry-request/set-interaction-grant/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(requireOptionalCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeCreateSessionRequest(
  input: RegistryCreateSessionInputV12,
): Uint8Array {
  const title = input.title === null
    ? null
    : requireBoundedText(input.title, 1, 512);
  return concatBytes([
    domain("agent-platform/registry-request/create-session/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    optionalText(title),
  ]);
}

const requestDomains = objectFreeze([
  "agent-platform/registry-request/create-agent/v1",
  "agent-platform/registry-request/set-org-admin-grant/v1",
  "agent-platform/registry-request/set-agent-admin-grant/v1",
  "agent-platform/registry-request/publish-configuration/v1",
  "agent-platform/registry-request/publish-tool-manifest/v2",
  "agent-platform/registry-request/publish-skill-version/v2",
  "agent-platform/registry-request/create-conversation/v1",
  "agent-platform/registry-request/set-conversation-status/v1",
  "agent-platform/registry-request/set-conversation-agent/v1",
  "agent-platform/registry-request/set-interaction-grant/v1",
  "agent-platform/registry-request/create-session/v1",
] as const);

function routeTagFromRequest(bytes: Uint8Array): RegistryRouteTagV12 {
  for (let index = 0; index < requestDomains.length; index += 1) {
    const prefix = domain(requestDomains[index]!);
    const prefixLength = byteLengthOf(prefix);
    if (
      byteLengthOf(bytes) >= prefixLength &&
      equalBytes(exactUint8ArraySpan(bytes, 0, prefixLength), prefix)
    ) {
      return (index + 1) as RegistryRouteTagV12;
    }
  }
  writerError("INVALID_INPUT", "request domain is outside the closed route set");
}

function preflightRequestCaps(
  bytes: Uint8Array,
  expectedTag: RegistryRouteTagV12,
): void {
  const tag = routeTagFromRequest(bytes);
  if (tag !== expectedTag) {
    writerError("INVALID_INPUT", "issue request does not belong to this route issuer");
  }
  const prefix = domain(requestDomains[tag - 1]!);
  const reader = new ByteReader(exactUint8ArraySpan(bytes, byteLengthOf(prefix)));
  const textFrame = (maximum: number, minimum = 0): void => {
    const value = reader.readFrame(maximum);
    if (byteLengthOf(value) < minimum) {
      writerError("INVALID_INPUT", "framed text is too short");
    }
  };
  switch (tag) {
    case 0x01: textFrame(256, 1); break;
    case 0x02:
      textFrame(1_024, 1); textFrame(16, 1); textFrame(1_024); textFrame(1_024, 1);
      textFrame(8, 1); reader.readOptionalPositiveU64();
      break;
    case 0x03:
      textFrame(26, 26); textFrame(1_024, 1); textFrame(16, 1); textFrame(1_024);
      textFrame(1_024, 1); textFrame(8, 1); reader.readOptionalPositiveU64();
      break;
    case 0x04:
      textFrame(26, 26); reader.readPositiveU64(); reader.readFrame(1_048_576);
      break;
    case 0x05:
      textFrame(26, 26); reader.readFrame(1_048_612);
      break;
    case 0x06:
      textFrame(26, 26); reader.readFrame(17_842_212);
      break;
    case 0x07:
      break;
    case 0x08:
      textFrame(26, 26); textFrame(8, 1); reader.readPositiveU64();
      break;
    case 0x09:
      textFrame(26, 26); textFrame(26, 26); textFrame(8, 1);
      reader.readOptionalPositiveU64();
      break;
    case 0x0a:
      textFrame(26, 26); textFrame(26, 26); textFrame(1_024, 1); textFrame(16, 1);
      textFrame(1_024); textFrame(1_024, 1); textFrame(8, 1);
      reader.readOptionalPositiveU64();
      break;
    case 0x0b: {
      textFrame(26, 26); textFrame(26, 26);
      const optionalTitleTag = reader.readByte();
      if (optionalTitleTag === 1) textFrame(512, 1);
      else if (optionalTitleTag !== 0) {
        writerError("INVALID_INPUT", "optional text tag is invalid");
      }
      break;
    }
  }
  reader.requireEnd();
}

function parseAndReencodeRequest(bytes: Uint8Array): ParsedRequestV12 {
  const tag = routeTagFromRequest(bytes);
  const prefix = domain(requestDomains[tag - 1]!);
  const prefixLength = byteLengthOf(prefix);
  const reader = new ByteReader(exactUint8ArraySpan(bytes, prefixLength));
  let canonicalOffset = 0;
  const requireCanonicalPart = (part: Uint8Array): void => {
    const partLength = byteLengthOf(part);
    if (
      partLength > byteLengthOf(bytes) - canonicalOffset ||
      !equalBytes(
        part,
        exactUint8ArraySpan(
          bytes,
          canonicalOffset,
          canonicalOffset + partLength,
        ),
      )
    ) {
      writerError("INVALID_INPUT", "request is not canonical");
    }
    canonicalOffset += partLength;
  };
  requireCanonicalPart(prefix);
  const values: unknown[] = [];
  const addText = (maximum: number, minimum = 0): string => {
    const value = reader.readText(maximum, minimum);
    requireCanonicalPart(frameText(value));
    pushValues(values, value);
    return value;
  };
  const addPositiveU64 = (): bigint => {
    const value = reader.readPositiveU64();
    requireCanonicalPart(u64(value));
    pushValues(values, value);
    return value;
  };
  const addOptionalPositiveU64 = (): bigint | null => {
    const value = reader.readOptionalPositiveU64();
    requireCanonicalPart(optionalU64(value));
    pushValues(values, value);
    return value;
  };
  const addBytes = (maximum: number): Uint8Array => {
    const value = reader.readFrame(maximum);
    const valueLength = byteLengthOf(value);
    requireCanonicalPart(u32(valueLength));
    canonicalOffset += valueLength;
    pushValues(values, value);
    return value;
  };
  switch (tag) {
    case 0x01: addText(256, 1); break;
    case 0x02:
      addText(1_024, 1); addText(16, 1); addText(1_024); addText(1_024, 1);
      addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x03:
      addText(26, 26); addText(1_024, 1); addText(16, 1); addText(1_024);
      addText(1_024, 1); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x04:
      addText(26, 26); addPositiveU64(); addBytes(1_048_576);
      break;
    case 0x05:
      addText(26, 26); addBytes(1_048_612);
      break;
    case 0x06:
      addText(26, 26); addBytes(17_842_212);
      break;
    case 0x07:
      break;
    case 0x08:
      addText(26, 26); addText(8, 1); addPositiveU64();
      break;
    case 0x09:
      addText(26, 26); addText(26, 26); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x0a:
      addText(26, 26); addText(26, 26); addText(1_024, 1); addText(16, 1);
      addText(1_024); addText(1_024, 1); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x0b:
      addText(26, 26); addText(26, 26);
      const title = reader.readOptionalText(512, 1);
      requireCanonicalPart(optionalText(title));
      pushValues(values, title);
      break;
  }
  reader.requireEnd();
  if (canonicalOffset !== byteLengthOf(bytes)) {
    writerError("INVALID_INPUT", "request is not canonical");
  }
  const parsed = objectFreeze({
    tag,
    values: objectFreeze(values),
    encoded: bytes,
  });
  validateParsedRequest(parsed);
  return parsed;
}

function validateParsedRequest(request: ParsedRequestV12): void {
  const values = request.values;
  switch (request.tag) {
    case 0x01:
      break;
    case 0x02:
      requireClosedText(values[0], orgAdminGrantTargetActions, "organization-admin target action");
      requireSubject(values[1], values[2], values[3]);
      requireDesiredStatus(values[4]);
      break;
    case 0x03:
      requirePlatformId(values[0], "agt_");
      requireClosedText(values[1], agentAdminGrantTargetActions, "Agent-admin target action");
      requireSubject(values[2], values[3], values[4]);
      requireDesiredStatus(values[5]);
      break;
    case 0x04:
    case 0x05:
    case 0x06:
      requirePlatformId(values[0], "agt_");
      break;
    case 0x07:
      break;
    case 0x08:
      requirePlatformId(values[0], "cnv_");
      requireDesiredStatus(values[1]);
      break;
    case 0x09:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      requireDesiredStatus(values[2]);
      break;
    case 0x0a:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      requireClosedText(values[2], interactionGrantTargetActions, "interaction target action");
      requireSubject(values[3], values[4], values[5]);
      requireDesiredStatus(values[6]);
      break;
    case 0x0b:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      break;
  }
}

/**
 * Reuses the write-authority codec when exact-complete reopen verifies retained
 * request bytes. The returned values are detached copies and carry no issuer,
 * acceptor, or database authority.
 */
export function inspectCanonicalRegistryRequestV12(
  requestCanonicalBytes: Uint8Array,
): RegistryCanonicalRequestInspectionV12 {
  exactUint8ArrayView(requestCanonicalBytes, 1, MAX_REQUEST_BYTES);
  const parsed = parseAndReencodeRequest(
    copyExactUint8ArrayUnchecked(requestCanonicalBytes),
  );
  const values: unknown[] = [];
  for (let index = 0; index < parsed.values.length; index += 1) {
    const value = parsed.values[index];
    pushValues(
      values,
      value instanceof intrinsicUint8Array
        ? copyExactUint8ArrayUnchecked(value)
        : value,
    );
  }
  return objectFreeze({
    routeTag: parsed.tag,
    values: objectFreeze(values),
  });
}

const routeActionFacts = [
    ["AGENT_CREATE", "AGENT"],
    ["ORG_ADMIN_GRANT_MANAGE", "ORG_GRANT_REVISION"],
    ["AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION"],
    ["CONFIG_PUBLISH", "CONFIGURATION"],
    ["ASSET_PUBLISH", "ASSET"],
    ["ASSET_PUBLISH", "ASSET"],
    ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
    ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
    ["INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION"],
    ["INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION"],
    ["SESSION_CREATE", "SESSION_BINDING"],
  ] as const satisfies readonly (
    readonly [RegistryActorFactActionV12, RegistryActorFactKindV12]
  )[];

function routeActionFact(
  tag: RegistryRouteTagV12,
): readonly [RegistryActorFactActionV12, RegistryActorFactKindV12] {
  return routeActionFacts[tag - 1]!;
}

function validateClaimsMatrix(
  claims: ParsedClaimsV12,
  fact: ParsedFactIdentityV12,
  request: ParsedRequestV12,
): void {
  const actionFact = routeActionFact(claims.routeTag);
  const action = actionFact[0];
  const factKind = actionFact[1];
  if (
    claims.routeTag !== request.tag ||
    claims.routeTag !== fact.routeTarget.tag ||
    claims.action !== action ||
    claims.factKind !== factKind ||
    fact.authorizingAction !== action
  ) {
    writerError("INVALID_INPUT", "route, action, fact, and target tags disagree");
  }
  const webScoped = claims.routeTag >= 0x07;
  if (
    (webScoped && (claims.applicationId === null || claims.installationId === null || claims.conversationId === null)) ||
    (!webScoped && (claims.applicationId !== null || claims.installationId !== null || claims.conversationId !== null))
  ) {
    writerError("INVALID_INPUT", "claims Web scope is invalid for the route");
  }
  if (
    webScoped &&
    (
      fact.requestApplicationId !== claims.applicationId ||
      fact.requestInstallationId !== claims.installationId
    )
  ) {
    writerError("INVALID_INPUT", "claims Web provenance does not equal the fact identity");
  }
  const agentScoped =
    claims.routeTag !== 0x02 &&
    claims.routeTag !== 0x07 &&
    claims.routeTag !== 0x08;
  if ((agentScoped && claims.agentId === null) || (!agentScoped && claims.agentId !== null)) {
    writerError("INVALID_INPUT", "claims Agent scope is invalid for the route");
  }
  if ((claims.routeTag === 0x0b) !== (claims.sessionId !== null)) {
    writerError("INVALID_INPUT", "claims Session scope is invalid for the route");
  }
  if (
    fact.matchedSubjectKind === "ACTOR" &&
    fact.matchedSubjectId !== claims.actorId
  ) {
    writerError("INVALID_INPUT", "matched ACTOR subject does not equal the claims Actor");
  }
  const revisions = [
    fact.conversationRevision !== null,
    fact.conversationAgentRevision !== null,
    fact.interactionGrantRevision !== null,
  ];
  const expectedRevisionShapes: Record<number, readonly boolean[]> = {
    0x01: [false, false, false], 0x02: [false, false, false],
    0x03: [false, false, false], 0x04: [false, false, false],
    0x05: [false, false, false], 0x06: [false, false, false],
    0x07: [false, false, false], 0x08: [false, false, false],
    0x09: [true, false, false], 0x0a: [true, true, false],
    0x0b: [true, true, true],
  };
  const expectedRevisionShape = expectedRevisionShapes[claims.routeTag];
  if (
    expectedRevisionShape === undefined ||
    someValue(
      revisions,
      (present, index) => present !== expectedRevisionShape[index],
    )
  ) {
    writerError("INVALID_INPUT", "retained policy revision shape is invalid");
  }
  if ((claims.routeTag === 0x04) !== (fact.expectedAgentRowVersion !== null)) {
    writerError("INVALID_INPUT", "expected Agent row-version shape is invalid");
  }
  const targetValues = fact.routeTarget.values;
  const expectedTargetRevision = claims.routeTag === 0x02
    ? targetValues[5]
    : claims.routeTag === 0x03
      ? targetValues[6]
      : claims.routeTag === 0x08
        ? targetValues[2]
        : claims.routeTag === 0x09
          ? targetValues[3]
          : claims.routeTag === 0x0a
            ? targetValues[7]
            : null;
  if (fact.expectedTargetRevision !== expectedTargetRevision) {
    writerError("INVALID_INPUT", "expected target revision does not equal the route target");
  }
  const expectedAgentRowVersion = claims.routeTag === 0x04
    ? targetValues[1]
    : null;
  if (fact.expectedAgentRowVersion !== expectedAgentRowVersion) {
    writerError("INVALID_INPUT", "expected Agent row version does not equal the route target");
  }

  const targetScope: readonly [unknown, unknown, unknown] = claims.routeTag === 0x01
    ? [null, targetValues[0], null]
    : claims.routeTag === 0x02
      ? [null, null, null]
      : claims.routeTag >= 0x03 && claims.routeTag <= 0x06
        ? [null, targetValues[0], null]
        : claims.routeTag === 0x07 || claims.routeTag === 0x08
          ? [targetValues[0], null, null]
          : claims.routeTag === 0x09 || claims.routeTag === 0x0a
            ? [targetValues[0], targetValues[1], null]
            : [targetValues[0], targetValues[1], targetValues[2]];
  if (
    claims.conversationId !== targetScope[0] ||
    claims.agentId !== targetScope[1] ||
    claims.sessionId !== targetScope[2]
  ) {
    writerError("INVALID_INPUT", "claims scope does not equal the route target");
  }

  const requestValues = request.values;
  const equalFieldPairs: readonly (readonly [number, number])[] = claims.routeTag === 0x02
    ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]
    : claims.routeTag === 0x03
      ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]]
      : claims.routeTag === 0x04
        ? [[0, 0], [2, 1]]
        : claims.routeTag === 0x05 || claims.routeTag === 0x06
          ? [[0, 0]]
          : claims.routeTag === 0x08
            ? [[0, 0], [1, 1], [2, 2]]
            : claims.routeTag === 0x09
              ? [[0, 0], [1, 1], [2, 2], [3, 3]]
              : claims.routeTag === 0x0a
                ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]]
                : claims.routeTag === 0x0b
                  ? [[0, 0], [1, 1], [3, 2]]
                  : [];
  for (let index = 0; index < equalFieldPairs.length; index += 1) {
    const pair = equalFieldPairs[index]!;
    const targetIndex = pair[0];
    const requestIndex = pair[1];
    if (targetValues[targetIndex] !== requestValues[requestIndex]) {
      writerError("INVALID_INPUT", "request field does not equal the route target");
    }
  }
  if (!equalBytes(encodeFactIdentity(fact), claims.factIdentityCanonicalBytes)) {
    writerError("INVALID_INPUT", "fact identity is not canonically encoded");
  }
}

type ParsedCursorClaimsV12 = Readonly<{
  readonly tag: RegistryCursorTagV12;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly pageSize: bigint;
  readonly lastBinaryId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

function validateCursorClaims(input: ParsedCursorClaimsV12): void {
  if (input.tag !== 0x01 && input.tag !== 0x02 && input.tag !== 0x03) {
    writerError("INVALID_INPUT", "cursor tag is invalid");
  }
  requireBoundedText(input.orgId, 1, 1_024);
  requireBoundedText(input.applicationId, 1, 1_024);
  requirePlatformId(input.installationId, "ins_");
  requirePlatformId(input.authSessionId, "was_");
  requirePlatformId(input.actorId, "act_");
  if (input.tag === 0x01) {
    if (input.conversationId !== null || input.agentId !== null) {
      writerError("INVALID_INPUT", "admin-Agent cursor scope must be empty");
    }
  } else {
    requirePlatformId(input.conversationId, "cnv_");
    if (input.tag === 0x02) {
      if (input.agentId !== null) {
        writerError("INVALID_INPUT", "Agent-select cursor cannot carry an Agent scope");
      }
    } else {
      requirePlatformId(input.agentId, "agt_");
    }
  }
  const pageSize = requireInt64(input.pageSize, 1n, "cursor page size");
  if (pageSize > 100n) {
    writerError("INVALID_INPUT", "cursor page size is outside 1..100");
  }
  requirePlatformId(input.lastBinaryId, input.tag === 0x03 ? "ses_" : "agt_");
  requireInt64(input.issuedAtMs, 0n, "cursor issue time");
  requireInt64(input.expiresAtMs, 0n, "cursor expiry time");
  if (
    input.issuedAtMs >= input.expiresAtMs ||
    input.expiresAtMs - input.issuedAtMs > 900_000n
  ) {
    writerError("INVALID_INPUT", "cursor expiry interval is invalid");
  }
}

function encodeCursorListScope(input: ParsedCursorClaimsV12): Uint8Array {
  switch (input.tag) {
    case 0x01:
      return new intrinsicUint8Array(0);
    case 0x02:
      return frameText(input.conversationId as string);
    case 0x03:
      return concatBytes([
        frameText(input.conversationId as string),
        frameText(input.agentId as string),
      ]);
  }
}

function encodeCursorClaims(input: ParsedCursorClaimsV12): Uint8Array {
  validateCursorClaims(input);
  const encoded = concatBytes([
    bytesOf(1, input.tag),
    frameText(input.orgId),
    frameText(input.applicationId),
    frameText(input.installationId),
    frameText(input.authSessionId),
    frameText(input.actorId),
    frameBytes(encodeCursorListScope(input)),
    u64(input.pageSize),
    frameText(input.lastBinaryId),
    u64(input.issuedAtMs),
    u64(input.expiresAtMs),
  ]);
  if (byteLengthOf(encoded) > MAX_CURSOR_CLAIMS_BYTES) {
    writerError("INVALID_INPUT", "cursor claims exceed their exact structural cap");
  }
  return encoded;
}

function parseCursorClaims(bytes: Uint8Array): ParsedCursorClaimsV12 {
  const reader = new ByteReader(bytes);
  if (reader.readByte() !== 1) writerError("INVALID_INPUT", "cursor version is invalid");
  const tag = reader.readByte() as RegistryCursorTagV12;
  if (tag < 0x01 || tag > 0x03) writerError("INVALID_INPUT", "cursor tag is invalid");
  const orgId = reader.readText(1_024, 1);
  const applicationId = reader.readText(1_024, 1);
  const installationId = requirePlatformId(reader.readText(26, 26), "ins_");
  const authSessionId = requirePlatformId(reader.readText(26, 26), "was_");
  const actorId = requirePlatformId(reader.readText(26, 26), "act_");
  const scope = new ByteReader(reader.readFrame(60));
  let conversationId: string | null = null;
  let agentId: string | null = null;
  if (tag === 0x01) {
    scope.requireEnd();
  } else {
    conversationId = requirePlatformId(scope.readText(26, 26), "cnv_");
    if (tag === 0x03) {
      agentId = requirePlatformId(scope.readText(26, 26), "agt_");
    }
    scope.requireEnd();
  }
  const pageSize = reader.readPositiveU64();
  if (pageSize > 100n) writerError("INVALID_INPUT", "cursor page size is outside 1..100");
  const lastBinaryId = requirePlatformId(
    reader.readText(26, 26),
    tag === 0x03 ? "ses_" : "agt_",
  );
  const issuedAtMs = reader.readU64();
  const expiresAtMs = reader.readU64();
  reader.requireEnd();
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 900_000n) {
    writerError("INVALID_INPUT", "cursor expiry interval is invalid");
  }
  const claims = objectFreeze({
    tag,
    orgId,
    applicationId,
    installationId,
    authSessionId,
    actorId,
    conversationId,
    agentId,
    pageSize,
    lastBinaryId,
    issuedAtMs,
    expiresAtMs,
  });
  validateCursorClaims(claims);
  if (!equalBytes(encodeCursorClaims(claims), bytes)) {
    writerError("INVALID_INPUT", "cursor claims are not canonical");
  }
  return claims;
}

function hmac(key: Uint8Array, parts: readonly Uint8Array[]): Uint8Array {
  const mac = createHmacIntrinsic("sha256", key);
  for (let index = 0; index < parts.length; index += 1) {
    reflectApply(hmacUpdate, mac, [parts[index]!]);
  }
  return new intrinsicUint8Array(
    reflectApply(hmacDigest, mac, []) as Uint8Array,
  );
}

type RegistryRequestKeysV12 = Readonly<{
  readonly verifier: Uint8Array;
  readonly write: Uint8Array;
  readonly cursor: Uint8Array;
}>;

function deriveRegistryRequestKeys(
  registryRequestRoot: Uint8Array,
): RegistryRequestKeysV12 {
  const root = ownBytes(registryRequestRoot, 32, 32);
  const salt = utf8("agent-platform/registry-request-key-schedule/v1");
  const derive = (info: string): Uint8Array => new intrinsicUint8Array(
    hkdfSyncIntrinsic("sha256", root, salt, utf8(info), 32),
  );
  return objectFreeze({
    verifier: derive("agent-platform/registry-request-key-verifier-key/v1"),
    write: derive("agent-platform/registry-write-handle-mac-key/v1"),
    cursor: derive("agent-platform/registry-live-page-cursor-mac-key/v1"),
  });
}

function registryRequestRootVerifier(
  verifierKey: Uint8Array,
  orgId: string,
  applicationId: string,
  installationId: string,
): Uint8Array {
  requireBoundedText(orgId, 1, 1_024);
  requireBoundedText(applicationId, 1, 1_024);
  requirePlatformId(installationId, "ins_");
  return hmac(verifierKey, [
    domain("agent-platform/registry-request-root-key-verifier/v1"),
    frameText(orgId),
    frameText(applicationId),
    frameText(installationId),
  ]);
}

function writeMac(
  key: Uint8Array,
  claims: Uint8Array,
  request: Uint8Array,
): Uint8Array {
  return hmac(key, [
    domain("agent-platform/registry-write-handle/v1"),
    frameBytes(claims),
    frameBytes(request),
  ]);
}

function cursorMac(key: Uint8Array, claims: Uint8Array): Uint8Array {
  return hmac(key, [
    domain("agent-platform/registry-live-page-cursor/v1"),
    frameBytes(claims),
  ]);
}

function makeWriteHandleToken(
  writeKey: Uint8Array,
  claims: Uint8Array,
  request: Uint8Array,
): string {
  return `rwh1_${base64url(claims)}.${base64url(writeMac(writeKey, claims, request))}`;
}

function makeCursorToken(
  cursorKey: Uint8Array,
  claims: Uint8Array,
): string {
  return `rcu1_${base64url(claims)}.${base64url(cursorMac(cursorKey, claims))}`;
}

type RegistryCursorBindingV12 = Readonly<{
  readonly tag: RegistryCursorTagV12;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly pageSize: bigint;
}>;

function asInvalidCursor<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    const metadata = typeof error === "object" && error !== null
      ? reflectApply(weakMapGet, writerErrorMetadata, [error]) as
          | Readonly<{
              readonly code: RegistryWriterErrorCodeV12;
              readonly message: string;
            }>
          | undefined
      : undefined;
    if (metadata?.code === "INVALID_INPUT") {
      writerError("INVALID_CURSOR", metadata.message);
    }
    throw error;
  }
}

function issueCursorToken(
  cursorKey: Uint8Array,
  claims: ParsedCursorClaimsV12,
): string {
  const canonicalClaims = encodeCursorClaims(claims);
  return makeCursorToken(cursorKey, canonicalClaims);
}

function acceptCursorToken(
  cursorKey: Uint8Array,
  value: unknown,
  binding: RegistryCursorBindingV12,
  nowMs: bigint,
): ParsedCursorClaimsV12 {
  const claims = asInvalidCursor((): ParsedCursorClaimsV12 => {
    if (
      typeof value !== "string" ||
      value.length < 51 ||
      value.length > MAX_CURSOR_TOKEN_CHARACTERS ||
      !(reflectApply(stringStartsWith, value, ["rcu1_"]) as boolean) ||
      !isAscii(value)
    ) {
      writerError("INVALID_INPUT", "cursor token preflight failed");
    }
    const dot = reflectApply(stringIndexOf, value, [".", 5]) as number;
    if (
      dot < 0 ||
      dot !== (reflectApply(stringLastIndexOf, value, ["."]) as number)
    ) {
      writerError("INVALID_INPUT", "cursor token must contain exactly one dot");
    }
    const claimsText = reflectApply(stringSlice, value, [5, dot]) as string;
    const macText = reflectApply(stringSlice, value, [dot + 1]) as string;
    if (
      claimsText.length < 2 ||
      claimsText.length > MAX_CURSOR_CLAIMS_BASE64URL ||
      macText.length !== 43
    ) {
      writerError("INVALID_INPUT", "cursor token segments are outside their caps");
    }
    const canonicalClaims = decodeCanonicalBase64url(
      claimsText,
      1,
      MAX_CURSOR_CLAIMS_BYTES,
    );
    const suppliedMac = decodeCanonicalBase64url(macText, 32, 32);
    const expectedMac = cursorMac(cursorKey, canonicalClaims);
    if (!timingSafeEqualIntrinsic(suppliedMac, expectedMac)) {
      writerError("INVALID_INPUT", "cursor MAC is invalid");
    }
    const parsed = parseCursorClaims(canonicalClaims);
    if (
      parsed.tag !== binding.tag ||
      parsed.orgId !== binding.orgId ||
      parsed.applicationId !== binding.applicationId ||
      parsed.installationId !== binding.installationId ||
      parsed.authSessionId !== binding.authSessionId ||
      parsed.actorId !== binding.actorId ||
      parsed.conversationId !== binding.conversationId ||
      parsed.agentId !== binding.agentId ||
      parsed.pageSize !== binding.pageSize
    ) {
      writerError("INVALID_INPUT", "cursor binding does not match the current list request");
    }
    return parsed;
  });
  requireInt64(nowMs, 0n, "cursor comparison time");
  if (nowMs >= claims.expiresAtMs) {
    writerError("CURSOR_EXPIRED", "cursor has expired");
  }
  return claims;
}

type CapturedIssueRequestV12 = Readonly<{
  readonly claims: ParsedClaimsV12;
  readonly request: ParsedRequestV12;
}>;

function captureIssueRequest(
  input: RegistryWriteHandleIssueRequestV12,
  routeTag: RegistryRouteTagV12,
): CapturedIssueRequestV12 {
  const keys = [
    "action", "operationId", "assertionId", "auditEventId", "factKind",
    "orgId", "actorId", "authSessionId", "applicationId", "installationId",
    "conversationId", "agentId", "sessionId", "factIdentityCanonicalBytes",
    "requestCanonicalBytes", "requestDigest", "traceId", "issuedAtMs", "expiresAtMs",
  ] as const;
  const record = captureExactDataRecord(input, keys);
  const action = record.action as RegistryActorFactActionV12;
  const factKind = record.factKind as RegistryActorFactKindV12;
  if (!setContains(actorFactActions, action)) {
    writerError("INVALID_INPUT", "issue action is invalid");
  }
  if (!setContains(actorFactKinds, factKind)) {
    writerError("INVALID_INPUT", "issue fact kind is invalid");
  }
  const operationId = requirePlatformId(record.operationId, "rwo_");
  const assertionId = requirePlatformId(record.assertionId, "asn_");
  const auditEventId = requirePlatformId(record.auditEventId, "aud_");
  const orgId = requireBoundedText(record.orgId, 1, 1_024);
  const actorId = requirePlatformId(record.actorId, "act_");
  const authSessionId = requirePlatformId(record.authSessionId, "was_");
  const applicationId = requireNullableBoundedText(record.applicationId, 1, 1_024);
  const installationId = requireNullablePlatformId(record.installationId, "ins_");
  const conversationId = requireNullablePlatformId(record.conversationId, "cnv_");
  const agentId = requireNullablePlatformId(record.agentId, "agt_");
  const sessionId = requireNullablePlatformId(record.sessionId, "ses_");
  const traceId = requirePlatformId(record.traceId, "trc_");
  const issuedAtMs = requireInt64(record.issuedAtMs, 0n, "issue time");
  const expiresAtMs = requireInt64(record.expiresAtMs, 0n, "expiry time");
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 300_000n) {
    writerError("INVALID_INPUT", "issue expiry interval is invalid");
  }
  const factIdentityView = record.factIdentityCanonicalBytes;
  const requestView = record.requestCanonicalBytes;
  const requestDigestView = record.requestDigest;
  exactUint8ArrayView(factIdentityView, 1, MAX_CLAIMS_BYTES);
  exactUint8ArrayView(requestView, 1, MAX_REQUEST_BYTES);
  exactOrNodeBufferView(requestDigestView, 32, 32);
  if (
    byteViewsOverlap(factIdentityView, requestView) ||
    byteViewsOverlap(factIdentityView, requestDigestView) ||
    byteViewsOverlap(requestView, requestDigestView)
  ) {
    writerError("INVALID_INPUT", "issue byte inputs must not alias");
  }
  preflightRequestCaps(requestView, routeTag);
  const factIdentityCanonicalBytes = copyExactUint8ArrayUnchecked(factIdentityView);
  const requestCanonicalBytes = copyExactUint8ArrayUnchecked(requestView);
  const requestDigest = copyExactUint8ArrayUnchecked(requestDigestView);
  if (!equalBytes(sha256(requestCanonicalBytes), requestDigest)) {
    writerError("INVALID_INPUT", "request digest does not match complete request bytes");
  }
  const request = parseAndReencodeRequest(requestCanonicalBytes);
  if (request.tag !== routeTag) {
    writerError("INVALID_INPUT", "issue request does not belong to this route issuer");
  }
  const fact = parseFactIdentity(factIdentityCanonicalBytes);
  const claims = objectFreeze({
    routeTag,
    action,
    operationId,
    assertionId,
    auditEventId,
    factKind,
    orgId,
    actorId,
    authSessionId,
    applicationId,
    installationId,
    conversationId,
    agentId,
    sessionId,
    factIdentityCanonicalBytes,
    requestDigest,
    traceId,
    issuedAtMs,
    expiresAtMs,
  });
  validateClaimsMatrix(claims, fact, request);
  const canonicalClaims = encodeClaims(claims);
  if (byteLengthOf(canonicalClaims) > MAX_CLAIMS_BYTES) {
    writerError("INVALID_INPUT", "canonical claims exceed the bounded token envelope");
  }
  return objectFreeze({ claims, request });
}

type ComparisonMetadataV12 = Readonly<{
  readonly routeTag: RegistryRouteTagV12;
  readonly factIdentity: ParsedFactIdentityV12;
  readonly requestCanonicalBytes: Uint8Array;
}>;

type RegistryWriteHandleAuthorityV12 = Readonly<{
  readonly createAgentIssuer: RegistryWriteHandleIssuerV12;
  readonly setOrgAdminGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly setAgentAdminGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly publishAgentConfigurationIssuer: RegistryWriteHandleIssuerV12;
  readonly publishToolManifestIssuer: RegistryWriteHandleIssuerV12;
  readonly publishSkillVersionIssuer: RegistryWriteHandleIssuerV12;
  readonly createConversationIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationStatusIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationAgentIssuer: RegistryWriteHandleIssuerV12;
  readonly setInteractionGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly createSessionIssuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly registryRequestVerifier: (
    orgId: string,
    applicationId: string,
    installationId: string,
  ) => Uint8Array;
  readonly metadataFor: (
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ) => ComparisonMetadataV12;
}>;

function makeComparisonRecord(
  claims: ParsedClaimsV12,
  requestCanonicalBytes: Uint8Array,
): RegistryVerifiedWriteHandleComparisonV12 {
  const result = objectCreate(null) as RegistryVerifiedWriteHandleComparisonV12;
  const scalarEntries: readonly (readonly [string, unknown])[] = [
    ["action", claims.action], ["operationId", claims.operationId],
    ["assertionId", claims.assertionId], ["auditEventId", claims.auditEventId],
    ["factKind", claims.factKind], ["orgId", claims.orgId], ["actorId", claims.actorId],
    ["authSessionId", claims.authSessionId], ["applicationId", claims.applicationId],
    ["installationId", claims.installationId], ["conversationId", claims.conversationId],
    ["agentId", claims.agentId], ["sessionId", claims.sessionId],
  ];
  for (let index = 0; index < scalarEntries.length; index += 1) {
    const entry = scalarEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, { value, enumerable: true });
  }
  const byteEntries: readonly (readonly [string, Uint8Array])[] = [
    ["factIdentityCanonicalBytes", claims.factIdentityCanonicalBytes],
    ["requestCanonicalBytes", requestCanonicalBytes],
    ["requestDigest", claims.requestDigest],
  ];
  for (let index = 0; index < byteEntries.length; index += 1) {
    const entry = byteEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    const owned = value;
    objectDefineProperty(result, key, {
      enumerable: true,
      get(): Uint8Array { return copyExactUint8ArrayUnchecked(owned); },
    });
  }
  const trailingEntries = [
    ["traceId", claims.traceId], ["issuedAtMs", claims.issuedAtMs],
    ["expiresAtMs", claims.expiresAtMs],
  ] as const;
  for (let index = 0; index < trailingEntries.length; index += 1) {
    const entry = trailingEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, { value, enumerable: true });
  }
  return objectFreeze(result);
}

const MAX_WRITE_HANDLE_CLAIMS_BASE64URL = 43_691;
const MAX_WRITE_HANDLE_TOKEN_CHARACTERS = 43_740;

/**
 * Builds the closure-private B7 authority used by the public Registry assembly.
 * Nothing returned here exposes the captured root or permits caller-selected
 * route dispatch: every issuer is permanently bound to one route tag.
 */
function createRegistryWriteHandleAuthorityV12(
  registryRequestRoot: Uint8Array,
): RegistryWriteHandleAuthorityV12 {
  const keys = deriveRegistryRequestKeys(registryRequestRoot);
  const comparisonMetadata = new intrinsicWeakMap<
    object,
    ComparisonMetadataV12
  >();

  const createIssuer = (
    routeTag: RegistryRouteTagV12,
  ): RegistryWriteHandleIssuerV12 => {
    const issuerBrand = new intrinsicWeakSet<object>();
    const issuer = objectCreate(null) as RegistryWriteHandleIssuerV12;
    objectDefineProperty(issuer, "issue", {
      enumerable: true,
      value: function issue(
        this: RegistryWriteHandleIssuerV12,
        input: RegistryWriteHandleIssueRequestV12,
      ): RegistryPreparedWriteResultV12 {
        if (!(reflectApply(weakSetHas, issuerBrand, [this as object]) as boolean)) {
          throw new TypeError("invalid Registry write-handle issuer receiver");
        }
        const captured = captureIssueRequest(input, routeTag);
        const canonicalClaims = encodeClaims(captured.claims);
        const result = objectCreate(null) as {
          operationHandle: string;
          expiresAtMs: string;
        };
        objectDefineProperty(result, "operationHandle", {
          enumerable: true,
          value: makeWriteHandleToken(
            keys.write,
            canonicalClaims,
            captured.request.encoded,
          ),
        });
        objectDefineProperty(result, "expiresAtMs", {
          enumerable: true,
          value: reflectApply(
            bigintToString,
            captured.claims.expiresAtMs,
            [10],
          ) as string,
        });
        return objectFreeze(result);
      },
    });
    reflectApply(weakSetAdd, issuerBrand, [issuer as object]);
    return objectFreeze(issuer);
  };

  const createAgentIssuer = createIssuer(0x01);
  const setOrgAdminGrantIssuer = createIssuer(0x02);
  const setAgentAdminGrantIssuer = createIssuer(0x03);
  const publishAgentConfigurationIssuer = createIssuer(0x04);
  const publishToolManifestIssuer = createIssuer(0x05);
  const publishSkillVersionIssuer = createIssuer(0x06);
  const createConversationIssuer = createIssuer(0x07);
  const setConversationStatusIssuer = createIssuer(0x08);
  const setConversationAgentIssuer = createIssuer(0x09);
  const setInteractionGrantIssuer = createIssuer(0x0a);
  const createSessionIssuer = createIssuer(0x0b);

  const acceptorBrand = new intrinsicWeakSet<object>();
  const acceptor = objectCreate(null) as RegistryVerifiedWriteHandleAcceptorV12;
  objectDefineProperty(acceptor, "accept", {
    enumerable: true,
    value: function accept(
      this: RegistryVerifiedWriteHandleAcceptorV12,
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      if (!(reflectApply(weakSetHas, acceptorBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry write-handle acceptor receiver");
      }
      if (
        typeof value !== "string" ||
        value.length < 51 ||
        value.length > MAX_WRITE_HANDLE_TOKEN_CHARACTERS ||
        !(reflectApply(stringStartsWith, value, ["rwh1_"]) as boolean) ||
        !isAscii(value)
      ) {
        writerError("INVALID_INPUT", "write-handle token preflight failed");
      }
      const dot = reflectApply(stringIndexOf, value, [".", 5]) as number;
      if (
        dot < 0 ||
        dot !== (reflectApply(stringLastIndexOf, value, ["."]) as number)
      ) {
        writerError("INVALID_INPUT", "write-handle token must contain exactly one dot");
      }
      const claimsTextLength = dot - 5;
      const macTextLength = value.length - dot - 1;
      if (
        claimsTextLength < 2 ||
        claimsTextLength > MAX_WRITE_HANDLE_CLAIMS_BASE64URL ||
        claimsTextLength % 4 === 1 ||
        macTextLength !== 43 ||
        !isBase64urlRange(value, 5, dot) ||
        !isBase64urlRange(value, dot + 1, value.length)
      ) {
        writerError("INVALID_INPUT", "write-handle token segments are outside their caps");
      }
      exactUint8ArrayView(requestCanonicalBytes, 1, MAX_REQUEST_BYTES);
      const routeTag = routeTagFromRequest(requestCanonicalBytes);
      preflightRequestCaps(requestCanonicalBytes, routeTag);
      const ownedRequest = copyExactUint8ArrayUnchecked(requestCanonicalBytes);
      const parsedRequest = parseAndReencodeRequest(ownedRequest);
      const claimsText = reflectApply(stringSlice, value, [5, dot]) as string;
      const macText = reflectApply(stringSlice, value, [dot + 1]) as string;
      const canonicalClaims = decodeCanonicalBase64url(
        claimsText,
        1,
        MAX_CLAIMS_BYTES,
      );
      const suppliedMac = decodeCanonicalBase64url(macText, 32, 32);
      const expectedMac = writeMac(keys.write, canonicalClaims, ownedRequest);
      if (!timingSafeEqualIntrinsic(suppliedMac, expectedMac)) {
        writerError("INVALID_INPUT", "write-handle MAC is invalid");
      }
      const claims = parseClaims(canonicalClaims);
      if (!equalBytes(encodeClaims(claims), canonicalClaims)) {
        writerError("INVALID_INPUT", "write-handle claims are not canonical");
      }
      if (
        claims.routeTag !== parsedRequest.tag ||
        !equalBytes(claims.requestDigest, sha256(ownedRequest))
      ) {
        writerError("INVALID_INPUT", "write-handle request binding is invalid");
      }
      const factIdentity = parseFactIdentity(claims.factIdentityCanonicalBytes);
      if (
        !equalBytes(
          encodeFactIdentity(factIdentity),
          claims.factIdentityCanonicalBytes,
        )
      ) {
        writerError("INVALID_INPUT", "write-handle fact identity is not canonical");
      }
      validateClaimsMatrix(claims, factIdentity, parsedRequest);

      const comparison = makeComparisonRecord(claims, ownedRequest);
      reflectApply(weakMapSet, comparisonMetadata, [
        comparison as object,
        objectFreeze({
          routeTag: claims.routeTag,
          factIdentity,
          requestCanonicalBytes: ownedRequest,
        }),
      ]);
      return comparison;
    },
  });
  reflectApply(weakSetAdd, acceptorBrand, [acceptor as object]);
  objectFreeze(acceptor);

  return objectFreeze({
    createAgentIssuer,
    setOrgAdminGrantIssuer,
    setAgentAdminGrantIssuer,
    publishAgentConfigurationIssuer,
    publishToolManifestIssuer,
    publishSkillVersionIssuer,
    createConversationIssuer,
    setConversationStatusIssuer,
    setConversationAgentIssuer,
    setInteractionGrantIssuer,
    createSessionIssuer,
    acceptor,
    registryRequestVerifier(
      orgId: string,
      applicationId: string,
      installationId: string,
    ): Uint8Array {
      return registryRequestRootVerifier(
        keys.verifier,
        orgId,
        applicationId,
        installationId,
      );
    },
    metadataFor(
      comparison: RegistryVerifiedWriteHandleComparisonV12,
    ): ComparisonMetadataV12 {
      const metadata = reflectApply(weakMapGet, comparisonMetadata, [
        comparison as object,
      ]) as ComparisonMetadataV12 | undefined;
      if (metadata === undefined) {
        throw new TypeError("comparison was not minted by this Registry authority");
      }
      return metadata;
    },
  });
}

export interface RegistrySessionCreateHandleIssueV12 {
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly servicePrincipalId: string;
  readonly input: RegistryCreateSessionInputV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly sessionId: string;
  readonly traceId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryAcceptedSessionCreateHandleV12 {
  readonly operation: RegistryVerifiedWriteHandleComparisonV12;
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly title: string | null;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
}

export interface RegistrySessionCreateHandleAuthorityV12 {
  issue(input: RegistrySessionCreateHandleIssueV12): RegistryPreparedWriteResultV12;
  accept(
    operationHandle: unknown,
    input: RegistryCreateSessionInputV12,
  ): RegistryAcceptedSessionCreateHandleV12;
  registryRequestVerifier(
    orgId: string,
    applicationId: string,
    installationId: string,
  ): Uint8Array;
}

function createRegistrySessionCreateHandleAuthorityFromSharedV12(
  authority: RegistryWriteHandleAuthorityV12,
): RegistrySessionCreateHandleAuthorityV12 {
  const issuer = authority.createSessionIssuer;
  const facade = objectCreate(null) as RegistrySessionCreateHandleAuthorityV12;

  const sessionInputBytes = (
    input: RegistryCreateSessionInputV12,
  ): Readonly<{ value: RegistryCreateSessionInputV12; bytes: Uint8Array }> => {
    const captured = captureExactDataRecord(input, ["conversationId", "agentId", "title"]);
    const value = exactDataRecord([
      ["conversationId", captured.conversationId],
      ["agentId", captured.agentId],
      ["title", captured.title],
    ]) as unknown as RegistryCreateSessionInputV12;
    return objectFreeze({ value, bytes: encodeCreateSessionRequest(value) });
  };

  objectDefineProperty(facade, "issue", {
    enumerable: true,
    value: function issue(
      this: RegistrySessionCreateHandleAuthorityV12,
      input: RegistrySessionCreateHandleIssueV12,
    ): RegistryPreparedWriteResultV12 {
      if (this !== facade) throw new TypeError("invalid Session-create handle authority receiver");
      const captured = captureExactDataRecord(input, [
        "request", "servicePrincipalId", "input", "operationId", "assertionId",
        "auditEventId", "sessionId", "traceId", "matchedSubjectKind",
        "matchedSubjectIssuer", "matchedSubjectId", "authorizationRevision",
        "conversationRevision", "conversationAgentRevision", "interactionGrantRevision",
        "configVersion", "configurationDigest", "resolvedBundleDigest",
        "issuedAtMs", "expiresAtMs",
      ]);
      const request = captured.request as RegistryAuthenticatedRequestContextV12;
      const requestInput = sessionInputBytes(captured.input as RegistryCreateSessionInputV12);
      const servicePrincipalId = requireBoundedText(captured.servicePrincipalId, 1, 1_024);
      const operationId = requirePlatformId(captured.operationId, "rwo_");
      const assertionId = requirePlatformId(captured.assertionId, "asn_");
      const auditEventId = requirePlatformId(captured.auditEventId, "aud_");
      const sessionId = requirePlatformId(captured.sessionId, "ses_");
      const traceId = requirePlatformId(captured.traceId, "trc_");
      const matchedSubjectKind = captured.matchedSubjectKind as "ACTOR" | "GROUP" | "ROLE";
      const matchedSubjectIssuer = captured.matchedSubjectIssuer as string;
      const matchedSubjectId = captured.matchedSubjectId as string;
      requireSubject(matchedSubjectKind, matchedSubjectIssuer, matchedSubjectId);
      const authorizationRevision = requireInt64(
        captured.authorizationRevision,
        1n,
        "Session-create authorization revision",
      );
      const conversationRevision = requireInt64(
        captured.conversationRevision,
        1n,
        "Session-create conversation revision",
      );
      const conversationAgentRevision = requireInt64(
        captured.conversationAgentRevision,
        1n,
        "Session-create membership revision",
      );
      const interactionGrantRevision = requireInt64(
        captured.interactionGrantRevision,
        1n,
        "Session-create interaction revision",
      );
      const configVersion = requireInt64(captured.configVersion, 1n, "Session-create config version");
      const configurationDigest = ownBytes(captured.configurationDigest, 32, 32);
      const resolvedBundleDigest = ownBytes(captured.resolvedBundleDigest, 32, 32);
      const issuedAtMs = requireInt64(captured.issuedAtMs, 0n, "Session-create issue time");
      const expiresAtMs = requireInt64(captured.expiresAtMs, 0n, "Session-create expiry time");
      const fact = objectFreeze({
        servicePrincipalId,
        requestApplicationId: requireBoundedText(request.applicationId, 1, 1_024),
        requestInstallationId: requirePlatformId(request.installationId, "ins_"),
        authorizingAction: "SESSION_CREATE" as const,
        matchedSubjectKind,
        matchedSubjectIssuer,
        matchedSubjectId,
        authorizationRevision,
        conversationRevision,
        conversationAgentRevision,
        interactionGrantRevision,
        expectedTargetRevision: null,
        expectedAgentRowVersion: null,
        routeTarget: objectFreeze({
          tag: 0x0b as const,
          values: objectFreeze([
            requestInput.value.conversationId,
            requestInput.value.agentId,
            sessionId,
            requestInput.value.title,
            configVersion,
            configurationDigest,
            resolvedBundleDigest,
          ]),
        }),
      });
      return issuer.issue(exactDataRecord([
        ["action", "SESSION_CREATE"], ["operationId", operationId],
        ["assertionId", assertionId], ["auditEventId", auditEventId],
        ["factKind", "SESSION_BINDING"], ["orgId", requireBoundedText(request.orgId, 1, 1_024)],
        ["actorId", requirePlatformId(request.actorId, "act_")],
        ["authSessionId", requirePlatformId(request.authSessionId, "was_")],
        ["applicationId", requireBoundedText(request.applicationId, 1, 1_024)],
        ["installationId", requirePlatformId(request.installationId, "ins_")],
        ["conversationId", requestInput.value.conversationId],
        ["agentId", requestInput.value.agentId], ["sessionId", sessionId],
        ["factIdentityCanonicalBytes", encodeFactIdentity(fact)],
        ["requestCanonicalBytes", requestInput.bytes], ["requestDigest", sha256(requestInput.bytes)],
        ["traceId", traceId], ["issuedAtMs", issuedAtMs], ["expiresAtMs", expiresAtMs],
      ]) as unknown as RegistryWriteHandleIssueRequestV12);
    },
  });

  objectDefineProperty(facade, "accept", {
    enumerable: true,
    value: function accept(
      this: RegistrySessionCreateHandleAuthorityV12,
      operationHandle: unknown,
      input: RegistryCreateSessionInputV12,
    ): RegistryAcceptedSessionCreateHandleV12 {
      if (this !== facade) throw new TypeError("invalid Session-create handle authority receiver");
      const requestInput = sessionInputBytes(input);
      const comparison = authority.acceptor.accept(operationHandle, requestInput.bytes);
      const metadata = authority.metadataFor(comparison);
      const fact = metadata.factIdentity;
      const values = fact.routeTarget.values;
      if (
        metadata.routeTag !== 0x0b || comparison.action !== "SESSION_CREATE" ||
        comparison.factKind !== "SESSION_BINDING" || comparison.conversationId === null ||
        comparison.agentId === null || comparison.sessionId === null ||
        fact.conversationRevision === null || fact.conversationAgentRevision === null ||
        fact.interactionGrantRevision === null || values[0] !== comparison.conversationId ||
        values[1] !== comparison.agentId || values[2] !== comparison.sessionId ||
        values[3] !== requestInput.value.title || typeof values[4] !== "bigint" ||
        !(values[5] instanceof intrinsicUint8Array) || !(values[6] instanceof intrinsicUint8Array)
      ) {
        writerError("INVALID_INPUT", "Session-create handle route is not exact");
      }
      return exactDataRecord([
        ["operation", comparison], ["servicePrincipalId", fact.servicePrincipalId],
        ["requestApplicationId", fact.requestApplicationId],
        ["requestInstallationId", fact.requestInstallationId],
        ["matchedSubjectKind", fact.matchedSubjectKind],
        ["matchedSubjectIssuer", fact.matchedSubjectIssuer],
        ["matchedSubjectId", fact.matchedSubjectId],
        ["authorizationRevision", fact.authorizationRevision],
        ["conversationRevision", fact.conversationRevision],
        ["conversationAgentRevision", fact.conversationAgentRevision],
        ["interactionGrantRevision", fact.interactionGrantRevision],
        ["conversationId", comparison.conversationId], ["agentId", comparison.agentId],
        ["sessionId", comparison.sessionId], ["title", requestInput.value.title],
        ["configVersion", values[4]],
        ["configurationDigest", copyExactUint8ArrayUnchecked(values[5] as Uint8Array)],
        ["resolvedBundleDigest", copyExactUint8ArrayUnchecked(values[6] as Uint8Array)],
      ]) as unknown as RegistryAcceptedSessionCreateHandleV12;
    },
  });

  objectDefineProperty(facade, "registryRequestVerifier", {
    enumerable: true,
    value: function registryRequestVerifier(
      this: RegistrySessionCreateHandleAuthorityV12,
      orgId: string,
      applicationId: string,
      installationId: string,
    ): Uint8Array {
      if (this !== facade) throw new TypeError("invalid Session-create handle authority receiver");
      return authority.registryRequestVerifier(orgId, applicationId, installationId);
    },
  });

  return objectFreeze(facade);
}

/** A route-fixed tag-0b facade; it never exposes generic issuer or tag dispatch. */
export function createRegistrySessionCreateHandleAuthorityV12(
  registryRequestRoot: Uint8Array,
): RegistrySessionCreateHandleAuthorityV12 {
  return createRegistrySessionCreateHandleAuthorityFromSharedV12(
    createRegistryWriteHandleAuthorityV12(registryRequestRoot),
  );
}

export type RegistryAgentCreateAdmissionV12 =
  | Readonly<{ readonly kind: "UNAUTHENTICATED" }>
  | Readonly<{ readonly kind: "FORBIDDEN" }>
  | Readonly<{
      readonly kind: "AUTHORIZED";
      readonly nowMs: bigint;
      readonly authorityExpiresAtMs: bigint;
      readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
      readonly matchedSubjectIssuer: string;
      readonly matchedSubjectId: string;
      readonly authorizationRevision: bigint;
    }>;

export type RegistryAgentCreateIdentifiersV12 = Readonly<{
  readonly operationId: string;
  readonly agentId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
}>;

export type RegistryAgentCreateIdOccupancyV12 = Readonly<{
  readonly operationIdCount: bigint;
  readonly agentIdCount: bigint;
  readonly assertionIdCount: bigint;
  readonly auditEventIdCount: bigint;
  readonly traceIdCount: bigint;
}>;

export type RegistryAgentCreateOperationInsertV12 = Readonly<{
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly canonicalRequestDigest: Uint8Array;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly executorServicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly agentId: string;
}>;

export type RegistryAgentCreateCommittedFactV12 = Readonly<{
  readonly operation: RegistryAgentCreateOperationInsertV12;
  readonly committedAtMs: bigint;
  readonly displayName: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
}>;

export type RegistryStoredAgentCreateGraphV12 = Readonly<{
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly canonicalRequestDigest: Uint8Array;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly executorServicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly committedAtMs: bigint;
  readonly agentId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly displayName: string;
  readonly agentStatus: "ACTIVE";
  readonly agentCreatedByActorId: string;
  readonly agentCreatedByAssertionId: string;
  readonly agentCreatedByOperationId: string;
  readonly agentCreatedTraceId: string;
  readonly agentCreatedAtMs: bigint;
}>;

/** A first vertical role; every data method is bound to one fixed provider SQL statement. */
export interface RegistryAgentCreateConfiguredWriteRoleV12 {
  beginImmediate(): void;
  commit(): void;
  rollback(): void;
  isTransactionOpen(): boolean;
  selectAgentCreateAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
  ): RegistryAgentCreateAdmissionV12;
  selectRegistryRequestKeyVerifier(
    orgId: string,
    applicationId: string,
    installationId: string,
  ): Uint8Array | null;
  insertRegistryRequestKeyProfile(
    orgId: string,
    applicationId: string,
    installationId: string,
    verifier: Uint8Array,
    servicePrincipalId: string,
    traceId: string,
  ): void;
  selectAgentCreateIdOccupancy(
    ids: RegistryAgentCreateIdentifiersV12,
  ): RegistryAgentCreateIdOccupancyV12;
  selectAgentCreateGraph(operationId: string): RegistryStoredAgentCreateGraphV12 | null;
  insertAgentCreateOperation(input: RegistryAgentCreateOperationInsertV12): bigint;
  insertAgentCreateAssertion(input: RegistryAgentCreateCommittedFactV12): void;
  insertAgentCreateAuditEvent(input: RegistryAgentCreateCommittedFactV12): void;
  insertAgent(input: RegistryAgentCreateCommittedFactV12): void;
}

export interface RegistryAgentCreateFreshClassifierRoleV12 {
  selectAgentCreateIdOccupancy(
    ids: RegistryAgentCreateIdentifiersV12,
  ): RegistryAgentCreateIdOccupancyV12;
  selectAgentCreateGraph(operationId: string): RegistryStoredAgentCreateGraphV12 | null;
  close(): void;
}

export interface RegistryAgentCreateFreshClassifierRoleFactoryV12 {
  open(): RegistryAgentCreateFreshClassifierRoleV12;
}

export interface RegistryAgentCreateFreshDisclosureRoleV12 {
  selectAgentCreateAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
  ): RegistryAgentCreateAdmissionV12;
  selectAgentCreateGraph(operationId: string): RegistryStoredAgentCreateGraphV12 | null;
  close(): void;
}

export interface RegistryAgentCreateFreshDisclosureRoleFactoryV12 {
  open(): RegistryAgentCreateFreshDisclosureRoleV12;
}

export interface RegistryAgentCreateWriterV12 {
  prepareCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
    operationHandle: string,
  ): RegistryAgentCreateResultV12;
}

export interface RegistryAgentCreateVerticalFactoryInputV12 {
  readonly configuredWriteRole: RegistryAgentCreateConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAgentCreateFreshClassifierRoleFactoryV12;
  readonly openFreshDisclosureRole: RegistryAgentCreateFreshDisclosureRoleFactoryV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

function agentCreateInputBytes(input: RegistryCreateAgentInputV12): Uint8Array {
  const captured = captureExactDataRecord(input, ["displayName"]);
  return encodeCreateAgentRequest(objectFreeze({
    displayName: captured.displayName as string,
  }));
}

function requireAuthorizedAgentCreate(
  admission: RegistryAgentCreateAdmissionV12,
): Extract<RegistryAgentCreateAdmissionV12, { readonly kind: "AUTHORIZED" }> {
  if (admission.kind === "UNAUTHENTICATED") {
    writerError("UNAUTHENTICATED", "current Registry request identity is unavailable");
  }
  if (admission.kind === "FORBIDDEN") {
    writerError("FORBIDDEN", "current Registry request is not authorized for AGENT_CREATE");
  }
  requireInt64(admission.nowMs, 0n, "Registry authority time");
  requireInt64(admission.authorityExpiresAtMs, 0n, "Registry authority expiry");
  if (admission.nowMs >= admission.authorityExpiresAtMs) {
    writerError("UNAUTHENTICATED", "current Registry request identity has expired");
  }
  requireSubject(
    admission.matchedSubjectKind,
    admission.matchedSubjectIssuer,
    admission.matchedSubjectId,
  );
  if (admission.authorizationRevision < 1n || admission.authorizationRevision > INT64_MAX) {
    writerError("CORRUPT_STORED_STATE", "authorization revision is outside the stored domain");
  }
  return admission;
}

function minimumBigint(values: readonly bigint[]): bigint {
  let result = values[0]!;
  for (let index = 1; index < values.length; index += 1) {
    if (values[index]! < result) result = values[index]!;
  }
  return result;
}

function agentCreateIdentifiers(): RegistryAgentCreateIdentifiersV12 {
  return objectFreeze({
    operationId: encodeRegistryRandomIdV12("WRITE_OPERATION", randomBytesIntrinsic(16)),
    agentId: encodeRegistryRandomIdV12("AGENT", randomBytesIntrinsic(16)),
    assertionId: encodeRegistryRandomIdV12("ACTOR_ASSERTION", randomBytesIntrinsic(16)),
    auditEventId: encodeRegistryRandomIdV12("ACTOR_AUDIT_EVENT", randomBytesIntrinsic(16)),
    traceId: encodeRegistryRandomIdV12("TRACE", randomBytesIntrinsic(16)),
  });
}

function agentCreateFactIdentity(
  service: RegistryAuthenticatedServiceContextV12,
  request: RegistryAuthenticatedRequestContextV12,
  admission: Extract<RegistryAgentCreateAdmissionV12, { readonly kind: "AUTHORIZED" }>,
  agentId: string,
): ParsedFactIdentityV12 {
  return objectFreeze({
    servicePrincipalId: requireBoundedText(
      service.servicePrincipalId,
      1,
      1_024,
    ),
    requestApplicationId: requireBoundedText(request.applicationId, 1, 1_024),
    requestInstallationId: requirePlatformId(request.installationId, "ins_"),
    authorizingAction: "AGENT_CREATE",
    matchedSubjectKind: admission.matchedSubjectKind,
    matchedSubjectIssuer: admission.matchedSubjectIssuer,
    matchedSubjectId: admission.matchedSubjectId,
    authorizationRevision: admission.authorizationRevision,
    conversationRevision: null,
    conversationAgentRevision: null,
    interactionGrantRevision: null,
    expectedTargetRevision: null,
    expectedAgentRowVersion: null,
    routeTarget: objectFreeze({
      tag: 0x01,
      values: objectFreeze([agentId]),
    }),
  });
}

function agentCreateIssueRequest(
  request: RegistryAuthenticatedRequestContextV12,
  factIdentity: ParsedFactIdentityV12,
  ids: RegistryAgentCreateIdentifiersV12,
  requestCanonicalBytes: Uint8Array,
  issuedAtMs: bigint,
  expiresAtMs: bigint,
): RegistryWriteHandleIssueRequestV12 {
  const requestDigest = sha256(requestCanonicalBytes);
  return exactDataRecord([
    ["action", "AGENT_CREATE"],
    ["operationId", ids.operationId],
    ["assertionId", ids.assertionId],
    ["auditEventId", ids.auditEventId],
    ["factKind", "AGENT"],
    ["orgId", request.orgId],
    ["actorId", request.actorId],
    ["authSessionId", request.authSessionId],
    ["applicationId", null],
    ["installationId", null],
    ["conversationId", null],
    ["agentId", ids.agentId],
    ["sessionId", null],
    ["factIdentityCanonicalBytes", encodeFactIdentity(factIdentity)],
    ["requestCanonicalBytes", copyExactUint8ArrayUnchecked(requestCanonicalBytes)],
    ["requestDigest", requestDigest],
    ["traceId", ids.traceId],
    ["issuedAtMs", issuedAtMs],
    ["expiresAtMs", expiresAtMs],
  ]) as unknown as RegistryWriteHandleIssueRequestV12;
}

function sameAgentCreateAdmission(
  fact: ParsedFactIdentityV12,
  admission: Extract<RegistryAgentCreateAdmissionV12, { readonly kind: "AUTHORIZED" }>,
): boolean {
  return fact.matchedSubjectKind === admission.matchedSubjectKind &&
    fact.matchedSubjectIssuer === admission.matchedSubjectIssuer &&
    fact.matchedSubjectId === admission.matchedSubjectId &&
    fact.authorizationRevision === admission.authorizationRevision;
}

function noAgentCreateIdOccupancy(value: RegistryAgentCreateIdOccupancyV12): boolean {
  const counts = [
    value.operationIdCount,
    value.agentIdCount,
    value.assertionIdCount,
    value.auditEventIdCount,
    value.traceIdCount,
  ];
  for (let index = 0; index < counts.length; index += 1) {
    const count = counts[index]!;
    if (typeof count !== "bigint" || count < 0n || count > INT64_MAX) {
      writerError("CORRUPT_STORED_STATE", "Registry id occupancy count is invalid");
    }
    if (count !== 0n) return false;
  }
  return true;
}

function exactAgentCreateGraph(
  graph: RegistryStoredAgentCreateGraphV12,
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  fact: ParsedFactIdentityV12,
  servicePrincipalId: string,
  displayName: string,
): boolean {
  return graph.operationId === comparison.operationId &&
    graph.orgId === comparison.orgId &&
    graph.applicationId === fact.requestApplicationId &&
    graph.installationId === fact.requestInstallationId &&
    graph.authSessionId === comparison.authSessionId &&
    graph.actorId === comparison.actorId &&
    equalBytes(graph.canonicalRequestBytes, comparison.requestCanonicalBytes) &&
    equalBytes(graph.canonicalRequestDigest, comparison.requestDigest) &&
    graph.assertionId === comparison.assertionId &&
    graph.auditEventId === comparison.auditEventId &&
    graph.traceId === comparison.traceId &&
    graph.executorServicePrincipalId === servicePrincipalId &&
    graph.issuedAtMs === comparison.issuedAtMs &&
    graph.expiresAtMs === comparison.expiresAtMs &&
    graph.committedAtMs >= graph.issuedAtMs &&
    graph.committedAtMs < graph.expiresAtMs &&
    graph.agentId === comparison.agentId &&
    graph.matchedSubjectKind === fact.matchedSubjectKind &&
    graph.matchedSubjectIssuer === fact.matchedSubjectIssuer &&
    graph.matchedSubjectId === fact.matchedSubjectId &&
    graph.authorizationRevision === fact.authorizationRevision &&
    graph.displayName === displayName &&
    graph.agentStatus === "ACTIVE" &&
    graph.agentCreatedByActorId === comparison.actorId &&
    graph.agentCreatedByAssertionId === comparison.assertionId &&
    graph.agentCreatedByOperationId === comparison.operationId &&
    graph.agentCreatedTraceId === comparison.traceId &&
    graph.agentCreatedAtMs === graph.committedAtMs;
}

function frozenAgentCreateResult(
  kind: "CREATED" | "REPLAYED",
  graph: RegistryStoredAgentCreateGraphV12,
): RegistryAgentCreateResultV12 {
  return exactDataRecord([
    ["kind", kind],
    ["operationId", graph.operationId],
    ["orgId", graph.orgId],
    ["agentId", graph.agentId],
    ["currentConfigVersion", null],
    ["nextConfigVersion", "1"],
    ["rowVersion", "1"],
  ]) as unknown as RegistryAgentCreateResultV12;
}

function createRegistryAgentCreateVerticalWithAuthorityV12(
  input: RegistryAgentCreateVerticalFactoryInputV12,
  sharedAuthority: RegistryWriteHandleAuthorityV12 | null,
): RegistryAgentCreateWriterV12 {
  const capturedInput = captureFactoryDataRecord(input, [
    "configuredWriteRole",
    "openFreshClassifierRole",
    "openFreshDisclosureRole",
    "requestAcceptor",
    "serviceAcceptor",
    "registryRequestRoot",
  ], "Agent-create vertical input");
  const writeRole = capturedInput.configuredWriteRole as RegistryAgentCreateConfiguredWriteRoleV12;
  const openFreshClassifierRole = capturedInput.openFreshClassifierRole as RegistryAgentCreateFreshClassifierRoleFactoryV12;
  const openFreshDisclosureRole = capturedInput.openFreshDisclosureRole as RegistryAgentCreateFreshDisclosureRoleFactoryV12;
  const requestAcceptor = capturedInput.requestAcceptor as RegistryAuthenticatedRequestAcceptorV12;
  const serviceAcceptor = capturedInput.serviceAcceptor as RegistryAuthenticatedServiceAcceptorV12;
  const authority = sharedAuthority ?? createRegistryWriteHandleAuthorityV12(
    capturedInput.registryRequestRoot as Uint8Array,
  );
  const issuer = authority.createAgentIssuer;
  const writer = objectCreate(null) as RegistryAgentCreateWriterV12;

  const acceptContexts = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
  ): readonly [RegistryAuthenticatedRequestContextV12, RegistryAuthenticatedServiceContextV12] => {
    let request: RegistryAuthenticatedRequestContextV12;
    let service: RegistryAuthenticatedServiceContextV12;
    try {
      request = requestAcceptor.accept(requestValue);
      service = serviceAcceptor.accept(serviceValue);
    } catch {
      writerError("UNAUTHENTICATED", "Registry request provenance was rejected");
    }
    requireBoundedText(request.orgId, 1, 1_024);
    requireBoundedText(request.applicationId, 1, 1_024);
    requirePlatformId(request.installationId, "ins_");
    requirePlatformId(request.authSessionId, "was_");
    requirePlatformId(request.actorId, "act_");
    requireBoundedText(request.providerIssuer, 1, 1_024);
    requireInt64(request.expiresAtMs, 0n, "request-context expiry");
    requireBoundedText(service.servicePrincipalId, 1, 1_024);
    return objectFreeze([request, service]);
  };

  const disclose = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: ParsedFactIdentityV12,
    displayName: string,
    kind: "CREATED" | "REPLAYED",
  ): RegistryAgentCreateResultV12 => {
    const role = openFreshDisclosureRole.open();
    try {
      const admission = requireAuthorizedAgentCreate(
        role.selectAgentCreateAdmission(request, service.servicePrincipalId),
      );
      if (!sameAgentCreateAdmission(fact, admission)) {
        writerError("FORBIDDEN", "current AGENT_CREATE authorization changed");
      }
      const graph = role.selectAgentCreateGraph(comparison.operationId);
      if (
        graph === null ||
        !exactAgentCreateGraph(
          graph,
          comparison,
          fact,
          service.servicePrincipalId,
          displayName,
        )
      ) {
        writerError("CORRUPT_STORED_STATE", "committed Agent graph is not exact");
      }
      return frozenAgentCreateResult(kind, graph);
    } finally {
      role.close();
    }
  };

  const classifyAmbiguousCommit = (
    ids: RegistryAgentCreateIdentifiersV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: ParsedFactIdentityV12,
    servicePrincipalId: string,
    displayName: string,
  ): "EXACT_COMMITTED" | "ABSENT" | "CORRUPT" => {
    const role = openFreshClassifierRole.open();
    try {
      const occupancy = role.selectAgentCreateIdOccupancy(ids);
      if (noAgentCreateIdOccupancy(occupancy)) return "ABSENT";
      const graph = role.selectAgentCreateGraph(ids.operationId);
      return graph !== null && exactAgentCreateGraph(
        graph,
        comparison,
        fact,
        servicePrincipalId,
        displayName,
      )
        ? "EXACT_COMMITTED"
        : "CORRUPT";
    } finally {
      role.close();
    }
  };

  objectDefineProperty(writer, "prepareCreateAgent", {
    enumerable: true,
    value: function prepareCreateAgent(
      this: RegistryAgentCreateWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      createInput: RegistryCreateAgentInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (this !== writer) throw new TypeError("invalid Agent-create writer receiver");
      const contexts = acceptContexts(requestValue, serviceValue);
      const request = contexts[0];
      const service = contexts[1];
      const requestCanonicalBytes = agentCreateInputBytes(createInput);
      const admission = requireAuthorizedAgentCreate(
        writeRole.selectAgentCreateAdmission(request, service.servicePrincipalId),
      );
      const expectedVerifier = authority.registryRequestVerifier(
        request.orgId,
        request.applicationId,
        request.installationId,
      );
      const storedVerifier = writeRole.selectRegistryRequestKeyVerifier(
        request.orgId,
        request.applicationId,
        request.installationId,
      );
      if (storedVerifier !== null && !equalBytes(storedVerifier, expectedVerifier)) {
        writerError("CORRUPT_STORED_STATE", "Registry request-key profile does not match this root");
      }
      const expiresAtMs = minimumBigint([
        admission.nowMs + 300_000n,
        admission.authorityExpiresAtMs,
        request.expiresAtMs,
      ]);
      if (expiresAtMs <= admission.nowMs) {
        writerError("UNAUTHENTICATED", "Registry request identity expires before handle issue");
      }
      const ids = agentCreateIdentifiers();
      const fact = agentCreateFactIdentity(service, request, admission, ids.agentId);
      return issuer.issue(agentCreateIssueRequest(
        request,
        fact,
        ids,
        requestCanonicalBytes,
        admission.nowMs,
        expiresAtMs,
      ));
    },
  });

  objectDefineProperty(writer, "commitCreateAgent", {
    enumerable: true,
    value: function commitCreateAgent(
      this: RegistryAgentCreateWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      createInput: RegistryCreateAgentInputV12,
      operationHandle: string,
    ): RegistryAgentCreateResultV12 {
      if (this !== writer) throw new TypeError("invalid Agent-create writer receiver");
      const contexts = acceptContexts(requestValue, serviceValue);
      const request = contexts[0];
      const service = contexts[1];
      const requestCanonicalBytes = agentCreateInputBytes(createInput);
      const comparison = authority.acceptor.accept(
        operationHandle,
        requestCanonicalBytes,
      );
      const metadata = authority.metadataFor(comparison);
      const fact = metadata.factIdentity;
      if (
        metadata.routeTag !== 0x01 ||
        comparison.action !== "AGENT_CREATE" ||
        comparison.factKind !== "AGENT" ||
        comparison.orgId !== request.orgId ||
        comparison.actorId !== request.actorId ||
        comparison.authSessionId !== request.authSessionId ||
        comparison.applicationId !== null ||
        comparison.installationId !== null ||
        comparison.conversationId !== null ||
        comparison.sessionId !== null ||
        fact.servicePrincipalId !== service.servicePrincipalId ||
        fact.requestApplicationId !== request.applicationId ||
        fact.requestInstallationId !== request.installationId ||
        fact.routeTarget.values[0] !== comparison.agentId
      ) {
        writerError("INVALID_INPUT", "Agent-create handle scope does not match the request");
      }
      const displayName = (captureExactDataRecord(createInput, ["displayName"]).displayName) as string;
      const ids = objectFreeze({
        operationId: comparison.operationId,
        agentId: comparison.agentId!,
        assertionId: comparison.assertionId,
        auditEventId: comparison.auditEventId,
        traceId: comparison.traceId,
      });

      let transactionOpen = false;
      let commitDispatched = false;
      try {
        writeRole.beginImmediate();
        transactionOpen = true;
        const admission = requireAuthorizedAgentCreate(
          writeRole.selectAgentCreateAdmission(request, service.servicePrincipalId),
        );
        if (!sameAgentCreateAdmission(fact, admission)) {
          writerError("FORBIDDEN", "AGENT_CREATE authorization changed after prepare");
        }
        const expectedVerifier = authority.registryRequestVerifier(
          request.orgId,
          request.applicationId,
          request.installationId,
        );
        let storedVerifier = writeRole.selectRegistryRequestKeyVerifier(
          request.orgId,
          request.applicationId,
          request.installationId,
        );
        if (storedVerifier !== null && !equalBytes(storedVerifier, expectedVerifier)) {
          writerError("CORRUPT_STORED_STATE", "Registry request-key profile is not exact");
        }

        const occupancy = writeRole.selectAgentCreateIdOccupancy(ids);
        if (!noAgentCreateIdOccupancy(occupancy)) {
          const graph = writeRole.selectAgentCreateGraph(ids.operationId);
          if (
            graph !== null &&
            exactAgentCreateGraph(
              graph,
              comparison,
              fact,
              service.servicePrincipalId,
              displayName,
            )
          ) {
            writeRole.rollback();
            transactionOpen = false;
            return disclose(request, service, comparison, fact, displayName, "REPLAYED");
          }
          writerError(
            "CORRUPT_STORED_STATE",
            "Agent-create ids are partially or non-exactly occupied",
          );
        }
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          writerError("IDEMPOTENCY_EXPIRED", "Agent-create handle is outside its commit interval");
        }
        if (storedVerifier === null) {
          writeRole.insertRegistryRequestKeyProfile(
            request.orgId,
            request.applicationId,
            request.installationId,
            expectedVerifier,
            service.servicePrincipalId,
            comparison.traceId,
          );
          storedVerifier = writeRole.selectRegistryRequestKeyVerifier(
            request.orgId,
            request.applicationId,
            request.installationId,
          );
        }
        if (storedVerifier === null || !equalBytes(storedVerifier, expectedVerifier)) {
          writerError("CORRUPT_STORED_STATE", "Registry request-key profile is not exact");
        }

        const operation = objectFreeze({
          operationId: comparison.operationId,
          orgId: request.orgId,
          applicationId: request.applicationId,
          installationId: request.installationId,
          authSessionId: request.authSessionId,
          actorId: request.actorId,
          canonicalRequestBytes: comparison.requestCanonicalBytes,
          canonicalRequestDigest: comparison.requestDigest,
          assertionId: comparison.assertionId,
          auditEventId: comparison.auditEventId,
          traceId: comparison.traceId,
          executorServicePrincipalId: service.servicePrincipalId,
          issuedAtMs: comparison.issuedAtMs,
          expiresAtMs: comparison.expiresAtMs,
          agentId: comparison.agentId!,
        });
        const committedAtMs = writeRole.insertAgentCreateOperation(operation);
        const committedFact = objectFreeze({
          operation,
          committedAtMs,
          displayName,
          matchedSubjectKind: fact.matchedSubjectKind,
          matchedSubjectIssuer: fact.matchedSubjectIssuer,
          matchedSubjectId: fact.matchedSubjectId,
          authorizationRevision: fact.authorizationRevision,
        });
        writeRole.insertAgentCreateAssertion(committedFact);
        writeRole.insertAgentCreateAuditEvent(committedFact);
        writeRole.insertAgent(committedFact);
        commitDispatched = true;
        writeRole.commit();
        transactionOpen = false;
      } catch (error) {
        if (!commitDispatched) {
          if (transactionOpen || writeRole.isTransactionOpen()) {
            try {
              writeRole.rollback();
            } catch (rollbackError) {
              throw new AggregateError(
                [error, rollbackError],
                "Agent-create transaction and rollback both failed",
              );
            }
          }
          throw error;
        }
        if (writeRole.isTransactionOpen()) {
          try {
            writeRole.rollback();
          } catch {
            writerError("COMMIT_OUTCOME_UNKNOWN", "Agent-create COMMIT outcome and cleanup are unknown");
          }
        }
        let classification: "EXACT_COMMITTED" | "ABSENT" | "CORRUPT";
        try {
          classification = classifyAmbiguousCommit(
            ids,
            comparison,
            fact,
            service.servicePrincipalId,
            displayName,
          );
        } catch {
          writerError("COMMIT_OUTCOME_UNKNOWN", "Agent-create COMMIT could not be classified");
        }
        if (classification === "EXACT_COMMITTED") {
          return disclose(request, service, comparison, fact, displayName, "REPLAYED");
        }
        if (classification === "CORRUPT") {
          writerError("CORRUPT_STORED_STATE", "Agent-create COMMIT left a non-exact graph");
        }
        writerError("COMMIT_OUTCOME_UNKNOWN", "Agent-create COMMIT has no durable exact graph");
      }
      return disclose(request, service, comparison, fact, displayName, "CREATED");
    },
  });

  return objectFreeze(writer);
}

export function createRegistryAgentCreateVerticalV12(
  input: RegistryAgentCreateVerticalFactoryInputV12,
): RegistryAgentCreateWriterV12 {
  return createRegistryAgentCreateVerticalWithAuthorityV12(input, null);
}

export type RegistryOrgAdminGrantAdmissionV12 =
  | Readonly<{ readonly kind: "UNAUTHENTICATED" | "FORBIDDEN" }>
  | Readonly<{
      readonly kind: "AUTHORIZED";
      readonly nowMs: bigint;
      readonly authorityExpiresAtMs: bigint;
      readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
      readonly matchedSubjectIssuer: string;
      readonly matchedSubjectId: string;
      readonly authorizationRevision: bigint;
      readonly targetCurrentRevision: bigint | null;
      readonly targetCurrentStatus: "ACTIVE" | "REVOKED" | null;
    }>;

export type RegistryAgentAdminGrantAdmissionV12 =
  | Readonly<{ readonly kind: "UNAUTHENTICATED" | "FORBIDDEN" | "INACTIVE_AGENT" }>
  | Readonly<{
      readonly kind: "AUTHORIZED";
      readonly nowMs: bigint;
      readonly authorityExpiresAtMs: bigint;
      readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
      readonly matchedSubjectIssuer: string;
      readonly matchedSubjectId: string;
      readonly authorizationRevision: bigint;
      readonly targetCurrentRevision: bigint | null;
      readonly targetCurrentStatus: "ACTIVE" | "REVOKED" | null;
    }>;

export type RegistryPolicyGrantIdentifiersV12 = Readonly<{
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
}>;

export type RegistryPolicyGrantIdOccupancyV12 = Readonly<{
  readonly operationIdCount: bigint;
  readonly assertionIdCount: bigint;
  readonly auditEventIdCount: bigint;
  readonly traceIdCount: bigint;
}>;

export type RegistryOrgAdminGrantOperationInsertV12 = Readonly<{
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly canonicalRequestDigest: Uint8Array;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly executorServicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly targetAction: RegistrySetOrgAdminActionGrantInputV12["targetAction"];
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: bigint | null;
  readonly resultingRevision: bigint;
}>;

export type RegistryAgentAdminGrantOperationInsertV12 = Readonly<{
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly canonicalRequestDigest: Uint8Array;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly executorServicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly agentId: string;
  readonly targetAction: RegistrySetAgentAdminActionGrantInputV12["targetAction"];
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: bigint | null;
  readonly resultingRevision: bigint;
}>;

export type RegistryOrgAdminGrantCommittedFactV12 = Readonly<{
  readonly operation: RegistryOrgAdminGrantOperationInsertV12;
  readonly committedAtMs: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
}>;

export type RegistryAgentAdminGrantCommittedFactV12 = Readonly<{
  readonly operation: RegistryAgentAdminGrantOperationInsertV12;
  readonly committedAtMs: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
}>;

type RegistryStoredPolicyGrantGraphCoreV12 = Readonly<{
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly canonicalRequestDigest: Uint8Array;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly executorServicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly committedAtMs: bigint;
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: bigint | null;
  readonly resultingRevision: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly revisionStatus: "ACTIVE" | "REVOKED";
  readonly revisionOperationId: string;
  readonly revisionActorId: string;
  readonly revisionAssertionId: string;
  readonly revisionAuditEventId: string;
  readonly revisionTraceId: string;
  readonly revisionChangedAtMs: bigint;
}>;

export type RegistryStoredOrgAdminGrantGraphV12 = RegistryStoredPolicyGrantGraphCoreV12 &
  Readonly<{
    readonly agentId: null;
    readonly targetAction: RegistrySetOrgAdminActionGrantInputV12["targetAction"];
  }>;

export type RegistryStoredAgentAdminGrantGraphV12 = RegistryStoredPolicyGrantGraphCoreV12 &
  Readonly<{
    readonly agentId: string;
    readonly targetAction: RegistrySetAgentAdminActionGrantInputV12["targetAction"];
  }>;

export interface RegistryPolicyGrantConfiguredWriteRoleV12 {
  beginImmediate(): void;
  commit(): void;
  rollback(): void;
  isTransactionOpen(): boolean;
  selectOrgAdminGrantAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryOrgAdminGrantAdmissionV12;
  selectAgentAdminGrantAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryAgentAdminGrantAdmissionV12;
  selectRegistryRequestKeyVerifier(
    orgId: string,
    applicationId: string,
    installationId: string,
  ): Uint8Array | null;
  insertRegistryRequestKeyProfile(
    orgId: string,
    applicationId: string,
    installationId: string,
    verifier: Uint8Array,
    servicePrincipalId: string,
    traceId: string,
  ): void;
  selectOrgAdminGrantIdOccupancy(
    ids: RegistryPolicyGrantIdentifiersV12,
  ): RegistryPolicyGrantIdOccupancyV12;
  selectAgentAdminGrantIdOccupancy(
    ids: RegistryPolicyGrantIdentifiersV12,
  ): RegistryPolicyGrantIdOccupancyV12;
  selectOrgAdminGrantGraph(operationId: string): RegistryStoredOrgAdminGrantGraphV12 | null;
  selectAgentAdminGrantGraph(operationId: string): RegistryStoredAgentAdminGrantGraphV12 | null;
  insertOrgAdminGrantOperation(input: RegistryOrgAdminGrantOperationInsertV12): bigint;
  insertOrgAdminGrantAssertion(input: RegistryOrgAdminGrantCommittedFactV12): void;
  insertOrgAdminGrantAuditEvent(input: RegistryOrgAdminGrantCommittedFactV12): void;
  insertOrgAdminGrantSelector(input: RegistryOrgAdminGrantCommittedFactV12): void;
  updateOrgAdminGrantSelector(input: RegistryOrgAdminGrantCommittedFactV12): bigint;
  insertOrgAdminGrantRevision(input: RegistryOrgAdminGrantCommittedFactV12): void;
  insertAgentAdminGrantOperation(input: RegistryAgentAdminGrantOperationInsertV12): bigint;
  insertAgentAdminGrantAssertion(input: RegistryAgentAdminGrantCommittedFactV12): void;
  insertAgentAdminGrantAuditEvent(input: RegistryAgentAdminGrantCommittedFactV12): void;
  insertAgentAdminGrantSelector(input: RegistryAgentAdminGrantCommittedFactV12): void;
  updateAgentAdminGrantSelector(input: RegistryAgentAdminGrantCommittedFactV12): bigint;
  insertAgentAdminGrantRevision(input: RegistryAgentAdminGrantCommittedFactV12): void;
}

export interface RegistryPolicyGrantFreshClassifierRoleV12 {
  selectOrgAdminGrantAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryOrgAdminGrantAdmissionV12;
  selectAgentAdminGrantAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryAgentAdminGrantAdmissionV12;
  selectOrgAdminGrantIdOccupancy(
    ids: RegistryPolicyGrantIdentifiersV12,
  ): RegistryPolicyGrantIdOccupancyV12;
  selectAgentAdminGrantIdOccupancy(
    ids: RegistryPolicyGrantIdentifiersV12,
  ): RegistryPolicyGrantIdOccupancyV12;
  selectOrgAdminGrantGraph(operationId: string): RegistryStoredOrgAdminGrantGraphV12 | null;
  selectAgentAdminGrantGraph(operationId: string): RegistryStoredAgentAdminGrantGraphV12 | null;
  close(): void;
}

export interface RegistryPolicyGrantFreshClassifierRoleFactoryV12 {
  open(): RegistryPolicyGrantFreshClassifierRoleV12;
}

export interface RegistryPolicyGrantFreshDisclosureRoleV12 {
  selectOrgAdminGrantAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryOrgAdminGrantAdmissionV12;
  selectAgentAdminGrantAdmission(
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryAgentAdminGrantAdmissionV12;
  selectOrgAdminGrantGraph(operationId: string): RegistryStoredOrgAdminGrantGraphV12 | null;
  selectAgentAdminGrantGraph(operationId: string): RegistryStoredAgentAdminGrantGraphV12 | null;
  close(): void;
}

export interface RegistryPolicyGrantFreshDisclosureRoleFactoryV12 {
  open(): RegistryPolicyGrantFreshDisclosureRoleV12;
}

export interface RegistryPolicyGrantWriterV12 {
  prepareSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
}

export interface RegistryPolicyGrantVerticalFactoryInputV12 {
  readonly configuredWriteRole: RegistryPolicyGrantConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryPolicyGrantFreshClassifierRoleFactoryV12;
  readonly openFreshDisclosureRole: RegistryPolicyGrantFreshDisclosureRoleFactoryV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

type CapturedOrgAdminGrantInputV12 = Readonly<{
  readonly value: RegistrySetOrgAdminActionGrantInputV12;
  readonly canonicalBytes: Uint8Array;
  readonly expectedRevision: bigint | null;
}>;

type CapturedAgentAdminGrantInputV12 = Readonly<{
  readonly value: RegistrySetAgentAdminActionGrantInputV12;
  readonly canonicalBytes: Uint8Array;
  readonly expectedRevision: bigint | null;
}>;

function captureOrgAdminGrantInput(
  input: RegistrySetOrgAdminActionGrantInputV12,
): CapturedOrgAdminGrantInputV12 {
  const record = captureExactDataRecord(input, [
    "targetAction", "subjectKind", "subjectIssuer", "subjectId",
    "desiredStatus", "expectedRevision",
  ]);
  const value = exactDataRecord([
    ["targetAction", record.targetAction],
    ["subjectKind", record.subjectKind],
    ["subjectIssuer", record.subjectIssuer],
    ["subjectId", record.subjectId],
    ["desiredStatus", record.desiredStatus],
    ["expectedRevision", record.expectedRevision],
  ]) as unknown as RegistrySetOrgAdminActionGrantInputV12;
  const canonicalBytes = encodeSetOrgAdminGrantRequest(value);
  return objectFreeze({
    value,
    canonicalBytes,
    expectedRevision: requireOptionalCanonicalPositiveDecimal(value.expectedRevision),
  });
}

function captureAgentAdminGrantInput(
  input: RegistrySetAgentAdminActionGrantInputV12,
): CapturedAgentAdminGrantInputV12 {
  const record = captureExactDataRecord(input, [
    "agentId", "targetAction", "subjectKind", "subjectIssuer", "subjectId",
    "desiredStatus", "expectedRevision",
  ]);
  const value = exactDataRecord([
    ["agentId", record.agentId],
    ["targetAction", record.targetAction],
    ["subjectKind", record.subjectKind],
    ["subjectIssuer", record.subjectIssuer],
    ["subjectId", record.subjectId],
    ["desiredStatus", record.desiredStatus],
    ["expectedRevision", record.expectedRevision],
  ]) as unknown as RegistrySetAgentAdminActionGrantInputV12;
  const canonicalBytes = encodeSetAgentAdminGrantRequest(value);
  return objectFreeze({
    value,
    canonicalBytes,
    expectedRevision: requireOptionalCanonicalPositiveDecimal(value.expectedRevision),
  });
}

type AuthorizedPolicyGrantAdmissionV12 = Readonly<{
  readonly kind: "AUTHORIZED";
  readonly nowMs: bigint;
  readonly authorityExpiresAtMs: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly targetCurrentRevision: bigint | null;
  readonly targetCurrentStatus: "ACTIVE" | "REVOKED" | null;
}>;

function requireAuthorizedPolicyGrant(
  admission: RegistryOrgAdminGrantAdmissionV12 | RegistryAgentAdminGrantAdmissionV12,
  action: "ORG_ADMIN_GRANT_MANAGE" | "AGENT_ADMIN_GRANT_MANAGE",
): AuthorizedPolicyGrantAdmissionV12 {
  if (admission.kind === "UNAUTHENTICATED") {
    writerError("UNAUTHENTICATED", "current Registry request identity is unavailable");
  }
  if (admission.kind === "FORBIDDEN") {
    writerError("FORBIDDEN", `current Registry request is not authorized for ${action}`);
  }
  if (admission.kind === "INACTIVE_AGENT") {
    writerError("INACTIVE_PARENT", "target Agent is not ACTIVE");
  }
  if (admission.kind !== "AUTHORIZED") {
    writerError("CORRUPT_STORED_STATE", "policy-grant admission kind is invalid");
  }
  requireInt64(admission.nowMs, 0n, "Registry authority time");
  requireInt64(admission.authorityExpiresAtMs, 0n, "Registry authority expiry");
  if (admission.nowMs >= admission.authorityExpiresAtMs) {
    writerError("UNAUTHENTICATED", "current Registry request identity has expired");
  }
  requireSubject(
    admission.matchedSubjectKind,
    admission.matchedSubjectIssuer,
    admission.matchedSubjectId,
  );
  if (admission.authorizationRevision < 1n || admission.authorizationRevision > INT64_MAX) {
    writerError("CORRUPT_STORED_STATE", "authorization revision is outside the stored domain");
  }
  if ((admission.targetCurrentRevision === null) !== (admission.targetCurrentStatus === null)) {
    writerError("CORRUPT_STORED_STATE", "grant selector and current revision disagree");
  }
  if (
    admission.targetCurrentRevision !== null &&
    (admission.targetCurrentRevision < 1n || admission.targetCurrentRevision > INT64_MAX)
  ) {
    writerError("CORRUPT_STORED_STATE", "grant revision is outside the stored domain");
  }
  return admission;
}

type PolicyGrantTransitionV12 = Readonly<{
  readonly unchanged: boolean;
  readonly resultingRevision: bigint;
}>;

function resolvePolicyGrantTransition(
  admission: AuthorizedPolicyGrantAdmissionV12,
  expectedRevision: bigint | null,
  desiredStatus: "ACTIVE" | "REVOKED",
): PolicyGrantTransitionV12 {
  const currentRevision = admission.targetCurrentRevision;
  const currentStatus = admission.targetCurrentStatus;
  if (currentRevision === null) {
    if (expectedRevision !== null) {
      writerError("REVISION_CONFLICT", "grant selector does not exist at the expected revision");
    }
    if (desiredStatus !== "ACTIVE") {
      writerError("INVALID_INPUT", "a grant selector must be born ACTIVE");
    }
    return objectFreeze({ unchanged: false, resultingRevision: 1n });
  }
  if (expectedRevision === null || expectedRevision !== currentRevision) {
    writerError("REVISION_CONFLICT", "grant selector revision changed");
  }
  if (currentStatus === desiredStatus) {
    return objectFreeze({ unchanged: true, resultingRevision: currentRevision });
  }
  if (currentRevision === INT64_MAX) {
    writerError("VERSION_EXHAUSTED", "grant revision is exhausted");
  }
  return objectFreeze({ unchanged: false, resultingRevision: currentRevision + 1n });
}

function policyGrantIdentifiers(): RegistryPolicyGrantIdentifiersV12 {
  return objectFreeze({
    operationId: encodeRegistryRandomIdV12("WRITE_OPERATION", randomBytesIntrinsic(16)),
    assertionId: encodeRegistryRandomIdV12("ACTOR_ASSERTION", randomBytesIntrinsic(16)),
    auditEventId: encodeRegistryRandomIdV12("ACTOR_AUDIT_EVENT", randomBytesIntrinsic(16)),
    traceId: encodeRegistryRandomIdV12("TRACE", randomBytesIntrinsic(16)),
  });
}

function policyGrantFactIdentity(
  action: "ORG_ADMIN_GRANT_MANAGE" | "AGENT_ADMIN_GRANT_MANAGE",
  service: RegistryAuthenticatedServiceContextV12,
  request: RegistryAuthenticatedRequestContextV12,
  admission: AuthorizedPolicyGrantAdmissionV12,
  expectedRevision: bigint | null,
  routeValues: readonly (string | bigint | null)[],
): ParsedFactIdentityV12 {
  return objectFreeze({
    servicePrincipalId: requireBoundedText(service.servicePrincipalId, 1, 1_024),
    requestApplicationId: requireBoundedText(request.applicationId, 1, 1_024),
    requestInstallationId: requirePlatformId(request.installationId, "ins_"),
    authorizingAction: action,
    matchedSubjectKind: admission.matchedSubjectKind,
    matchedSubjectIssuer: admission.matchedSubjectIssuer,
    matchedSubjectId: admission.matchedSubjectId,
    authorizationRevision: admission.authorizationRevision,
    conversationRevision: null,
    conversationAgentRevision: null,
    interactionGrantRevision: null,
    expectedTargetRevision: expectedRevision,
    expectedAgentRowVersion: null,
    routeTarget: objectFreeze({
      tag: action === "ORG_ADMIN_GRANT_MANAGE" ? 0x02 : 0x03,
      values: objectFreeze(routeValues),
    }),
  });
}

function policyGrantIssueRequest(
  action: "ORG_ADMIN_GRANT_MANAGE" | "AGENT_ADMIN_GRANT_MANAGE",
  request: RegistryAuthenticatedRequestContextV12,
  ids: RegistryPolicyGrantIdentifiersV12,
  agentId: string | null,
  fact: ParsedFactIdentityV12,
  canonicalBytes: Uint8Array,
  issuedAtMs: bigint,
  expiresAtMs: bigint,
): RegistryWriteHandleIssueRequestV12 {
  return exactDataRecord([
    ["action", action],
    ["operationId", ids.operationId],
    ["assertionId", ids.assertionId],
    ["auditEventId", ids.auditEventId],
    ["factKind", action === "ORG_ADMIN_GRANT_MANAGE" ? "ORG_GRANT_REVISION" : "AGENT_GRANT_REVISION"],
    ["orgId", request.orgId],
    ["actorId", request.actorId],
    ["authSessionId", request.authSessionId],
    ["applicationId", null],
    ["installationId", null],
    ["conversationId", null],
    ["agentId", agentId],
    ["sessionId", null],
    ["factIdentityCanonicalBytes", encodeFactIdentity(fact)],
    ["requestCanonicalBytes", copyExactUint8ArrayUnchecked(canonicalBytes)],
    ["requestDigest", sha256(canonicalBytes)],
    ["traceId", ids.traceId],
    ["issuedAtMs", issuedAtMs],
    ["expiresAtMs", expiresAtMs],
  ]) as unknown as RegistryWriteHandleIssueRequestV12;
}

function samePolicyGrantAdmission(
  fact: ParsedFactIdentityV12,
  admission: AuthorizedPolicyGrantAdmissionV12,
): boolean {
  return fact.matchedSubjectKind === admission.matchedSubjectKind &&
    fact.matchedSubjectIssuer === admission.matchedSubjectIssuer &&
    fact.matchedSubjectId === admission.matchedSubjectId &&
    fact.authorizationRevision === admission.authorizationRevision;
}

function noPolicyGrantIdOccupancy(value: RegistryPolicyGrantIdOccupancyV12): boolean {
  const counts = [
    value.operationIdCount,
    value.assertionIdCount,
    value.auditEventIdCount,
    value.traceIdCount,
  ];
  for (let index = 0; index < counts.length; index += 1) {
    const count = counts[index]!;
    if (typeof count !== "bigint" || count < 0n || count > INT64_MAX) {
      writerError("CORRUPT_STORED_STATE", "Registry id occupancy count is invalid");
    }
    if (count !== 0n) return false;
  }
  return true;
}

function exactPolicyGrantGraph(
  graph: RegistryStoredOrgAdminGrantGraphV12 | RegistryStoredAgentAdminGrantGraphV12,
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  fact: ParsedFactIdentityV12,
  servicePrincipalId: string,
  targetAction: string,
  subjectKind: "ACTOR" | "GROUP" | "ROLE",
  subjectIssuer: string,
  subjectId: string,
  desiredStatus: "ACTIVE" | "REVOKED",
  expectedRevision: bigint | null,
): boolean {
  return graph.operationId === comparison.operationId &&
    graph.orgId === comparison.orgId &&
    graph.applicationId === fact.requestApplicationId &&
    graph.installationId === fact.requestInstallationId &&
    graph.authSessionId === comparison.authSessionId &&
    graph.actorId === comparison.actorId &&
    equalBytes(graph.canonicalRequestBytes, comparison.requestCanonicalBytes) &&
    equalBytes(graph.canonicalRequestDigest, comparison.requestDigest) &&
    graph.assertionId === comparison.assertionId &&
    graph.auditEventId === comparison.auditEventId &&
    graph.traceId === comparison.traceId &&
    graph.executorServicePrincipalId === servicePrincipalId &&
    graph.issuedAtMs === comparison.issuedAtMs &&
    graph.expiresAtMs === comparison.expiresAtMs &&
    graph.committedAtMs >= graph.issuedAtMs &&
    graph.committedAtMs < graph.expiresAtMs &&
    graph.agentId === comparison.agentId &&
    graph.targetAction === targetAction &&
    graph.subjectKind === subjectKind &&
    graph.subjectIssuer === subjectIssuer &&
    graph.subjectId === subjectId &&
    graph.desiredStatus === desiredStatus &&
    graph.expectedRevision === expectedRevision &&
    graph.resultingRevision === (expectedRevision === null ? 1n : expectedRevision + 1n) &&
    graph.matchedSubjectKind === fact.matchedSubjectKind &&
    graph.matchedSubjectIssuer === fact.matchedSubjectIssuer &&
    graph.matchedSubjectId === fact.matchedSubjectId &&
    graph.authorizationRevision === fact.authorizationRevision &&
    graph.revisionStatus === desiredStatus &&
    graph.revisionOperationId === comparison.operationId &&
    graph.revisionActorId === comparison.actorId &&
    graph.revisionAssertionId === comparison.assertionId &&
    graph.revisionAuditEventId === comparison.auditEventId &&
    graph.revisionTraceId === comparison.traceId &&
    graph.revisionChangedAtMs === graph.committedAtMs;
}

function frozenPolicyGrantChangedResult(
  kind: "CHANGED" | "REPLAYED",
  operationId: string,
  revision: bigint,
): RegistryPolicyChangeResultV12 {
  return exactDataRecord([
    ["kind", kind],
    ["operationId", operationId],
    ["revision", reflectApply(bigintToString, revision, [10]) as string],
  ]) as unknown as RegistryPolicyChangeResultV12;
}

function frozenPolicyGrantUnchangedResult(revision: bigint): RegistryPolicyChangeResultV12 {
  return exactDataRecord([
    ["kind", "UNCHANGED"],
    ["currentRevision", reflectApply(bigintToString, revision, [10]) as string],
  ]) as unknown as RegistryPolicyChangeResultV12;
}

function createRegistryPolicyGrantVerticalWithAuthorityV12(
  input: RegistryPolicyGrantVerticalFactoryInputV12,
  sharedAuthority: RegistryWriteHandleAuthorityV12 | null,
): RegistryPolicyGrantWriterV12 {
  const capturedFactory = captureFactoryDataRecord(input, [
    "configuredWriteRole", "openFreshClassifierRole", "openFreshDisclosureRole",
    "requestAcceptor", "serviceAcceptor", "registryRequestRoot",
  ], "policy-grant vertical input");
  const writeRole = capturedFactory.configuredWriteRole as RegistryPolicyGrantConfiguredWriteRoleV12;
  const classifierFactory = capturedFactory.openFreshClassifierRole as RegistryPolicyGrantFreshClassifierRoleFactoryV12;
  const disclosureFactory = capturedFactory.openFreshDisclosureRole as RegistryPolicyGrantFreshDisclosureRoleFactoryV12;
  const requestAcceptor = capturedFactory.requestAcceptor as RegistryAuthenticatedRequestAcceptorV12;
  const serviceAcceptor = capturedFactory.serviceAcceptor as RegistryAuthenticatedServiceAcceptorV12;
  const authority = sharedAuthority ?? createRegistryWriteHandleAuthorityV12(
    capturedFactory.registryRequestRoot as Uint8Array,
  );
  const orgIssuer = authority.setOrgAdminGrantIssuer;
  const agentIssuer = authority.setAgentAdminGrantIssuer;
  const writer = objectCreate(null) as RegistryPolicyGrantWriterV12;

  const acceptContexts = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
  ): readonly [RegistryAuthenticatedRequestContextV12, RegistryAuthenticatedServiceContextV12] => {
    let request: RegistryAuthenticatedRequestContextV12;
    let service: RegistryAuthenticatedServiceContextV12;
    try {
      request = requestAcceptor.accept(requestValue);
      service = serviceAcceptor.accept(serviceValue);
    } catch {
      writerError("UNAUTHENTICATED", "Registry request provenance was rejected");
    }
    requireBoundedText(request.orgId, 1, 1_024);
    requireBoundedText(request.applicationId, 1, 1_024);
    requirePlatformId(request.installationId, "ins_");
    requirePlatformId(request.authSessionId, "was_");
    requirePlatformId(request.actorId, "act_");
    requireBoundedText(request.providerIssuer, 1, 1_024);
    requireInt64(request.expiresAtMs, 0n, "request-context expiry");
    requireBoundedText(service.servicePrincipalId, 1, 1_024);
    return objectFreeze([request, service]);
  };

  const checkProfile = (
    request: RegistryAuthenticatedRequestContextV12,
  ): Uint8Array => {
    const expected = authority.registryRequestVerifier(
      request.orgId,
      request.applicationId,
      request.installationId,
    );
    const stored = writeRole.selectRegistryRequestKeyVerifier(
      request.orgId,
      request.applicationId,
      request.installationId,
    );
    if (stored !== null && !equalBytes(stored, expected)) {
      writerError("CORRUPT_STORED_STATE", "Registry request-key profile does not match this root");
    }
    return expected;
  };

  const ensureProfile = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    expected: Uint8Array,
    traceId: string,
  ): void => {
    let stored = writeRole.selectRegistryRequestKeyVerifier(
      request.orgId,
      request.applicationId,
      request.installationId,
    );
    if (stored !== null && !equalBytes(stored, expected)) {
      writerError("CORRUPT_STORED_STATE", "Registry request-key profile is not exact");
    }
    if (stored === null) {
      writeRole.insertRegistryRequestKeyProfile(
        request.orgId,
        request.applicationId,
        request.installationId,
        expected,
        service.servicePrincipalId,
        traceId,
      );
      stored = writeRole.selectRegistryRequestKeyVerifier(
        request.orgId,
        request.applicationId,
        request.installationId,
      );
    }
    if (stored === null || !equalBytes(stored, expected)) {
      writerError("CORRUPT_STORED_STATE", "Registry request-key profile is not exact");
    }
  };

  const discloseOrg = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    captured: CapturedOrgAdminGrantInputV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: ParsedFactIdentityV12,
    kind: "CHANGED" | "REPLAYED",
  ): RegistryPolicyChangeResultV12 => {
    const role = disclosureFactory.open();
    try {
      const admission = requireAuthorizedPolicyGrant(
        role.selectOrgAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
        "ORG_ADMIN_GRANT_MANAGE",
      );
      if (!samePolicyGrantAdmission(fact, admission)) {
        writerError("FORBIDDEN", "current ORG_ADMIN_GRANT_MANAGE authorization changed");
      }
      const graph = role.selectOrgAdminGrantGraph(comparison.operationId);
      if (graph === null || !exactPolicyGrantGraph(
        graph, comparison, fact, service.servicePrincipalId,
        captured.value.targetAction, captured.value.subjectKind,
        captured.value.subjectIssuer, captured.value.subjectId,
        captured.value.desiredStatus, captured.expectedRevision,
      )) {
        writerError("CORRUPT_STORED_STATE", "committed organization-admin grant graph is not exact");
      }
      return frozenPolicyGrantChangedResult(kind, graph.operationId, graph.resultingRevision);
    } finally {
      role.close();
    }
  };

  const discloseAgent = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    captured: CapturedAgentAdminGrantInputV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: ParsedFactIdentityV12,
    kind: "CHANGED" | "REPLAYED",
  ): RegistryPolicyChangeResultV12 => {
    const role = disclosureFactory.open();
    try {
      const admission = requireAuthorizedPolicyGrant(
        role.selectAgentAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
        "AGENT_ADMIN_GRANT_MANAGE",
      );
      if (!samePolicyGrantAdmission(fact, admission)) {
        writerError("FORBIDDEN", "current AGENT_ADMIN_GRANT_MANAGE authorization changed");
      }
      const graph = role.selectAgentAdminGrantGraph(comparison.operationId);
      if (graph === null || !exactPolicyGrantGraph(
        graph, comparison, fact, service.servicePrincipalId,
        captured.value.targetAction, captured.value.subjectKind,
        captured.value.subjectIssuer, captured.value.subjectId,
        captured.value.desiredStatus, captured.expectedRevision,
      )) {
        writerError("CORRUPT_STORED_STATE", "committed Agent-admin grant graph is not exact");
      }
      return frozenPolicyGrantChangedResult(kind, graph.operationId, graph.resultingRevision);
    } finally {
      role.close();
    }
  };

  objectDefineProperty(writer, "prepareSetOrgAdminActionGrant", {
    enumerable: true,
    value: function prepareSetOrgAdminActionGrant(
      this: RegistryPolicyGrantWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      inputValue: RegistrySetOrgAdminActionGrantInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (this !== writer) throw new TypeError("invalid policy-grant writer receiver");
      const contexts = acceptContexts(requestValue, serviceValue);
      const request = contexts[0];
      const service = contexts[1];
      const captured = captureOrgAdminGrantInput(inputValue);
      const admission = requireAuthorizedPolicyGrant(
        writeRole.selectOrgAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
        "ORG_ADMIN_GRANT_MANAGE",
      );
      resolvePolicyGrantTransition(admission, captured.expectedRevision, captured.value.desiredStatus);
      checkProfile(request);
      const expiresAtMs = minimumBigint([
        admission.nowMs + 300_000n,
        admission.authorityExpiresAtMs,
        request.expiresAtMs,
      ]);
      if (expiresAtMs <= admission.nowMs) {
        writerError("UNAUTHENTICATED", "Registry request identity expires before handle issue");
      }
      const ids = policyGrantIdentifiers();
      const fact = policyGrantFactIdentity(
        "ORG_ADMIN_GRANT_MANAGE", service, request, admission,
        captured.expectedRevision,
        [captured.value.targetAction, captured.value.subjectKind,
          captured.value.subjectIssuer, captured.value.subjectId,
          captured.value.desiredStatus, captured.expectedRevision],
      );
      return orgIssuer.issue(policyGrantIssueRequest(
        "ORG_ADMIN_GRANT_MANAGE", request, ids, null, fact,
        captured.canonicalBytes, admission.nowMs, expiresAtMs,
      ));
    },
  });

  objectDefineProperty(writer, "prepareSetAgentAdminActionGrant", {
    enumerable: true,
    value: function prepareSetAgentAdminActionGrant(
      this: RegistryPolicyGrantWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      inputValue: RegistrySetAgentAdminActionGrantInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (this !== writer) throw new TypeError("invalid policy-grant writer receiver");
      const contexts = acceptContexts(requestValue, serviceValue);
      const request = contexts[0];
      const service = contexts[1];
      const captured = captureAgentAdminGrantInput(inputValue);
      const admission = requireAuthorizedPolicyGrant(
        writeRole.selectAgentAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
        "AGENT_ADMIN_GRANT_MANAGE",
      );
      resolvePolicyGrantTransition(admission, captured.expectedRevision, captured.value.desiredStatus);
      checkProfile(request);
      const expiresAtMs = minimumBigint([
        admission.nowMs + 300_000n,
        admission.authorityExpiresAtMs,
        request.expiresAtMs,
      ]);
      if (expiresAtMs <= admission.nowMs) {
        writerError("UNAUTHENTICATED", "Registry request identity expires before handle issue");
      }
      const ids = policyGrantIdentifiers();
      const fact = policyGrantFactIdentity(
        "AGENT_ADMIN_GRANT_MANAGE", service, request, admission,
        captured.expectedRevision,
        [captured.value.agentId, captured.value.targetAction, captured.value.subjectKind,
          captured.value.subjectIssuer, captured.value.subjectId,
          captured.value.desiredStatus, captured.expectedRevision],
      );
      return agentIssuer.issue(policyGrantIssueRequest(
        "AGENT_ADMIN_GRANT_MANAGE", request, ids, captured.value.agentId, fact,
        captured.canonicalBytes, admission.nowMs, expiresAtMs,
      ));
    },
  });

  objectDefineProperty(writer, "commitSetOrgAdminActionGrant", {
    enumerable: true,
    value: function commitSetOrgAdminActionGrant(
      this: RegistryPolicyGrantWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      inputValue: RegistrySetOrgAdminActionGrantInputV12,
      operationHandle: string,
    ): RegistryPolicyChangeResultV12 {
      if (this !== writer) throw new TypeError("invalid policy-grant writer receiver");
      const contexts = acceptContexts(requestValue, serviceValue);
      const request = contexts[0];
      const service = contexts[1];
      const captured = captureOrgAdminGrantInput(inputValue);
      const comparison = authority.acceptor.accept(operationHandle, captured.canonicalBytes);
      const fact = authority.metadataFor(comparison).factIdentity;
      const values = fact.routeTarget.values;
      if (
        fact.routeTarget.tag !== 0x02 || comparison.action !== "ORG_ADMIN_GRANT_MANAGE" ||
        comparison.factKind !== "ORG_GRANT_REVISION" || comparison.orgId !== request.orgId ||
        comparison.actorId !== request.actorId || comparison.authSessionId !== request.authSessionId ||
        comparison.applicationId !== null || comparison.installationId !== null ||
        comparison.conversationId !== null || comparison.agentId !== null || comparison.sessionId !== null ||
        fact.servicePrincipalId !== service.servicePrincipalId ||
        fact.requestApplicationId !== request.applicationId ||
        fact.requestInstallationId !== request.installationId ||
        values[0] !== captured.value.targetAction || values[1] !== captured.value.subjectKind ||
        values[2] !== captured.value.subjectIssuer || values[3] !== captured.value.subjectId ||
        values[4] !== captured.value.desiredStatus || values[5] !== captured.expectedRevision
      ) {
        writerError("INVALID_INPUT", "organization-admin grant handle scope does not match the request");
      }
      const ids = objectFreeze({
        operationId: comparison.operationId,
        assertionId: comparison.assertionId,
        auditEventId: comparison.auditEventId,
        traceId: comparison.traceId,
      });

      const classifier = classifierFactory.open();
      try {
        const admission = requireAuthorizedPolicyGrant(
          classifier.selectOrgAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
          "ORG_ADMIN_GRANT_MANAGE",
        );
        if (!samePolicyGrantAdmission(fact, admission)) {
          writerError("FORBIDDEN", "ORG_ADMIN_GRANT_MANAGE authorization changed after prepare");
        }
        const occupancy = classifier.selectOrgAdminGrantIdOccupancy(ids);
        if (!noPolicyGrantIdOccupancy(occupancy)) {
          const graph = classifier.selectOrgAdminGrantGraph(ids.operationId);
          if (graph !== null && exactPolicyGrantGraph(
            graph, comparison, fact, service.servicePrincipalId,
            captured.value.targetAction, captured.value.subjectKind,
            captured.value.subjectIssuer, captured.value.subjectId,
            captured.value.desiredStatus, captured.expectedRevision,
          )) {
            return discloseOrg(request, service, captured, comparison, fact, "REPLAYED");
          }
          if (occupancy.operationIdCount !== 0n && graph === null) {
            writerError("CORRUPT_STORED_STATE", "organization-admin grant operation graph is partial");
          }
          writerError("CORRUPT_STORED_STATE", "organization-admin grant handle ids have non-exact occupancy");
        }
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          writerError("IDEMPOTENCY_EXPIRED", "organization-admin grant handle is outside its commit interval");
        }
      } finally {
        classifier.close();
      }

      let transactionOpen = false;
      let commitDispatched = false;
      try {
        writeRole.beginImmediate();
        transactionOpen = true;
        const admission = requireAuthorizedPolicyGrant(
          writeRole.selectOrgAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
          "ORG_ADMIN_GRANT_MANAGE",
        );
        if (!samePolicyGrantAdmission(fact, admission)) {
          writerError("FORBIDDEN", "ORG_ADMIN_GRANT_MANAGE authorization changed after prepare");
        }
        const occupancy = writeRole.selectOrgAdminGrantIdOccupancy(ids);
        if (!noPolicyGrantIdOccupancy(occupancy)) {
          const graph = writeRole.selectOrgAdminGrantGraph(ids.operationId);
          if (graph !== null && exactPolicyGrantGraph(
            graph, comparison, fact, service.servicePrincipalId,
            captured.value.targetAction, captured.value.subjectKind,
            captured.value.subjectIssuer, captured.value.subjectId,
            captured.value.desiredStatus, captured.expectedRevision,
          )) {
            writeRole.rollback();
            transactionOpen = false;
            return discloseOrg(request, service, captured, comparison, fact, "REPLAYED");
          }
          writerError("CORRUPT_STORED_STATE", "organization-admin grant handle ids became non-exactly occupied");
        }
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          writerError("IDEMPOTENCY_EXPIRED", "organization-admin grant handle is outside its commit interval");
        }
        const transition = resolvePolicyGrantTransition(
          admission, captured.expectedRevision, captured.value.desiredStatus,
        );
        if (transition.unchanged) {
          writeRole.rollback();
          transactionOpen = false;
          return frozenPolicyGrantUnchangedResult(transition.resultingRevision);
        }
        const verifier = checkProfile(request);
        ensureProfile(request, service, verifier, comparison.traceId);
        const operation = objectFreeze({
          operationId: comparison.operationId, orgId: request.orgId,
          applicationId: request.applicationId, installationId: request.installationId,
          authSessionId: request.authSessionId, actorId: request.actorId,
          canonicalRequestBytes: comparison.requestCanonicalBytes,
          canonicalRequestDigest: comparison.requestDigest,
          assertionId: comparison.assertionId, auditEventId: comparison.auditEventId,
          traceId: comparison.traceId, executorServicePrincipalId: service.servicePrincipalId,
          issuedAtMs: comparison.issuedAtMs, expiresAtMs: comparison.expiresAtMs,
          targetAction: captured.value.targetAction, subjectKind: captured.value.subjectKind,
          subjectIssuer: captured.value.subjectIssuer, subjectId: captured.value.subjectId,
          desiredStatus: captured.value.desiredStatus, expectedRevision: captured.expectedRevision,
          resultingRevision: transition.resultingRevision,
        });
        const committedAtMs = writeRole.insertOrgAdminGrantOperation(operation);
        const committed = objectFreeze({
          operation, committedAtMs,
          matchedSubjectKind: fact.matchedSubjectKind,
          matchedSubjectIssuer: fact.matchedSubjectIssuer,
          matchedSubjectId: fact.matchedSubjectId,
          authorizationRevision: fact.authorizationRevision,
        });
        writeRole.insertOrgAdminGrantAssertion(committed);
        writeRole.insertOrgAdminGrantAuditEvent(committed);
        if (captured.expectedRevision === null) writeRole.insertOrgAdminGrantSelector(committed);
        else if (writeRole.updateOrgAdminGrantSelector(committed) !== 1n) {
          writerError("REVISION_CONFLICT", "organization-admin grant selector CAS lost");
        }
        writeRole.insertOrgAdminGrantRevision(committed);
        commitDispatched = true;
        writeRole.commit();
        transactionOpen = false;
      } catch (error) {
        if (!commitDispatched) {
          if (transactionOpen || writeRole.isTransactionOpen()) {
            try { writeRole.rollback(); } catch (rollbackError) {
              throw new AggregateError([error, rollbackError], "policy-grant transaction and rollback both failed");
            }
          }
          throw error;
        }
        if (writeRole.isTransactionOpen()) {
          try { writeRole.rollback(); } catch {
            writerError("COMMIT_OUTCOME_UNKNOWN", "organization-admin grant COMMIT outcome is unknown");
          }
        }
        const classifierAfter = classifierFactory.open();
        try {
          const occupancy = classifierAfter.selectOrgAdminGrantIdOccupancy(ids);
          const graph = classifierAfter.selectOrgAdminGrantGraph(ids.operationId);
          if (!noPolicyGrantIdOccupancy(occupancy) && graph !== null && exactPolicyGrantGraph(
            graph, comparison, fact, service.servicePrincipalId,
            captured.value.targetAction, captured.value.subjectKind,
            captured.value.subjectIssuer, captured.value.subjectId,
            captured.value.desiredStatus, captured.expectedRevision,
          )) return discloseOrg(request, service, captured, comparison, fact, "REPLAYED");
          if (!noPolicyGrantIdOccupancy(occupancy)) {
            writerError("CORRUPT_STORED_STATE", "organization-admin grant COMMIT left a non-exact graph");
          }
        } catch (classificationError) {
          if (classificationError instanceof RegistryWriterErrorV12) throw classificationError;
          writerError("COMMIT_OUTCOME_UNKNOWN", "organization-admin grant COMMIT could not be classified");
        } finally { classifierAfter.close(); }
        writerError("COMMIT_OUTCOME_UNKNOWN", "organization-admin grant COMMIT has no durable exact graph");
      }
      return discloseOrg(request, service, captured, comparison, fact, "CHANGED");
    },
  });

  objectDefineProperty(writer, "commitSetAgentAdminActionGrant", {
    enumerable: true,
    value: function commitSetAgentAdminActionGrant(
      this: RegistryPolicyGrantWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      inputValue: RegistrySetAgentAdminActionGrantInputV12,
      operationHandle: string,
    ): RegistryPolicyChangeResultV12 {
      if (this !== writer) throw new TypeError("invalid policy-grant writer receiver");
      const contexts = acceptContexts(requestValue, serviceValue);
      const request = contexts[0];
      const service = contexts[1];
      const captured = captureAgentAdminGrantInput(inputValue);
      const comparison = authority.acceptor.accept(operationHandle, captured.canonicalBytes);
      const fact = authority.metadataFor(comparison).factIdentity;
      const values = fact.routeTarget.values;
      if (
        fact.routeTarget.tag !== 0x03 || comparison.action !== "AGENT_ADMIN_GRANT_MANAGE" ||
        comparison.factKind !== "AGENT_GRANT_REVISION" || comparison.orgId !== request.orgId ||
        comparison.actorId !== request.actorId || comparison.authSessionId !== request.authSessionId ||
        comparison.applicationId !== null || comparison.installationId !== null ||
        comparison.conversationId !== null || comparison.agentId !== captured.value.agentId ||
        comparison.sessionId !== null || fact.servicePrincipalId !== service.servicePrincipalId ||
        fact.requestApplicationId !== request.applicationId ||
        fact.requestInstallationId !== request.installationId ||
        values[0] !== captured.value.agentId || values[1] !== captured.value.targetAction ||
        values[2] !== captured.value.subjectKind || values[3] !== captured.value.subjectIssuer ||
        values[4] !== captured.value.subjectId || values[5] !== captured.value.desiredStatus ||
        values[6] !== captured.expectedRevision
      ) {
        writerError("INVALID_INPUT", "Agent-admin grant handle scope does not match the request");
      }
      const ids = objectFreeze({
        operationId: comparison.operationId,
        assertionId: comparison.assertionId,
        auditEventId: comparison.auditEventId,
        traceId: comparison.traceId,
      });

      const classifier = classifierFactory.open();
      try {
        const admission = requireAuthorizedPolicyGrant(
          classifier.selectAgentAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
          "AGENT_ADMIN_GRANT_MANAGE",
        );
        if (!samePolicyGrantAdmission(fact, admission)) {
          writerError("FORBIDDEN", "AGENT_ADMIN_GRANT_MANAGE authorization changed after prepare");
        }
        const occupancy = classifier.selectAgentAdminGrantIdOccupancy(ids);
        if (!noPolicyGrantIdOccupancy(occupancy)) {
          const graph = classifier.selectAgentAdminGrantGraph(ids.operationId);
          if (graph !== null && exactPolicyGrantGraph(
            graph, comparison, fact, service.servicePrincipalId,
            captured.value.targetAction, captured.value.subjectKind,
            captured.value.subjectIssuer, captured.value.subjectId,
            captured.value.desiredStatus, captured.expectedRevision,
          )) return discloseAgent(request, service, captured, comparison, fact, "REPLAYED");
          if (occupancy.operationIdCount !== 0n && graph === null) {
            writerError("CORRUPT_STORED_STATE", "Agent-admin grant operation graph is partial");
          }
          writerError("CORRUPT_STORED_STATE", "Agent-admin grant handle ids have non-exact occupancy");
        }
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          writerError("IDEMPOTENCY_EXPIRED", "Agent-admin grant handle is outside its commit interval");
        }
      } finally { classifier.close(); }

      let transactionOpen = false;
      let commitDispatched = false;
      try {
        writeRole.beginImmediate();
        transactionOpen = true;
        const admission = requireAuthorizedPolicyGrant(
          writeRole.selectAgentAdminGrantAdmission(request, service.servicePrincipalId, captured.value),
          "AGENT_ADMIN_GRANT_MANAGE",
        );
        if (!samePolicyGrantAdmission(fact, admission)) {
          writerError("FORBIDDEN", "AGENT_ADMIN_GRANT_MANAGE authorization changed after prepare");
        }
        const occupancy = writeRole.selectAgentAdminGrantIdOccupancy(ids);
        if (!noPolicyGrantIdOccupancy(occupancy)) {
          const graph = writeRole.selectAgentAdminGrantGraph(ids.operationId);
          if (graph !== null && exactPolicyGrantGraph(
            graph, comparison, fact, service.servicePrincipalId,
            captured.value.targetAction, captured.value.subjectKind,
            captured.value.subjectIssuer, captured.value.subjectId,
            captured.value.desiredStatus, captured.expectedRevision,
          )) {
            writeRole.rollback(); transactionOpen = false;
            return discloseAgent(request, service, captured, comparison, fact, "REPLAYED");
          }
          writerError("CORRUPT_STORED_STATE", "Agent-admin grant handle ids became non-exactly occupied");
        }
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          writerError("IDEMPOTENCY_EXPIRED", "Agent-admin grant handle is outside its commit interval");
        }
        const transition = resolvePolicyGrantTransition(
          admission, captured.expectedRevision, captured.value.desiredStatus,
        );
        if (transition.unchanged) {
          writeRole.rollback(); transactionOpen = false;
          return frozenPolicyGrantUnchangedResult(transition.resultingRevision);
        }
        const verifier = checkProfile(request);
        ensureProfile(request, service, verifier, comparison.traceId);
        const operation = objectFreeze({
          operationId: comparison.operationId, orgId: request.orgId,
          applicationId: request.applicationId, installationId: request.installationId,
          authSessionId: request.authSessionId, actorId: request.actorId,
          canonicalRequestBytes: comparison.requestCanonicalBytes,
          canonicalRequestDigest: comparison.requestDigest,
          assertionId: comparison.assertionId, auditEventId: comparison.auditEventId,
          traceId: comparison.traceId, executorServicePrincipalId: service.servicePrincipalId,
          issuedAtMs: comparison.issuedAtMs, expiresAtMs: comparison.expiresAtMs,
          agentId: captured.value.agentId, targetAction: captured.value.targetAction,
          subjectKind: captured.value.subjectKind, subjectIssuer: captured.value.subjectIssuer,
          subjectId: captured.value.subjectId, desiredStatus: captured.value.desiredStatus,
          expectedRevision: captured.expectedRevision, resultingRevision: transition.resultingRevision,
        });
        const committedAtMs = writeRole.insertAgentAdminGrantOperation(operation);
        const committed = objectFreeze({
          operation, committedAtMs,
          matchedSubjectKind: fact.matchedSubjectKind,
          matchedSubjectIssuer: fact.matchedSubjectIssuer,
          matchedSubjectId: fact.matchedSubjectId,
          authorizationRevision: fact.authorizationRevision,
        });
        writeRole.insertAgentAdminGrantAssertion(committed);
        writeRole.insertAgentAdminGrantAuditEvent(committed);
        if (captured.expectedRevision === null) writeRole.insertAgentAdminGrantSelector(committed);
        else if (writeRole.updateAgentAdminGrantSelector(committed) !== 1n) {
          writerError("REVISION_CONFLICT", "Agent-admin grant selector CAS lost");
        }
        writeRole.insertAgentAdminGrantRevision(committed);
        commitDispatched = true;
        writeRole.commit(); transactionOpen = false;
      } catch (error) {
        if (!commitDispatched) {
          if (transactionOpen || writeRole.isTransactionOpen()) {
            try { writeRole.rollback(); } catch (rollbackError) {
              throw new AggregateError([error, rollbackError], "policy-grant transaction and rollback both failed");
            }
          }
          throw error;
        }
        if (writeRole.isTransactionOpen()) {
          try { writeRole.rollback(); } catch {
            writerError("COMMIT_OUTCOME_UNKNOWN", "Agent-admin grant COMMIT outcome is unknown");
          }
        }
        const classifierAfter = classifierFactory.open();
        try {
          const occupancy = classifierAfter.selectAgentAdminGrantIdOccupancy(ids);
          const graph = classifierAfter.selectAgentAdminGrantGraph(ids.operationId);
          if (!noPolicyGrantIdOccupancy(occupancy) && graph !== null && exactPolicyGrantGraph(
            graph, comparison, fact, service.servicePrincipalId,
            captured.value.targetAction, captured.value.subjectKind,
            captured.value.subjectIssuer, captured.value.subjectId,
            captured.value.desiredStatus, captured.expectedRevision,
          )) return discloseAgent(request, service, captured, comparison, fact, "REPLAYED");
          if (!noPolicyGrantIdOccupancy(occupancy)) {
            writerError("CORRUPT_STORED_STATE", "Agent-admin grant COMMIT left a non-exact graph");
          }
        } catch (classificationError) {
          if (classificationError instanceof RegistryWriterErrorV12) throw classificationError;
          writerError("COMMIT_OUTCOME_UNKNOWN", "Agent-admin grant COMMIT could not be classified");
        } finally { classifierAfter.close(); }
        writerError("COMMIT_OUTCOME_UNKNOWN", "Agent-admin grant COMMIT has no durable exact graph");
      }
      return discloseAgent(request, service, captured, comparison, fact, "CHANGED");
    },
  });

  return objectFreeze(writer);
}

export function createRegistryPolicyGrantVerticalV12(
  input: RegistryPolicyGrantVerticalFactoryInputV12,
): RegistryPolicyGrantWriterV12 {
  return createRegistryPolicyGrantVerticalWithAuthorityV12(input, null);
}

export interface RegistryAgentCreateSharedVerticalFactoryInputV12 {
  readonly configuredWriteRole: RegistryAgentCreateConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAgentCreateFreshClassifierRoleFactoryV12;
  readonly openFreshDisclosureRole: RegistryAgentCreateFreshDisclosureRoleFactoryV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
}

export interface RegistryPolicyGrantSharedVerticalFactoryInputV12 {
  readonly configuredWriteRole: RegistryPolicyGrantConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryPolicyGrantFreshClassifierRoleFactoryV12;
  readonly openFreshDisclosureRole: RegistryPolicyGrantFreshDisclosureRoleFactoryV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
}

export interface RegistryAdminPolicyAuthorityWiringV12 {
  readonly publishAgentConfigurationIssuer: RegistryWriteHandleIssuerV12;
  readonly publishToolManifestIssuer: RegistryWriteHandleIssuerV12;
  readonly publishSkillVersionIssuer: RegistryWriteHandleIssuerV12;
  readonly createConversationIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationStatusIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationAgentIssuer: RegistryWriteHandleIssuerV12;
  readonly setInteractionGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrity: RegistryActorFactIntegrityPortV12;
  readonly sessionCreateHandleAuthority: RegistrySessionCreateHandleAuthorityV12;
  createAgentWriter(
    input: RegistryAgentCreateSharedVerticalFactoryInputV12,
  ): RegistryAgentCreateWriterV12;
  createPolicyGrantWriter(
    input: RegistryPolicyGrantSharedVerticalFactoryInputV12,
  ): RegistryPolicyGrantWriterV12;
}

/**
 * Construction-only route wiring for the production assembly. It mints one B7
 * authority, retains tags 01-03 behind writer builders, and exposes only the
 * route-fixed roles needed by the exact R/asset/configuration composition.
 */
export function createRegistryAdminPolicyAuthorityWiringV12(
  registryRequestRoot: Uint8Array,
): RegistryAdminPolicyAuthorityWiringV12 {
  const ownedRoot = ownBytes(registryRequestRoot, 32, 32);
  const authority = createRegistryWriteHandleAuthorityV12(ownedRoot);
  const actorFactPorts = new intrinsicWeakSet<object>();
  const actorFactIntegrity = objectCreate(null) as RegistryActorFactIntegrityPortV12;
  objectDefineProperty(actorFactIntegrity, "assertExactActorFact", {
    enumerable: true,
    value: function assertExactActorFact(
      this: RegistryActorFactIntegrityPortV12,
      comparison: RegistryVerifiedWriteHandleComparisonV12,
    ): void {
      if (!(reflectApply(weakSetHas, actorFactPorts, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry Actor-fact integrity receiver");
      }
      authority.metadataFor(comparison);
    },
  });
  reflectApply(weakSetAdd, actorFactPorts, [actorFactIntegrity as object]);
  objectFreeze(actorFactIntegrity);

  const wiringPorts = new intrinsicWeakSet<object>();
  const wiring = objectCreate(null) as RegistryAdminPolicyAuthorityWiringV12;
  const fixedProperties: readonly (readonly [string, unknown])[] = [
    ["publishAgentConfigurationIssuer", authority.publishAgentConfigurationIssuer],
    ["publishToolManifestIssuer", authority.publishToolManifestIssuer],
    ["publishSkillVersionIssuer", authority.publishSkillVersionIssuer],
    ["createConversationIssuer", authority.createConversationIssuer],
    ["setConversationStatusIssuer", authority.setConversationStatusIssuer],
    ["setConversationAgentIssuer", authority.setConversationAgentIssuer],
    ["setInteractionGrantIssuer", authority.setInteractionGrantIssuer],
    ["writeHandleAcceptor", authority.acceptor],
    ["actorFactIntegrity", actorFactIntegrity],
    [
      "sessionCreateHandleAuthority",
      createRegistrySessionCreateHandleAuthorityFromSharedV12(authority),
    ],
  ];
  for (let index = 0; index < fixedProperties.length; index += 1) {
    const property = fixedProperties[index]!;
    objectDefineProperty(wiring, property[0], {
      enumerable: true,
      value: property[1],
    });
  }

  objectDefineProperty(wiring, "createAgentWriter", {
    enumerable: true,
    value: function createAgentWriter(
      this: RegistryAdminPolicyAuthorityWiringV12,
      input: RegistryAgentCreateSharedVerticalFactoryInputV12,
    ): RegistryAgentCreateWriterV12 {
      if (!(reflectApply(weakSetHas, wiringPorts, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry authority wiring receiver");
      }
      const captured = captureFactoryDataRecord(input, [
        "configuredWriteRole", "openFreshClassifierRole", "openFreshDisclosureRole",
        "requestAcceptor", "serviceAcceptor",
      ], "shared Agent-create vertical input");
      return createRegistryAgentCreateVerticalWithAuthorityV12(
        exactDataRecord([
          ["configuredWriteRole", captured.configuredWriteRole],
          ["openFreshClassifierRole", captured.openFreshClassifierRole],
          ["openFreshDisclosureRole", captured.openFreshDisclosureRole],
          ["requestAcceptor", captured.requestAcceptor],
          ["serviceAcceptor", captured.serviceAcceptor],
          ["registryRequestRoot", ownedRoot],
        ]) as unknown as RegistryAgentCreateVerticalFactoryInputV12,
        authority,
      );
    },
  });

  objectDefineProperty(wiring, "createPolicyGrantWriter", {
    enumerable: true,
    value: function createPolicyGrantWriter(
      this: RegistryAdminPolicyAuthorityWiringV12,
      input: RegistryPolicyGrantSharedVerticalFactoryInputV12,
    ): RegistryPolicyGrantWriterV12 {
      if (!(reflectApply(weakSetHas, wiringPorts, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry authority wiring receiver");
      }
      const captured = captureFactoryDataRecord(input, [
        "configuredWriteRole", "openFreshClassifierRole", "openFreshDisclosureRole",
        "requestAcceptor", "serviceAcceptor",
      ], "shared policy-grant vertical input");
      return createRegistryPolicyGrantVerticalWithAuthorityV12(
        exactDataRecord([
          ["configuredWriteRole", captured.configuredWriteRole],
          ["openFreshClassifierRole", captured.openFreshClassifierRole],
          ["openFreshDisclosureRole", captured.openFreshDisclosureRole],
          ["requestAcceptor", captured.requestAcceptor],
          ["serviceAcceptor", captured.serviceAcceptor],
          ["registryRequestRoot", ownedRoot],
        ]) as unknown as RegistryPolicyGrantVerticalFactoryInputV12,
        authority,
      );
    },
  });
  reflectApply(weakSetAdd, wiringPorts, [wiring as object]);
  return objectFreeze(wiring);
}
