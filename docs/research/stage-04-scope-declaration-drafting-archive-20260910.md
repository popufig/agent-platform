# Stage-4 scope declaration isolated drafting archive

**Status:** `[V] PREPARATION-ONLY / [U] ROUTE OWNER INCOMPLETE, NOT REVIEWED OR APPLIED`

## Authority and boundary

`[V]` Decisions #59–#60 authorize the complete Stage-4 physical-owner annex. This archive preserves two
new isolated files under `/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/`.
Both were absent in the earlier successor. Neither is applied to repository runtime. No scope API,
connection, controller, workflow, production minter or publisher was added. The complete Stages 1–16
goal remains active. This turn is drafting progress, not a verified wait or completion.

`[U]` The new route owner currently declares only its scope portion. Full batch and generation tables,
retained/local/cross guards, full key/trigger/fixed-statement ledgers and the exact-layout benchmark must
join it before the complete annex's single Opus review. It is not an installable final authority graph.
The old B1 diagnostic lazy table remains in its separate uncredited draft until the coupled B1 replacement;
it is not selected for final coexistence, aliasing or a second scope authority.

## Baseline and literal selections within the accepted annex scope

`[V]` Accepted authority: Decision #60 item 1 and confirmed supplemental packet §5.1 require real
route_scopes, all three full BINARY parent candidates, exact Session-local uniqueness, epoch-zero IDLE
birth, null current batch and explicit claim counter one. Spec §2.1A requires the closed FLEET/SESSION_LAZY
branch and exact PSE FK; §5.0B requires scope-to-future-batch deferred closure for recovery-first birth.

| Field or domain | Draft disposition and reason |
|---|---|
| historical scope_id | Retain BINARY explicit NOT NULL PK; FLEET retains its existing exact 32-lowercase-hex domain. |
| scope_kind and org/Agent/Session | Add exact branch and PSE composite FK. FLEET has all three NULL; Session-local has all three present. |
| Session-local scope id | Literal `session-lazy:` + uppercase HEX(org UTF-8 bytes) + `:` + HEX(agent bytes) + `:` + HEX(session bytes). Byte framing is injective, disjoint from Fleet ids and requires no hash or normalization. B1 must derive/verify it, never take it from a caller. |
| epoch, state, current_batch_id | Retain base fields; add branch/state NULL matrix and deferred four-field exact selected-batch FK. Future batch must declare UNIQUE(scope_id, scope_kind, scope_epoch, batch_id). |
| next_command_claim_epoch | Explicit positive NOT NULL INTEGER, no default; birth one. Session-local remains one, Fleet advances monotonically. Claim birth/consumption cross-guard remains required; gaps are safe per spec. |
| historical updated_at_ms | Retain nonnegative monotonic value. |
| diagnostic B1 created_at_ms | Preserve immutable birth time in the real owner, rather than comparing a later mutable update time to genesis. At birth updated equals created. |
| diagnostic B1 scope_epoch | Replaced by the real owner's epoch, no extra alias column. B1 raw projections still need coupled replacement. |
| physical rowid | STRICT rowid form selected by #60; retained positive private storage rowid, identity-immutable, covered by no-replace. No public storage id or new workflow. |

`[V]` Self-audit found the first provisional state guard incorrectly retained the old epoch on terminal
scope release and omitted last-route ACTIVE-to-IDLE. Before evidence was finalized it was corrected to
retain the baseline's +1 release fencing: historical control-plane-authority.ts:3574–3580 (drain),
5713–5724 (prepared cleanup) and 9492–9501 (last active route). This is a source comparison, not credit for
that excluded installer. Preparation increments +1 per spec:1342 and :7699; activation/drain retain the
same epoch/batch. These declarations still require complete final lifecycle/restore schedule qualification
and exact attributed cross-guards; local state shape alone does not authorize a release.

## Verified and deliberately unverified evidence

`[V]` Pinned Node v24.15.0, both native SQLite drivers: eight declaration/expression cases pass, no skips
or todos. They inspect actual STRICT/rowid form, all eleven columns/no defaults, three full non-partial
BINARY keys and the exact Session partial key, two ordered FK declarations, all nine CHECK expressions,
every partial-null identity arm, malformed/foreign id shape, byte-framing distinctions and local state/
epoch/pointer/overflow rejection expressions. Full CHECK extraction evaluates SQLite semantics without
inserting any row into an incomplete parent graph. The initial 6/8 failure was a test-count typo (nine
CHECKs, not eight), corrected locally; it is not an intended-reason implementation RED.

`[V]` Final test log: `fc369831543e489c0d111e01e05999441b5716b1396eda02fb3cb3689775f55c  /tmp/agent-platform-stage4-successor-20260910.RO2F50/scope-draft-green.log`.
Strict standalone TypeScript check passes with the exact source/test pair. Repository restore/retention
postimage verification and git diff --check continue to pass; repository runtime is unchanged.

```sh
npm exec --yes --package=node@24.15.0 -- node --import tsx --test src/platform/session-route-v12-scope-declaration.test.ts
npm exec --yes --package=node@24.15.0 -- node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --strict --skipLibCheck src/platform/session-route-v12-schema.ts src/platform/session-route-v12-scope-declaration.test.ts
```

`[U]` No full-parent INSERT/UPDATE/DELETE/COMMIT, no actual replacement-family or identity-update attack,
no claim-counter allocation transaction, no restoration/failure schedule and no B1 rewrite is proved by
these checks. Trigger declaration/expression coverage is not trigger-body expansion against real parents.
Cross-guards must authorize exact terminal evidence, Fleet claim admission/consumption, Session genesis
and state changes; a matching local predicate cannot substitute for those proofs.

`[U]` Continue full route_batches and route_generations declarations with all three typed branches,
complete X/common-child ownership, binding triple/member/C signatures, legal deferred birth cycles and
no-replace domain closure. The scope pointer's four-field parent candidate is mandatory in the batch.
Then complete lifecycle/startup/Workspace/retirement and cross-guard owners, coupled B1/B2/B3 rewrites and
real-parent checks. The old global inventory does not include this new partial owner and is not a current
complete composition count. Do not run the annex's sole external review until all required files are ready.

## Full isolated postimages

### `src/platform/session-route-v12-schema.ts`

SHA-256 `040f3be42d3dc9a3b9f72ca6fe39a8f4c26215d136c4b9d3303ceac4a5064520`; 131 LF / 7628 bytes.

```typescript
/**
 * Isolated Stage-4 route-owner draft. Scope declarations only at this checkpoint;
 * complete batch/generation declarations and cross-owner guards must join the final annex.
 * No operational authority, connection, workflow or publisher is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export interface SessionRouteSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function object(type: SessionRouteSchemaObjectV12["type"], name: string, table: string,
  sql: string): SessionRouteSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

// Literal, injective byte framing; B1 derives the same id, never a caller-supplied id.
// Colons cannot occur in HEX output. Fleet's existing 32-lowercase-hex namespace is disjoint.
const SESSION_SCOPE_ID = "'session-lazy:' || hex(CAST(org_id AS BLOB)) || ':' || " +
  "hex(CAST(agent_id AS BLOB)) || ':' || hex(CAST(session_id AS BLOB))";

const SCOPE_TABLE = object("table", "route_scopes", "route_scopes", `CREATE TABLE route_scopes (
  scope_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (
    length(CAST(scope_id AS BLOB)) BETWEEN 1 AND 4096 AND instr(scope_id, char(0)) = 0
  ),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  org_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  epoch INTEGER NOT NULL CHECK (epoch >= 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
  current_batch_id TEXT COLLATE BINARY,
  next_command_claim_epoch INTEGER NOT NULL CHECK (next_command_claim_epoch > 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= created_at_ms),
  UNIQUE (scope_id, scope_kind),
  UNIQUE (scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (scope_id, scope_kind, epoch, current_batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (scope_kind = 'FLEET' AND org_id IS NULL AND agent_id IS NULL AND session_id IS NULL
      AND length(CAST(scope_id AS BLOB)) = 32 AND scope_id NOT GLOB '*[^0-9a-f]*')
    OR (scope_kind = 'SESSION_LAZY' AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL
      AND scope_id = ${SESSION_SCOPE_ID} AND next_command_claim_epoch = 1)
  ),
  CHECK ((state = 'IDLE' AND current_batch_id IS NULL)
    OR (state IN ('PREPARING', 'ACTIVE', 'DRAINING') AND current_batch_id IS NOT NULL))
) STRICT`);

const SCOPE_OBJECTS = Object.freeze([
  SCOPE_TABLE,
  object("index", "one_session_local_scope", "route_scopes", `CREATE UNIQUE INDEX one_session_local_scope
ON route_scopes(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE scope_kind = 'SESSION_LAZY'`),
  object("trigger", "route_scopes_birth_exact", "route_scopes", `CREATE TRIGGER route_scopes_birth_exact
BEFORE INSERT ON route_scopes
WHEN NEW.state COLLATE BINARY IS NOT 'IDLE' OR NEW.epoch IS NOT 0
  OR NEW.current_batch_id IS NOT NULL OR NEW.next_command_claim_epoch IS NOT 1
  OR NEW.updated_at_ms IS NOT NEW.created_at_ms
BEGIN SELECT RAISE(ABORT, 'scope birth must be IDLE epoch zero with counter one'); END`),
  object("trigger", "route_scopes_no_replace", "route_scopes", `CREATE TRIGGER route_scopes_no_replace
BEFORE INSERT ON route_scopes
WHEN EXISTS (
  SELECT 1 FROM route_scopes AS existing
  WHERE existing.rowid IS NEW.rowid OR existing.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
    OR (NEW.scope_kind COLLATE BINARY IS 'SESSION_LAZY'
      AND existing.scope_kind COLLATE BINARY IS 'SESSION_LAZY'
      AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'scope occupied identity cannot be replaced'); END`),
  object("trigger", "route_scopes_storage_positive", "route_scopes", `CREATE TRIGGER route_scopes_storage_positive
AFTER INSERT ON route_scopes WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'scope private storage rowid must be positive'); END`),
  object("trigger", "route_scopes_identity_immutable", "route_scopes", `CREATE TRIGGER route_scopes_identity_immutable
BEFORE UPDATE ON route_scopes
WHEN NEW.rowid IS NOT OLD.rowid OR NEW.scope_id COLLATE BINARY IS NOT OLD.scope_id COLLATE BINARY
  OR NEW.scope_kind COLLATE BINARY IS NOT OLD.scope_kind COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'scope identity is immutable'); END`),
  object("trigger", "route_scopes_state_epoch_exact", "route_scopes", `CREATE TRIGGER route_scopes_state_epoch_exact
BEFORE UPDATE ON route_scopes
WHEN NOT (
  (NEW.state COLLATE BINARY IS OLD.state COLLATE BINARY AND NEW.epoch IS OLD.epoch
    AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
  OR (OLD.state COLLATE BINARY IS 'IDLE' AND NEW.state COLLATE BINARY IS 'PREPARING'
    AND OLD.epoch < 9223372036854775807 AND NEW.epoch IS OLD.epoch + 1
    AND OLD.current_batch_id IS NULL AND NEW.current_batch_id IS NOT NULL)
  OR (NEW.epoch IS OLD.epoch AND (
    (OLD.state COLLATE BINARY IS 'PREPARING' AND NEW.state COLLATE BINARY IS 'ACTIVE'
      AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
    OR (OLD.state COLLATE BINARY IS 'ACTIVE' AND NEW.state COLLATE BINARY IS 'DRAINING'
      AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
  ))
  OR (OLD.state COLLATE BINARY IN ('PREPARING', 'ACTIVE', 'DRAINING')
    AND NEW.state COLLATE BINARY IS 'IDLE' AND NEW.current_batch_id IS NULL
    AND OLD.epoch < 9223372036854775807 AND NEW.epoch IS OLD.epoch + 1)
)
BEGIN SELECT RAISE(ABORT, 'scope state epoch or batch transition is not exact'); END`),
  object("trigger", "route_scopes_claim_counter_monotonic", "route_scopes", `CREATE TRIGGER route_scopes_claim_counter_monotonic
BEFORE UPDATE ON route_scopes
WHEN NEW.next_command_claim_epoch IS NOT OLD.next_command_claim_epoch AND (
  OLD.scope_kind COLLATE BINARY IS NOT 'FLEET'
  OR NEW.next_command_claim_epoch <= OLD.next_command_claim_epoch
)
BEGIN SELECT RAISE(ABORT, 'scope claim counter cannot rewind or advance a Session scope'); END`),
  object("trigger", "route_scopes_time_monotonic", "route_scopes", `CREATE TRIGGER route_scopes_time_monotonic
BEFORE UPDATE ON route_scopes WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'scope timestamp cannot rewind'); END`),
  object("trigger", "route_scopes_retained", "route_scopes", `CREATE TRIGGER route_scopes_retained
BEFORE DELETE ON route_scopes
BEGIN SELECT RAISE(ABORT, 'scope authority is retained'); END`),
]);

export const SESSION_ROUTE_V12_SCHEMA_OBJECTS: readonly SessionRouteSchemaObjectV12[] = SCOPE_OBJECTS;
export const SESSION_ROUTE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-route-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_ROUTE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
```

### `src/platform/session-route-v12-scope-declaration.test.ts`

SHA-256 `0ffc3ad72e2bc084ec8e7a3c051fcf5101ce7358d91e5150a276db20092692d5`; 155 LF / 8952 bytes.

```typescript
/** Declaration/expression evidence only; complete-parent INSERT/COMMIT proof is separate. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";

const columns = ["scope_id", "scope_kind", "org_id", "agent_id", "session_id", "epoch", "state",
  "current_batch_id", "next_command_claim_epoch", "created_at_ms", "updated_at_ms"] as const;
type Value = null | string | number | bigint;
type Scope = Record<typeof columns[number], Value>;
const fleet: Scope = { scope_id: "a".repeat(32), scope_kind: "FLEET", org_id: null, agent_id: null,
  session_id: null, epoch: 0, state: "IDLE", current_batch_id: null,
  next_command_claim_epoch: 1, created_at_ms: 1, updated_at_ms: 1 };
function local(org: string, agent: string, session: string): Scope {
  const hex = (s: string) => Buffer.from(s, "utf8").toString("hex").toUpperCase();
  return { ...fleet, scope_id: `session-lazy:${hex(org)}:${hex(agent)}:${hex(session)}`,
    scope_kind: "SESSION_LAZY", org_id: org, agent_id: agent, session_id: session };
}
const table = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === "route_scopes")!;
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6;
    let depth = 0;
    let quoted = false;
    let end = from;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") {
        if (quoted && sql[end + 1] === "'") { end++; continue; }
        quoted = !quoted;
      } else if (!quoted) {
        if (c === "(") depth++;
        else if (c === ")" && --depth === 0) break;
      }
    }
    assert.ok(end < sql.length, "complete balanced CHECK expression");
    result.push(sql.slice(from, end + 1));
    start = end + 1;
  }
  return result;
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; " +
      "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
    for (const o of SESSION_ROUTE_V12_SCHEMA_OBJECTS) db.exec(o.sql);
    return db;
  }
  test(`${driver}: scope is STRICT rowid, explicit identities and exact owner keys`, () => {
    const db = open();
    try {
      const info = db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name='route_scopes'").get();
      assert.deepEqual({ ...info as object }, { wr: 0, strict: 1 });
      const shape = db.prepare("SELECT name,type,[notnull],dflt_value FROM pragma_table_xinfo('route_scopes') ORDER BY cid")
        .all() as Array<{ name: string; type: string; notnull: number; dflt_value: unknown }>;
      assert.deepEqual(shape.map(row => row.name), columns);
      assert.ok(shape.every(row => row.dflt_value === null));
      assert.equal(shape.find(row => row.name === "scope_id")!.notnull, 1);
      const indexes = db.prepare("SELECT name,partial FROM pragma_index_list('route_scopes') WHERE [unique]=1")
        .all() as Array<{ name: string; partial: number }>;
      const keys = indexes.map(index => ({ partial: index.partial,
        columns: (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno")
          .all(index.name) as Array<{ name: string; coll: string }>).map(column => {
            assert.equal(column.coll, "BINARY"); return column.name;
          }) }));
      for (const key of [["scope_id"], ["scope_id", "scope_kind"],
        ["scope_id", "scope_kind", "org_id", "agent_id", "session_id"]]) {
        assert.equal(keys.filter(k => k.partial === 0 && JSON.stringify(k.columns) === JSON.stringify(key)).length, 1);
      }
      assert.deepEqual(keys.filter(k => k.partial === 1), [{ partial: 1, columns: ["org_id", "agent_id", "session_id"] }]);
      assert.equal(indexes.length, 4);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as { n: number }).n, 0);
    } finally { db.close(); }
  });
  test(`${driver}: scope Session parent and future exact batch have ordered FK signatures`, () => {
    const db = open();
    try {
      for (const [parent, from, to] of [
        ["platform_session_execution", ["org_id", "agent_id", "session_id"], ["org_id", "agent_id", "session_id"]],
        ["route_batches", ["scope_id", "scope_kind", "epoch", "current_batch_id"],
          ["scope_id", "scope_kind", "scope_epoch", "batch_id"]],
      ] as const) {
        const rows = db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_scopes') WHERE [table]=? ORDER BY seq")
          .all(parent) as Array<{ from: string; to: string }>;
        assert.deepEqual(rows.map(row => row.from), from);
        assert.deepEqual(rows.map(row => row.to), to);
      }
      assert.match(table.sql, /REFERENCES route_batches\(scope_id, scope_kind, scope_epoch, batch_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    } finally { db.close(); }
  });
  test(`${driver}: exact CHECK expressions close all Session-null arms and byte-framed scope ids`, () => {
    const db = open();
    try {
      const expressions = checks(table.sql);
      assert.equal(expressions.length, 9);
      const accepted = (scope: Scope) => {
        const row = db.prepare(`WITH proposed(${columns.join(",")}) AS (VALUES (${columns.map(() => "?").join(",")}))
          SELECT ${expressions.map((sql, i) => `((${sql}) IS NOT 0) AS c${i}`).join(",")} FROM proposed`)
          .get(...columns.map(column => scope[column])) as Record<string, number>;
        return Object.values(row).every(value => value === 1);
      };
      assert.ok(accepted(fleet));
      const session = local("org:é", "agt_aaaaaaaaaaaaaaaaaaaaaa", "ses_aaaaaaaaaaaaaaaaaaaaaa");
      assert.ok(accepted(session));
      for (let mask = 0; mask < 8; mask++) {
        const tuple = { org_id: mask & 1 ? session.org_id : null,
          agent_id: mask & 2 ? session.agent_id : null, session_id: mask & 4 ? session.session_id : null };
        assert.equal(accepted({ ...fleet, ...tuple }), mask === 0);
        assert.equal(accepted({ ...session, ...tuple }), mask === 7);
      }
      for (const delta of [{ scope_id: "a".repeat(32) }, { scope_id: session.scope_id + ":" },
        { scope_kind: "session_lazy" }, { next_command_claim_epoch: 2 }, { next_command_claim_epoch: 0 },
        { state: "ACTIVE", current_batch_id: null }, { state: "IDLE", current_batch_id: "batch" }]) {
        assert.equal(accepted({ ...session, ...delta }), false);
      }
      const variants = [local("a:b", "c", "d"), local("a", "b:c", "d"), local("a", "b", "c:d"),
        local("é", "a", "b"), local("e\u0301", "a", "b")];
      assert.equal(new Set(variants.map(row => row.scope_id)).size, variants.length);
      // Scalar local checks intentionally do not assert Session-id representation inherited through the FK.
      for (const scope of variants) assert.ok(accepted(scope));
    } finally { db.close(); }
  });
  test(`${driver}: exact state/epoch guard expression rejects skips, reused epochs and pointer rewrites`, () => {
    const db = open();
    try {
      const sql = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === "route_scopes_state_epoch_exact")!.sql;
      const condition = sql.slice(sql.indexOf("WHEN ") + 5, sql.lastIndexOf("\nBEGIN"));
      const rejected = (old: Scope, next: Scope) => {
        const params = columns.map(() => "?").join(",");
        const row = db.prepare(`WITH old(${columns.join(",")}) AS (VALUES (${params})),
          new(${columns.join(",")}) AS (VALUES (${params})) SELECT (${condition}) AS rejected FROM old,new`)
          .get(...columns.map(column => old[column]), ...columns.map(column => next[column])) as { rejected: number };
        return row.rejected;
      };
      const preparing = { ...fleet, state: "PREPARING", epoch: 1, current_batch_id: "batch" };
      const active = { ...preparing, state: "ACTIVE" };
      assert.equal(rejected(fleet, preparing), 0);
      assert.equal(rejected(preparing, active), 0);
      assert.equal(rejected(active, { ...active, state: "DRAINING" }), 0);
      for (const state of ["PREPARING", "ACTIVE", "DRAINING"]) {
        assert.equal(rejected({ ...preparing, state }, { ...fleet, epoch: 2 }), 0);
        assert.equal(rejected({ ...preparing, state }, { ...fleet, epoch: 1 }), 1);
      }
      assert.equal(rejected(fleet, { ...preparing, epoch: 2 }), 1);
      assert.equal(rejected(fleet, active), 1);
      assert.equal(rejected(active, { ...active, current_batch_id: "other" }), 1);
      assert.equal(rejected({ ...fleet, epoch: 9223372036854775807n },
        { ...preparing, epoch: 9223372036854775807n }), 1);
    } finally { db.close(); }
  });
}
```
