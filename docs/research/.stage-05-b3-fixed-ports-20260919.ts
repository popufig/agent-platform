// GENERATED private test ports only; not a production provider or new authority.
/** B3 private fixed ports over the complete real R/P/A/B graph; no production provider. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import type { PublicationBindings } from "../../skeleton/runtime/src/platform/control-plane-publication-kernel.ts";
import {
  canonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts";
import {
  createB3ActionTranscriptRoleV12,
  type B3ActionIdentityV12,
  type B3ActionTranscriptFixedStatementsV12,
  type B3NavigationBaseV12,
  type B3RawEntryRowV12,
  type B3RawSqlValueV12,
  type B3RetainedActionGraphV12,
} from "../../skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts";
import {
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS,
  SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES,
} from "../../skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts";
import {
  createB3EffectOutboxRoleV12,
  type B3EffectOutboxFixedStatementsV12,
} from "../../skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts";
import {
  createSessionRuntimeProducerBridgeV12,
  type SessionRuntimeProducerFixedStatementsV12,
} from "../../skeleton/runtime/src/platform/session-runtime-producer-v12-bridge.ts";

import { createRealSessionGraphV12 } from "../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts";
import { grantInteractionForTest, insertInteractionAssertionForTest, insertInteractionMutationForTest,
  insertInteractionClockRow, insertSecondInteractionActorForTest, type InteractionGraphV12 } from "../../skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts";

interface Driver {
  readonly graph: InteractionGraphV12;
  readonly scope: Readonly<{orgId:string;agentId:string;sessionId:string}>;
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): number;
  get<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  all<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  allBigInt(sql: string, bindings?: PublicationBindings): readonly Record<string, unknown>[];
  begin(): void;
  commit(): void;
  rollback(): void;
  close(): void;
}

function realDriver(graph: InteractionGraphV12): Driver {
  const db=graph.db;
  return {
    graph,scope:{orgId:graph.S.org_id,agentId:graph.S.agent_id,sessionId:graph.S.session_id},
    get transaction(){return "isTransaction" in db?db.isTransaction:db.inTransaction;},
    exec:sql=>db.exec(sql),
    run(sql,values=[]){return Number(db.prepare(sql).run(...values).changes);},
    get:(sql,values=[])=>db.prepare(sql).get(...values) as never,
    all:(sql,values=[])=>db.prepare(sql).all(...values) as never,
    allBigInt(sql,values=[]){const q=db.prepare(sql);if("setReadBigInts" in q)q.setReadBigInts(true);else q.safeIntegers(true);return q.all(...values) as Record<string,unknown>[];},
    begin:()=>db.exec("BEGIN IMMEDIATE"),commit:()=>db.exec("COMMIT"),rollback:()=>db.exec("ROLLBACK"),close:()=>db.close(),
  };
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const TIMESTAMP = "2026-08-20T01:02:03.004Z";
const USER_BODY = '{"content":"hi","timestamp":0}';
const ASSISTANT_BODY = '{"api":"openai-responses","content":[],"model":"gpt-test","provider":"openai","stopReason":"stop","timestamp":1,"usage":{}}';
const bytes = (value: string): Uint8Array => Buffer.from(value, "utf8");

function insertTurnAndIngress(driver: Driver) {
  const h=driver.graph;
  for(const action of ["SESSION_MESSAGE","SESSION_TREE_NAVIGATION"] as const)grantInteractionForTest(h,action);
  driver.begin();
  const ingress=insertInteractionAssertionForTest(h,"SESSION_MESSAGE");
  const turn=insertInteractionMutationForTest(h,"11111111-1111-4111-8111-111111111111",1,ingress,"INTERACTION_TURN",bytes(USER_BODY));
  insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...h.S,assertion_id:ingress.assertionId,
    consumer_kind:"MUTATION",consumer_mutation_id:"11111111-1111-4111-8111-111111111111",
    consumer_source_application_id:null,consumer_source_installation_id:null,consumer_source_conversation_id:null,
    consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW});
  insertInteractionClockRow(h,"platform_interaction_events",{...h.S,source_application_id:h.r.applicationId,
    source_installation_id:h.r.installationId,source_conversation_id:h.r.conversationId,source_event_id:turn.eventId,
    event_kind:"INGRESS",canonical_request_bytes:bytes(USER_BODY),canonical_request_digest:turn.digest,
    accepted_owner_mutation_id:"11111111-1111-4111-8111-111111111111",queue_ordinal:null,origin_actor_id:ingress.actorId,
    origin_actor_assertion_id:ingress.assertionId,origin_trace_id:ingress.traceId,delivery_state:"ACCEPTED",accepted_at_ms:0},{accepted_at_ms:NOW});
  assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);driver.commit();
  return {...ingress,...turn};
}

function references(item: EntryPlanItemInputV12): readonly EntryPlanReferenceV12[] {
  return [item.parent, item.leafTarget, item.labelTarget, item.compactionFirstKept];
}

function actionStatements(
  driver: Driver,
  currentNavigationBase: () => B3NavigationBaseV12,
  inspectRows: (rows: readonly B3RawEntryRowV12[]) => readonly B3RawEntryRowV12[] = (rows) => rows,
  inspectGraph: (graph: B3RetainedActionGraphV12) => B3RetainedActionGraphV12 = (graph) => graph,
): B3ActionTranscriptFixedStatementsV12 {
  const scopeValues=Object.values(driver.scope);
  const readRows = <Key extends string>(
    table: string, columns: readonly Key[], predicate: string, bindings: PublicationBindings,
  ): readonly Readonly<Record<Key, B3RawSqlValueV12>>[] => {
    assert.equal(driver.transaction, true);
    const projection = columns.map((column) => `typeof(row.${column}) AS ${column}_class,
      CASE WHEN typeof(row.${column})='text' THEN CAST(row.${column} AS BLOB)
        ELSE row.${column} END AS ${column}_value`).join(",");
    return Object.freeze(driver.allBigInt(`SELECT ${projection} FROM main.${table} AS row
      WHERE row.org_id=? COLLATE BINARY AND row.agent_id=? COLLATE BINARY
        AND row.session_id=? COLLATE BINARY AND (${predicate})
      ORDER BY ${columns.map((column) => `row.${column}`).join(",")}`, [...scopeValues,...bindings]).map((native) => {
      const raw: Record<string, B3RawSqlValueV12> = Object.create(null);
      for (const column of columns) raw[column] = Object.freeze(Object.assign(Object.create(null), {
        storageClass: native[`${column}_class`], value: native[`${column}_value`],
      })) as B3RawSqlValueV12;
      return Object.freeze(raw) as Readonly<Record<Key, B3RawSqlValueV12>>;
    }));
  };
  return {
    readContributorActions(ownerMutationId, roundSeq, beforeMutationSequence) {
      return readRows("platform_transcript_actions", [
        "org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id",
        "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes",
        "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id",
        "navigation_request_id", "action_input_digest", "created_at_ms",
      ], `row.author_kind='ACTOR' AND row.round_seq<=? AND (
        EXISTS (SELECT 1 FROM main.platform_transcript_action_attempts AS attempt
          WHERE attempt.org_id=row.org_id COLLATE BINARY AND attempt.agent_id=row.agent_id COLLATE BINARY
            AND attempt.session_id=row.session_id COLLATE BINARY AND attempt.action_id=row.action_id COLLATE BINARY
            AND attempt.owner_mutation_id=? COLLATE BINARY AND attempt.first_mutation_sequence<?)
        OR EXISTS (SELECT 1 FROM main.platform_transcript_entries AS entry
          WHERE entry.org_id=row.org_id COLLATE BINARY AND entry.agent_id=row.agent_id COLLATE BINARY
            AND entry.session_id=row.session_id COLLATE BINARY AND entry.action_id=row.action_id COLLATE BINARY
            AND entry.owner_mutation_id=? COLLATE BINARY AND entry.mutation_sequence<?))`,
      [roundSeq, ownerMutationId, beforeMutationSequence, ownerMutationId, beforeMutationSequence]);
    },
    readRetainedActionGraph(action) {
      return inspectGraph(Object.freeze(Object.assign(Object.create(null), {
        actions: readRows("platform_transcript_actions", [
          "org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id",
          "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes",
          "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id",
          "navigation_request_id", "action_input_digest", "created_at_ms",
        ], `row.action_id=? COLLATE BINARY OR (row.source_application_id=? COLLATE BINARY
          AND row.source_installation_id=? COLLATE BINARY AND row.source_conversation_id=? COLLATE BINARY
          AND row.source_event_id=? COLLATE BINARY) OR row.navigation_request_id=? COLLATE BINARY`,
        [action.actionId, action.sourceApplicationId, action.sourceInstallationId, action.sourceConversationId,
          action.sourceEventId, action.navigationRequestId]),
        firstPlans: readRows("platform_transcript_action_first_plans", [
          "org_id", "agent_id", "session_id", "action_id", "first_owner_mutation_id", "expected_entry_count",
          "entry_plan_digest", "sealed_at_ms",
        ], "row.action_id=? COLLATE BINARY", [action.actionId]),
        attempts: readRows("platform_transcript_action_attempts", [
          "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "expected_entry_count",
          "entry_plan_digest", "first_mutation_sequence", "next_mutation_sequence", "sealed_at_ms",
        ], "row.action_id=? COLLATE BINARY", [action.actionId]),
        interactionEvents: readRows("platform_interaction_events", [
          "org_id", "agent_id", "session_id", "source_application_id", "source_installation_id", "source_conversation_id",
          "source_event_id", "event_kind", "canonical_request_bytes", "canonical_request_digest", "accepted_owner_mutation_id",
          "queue_ordinal", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "delivery_state", "accepted_at_ms",
        ], `row.source_application_id=? COLLATE BINARY AND row.source_installation_id=? COLLATE BINARY
          AND row.source_conversation_id=? COLLATE BINARY AND row.source_event_id=? COLLATE BINARY`,
        [action.sourceApplicationId, action.sourceInstallationId, action.sourceConversationId, action.sourceEventId]),
        navigationRequests: readRows("platform_tree_navigation_requests", [
          "org_id", "agent_id", "session_id", "navigation_request_id", "canonical_request_bytes", "canonical_request_digest",
          "requested_target_entry_id", "canonical_options_bytes", "caller_summary_text", "origin_actor_id",
          "origin_actor_assertion_id", "origin_trace_id", "base_transcript_version", "base_physical_head_entry_id",
          "base_semantic_leaf_entry_id", "first_binding_ordinal", "accepted_at_ms",
        ], "row.navigation_request_id=? COLLATE BINARY", [action.navigationRequestId]),
        runtimeProducers: readRows("platform_transcript_runtime_producers", [
          "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "producer_evidence_id",
          "producer_service_identity", "canonical_message_bytes", "canonical_message_digest", "consumption_nonce", "consumed_at_ms",
        ], "row.action_id=? COLLATE BINARY", [action.actionId]),
      })) as B3RetainedActionGraphV12);
    },
    readNextMutationSequence(ownerMutationId) {
      assert.equal(driver.transaction, true);
      const row = driver.get<{ next_sequence: number }>(`SELECT next_sequence FROM mutations
        WHERE org_id=? AND agent_id=? AND session_id=? AND turn_id=?
          AND status='RUNNING' AND lease_deadline_at_ms>${NOW}`, [...scopeValues,ownerMutationId]);
      return row?.next_sequence ?? null;
    },
    readNavigationBases(navigationRequestId) {
      assert.equal(driver.transaction, true);
      const row = driver.get<{
        base_transcript_version: number;
        base_physical_head_entry_id: string | null;
        base_semantic_leaf_entry_id: string | null;
      }>(`SELECT base_transcript_version, base_physical_head_entry_id,
          base_semantic_leaf_entry_id FROM platform_tree_navigation_requests
        WHERE org_id=? AND agent_id=? AND session_id=? AND navigation_request_id=?`,
      [...scopeValues,navigationRequestId]);
      assert.ok(row);
      return Object.freeze({
        request: Object.freeze({
          transcriptVersion: row.base_transcript_version,
          physicalHeadEntryId: row.base_physical_head_entry_id,
          semanticLeafEntryId: row.base_semantic_leaf_entry_id,
        }),
        current: Object.freeze({ ...currentNavigationBase() }),
      });
    },
    validateExternalReferences(_action, _ownerMutationId, items) {
      assert.equal(driver.transaction, true);
      return items.every((item) => references(item).every((reference) => {
        if (reference === null || reference.kind === "PLAN_LOCAL") return true;
        const row = driver.get<{ count: number }>(`SELECT count(*) AS count
          FROM platform_transcript_entries
          WHERE org_id=? AND agent_id=? AND session_id=? AND entry_id=?`,
        [...scopeValues,reference.entryId]);
        const base = currentNavigationBase();
        return row?.count === 1 || reference.entryId === base.physicalHeadEntryId ||
          reference.entryId === base.semanticLeafEntryId;
      }));
    },
    insertActionAndConsumeSource(action) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_actions(
        org_id,agent_id,session_id,action_id,action_kind,author_kind,
        origin_actor_id,origin_actor_assertion_id,origin_trace_id,
        producer_service_identity,contributing_actor_ids_bytes,round_seq,
        source_application_id,source_installation_id,source_conversation_id,
        source_event_id,navigation_request_id,action_input_digest,created_at_ms
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,${NOW})`, [
        action.orgId, action.agentId, action.sessionId, action.actionId,
        action.actionKind, action.authorKind, action.originActorId,
        action.originActorAssertionId, action.originTraceId,
        action.producerServiceIdentity, action.contributingActorIdsBytes, action.roundSeq,
        action.sourceApplicationId, action.sourceInstallationId, action.sourceConversationId,
        action.sourceEventId, action.navigationRequestId, action.actionInputDigest,
      ]);
      if (action.sourceEventId !== null) {
        assert.equal(driver.run(`UPDATE platform_interaction_events SET delivery_state='CONSUMED'
          WHERE org_id=? AND agent_id=? AND session_id=?
            AND source_application_id=? AND source_installation_id=?
            AND source_conversation_id=? AND source_event_id=? AND delivery_state='ACCEPTED'`, [
          action.orgId, action.agentId, action.sessionId, action.sourceApplicationId,
          action.sourceInstallationId, action.sourceConversationId, action.sourceEventId,
        ]), 1);
      }
    },
    insertEntry(row) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_entries(
        org_id,agent_id,session_id,entry_id,owner_mutation_id,action_id,
        action_entry_ordinal,mutation_sequence,publication_version,visibility,
        created_at_ms,committed_at_ms,parent_entry_id,entry_type,entry_timestamp,
        message_role,custom_type,leaf_target_entry_id,label_target_entry_id,
        compaction_first_kept_entry_id,canonical_body_bytes,entry_content_digest
      ) VALUES (?,?,?,?,?,?,?,?,NULL,'PENDING',${NOW},NULL,?,?,?,?,?,?,?,?,?,?)`, [
        row.action.orgId, row.action.agentId, row.action.sessionId, row.entryId,
        row.ownerMutationId, row.action.actionId, row.actionEntryOrdinal,
        row.mutationSequence, row.parentEntryId, row.entryType, row.entryTimestamp,
        row.messageRole, row.customType, row.leafTargetEntryId, row.labelTargetEntryId,
        row.compactionFirstKeptEntryId, row.canonicalBodyBytes, row.entryContentDigest,
      ]);
    },
    readAttemptEntryRows(actionId, ownerMutationId) {
      assert.equal(driver.transaction, true);
      const columns = [
        "storage_row_id", "org_id", "agent_id", "session_id", "entry_id", "owner_mutation_id", "action_id",
        "action_entry_ordinal", "mutation_sequence", "publication_version", "visibility", "created_at_ms",
        "committed_at_ms", "parent_entry_id", "entry_type", "entry_timestamp", "message_role", "custom_type",
        "leaf_target_entry_id", "label_target_entry_id", "compaction_first_kept_entry_id",
        "canonical_body_bytes", "entry_content_digest",
      ] as const;
      const projection = columns.map((column) => `typeof(entry.${column}) AS ${column}_class,
        CASE WHEN typeof(entry.${column})='text' THEN CAST(entry.${column} AS BLOB)
          ELSE entry.${column} END AS ${column}_value`).join(",");
      const rows = driver.allBigInt(`SELECT ${projection} FROM main.platform_transcript_entries AS entry
        WHERE entry.org_id=? COLLATE BINARY AND entry.agent_id=? COLLATE BINARY
          AND entry.session_id=? COLLATE BINARY AND entry.action_id=? COLLATE BINARY
          AND entry.owner_mutation_id=? COLLATE BINARY ORDER BY entry.action_entry_ordinal`,
      [...scopeValues,actionId, ownerMutationId]).map((row) => {
        const raw: Record<string, B3RawSqlValueV12> = Object.create(null);
        for (const column of columns) raw[column] = Object.freeze(Object.assign(Object.create(null), {
          storageClass: row[`${column}_class`], value: row[`${column}_value`],
        })) as B3RawSqlValueV12;
        return Object.freeze(raw) as B3RawEntryRowV12;
      });
      return inspectRows(Object.freeze(rows));
    },
    insertAttemptSeal(row) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_action_attempts VALUES (
        ?,?,?,?,?,?,?,?,?,${NOW})`, [
        row.action.orgId, row.action.agentId, row.action.sessionId, row.action.actionId,
        row.ownerMutationId, row.expectedEntryCount, row.entryPlanDigest,
        row.firstMutationSequence, row.nextMutationSequence,
      ]);
    },
    advanceMutationSequence(ownerMutationId, firstMutationSequence, nextMutationSequence) {
      assert.equal(driver.run(`UPDATE mutations SET next_sequence=?
        WHERE org_id=? AND agent_id=? AND session_id=?
          AND turn_id=? AND next_sequence=?`,
      [nextMutationSequence,...scopeValues, ownerMutationId, firstMutationSequence]), 1);
    },
    insertFirstPlan(row) {
      assert.equal(driver.transaction, true);
      driver.run(`INSERT INTO platform_transcript_action_first_plans VALUES (
        ?,?,?,?,?,?,?,${NOW})`, [
        row.action.orgId, row.action.agentId, row.action.sessionId, row.action.actionId,
        row.firstOwnerMutationId, row.expectedEntryCount, row.entryPlanDigest,
      ]);
    },
    readExactClassification() {
      assert.equal(driver.transaction, true);
      const row = driver.get<{
        action_count: number; attempt_count: number; first_plan_count: number;
        entry_count: number; effect_count: number; audit_count: number;
      }>(`WITH exact_scope(org_id,agent_id,session_id) AS (VALUES (?,?,?))
        SELECT
          (SELECT count(*) FROM platform_transcript_actions, exact_scope
            WHERE platform_transcript_actions.org_id=exact_scope.org_id
              AND platform_transcript_actions.agent_id=exact_scope.agent_id
              AND platform_transcript_actions.session_id=exact_scope.session_id) action_count,
          (SELECT count(*) FROM platform_transcript_action_attempts, exact_scope
            WHERE platform_transcript_action_attempts.org_id=exact_scope.org_id
              AND platform_transcript_action_attempts.agent_id=exact_scope.agent_id
              AND platform_transcript_action_attempts.session_id=exact_scope.session_id) attempt_count,
          (SELECT count(*) FROM platform_transcript_action_first_plans, exact_scope
            WHERE platform_transcript_action_first_plans.org_id=exact_scope.org_id
              AND platform_transcript_action_first_plans.agent_id=exact_scope.agent_id
              AND platform_transcript_action_first_plans.session_id=exact_scope.session_id) first_plan_count,
          (SELECT count(*) FROM platform_transcript_entries, exact_scope
            WHERE platform_transcript_entries.org_id=exact_scope.org_id
              AND platform_transcript_entries.agent_id=exact_scope.agent_id
              AND platform_transcript_entries.session_id=exact_scope.session_id) entry_count,
          (SELECT count(*) FROM platform_effect_intents, exact_scope
            WHERE platform_effect_intents.org_id=exact_scope.org_id
              AND platform_effect_intents.agent_id=exact_scope.agent_id
              AND platform_effect_intents.session_id=exact_scope.session_id) effect_count,
          (SELECT count(*) FROM platform_effect_audit_events, exact_scope
            WHERE platform_effect_audit_events.org_id=exact_scope.org_id
              AND platform_effect_audit_events.agent_id=exact_scope.agent_id
              AND platform_effect_audit_events.session_id=exact_scope.session_id) audit_count`,scopeValues);
      assert.ok(row);
      return Object.freeze({
        actionCount: row.action_count, attemptCount: row.attempt_count,
        firstPlanCount: row.first_plan_count, entryCount: row.entry_count,
        effectCount: row.effect_count, auditCount: row.audit_count,
      });
    },
  };
}

function effectStatements(driver: Driver): B3EffectOutboxFixedStatementsV12 {
  return {
    insertEffectIntent(row) {
      driver.run(`INSERT INTO platform_effect_intents VALUES (
        ?,?,?,?,?,?,?,?,?,?,?, 'PENDING',${NOW},${NOW})`, [
        row.orgId, row.agentId, row.sessionId, row.ownerMutationId, row.effectId,
        row.effectSequence, row.operationKind, row.canonicalRequestBytes,
        row.requestDigest, row.providerIdempotencyKey, row.dispatchClass,
      ]);
    },
    transitionEffectIntent(row) {
      return driver.get<{ state: string }>(`UPDATE platform_effect_intents
        SET state=?,updated_at_ms=${NOW}
        WHERE org_id=? AND agent_id=? AND session_id=? AND effect_id=? AND state=?
        RETURNING state`, [row.next, row.orgId, row.agentId, row.sessionId, row.effectId, row.expected])?.state === row.next;
    },
    appendEffectAudit(row) {
      const result = driver.get<{ audit_sequence: number }>(`INSERT INTO platform_effect_audit_events(
        org_id,agent_id,session_id,effect_id,audit_sequence,audit_event_id,
        service_principal_id,audit_kind,canonical_payload_bytes,payload_digest,observed_at_ms
      ) SELECT ?,?,?,?,COALESCE(max(audit_sequence)+1,1),?,?,?,?,?,${NOW}
        FROM platform_effect_audit_events
        WHERE org_id=? AND agent_id=? AND session_id=? AND effect_id=?
        RETURNING audit_sequence`, [
        row.orgId, row.agentId, row.sessionId, row.effectId, row.auditEventId,
        row.servicePrincipalId, row.auditKind, row.canonicalPayloadBytes, row.payloadDigest,
        row.orgId, row.agentId, row.sessionId, row.effectId,
      ]);
      return result?.audit_sequence ?? -1;
    },
  };
}

function producerStatements(driver: Driver): SessionRuntimeProducerFixedStatementsV12 {
  return {
    insertRuntimeProducer(row) {
      driver.run(`INSERT INTO platform_transcript_runtime_producers VALUES (
        ?,?,?,?,?,?,?,?,?,?,${NOW})`, [
        row.orgId, row.agentId, row.sessionId, row.actionId, row.ownerMutationId,
        row.producerEvidenceId, row.producerServiceIdentity, row.canonicalMessageBytes,
        row.canonicalMessageDigest, row.consumptionNonce,
      ]);
    },
  };
}

function item(
  entryType: string,
  messageRole: string | null,
  body: string,
  changes: Partial<EntryPlanItemInputV12> = {},
): EntryPlanItemInputV12 {
  return Object.freeze({
    ordinal: 1, parent: null, entryType, entryTimestamp: TIMESTAMP,
    messageRole, customType: null, leafTarget: null, labelTarget: null,
    compactionFirstKept: null, canonicalBodyBytes: bytes(body), ...changes,
  });
}

export {realDriver,actionStatements,item};
