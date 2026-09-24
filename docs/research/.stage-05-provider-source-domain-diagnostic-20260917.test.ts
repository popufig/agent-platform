// Research source-tuple variation; all original runtime files remain frozen.
/** B3 private fixed ports over the complete real R/P/A/B graph; no production provider. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import type { PublicationBindings } from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/control-plane-publication-kernel.ts";
import {
  canonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts";
import {
  createB3ActionTranscriptRoleV12,
  type B3ActionIdentityV12,
  type B3ActionTranscriptFixedStatementsV12,
  type B3NavigationBaseV12,
  type B3RawEntryRowV12,
  type B3RawSqlValueV12,
  type B3RetainedActionGraphV12,
} from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts";
import {
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS,
  SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES,
} from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts";
import {
  createB3EffectOutboxRoleV12,
  type B3EffectOutboxFixedStatementsV12,
} from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts";
import {
  createSessionRuntimeProducerBridgeV12,
  type SessionRuntimeProducerFixedStatementsV12,
} from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-runtime-producer-v12-bridge.ts";

import { createRealSessionGraphV12 } from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts";
import { grantInteractionForTest, insertInteractionAssertionForTest, insertInteractionMutationForTest,
  insertInteractionClockRow, insertSecondInteractionActorForTest, type InteractionGraphV12 } from "/Users/simon/Documents/code/agent-platform/skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts";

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

const SOURCE = Object.freeze({ application:"provider-application", installation:"provider-installation", conversation:"provider-conversation-42" });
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
  const turn=insertInteractionMutationForTest({...h,r:{...h.r,applicationId:SOURCE.application,installationId:SOURCE.installation,conversationId:SOURCE.conversation}},"11111111-1111-4111-8111-111111111111",1,ingress,"INTERACTION_TURN",bytes(USER_BODY));
  insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...h.S,assertion_id:ingress.assertionId,
    consumer_kind:"MUTATION",consumer_mutation_id:"11111111-1111-4111-8111-111111111111",
    consumer_source_application_id:null,consumer_source_installation_id:null,consumer_source_conversation_id:null,
    consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW});
  insertInteractionClockRow(h,"platform_interaction_events",{...h.S,source_application_id:SOURCE.application,
    source_installation_id:SOURCE.installation,source_conversation_id:SOURCE.conversation,source_event_id:turn.eventId,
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

for (const label of ["node:sqlite", "better-sqlite3"] as const) {
  test(`Stage5 research provider-source identity is distinct on ${label}`, async (context) => {
    const h=await createRealSessionGraphV12(context,label,1,2);
    const driver = realDriver(h);
    try {
      const ingress=insertTurnAndIngress(driver);
      await context.test("provider ingress tuple differs from retained Registry authorization conversation",()=>{
        assert.notEqual(SOURCE.conversation,h.r.conversationId);
        assert.equal(driver.get<{n:number}>("SELECT count(*) AS n FROM web_conversations WHERE conversation_id=?",[SOURCE.conversation])!.n,0);
        assert.equal(driver.get<{conversation_id:string}>("SELECT conversation_id FROM platform_actor_assertions WHERE assertion_id=?",[ingress.assertionId])!.conversation_id,h.r.conversationId);
        assert.equal(driver.get<{v:string}>("SELECT ingress_source_conversation_id AS v FROM mutations WHERE turn_id=?",["11111111-1111-4111-8111-111111111111"])!.v,SOURCE.conversation);
        assert.equal(driver.get<{v:string}>("SELECT source_conversation_id AS v FROM platform_interaction_events WHERE event_kind='INGRESS'")!.v,SOURCE.conversation);
        assert.deepEqual(driver.all("PRAGMA foreign_key_check"),[]);
      });
      const otherSession=h.sessions[1]!.S;
      const otherPse=h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(otherSession));
      for (const attack of [
        "UPDATE mutations SET route_id='partial-route',sandbox_instance_id='sandbox',route_deployment_epoch=1",
        "UPDATE mutations SET lease_deadline_at_ms=lease_deadline_at_ms-1",
      ]) {
        driver.exec("SAVEPOINT malformed_mutation");
        try { assert.throws(() => driver.run(attack), /mutation|CHECK constraint|Turn route attachment requires its complete current lazy activation/); }
        finally { driver.exec("ROLLBACK TO malformed_mutation; RELEASE malformed_mutation"); }
      }
      driver.exec("SAVEPOINT committing_state");
      try {
        driver.run("UPDATE mutations SET status='COMMITTING'");
        assert.equal(driver.get<{ ended_at_ms: number | null }>(
          "SELECT ended_at_ms FROM mutations")?.ended_at_ms, null);
      } finally { driver.exec("ROLLBACK TO committing_state; RELEASE committing_state"); }
      let currentBase: B3NavigationBaseV12 = {
        transcriptVersion: 0, physicalHeadEntryId: null, semanticLeafEntryId: null,
      };
      const statements = actionStatements(driver, () => currentBase);
      const role = createB3ActionTranscriptRoleV12(
        statements,
        driver.scope,
      );
      const userAction: B3ActionIdentityV12 = {
        ...driver.scope,
        actionId: "tac_aaaaaaaaaaaaaaaaaaaaaa",
        actionKind: "TURN_INGRESS_USER", authorKind: "ACTOR",
        originActorId:ingress.actorId, originActorAssertionId:ingress.assertionId, originTraceId:ingress.traceId,
        producerServiceIdentity: null, contributingActorIdsBytes: bytes(JSON.stringify([ingress.actorId])), roundSeq: 1,
        sourceApplicationId:SOURCE.application, sourceInstallationId:SOURCE.installation, sourceConversationId:SOURCE.conversation,
        sourceEventId:ingress.eventId, navigationRequestId: null, actionInputDigest:ingress.digest,
      };
      const replaceCell = <Row extends object>(row: Row, column: keyof Row,
        storageClass: B3RawSqlValueV12["storageClass"], value: B3RawSqlValueV12["value"]): Row =>
        Object.freeze(Object.assign(Object.create(null), row, {
          [column]: Object.freeze(Object.assign(Object.create(null), { storageClass, value })),
        })) as Row;
      await context.test("a real second Session cannot be selected through the first Session role",()=>{
        driver.begin();
        try {
          const changes=driver.get<{n:number}>("SELECT total_changes() AS n")!.n;
          assert.throws(()=>role.writeActionAttemptV12({
            action:{...userAction,sessionId:otherSession.session_id},ownerMutationId:"11111111-1111-4111-8111-111111111111",
            plan:canonicalEntryPlanV12([item("message","user",USER_BODY)]),physicalEntryIds:["foreign-session-entry"],
          }),(error:unknown)=>typeof error==="object"&&error!==null&&"code" in error&&error.code==="FOREIGN_SESSION");
          assert.equal(driver.get<{n:number}>("SELECT total_changes() AS n")!.n,changes);
        } finally {driver.rollback();}
      });
      const rawFaults: readonly ((rows: readonly B3RawEntryRowV12[]) => readonly B3RawEntryRowV12[])[] = [
        () => [],
        (rows) => [...rows, rows[0]!],
        (rows) => [replaceCell(rows[0]!, "org_id", "text", bytes("other-org"))],
        (rows) => [replaceCell(rows[0]!, "entry_id", "text", bytes("other-entry"))],
        (rows) => [replaceCell(rows[0]!, "mutation_sequence", "integer", 2n)],
        (rows) => [replaceCell(rows[0]!, "visibility", "text", bytes("COMMITTED"))],
        (rows) => [replaceCell(rows[0]!, "entry_type", "text", new Uint8Array([0xff]))],
        (rows) => [replaceCell(rows[0]!, "canonical_body_bytes", "blob", bytes('{"content":"changed","timestamp":0}'))],
        (rows) => [replaceCell(rows[0]!, "entry_content_digest", "blob", new Uint8Array(32))],
        (rows) => [replaceCell(rows[0]!, "action_entry_ordinal", "text", bytes("1"))],
      ];
      for (const [index, fault] of rawFaults.entries()) {
        await context.test(`staged RAW1 fault ${index + 1} rejects before sealing or sequence advance`, () => {
        driver.exec("SAVEPOINT raw_row_fault");
        const faultyRole = createB3ActionTranscriptRoleV12(
          actionStatements(driver, () => currentBase, fault), driver.scope);
        try {
          assert.throws(() => faultyRole.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "user", USER_BODY)]), physicalEntryIds: ["entry-user"],
          }), (error: unknown) => typeof error === "object" && error !== null &&
            "code" in error && error.code === "STORED_CORRUPTION");
          assert.equal(driver.get<{ count: number }>(
            "SELECT count(*) AS count FROM platform_transcript_action_attempts")?.count, 0);
          assert.equal(driver.get<{ next_sequence: number }>(
            "SELECT next_sequence FROM mutations")?.next_sequence, 1);
        } finally {
          faultyRole.close();
          driver.exec("ROLLBACK TO raw_row_fault; RELEASE raw_row_fault");
        }
        });
      }
      for (const phase of ["root advance", "post-seal header reread"] as const) {
        await context.test(`staging rejects a failed ${phase} and rolls back the whole unit`, () => {
          const baseStatements = actionStatements(driver, () => currentBase, (rows) => rows, (graph) =>
            phase === "post-seal header reread" && graph.actions.length > 0
              ? Object.freeze(Object.assign(Object.create(null), graph, { firstPlans: Object.freeze([]) })) as B3RetainedActionGraphV12
              : graph);
          const faultyRole = createB3ActionTranscriptRoleV12(
            phase === "root advance" ? { ...baseStatements, advanceMutationSequence() {} } : baseStatements,
            driver.scope);
          driver.begin();
          try {
            assert.throws(() => faultyRole.writeActionAttemptV12({
              action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: canonicalEntryPlanV12([item("message", "user", USER_BODY)]), physicalEntryIds: ["entry-user"],
            }), (error: unknown) => typeof error === "object" && error !== null &&
              "code" in error && error.code === "STORED_CORRUPTION");
          } finally { faultyRole.close(); driver.rollback(); }
          for (const table of ["platform_transcript_actions", "platform_transcript_action_attempts",
            "platform_transcript_action_first_plans", "platform_transcript_entries"]) {
            assert.equal(driver.get<{ count: number }>(`SELECT count(*) AS count FROM ${table}`)!.count, 0);
          }
          assert.equal(driver.get<{ next_sequence: number }>("SELECT next_sequence FROM mutations")!.next_sequence, 1);
          assert.equal(driver.get<{ delivery_state: string }>("SELECT delivery_state FROM platform_interaction_events")!.delivery_state, "ACCEPTED");
        });
      }
      driver.begin();
      const userPlan = canonicalEntryPlanV12([item("message", "user", USER_BODY)]);
      const result = role.writeActionAttemptV12({
        action: userAction,
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        plan: userPlan,
        physicalEntryIds: ["entry-user"],
      });
      assert.equal(result.firstMutationSequence, 1);
      assert.equal(result.nextMutationSequence, 2);
      driver.commit();

      await context.test("same-owner retained first attempt is byte-exact and zero DML", () => {
        driver.begin();
        try {
          const before = driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id");
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          const replay = role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          });
          assert.deepEqual(replay, { ...result, kind: "REPLAYED" });
          assert.deepEqual(driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id"), before);
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          assert.equal(driver.get<{ next_sequence: number }>("SELECT next_sequence FROM mutations")!.next_sequence, 2);
        } finally { driver.rollback(); }
      });

      const graphWith = (graph: B3RetainedActionGraphV12, changed: Partial<B3RetainedActionGraphV12>): B3RetainedActionGraphV12 =>
        Object.freeze(Object.assign(Object.create(null), graph, changed)) as B3RetainedActionGraphV12;
      const retainedFaults: readonly [string, (graph: B3RetainedActionGraphV12) => B3RetainedActionGraphV12][] = [
        ["wrong Action text class", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "org_id", "blob", bytes("o")),
        ]) })],
        ["wrong Action integer class", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "round_seq", "text", bytes("1")),
        ]) })],
        ["unknown Action kind", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "action_kind", "text", bytes("OTHER")),
        ]) })],
        ["noncanonical contributor bytes", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "contributing_actor_ids_bytes", "blob", bytes("[ "+JSON.stringify(ingress.actorId)+" ]")),
        ]) })],
        ["wrong ACTOR contributor", (graph) => graphWith(graph, { actions: Object.freeze([
          replaceCell(graph.actions[0]!, "contributing_actor_ids_bytes", "blob", bytes('["other"]')),
        ]) })],
        ["missing header", (graph) => graphWith(graph, { firstPlans: Object.freeze([]) })],
        ["duplicated header", (graph) => graphWith(graph, { firstPlans: Object.freeze([...graph.firstPlans, ...graph.firstPlans]) })],
        ["missing seal", (graph) => graphWith(graph, { attempts: Object.freeze([]) })],
        ["wrong first owner", (graph) => graphWith(graph, { firstPlans: Object.freeze([
          replaceCell(graph.firstPlans[0]!, "first_owner_mutation_id", "text", bytes("other-owner")),
        ]) })],
        ["wrong first digest", (graph) => graphWith(graph, { firstPlans: Object.freeze([
          replaceCell(graph.firstPlans[0]!, "entry_plan_digest", "blob", new Uint8Array(32)),
        ]) })],
        ["wrong attempt count", (graph) => graphWith(graph, { attempts: Object.freeze([
          replaceCell(graph.attempts[0]!, "expected_entry_count", "integer", 2n),
        ]) })],
        ["wrong attempt interval", (graph) => graphWith(graph, { attempts: Object.freeze([
          replaceCell(graph.attempts[0]!, "first_mutation_sequence", "integer", 2n),
        ]) })],
        ["duplicate owner seal", (graph) => graphWith(graph, { attempts: Object.freeze([...graph.attempts, ...graph.attempts]) })],
        ["foreign seal", (graph) => graphWith(graph, { attempts: Object.freeze([
          replaceCell(graph.attempts[0]!, "agent_id", "text", bytes("foreign-agent")),
        ]) })],
        ["unconsumed source", (graph) => graphWith(graph, { interactionEvents: Object.freeze([
          replaceCell(graph.interactionEvents[0]!, "delivery_state", "text", bytes("ACCEPTED")),
        ]) })],
        ["foreign source actor", (graph) => graphWith(graph, { interactionEvents: Object.freeze([
          replaceCell(graph.interactionEvents[0]!, "origin_actor_id", "text", bytes("foreign-actor")),
        ]) })],
      ];
      for (const [name, fault] of retainedFaults) {
        await context.test(`retained graph rejects ${name} without DML`, () => {
          driver.begin();
          const faultyRole = createB3ActionTranscriptRoleV12(
            actionStatements(driver, () => currentBase, (rows) => rows, fault), driver.scope);
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => faultyRole.writeActionAttemptV12({
              action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: userPlan, physicalEntryIds: ["entry-user"],
            }), (error: unknown) => typeof error === "object" && error !== null &&
              "code" in error && error.code === "STORED_CORRUPTION");
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { faultyRole.close(); driver.rollback(); }
        });
      }

      for (const [name, changed, code] of [
        ["Action trace", { action: { ...userAction, originTraceId: "different-trace" } }, "ACTION_CONFLICT"],
        ["Action id", { action: { ...userAction, actionId: "tac_zzzzzzzzzzzzzzzzzzzzzz" } }, "ACTION_CONFLICT"],
        ["plan bytes", { plan: canonicalEntryPlanV12([item("message", "user", '{"content":"different","timestamp":0}')]) }, "ACTION_CONFLICT"],
        ["physical id", { physicalEntryIds: ["replacement-entry"] }, "ENTRY_CONFLICT"],
      ] as const) {
        await context.test(`same-owner changed ${name} is a zero-DML conflict`, () => {
          driver.begin();
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => role.writeActionAttemptV12({
              action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: userPlan, physicalEntryIds: ["entry-user"], ...changed,
            }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === code);
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { driver.rollback(); }
        });
      }

      driver.exec("SAVEPOINT sealed_plan_append");
      try {
        assert.throws(() => driver.run(`INSERT INTO platform_transcript_entries(
          org_id,agent_id,session_id,entry_id,owner_mutation_id,action_id,
          action_entry_ordinal,mutation_sequence,publication_version,visibility,
          created_at_ms,committed_at_ms,parent_entry_id,entry_type,entry_timestamp,
          message_role,custom_type,leaf_target_entry_id,label_target_entry_id,
          compaction_first_kept_entry_id,canonical_body_bytes,entry_content_digest
        ) SELECT org_id,agent_id,session_id,'extra-sealed-entry',owner_mutation_id,action_id,
          2,2,NULL,'PENDING',${NOW},NULL,parent_entry_id,entry_type,entry_timestamp,
          message_role,custom_type,leaf_target_entry_id,label_target_entry_id,
          compaction_first_kept_entry_id,canonical_body_bytes,entry_content_digest
          FROM platform_transcript_entries WHERE entry_id='entry-user'`), /sealed attempt/);
        assert.equal(driver.get<{ count: number }>(
          "SELECT count(*) AS count FROM platform_transcript_entries")?.count, 1);
      } finally { driver.exec("ROLLBACK TO sealed_plan_append; RELEASE sealed_plan_append"); }

      const runtimeAction: B3ActionIdentityV12 = {
        ...userAction,
        actionId: "tac_bbbbbbbbbbbbbbbbbbbbbb",
        actionKind: "TURN_RUNTIME_OUTPUT", authorKind: "AGENT",
        producerServiceIdentity:h.c.servicePrincipalId, roundSeq: 2,
        sourceApplicationId: null, sourceInstallationId: null,
        sourceConversationId: null, sourceEventId: null, actionInputDigest: null,
      };
      driver.begin();
      const queuedActor=insertSecondInteractionActorForTest(h),queued=insertInteractionAssertionForTest(h,"SESSION_MESSAGE",queuedActor);
      const contributorUnion=JSON.stringify([ingress.actorId,queued.actorId].sort());
      insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...h.S,assertion_id:queued.assertionId,
        consumer_kind:"STEERING_EVENT",consumer_mutation_id:null,consumer_source_application_id:SOURCE.application,
        consumer_source_installation_id:SOURCE.installation,consumer_source_conversation_id:SOURCE.conversation,
        consumer_source_event_id:"evt-queued",consumed_at_ms:0},{consumed_at_ms:NOW});
      insertInteractionClockRow(h,"platform_interaction_events",{...h.S,source_application_id:SOURCE.application,
        source_installation_id:SOURCE.installation,source_conversation_id:SOURCE.conversation,source_event_id:"evt-queued",
        event_kind:"STEERING",canonical_request_bytes:bytes(USER_BODY),canonical_request_digest:ingress.digest,
        accepted_owner_mutation_id:"11111111-1111-4111-8111-111111111111",queue_ordinal:1,origin_actor_id:queued.actorId,
        origin_actor_assertion_id:queued.assertionId,origin_trace_id:queued.traceId,delivery_state:"ACCEPTED",accepted_at_ms:0},{accepted_at_ms:NOW});
      driver.commit();
      const bridge = createSessionRuntimeProducerBridgeV12(
        producerStatements(driver),
        driver.scope,
      );
      driver.begin();
      const referral = bridge.mintRuntimeProducerReferralV12({
        actionId: runtimeAction.actionId,
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        producerEvidenceId: "producer-1", producerServiceIdentity:h.c.servicePrincipalId,
        canonicalMessageBytes: bytes(ASSISTANT_BODY), consumptionNonce: new Uint8Array(32),
      });
      bridge.consumeRuntimeProducerReferralV12(referral);
      assert.throws(() => bridge.consumeRuntimeProducerReferralV12(referral), /replayed/);
      for (const supplied of ["[]", contributorUnion, JSON.stringify([ingress.actorId,ingress.actorId])]) {
        await context.test(`AGENT contributor claim ${supplied} rejects before DML`, () => {
          driver.exec("SAVEPOINT invalid_contributors");
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => role.writeActionAttemptV12({
              action: { ...runtimeAction, contributingActorIdsBytes: bytes(supplied) },
              ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
            }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "ACTION_CONFLICT");
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { driver.exec("ROLLBACK TO invalid_contributors; RELEASE invalid_contributors"); }
        });
      }
      for (const fault of ["duplicate scan", "partial source graph"] as const) {
        await context.test(`AGENT contributor ${fault} rejects before DML`, () => {
          const baseStatements = actionStatements(driver, () => currentBase, (rows) => rows,
            (graph) => fault === "partial source graph" && graph.actions.length === 1 &&
              Buffer.from(graph.actions[0]!.action_id.value as Uint8Array).equals(bytes(userAction.actionId))
              ? graphWith(graph, { firstPlans: Object.freeze([]) }) : graph);
          const faultyRole = createB3ActionTranscriptRoleV12(fault === "duplicate scan" ? {
            ...baseStatements,
            readContributorActions(owner, round, before) {
              const rows = baseStatements.readContributorActions(owner, round, before);
              return Object.freeze([...rows, ...rows]);
            },
          } : baseStatements, driver.scope);
          driver.exec("SAVEPOINT contributor_graph_fault");
          try {
            const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
            assert.throws(() => faultyRole.writeActionAttemptV12({
              action: runtimeAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
              plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
            }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
            assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          } finally { faultyRole.close(); driver.exec("ROLLBACK TO contributor_graph_fault; RELEASE contributor_graph_fault"); }
        });
      }
      const runtime = role.writeActionAttemptV12({
        action: runtimeAction,
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]),
        physicalEntryIds: ["entry-runtime"],
      });
      assert.equal(runtime.firstMutationSequence, 2);
      driver.commit();

      await context.test("older sealed range and consumed Runtime producer replay without DML", () => {
        driver.begin();
        try {
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.equal(role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          }).nextMutationSequence, 2);
          assert.deepEqual(role.writeActionAttemptV12({
            action: runtimeAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
          }), { ...runtime, kind: "REPLAYED" });
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
          assert.equal(driver.get<{ next_sequence: number }>("SELECT next_sequence FROM mutations")!.next_sequence, 3);
        } finally { driver.rollback(); }
      });

      await context.test("retained AGENT union corruption rejects before DML", () => {
        const corruptBytes = bytes(contributorUnion);
        const corruptRole = createB3ActionTranscriptRoleV12(actionStatements(driver, () => currentBase,
          (rows) => rows, (graph) => graph.actions.length === 1 &&
            Buffer.from(graph.actions[0]!.action_id.value as Uint8Array).equals(bytes(runtimeAction.actionId))
            ? graphWith(graph, { actions: Object.freeze([
              replaceCell(graph.actions[0]!, "contributing_actor_ids_bytes", "blob", corruptBytes),
            ]) }) : graph), driver.scope);
        driver.begin();
        try {
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.throws(() => corruptRole.writeActionAttemptV12({
            action: { ...runtimeAction, contributingActorIdsBytes: corruptBytes },
            ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
        } finally { corruptRole.close(); driver.rollback(); }
      });

      await context.test("persisted steering contributes only to subsequent output, not earlier replay", () => {
        driver.begin();
        try {
          const steeringAction: B3ActionIdentityV12 = {
            ...userAction, actionId: "tac_dddddddddddddddddddddd", actionKind: "TURN_STEERING_USER",
            originActorId:queued.actorId, originActorAssertionId:queued.assertionId, originTraceId:queued.traceId,
            contributingActorIdsBytes: bytes(JSON.stringify([queued.actorId])), roundSeq: 2, sourceEventId: "evt-queued",
          };
          assert.equal(role.writeActionAttemptV12({
            action: steeringAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-steering"],
          }).firstMutationSequence, 3);
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.deepEqual(role.writeActionAttemptV12({
            action: runtimeAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-runtime"],
          }), { ...runtime, kind: "REPLAYED" });
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);

          const laterAction: B3ActionIdentityV12 = {
            ...runtimeAction, actionId: "tac_eeeeeeeeeeeeeeeeeeeeee", roundSeq: 2,
            contributingActorIdsBytes: bytes(contributorUnion),
          };
          bridge.consumeRuntimeProducerReferralV12(bridge.mintRuntimeProducerReferralV12({
            actionId: laterAction.actionId, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            producerEvidenceId: "producer-later", producerServiceIdentity:h.c.servicePrincipalId,
            canonicalMessageBytes: bytes(ASSISTANT_BODY), consumptionNonce: new Uint8Array(32).fill(1),
          }));
          const beforeLater = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          assert.throws(() => role.writeActionAttemptV12({
            action: { ...laterAction, contributingActorIdsBytes: bytes(JSON.stringify([ingress.actorId,queued.actorId].sort().reverse())) },
            ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-later"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "ACTION_CONFLICT");
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, beforeLater);
          assert.equal(role.writeActionAttemptV12({
            action: laterAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: canonicalEntryPlanV12([item("message", "assistant", ASSISTANT_BODY)]), physicalEntryIds: ["entry-later"],
          }).firstMutationSequence, 4);
          assert.deepEqual(Buffer.from(driver.get<{ contributors: Uint8Array }>(`SELECT contributing_actor_ids_bytes AS contributors
            FROM platform_transcript_actions WHERE action_id=?`, [laterAction.actionId])!.contributors),
          bytes(contributorUnion));
        } finally { driver.rollback(); }
      });

      const effect = createB3EffectOutboxRoleV12(
        effectStatements(driver),
        driver.scope,
      );
      driver.begin();
      effect.writeEffectIntentV12({
        ownerMutationId: "11111111-1111-4111-8111-111111111111",
        effectId: "effect-1", effectSequence: 1, operationKind: "HTTP_POST",
        canonicalRequestBytes: bytes("{}"), providerIdempotencyKey: "provider-key",
        dispatchClass: "DEFERRED",
      });
      assert.equal(effect.appendEffectAuditV12({
        effectId: "effect-1", auditEventId: "audit-1", servicePrincipalId:h.c.servicePrincipalId,
        auditKind: "AUTHORIZED", canonicalPayloadBytes: bytes("{}"),
      }), 1);
      for(const outcome of ['SUCCEEDED','FAILED'] as const)for(const late of [false,true]){
        const id='effect-'+outcome+'-'+late;
        effect.writeEffectIntentV12({ownerMutationId:'11111111-1111-4111-8111-111111111111',effectId:id,
          effectSequence:(outcome==='SUCCEEDED'?2:4)+(late?1:0),operationKind:'HTTP_POST',canonicalRequestBytes:bytes('{}'),
          providerIdempotencyKey:null,dispatchClass:'SYNCHRONOUS'});
        if(late){
          effect.transitionEffectIntentV12(id,'PENDING','UNKNOWN');
          assert.throws(()=>effect.transitionEffectIntentV12(id,'UNKNOWN',outcome),/honest UNKNOWN audit/u);
          effect.appendEffectAuditV12({effectId:id,auditEventId:id+'-unknown',servicePrincipalId:h.c.servicePrincipalId,
            auditKind:'UNKNOWN',canonicalPayloadBytes:bytes('{}')});
        }
        effect.transitionEffectIntentV12(id,late?'UNKNOWN':'PENDING',outcome);
        const wrong=late?outcome:outcome==='SUCCEEDED'?'LATE_SUCCEEDED':'LATE_FAILED';
        const right=late?(outcome==='SUCCEEDED'?'LATE_SUCCEEDED':'LATE_FAILED'):outcome;
        assert.throws(()=>effect.appendEffectAuditV12({effectId:id,auditEventId:id+'-wrong',servicePrincipalId:h.c.servicePrincipalId,
          auditKind:wrong,canonicalPayloadBytes:bytes('{}')}),/effect audit/u);
        effect.appendEffectAuditV12({effectId:id,auditEventId:id+'-right',servicePrincipalId:h.c.servicePrincipalId,
          auditKind:right,canonicalPayloadBytes:bytes('{}')});
      }
      effect.transitionEffectIntentV12("effect-1", "PENDING", "DISPATCHABLE");
      effect.transitionEffectIntentV12("effect-1", "DISPATCHABLE", "CANCELLED");
      assert.throws(() => effect.transitionEffectIntentV12("effect-1", "CANCELLED", "DISPATCHING"), /transition/);
      driver.commit();

      driver.begin();
      driver.run(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW}
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`);
      driver.run(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`,Object.values(h.S));
      driver.commit();
      assert.throws(() => driver.run(`UPDATE mutations SET ended_at_ms=ended_at_ms+1
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`), /terminal/);
      assert.throws(() => driver.run(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000
        WHERE turn_id='11111111-1111-4111-8111-111111111111'`), /lease/);
      driver.begin();
      const navigation=insertInteractionAssertionForTest(h,"SESSION_TREE_NAVIGATION");
      const navigationBytes=bytes('{"target":null}'),navigationDigest=createHash("sha256").update(navigationBytes).digest();
      insertInteractionClockRow(h,"platform_tree_navigation_requests",{...h.S,navigation_request_id:"tnr_cccccccccccccccccccccc",
        canonical_request_bytes:navigationBytes,canonical_request_digest:navigationDigest,requested_target_entry_id:null,
        canonical_options_bytes:bytes("{}"),caller_summary_text:null,origin_actor_id:navigation.actorId,
        origin_actor_assertion_id:navigation.assertionId,origin_trace_id:navigation.traceId,
        base_transcript_version:0,base_physical_head_entry_id:null,base_semantic_leaf_entry_id:null,
        first_binding_ordinal:1,accepted_at_ms:0},{accepted_at_ms:NOW});
      insertInteractionClockRow(h,"platform_tree_navigation_attempt_bindings",{...h.S,navigation_request_id:"tnr_cccccccccccccccccccccc",
        attempt_ordinal:1,admin_mutation_id:"33333333-3333-4333-8333-333333333333",actor_assertion_id:navigation.assertionId,
        origin_trace_id:navigation.traceId,bound_at_ms:0},{bound_at_ms:NOW});
      insertInteractionMutationForTest(h,"33333333-3333-4333-8333-333333333333",2,navigation,"TREE_NAVIGATION");
      insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...h.S,assertion_id:navigation.assertionId,
        consumer_kind:"MUTATION",consumer_mutation_id:"33333333-3333-4333-8333-333333333333",
        consumer_source_application_id:null,consumer_source_installation_id:null,consumer_source_conversation_id:null,
        consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW});
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);driver.commit();

      const navigationAction: B3ActionIdentityV12 = {
        ...userAction,
        actionId: "tac_cccccccccccccccccccccc",
        actionKind: "ADMIN_TREE_NAVIGATION", roundSeq: 0,
        originActorAssertionId:navigation.assertionId, originTraceId:navigation.traceId,
        sourceApplicationId: null, sourceInstallationId: null,
        sourceConversationId: null, sourceEventId: null,
        navigationRequestId: "tnr_cccccccccccccccccccccc",
        actionInputDigest:navigationDigest,
      };
      currentBase = { transcriptVersion: 1, physicalHeadEntryId: null, semanticLeafEntryId: null };
      driver.begin();
      assert.throws(() => role.writeActionAttemptV12({
        action: navigationAction,
        ownerMutationId: "33333333-3333-4333-8333-333333333333",
        plan: canonicalEntryPlanV12([item("leaf", null, "{}")]),
        physicalEntryIds: ["entry-nav"],
      }), (error: unknown) => typeof error === "object" && error !== null &&
        "code" in error && error.code === "STALE_BASE");
      assert.equal(driver.get<{ next_sequence: number }>(`SELECT next_sequence FROM mutations
        WHERE turn_id='33333333-3333-4333-8333-333333333333'`)?.next_sequence, 1);
      driver.rollback();

      driver.begin();
      currentBase = { transcriptVersion: 0, physicalHeadEntryId: null, semanticLeafEntryId: null };
      role.writeActionAttemptV12({
        action: navigationAction,
        ownerMutationId: "33333333-3333-4333-8333-333333333333",
        plan: canonicalEntryPlanV12([item("leaf", null, "{}")]),
        physicalEntryIds: ["entry-nav"],
      });
      assert.deepEqual(role.classifyActionTranscriptEffectV12(), {
        actionCount: 3, attemptCount: 3, entryCount: 3, effectCount: 5, auditCount: 7,
      });
      driver.commit();

      await context.test("source tuple is preserved through committed Action and steering consumption",()=>{
        assert.equal(driver.get<{v:string}>("SELECT source_conversation_id AS v FROM platform_transcript_actions WHERE action_id=?",[userAction.actionId])!.v,SOURCE.conversation);
        assert.equal(driver.get<{v:string}>("SELECT consumer_source_conversation_id AS v FROM platform_actor_assertion_consumptions WHERE assertion_id=?",[queued.assertionId])!.v,SOURCE.conversation);
        assert.equal(driver.get<{n:number}>("SELECT count(*) AS n FROM web_session_bindings WHERE conversation_id=?",[SOURCE.conversation])!.n,0);
        assert.deepEqual(driver.all("PRAGMA foreign_key_check"),[]);
      });
      const b3Names = [...SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES];

      await context.test("same-owner navigation replay and cross-owner ingress refusal are zero DML", () => {
        driver.begin();
        try {
          const changes = driver.get<{ count: number }>("SELECT total_changes() AS count")!.count;
          const replay = role.writeActionAttemptV12({
            action: navigationAction, ownerMutationId: "33333333-3333-4333-8333-333333333333",
            plan: canonicalEntryPlanV12([item("leaf", null, "{}")]), physicalEntryIds: ["entry-nav"],
          });
          assert.equal(replay.kind, "REPLAYED");
          assert.deepEqual(replay.physicalEntryIds, ["entry-nav"]);
          assert.throws(() => role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "11111111-1111-4111-8111-111111111111",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRONG_OWNER");
          assert.throws(() => role.writeActionAttemptV12({
            action: userAction, ownerMutationId: "33333333-3333-4333-8333-333333333333",
            plan: userPlan, physicalEntryIds: ["entry-user"],
          }), (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRONG_OWNER");
          assert.equal(driver.get<{ count: number }>("SELECT total_changes() AS count")!.count, changes);
        } finally { driver.rollback(); }
      });

      // Conflict replacement must fail before deleting the occupied row, even
      // when SQLite does not invoke recursive DELETE triggers for REPLACE.
      for (const recursive of [0, 1]) {
        driver.exec(`PRAGMA recursive_triggers=${recursive}`);
        driver.exec("SAVEPOINT occupied_publication");
        try {
          driver.run(`UPDATE platform_transcript_entries
            SET visibility='COMMITTED',publication_version=1,committed_at_ms=${NOW}
            WHERE entry_id='entry-user'`);
          const before = driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id");
          assert.throws(() => driver.run(`UPDATE OR REPLACE platform_transcript_entries
            SET visibility='COMMITTED',publication_version=1,committed_at_ms=${NOW}
            WHERE entry_id='entry-nav'`), /publication slot/);
          assert.deepEqual(driver.all("SELECT * FROM platform_transcript_entries ORDER BY storage_row_id"), before);
        } finally { driver.exec("ROLLBACK TO occupied_publication; RELEASE occupied_publication"); }
      }
      driver.exec("PRAGMA recursive_triggers=ON");
      const placeholders = b3Names.map(() => "?").join(",");
      const stored = driver.all<{ type: string; name: string; table_name: string; sql: string }>(
        `SELECT type,name,tbl_name AS table_name,sql FROM sqlite_schema
         WHERE sql IS NOT NULL AND (name IN (${placeholders}) OR tbl_name IN (${placeholders}))
         ORDER BY type COLLATE BINARY,name COLLATE BINARY`, [...b3Names, ...b3Names])
        .map((row) => ({ ...row }));
      const expected = [...SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS]
        .sort((left, right) => left.type.localeCompare(right.type) || left.name.localeCompare(right.name))
        .map((entry) => ({ type: entry.type, name: entry.name, table_name: entry.table, sql: entry.sql }));
      assert.deepEqual(stored, expected);
      assert.deepEqual(driver.all("SELECT name FROM sqlite_schema WHERE name='sqlite_sequence'"), []);
      assert.throws(() => driver.run("DELETE FROM platform_transcript_entries"), /retained/);
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);
      assert.deepEqual(h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(otherSession)),otherPse);
      assert.deepEqual(h.all("SELECT * FROM mutations WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(otherSession)),[]);
      await context.test("closed Action, effect and producer roles reject before DML",()=>{
        const changes=driver.get<{n:number}>("SELECT total_changes() AS n")!.n;
        role.close();effect.close();bridge.close();
        assert.throws(()=>role.classifyActionTranscriptEffectV12(),/invalid or closed/u);
        assert.throws(()=>effect.transitionEffectIntentV12("effect-1","PENDING","DISPATCHABLE"),/invalid or closed/u);
        assert.throws(()=>bridge.consumeRuntimeProducerReferralV12(referral),/invalid or closed/u);
        assert.equal(driver.get<{n:number}>("SELECT total_changes() AS n")!.n,changes);
      });
    } finally {
      if (driver.transaction) driver.rollback();
      driver.close();
    }
  });
}
