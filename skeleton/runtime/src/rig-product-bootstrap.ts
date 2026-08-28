/**
 * Explicit walking-rig product bootstrap.
 *
 * O12 never calls this module and never creates product facts implicitly. Tests
 * and the local rig call it before opening route authority so Agent, immutable
 * config, Session, Web binding, and actor assertions all pass through the real
 * registry/authorization surfaces.
 */
import * as crypto from "node:crypto";
import {
  openPlatformAdministrationControlPlane,
  openPlatformRuntimeControlPlane,
  openPlatformWebIdentityCallbackControlPlane,
  openPlatformWebControlPlane,
  type ActorId,
  type AgentConfigurationRecord,
  type AgentRecord,
  type AuthorizedOperationResult,
  type OperationAttribution,
  type ResolvedAgentConfiguration,
  type SessionRecord,
  type SkillVersionFileInput,
  type SkillVersionRecord,
  type ToolManifestVersionRecord,
  type WebAgentSummary,
  type WebAuthCredential,
  type WebSessionSummary,
} from "./platform/registry.ts";
import { createVerifiedWebIdentityPair, type VerifiedWebIdentity } from "./platform/verified-web-identity.ts";
import {
  createVerifiedWebInteractionPair,
  type VerifiedWebInteractionContext,
} from "./platform/verified-web-interaction.ts";

const IDENTITY_KEY = Buffer.alloc(32, 0x35);
const ADMINISTRATION_SECRET = Buffer.alloc(32, 0x61);
const RIG_IDENTITY_TTL_MS = 15 * 60 * 1_000;
const identityNow = Date.now();
const IDENTITY_PAIR = createVerifiedWebIdentityPair(
  {
    async verify() {
      return {
        issuer: "https://identity.agent-platform-rig.invalid",
        // Stable across short-lived `fleet provision` processes. The Registry still
        // creates the opaque actor id; this provider subject only lets a crash retry
        // recover the same invited rig operator instead of accumulating identities.
        subject: "rig-product-bootstrap",
        providerIssuedAtMs: identityNow,
        providerExpiresAtMs: identityNow + RIG_IDENTITY_TTL_MS,
      };
    },
  },
  { maxIdentityTtlMs: RIG_IDENTITY_TTL_MS, clock: () => identityNow },
);
const RIG_IDENTITY: VerifiedWebIdentity = await IDENTITY_PAIR.issuer.verify(undefined);

const INTERACTION_PAIR = createVerifiedWebInteractionPair<{
  readonly applicationId: string;
  readonly conversationId: string;
}>({ verify: (evidence) => evidence });

const RIG_AGENT_CONFIGURATION_V1 = Object.freeze({
  prompt: "Rig Agent",
  tools: Object.freeze({ builtins: Object.freeze(["read", "write", "bash"]), manifests: Object.freeze([]) }),
  skills: Object.freeze([]),
  policy: Object.freeze({
    tenantNetworkEgress: "none",
    credentialProjection: "none",
    privilegedExternalEffects: "none",
    agentInvocation: "none",
  }),
});

export interface RigProductSession extends SessionRecord {
  readonly messageActorAssertionId: string;
}

export class ExplicitRigProductBootstrap {
  readonly #orgId: string;
  readonly #applicationId: string;
  readonly #conversationId: string;
  readonly #operator: OperationAttribution;
  readonly #actorId: ActorId;
  readonly #credential: WebAuthCredential;
  readonly #interaction: VerifiedWebInteractionContext;
  readonly #administrationHandle;
  readonly #identityCallbackHandle;
  readonly #runtimeHandle;
  readonly #webHandle;
  readonly #preparedAgents = new Set<string>();
  #conversationPrepared = false;

  constructor(
    databasePath: string,
    options: {
      readonly orgId?: string;
      readonly applicationId?: string;
      readonly conversationId?: string;
    } = {},
  ) {
    this.#orgId = options.orgId ?? "org-rig";
    this.#applicationId = options.applicationId ?? "web-rig";
    this.#conversationId = options.conversationId ?? "conversation-rig";
    this.#operator = Object.freeze({
      orgId: this.#orgId,
      actorId: "service-rig-bootstrap",
      traceId: `bootstrap-${crypto.randomUUID()}`,
    });
    this.#administrationHandle = openPlatformAdministrationControlPlane(databasePath, {
      identitySubjectHmacKey: IDENTITY_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: this.#orgId,
      serviceId: this.#operator.actorId,
    });
    try {
      this.#identityCallbackHandle = openPlatformWebIdentityCallbackControlPlane(databasePath, {
        identityAcceptor: IDENTITY_PAIR.acceptor,
        identitySubjectHmacKey: IDENTITY_KEY,
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: this.#orgId,
        serviceId: this.#operator.actorId,
      });
    } catch (error) {
      this.#administrationHandle.close();
      throw error;
    }
    try {
      this.#webHandle = openPlatformWebControlPlane(databasePath, {
        interactionAcceptor: INTERACTION_PAIR.acceptor,
      });
    } catch (error) {
      this.#identityCallbackHandle.close();
      this.#administrationHandle.close();
      throw error;
    }
    try {
      this.#runtimeHandle = openPlatformRuntimeControlPlane(databasePath, { orgId: this.#orgId });
    } catch (error) {
      this.#webHandle.close();
      this.#identityCallbackHandle.close();
      this.#administrationHandle.close();
      throw error;
    }
    const identity = this.#identityCallbackHandle.identityCallback.provisionActorIdentity(
      this.#operator,
      RIG_IDENTITY,
    );
    this.#actorId = identity.actorId;
    this.#credential = this.#identityCallbackHandle.identityCallback.issueWebAuthSession(
      this.#operator,
      RIG_IDENTITY,
    ).credential;
    this.#interaction = INTERACTION_PAIR.issuer.verify({
      applicationId: this.#applicationId,
      conversationId: this.#conversationId,
    });
    const createSubject = { kind: "ACTOR", id: this.#actorId } as const;
    const createGrant = this.#administrationHandle.administration.getOrganizationAgentCreateGrant({
      subject: createSubject,
    });
    if (createGrant?.status !== "ACTIVE") {
      this.#administrationHandle.administration.setOrganizationAgentCreateGrant(this.#operator, {
        subject: createSubject,
        granted: true,
        expectedRowVersion: createGrant?.rowVersion ?? 0,
      });
    }
  }

  get orgId(): string {
    return this.#orgId;
  }

  get actorId(): ActorId {
    return this.#actorId;
  }

  createAgent(displayName = "Rig Agent", configuration: unknown = RIG_AGENT_CONFIGURATION_V1): AgentRecord {
    const created = this.#webHandle.web.createAgent(this.#credential, { displayName }).value;
    this.#ensureConfigurationPublishGrant(created.agentId);
    this.#webHandle.web.publishConfiguration(this.#credential, created.agentId, {
      expectedAgentRowVersion: created.rowVersion,
      schemaVersion: 1,
      configuration,
    });
    this.#prepareAgentInteraction(created.agentId);
    return this.#administrationHandle.administration.getAgent(this.#orgId, created.agentId);
  }

  /** Recover or create only the stable product identity; configuration is reconciled after assets exist. */
  ensureAgentIdentity(displayName: string): AgentRecord {
    const matches = this.#administrationHandle.administration
      .listAgents(this.#orgId)
      .filter((agent) => agent.displayName === displayName);
    if (matches.length > 1) throw new Error(`rig product Agent name is ambiguous: ${displayName}`);
    if (matches.length === 0) {
      const created = this.#webHandle.web.createAgent(this.#credential, { displayName }).value;
      this.#prepareAgentInteraction(created.agentId);
      return this.#administrationHandle.administration.getAgent(this.#orgId, created.agentId);
    }
    const agent = matches[0]!;
    if (agent.status !== "ACTIVE") throw new Error(`rig product Agent is ${agent.status}: ${displayName}`);
    if (agent.createdByActorId !== this.#actorId) {
      throw new Error(`rig product Agent name belongs to another actor: ${displayName}`);
    }
    this.#prepareAgentInteraction(agent.agentId);
    return agent;
  }

  ensureAgent(displayName: string, configuration: unknown = RIG_AGENT_CONFIGURATION_V1): AgentRecord {
    const matches = this.#administrationHandle.administration
      .listAgents(this.#orgId)
      .filter((agent) => agent.displayName === displayName);
    if (matches.length > 1) throw new Error(`rig product Agent name is ambiguous: ${displayName}`);
    if (matches.length === 0) return this.createAgent(displayName, configuration);
    let agent = matches[0]!;
    if (agent.status !== "ACTIVE") throw new Error(`rig product Agent is ${agent.status}: ${displayName}`);
    if (agent.createdByActorId !== this.#actorId) {
      throw new Error(`rig product Agent name belongs to another actor: ${displayName}`);
    }
    const desired = this.#administrationHandle.administration.canonicalConfigurationDigest(1, configuration);
    const current = agent.currentConfigVersion === null
      ? null
      : this.#administrationHandle.administration.getConfiguration(
          this.#orgId,
          agent.agentId,
          agent.currentConfigVersion,
        );
    if (current?.digest !== desired.digest) {
      this.#ensureConfigurationPublishGrant(agent.agentId);
      this.#webHandle.web.publishConfiguration(this.#credential, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration,
      });
      agent = this.#administrationHandle.administration.getAgent(this.#orgId, agent.agentId);
    }
    this.#prepareAgentInteraction(agent.agentId);
    return agent;
  }

  createSession(agentId: string, title = "Rig Session"): SessionRecord {
    this.#prepareAgentInteraction(agentId);
    const created = this.#webHandle.web.createSession(
      this.#credential,
      { interaction: this.#interaction, agentId },
      { title },
    ).value;
    return this.#administrationHandle.administration.getSession(this.#orgId, agentId, created.sessionId);
  }

  ensureSession(agentId: string, title: string): SessionRecord {
    this.#prepareAgentInteraction(agentId);
    const matches = this.#administrationHandle.administration
      .listSessions(this.#orgId, agentId)
      .filter((session) => session.title === title);
    if (matches.length > 1) throw new Error(`rig product Session title is ambiguous for ${agentId}: ${title}`);
    if (matches.length === 0) return this.createSession(agentId, title);
    const session = matches[0]!;
    if (session.status !== "ACTIVE") throw new Error(`rig product Session is ${session.status}: ${title}`);
    if (session.createdByActorId !== this.#actorId) {
      throw new Error(`rig product Session title belongs to another actor for ${agentId}: ${title}`);
    }
    // A same-title Session from a different verified conversation is a collision,
    // not something rig provisioning may silently adopt.
    this.#webHandle.web.openSession(this.#credential, {
      interaction: this.#interaction,
      agentId,
      sessionId: session.sessionId,
    });
    return session;
  }

  listAgents(): readonly AgentRecord[] {
    return this.#administrationHandle.administration.listAgents(this.#orgId);
  }

  listSessions(agentId: string): readonly SessionRecord[] {
    return this.#administrationHandle.administration.listSessions(this.#orgId, agentId);
  }

  getConfiguration(agentId: string, configVersion: number): AgentConfigurationRecord {
    return this.#administrationHandle.administration.getConfiguration(this.#orgId, agentId, configVersion);
  }

  publishToolManifestVersion(agentId: string, manifest: unknown): ToolManifestVersionRecord {
    return this.#administrationHandle.administration.publishToolManifestVersion(
      this.#operator,
      agentId,
      manifest,
    );
  }

  publishSkillVersion(
    agentId: string,
    files: readonly SkillVersionFileInput[],
  ): SkillVersionRecord {
    return this.#administrationHandle.administration.publishSkillVersion(
      this.#operator,
      agentId,
      files,
    );
  }

  resolveConfigurationAssets(
    agentId: string,
    configVersion: number,
    expectedConfigDigest: string,
  ): ResolvedAgentConfiguration {
    return this.#runtimeHandle.runtime.resolveConfigurationAssets(
      agentId,
      configVersion,
      expectedConfigDigest,
    );
  }

  resolveCurrentConfigurationAssets(agentId: string): ResolvedAgentConfiguration {
    const agent = this.#administrationHandle.administration.getAgent(this.#orgId, agentId);
    if (agent.status !== "ACTIVE" || agent.currentConfigVersion === null) {
      throw new Error(`rig product Agent ${agentId} has no active published configuration`);
    }
    const configuration = this.getConfiguration(agentId, agent.currentConfigVersion);
    return this.resolveConfigurationAssets(agentId, configuration.configVersion, configuration.digest);
  }

  authorizeSessionMessage(
    agentId: string,
    sessionId: string,
  ): AuthorizedOperationResult<WebSessionSummary> {
    this.#prepareAgentInteraction(agentId);
    return this.#webHandle.web.authorizeSessionMessage(this.#credential, {
      interaction: this.#interaction,
      agentId,
      sessionId,
    });
  }

  authorizeSessionUpload(
    agentId: string,
    sessionId: string,
  ): AuthorizedOperationResult<WebSessionSummary> {
    this.#prepareAgentInteraction(agentId);
    return this.#webHandle.web.authorizeSessionUpload(this.#credential, {
      interaction: this.#interaction,
      agentId,
      sessionId,
    });
  }

  authorizeSessionRestore(
    agentId: string,
    sessionId: string,
  ): AuthorizedOperationResult<WebSessionSummary> {
    this.#prepareAgentInteraction(agentId);
    return this.#webHandle.web.authorizeSessionRestore(this.#credential, {
      interaction: this.#interaction,
      agentId,
      sessionId,
    });
  }

  authorizeSessionOpen(
    agentId: string,
    sessionId: string,
  ): AuthorizedOperationResult<WebSessionSummary> {
    this.#prepareAgentInteraction(agentId);
    return this.#webHandle.web.openSession(this.#credential, {
      interaction: this.#interaction,
      agentId,
      sessionId,
    });
  }

  archiveSession(agentId: string, sessionId: string): AuthorizedOperationResult<WebSessionSummary> {
    this.#prepareAgentInteraction(agentId);
    return this.#webHandle.web.archiveSession(this.#credential, {
      interaction: this.#interaction,
      agentId,
      sessionId,
    });
  }

  setMessageGrant(agentId: string, granted: boolean, expectedRowVersion: number): number {
    return this.#administrationHandle.administration.setInteractionActionGrant(this.#operator, {
      applicationId: this.#applicationId,
      conversationId: this.#conversationId,
      agentId,
      action: "SESSION_MESSAGE",
      subject: { kind: "ACTOR", id: this.#actorId },
      granted,
      expectedRowVersion,
    }).rowVersion;
  }

  close(): void {
    this.#runtimeHandle.close();
    this.#webHandle.close();
    this.#identityCallbackHandle.close();
    this.#administrationHandle.close();
  }

  #prepareAgentInteraction(agentId: string): void {
    if (!this.#conversationPrepared) {
      const current = this.#administrationHandle.administration.getWebConversationPolicy({
        applicationId: this.#applicationId,
        conversationId: this.#conversationId,
      });
      if (current?.status !== "ACTIVE") {
        this.#administrationHandle.administration.provisionWebConversation(this.#operator, {
          applicationId: this.#applicationId,
          conversationId: this.#conversationId,
          active: true,
          expectedRowVersion: current?.rowVersion ?? 0,
        });
      }
      this.#conversationPrepared = true;
    }
    if (this.#preparedAgents.has(agentId)) return;
    const allowlist = this.#administrationHandle.administration.getConversationAgentAllowlist({
      applicationId: this.#applicationId,
      conversationId: this.#conversationId,
      agentId,
    });
    if (allowlist?.status !== "ACTIVE") {
      this.#administrationHandle.administration.setConversationAgentAllowlist(this.#operator, {
        applicationId: this.#applicationId,
        conversationId: this.#conversationId,
        agentId,
        allowed: true,
        expectedRowVersion: allowlist?.rowVersion ?? 0,
      });
    }
    for (const action of [
      "SESSION_CREATE",
      "SESSION_OPEN",
      "SESSION_MESSAGE",
      "SESSION_UPLOAD",
      "SESSION_RESTORE",
      "SESSION_ARCHIVE",
    ] as const) {
      const subject = { kind: "ACTOR", id: this.#actorId } as const;
      const grant = this.#administrationHandle.administration.getInteractionActionGrant({
        applicationId: this.#applicationId,
        conversationId: this.#conversationId,
        agentId,
        action,
        subject,
      });
      if (grant?.status !== "ACTIVE") {
        this.#administrationHandle.administration.setInteractionActionGrant(this.#operator, {
          applicationId: this.#applicationId,
          conversationId: this.#conversationId,
          agentId,
          action,
          subject,
          granted: true,
          expectedRowVersion: grant?.rowVersion ?? 0,
        });
      }
    }
    this.#preparedAgents.add(agentId);
  }

  #ensureConfigurationPublishGrant(agentId: string): void {
    const subject = { kind: "ACTOR", id: this.#actorId } as const;
    const grant = this.#administrationHandle.administration.getAgentAdministrationGrant({
      agentId,
      action: "CONFIG_PUBLISH",
      subject,
    });
    if (grant?.status === "ACTIVE") return;
    this.#administrationHandle.administration.setAgentAdministrationGrant(this.#operator, {
      agentId,
      action: "CONFIG_PUBLISH",
      subject,
      granted: true,
      expectedRowVersion: grant?.rowVersion ?? 0,
    });
  }
}
