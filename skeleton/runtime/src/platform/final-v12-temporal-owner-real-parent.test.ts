/** Owner-minted referrals over real parents; snapshot adapter is test-only. */
import assert from "node:assert/strict";
import test from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { createB1SessionGenesisRoleV12, sealSessionGenesisObservationV12,
  type B1GenesisRawGraphV12, type B1SessionGenesisDatabaseV12 } from "./session-genesis-v12.ts";
import { createAssertionConsumptionRoleV12 } from "./assertion-consumption-v12.ts";
import { createB3ActionTranscriptRoleV12, type B3ActionTranscriptFixedStatementsV12 } from "./session-transcript-action-v12-operations.ts";
import { createFinalV12UnknownCommitTemporalCarrier, type FinalV12TemporalFrameSink } from "./final-v12-unknown-commit-temporal-carrier.ts";

type Guard = { assertOwnerSnapshotV12(frame: unknown, owner: unknown): void };
type Captured = { referral: unknown; acceptor: {
  validateOwnerReferralV12(referral: unknown, frame: unknown, ownerKind: "B1" | "B2" | "B3"): void;
  consumeOwnerReferralV12(referral: unknown, frame: unknown): unknown;
  validateOwnerContributionV12(contribution: unknown, frame: unknown): void;
  invalidateOwnerReferralV12(referral: unknown): void;
} };
type Owner = { close(): void; createTemporalReferralV12(guard: Guard, capability?: unknown): Captured };
const forbidden = (): never => assert.fail("read-only temporal observation performed a write or opened a transaction");
const record = (value: object) => Object.freeze(Object.assign(Object.create(null), value));

async function context(t: Parameters<typeof createRealSessionGraphV12>[0], driver: "node:sqlite" | "better-sqlite3") {
  const h = await createRealSessionGraphV12(t, driver, 1, 2);
  const capability = Object.freeze(Object.create(null));
  const readLog: string[] = [];
  const tables = ["web_registry_write_operations", "platform_actor_assertions", "platform_sessions",
    "platform_session_transcript_versions", "platform_session_workspace_versions", "platform_session_execution",
    "route_scopes", "platform_workspace_generation_allocators", "platform_actor_audit_events", "web_session_bindings"];
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate: forbidden, rollback: forbidden, commit: forbidden,
    writeCompletedOperation: forbidden, writeActorAssertion: forbidden, writeProductSession: forbidden,
    writeTranscriptGenesis: forbidden, writeWorkspaceGenesis: forbidden, writeFreshSessionExecution: forbidden,
    writeSessionLazyScope: forbidden, writeWorkspaceGenerationAllocator: forbidden,
    writeSessionCreatedAudit: forbidden, writeWebSessionBindingLast: forbidden,
    observeExactGraph(request) {
      readLog.push("B1");
      const graph: Record<string, unknown> = Object.create(null);
      for (const [i, name] of ["operation", "assertion", "session", "transcript", "workspace", "execution", "lazy", "allocator", "audit", "binding"].entries()) {
        const rows = h.all(`SELECT * FROM ${tables[i]} WHERE org_id=? AND agent_id=? AND session_id=?`, [request.orgId,request.agentId,request.sessionId]);
        graph[name] = Object.freeze(rows.map(row => record(Object.fromEntries(Object.entries(row).map(([key,value]) => [key,record({
          storageClass: value === null ? "null" : typeof value === "bigint" ? "integer" : typeof value === "string" ? "text" : "blob",
          value: typeof value === "string" ? Buffer.from(value) : value,
        })])))));
      }
      return sealSessionGenesisObservationV12(request, record(graph) as B1GenesisRawGraphV12);
    },
  };
  const scope = {orgId:h.S.org_id,agentId:h.S.agent_id,sessionId:h.S.session_id};
  const count = (table: string) => Number(h.all(`SELECT count(*) AS n FROM ${table} WHERE org_id=? AND agent_id=? AND session_id=?`,Object.values(h.S))[0]!.n);
  const b1 = createB1SessionGenesisRoleV12(backend,{accept(candidate){assert.equal(candidate,capability);return h.r;}});
  const b2 = createAssertionConsumptionRoleV12({insertConsumption:forbidden,readExactCounts(){
    readLog.push("B2");
    const row=h.all("SELECT count(CASE WHEN consumer_kind='MUTATION' THEN 1 END) AS m,count(CASE WHEN consumer_kind='STEERING_EVENT' THEN 1 END) AS s FROM platform_actor_assertion_consumptions WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(h.S))[0]!;
    return {mutationCount:Number(row.m),steeringEventCount:Number(row.s)};
  }},scope);
  const statements: B3ActionTranscriptFixedStatementsV12 = {
    readNextMutationSequence:forbidden,readRetainedActionGraph:forbidden,readContributorActions:forbidden,
    readNavigationBases:forbidden,validateExternalReferences:forbidden,insertActionAndConsumeSource:forbidden,
    insertEntry:forbidden,readAttemptEntryRows:forbidden,insertAttemptSeal:forbidden,
    advanceMutationSequence:forbidden,insertFirstPlan:forbidden,
    readExactClassification(){readLog.push("B3");return {
      actionCount:count("platform_transcript_actions"),attemptCount:count("platform_transcript_action_attempts"),
      firstPlanCount:count("platform_transcript_action_first_plans"),entryCount:count("platform_transcript_entries"),
      effectCount:count("platform_effect_intents"),auditCount:count("platform_effect_audit_events"),
    };},
  };
  const b3=createB3ActionTranscriptRoleV12(statements,scope);
  const roles=[b1,b2,b3] as unknown as readonly Owner[];
  const frame=record({});let active=true;
  const guard:Guard=Object.freeze({assertOwnerSnapshotV12(candidate,owner){
    assert.equal(candidate,frame,"wrong provider/snapshot frame");
    assert.equal(active,true,"closed snapshot");
    assert.equal("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction,true,"outside read transaction");
    assert.equal(roles.includes(owner as Owner),true,"wrong owner/Session binding");
  }});
  const secondSession=Object.values(h.sessions[1]!.S);
  const secondBefore=h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",secondSession);
  const changes=h.all("SELECT total_changes() AS n");
  h.db.exec("BEGIN");
  return {h,roles,guard,frame,capability,readLog,end(){
    active=false;h.db.exec("ROLLBACK");assert.deepEqual(h.all("SELECT total_changes() AS n"),changes);
    assert.deepEqual(h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",secondSession),secondBefore);
    assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);h.db.close();
  }};
}

for (const driver of ["node:sqlite","better-sqlite3"] as const) for (const [index,name] of ["B1","B2","B3"].entries()) {
  test(`${driver}: ${name} owner alone mints one-shot opaque snapshot-bound temporal contributions`,async t=>{
    const c=await context(t,driver);try {
      const owner=c.roles[index]!;
      assert.equal(typeof owner.createTemporalReferralV12,"function",name+" owner referral is missing");
      const captured=owner.createTemporalReferralV12(c.guard,c.capability);
      assert.deepEqual(Reflect.ownKeys(captured.referral as object),[]);
      assert.equal(Object.getPrototypeOf(captured.referral),null);
      const kind=name as "B1" | "B2" | "B3";
      assert.throws(()=>captured.acceptor.validateOwnerReferralV12({},c.frame,kind),/forged|foreign/u);
      assert.throws(()=>captured.acceptor.consumeOwnerReferralV12(captured.referral,c.frame),/validat/u);
      assert.throws(()=>captured.acceptor.validateOwnerReferralV12(captured.referral,{},kind),/snapshot frame/u);
      assert.deepEqual(c.readLog,[]);
      captured.acceptor.validateOwnerReferralV12(captured.referral,c.frame,kind);
      assert.deepEqual(c.readLog,[]);
      const contribution=captured.acceptor.consumeOwnerReferralV12(captured.referral,c.frame);
      assert.deepEqual(c.readLog,[name]);
      assert.deepEqual(Reflect.ownKeys(contribution as object),[]);
      assert.equal(Object.getPrototypeOf(contribution),null);
      captured.acceptor.validateOwnerContributionV12(contribution,c.frame);
      assert.throws(()=>captured.acceptor.validateOwnerContributionV12({},c.frame),/forged|foreign/u);
      assert.throws(()=>captured.acceptor.consumeOwnerReferralV12(captured.referral,c.frame),/consum|replay/u);
      captured.acceptor.invalidateOwnerReferralV12(captured.referral);
      assert.throws(()=>captured.acceptor.validateOwnerContributionV12(contribution,c.frame),/invalid|closed/u);
    } finally {c.end();}
  });
}

for (const driver of ["node:sqlite","better-sqlite3"] as const) for (const variant of [
  "complete", "reordered", "foreign-provider", "foreign-session", "closed-owner", "partial-attach", "async-attach", "async-seal",
] as const) {
  test(`${driver}: real temporal carrier ${variant} preserves one snapshot and never writes`,async t=>{
    const c=await context(t,driver);try {
      const captured=c.roles.map(role=>role.createTemporalReferralV12(c.guard,c.capability)) as [Captured,Captured,Captured];
      if(variant==="reordered") [captured[0],captured[1]]=[captured[1],captured[0]];
      if(variant==="foreign-session") {
        const s=c.h.sessions[1]!.S;
        const foreign=createAssertionConsumptionRoleV12({insertConsumption:forbidden,readExactCounts:forbidden},
          {orgId:s.org_id,agentId:s.agent_id,sessionId:s.session_id}) as unknown as Owner;
        captured[1]=foreign.createTemporalReferralV12(c.guard);
      }
      if(variant==="closed-owner") c.roles[1]!.close();
      const primary=new Error("injected attach failure");let invalidated=false,sealed=false;
      const attachments:unknown[]=[];
      const sink:FinalV12TemporalFrameSink={
        openUnknownCommitFrameV12(){return variant==="foreign-provider"?record({}):c.frame;},
        attachB1ContributionV12(frame,value){assert.equal(frame,c.frame);attachments.push(value);},
        attachB2ContributionV12(frame,value){
          assert.equal(frame,c.frame);attachments.push(value);
          if(variant==="partial-attach")throw primary;
          if(variant==="async-attach")return Promise.resolve() as never;
        },
        attachB3ContributionV12(frame,value){assert.equal(frame,c.frame);attachments.push(value);},
        sealUnknownCommitFrameV12(frame){assert.equal(frame,c.frame);
          if(variant==="async-seal")return Promise.resolve() as never;
          sealed=true;
        },
        invalidateUnknownCommitFrameV12(){invalidated=true;},
      };
      const carrier=createFinalV12UnknownCommitTemporalCarrier(...captured,sink);
      if(variant==="complete") {
        assert.equal(carrier.observeSameSnapshotV12(),undefined);assert.equal(sealed,true);
        assert.equal(invalidated,false);assert.deepEqual(c.readLog,["B1","B2","B3"]);assert.equal(attachments.length,3);
        assert.equal(new Set(attachments).size,3);
      } else {
        if(variant==="partial-attach")assert.throws(()=>carrier.observeSameSnapshotV12(),error=>error===primary);
        else assert.throws(()=>carrier.observeSameSnapshotV12(),/owner|snapshot|synchron|Session/u);
        assert.equal(invalidated,true);assert.equal(sealed,false);
        if(["reordered","foreign-provider","foreign-session","closed-owner"].includes(variant))assert.deepEqual(c.readLog,[]);
        else assert.deepEqual(c.readLog,variant==="async-seal"?["B1","B2","B3"]:["B1","B2"]);
        for(const [i,owner]of captured.entries())assert.throws(()=>owner.acceptor.validateOwnerReferralV12(owner.referral,c.frame,["B1","B2","B3"][i] as "B1"|"B2"|"B3"),/invalid|closed|consumed|owner/u);
      }
      assert.throws(()=>carrier.observeSameSnapshotV12(),/replay/u);
      assert.throws(()=>carrier.observeSameSnapshotV12.call({}),/forged/u);
    }finally{c.end();}
  });
}
