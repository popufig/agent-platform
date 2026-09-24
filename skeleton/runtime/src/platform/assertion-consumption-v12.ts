/** Final-v12 B2 assertion-consumption owner. */
import type { FinalV12CapturedTemporalOwner, FinalV12TemporalOwnerReferralAcceptor, FinalV12TemporalSnapshotGuard } from "./final-v12-unknown-commit-temporal-carrier.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface AssertionConsumptionSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function schemaObject(
  type: AssertionConsumptionSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): AssertionConsumptionSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const TABLE_NAME = "platform_actor_assertion_consumptions";
const DATABASE_NOW_MS_SQL = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

const TABLE = schemaObject("table", TABLE_NAME, TABLE_NAME,
  `CREATE TABLE platform_actor_assertion_consumptions (
  assertion_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  consumer_kind TEXT COLLATE BINARY NOT NULL CHECK (consumer_kind IN ('MUTATION', 'STEERING_EVENT')),
  consumer_mutation_id TEXT COLLATE BINARY,
  consumer_source_application_id TEXT COLLATE BINARY,
  consumer_source_installation_id TEXT COLLATE BINARY,
  consumer_source_conversation_id TEXT COLLATE BINARY,
  consumer_source_event_id TEXT COLLATE BINARY,
  consumed_at_ms INTEGER NOT NULL CHECK (typeof(consumed_at_ms) = 'integer' AND consumed_at_ms >= 0),
  PRIMARY KEY (assertion_id),
  UNIQUE (org_id, agent_id, session_id, consumer_mutation_id),
  UNIQUE (
    org_id, agent_id, session_id,
    consumer_source_application_id, consumer_source_installation_id,
    consumer_source_conversation_id, consumer_source_event_id
  ),
  FOREIGN KEY (assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, consumer_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    consumer_source_application_id, consumer_source_installation_id,
    consumer_source_conversation_id, consumer_source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (
      consumer_kind = 'MUTATION'
      AND consumer_mutation_id IS NOT NULL
      AND consumer_source_application_id IS NULL
      AND consumer_source_installation_id IS NULL
      AND consumer_source_conversation_id IS NULL
      AND consumer_source_event_id IS NULL
    )
    OR (
      consumer_kind = 'STEERING_EVENT'
      AND consumer_mutation_id IS NULL
      AND consumer_source_application_id IS NOT NULL
      AND consumer_source_installation_id IS NOT NULL
      AND consumer_source_conversation_id IS NOT NULL
      AND consumer_source_event_id IS NOT NULL
    )
  )
) STRICT, WITHOUT ROWID`);

const NO_REPLACE = schemaObject("trigger", "platform_actor_assertion_consumptions_birth_no_replace", TABLE_NAME,
  `CREATE TRIGGER platform_actor_assertion_consumptions_birth_no_replace
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumed_at_ms IS NOT ${DATABASE_NOW_MS_SQL}
  OR EXISTS (
    SELECT 1 FROM platform_actor_assertion_consumptions AS existing
    WHERE existing.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
       OR (
         NEW.consumer_mutation_id IS NOT NULL
         AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
         AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
         AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
         AND existing.consumer_mutation_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
       )
       OR (
         NEW.consumer_source_event_id IS NOT NULL
         AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
         AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
         AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
         AND existing.consumer_source_application_id COLLATE BINARY IS NEW.consumer_source_application_id COLLATE BINARY
         AND existing.consumer_source_installation_id COLLATE BINARY IS NEW.consumer_source_installation_id COLLATE BINARY
         AND existing.consumer_source_conversation_id COLLATE BINARY IS NEW.consumer_source_conversation_id COLLATE BINARY
         AND existing.consumer_source_event_id COLLATE BINARY IS NEW.consumer_source_event_id COLLATE BINARY
       )
  )
BEGIN
  SELECT RAISE(ABORT, 'B2 assertion consumption birth or conflict domain is not exact');
END`);

const REVERSE_GUARDS = Object.freeze([
  schemaObject("trigger", "b2_mutation_consumption_parent_exact", TABLE_NAME,
    `CREATE TRIGGER b2_mutation_consumption_parent_exact
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND NOT EXISTS (
    SELECT 1 FROM mutations AS mutation
    JOIN platform_actor_assertions AS assertion
      ON assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND (
        (mutation.kind = 'TURN' AND assertion.action = 'SESSION_MESSAGE')
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'RESUME_EVENT'
          AND assertion.action = 'SESSION_RESUME')
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'TREE_NAVIGATION'
          AND assertion.action = 'SESSION_TREE_NAVIGATION')
      )
  )
BEGIN SELECT RAISE(ABORT, 'B2 mutation consumption parent is not exact'); END`),
  schemaObject("trigger", "b2_reverse_resume_mutation", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_resume_mutation
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.kind = 'ADMIN' AND mutation.purpose = 'RESUME_EVENT'
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
  )
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_RESUME'
  )
BEGIN SELECT RAISE(ABORT, 'B2 resume mutation reverse relation is not exact'); END`),
  schemaObject("trigger", "b2_reverse_steering_event", "platform_interaction_events",
    `CREATE TRIGGER b2_reverse_steering_event
BEFORE INSERT ON platform_interaction_events
WHEN NEW.event_kind = 'STEERING'
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertion_consumptions AS consumption
    JOIN platform_actor_assertions AS assertion
      ON assertion.assertion_id COLLATE BINARY IS consumption.assertion_id COLLATE BINARY
    WHERE consumption.consumer_kind = 'STEERING_EVENT'
      AND consumption.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND consumption.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND consumption.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND consumption.consumer_source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
      AND consumption.consumer_source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
      AND consumption.consumer_source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
      AND consumption.consumer_source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
      AND consumption.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND NEW.origin_actor_id COLLATE BINARY IS assertion.actor_id COLLATE BINARY
      AND NEW.origin_trace_id COLLATE BINARY IS assertion.trace_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
BEGIN SELECT RAISE(ABORT, 'B2 steering-event reverse relation is not exact'); END`),
  schemaObject("trigger", "b2_steering_consumption_parent_exact", TABLE_NAME,
    `CREATE TRIGGER b2_steering_consumption_parent_exact
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'STEERING_EVENT'
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
BEGIN SELECT RAISE(ABORT, 'B2 steering consumption assertion parent is not exact'); END`),
  schemaObject("trigger", "b2_reverse_tree_mutation", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_tree_mutation
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.kind = 'ADMIN' AND mutation.purpose = 'TREE_NAVIGATION'
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
  )
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_TREE_NAVIGATION'
  )
BEGIN SELECT RAISE(ABORT, 'B2 tree-navigation mutation reverse relation is not exact'); END`),
  schemaObject("trigger", "b2_reverse_turn_mutation", TABLE_NAME,
    `CREATE TRIGGER b2_reverse_turn_mutation
BEFORE INSERT ON platform_actor_assertion_consumptions
WHEN NEW.consumer_kind = 'MUTATION'
  AND EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.consumer_mutation_id COLLATE BINARY
      AND mutation.kind = 'TURN'
      AND mutation.actor_assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
  )
  AND NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
BEGIN SELECT RAISE(ABORT, 'B2 Turn mutation reverse relation is not exact'); END`),
]);

const IMMUTABLE = schemaObject("trigger", "platform_actor_assertion_consumptions_immutable", TABLE_NAME,
  `CREATE TRIGGER platform_actor_assertion_consumptions_immutable
BEFORE UPDATE ON platform_actor_assertion_consumptions
BEGIN SELECT RAISE(ABORT, 'B2 assertion consumption is immutable'); END`);
const RETAINED = schemaObject("trigger", "platform_actor_assertion_consumptions_retained", TABLE_NAME,
  `CREATE TRIGGER platform_actor_assertion_consumptions_retained
BEFORE DELETE ON platform_actor_assertion_consumptions
BEGIN SELECT RAISE(ABORT, 'B2 assertion consumption is retained'); END`);

export const ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS: readonly AssertionConsumptionSchemaObjectV12[] =
  Object.freeze([TABLE, NO_REPLACE, ...REVERSE_GUARDS, IMMUTABLE, RETAINED]);

export const ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "assertion-consumption-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export type AssertionConsumptionInputV12 = Readonly<{
  assertionId: string;
  orgId: string;
  agentId: string;
  sessionId: string;
} & (
  | { consumerKind: "MUTATION"; consumerMutationId: string }
  | {
      consumerKind: "STEERING_EVENT";
      sourceApplicationId: string;
      sourceInstallationId: string;
      sourceConversationId: string;
      sourceEventId: string;
    }
)>;

export interface AssertionConsumptionRoleV12 {
  createTemporalReferralV12(snapshot: FinalV12TemporalSnapshotGuard): FinalV12CapturedTemporalOwner;
  consumeAssertionV12(input: AssertionConsumptionInputV12): void;
  classifyAssertionConsumptionV12(): Readonly<{
    readonly mutationCount: number;
    readonly steeringEventCount: number;
  }>;
  close(): void;
}

export interface AssertionConsumptionFixedStatementsV12 {
  insertConsumption(input: AssertionConsumptionInputV12): void;
  readExactCounts(): Readonly<{
    readonly mutationCount: number;
    readonly steeringEventCount: number;
  }>;
}

export function createAssertionConsumptionRoleV12(
  statements: AssertionConsumptionFixedStatementsV12,
  scope: Readonly<{
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
  }>,
): AssertionConsumptionRoleV12 {
  const exactScope = Object.freeze({
    orgId: scope.orgId,
    agentId: scope.agentId,
    sessionId: scope.sessionId,
  });
  if ([exactScope.orgId, exactScope.agentId, exactScope.sessionId].some(
    (value) => typeof value !== "string" || value.length === 0 || value.includes("\0"),
  )) throw new TypeError("B2 role requires one exact non-empty Session scope");
  let closed = false;
  const facade = Object.create(null) as AssertionConsumptionRoleV12;
  Object.defineProperties(facade, {
    createTemporalReferralV12: {
      enumerable: true,
      value: function capture(this: AssertionConsumptionRoleV12, snapshot: FinalV12TemporalSnapshotGuard): FinalV12CapturedTemporalOwner {
        if (this !== facade || !(!closed)) throw new TypeError("invalid or closed temporal owner");

        const referral = Object.freeze(Object.create(null));
        const contributions = new WeakMap<object, unknown>();
        let validated = false, consumed = false, invalidated = false;
        let validatedFrame: unknown;
        const assertSnapshot = snapshot.assertOwnerSnapshotV12;
        const active = (frame: unknown): void => {
          if (invalidated || !(!closed)) throw new TypeError("invalidated or closed temporal owner");
          if (Reflect.apply(assertSnapshot, snapshot, [frame, facade]) !== undefined) {
            throw new TypeError("snapshot guard must complete synchronously");
          }
        };
        const acceptor = Object.create(null) as FinalV12TemporalOwnerReferralAcceptor;
        Object.defineProperties(acceptor, {
validateOwnerReferralV12: { enumerable:true, value:function(candidate:unknown, frame:unknown, ownerKind:"B1"|"B2"|"B3"):void {
            if (ownerKind !== "B2") throw new TypeError("wrong temporal owner slot");
            if (this !== acceptor || candidate !== referral) throw new TypeError("forged or foreign owner referral");
            if (consumed) throw new TypeError("owner referral already consumed");
            active(frame);
            if (validated && frame !== validatedFrame) throw new TypeError("owner referral belongs to another snapshot");
            validatedFrame=frame; validated=true;
          }},
          consumeOwnerReferralV12: { enumerable:true, value:function(candidate:unknown, frame:unknown):unknown {
            if (this !== acceptor || candidate !== referral) throw new TypeError("forged or foreign owner referral");
            if (consumed) throw new TypeError("owner referral already consumed");
            if (!validated || frame !== validatedFrame) throw new TypeError("owner referral requires prior snapshot validation");
            active(frame); consumed=true;
            const observation = facade.classifyAssertionConsumptionV12();
            active(frame);
            const contribution=Object.freeze(Object.create(null));
            contributions.set(contribution,observation);
            return contribution;
          }},
          validateOwnerContributionV12: { enumerable:true, value:function(contribution:unknown, frame:unknown):void {
            if (this !== acceptor || typeof contribution !== "object" || contribution === null || !contributions.has(contribution)) {
              throw new TypeError("forged or foreign owner contribution");
            }
            active(frame);
            if (frame !== validatedFrame) throw new TypeError("owner contribution belongs to another snapshot");
          }},
          invalidateOwnerReferralV12: { enumerable:true, value:function(candidate:unknown):void {
            if (this !== acceptor || candidate !== referral) throw new TypeError("forged or foreign owner referral");
            invalidated=true;
          }},
        });
        return Object.freeze({referral,acceptor:Object.freeze(acceptor)});
      },
    },
    consumeAssertionV12: {
      enumerable: true,
      value: function consumeAssertionV12(
        this: AssertionConsumptionRoleV12,
        input: AssertionConsumptionInputV12,
      ): void {
        if (this !== facade || closed) throw new TypeError("invalid or closed B2 role");
        if (input.orgId !== exactScope.orgId || input.agentId !== exactScope.agentId ||
            input.sessionId !== exactScope.sessionId) {
          throw new TypeError("B2 assertion consumption is outside the role's exact Session");
        }
        statements.insertConsumption(Object.freeze({ ...input }));
      },
    },
    classifyAssertionConsumptionV12: {
      enumerable: true,
      value: function classifyAssertionConsumptionV12(
        this: AssertionConsumptionRoleV12,
      ): Readonly<{ readonly mutationCount: number; readonly steeringEventCount: number }> {
        if (this !== facade || closed) throw new TypeError("invalid or closed B2 role");
        const counts = statements.readExactCounts();
        if (!Number.isSafeInteger(counts.mutationCount) || counts.mutationCount < 0 ||
            !Number.isSafeInteger(counts.steeringEventCount) || counts.steeringEventCount < 0) {
          throw new TypeError("B2 fixed count projection is corrupt");
        }
        return Object.freeze({
          mutationCount: counts.mutationCount,
          steeringEventCount: counts.steeringEventCount,
        });
      },
    },
    close: {
      enumerable: true,
      value: function close(this: AssertionConsumptionRoleV12): void {
        if (this !== facade) throw new TypeError("invalid B2 role receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
