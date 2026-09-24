/** Isolated guard-expression evidence. CTEs are not physical parents or transaction evidence. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS } from "./session-genesis-v12.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_OBJECTS } from "./session-workspace-v12-schema.ts";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const objects = [...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS, ...SESSION_WORKSPACE_V12_SCHEMA_OBJECTS];
function guard(name: string): string {
  const found = objects.find(object => object.name === name);
  assert.ok(found, `missing accepted allocation guard: ${name}`);
  return found.sql;
}
function predicate(name: string): string {
  const sql = guard(name);
  assert.ok(sql.includes("\nWHEN ") && sql.includes("\nBEGIN"));
  return sql.slice(sql.indexOf("\nWHEN ") + 6, sql.indexOf("\nBEGIN"));
}
const S = { org_id: "org", agent_id: "agent", session_id: "session" };
const C = { config_version: 1n, configuration_digest: "a".repeat(64), resolved_bundle_digest: "b".repeat(64) };
function context(): Record<string, Row> {
  return {
    proposed: { ...S, ...C, manifest_generation: 7n, manifest_id: "manifest", mutation_id: "mutation",
      capture_operation_id: "capture", deployment_epoch: 3n, route_id: null, route_generation: null,
      sandbox_instance_id: null, route_deployment_epoch: null, base_manifest_id: null,
      base_workspace_version: 0n, base_image_digest: "a".repeat(64), state: "BUILDING", claim_expires_at_ms: 9000000000000000n },
    platform_workspace_generation_allocators: { ...S, next_manifest_generation: 7n },
    mutations: { ...S, ...C, turn_id: "mutation", kind: "TURN", purpose: "INTERACTION_TURN", status: "RUNNING",
      phase: null, scope_claim_id: null, admission_deployment_epoch: 3n, lease_deadline_at_ms: 9000000000000000n,
      route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null,
      workspace_base_manifest_id: null, workspace_base_version: 0n,
      actor_assertion_id: "assertion", service_principal_id: null, trace_id: "trace" },
    platform_session_execution: { ...S, lifecycle_state: "HOT", admission_state: "OPEN", current_turn_id: "mutation", current_admin_operation_id: null,
      current_route_id: null, current_generation: null, workspace_manifest_id: null, workspace_version: 0n },
    workspace_operations: { ...S, operation_id: "capture", mutation_id: "mutation", kind: "CAPTURE", state: "RUNNING",
      candidate_generation: 7n, expected_manifest_id: null, expected_workspace_revision: 0n,
      principal_kind: "ACTOR", principal_id: "actor", trace_id: "trace", retirement_id: null, rotate_operation_id: null },
    platform_authority_state: { singleton: 1n, deployment_epoch: 3n },
    platform_actor_assertions: { ...S, assertion_id: "assertion", actor_id: "actor" },
  };
}
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() { return driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:"); }
  test(`${driver}: allocator exposes every accepted identity/coupling guard exactly once`, () => {
    for (const name of ["platform_workspace_generation_allocator_birth", "platform_workspace_generation_allocator_identity_immutable",
      "platform_workspace_generation_allocator_monotonic", "platform_workspace_generation_allocator_retained",
      "workspace_candidate_generation_birth", "workspace_candidate_generation_advance"])
      assert.equal(objects.filter(object => object.name === name).length, 1, name);
  });
  test(`${driver}: exact candidate birth requires the current capture graph, not a matching counter alone`, async t => {
    // Keep all expression cases. Unshadowed relations resolve against the complete real composition,
    // never a newly fabricated retirement parent. CTE vectors remain predicate evidence, not transactions.
    const { db } = await createRealSessionGraphV12(t, driver);
    const expression = predicate("workspace_candidate_generation_birth");
    try {
      function rejected(rows: Record<string, Row>): number {
        const bindings: Value[] = [];
        const ctes = Object.entries(rows).map(([table, row]) => {
          bindings.push(...Object.values(row));
          return `${table}(${Object.keys(row).join(",")}) AS (VALUES (${Object.keys(row).map(() => "?").join(",")}))`;
        });
        return Number((db.prepare(`WITH ${ctes.join(",")} SELECT (${expression}) AS rejected FROM proposed AS NEW`).get(...bindings) as { rejected: number | bigint }).rejected);
      }
      assert.equal(rejected(context()), 0, "route-less current Turn expression control");
      const admin = context();
      Object.assign(admin.mutations!, { kind: "ADMIN", purpose: "WORKSPACE_CAPTURE", phase: "EXCLUSIVE", actor_assertion_id: null, service_principal_id: "service" });
      Object.assign(admin.platform_session_execution!, { current_turn_id: null, current_admin_operation_id: "mutation" });
      Object.assign(admin.workspace_operations!, { principal_kind: "SERVICE", principal_id: "service" });
      assert.equal(rejected(admin), 0, "current EXCLUSIVE capture Admin expression control");
      for (const [table, field, bad] of [
        ["proposed", "manifest_generation", 8n], ["proposed", "state", "READY"],
        ["proposed", "manifest_generation", 9223372036854775807n],
        ["proposed", "claim_expires_at_ms", 0n], ["proposed", "deployment_epoch", 2n],
        ["proposed", "config_version", 2n], ["proposed", "configuration_digest", "c".repeat(64)],
        ["proposed", "resolved_bundle_digest", "c".repeat(64)], ["proposed", "base_manifest_id", "foreign"],
        ["proposed", "base_workspace_version", 1n], ["proposed", "capture_operation_id", "foreign"],
        ["proposed", "mutation_id", "foreign"], ["proposed", "session_id", "foreign"],
        ["mutations", "status", "COMMITTING"], ["mutations", "lease_deadline_at_ms", 0n],
        ["mutations", "admission_deployment_epoch", 2n], ["mutations", "purpose", "COMPACTION"],
        ["platform_session_execution", "current_turn_id", "foreign"],
        ["platform_session_execution", "current_admin_operation_id", "foreign"],
        ["platform_session_execution", "workspace_version", 1n],
        ["platform_session_execution", "workspace_manifest_id", "foreign"],
        ["workspace_operations", "state", "SUCCEEDED"], ["workspace_operations", "kind", "RESTORE"],
        ["workspace_operations", "candidate_generation", 8n], ["workspace_operations", "principal_id", "foreign"],
        ["workspace_operations", "principal_kind", "SERVICE"], ["workspace_operations", "trace_id", "foreign"],
        ["workspace_operations", "expected_workspace_revision", 1n],
        ["workspace_operations", "expected_manifest_id", "foreign"],
        ["platform_authority_state", "deployment_epoch", 4n],
        ["platform_actor_assertions", "session_id", "foreign"],
        ["platform_actor_assertions", "actor_id", "foreign"],
      ] as const) {
        const rows = context(); rows[table]![field] = bad;
        assert.equal(rejected(rows), 1, `${table}.${field}`);
      }
      for (const table of ["platform_workspace_generation_allocators", "mutations", "platform_session_execution", "workspace_operations", "platform_actor_assertions"])
        for (const field of ["org_id", "agent_id", "session_id"]) {
          const rows = context(); rows[table]![field] = "foreign";
          assert.equal(rejected(rows), 1, `foreign ${table}.${field}`);
        }
      for (const bad of ["RESTORE", "COMPACTION", "STARTUP"]) {
        admin.mutations!.purpose = bad; assert.equal(rejected(admin), 1, bad);
      }
      for (let mask = 1; mask < 16; mask++) {
        const rows = context();
        for (const [i, field] of ["route_id", "route_generation", "sandbox_instance_id", "route_deployment_epoch"].entries())
          if (mask & (1 << i)) rows.proposed![field] = i % 2 ? 1n : "route";
        assert.equal(rejected(rows), 1, `route snapshot splice ${mask}`);
      }
      const routed = context();
      Object.assign(routed.proposed!, { route_id: "route", route_generation: 2n, sandbox_instance_id: "sandbox", route_deployment_epoch: 3n });
      Object.assign(routed.mutations!, { route_id: "route", generation: 2n, sandbox_instance_id: "sandbox", route_deployment_epoch: 3n });
      Object.assign(routed.platform_session_execution!, { current_route_id: "route", current_generation: 2n });
      assert.equal(rejected(routed), 0, "matching current route expression control; FK/route-state closure is separate");
      routed.platform_session_execution!.current_generation = 3n;
      assert.equal(rejected(routed), 1);
    } finally { db.close(); }
  });
  test(`${driver}: allocator update consumes only the exact just-born generation without overflow`, () => {
    const expression = predicate("platform_workspace_generation_allocator_monotonic"), db = open();
    try {
      const q = db.prepare(`WITH platform_workspace_manifest_candidates(org_id,agent_id,session_id,manifest_generation,state) AS (VALUES ('o','a',?,?,?)),
        old_values(org_id,agent_id,session_id,next_manifest_generation) AS (VALUES ('o','a','s',?)),
        new_values(next_manifest_generation) AS (VALUES (?)) SELECT (${expression}) AS rejected FROM old_values AS OLD,new_values AS NEW`);
      const cases: Array<[Value, Value, Value, Value, Value, number]> = [
        ["s", 7n, "BUILDING", 7n, 8n, 0], ["s", 7n, "BUILDING", 8n, 9n, 1],
        ["other", 7n, "BUILDING", 7n, 8n, 1], ["s", 7n, "READY", 7n, 8n, 1],
        ["s", 7n, "BUILDING", 7n, 7n, 1], ["s", 7n, "BUILDING", 7n, 9n, 1],
        ["s", 7n, "BUILDING", 7n, 6n, 1], ["s", 7n, "BUILDING", 7n, null, 1],
        ["s", 7n, "BUILDING", 7n, "8", 1],
        ["s", 9223372036854775806n, "BUILDING", 9223372036854775806n, 9223372036854775807n, 0],
        ["s", 9223372036854775807n, "BUILDING", 9223372036854775807n, 9223372036854775807n, 1],
      ];
      for (const [session, generation, state, old, next, expected] of cases)
        assert.equal((q.get(session, generation, state, old, next) as { rejected: number }).rejected, expected);
    } finally { db.close(); }
  });
  test(`${driver}: only the accepted AFTER INSERT path advances the allocator, never the Session selector`, () => {
    const sql = guard("workspace_candidate_generation_advance");
    assert.match(sql, /AFTER INSERT ON platform_workspace_manifest_candidates/u);
    assert.equal((sql.match(/\bUPDATE\b/gu) ?? []).length, 1);
    assert.match(sql, /UPDATE platform_workspace_generation_allocators/u);
    assert.match(sql, /next_manifest_generation = next_manifest_generation \+ 1/u);
    assert.match(sql, /next_manifest_generation IS NEW\.manifest_generation/u);
    assert.match(sql, /changes\(\) <> 1/u);
    assert.doesNotMatch(sql, /\b(?:MAX|platform_session_execution|INSERT INTO|DELETE FROM)\b/u);
  });
}
