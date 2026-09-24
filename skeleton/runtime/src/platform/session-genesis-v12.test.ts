import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { RegistrySessionGenesisRequestV12 } from "./registry-admin-policy-v12.ts";
import { REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS } from "./registry-admin-policy-v12-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import {
  B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,
  B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS,
  classifySessionGenesisV12,
  createB1SessionGenesisRoleV12,
  sealSessionGenesisObservationV12,
  type B1SessionGenesisDatabaseV12,
  type B1GenesisRawGraphV12,
  type B1GenesisRawRowV12,
} from "./session-genesis-v12.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  all(sql: string): readonly Record<string, unknown>[];
  begin(): void;
  commit(): void;
  close(): void;
}

// Independent semantic/native fixtures. These do not claim real-parent SQL composition.
const nodeNames = ["operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding"] as const;
function fixtureRequest(letter = "a"): RegistrySessionGenesisRequestV12 {
  const id = (prefix: string) => `${prefix}_${letter.repeat(22)}`;
  const request = { orgId: `org-${letter}`, applicationId: `app-${letter}`, installationId: id("ins"),
    authSessionId: id("was"), actorId: id("act"), providerIssuer: "verified", expiresAtMs: 10000n };
  const value: RegistrySessionGenesisRequestV12 = {
    request, operation: {
      action: "SESSION_CREATE", operationId: id("rwo"), assertionId: id("asn"), auditEventId: id("aud"),
      factKind: "SESSION_BINDING", ...request, agentId: id("agt"), sessionId: id("ses"), conversationId: id("cnv"),
      factIdentityCanonicalBytes: Buffer.from(`{"session":"${id("ses")}"}`),
      requestCanonicalBytes: Buffer.from(`{"fixture":"${letter}"}`), requestDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
      traceId: id("trc"), issuedAtMs: 100n, expiresAtMs: 10000n,
    },
    orgId: request.orgId, agentId: id("agt"), sessionId: id("ses"), applicationId: request.applicationId,
    installationId: request.installationId, conversationId: id("cnv"), title: `title-${letter}`,
    configVersion: BigInt(letter.charCodeAt(0)), configurationDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
    resolvedBundleDigest: new Uint8Array(32).fill(letter.charCodeAt(0) + 1),
  };
  const frame = (value: string | Uint8Array) => {
    const bytes = typeof value === "string" ? Buffer.from(value) : Buffer.from(value);
    const prefix = Buffer.alloc(4); prefix.writeUInt32BE(bytes.length);
    return Buffer.concat([prefix, bytes]);
  };
  const integer = (value: bigint) => { const bytes = Buffer.alloc(8); bytes.writeBigUInt64BE(value); return bytes; };
  const optional = (value: bigint) => Buffer.concat([Buffer.from([1]), integer(value)]);
  const title = Buffer.concat([Buffer.from([1]), frame(value.title!)]);
  const canonical = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(value.conversationId), frame(value.agentId), title]);
  const target = Buffer.concat([Buffer.from([11]), frame(value.conversationId), frame(value.agentId), frame(value.sessionId),
    title, integer(value.configVersion), frame(value.configurationDigest), frame(value.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame("web-executor"),
    frame(value.applicationId), frame(value.installationId), frame("SESSION_CREATE"), frame("ACTOR"), frame(""),
    frame(value.request.actorId), integer(2n), optional(3n), optional(4n), optional(2n), Buffer.from([0, 0]), frame(target)]);
  return { ...value, operation: { ...value.operation, factIdentityCanonicalBytes: fact,
    requestCanonicalBytes: canonical, requestDigest: createHash("sha256").update(canonical).digest() } };
}

type FixtureValue = string | bigint | Uint8Array | null;
function rawRow(row: Readonly<Record<string, FixtureValue>>): B1GenesisRawRowV12 {
  const result = Object.create(null) as Record<string, unknown>;
  for (const [key, value] of Object.entries(row)) {
    result[key] = Object.freeze(Object.assign(Object.create(null), {
      storageClass: value === null ? "null" : typeof value === "bigint" ? "integer" : typeof value === "string" ? "text" : "blob",
      value: typeof value === "string" ? Buffer.from(value) : value,
    }));
  }
  return Object.freeze(result) as B1GenesisRawRowV12;
}

function fixtureGraph(request: RegistrySessionGenesisRequestV12, present = Array(10).fill(true) as boolean[]): B1GenesisRawGraphV12 {
  const operation = request.operation;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const config = { config_version: request.configVersion, configuration_digest: Buffer.from(request.configurationDigest).toString("hex"),
    resolved_bundle_digest: Buffer.from(request.resolvedBundleDigest).toString("hex") };
  const rows: readonly Readonly<Record<string, FixtureValue>>[] = [
    { operation_id: operation.operationId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING",
      canonical_request_bytes: operation.requestCanonicalBytes, canonical_request_digest: operation.requestDigest,
      assertion_id: operation.assertionId, audit_event_id: operation.auditEventId, trace_id: operation.traceId,
      executor_service_principal_id: "web-executor", issued_at_ms: 100n, expires_at_ms: 10000n, committed_at_ms: 1000n,
      ...config, session_binding_fact_operation_id: operation.operationId,
      target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
      desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
      expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
      expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
      expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
      asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
      org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
      asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
      interaction_grant_fact_operation_id: null },
    { assertion_id: operation.assertionId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, write_operation_id: operation.operationId, action: "SESSION_CREATE",
      authorization_plane: "INTERACTION", authorizing_action: "SESSION_CREATE", matched_subject_kind: "ACTOR",
      matched_subject_issuer: "", matched_subject_id: request.request.actorId, authorization_revision: 2n,
      conversation_revision: 3n, conversation_agent_revision: 4n, interaction_grant_revision: 2n,
      expected_target_revision: null, expected_agent_row_version: null, trace_id: operation.traceId,
      expires_at_ms: 10000n, created_at_ms: 1000n },
    { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
      created_configuration_digest: config.configuration_digest, created_resolved_bundle_digest: config.resolved_bundle_digest,
      created_by_actor_id: request.request.actorId, created_by_actor_assertion_id: operation.assertionId,
      created_trace_id: operation.traceId, created_at_ms: 1000n },
    { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null },
    { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null, required_publication_status: null },
    { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null, current_generation: null,
      next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null, current_turn_id: null,
      current_admin_operation_id: null, ownerless_restoring_session_id: null, committed_transcript_head: null, transcript_version: 0n, workspace_manifest_id: null,
      workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: 1000n,
      workspace_last_used_at_ms: null, workspace_last_use_mutation_id: null },
    { ...scope, scope_id: "session-lazy:" + [request.orgId,request.agentId,request.sessionId]
      .map(value=>Buffer.from(value,"utf8").toString("hex").toUpperCase()).join(":"),
      scope_kind: "SESSION_LAZY", state: "IDLE", epoch: 0n, current_batch_id: null,
      next_command_claim_epoch: 1n, created_at_ms: 1000n, updated_at_ms: 1000n, published_batch_id: null },
    { ...scope, next_manifest_generation: 1n, created_at_ms: 1000n },
    { audit_event_id: operation.auditEventId, actor_assertion_id: operation.assertionId, write_operation_id: operation.operationId,
      audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: request.request.actorId, executor_service_principal_id: "web-executor",
      trace_id: operation.traceId, created_at_ms: 1000n, fact_revision: null, ...config, asset_version_id: null,
      asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null, subject_issuer: null,
      subject_id: null, resulting_status: null },
    { ...scope, ...web, write_operation_id: operation.operationId },
  ];
  return Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
    [name, Object.freeze(present[index] ? [rawRow(rows[index]!)] : [])])))) as B1GenesisRawGraphV12;
}

function replaceNode(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], rows: readonly B1GenesisRawRowV12[]): B1GenesisRawGraphV12 {
  return Object.freeze(Object.assign(Object.create(null), graph, { [name]: Object.freeze(rows) }));
}

function replaceValues(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], values: Readonly<Record<string, FixtureValue>>) {
  const row = Object.assign(Object.create(null), graph[name][0], rawRow(values)) as B1GenesisRawRowV12;
  return replaceNode(graph, name, [Object.freeze(row)]);
}

test("B1 L0 requires every real scope birth field and the byte-framed Session identity",()=>{
  const request=fixtureRequest(),graph=fixtureGraph(request);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,graph)),"COMPLETE");
  const changes:Readonly<Record<string,FixtureValue>>[]=[{scope_id:"foreign"},{scope_kind:"FLEET"},{state:"ACTIVE"},{epoch:1n},
    {current_batch_id:"batch"},{next_command_claim_epoch:2n},{updated_at_ms:1001n},{created_at_ms:1001n}];
  for(const change of changes)
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,replaceValues(graph,"lazy",change))),"CORRUPT");
  for(const field of Object.keys(graph.lazy[0]!)){
    const row=Object.assign(Object.create(null),graph.lazy[0]);delete row[field];
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,replaceNode(graph,"lazy",[Object.freeze(row)]))),"CORRUPT",field);
  }
  const orgId="org/组织:β";
  const unicode={...request,orgId,request:{...request.request,orgId},operation:{...request.operation,orgId}};
  const unicodeGraph=fixtureGraph(unicode);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(unicode,unicodeGraph)),"COMPLETE");
  const scopeId="session-lazy:"+[orgId,unicode.agentId,unicode.sessionId].map(value=>Buffer.from(value).toString("hex").toUpperCase()).join(":");
  for(const db of [new DatabaseSync(":memory:"),new BetterSqlite3(":memory:")])try{
    const row=db.prepare("SELECT 'session-lazy:' || hex(CAST(? AS BLOB)) || ':' || hex(CAST(? AS BLOB)) || ':' || hex(CAST(? AS BLOB)) AS id").get(orgId,unicode.agentId,unicode.sessionId) as {id:string};
    assert.equal(row.id,scopeId);
  }finally{db.close();}
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(unicode,replaceValues(unicodeGraph,"lazy",{scope_id:scopeId.toLowerCase()}))),"CORRUPT");
});

test("B1 PSE time is database-owned, not a false cross-statement millisecond equality",()=>{
  const request=fixtureRequest(),graph=fixtureGraph(request);
  for(const time of [0n,999n,1001n])assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceValues(graph,"execution",{updated_at_ms:time}))),"COMPLETE");
  for(const time of [-1n,null])assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceValues(graph,"execution",{updated_at_ms:time}))),"CORRUPT");
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceValues(graph,"execution",{updated_at_ms:1001n,row_version:1n}))),"CORRUPT");
});

test("B1 internally matching executor or policy substitution cannot replace the frozen R fact", async (context) => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const service = replaceValues(replaceValues(graph, "operation", { executor_service_principal_id: "different-executor" }),
    "audit", { executor_service_principal_id: "different-executor" });
  const policy = replaceValues(graph, "assertion", { authorization_revision: 9n, interaction_grant_revision: 9n });
  for (const [name, modified] of [["executor", service], ["policy revision", policy]] as const) {
    await context.test(name, () => {
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, modified)), "CORRUPT");
    });
  }
});

test("B1 complete raw graphs reject all 1,022 cross-splices and every native-class mutation", () => {
  const alpha = fixtureRequest("a");
  const beta = fixtureRequest("b");
  const left = fixtureGraph(alpha);
  const right = fixtureGraph(beta);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, left)), "COMPLETE");
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(beta, right)), "COMPLETE");
  for (let mask = 1; mask < 1023; mask += 1) {
    const mixed = Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
      [name, (mask & (1 << index)) ? right[name] : left[name]])))) as B1GenesisRawGraphV12;
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, mixed)), "CORRUPT", `splice ${mask}`);
  }
  for (const name of nodeNames) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
      replaceNode(left, name, [...left[name], ...left[name]]))), "CORRUPT", `duplicate ${name}`);
    for (const [column, cell] of Object.entries(left[name][0]!)) {
      const wrongCell = Object.freeze(Object.assign(Object.create(null), cell, {
        storageClass: cell.storageClass === "text" ? "blob" : "text",
        value: cell.storageClass === "text" ? cell.value : Buffer.from("wrong-native"),
      }));
      const wrongRow = Object.freeze(Object.assign(Object.create(null), left[name][0], { [column]: wrongCell }));
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
        replaceNode(left, name, [wrongRow]))), "CORRUPT", `${name}.${column}`);
    }
  }
});

test("B1 raw fixtures enumerate every real owner column without abbreviated projections", () => {
  const tables = ["web_registry_write_operations", "platform_actor_assertions", "platform_sessions",
    "platform_session_transcript_versions", "platform_session_workspace_versions", "platform_session_execution",
    "route_scopes", "platform_workspace_generation_allocators", "platform_actor_audit_events", "web_session_bindings"];
  const objects = [...REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS, ...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
    ...SESSION_EXECUTION_V12_SCHEMA_OBJECTS, ...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS, ...SESSION_ROUTE_V12_SCHEMA_OBJECTS];
  const graph = fixtureGraph(fixtureRequest());
  for (let index = 0; index < tables.length; index += 1) {
    const table = objects.find((object) => object.type === "table" && object.name === tables[index]);
    assert.ok(table);
    const columns = [...table.sql.matchAll(/^  ([a-z_]+) (?:TEXT|INTEGER|BLOB)\b/gmu)].map((match) => match[1]!);
    assert.deepEqual(Object.keys(graph[nodeNames[index]!][0]!).sort(), columns.sort(), tables[index]);
  }
});

test("B1 raw snapshot rejects hostile containers without running accessors", () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  let called = 0;
  const getterGraph = Object.assign(Object.create(null), graph);
  Object.defineProperty(getterGraph, "operation", { enumerable: true, get() { called += 1; return graph.operation; } });
  Object.freeze(getterGraph);
  const proxy = new Proxy(graph, { ownKeys() { called += 1; return Reflect.ownKeys(graph); } });
  for (const bad of [getterGraph, proxy, Object.freeze({ ...graph })]) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, bad)), "CORRUPT");
  }
  const badRows = [...graph.operation];
  Object.defineProperty(badRows, "0", { get() { called += 1; return graph.operation[0]; } });
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceNode(graph, "operation", badRows))), "CORRUPT");
  assert.equal(called, 0);
});

test("B1 sealed replay result is stored-derived, request-bound and performs no writes", async () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const sealed = sealSessionGenesisObservationV12(request, graph);
  let rollbacks = 0;
  let begins = 0;
  const forbidden = () => assert.fail("complete replay cannot issue DML or COMMIT");
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate() { begins += 1; }, observeExactGraph: () => sealed,
    writeCompletedOperation: forbidden, writeActorAssertion: forbidden, writeProductSession: forbidden,
    writeTranscriptGenesis: forbidden, writeWorkspaceGenesis: forbidden, writeFreshSessionExecution: forbidden,
    writeSessionLazyScope: forbidden, writeWorkspaceGenerationAllocator: forbidden, writeSessionCreatedAudit: forbidden,
    writeWebSessionBindingLast: forbidden, commit: forbidden, rollback() { rollbacks += 1; },
  };
  // Mutating a borrowed raw byte view after sealing cannot change stored results.
  (graph.session[0]!.created_configuration_digest!.value as Uint8Array).fill(0);
  const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
  const result = await role.writeSessionGenesisV12(Object.freeze({}));
  assert.deepEqual(result, { kind: "REPLAYED", operationId: "rwo_" + "a".repeat(22), orgId: "org-a",
    agentId: "agt_" + "a".repeat(22), sessionId: "ses_" + "a".repeat(22), applicationId: "app-a",
    installationId: "ins_" + "a".repeat(22), conversationId: "cnv_" + "a".repeat(22), configVersion: "97",
    configurationDigest: "61".repeat(32), resolvedBundleDigest: "62".repeat(32) });
  const borrowed = createB1SessionGenesisRoleV12(backend, { accept: () => fixtureRequest() });
  await assert.rejects(borrowed.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
  assert.equal(begins, 2);
  assert.equal(rollbacks, 2);
  const failedRead = createB1SessionGenesisRoleV12({ ...backend, observeExactGraph() { throw new Error("snapshot read failed"); } },
    { accept: () => request });
  await assert.rejects(failedRead.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRITE_FAILED");
  assert.equal(rollbacks, 3);
});

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON"); db.pragma("recursive_triggers=ON"); db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`B1 owns only the allocator and consumes the sole complete scope declaration on ${label}`, () => {
    const driver = factory();
    try {
      // Declaration-only evidence. No reduced physical parent or authority DML.
      for(const object of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS])driver.exec(object.sql);
      driver.begin();
      const facade: PublicationMutationSql = {
        execute(sql, bindings = []) { assert.equal(driver.transaction, true); driver.run(sql, bindings); },
        queryOne() { return undefined; }, queryAll() { return []; },
        withSavepoint<Result>(): Result { return assert.fail("B1 fragment cannot request a savepoint"); },
      };
      B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT.install(facade);
      driver.commit();
      assert.deepEqual(B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS.filter((entry) => entry.type === "table").map(o=>o.name),["platform_workspace_generation_allocators"]);
      assert.deepEqual(driver.all("SELECT name FROM main.sqlite_schema WHERE name LIKE 'platform_session_lazy_scopes%'"),[]);
      const scopeColumns = driver.all("SELECT * FROM pragma_table_xinfo('route_scopes') ORDER BY cid");
      assert.equal(scopeColumns.length,12);
      assert.equal(scopeColumns.at(-1)!.name,"published_batch_id");
      assert.equal(scopeColumns.at(-1)!.hidden,2);
      assert.equal(driver.all("SELECT total_changes() AS n")[0]!.n,0);
    } finally { driver.close(); }
  });
}

test("B1 classifier exhausts all 1,024 masks and the writer keeps binding last", async () => {
  const request = fixtureRequest();
  const counts = { clean: 0, complete: 0, corrupt: 0 };
  for (let mask = 0; mask < 1024; mask += 1) {
    const presence = Array.from({ length: 10 }, (_, index) => Boolean(mask & (1 << (9 - index))));
    const result = classifySessionGenesisV12(sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ));
    if (result === "CLEAN_PRESTATE") counts.clean += 1;
    else if (result === "COMPLETE") counts.complete += 1;
    else counts.corrupt += 1;
  }
  assert.deepEqual(counts, { clean: 1, complete: 1, corrupt: 1022 });

  const calls: string[] = [];
  let presence = Array(10).fill(false) as boolean[];
  const methodNames = ["operation", "assertion", "session", "transcript", "workspace",
    "execution", "lazy", "allocator", "audit", "binding"];
  const write = (index: number) => () => { calls.push(methodNames[index] as string); presence[index] = true; };
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate: () => calls.push("begin"),
    observeExactGraph: () => sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ),
    writeCompletedOperation: write(0), writeActorAssertion: write(1), writeProductSession: write(2),
    writeTranscriptGenesis: write(3), writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
    writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
    writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
    commit: () => { calls.push("commit"); return "COMMITTED"; },
    rollback: () => calls.push("rollback"),
  };
  const capability = Object.freeze({});
  const role = createB1SessionGenesisRoleV12(backend, { accept(value) {
    assert.equal(value, capability); return request;
  } });
  const result = await role.writeSessionGenesisV12(capability);
  assert.equal(result.kind, "CREATED");
  assert.deepEqual(calls, ["begin", ...methodNames, "commit"]);
  assert.throws(() => role.classifySessionGenesisV12(capability), /already consumed/);
});

test("B1 replay, corrupt graph and all three closed COMMIT outcomes are explicit", async () => {
  const request = fixtureRequest();

  const run = async (
    initial: boolean[],
    commit: B1SessionGenesisDatabaseV12["commit"],
  ): Promise<Readonly<{ readonly calls: string[]; readonly error?: unknown; readonly kind?: string }>> => {
    const calls: string[] = [];
    const presence = [...initial];
    const write = (index: number) => () => { calls.push(`write:${index}`); presence[index] = true; };
    const backend: B1SessionGenesisDatabaseV12 = {
      beginImmediate: () => calls.push("begin"),
      observeExactGraph: () => sealSessionGenesisObservationV12(
        request, fixtureGraph(request, presence),
      ),
      writeCompletedOperation: write(0), writeActorAssertion: write(1),
      writeProductSession: write(2), writeTranscriptGenesis: write(3),
      writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
      writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
      writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
      commit: () => { calls.push("commit"); return commit(); },
      rollback: () => calls.push("rollback"),
    };
    const capability = Object.freeze({});
    const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
    try {
      const output = await role.writeSessionGenesisV12(capability);
      return Object.freeze({ calls, kind: output.kind });
    } catch (error) {
      return Object.freeze({ calls, error });
    }
  };

  const replay = await run(Array(10).fill(true), () => "COMMITTED");
  assert.equal(replay.kind, "REPLAYED");
  assert.deepEqual(replay.calls, ["begin", "rollback"]);

  const corrupt = await run([true, ...Array(9).fill(false)], () => "COMMITTED");
  assert.equal((corrupt.error as { code?: unknown }).code, "STORED_CORRUPTION");
  assert.deepEqual(corrupt.calls, ["begin", "rollback"]);

  const unknown = await run(Array(10).fill(false), () => "UNKNOWN");
  assert.equal((unknown.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(unknown.calls?.at(-1), "commit");
  assert.equal(unknown.calls?.includes("rollback"), false);

  const rolledBack = await run(Array(10).fill(false), () => "KNOWN_ROLLBACK");
  assert.equal((rolledBack.error as { code?: unknown }).code, "WRITE_FAILED");
  assert.equal(rolledBack.calls?.at(-1), "commit");
  assert.equal(rolledBack.calls?.includes("rollback"), false);

  for (const malformed of [undefined, null, "COMMIT", "committed"]) {
    const invalid = await run(Array(10).fill(false),
      (() => malformed) as B1SessionGenesisDatabaseV12["commit"]);
    assert.equal((invalid.error as { code?: unknown } | undefined)?.code, "COMMIT_OUTCOME_UNKNOWN");
    assert.equal(invalid.kind, undefined);
    assert.equal(invalid.calls.at(-1), "commit");
    assert.equal(invalid.calls.includes("rollback"), false);
  }
  const transportFailure = await run(Array(10).fill(false), () => {
    throw new Error("COMMIT response transport lost after dispatch");
  });
  assert.equal((transportFailure.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(transportFailure.calls.at(-1), "commit");
  assert.equal(transportFailure.calls.includes("rollback"), false);
});
