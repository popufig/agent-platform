/**
 * Disposable current-v12 Web message composition.
 *
 * This service deliberately joins three already-narrow authorities:
 *
 * - the current Registry reader re-authorizes SESSION_MESSAGE;
 * - the separate model-only preview kernel owns handles, Turn admission, and
 *   the authoritative Transcript;
 * - the injected model runner receives only a frozen prompt and text history.
 *
 * It is a developer-preview sidecar. It does not add Registry schema, Fleet,
 * Tool, Skill, Sandbox, Workspace, credential, or external-effect authority.
 */
import { randomBytes } from "node:crypto";
import {
  closeSync,
  constants as fsConstants,
  fchmodSync,
  lstatSync,
  openSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";

import {
  initializeRegistryModelOnlyMessagePreviewV12,
  openRegistryModelOnlyMessagePreviewV12,
  RegistryModelOnlyMessagePreviewV12Error,
  type RegistryAcceptedModelOnlyTurnV12,
  type RegistryModelOnlyInvocationV12,
  type RegistryModelOnlyMessageAuthorizationInputV12,
  type RegistryModelOnlyMessageAuthorizationPortV12,
  type RegistryModelOnlyMessagePreviewKernelV12,
  type RegistryModelOnlyMessageScopeV12,
  type RegistryModelOnlyTranscriptMessageV12,
  type RegistryModelOnlyModelPortV12,
} from "./platform/registry-model-only-message-preview-v12.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntime,
} from "./platform/registry-admin-policy-v12-production-runtime.ts";
import {
  RegistryWriterErrorV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistrySessionMessageAuthorizationV12,
} from "./platform/registry-admin-policy-v12.ts";
import {
  parseCanonicalResolvedAgentConfigurationV2,
} from "./platform/registry-configuration-v2.ts";
import {
  assertExistingSecureControlPlaneDatabasePath,
  assertSecureControlPlaneDatabaseParent,
  assertUnchangedControlPlaneDatabasePath,
  type ControlPlaneDatabaseFingerprint,
} from "./platform/sqlite-control-plane.ts";
import {
  RegistryWebMessageCapabilityError,
  type RegistryWebAbortResult,
  type RegistryWebAbortTurnInput,
  type RegistryWebCommittedTranscript,
  type RegistryWebCommittedTranscriptMessage,
  type RegistryWebDeliveredMessage,
  type RegistryWebDeliverMessageInput,
  type RegistryWebMessageCapability,
  type RegistryWebMessageJsonValue,
  type RegistryWebMessageSelector,
  type RegistryWebPreparedMessage,
  type RegistryWebPrepareMessageInput,
  type RegistryWebTranscriptInput,
  type RegistryWebTurnStreamInput,
} from "./registry-web-message-adapter.ts";
import {
  RegistryWebModelRunnerError,
  type RegistryWebModelRunner,
} from "./registry-web-model-runner.ts";

const GLOBAL_ACTIVE_TURN_CAP = 4;
const SIDECAR_FILENAME = "model-only-message-preview-v12.sqlite";
const MAX_PREPARED_BINDINGS = 64;
const MAX_PREPARED_BINDINGS_PER_SESSION = 8;
const MAX_SUBSCRIBERS = 16;
const MAX_SUBSCRIBERS_PER_SESSION = 2;
const MAX_QUEUED_EVENT_BYTES = 512 * 1_024;
const MAX_QUEUED_EVENTS = 1_024;
const CLOSE_DRAIN_TIMEOUT_MS = 2_000;
const TEXT_ENCODER = new TextEncoder();
const DIGEST = /^[a-f0-9]{64}$/;

type SqlValue = null | number | bigint | string | Uint8Array;
type SqlRow = Record<string, SqlValue>;

export interface StartRegistryWebMessageServiceInput {
  readonly runtime: RegistryAdminPolicyV12ProductionRuntime;
  /** The exact composition-private `preview.request` object. */
  readonly requestContext: RegistryAuthenticatedRequestContextV12;
  /** The current markerless Registry database owned by the same preview. */
  readonly registryDatabasePath: string;
  readonly modelRunner: RegistryWebModelRunner;
  readonly clock?: () => number;
}

export interface RegistryWebMessageService extends RegistryWebMessageCapability {
  readonly sidecarDatabasePath: string;
  close(): Promise<void>;
}

interface VerifiedModelOnlyConfiguration {
  readonly systemPrompt: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}

interface PreparedBinding {
  readonly selectorKey: string;
  readonly expiresAtMs: bigint;
  consumed: boolean;
}

interface ActiveRun {
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly selectorKey: string;
  readonly turnId: string;
  readonly userMessageId: string;
  readonly provisionalAssistantMessageId: string;
  readonly controller: AbortController;
  readonly accepted: RegistryAcceptedModelOnlyTurnV12;
  task: Promise<void> | null;
  taskSettled: boolean;
  terminalEventPublished: boolean;
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(result);
}

function fail(
  code: ConstructorParameters<typeof RegistryWebMessageCapabilityError>[0],
): never {
  throw new RegistryWebMessageCapabilityError(code);
}

function currentTime(clock: () => number): number {
  const value = clock();
  if (!Number.isSafeInteger(value) || value < 0) fail("UNAVAILABLE");
  return value;
}

function selectorKey(selector: RegistryWebMessageSelector): string {
  return JSON.stringify([
    selector.conversationId,
    selector.agentId,
    selector.sessionId,
  ]);
}

function scopeKey(scope: RegistryModelOnlyMessageScopeV12): string {
  return JSON.stringify([
    scope.conversationId,
    scope.agentId,
    scope.sessionId,
  ]);
}

function sameSelector(
  left: RegistryWebMessageSelector,
  right: RegistryWebMessageSelector,
): boolean {
  return left.conversationId === right.conversationId &&
    left.agentId === right.agentId &&
    left.sessionId === right.sessionId;
}

function selectorScope(
  request: RegistryAuthenticatedRequestContextV12,
  selector: RegistryWebMessageSelector,
): RegistryModelOnlyMessageScopeV12 {
  return exactRecord<RegistryModelOnlyMessageScopeV12>([
    ["orgId", request.orgId],
    ["applicationId", request.applicationId],
    ["installationId", request.installationId],
    ["conversationId", selector.conversationId],
    ["agentId", selector.agentId],
    ["sessionId", selector.sessionId],
  ]);
}

function mapReaderFailure(error: unknown): never {
  if (error instanceof RegistryWebMessageCapabilityError) throw error;
  if (error instanceof RegistryWriterErrorV12) {
    switch (error.code) {
      case "INVALID_INPUT":
      case "INVALID_CURSOR":
      case "CURSOR_EXPIRED":
        fail("INVALID_INPUT");
      case "UNAUTHENTICATED":
        fail("UNAUTHENTICATED");
      case "FORBIDDEN":
        fail("FORBIDDEN");
      case "NOT_FOUND":
      case "INACTIVE_PARENT":
        fail("NOT_FOUND");
      case "COMMIT_OUTCOME_UNKNOWN":
        fail("COMMIT_OUTCOME_UNKNOWN");
      default:
        fail("UNAVAILABLE");
    }
  }
  fail("UNAVAILABLE");
}

function mapKernelFailure(error: unknown, mutation: boolean): never {
  if (error instanceof RegistryWebMessageCapabilityError) throw error;
  if (!(error instanceof RegistryModelOnlyMessagePreviewV12Error)) {
    fail(mutation ? "COMMIT_OUTCOME_UNKNOWN" : "UNAVAILABLE");
  }
  switch (error.code) {
    case "INVALID_INPUT":
      fail("INVALID_INPUT");
    case "UNAUTHENTICATED":
      fail("UNAUTHENTICATED");
    case "FORBIDDEN":
      fail("FORBIDDEN");
    case "INVALID_HANDLE":
    case "HANDLE_MISMATCH":
      fail("CONFLICT");
    case "HANDLE_EXPIRED":
      fail("HANDLE_EXPIRED");
    case "SESSION_BUSY":
    case "GLOBAL_CAPACITY_EXHAUSTED":
      fail("BUSY");
    case "TURN_ABORTED":
      fail("CONFLICT");
    case "COMMIT_OUTCOME_UNKNOWN":
      fail(mutation ? "COMMIT_OUTCOME_UNKNOWN" : "UNAVAILABLE");
    case "UNAVAILABLE":
      fail(mutation ? "COMMIT_OUTCOME_UNKNOWN" : "UNAVAILABLE");
    default:
      fail("UNAVAILABLE");
  }
}

function assertAuthorizationEvidence(
  request: RegistryAuthenticatedRequestContextV12,
  selector: RegistryWebMessageSelector,
  authorization: RegistrySessionMessageAuthorizationV12,
): void {
  const session = authorization.session;
  if (
    authorization.action !== "SESSION_MESSAGE" ||
    session.applicationId !== request.applicationId ||
    session.installationId !== request.installationId ||
    session.conversationId !== selector.conversationId ||
    session.agentId !== selector.agentId ||
    session.sessionId !== selector.sessionId ||
    session.status !== "ACTIVE"
  ) {
    fail("UNAVAILABLE");
  }
}

function authorizeSelector(
  runtime: RegistryAdminPolicyV12ProductionRuntime,
  request: RegistryAuthenticatedRequestContextV12,
  selector: RegistryWebMessageSelector,
): RegistrySessionMessageAuthorizationV12 {
  try {
    const authorization = runtime.registryReader.authorizeSessionMessage(
      request,
      exactRecord([
        ["conversationId", selector.conversationId],
        ["agentId", selector.agentId],
        ["sessionId", selector.sessionId],
      ]),
    );
    assertAuthorizationEvidence(request, selector, authorization);
    return authorization;
  } catch (error) {
    mapReaderFailure(error);
  }
}

function createExclusiveSidecar(registryDatabasePath: string): string {
  const sidecarDatabasePath = join(dirname(registryDatabasePath), SIDECAR_FILENAME);
  assertSecureControlPlaneDatabaseParent(sidecarDatabasePath);
  let descriptor: number | null = null;
  let primary: unknown = null;
  try {
    descriptor = openSync(
      sidecarDatabasePath,
      fsConstants.O_CREAT |
        fsConstants.O_EXCL |
        fsConstants.O_RDWR |
        fsConstants.O_NOFOLLOW,
      0o600,
    );
    fchmodSync(descriptor, 0o600);
  } catch (error) {
    primary = error;
  }
  if (descriptor !== null) {
    try {
      closeSync(descriptor);
    } catch (error) {
      if (primary === null) primary = error;
      else throw new AggregateError([primary, error], "message sidecar creation failed");
    }
  }
  if (primary !== null) {
    throw new AggregateError(
      [primary],
      "message sidecar must be newly and exclusively created",
    );
  }
  const stat = lstatSync(sidecarDatabasePath);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size !== 0 || (stat.mode & 0o7777) !== 0o600) {
    throw new Error("message sidecar is not an exact empty mode-0600 regular file");
  }
  assertExistingSecureControlPlaneDatabasePath(sidecarDatabasePath);
  return sidecarDatabasePath;
}

function openRegistryReadSnapshot(
  databasePath: string,
  fingerprint: ControlPlaneDatabaseFingerprint,
): DatabaseSync {
  assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
  const existingOnly = pathToFileURL(databasePath);
  existingOnly.searchParams.set("mode", "ro");
  const database = new DatabaseSync(existingOnly, {
    readOnly: true,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec(
      "PRAGMA query_only = ON; PRAGMA trusted_schema = OFF; " +
        "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; BEGIN",
    );
    return database;
  } catch (error) {
    if (database.isOpen) database.close();
    throw error;
  }
}

function exactInteger(row: SqlRow, key: string): number {
  const value = row[key];
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(`stored ${key} is not an exact non-negative integer`);
  }
  return value;
}

function exactText(row: SqlRow, key: string): string {
  const value = row[key];
  if (typeof value !== "string") throw new Error(`stored ${key} is not text`);
  return value;
}

function exactDigest(row: SqlRow, key: string): string {
  const value = exactText(row, key);
  if (!DIGEST.test(value)) throw new Error(`stored ${key} is not a digest`);
  return value;
}

function exactBytes(row: SqlRow, key: string): Uint8Array {
  const value = row[key];
  if (!(value instanceof Uint8Array)) throw new Error(`stored ${key} is not bytes`);
  return new Uint8Array(value);
}

function readModelOnlyConfiguration(
  databasePath: string,
  fingerprint: ControlPlaneDatabaseFingerprint,
  scope: RegistryModelOnlyMessageScopeV12,
  authorization: RegistrySessionMessageAuthorizationV12,
): VerifiedModelOnlyConfiguration {
  const database = openRegistryReadSnapshot(databasePath, fingerprint);
  let transaction = true;
  try {
    const row = database.prepare(
      `SELECT
         session.status AS session_status,
         session.created_config_version AS session_config_version,
         session.created_configuration_digest AS session_configuration_digest,
         session.created_resolved_bundle_digest AS session_resolved_bundle_digest,
         configuration.schema_version AS schema_version,
         configuration.configuration_digest AS configuration_digest,
         CAST(configuration.configuration_json AS BLOB) AS configuration_json_bytes,
         configuration.tool_manifest_ref_count AS tool_manifest_ref_count,
         configuration.skill_ref_count AS skill_ref_count,
         configuration.resolved_bundle_digest AS resolved_bundle_digest,
         (SELECT COUNT(*)
            FROM main.platform_agent_config_asset_refs AS reference
           WHERE reference.org_id = session.org_id COLLATE BINARY
             AND reference.agent_id = session.agent_id COLLATE BINARY
             AND reference.config_version = session.created_config_version
         ) AS actual_reference_count
       FROM main.platform_sessions AS session
       JOIN main.web_session_bindings AS binding
         ON binding.org_id = session.org_id
        AND binding.agent_id = session.agent_id
        AND binding.session_id = session.session_id
       JOIN main.platform_agent_config_versions AS configuration
         ON configuration.org_id = session.org_id
        AND configuration.agent_id = session.agent_id
        AND configuration.config_version = session.created_config_version
        AND configuration.configuration_digest = session.created_configuration_digest COLLATE BINARY
        AND configuration.resolved_bundle_digest = session.created_resolved_bundle_digest COLLATE BINARY
      WHERE session.org_id = ? COLLATE BINARY
        AND session.agent_id = ? COLLATE BINARY
        AND session.session_id = ? COLLATE BINARY
        AND binding.application_id = ? COLLATE BINARY
        AND binding.installation_id = ? COLLATE BINARY
        AND binding.conversation_id = ? COLLATE BINARY
      LIMIT 2`,
    ).all(
      scope.orgId,
      scope.agentId,
      scope.sessionId,
      scope.applicationId,
      scope.installationId,
      scope.conversationId,
    ) as SqlRow[];
    if (row.length !== 1) throw new Error("frozen Session configuration is not cardinality one");
    const stored = row[0]!;
    const configVersion = exactInteger(stored, "session_config_version").toString();
    const configurationDigest = exactDigest(stored, "configuration_digest");
    const resolvedBundleDigest = exactDigest(stored, "resolved_bundle_digest");
    if (
      exactText(stored, "session_status") !== "ACTIVE" ||
      exactInteger(stored, "schema_version") !== 1 ||
      exactInteger(stored, "tool_manifest_ref_count") !== 0 ||
      exactInteger(stored, "skill_ref_count") !== 0 ||
      exactInteger(stored, "actual_reference_count") !== 0 ||
      exactDigest(stored, "session_configuration_digest") !== configurationDigest ||
      exactDigest(stored, "session_resolved_bundle_digest") !== resolvedBundleDigest ||
      authorization.session.createdConfigVersion !== configVersion ||
      authorization.session.createdConfigurationDigest !== configurationDigest ||
      authorization.session.createdResolvedBundleDigest !== resolvedBundleDigest
    ) {
      throw new Error("Session is not frozen to one exact model-only configuration");
    }
    const parsed = parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: exactBytes(stored, "configuration_json_bytes"),
      toolManifestReferences: Object.freeze([]),
      skillReferences: Object.freeze([]),
    });
    const configuration = parsed.configuration;
    if (
      parsed.configurationDigest !== configurationDigest ||
      parsed.resolvedBundleDigest !== resolvedBundleDigest ||
      configuration.tools.builtins.length !== 0 ||
      configuration.tools.manifests.length !== 0 ||
      configuration.skills.length !== 0 ||
      configuration.policy.tenantNetworkEgress !== "none" ||
      configuration.policy.credentialProjection !== "none" ||
      configuration.policy.privilegedExternalEffects !== "none" ||
      configuration.policy.agentInvocation !== "none"
    ) {
      throw new Error("frozen Session configuration is not closed model-only input");
    }
    database.exec("COMMIT");
    transaction = false;
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
    return Object.freeze({
      systemPrompt: configuration.prompt,
      configVersion,
      configurationDigest,
      resolvedBundleDigest,
    });
  } catch (error) {
    if (transaction && database.isOpen && database.isTransaction) {
      try {
        database.exec("ROLLBACK");
      } catch {
        // The validation failure remains authoritative.
      }
    }
    throw error;
  } finally {
    if (database.isOpen) database.close();
  }
}

function eventRecord(
  entries: readonly (readonly [PropertyKey, RegistryWebMessageJsonValue])[],
): RegistryWebMessageJsonValue {
  return exactRecord(entries) as RegistryWebMessageJsonValue;
}

class EventSubscription implements AsyncIterableIterator<RegistryWebMessageJsonValue> {
  readonly #onClose: () => void;
  readonly #signal: AbortSignal;
  readonly #abort: () => void;
  readonly #queue: Array<{ readonly value: RegistryWebMessageJsonValue; readonly bytes: number }> = [];
  #queuedBytes = 0;
  #waiter: ((result: IteratorResult<RegistryWebMessageJsonValue>) => void) | null = null;
  #closed = false;

  constructor(signal: AbortSignal, onClose: () => void) {
    this.#signal = signal;
    this.#onClose = onClose;
    this.#abort = () => this.close();
    if (signal.aborted) this.close();
    else signal.addEventListener("abort", this.#abort, { once: true });
  }

  [Symbol.asyncIterator](): AsyncIterableIterator<RegistryWebMessageJsonValue> {
    return this;
  }

  next(): Promise<IteratorResult<RegistryWebMessageJsonValue>> {
    if (this.#queue.length !== 0) {
      const item = this.#queue.shift()!;
      this.#queuedBytes -= item.bytes;
      return Promise.resolve({ value: item.value, done: false });
    }
    if (this.#closed) return Promise.resolve({ value: undefined, done: true });
    if (this.#waiter !== null) {
      return Promise.reject(new TypeError("message event subscription has one consumer"));
    }
    return new Promise((resolve) => {
      this.#waiter = resolve;
    });
  }

  return(): Promise<IteratorResult<RegistryWebMessageJsonValue>> {
    this.close();
    return Promise.resolve({ value: undefined, done: true });
  }

  push(value: RegistryWebMessageJsonValue): void {
    if (this.#closed) return;
    if (this.#waiter !== null) {
      const resolve = this.#waiter;
      this.#waiter = null;
      resolve({ value, done: false });
      return;
    }
    const bytes = TEXT_ENCODER.encode(JSON.stringify(value)).byteLength;
    if (
      this.#queue.length >= MAX_QUEUED_EVENTS ||
      this.#queuedBytes + bytes > MAX_QUEUED_EVENT_BYTES
    ) {
      this.close();
      return;
    }
    this.#queue.push({ value, bytes });
    this.#queuedBytes += bytes;
  }

  close(): void {
    if (this.#closed) return;
    this.#closed = true;
    this.#signal.removeEventListener("abort", this.#abort);
    this.#queue.length = 0;
    this.#queuedBytes = 0;
    if (this.#waiter !== null) {
      const resolve = this.#waiter;
      this.#waiter = null;
      resolve({ value: undefined, done: true });
    }
    this.#onClose();
  }
}

/**
 * Create one fresh message service beside one fresh Registry DEV PREVIEW.
 * Existing sidecar state is never opened, migrated, repaired, or replaced.
 */
export function startRegistryWebMessageService(
  input: StartRegistryWebMessageServiceInput,
): RegistryWebMessageService {
  const clock = input.clock ?? Date.now;
  currentTime(clock);
  const runtime = input.runtime;
  const request = input.requestContext;
  const modelRunner = input.modelRunner;
  if (
    typeof runtime !== "object" || runtime === null ||
    typeof request !== "object" || request === null ||
    typeof input.registryDatabasePath !== "string" ||
    typeof modelRunner !== "object" || modelRunner === null ||
    typeof modelRunner.run !== "function"
  ) {
    throw new TypeError("Registry Web message service input is incomplete");
  }
  const registryFingerprint = assertExistingSecureControlPlaneDatabasePath(
    input.registryDatabasePath,
  );
  const sidecarDatabasePath = createExclusiveSidecar(input.registryDatabasePath);
  initializeRegistryModelOnlyMessagePreviewV12({
    databasePath: sidecarDatabasePath,
    globalActiveTurnCap: GLOBAL_ACTIVE_TURN_CAP,
  });

  let admissionClosed = false;
  let fullyClosed = false;
  let closeInFlight: Promise<void> | null = null;
  const preparedBindings = new Map<string, PreparedBinding>();
  const activeRuns = new Map<string, ActiveRun>();
  const subscribers = new Map<string, Set<EventSubscription>>();

  const prunePreparedBindings = (now: bigint): void => {
    for (const [handle, binding] of preparedBindings) {
      if (binding.expiresAtMs <= now) preparedBindings.delete(handle);
    }
  };

  const subscriberCount = (): number => {
    let count = 0;
    for (const targets of subscribers.values()) count += targets.size;
    return count;
  };

  const ensureOpen = (): void => {
    if (admissionClosed) fail("UNAVAILABLE");
  };

  const authorizeAndVerify = (
    selector: RegistryWebMessageSelector,
  ): Readonly<{
    readonly scope: RegistryModelOnlyMessageScopeV12;
    readonly authorization: RegistrySessionMessageAuthorizationV12;
    readonly configuration: VerifiedModelOnlyConfiguration;
  }> => {
    ensureOpen();
    const authorization = authorizeSelector(runtime, request, selector);
    const scope = selectorScope(request, selector);
    let configuration: VerifiedModelOnlyConfiguration;
    try {
      configuration = readModelOnlyConfiguration(
        input.registryDatabasePath,
        registryFingerprint,
        scope,
        authorization,
      );
    } catch {
      fail("UNAVAILABLE");
    }
    return Object.freeze({ scope, authorization, configuration });
  };

  let requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept",
    function accept(
      this: RegistryAuthenticatedRequestAcceptorV12,
      value: unknown,
    ): RegistryAuthenticatedRequestContextV12 {
      if (this !== requestAcceptor || value !== request || admissionClosed) {
        throw new TypeError("foreign or closed Registry Web preview request");
      }
      return request;
    },
  ]]);

  let authorizationPort: RegistryModelOnlyMessageAuthorizationPortV12;
  authorizationPort = exactRecord<RegistryModelOnlyMessageAuthorizationPortV12>([[
    "authorize",
    function authorize(
      this: RegistryModelOnlyMessageAuthorizationPortV12,
      authorizationInput: RegistryModelOnlyMessageAuthorizationInputV12,
    ): void {
      const acceptedRequest = authorizationInput.request;
      if (
        this !== authorizationPort || admissionClosed ||
        acceptedRequest.orgId !== request.orgId ||
        acceptedRequest.applicationId !== request.applicationId ||
        acceptedRequest.installationId !== request.installationId ||
        acceptedRequest.authSessionId !== request.authSessionId ||
        acceptedRequest.actorId !== request.actorId ||
        acceptedRequest.providerIssuer !== request.providerIssuer ||
        acceptedRequest.expiresAtMs !== request.expiresAtMs
      ) {
        throw new TypeError("foreign Registry Web message authorization request");
      }
      const selector = exactRecord<RegistryWebMessageSelector>([
        ["conversationId", authorizationInput.scope.conversationId],
        ["agentId", authorizationInput.scope.agentId],
        ["sessionId", authorizationInput.scope.sessionId],
      ]);
      const authorization = authorizeSelector(runtime, request, selector);
      assertAuthorizationEvidence(request, selector, authorization);
    },
  ]]);

  const broadcast = (
    key: string,
    event: RegistryWebMessageJsonValue,
  ): void => {
    const targets = subscribers.get(key);
    if (targets === undefined) return;
    for (const subscription of [...targets]) subscription.push(event);
  };

  let modelPort: RegistryModelOnlyModelPortV12;
  modelPort = exactRecord<RegistryModelOnlyModelPortV12>([[
    "invoke",
    async function invoke(
      this: RegistryModelOnlyModelPortV12,
      invocation: RegistryModelOnlyInvocationV12,
    ): Promise<{ readonly assistantText: string }> {
      if (this !== modelPort || admissionClosed) throw new TypeError("closed model-only port");
      const active = activeRuns.get(invocation.turnId);
      if (
        active === undefined || active.accepted.invocation !== invocation ||
        scopeKey(invocation.scope) !== active.selectorKey
      ) {
        throw new TypeError("foreign model-only invocation");
      }
      const selector = exactRecord<RegistryWebMessageSelector>([
        ["conversationId", invocation.scope.conversationId],
        ["agentId", invocation.scope.agentId],
        ["sessionId", invocation.scope.sessionId],
      ]);
      const authorization = authorizeSelector(runtime, request, selector);
      let configuration: VerifiedModelOnlyConfiguration;
      try {
        configuration = readModelOnlyConfiguration(
          input.registryDatabasePath,
          registryFingerprint,
          invocation.scope,
          authorization,
        );
      } catch (error) {
        throw new RegistryWebModelRunnerError(
          "PROVIDER_FAILED",
          "frozen model-only configuration could not be reopened",
          { cause: error },
        );
      }
      const result = await modelRunner.run({
        sessionId: invocation.scope.sessionId,
        systemPrompt: configuration.systemPrompt,
        history: invocation.messages.map((message) => Object.freeze({
          role: message.role,
          text: message.text,
          createdAtMs: Number(message.createdAtMs),
        })),
        signal: active.controller.signal,
        onTextDelta(delta: string): void {
          if (
            admissionClosed || active.terminalEventPublished || active.controller.signal.aborted
          ) return;
          broadcast(active.selectorKey, eventRecord([
            ["type", "assistant_delta"],
            ["turnId", active.turnId],
            ["messageId", active.provisionalAssistantMessageId],
            ["delta", delta],
          ]));
        },
      });
      return Object.freeze({ assistantText: result.text });
    },
  ]]);

  const handleRoot = new Uint8Array(randomBytes(32));
  let kernel: RegistryModelOnlyMessagePreviewKernelV12;
  try {
    kernel = openRegistryModelOnlyMessagePreviewV12({
      databasePath: sidecarDatabasePath,
      expectedGlobalActiveTurnCap: GLOBAL_ACTIVE_TURN_CAP,
      handleRoot,
      requestAcceptor,
      authorizationPort,
      modelPort,
      clock,
    });
  } finally {
    handleRoot.fill(0);
  }

  const publishTerminal = (
    active: ActiveRun,
    event: RegistryWebMessageJsonValue,
  ): void => {
    if (active.terminalEventPublished || admissionClosed) return;
    active.terminalEventPublished = true;
    broadcast(active.selectorKey, event);
  };

  const publishDurableTerminal = (
    active: ActiveRun,
    knownTranscript?: readonly RegistryModelOnlyTranscriptMessageV12[],
  ): boolean => {
    let state;
    try {
      state = kernel.readTurnStateForRuntime(active.scope, active.turnId);
    } catch {
      // A terminal event is authority only after this exact durable reread.
      return false;
    }
    if (state.status === "RUNNING") return false;
    if (state.status === "COMMITTED") {
      let transcript = knownTranscript;
      if (transcript === undefined) {
        try {
          transcript = kernel.readAuthoritativeTranscriptForRuntime(active.scope);
        } catch {
          // COMMITTED is not enough to name the authoritative assistant row.
          // Retain the run so a later successful Transcript read can reconcile.
          return false;
        }
      }
      const assistant = transcript.find((message) =>
        message.turnId === active.turnId && message.role === "assistant"
      );
      if (assistant === undefined) return false;
      publishTerminal(active, eventRecord([
        ["type", "turn_committed"],
        ["turnId", active.turnId],
        ["assistantMessageId", assistant.messageId],
      ]));
      return true;
    }
    publishTerminal(active, state.failureCode === "OPERATOR_ABORT"
      ? eventRecord([
        ["type", "turn_aborted"],
        ["turnId", active.turnId],
      ])
      : eventRecord([
        ["type", "turn_failed"],
        ["turnId", active.turnId],
        ["code", state.failureCode === "MODEL_FAILED"
          ? "MODEL_FAILED"
          : "COMMIT_OUTCOME_UNKNOWN"],
      ]));
    return true;
  };

  const runAccepted = async (active: ActiveRun): Promise<void> => {
    let durableTerminal = false;
    try {
      await kernel.runAcceptedTurn(active.accepted.turn);
      if (!admissionClosed) durableTerminal = publishDurableTerminal(active);
    } catch {
      if (!admissionClosed) durableTerminal = publishDurableTerminal(active);
    } finally {
      active.taskSettled = true;
      if (durableTerminal && activeRuns.get(active.turnId) === active) {
        activeRuns.delete(active.turnId);
      }
    }
  };

  let service: RegistryWebMessageService;
  service = exactRecord<RegistryWebMessageService>([
    ["sidecarDatabasePath", sidecarDatabasePath],
    ["prepareMessage", async function prepareMessage(
      this: RegistryWebMessageService,
      messageInput: RegistryWebPrepareMessageInput,
    ): Promise<RegistryWebPreparedMessage> {
      if (this !== service) throw new TypeError("invalid message service receiver");
      const verified = authorizeAndVerify(messageInput);
      const now = BigInt(currentTime(clock));
      prunePreparedBindings(now);
      const key = selectorKey(messageInput);
      let sessionBindings = 0;
      for (const binding of preparedBindings.values()) {
        if (binding.selectorKey === key) sessionBindings += 1;
      }
      if (
        preparedBindings.size >= MAX_PREPARED_BINDINGS ||
        sessionBindings >= MAX_PREPARED_BINDINGS_PER_SESSION
      ) {
        fail("BUSY");
      }
      let prepared;
      try {
        prepared = kernel.prepareMessage(request, exactRecord([
          ["orgId", verified.scope.orgId],
          ["applicationId", verified.scope.applicationId],
          ["installationId", verified.scope.installationId],
          ["conversationId", verified.scope.conversationId],
          ["agentId", verified.scope.agentId],
          ["sessionId", verified.scope.sessionId],
          ["text", messageInput.text],
        ]));
      } catch (error) {
        mapKernelFailure(error, true);
      }
      const expiresAtMs = BigInt(prepared.expiresAtMs);
      preparedBindings.set(prepared.operationHandle, {
        selectorKey: selectorKey(messageInput),
        expiresAtMs,
        consumed: false,
      });
      return exactRecord<RegistryWebPreparedMessage>([
        ["deliveryHandle", prepared.operationHandle],
        ["expiresAtMs", expiresAtMs],
      ]);
    }],
    ["deliverMessage", async function deliverMessage(
      this: RegistryWebMessageService,
      deliveryInput: RegistryWebDeliverMessageInput,
    ): Promise<RegistryWebDeliveredMessage> {
      if (this !== service) throw new TypeError("invalid message service receiver");
      authorizeAndVerify(deliveryInput);
      prunePreparedBindings(BigInt(currentTime(clock)));
      const retained = preparedBindings.get(deliveryInput.deliveryHandle);
      if (retained === undefined || retained.selectorKey !== selectorKey(deliveryInput)) {
        fail("CONFLICT");
      }
      if (retained.consumed) fail("HANDLE_REPLAY");
      if (BigInt(currentTime(clock)) >= retained.expiresAtMs) fail("HANDLE_EXPIRED");
      const deliveryKey = selectorKey(deliveryInput);
      if (
        activeRuns.size >= GLOBAL_ACTIVE_TURN_CAP ||
        [...activeRuns.values()].some((active) => active.selectorKey === deliveryKey)
      ) {
        fail("BUSY");
      }
      let delivery;
      try {
        delivery = kernel.acceptDelivery(request, deliveryInput.deliveryHandle);
      } catch (error) {
        mapKernelFailure(error, true);
      }
      if (delivery.kind !== "ACCEPTED") fail("HANDLE_REPLAY");
      if (!sameSelector(delivery.invocation.scope, deliveryInput)) fail("COMMIT_OUTCOME_UNKNOWN");
      let user: (typeof delivery.invocation.messages)[number] | undefined;
      for (let index = delivery.invocation.messages.length - 1; index >= 0; index -= 1) {
        const candidate = delivery.invocation.messages[index]!;
        if (candidate.turnId === delivery.turnId && candidate.role === "user") {
          user = candidate;
          break;
        }
      }
      if (user === undefined) fail("COMMIT_OUTCOME_UNKNOWN");
      retained.consumed = true;
      const active: ActiveRun = {
        scope: delivery.invocation.scope,
        selectorKey: deliveryKey,
        turnId: delivery.turnId,
        userMessageId: user.messageId,
        provisionalAssistantMessageId: `provisional:${delivery.turnId}`,
        controller: new AbortController(),
        accepted: delivery,
        task: null,
        taskSettled: false,
        terminalEventPublished: false,
      };
      activeRuns.set(active.turnId, active);
      broadcast(active.selectorKey, eventRecord([
        ["type", "turn_started"],
        ["turnId", active.turnId],
      ]));
      active.task = runAccepted(active);
      return exactRecord<RegistryWebDeliveredMessage>([["turnId", active.turnId]]);
    }],
    ["listCommittedTranscript", async function listCommittedTranscript(
      this: RegistryWebMessageService,
      transcriptInput: RegistryWebTranscriptInput,
    ): Promise<RegistryWebCommittedTranscript> {
      if (this !== service) throw new TypeError("invalid message service receiver");
      const verified = authorizeAndVerify(transcriptInput);
      let transcript;
      try {
        transcript = kernel.readAuthoritativeTranscriptForRuntime(verified.scope);
      } catch (error) {
        mapKernelFailure(error, false);
      }
      const messages = Object.freeze(transcript.map((message) =>
        exactRecord<RegistryWebCommittedTranscriptMessage>([
          ["id", message.messageId],
          ["turnId", message.turnId],
          ["role", message.role],
          ["text", message.text],
          ["createdAtMs", message.createdAtMs],
          ["durable", true],
        ])
      ));
      const candidate = [...activeRuns.values()].find((active) =>
        active.selectorKey === selectorKey(transcriptInput) &&
        !active.terminalEventPublished
      );
      if (candidate !== undefined) {
        const reconciled = publishDurableTerminal(candidate, transcript);
        if (
          reconciled && candidate.taskSettled &&
          activeRuns.get(candidate.turnId) === candidate
        ) {
          activeRuns.delete(candidate.turnId);
        }
      }
      const active = [...activeRuns.values()].find((candidate) =>
        candidate.selectorKey === selectorKey(transcriptInput) &&
        !candidate.terminalEventPublished
      );
      return exactRecord<RegistryWebCommittedTranscript>([
        ["sessionId", transcriptInput.sessionId],
        ["agentId", transcriptInput.agentId],
        ["conversationId", transcriptInput.conversationId],
        ["messages", messages],
        ["activeTurn", active === undefined
          ? null
          : exactRecord([
            ["turnId", active.turnId],
            ["userMessageId", active.userMessageId],
            ["state", "RUNNING"],
          ])],
      ]);
    }],
    ["subscribeTurn", function subscribeTurn(
      this: RegistryWebMessageService,
      streamInput: RegistryWebTurnStreamInput,
      signal: AbortSignal,
    ): AsyncIterable<RegistryWebMessageJsonValue> {
      if (this !== service) throw new TypeError("invalid message service receiver");
      authorizeAndVerify(streamInput);
      if (!(signal instanceof AbortSignal)) fail("INVALID_INPUT");
      const key = selectorKey(streamInput);
      if (
        subscriberCount() >= MAX_SUBSCRIBERS ||
        (subscribers.get(key)?.size ?? 0) >= MAX_SUBSCRIBERS_PER_SESSION
      ) {
        fail("BUSY");
      }
      let subscription: EventSubscription;
      subscription = new EventSubscription(signal, () => {
        const targets = subscribers.get(key);
        targets?.delete(subscription);
        if (targets?.size === 0) subscribers.delete(key);
      });
      if (!signal.aborted) {
        let targets = subscribers.get(key);
        if (targets === undefined) {
          targets = new Set();
          subscribers.set(key, targets);
        }
        targets.add(subscription);
        subscription.push(eventRecord([["type", "ready"]]));
      }
      return subscription;
    }],
    ["abortTurn", async function abortTurn(
      this: RegistryWebMessageService,
      abortInput: RegistryWebAbortTurnInput,
    ): Promise<RegistryWebAbortResult> {
      if (this !== service) throw new TypeError("invalid message service receiver");
      const verified = authorizeAndVerify(abortInput);
      let result;
      try {
        result = kernel.abortTurn(request, verified.scope, abortInput.turnId);
      } catch (error) {
        if (
          error instanceof RegistryModelOnlyMessagePreviewV12Error &&
          error.code === "HANDLE_MISMATCH"
        ) {
          fail("NOT_FOUND");
        }
        mapKernelFailure(error, true);
      }
      if (result.status === "COMMITTED") fail("CONFLICT");
      const active = activeRuns.get(result.turnId);
      if (active !== undefined) {
        publishTerminal(active, result.failureCode === "OPERATOR_ABORT"
          ? eventRecord([
            ["type", "turn_aborted"],
            ["turnId", active.turnId],
          ])
          : eventRecord([
            ["type", "turn_failed"],
            ["turnId", active.turnId],
            ["code", result.failureCode === "MODEL_FAILED"
              ? "MODEL_FAILED"
              : "COMMIT_OUTCOME_UNKNOWN"],
          ]));
        active.controller.abort(new Error("operator requested Turn abort"));
        if (active.taskSettled && activeRuns.get(active.turnId) === active) {
          activeRuns.delete(active.turnId);
        }
      }
      return exactRecord<RegistryWebAbortResult>([["turnId", result.turnId]]);
    }],
    ["close", async function close(this: RegistryWebMessageService): Promise<void> {
      if (this !== service) throw new TypeError("invalid message service receiver");
      if (fullyClosed) return;
      admissionClosed = true;
      if (closeInFlight !== null) return closeInFlight;
      const attempt = (async (): Promise<void> => {
        // Ingress closes even when the durable fence is temporarily unavailable.
        // Provider cancellation starts only after that fence succeeds; otherwise
        // an ordinary MODEL_FAILED terminal could incorrectly win shutdown.
        for (const targets of subscribers.values()) {
          for (const subscription of [...targets]) subscription.close();
        }
        subscribers.clear();
        preparedBindings.clear();

        kernel.close();

        const tasks: Promise<void>[] = [];
        for (const active of activeRuns.values()) {
          active.controller.abort(new Error("Registry Web message service is closing"));
          if (active.task !== null) tasks.push(active.task);
        }
        if (tasks.length !== 0) {
          let timeout: NodeJS.Timeout | undefined;
          try {
            await Promise.race([
              Promise.allSettled(tasks),
              new Promise<void>((resolve) => {
                timeout = setTimeout(resolve, CLOSE_DRAIN_TIMEOUT_MS);
              }),
            ]);
          } finally {
            if (timeout !== undefined) clearTimeout(timeout);
          }
        }
        activeRuns.clear();
        fullyClosed = true;
      })();
      closeInFlight = attempt;
      try {
        await attempt;
      } finally {
        if (closeInFlight === attempt) closeInFlight = null;
      }
    }],
  ]);
  return service;
}
