/** B2 over complete real R/P/A/B parents; inline fixed adapters are test-only. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS, createAssertionConsumptionRoleV12,
  type AssertionConsumptionFixedStatementsV12, type AssertionConsumptionInputV12 } from "./assertion-consumption-v12.ts";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { grantInteractionForTest, insertInteractionAssertionForTest, insertInteractionMutationForTest,
  insertInteractionClockRow, insertSecondInteractionActorForTest, INTERACTION_TEST_NOW as NOW,
  type InteractionGraphV12 } from "./session-interaction-v12-real-parent-test-support.ts";

function statements(h: InteractionGraphV12): AssertionConsumptionFixedStatementsV12 {
  return {
    insertConsumption(input: AssertionConsumptionInputV12) {
      assert.equal("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction, true);
      const mutation = input.consumerKind === "MUTATION";
      insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{
        assertion_id:input.assertionId,org_id:input.orgId,agent_id:input.agentId,session_id:input.sessionId,
        consumer_kind:input.consumerKind,consumer_mutation_id:mutation?input.consumerMutationId:null,
        consumer_source_application_id:mutation?null:input.sourceApplicationId,
        consumer_source_installation_id:mutation?null:input.sourceInstallationId,
        consumer_source_conversation_id:mutation?null:input.sourceConversationId,
        consumer_source_event_id:mutation?null:input.sourceEventId,consumed_at_ms:0},{consumed_at_ms:NOW});
    },
    readExactCounts() {
      assert.equal("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction, true);
      const row=h.all("SELECT count(CASE WHEN consumer_kind='MUTATION' THEN 1 END) AS m,count(CASE WHEN consumer_kind='STEERING_EVENT' THEN 1 END) AS s FROM platform_actor_assertion_consumptions WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(h.S))[0]!;
      return {mutationCount:Number(row.m),steeringEventCount:Number(row.s)};
    },
  };
}

for(const driver of ["node:sqlite","better-sqlite3"] as const) {
  test(driver+": B2 complete real parents, XOR, reverse relations, actor and Session boundaries",async t=>{
    const h=await createRealSessionGraphV12(t,driver,1,2),{db,S}=h;
    try {
      for(const action of ["SESSION_MESSAGE","SESSION_RESUME"] as const) grantInteractionForTest(h,action);
      const scope={orgId:S.org_id,agentId:S.agent_id,sessionId:S.session_id};
      const role=createAssertionConsumptionRoleV12(statements(h),scope);
      db.exec("BEGIN IMMEDIATE");
      const resume=insertInteractionAssertionForTest(h,"SESSION_RESUME"),resumeId=randomUUID();
      insertInteractionMutationForTest(h,resumeId,1,resume,"RESUME_EVENT");
      assert.throws(()=>insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{
        ...S,assertion_id:resume.assertionId,consumer_kind:"MUTATION",consumer_mutation_id:resumeId,
        consumer_source_application_id:"partial",consumer_source_installation_id:null,
        consumer_source_conversation_id:null,consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW}),/CHECK constraint/u);
      role.consumeAssertionV12({...scope,assertionId:resume.assertionId,consumerKind:"MUTATION",consumerMutationId:resumeId});
      assert.deepEqual(role.classifyAssertionConsumptionV12(),{mutationCount:1,steeringEventCount:0});
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
      db.exec("BEGIN IMMEDIATE");
      db.prepare("UPDATE mutations SET status='ABORTED',ended_at_ms="+NOW+" WHERE turn_id=?").run(resumeId);
      db.prepare("UPDATE platform_session_execution SET current_admin_operation_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(...Object.values(S));
      db.exec("COMMIT");

      db.exec("BEGIN IMMEDIATE");
      const ingress=insertInteractionAssertionForTest(h,"SESSION_MESSAGE"),turnId=randomUUID();
      const turn=insertInteractionMutationForTest(h,turnId,2,ingress,"INTERACTION_TURN");
      role.consumeAssertionV12({...scope,assertionId:ingress.assertionId,consumerKind:"MUTATION",consumerMutationId:turnId});
      const base={...S,source_application_id:h.r.applicationId,source_installation_id:h.r.installationId,
        source_conversation_id:h.r.conversationId,accepted_owner_mutation_id:turnId,delivery_state:"ACCEPTED",accepted_at_ms:0};
      insertInteractionClockRow(h,"platform_interaction_events",{...base,source_event_id:turn.eventId,event_kind:"INGRESS",
        canonical_request_bytes:Buffer.from("{}"),canonical_request_digest:turn.digest,queue_ordinal:null,
        origin_actor_id:ingress.actorId,origin_actor_assertion_id:ingress.assertionId,origin_trace_id:ingress.traceId},{accepted_at_ms:NOW});
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");

      db.exec("BEGIN IMMEDIATE");
      const secondActor=insertSecondInteractionActorForTest(h);
      const steer=insertInteractionAssertionForTest(h,"SESSION_MESSAGE",secondActor);
      assert.notEqual(steer.actorId,ingress.actorId);
      const steering={...base,source_event_id:"steering-event",event_kind:"STEERING",
        canonical_request_bytes:Buffer.from('{"steer":true}'),canonical_request_digest:Buffer.alloc(32,2),queue_ordinal:1,
        origin_actor_id:steer.actorId,origin_actor_assertion_id:steer.assertionId,origin_trace_id:steer.traceId};
      const event=()=>insertInteractionClockRow(h,"platform_interaction_events",steering,{accepted_at_ms:NOW});
      assert.throws(event,/reverse relation/u);
      const input={...scope,assertionId:steer.assertionId,consumerKind:"STEERING_EVENT" as const,
        sourceApplicationId:h.r.applicationId,sourceInstallationId:h.r.installationId,
        sourceConversationId:h.r.conversationId,sourceEventId:"steering-event"};
      role.consumeAssertionV12(input);
      const before=h.all("SELECT * FROM platform_actor_assertion_consumptions");
      assert.throws(()=>role.consumeAssertionV12({...input,sessionId:h.sessions[1]!.S.session_id}),/outside/u);
      assert.deepEqual(h.all("SELECT * FROM platform_actor_assertion_consumptions"),before);
      assert.throws(()=>insertInteractionClockRow(h,"platform_interaction_events",{...steering,origin_actor_id:ingress.actorId},{accepted_at_ms:NOW}),/reverse relation|birth is not exact/u);
      event();assert.deepEqual(role.classifyAssertionConsumptionV12(),{mutationCount:2,steeringEventCount:1});
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
      assert.deepEqual(ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS.filter(o=>o.name.startsWith("b2_reverse_")).map(o=>o.name),[
        "b2_reverse_resume_mutation","b2_reverse_steering_event","b2_reverse_tree_mutation","b2_reverse_turn_mutation"]);
      assert.throws(()=>db.exec("UPDATE platform_actor_assertion_consumptions SET consumed_at_ms=consumed_at_ms"),/immutable/u);
      assert.throws(()=>db.exec("DELETE FROM platform_actor_assertion_consumptions"),/retained/u);
      assert.throws(()=>role.consumeAssertionV12({...input,orgId:"foreign"}),/outside/u);
      role.close();assert.throws(()=>role.classifyAssertionConsumptionV12(),/closed/u);
      assert.throws(()=>role.consumeAssertionV12(input),/closed/u);
    } finally {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
  });
}
