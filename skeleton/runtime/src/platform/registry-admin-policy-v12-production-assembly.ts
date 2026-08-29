import { isAbsolute } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { types as utilTypes } from "node:util";

import { createRegistryAgentCreateSqliteProviderV12 } from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import { createRegistryConversationPolicySqliteV12 } from "./registry-admin-policy-v12-conversation-policy-sqlite.ts";
import { createRegistryAdminPolicyV12LiveReaderSqlite } from "./registry-admin-policy-v12-live-reader-sqlite.ts";
import { createRegistryAdminPolicyLocalReopenSqliteV12 } from "./registry-admin-policy-v12-local-reopen-sqlite.ts";
import { createRegistryPolicyGrantSqliteProviderV12 } from "./registry-admin-policy-v12-policy-grants-sqlite.ts";
import {
  createRegistrySessionCreateSqliteWriterV12,
  type RegistrySessionCreateWriterV12,
} from "./registry-admin-policy-v12-session-create-sqlite.ts";
import { createRegistryStoredActorFactIntegritySqliteV12 } from "./registry-admin-policy-v12-stored-fact-integrity-sqlite.ts";
import {
  createRegistryAdminPolicyAuthorityWiringV12,
  RegistryWriterErrorV12,
  type RegistryAdminPolicyAuthorityWiringV12,
  type RegistryAdminPolicyLocalReopenPortV12,
  type RegistryAdminPolicyReaderV12,
  type RegistryAdminPolicyWriterV12,
  type RegistryAgentCreateWriterV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryConversationCreateResultV12,
  type RegistryCreateAgentInputV12,
  type RegistryCreateSessionInputV12,
  type RegistryCreateWebConversationInputV12,
  type RegistryPolicyChangeResultV12,
  type RegistryPolicyGrantWriterV12,
  type RegistryPreparedWriteResultV12,
  type RegistrySessionGenesisPortV12,
  type RegistrySessionGenesisRequestAcceptorV12,
  type RegistrySessionGenesisRequestIssuerV12,
  type RegistrySessionGenesisRequestV12,
  type RegistrySessionGenesisResultV12,
  type RegistrySetAgentAdminActionGrantInputV12,
  type RegistrySetConversationAgentMembershipInputV12,
  type RegistrySetInteractionActionGrantInputV12,
  type RegistrySetOrgAdminActionGrantInputV12,
  type RegistrySetWebConversationStatusInputV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryWriteHandleIssuerV12,
  type RegistryAgentCreateResultV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceContextV12,
} from "./registry-admin-policy-v12.ts";
import type { RegistryConversationPolicyWriterV12 } from "./registry-admin-policy-v12-conversation-policy-sqlite.ts";

export interface RegistryAdminPolicyConfiguredRolesFactoryInputV12 {
  readonly openConfiguredWriterConnection: () => unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshLiveReaderConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
}

interface RegistryAdminPolicyRLocalBindingV12 {
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
  readonly authorityWiring: RegistryAdminPolicyAuthorityWiringV12;
  readonly sessionGenesisRequestIssuer: RegistrySessionGenesisRequestIssuerV12;
  readonly sessionGenesisPort: RegistrySessionGenesisPortV12;
}

interface RegistryAdminPolicyLiveReaderBindingV12 {
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

interface RegistryAdminPolicyReopenBindingV12 {
  readonly registryRequestRoot: Uint8Array;
}

export interface RegistryAdminPolicyConfiguredWriteRoleV12 {
  bindRLocal(input: RegistryAdminPolicyRLocalBindingV12): RegistryAdminPolicyWriterV12;
}

export interface RegistryAdminPolicyFreshClassifierRoleFactoryV12 {}

export interface RegistryAdminPolicyFreshLiveReaderRoleFactoryV12 {
  bindLiveReader(input: RegistryAdminPolicyLiveReaderBindingV12): RegistryAdminPolicyReaderV12;
}

export interface RegistryAdminPolicyFreshReopenRoleFactoryV12 {
  bindReopen(input: RegistryAdminPolicyReopenBindingV12): RegistryAdminPolicyLocalReopenPortV12;
  bindStoredActorFactIntegrity(
    input: RegistryAdminPolicyReopenBindingV12,
  ): RegistryStoredActorFactIntegrityPortV12;
}

export interface RegistryAdminPolicyConfiguredRolesLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistryAdminPolicyConfiguredRolesV12 {
  readonly configuredWriteRole: RegistryAdminPolicyConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAdminPolicyFreshClassifierRoleFactoryV12;
  readonly openFreshLiveReaderRole: RegistryAdminPolicyFreshLiveReaderRoleFactoryV12;
  readonly openFreshReopenRole: RegistryAdminPolicyFreshReopenRoleFactoryV12;
  readonly lifetime: RegistryAdminPolicyConfiguredRolesLifetimeV12;
}

export interface RegistryAdminPolicyV12FactoryInput {
  readonly configuredWriteRole: RegistryAdminPolicyConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAdminPolicyFreshClassifierRoleFactoryV12;
  readonly openFreshLiveReaderRole: RegistryAdminPolicyFreshLiveReaderRoleFactoryV12;
  readonly openFreshReopenRole: RegistryAdminPolicyFreshReopenRoleFactoryV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

export type RegistryAdminPolicyV12CompletionInput = Readonly<{
  readonly sessionGenesisPort: RegistrySessionGenesisPortV12;
}>;

export interface RegistryAdminPolicyV12LocalOperations {
  readonly writer: RegistryAdminPolicyWriterV12;
  readonly reader: RegistryAdminPolicyReaderV12;
  readonly reopen: RegistryAdminPolicyLocalReopenPortV12;
}

export interface RegistryAdminPolicyV12Assembly {
  readonly publishAgentConfigurationIssuer: RegistryWriteHandleIssuerV12;
  readonly publishToolManifestIssuer: RegistryWriteHandleIssuerV12;
  readonly publishSkillVersionIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrity: RegistryActorFactIntegrityPortV12;
  readonly storedActorFactIntegrity: RegistryStoredActorFactIntegrityPortV12;
  readonly sessionGenesisRequestAcceptor: RegistrySessionGenesisRequestAcceptorV12;
  completeRLocal(input: RegistryAdminPolicyV12CompletionInput): RegistryAdminPolicyV12LocalOperations;
}

type ProviderState = "DORMANT" | "ACTIVATING" | "ACTIVE" | "CLOSING" | "DISCARDED";

type WriterTargets = Readonly<{
  readonly agent: RegistryAgentCreateWriterV12;
  readonly grants: RegistryPolicyGrantWriterV12;
  readonly conversation: RegistryConversationPolicyWriterV12;
  readonly session: RegistrySessionCreateWriterV12;
}>;

interface ProviderSource {
  state: ProviderState;
  readonly writerReservation: symbol;
  readonly openConfiguredWriterConnection: () => unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshLiveReaderConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
  binding: RegistryAdminPolicyRLocalBindingV12 | null;
  writerDatabase: DatabaseSync | null;
  writerTargets: WriterTargets | null;
  readerTarget: RegistryAdminPolicyReaderV12 | null;
  reopenTarget: RegistryAdminPolicyLocalReopenPortV12 | null;
  storedIntegrityTarget: RegistryStoredActorFactIntegrityPortV12 | null;
  writerFacade: RegistryAdminPolicyWriterV12 | null;
  readerFacade: RegistryAdminPolicyReaderV12 | null;
  reopenFacade: RegistryAdminPolicyLocalReopenPortV12 | null;
  storedIntegrityFacade: RegistryStoredActorFactIntegrityPortV12 | null;
  liveBinding: RegistryAdminPolicyLiveReaderBindingV12 | null;
  reopenBinding: RegistryAdminPolicyReopenBindingV12 | null;
  activationFailure: unknown | null;
  closeFailure: unknown | null;
}

const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTOR = Object.getOwnPropertyDescriptor;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTORS = Object.getOwnPropertyDescriptors;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const REFLECT_APPLY = Reflect.apply;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const UINT8_ARRAY_SET = Uint8Array.prototype.set;
const WEAK_MAP_HAS = WeakMap.prototype.has;
const WEAK_MAP_SET = WeakMap.prototype.set;
const DATABASE_LOCATION = DatabaseSync.prototype.location;
const DATABASE_CLOSE = DatabaseSync.prototype.close;
const DATABASE_SYNC_PROTOTYPE = DatabaseSync.prototype;
const TEXT_ENCODER = new TextEncoder();

const configuredRoleSources = new WeakMap<object, ProviderSource>();
const writerFacadeSources = new WeakMap<object, ProviderSource>();
const classifierRoleSources = new WeakMap<object, ProviderSource>();
const liveRoleSources = new WeakMap<object, ProviderSource>();
const reopenRoleSources = new WeakMap<object, ProviderSource>();
const lifetimeSources = new WeakMap<object, ProviderSource>();
const configuredWriterReservations = new WeakMap<object, symbol>();
let configuredWriterAdoptionCritical: symbol | null = null;

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = OBJECT_CREATE(null) as Result;
  for (const entry of entries) {
    OBJECT_DEFINE_PROPERTY(result, entry[0], {
      value: entry[1], enumerable: true, configurable: false, writable: false,
    });
  }
  return OBJECT_FREEZE(result);
}

function captureExact(
  value: unknown,
  keys: readonly string[],
  label: string,
): Record<string, unknown> {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    throw new TypeError(`${label} must be an exact data carrier`);
  }
  if (
    utilTypes.isProxy(value) || typeof value === "function" ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== null && OBJECT_GET_PROTOTYPE_OF(value) !== Object.prototype)
  ) throw new TypeError(`${label} must be a plain non-proxy data carrier`);
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const actual = REFLECT_OWN_KEYS(descriptors);
  if (actual.length !== keys.length || actual.some((key, index) => key !== keys[index])) {
    throw new TypeError(`${label} has an invalid property set or order`);
  }
  const result = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true) {
      throw new TypeError(`${label}.${key} must be an enumerable own data property`);
    }
    OBJECT_DEFINE_PROPERTY(result, key, { value: descriptor.value, enumerable: true });
  }
  return OBJECT_FREEZE(result);
}

function captureOwnMethod(value: unknown, name: string, label: string): Function {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    throw new TypeError(`${label} is invalid`);
  }
  if (utilTypes.isProxy(value)) throw new TypeError(`${label} must not be a proxy`);
  const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, name);
  if (
    descriptor === undefined || !("value" in descriptor) ||
    typeof descriptor.value !== "function" || descriptor.enumerable !== true
  ) {
    throw new TypeError(`${label}.${name} must be an enumerable own data method`);
  }
  return descriptor.value;
}

function captureOpener(value: unknown, name: string): () => unknown {
  if (typeof value !== "function" || utilTypes.isProxy(value)) {
    throw new TypeError(`${name} must be a non-proxy function`);
  }
  return value as () => unknown;
}

function requireExactRoot(value: unknown): Uint8Array {
  if (
    !(value instanceof Uint8Array) || OBJECT_GET_PROTOTYPE_OF(value) !== Uint8Array.prototype ||
    value.byteOffset !== 0 || value.byteLength !== 32 || value.buffer.byteLength !== 32 ||
    (typeof SharedArrayBuffer !== "undefined" && value.buffer instanceof SharedArrayBuffer) ||
    (value.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    throw new TypeError("registryRequestRoot must be an exact private 32-byte Uint8Array");
  }
  return value;
}

function copyRoot(value: unknown): Uint8Array {
  const root = requireExactRoot(value);
  try {
    const copy = new Uint8Array(32);
    REFLECT_APPLY(UINT8_ARRAY_SET, copy, [root]);
    return copy;
  } catch {
    throw new TypeError("registryRequestRoot is detached");
  }
}

function copyExact32(value: unknown, label: string): Uint8Array {
  if (
    !(value instanceof Uint8Array) || OBJECT_GET_PROTOTYPE_OF(value) !== Uint8Array.prototype ||
    value.byteOffset !== 0 || value.byteLength !== 32 || value.buffer.byteLength !== 32 ||
    (typeof SharedArrayBuffer !== "undefined" && value.buffer instanceof SharedArrayBuffer) ||
    (value.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) throw new TypeError(`${label} must be an exact 32-byte Uint8Array`);
  const result = new Uint8Array(32);
  try { REFLECT_APPLY(UINT8_ARRAY_SET, result, [value]); }
  catch { throw new TypeError(`${label} is detached`); }
  return result;
}

function createSessionGenesisCapabilityPair(): Readonly<{
  readonly issuer: RegistrySessionGenesisRequestIssuerV12;
  readonly acceptor: RegistrySessionGenesisRequestAcceptorV12;
}> {
  const records = new WeakMap<object, RegistrySessionGenesisRequestV12>();
  const consumed = new WeakSet<object>();
  const issuerBrand = new WeakSet<object>();
  const acceptorBrand = new WeakSet<object>();
  const issuer = OBJECT_CREATE(null) as RegistrySessionGenesisRequestIssuerV12;
  const acceptor = OBJECT_CREATE(null) as RegistrySessionGenesisRequestAcceptorV12;
  OBJECT_DEFINE_PROPERTY(issuer, "issue", {
    enumerable: true,
    value: function issue(
      this: RegistrySessionGenesisRequestIssuerV12,
      input: RegistrySessionGenesisRequestV12,
    ): unknown {
      if (!issuerBrand.has(this as object)) {
        throw new TypeError("invalid Session genesis request issuer receiver");
      }
      const captured = captureExact(input, [
        "request", "operation", "orgId", "agentId", "sessionId", "applicationId",
        "installationId", "conversationId", "title", "configVersion",
        "configurationDigest", "resolvedBundleDigest", "servicePrincipalId",
        "matchedSubjectKind", "matchedSubjectIssuer", "matchedSubjectId",
        "authorizationRevision", "conversationRevision", "conversationAgentRevision",
        "interactionGrantRevision", "registryRequestVerifier",
      ], "authorized Session genesis request");
      const request = captured.request as RegistryAuthenticatedRequestContextV12;
      const operation = captured.operation as RegistryVerifiedWriteHandleComparisonV12;
      if (
        (typeof request !== "object" || request === null) ||
        (typeof operation !== "object" || operation === null) ||
        captured.orgId !== request.orgId || captured.applicationId !== request.applicationId ||
        captured.installationId !== request.installationId || operation.orgId !== request.orgId ||
        operation.applicationId !== request.applicationId ||
        operation.installationId !== request.installationId ||
        operation.authSessionId !== request.authSessionId || operation.actorId !== request.actorId ||
        operation.action !== "SESSION_CREATE" || operation.factKind !== "SESSION_BINDING" ||
        operation.conversationId !== captured.conversationId ||
        operation.agentId !== captured.agentId || operation.sessionId !== captured.sessionId
      ) throw new RegistryWriterErrorV12("INVALID_INPUT", "Session genesis request scope is not exact");
      const record = exactRecord([
        ["request", request], ["operation", operation], ["orgId", captured.orgId],
        ["agentId", captured.agentId], ["sessionId", captured.sessionId],
        ["applicationId", captured.applicationId], ["installationId", captured.installationId],
        ["conversationId", captured.conversationId], ["title", captured.title],
        ["configVersion", captured.configVersion],
        ["configurationDigest", copyExact32(captured.configurationDigest, "configurationDigest")],
        ["resolvedBundleDigest", copyExact32(captured.resolvedBundleDigest, "resolvedBundleDigest")],
        ["servicePrincipalId", captured.servicePrincipalId],
        ["matchedSubjectKind", captured.matchedSubjectKind],
        ["matchedSubjectIssuer", captured.matchedSubjectIssuer],
        ["matchedSubjectId", captured.matchedSubjectId],
        ["authorizationRevision", captured.authorizationRevision],
        ["conversationRevision", captured.conversationRevision],
        ["conversationAgentRevision", captured.conversationAgentRevision],
        ["interactionGrantRevision", captured.interactionGrantRevision],
        ["registryRequestVerifier", copyExact32(captured.registryRequestVerifier, "registryRequestVerifier")],
      ]) as unknown as RegistrySessionGenesisRequestV12;
      const capability = OBJECT_FREEZE(OBJECT_CREATE(null) as object);
      records.set(capability, record);
      return capability;
    },
  });
  OBJECT_DEFINE_PROPERTY(acceptor, "accept", {
    enumerable: true,
    value: function accept(
      this: RegistrySessionGenesisRequestAcceptorV12,
      value: unknown,
    ): RegistrySessionGenesisRequestV12 {
      if (!acceptorBrand.has(this as object)) {
        throw new TypeError("invalid Session genesis request acceptor receiver");
      }
      if ((typeof value !== "object" && typeof value !== "function") || value === null) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "Session genesis capability is invalid");
      }
      const capability = value as object;
      const record = records.get(capability);
      if (record === undefined || consumed.has(capability)) {
        throw new RegistryWriterErrorV12(
          "INVALID_INPUT",
          "Session genesis capability is invalid or already consumed",
        );
      }
      consumed.add(capability);
      return record;
    },
  });
  issuerBrand.add(issuer as object);
  acceptorBrand.add(acceptor as object);
  return OBJECT_FREEZE({
    issuer: OBJECT_FREEZE(issuer),
    acceptor: OBJECT_FREEZE(acceptor),
  });
}

function requireSource(map: WeakMap<object, ProviderSource>, value: unknown, label: string): ProviderSource {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    throw new TypeError(`${label} is not a genuine configured role`);
  }
  const source = map.get(value as object);
  if (source === undefined) throw new TypeError(`${label} is not a genuine configured role`);
  return source;
}

function requireActiveTargets(source: ProviderSource): WriterTargets {
  if (source.state !== "ACTIVE" || source.writerTargets === null) {
    throw new TypeError("Registry configured writer is not active");
  }
  return source.writerTargets;
}

function delegateMethod(
  facade: object,
  brand: WeakSet<object>,
  name: keyof RegistryAdminPolicyWriterV12,
  owner: keyof WriterTargets,
): Function {
  return function delegated(this: RegistryAdminPolicyWriterV12, ...args: unknown[]): unknown {
    if (!brand.has(this as object)) throw new TypeError("invalid Registry writer receiver");
    const source = writerFacadeSources.get(facade);
    if (source === undefined) throw new TypeError("invalid Registry writer capability");
    const target = requireActiveTargets(source)[owner] as unknown as object;
    const method = captureOwnMethod(target, name, `Registry ${owner} writer`);
    return REFLECT_APPLY(method, target, args);
  };
}

const WRITER_METHODS = OBJECT_FREEZE([
  ["prepareCreateAgent", "agent"], ["commitCreateAgent", "agent"],
  ["prepareSetOrgAdminActionGrant", "grants"], ["commitSetOrgAdminActionGrant", "grants"],
  ["prepareSetAgentAdminActionGrant", "grants"], ["commitSetAgentAdminActionGrant", "grants"],
  ["prepareCreateWebConversation", "conversation"], ["commitCreateWebConversation", "conversation"],
  ["prepareSetWebConversationStatus", "conversation"], ["commitSetWebConversationStatus", "conversation"],
  ["prepareSetConversationAgentMembership", "conversation"], ["commitSetConversationAgentMembership", "conversation"],
  ["prepareSetInteractionActionGrant", "conversation"], ["commitSetInteractionActionGrant", "conversation"],
  ["prepareCreateSession", "session"], ["commitCreateSession", "session"],
] as const);

function createLazyWriter(source: ProviderSource): RegistryAdminPolicyWriterV12 {
  const writer = OBJECT_CREATE(null) as RegistryAdminPolicyWriterV12;
  const brand = new WeakSet<object>();
  writerFacadeSources.set(writer as object, source);
  for (const [name, owner] of WRITER_METHODS) {
    OBJECT_DEFINE_PROPERTY(writer, name, {
      enumerable: true,
      value: delegateMethod(writer as object, brand, name, owner),
    });
  }
  brand.add(writer as object);
  return OBJECT_FREEZE(writer);
}

const READER_METHODS = OBJECT_FREEZE([
  "listAdminAgentsPage", "readAdminAgentBootstrap", "listSelectableAgentsPage",
  "listSessionsPage", "openSession", "authorizeSessionMessage",
] as const);

function createLazyReader(source: ProviderSource): RegistryAdminPolicyReaderV12 {
  const reader = OBJECT_CREATE(null) as RegistryAdminPolicyReaderV12;
  const brand = new WeakSet<object>();
  for (const name of READER_METHODS) {
    OBJECT_DEFINE_PROPERTY(reader, name, {
      enumerable: true,
      value: function delegatedReader(this: RegistryAdminPolicyReaderV12, ...args: unknown[]): unknown {
        if (!brand.has(this as object)) throw new TypeError("invalid Registry reader receiver");
        if (source.state !== "ACTIVE" || source.readerTarget === null) {
          throw new TypeError("Registry configured reader is not active");
        }
        const method = captureOwnMethod(source.readerTarget, name, "Registry live reader");
        return REFLECT_APPLY(method, source.readerTarget, args);
      },
    });
  }
  brand.add(reader as object);
  return OBJECT_FREEZE(reader);
}

function createLazyReopen(source: ProviderSource): RegistryAdminPolicyLocalReopenPortV12 {
  const reopen = OBJECT_CREATE(null) as RegistryAdminPolicyLocalReopenPortV12;
  const brand = new WeakSet<object>();
  OBJECT_DEFINE_PROPERTY(reopen, "assertAllRegistryAdminPolicyFactsExact", {
    enumerable: true,
    value: function assertAllRegistryAdminPolicyFactsExact(
      this: RegistryAdminPolicyLocalReopenPortV12,
    ): void {
      if (!brand.has(this as object)) throw new TypeError("invalid Registry reopen receiver");
      if (source.state === "ACTIVATING" || source.state === "CLOSING") {
        throw new TypeError("Registry configured roles are transitioning");
      }
      if (source.state === "DISCARDED" || source.reopenTarget === null) {
        throw new TypeError("Registry configured reopen role is discarded");
      }
      const method = captureOwnMethod(
        source.reopenTarget,
        "assertAllRegistryAdminPolicyFactsExact",
        "Registry local reopen",
      );
      REFLECT_APPLY(method, source.reopenTarget, []);
    },
  });
  brand.add(reopen as object);
  return OBJECT_FREEZE(reopen);
}

function createLazyStoredIntegrity(source: ProviderSource): RegistryStoredActorFactIntegrityPortV12 {
  const facade = OBJECT_CREATE(null) as RegistryStoredActorFactIntegrityPortV12;
  const brand = new WeakSet<object>();
  for (const name of [
    "assertStoredAssetPublication", "assertStoredConfigurationPublication",
  ] as const) {
    OBJECT_DEFINE_PROPERTY(facade, name, {
      enumerable: true,
      value: function delegatedStoredIntegrity(
        this: RegistryStoredActorFactIntegrityPortV12,
        value: unknown,
      ): void {
        if (!brand.has(this as object)) throw new TypeError("invalid stored-fact integrity receiver");
        if (source.state === "ACTIVATING" || source.state === "CLOSING") {
          throw new TypeError("Registry configured roles are transitioning");
        }
        if (source.state === "DISCARDED" || source.storedIntegrityTarget === null) {
          throw new TypeError("Registry stored-fact integrity role is discarded");
        }
        const method = captureOwnMethod(source.storedIntegrityTarget, name, "stored-fact integrity");
        REFLECT_APPLY(method, source.storedIntegrityTarget, [value]);
      },
    });
  }
  brand.add(facade as object);
  return OBJECT_FREEZE(facade);
}

function openAndReserveConfiguredDatabase(source: ProviderSource): DatabaseSync {
  const reservation = source.writerReservation;
  if (configuredWriterAdoptionCritical !== null) {
    throw new TypeError("configured Registry writer adoption is reentrant");
  }
  configuredWriterAdoptionCritical = reservation;
  try {
    const value = REFLECT_APPLY(source.openConfiguredWriterConnection, undefined, []);
    if ((typeof value !== "object" && typeof value !== "function") || value === null) {
      throw new TypeError("configured Registry writer opener returned an invalid database");
    }
    const target = value as object;
    if (REFLECT_APPLY(WEAK_MAP_HAS, configuredWriterReservations, [target]) as boolean) {
      throw new TypeError("configured Registry writer opener returned a reused database");
    }
    REFLECT_APPLY(WEAK_MAP_SET, configuredWriterReservations, [target, reservation]);
    if (
      typeof value === "function" || utilTypes.isProxy(value) ||
      OBJECT_GET_PROTOTYPE_OF(value) !== DATABASE_SYNC_PROTOTYPE ||
      !(value instanceof DatabaseSync)
    ) {
      throw new TypeError("configured Registry writer opener returned an invalid database");
    }
    return value;
  } finally {
    configuredWriterAdoptionCritical = null;
  }
}

function validateConfiguredDatabase(database: DatabaseSync): void {
  if (
    !database.isOpen || database.isTransaction
  ) {
    throw new TypeError("configured Registry writer opener returned an invalid database");
  }
  const location = REFLECT_APPLY(DATABASE_LOCATION, database, ["main"]);
  if (
    typeof location !== "string" || location.length === 0 || location === ":memory:" ||
    !isAbsolute(location) || location.includes("\0") || TEXT_ENCODER.encode(location).byteLength > 4_096
  ) {
    throw new TypeError("configured Registry writer must own a bounded absolute disk database");
  }
}

function activate(source: ProviderSource): void {
  if (source.state === "DISCARDED" && source.activationFailure !== null) {
    throw source.activationFailure;
  }
  if (source.state !== "DORMANT" || source.binding === null) {
    throw new TypeError("Registry configured roles are not completely bound");
  }
  if (
    source.liveBinding === null || source.reopenBinding === null ||
    source.storedIntegrityTarget === null
  ) {
    throw new TypeError("Registry live/reopen roles are not completely bound");
  }
  source.state = "ACTIVATING";
  let database: DatabaseSync | null = null;
  try {
    database = openAndReserveConfiguredDatabase(source);
    validateConfiguredDatabase(database);
    const agentProvider = createRegistryAgentCreateSqliteProviderV12({
      configuredWriteDatabase: database,
      openFreshClassifierConnection: source.openFreshClassifierConnection,
      openFreshDisclosureConnection: source.openFreshLiveReaderConnection,
    });
    const grantProvider = createRegistryPolicyGrantSqliteProviderV12({
      configuredWriteDatabase: database,
      openFreshClassifierConnection: source.openFreshClassifierConnection,
      openFreshDisclosureConnection: source.openFreshLiveReaderConnection,
    });
    const binding = source.binding;
    const agent = binding.authorityWiring.createAgentWriter(exactRecord([
      ["configuredWriteRole", agentProvider.configuredWriteRole],
      ["openFreshClassifierRole", agentProvider.openFreshClassifierRole],
      ["openFreshDisclosureRole", agentProvider.openFreshDisclosureRole],
      ["requestAcceptor", binding.requestAcceptor],
      ["serviceAcceptor", binding.serviceAcceptor],
    ]));
    const grants = binding.authorityWiring.createPolicyGrantWriter(exactRecord([
      ["configuredWriteRole", grantProvider.configuredWriteRole],
      ["openFreshClassifierRole", grantProvider.openFreshClassifierRole],
      ["openFreshDisclosureRole", grantProvider.openFreshDisclosureRole],
      ["requestAcceptor", binding.requestAcceptor],
      ["serviceAcceptor", binding.serviceAcceptor],
    ]));
    const conversation = createRegistryConversationPolicySqliteV12(exactRecord([
      ["configuredWriterConnection", database],
      ["openFreshClassifierConnection", source.openFreshClassifierConnection],
      ["requestContextAcceptor", binding.requestAcceptor],
      ["serviceContextAcceptor", binding.serviceAcceptor],
      ["createConversationIssuer", binding.authorityWiring.createConversationIssuer],
      ["setConversationStatusIssuer", binding.authorityWiring.setConversationStatusIssuer],
      ["setConversationAgentIssuer", binding.authorityWiring.setConversationAgentIssuer],
      ["setInteractionGrantIssuer", binding.authorityWiring.setInteractionGrantIssuer],
      ["writeHandleAcceptor", binding.authorityWiring.writeHandleAcceptor],
      ["actorFactIntegrityPort", binding.authorityWiring.actorFactIntegrity],
    ]));
    const session = createRegistrySessionCreateSqliteWriterV12(exactRecord([
      ["openFreshClassifierConnection", source.openFreshClassifierConnection],
      ["requestAcceptor", binding.requestAcceptor],
      ["serviceAcceptor", binding.serviceAcceptor],
      ["sessionCreateHandleAuthority", binding.authorityWiring.sessionCreateHandleAuthority],
      ["sessionGenesisRequestIssuer", binding.sessionGenesisRequestIssuer],
      ["sessionGenesisPort", binding.sessionGenesisPort],
    ]));
    source.writerDatabase = database;
    source.writerTargets = OBJECT_FREEZE({ agent, grants, conversation, session });
    source.state = "ACTIVE";
  } catch (error) {
    let terminalError = error;
    if (database !== null && database.isOpen) {
      try { REFLECT_APPLY(DATABASE_CLOSE, database, []); }
      catch (closeError) {
        source.closeFailure = closeError;
        terminalError = new AggregateError(
          [error, closeError],
          "Registry activation and cleanup both failed",
        );
      }
    }
    source.writerDatabase = null;
    source.writerTargets = null;
    source.readerTarget = null;
    source.reopenTarget = null;
    source.storedIntegrityTarget = null;
    source.state = "DISCARDED";
    source.activationFailure = terminalError;
    throw terminalError;
  }
}

function closeSource(source: ProviderSource): void {
  if (source.state === "DISCARDED") {
    if (source.closeFailure !== null) throw source.closeFailure;
    return;
  }
  if (source.state === "ACTIVATING") throw new TypeError("Registry configured roles are activating");
  if (source.state === "CLOSING") throw new TypeError("Registry configured roles are closing");
  source.state = "CLOSING";
  const database = source.writerDatabase;
  source.writerTargets = null;
  source.readerTarget = null;
  source.reopenTarget = null;
  source.storedIntegrityTarget = null;
  source.writerDatabase = null;
  try {
    if (database !== null && database.isOpen) REFLECT_APPLY(DATABASE_CLOSE, database, []);
    source.state = "DISCARDED";
  } catch (error) {
    source.closeFailure = error;
    source.state = "DISCARDED";
    throw error;
  }
}

/**
 * Mints the four R database-role capabilities without invoking any opener.
 * The configured writer is opened exactly once by the owner lifetime after the
 * trusted assembly has performed its one-shot binding.
 */
export function createRegistryAdminPolicyConfiguredRolesV12(
  input: RegistryAdminPolicyConfiguredRolesFactoryInputV12,
): RegistryAdminPolicyConfiguredRolesV12 {
  const captured = captureExact(input, [
    "openConfiguredWriterConnection", "openFreshClassifierConnection",
    "openFreshLiveReaderConnection", "openFreshReopenConnection",
  ], "Registry configured-role provider input");
  const source: ProviderSource = {
    state: "DORMANT",
    writerReservation: Symbol("Registry configured writer reservation"),
    openConfiguredWriterConnection: captureOpener(
      captured.openConfiguredWriterConnection, "openConfiguredWriterConnection",
    ),
    openFreshClassifierConnection: captureOpener(
      captured.openFreshClassifierConnection, "openFreshClassifierConnection",
    ),
    openFreshLiveReaderConnection: captureOpener(
      captured.openFreshLiveReaderConnection, "openFreshLiveReaderConnection",
    ),
    openFreshReopenConnection: captureOpener(
      captured.openFreshReopenConnection, "openFreshReopenConnection",
    ),
    binding: null, writerDatabase: null, writerTargets: null,
    readerTarget: null, reopenTarget: null, storedIntegrityTarget: null,
    writerFacade: null, readerFacade: null, reopenFacade: null,
    storedIntegrityFacade: null, liveBinding: null, reopenBinding: null,
    activationFailure: null, closeFailure: null,
  };

  const configuredWriteRole = OBJECT_CREATE(null) as RegistryAdminPolicyConfiguredWriteRoleV12;
  OBJECT_DEFINE_PROPERTY(configuredWriteRole, "bindRLocal", {
    enumerable: true,
    value: function bindRLocal(
      this: RegistryAdminPolicyConfiguredWriteRoleV12,
      value: RegistryAdminPolicyRLocalBindingV12,
    ): RegistryAdminPolicyWriterV12 {
      if (requireSource(configuredRoleSources, this, "configuredWriteRole") !== source) {
        throw new TypeError("configuredWriteRole belongs to another provider");
      }
      if (source.state !== "DORMANT" || source.binding !== null) {
        throw new TypeError("Registry configured writer may be bound exactly once while dormant");
      }
      const binding = captureExact(value, [
        "requestAcceptor", "serviceAcceptor", "registryRequestRoot", "authorityWiring",
        "sessionGenesisRequestIssuer", "sessionGenesisPort",
      ], "Registry R-local binding") as unknown as RegistryAdminPolicyRLocalBindingV12;
      captureOwnMethod(binding.requestAcceptor, "accept", "requestAcceptor");
      captureOwnMethod(binding.serviceAcceptor, "accept", "serviceAcceptor");
      captureOwnMethod(binding.sessionGenesisRequestIssuer, "issue", "sessionGenesisRequestIssuer");
      captureOwnMethod(binding.sessionGenesisPort, "createSessionGenesis", "sessionGenesisPort");
      requireExactRoot(binding.registryRequestRoot);
      source.binding = binding;
      source.writerFacade = createLazyWriter(source);
      return source.writerFacade;
    },
  });
  configuredRoleSources.set(configuredWriteRole as object, source);

  const classifierRole = OBJECT_FREEZE(OBJECT_CREATE(null)) as RegistryAdminPolicyFreshClassifierRoleFactoryV12;
  classifierRoleSources.set(classifierRole as object, source);

  const liveRole = OBJECT_CREATE(null) as RegistryAdminPolicyFreshLiveReaderRoleFactoryV12;
  OBJECT_DEFINE_PROPERTY(liveRole, "bindLiveReader", {
    enumerable: true,
    value: function bindLiveReader(
      this: RegistryAdminPolicyFreshLiveReaderRoleFactoryV12,
      value: RegistryAdminPolicyLiveReaderBindingV12,
    ): RegistryAdminPolicyReaderV12 {
      if (requireSource(liveRoleSources, this, "openFreshLiveReaderRole") !== source) {
        throw new TypeError("live-reader role belongs to another provider");
      }
      if (source.state !== "DORMANT") throw new TypeError("live-reader role is not dormant");
      if (source.liveBinding !== null) throw new TypeError("live-reader role may be bound once");
      const binding = captureExact(value, ["requestAcceptor", "registryRequestRoot"],
        "Registry live-reader binding") as unknown as RegistryAdminPolicyLiveReaderBindingV12;
      captureOwnMethod(binding.requestAcceptor, "accept", "requestAcceptor");
      requireExactRoot(binding.registryRequestRoot);
      source.liveBinding = binding;
      source.readerTarget = createRegistryAdminPolicyV12LiveReaderSqlite(exactRecord([
        ["openFreshLiveReaderConnection", source.openFreshLiveReaderConnection],
        ["requestAcceptor", binding.requestAcceptor],
        ["registryRequestRoot", binding.registryRequestRoot],
      ]));
      source.readerFacade = createLazyReader(source);
      return source.readerFacade;
    },
  });
  liveRoleSources.set(liveRole as object, source);

  const reopenRole = OBJECT_CREATE(null) as RegistryAdminPolicyFreshReopenRoleFactoryV12;
  OBJECT_DEFINE_PROPERTY(reopenRole, "bindReopen", {
    enumerable: true,
    value: function bindReopen(
      this: RegistryAdminPolicyFreshReopenRoleFactoryV12,
      value: RegistryAdminPolicyReopenBindingV12,
    ): RegistryAdminPolicyLocalReopenPortV12 {
      if (requireSource(reopenRoleSources, this, "openFreshReopenRole") !== source) {
        throw new TypeError("reopen role belongs to another provider");
      }
      if (source.state !== "DORMANT") throw new TypeError("reopen role is not dormant");
      if (source.reopenBinding !== null) throw new TypeError("reopen role may be bound once");
      const binding = captureExact(value, ["registryRequestRoot"],
        "Registry reopen binding") as unknown as RegistryAdminPolicyReopenBindingV12;
      requireExactRoot(binding.registryRequestRoot);
      source.reopenBinding = binding;
      source.reopenTarget = createRegistryAdminPolicyLocalReopenSqliteV12(exactRecord([
        ["openFreshExistingOnlyConnection", source.openFreshReopenConnection],
        ["registryRequestRoot", binding.registryRequestRoot],
      ]));
      source.reopenFacade = createLazyReopen(source);
      return source.reopenFacade;
    },
  });
  OBJECT_DEFINE_PROPERTY(reopenRole, "bindStoredActorFactIntegrity", {
    enumerable: true,
    value: function bindStoredActorFactIntegrity(
      this: RegistryAdminPolicyFreshReopenRoleFactoryV12,
      value: RegistryAdminPolicyReopenBindingV12,
    ): RegistryStoredActorFactIntegrityPortV12 {
      if (requireSource(reopenRoleSources, this, "openFreshReopenRole") !== source) {
        throw new TypeError("reopen role belongs to another provider");
      }
      if (source.state !== "DORMANT") throw new TypeError("stored-fact role is not dormant");
      if (source.storedIntegrityTarget !== null) {
        throw new TypeError("stored-fact integrity role may be bound once");
      }
      const binding = captureExact(value, ["registryRequestRoot"],
        "Registry stored-fact binding") as unknown as RegistryAdminPolicyReopenBindingV12;
      source.storedIntegrityTarget = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
        ["openFreshExistingOnlyConnection", source.openFreshReopenConnection],
        ["registryRequestRoot", binding.registryRequestRoot],
      ]));
      source.storedIntegrityFacade = createLazyStoredIntegrity(source);
      return source.storedIntegrityFacade;
    },
  });
  reopenRoleSources.set(reopenRole as object, source);

  const lifetime = OBJECT_CREATE(null) as RegistryAdminPolicyConfiguredRolesLifetimeV12;
  OBJECT_DEFINE_PROPERTY(lifetime, "activateConfiguredWriter", {
    enumerable: true,
    value: function activateConfiguredWriter(
      this: RegistryAdminPolicyConfiguredRolesLifetimeV12,
    ): void {
      if (requireSource(lifetimeSources, this, "configured roles lifetime") !== source) {
        throw new TypeError("lifetime belongs to another provider");
      }
      activate(source);
    },
  });
  OBJECT_DEFINE_PROPERTY(lifetime, "close", {
    enumerable: true,
    value: function close(this: RegistryAdminPolicyConfiguredRolesLifetimeV12): void {
      if (requireSource(lifetimeSources, this, "configured roles lifetime") !== source) {
        throw new TypeError("lifetime belongs to another provider");
      }
      closeSource(source);
    },
  });
  lifetimeSources.set(lifetime as object, source);

  OBJECT_FREEZE(configuredWriteRole);
  OBJECT_FREEZE(liveRole);
  OBJECT_FREEZE(reopenRole);
  OBJECT_FREEZE(lifetime);
  return exactRecord([
    ["configuredWriteRole", configuredWriteRole],
    ["openFreshClassifierRole", classifierRole],
    ["openFreshLiveReaderRole", liveRole],
    ["openFreshReopenRole", reopenRole],
    ["lifetime", lifetime],
  ]);
}

/**
 * Statically composes one R authority and its four provider-minted database
 * roles. The construction-only wiring and the eight retained route issuers do
 * not escape; only the three cross-owner publication issuers are published.
 */
export function createRegistryAdminPolicyV12Assembly(
  input: RegistryAdminPolicyV12FactoryInput,
): RegistryAdminPolicyV12Assembly {
  const captured = captureExact(input, [
    "configuredWriteRole", "openFreshClassifierRole", "openFreshLiveReaderRole",
    "openFreshReopenRole", "requestAcceptor", "serviceAcceptor", "registryRequestRoot",
  ], "Registry production assembly input");
  const configuredWriteRole = captured.configuredWriteRole as RegistryAdminPolicyConfiguredWriteRoleV12;
  const classifierRole = captured.openFreshClassifierRole as RegistryAdminPolicyFreshClassifierRoleFactoryV12;
  const liveRole = captured.openFreshLiveReaderRole as RegistryAdminPolicyFreshLiveReaderRoleFactoryV12;
  const reopenRole = captured.openFreshReopenRole as RegistryAdminPolicyFreshReopenRoleFactoryV12;
  const configuredSource = requireSource(
    configuredRoleSources, configuredWriteRole, "configuredWriteRole",
  );
  if (
    requireSource(classifierRoleSources, classifierRole, "openFreshClassifierRole") !== configuredSource ||
    requireSource(liveRoleSources, liveRole, "openFreshLiveReaderRole") !== configuredSource ||
    requireSource(reopenRoleSources, reopenRole, "openFreshReopenRole") !== configuredSource
  ) throw new TypeError("Registry database roles must come from one configured-role provider");
  if (configuredSource.state !== "DORMANT") {
    throw new TypeError("Registry database roles must be dormant at assembly construction");
  }
  const requestAcceptor = captured.requestAcceptor as RegistryAuthenticatedRequestAcceptorV12;
  const serviceAcceptor = captured.serviceAcceptor as RegistryAuthenticatedServiceAcceptorV12;
  captureOwnMethod(requestAcceptor, "accept", "requestAcceptor");
  captureOwnMethod(serviceAcceptor, "accept", "serviceAcceptor");
  const root = copyRoot(captured.registryRequestRoot);
  const wiring = createRegistryAdminPolicyAuthorityWiringV12(root);
  const sessionGenesis = createSessionGenesisCapabilityPair();
  const bindLiveReader = captureOwnMethod(liveRole, "bindLiveReader", "openFreshLiveReaderRole");
  const reader = REFLECT_APPLY(bindLiveReader, liveRole, [exactRecord([
    ["requestAcceptor", requestAcceptor], ["registryRequestRoot", root],
  ])]) as RegistryAdminPolicyReaderV12;
  const bindReopen = captureOwnMethod(reopenRole, "bindReopen", "openFreshReopenRole");
  const reopen = REFLECT_APPLY(bindReopen, reopenRole, [exactRecord([
    ["registryRequestRoot", root],
  ])]) as RegistryAdminPolicyLocalReopenPortV12;
  const bindStored = captureOwnMethod(
    reopenRole, "bindStoredActorFactIntegrity", "openFreshReopenRole",
  );
  const storedActorFactIntegrity = REFLECT_APPLY(bindStored, reopenRole, [exactRecord([
    ["registryRequestRoot", root],
  ])]) as RegistryStoredActorFactIntegrityPortV12;

  const assembly = OBJECT_CREATE(null) as RegistryAdminPolicyV12Assembly;
  const brand = new WeakSet<object>();
  let completed = false;
  const published: readonly (readonly [string, unknown])[] = [
    ["publishAgentConfigurationIssuer", wiring.publishAgentConfigurationIssuer],
    ["publishToolManifestIssuer", wiring.publishToolManifestIssuer],
    ["publishSkillVersionIssuer", wiring.publishSkillVersionIssuer],
    ["writeHandleAcceptor", wiring.writeHandleAcceptor],
    ["actorFactIntegrity", wiring.actorFactIntegrity],
    ["storedActorFactIntegrity", storedActorFactIntegrity],
    ["sessionGenesisRequestAcceptor", sessionGenesis.acceptor],
  ];
  for (const [name, value] of published) {
    OBJECT_DEFINE_PROPERTY(assembly, name, { enumerable: true, value });
  }
  OBJECT_DEFINE_PROPERTY(assembly, "completeRLocal", {
    enumerable: true,
    value: function completeRLocal(
      this: RegistryAdminPolicyV12Assembly,
      value: RegistryAdminPolicyV12CompletionInput,
    ): RegistryAdminPolicyV12LocalOperations {
      if (!brand.has(this as object)) throw new TypeError("invalid Registry assembly receiver");
      if (completed) throw new TypeError("Registry R-local assembly may be completed exactly once");
      const completion = captureExact(value, ["sessionGenesisPort"],
        "Registry R-local completion input");
      const sessionGenesisPort = completion.sessionGenesisPort as RegistrySessionGenesisPortV12;
      captureOwnMethod(sessionGenesisPort, "createSessionGenesis", "sessionGenesisPort");
      completed = true;
      const bindRLocal = captureOwnMethod(
        configuredWriteRole, "bindRLocal", "configuredWriteRole",
      );
      const writer = REFLECT_APPLY(bindRLocal, configuredWriteRole, [exactRecord([
        ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
        ["registryRequestRoot", root], ["authorityWiring", wiring],
        ["sessionGenesisRequestIssuer", sessionGenesis.issuer],
        ["sessionGenesisPort", sessionGenesisPort],
      ])]) as RegistryAdminPolicyWriterV12;
      return exactRecord([
        ["writer", writer], ["reader", reader], ["reopen", reopen],
      ]);
    },
  });
  brand.add(assembly as object);
  return OBJECT_FREEZE(assembly);
}
