import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { runInNewContext } from "node:vm";

import BetterSqlite3 from "better-sqlite3";
import {
  SESSION_CONTEXT_V1_LIMITS,
  SessionContextV1ValidationError,
  canonicalSessionContextV1,
  parseCanonicalSessionContextV1,
  type SessionContextV1ValidationErrorCode,
} from "./session-context-v1.ts";
import { SESSION_EXECUTION_V12_SCHEMA_LIMITS } from "./session-execution-v12-schema.ts";

const DEFAULT_DIGEST = "f50cfd89a40008c6d96f39f0a720d9bce5d4b72c552e956ae9c89f6641dc66ea";
const RICH_CWD = "/workspace/项目";
const RICH_ENV_JSON = '{"A":"line\\u000a😀","_":"é","z":"\\\"/\\\\"}';
const RICH_ENV_HEX =
  "7b2241223a226c696e655c7530303061f09f9880222c225f223a22c3a9222c227a223a225c222f5c5c227d";
const RICH_DIGEST = "97301f53b764b478cc5dfbc4e35000aff337738bbe348baa7c4cdf74051f6bb6";

function rejection(
  action: () => unknown,
  code: SessionContextV1ValidationErrorCode,
  path: string,
): SessionContextV1ValidationError {
  let captured: SessionContextV1ValidationError | undefined;
  assert.throws(action, (error: unknown) => {
    if (!(error instanceof SessionContextV1ValidationError)) return false;
    captured = error;
    return error.name === "SessionContextV1ValidationError" &&
      error.code === code && error.path === path;
  });
  assert.ok(captured);
  return captured;
}

function raw(cwd: string | Uint8Array, env: string | Uint8Array): {
  readonly cwdBytes: Uint8Array;
  readonly agentEnvJsonBytes: Uint8Array;
} {
  return {
    cwdBytes: typeof cwd === "string" ? Buffer.from(cwd, "utf8") : cwd,
    agentEnvJsonBytes: typeof env === "string" ? Buffer.from(env, "utf8") : env,
  };
}

function independentDigest(cwdBytes: Uint8Array, envBytes: Uint8Array): string {
  const cwdLength = Buffer.alloc(4);
  cwdLength.writeUInt32BE(cwdBytes.byteLength);
  const envLength = Buffer.alloc(4);
  envLength.writeUInt32BE(envBytes.byteLength);
  return crypto
    .createHash("sha256")
    .update(Buffer.from("agent-platform/session-context/v1", "ascii"))
    .update(Buffer.from([0]))
    .update(cwdLength)
    .update(cwdBytes)
    .update(envLength)
    .update(envBytes)
    .digest("hex");
}

type SqlBinding = string | number | bigint | null | Uint8Array;

interface ContextSqlDriver {
  readonly label: string;
  execute(sql: string, bindings?: readonly SqlBinding[]): void;
  queryOne<Row extends object>(sql: string, bindings?: readonly SqlBinding[]): Row;
  close(): void;
}

function contextSqlDrivers(): readonly ContextSqlDriver[] {
  const better = new BetterSqlite3(":memory:");
  const node = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  return [
    {
      label: "better-sqlite3",
      execute(sql, bindings = []) {
        better.prepare(sql).run(...bindings);
      },
      queryOne<Row extends object>(sql: string, bindings: readonly SqlBinding[] = []) {
        const row = better.prepare(sql).get(...bindings) as Row | undefined;
        assert.ok(row);
        return row;
      },
      close() {
        better.close();
      },
    },
    {
      label: "node:sqlite",
      execute(sql, bindings = []) {
        node.prepare(sql).run(...bindings);
      },
      queryOne<Row extends object>(sql: string, bindings: readonly SqlBinding[] = []) {
        const row = node.prepare(sql).get(...bindings) as Row | undefined;
        assert.ok(row);
        return row;
      },
      close() {
        node.close();
      },
    },
  ];
}

function xorshift32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = random() % (index + 1);
    [result[index], result[other]] = [result[other]!, result[index]!];
  }
  return result;
}

test("trusted codec and Session-execution SQL backstop freeze identical limits", () => {
  assert.deepEqual(SESSION_CONTEXT_V1_LIMITS, {
    cwdBytes: 4_096,
    agentEnvJsonBytes: 65_536,
    agentEnvEntries: 256,
  });
  assert.equal(SESSION_CONTEXT_V1_LIMITS.cwdBytes, SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes);
  assert.equal(
    SESSION_CONTEXT_V1_LIMITS.agentEnvJsonBytes,
    SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes,
  );
  assert.equal(
    SESSION_CONTEXT_V1_LIMITS.agentEnvEntries,
    SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries,
  );
});

test("golden vector 1 freezes fresh Session context bytes and digest", () => {
  const context = canonicalSessionContextV1({ cwd: "/workspace", agentEnv: {} });

  assert.equal(context.cwd, "/workspace");
  assert.equal(context.cwdBytes.toString("utf8"), "/workspace");
  assert.equal(context.agentEnvJson, "{}");
  assert.equal(context.agentEnvJsonBytes.toString("hex"), "7b7d");
  assert.deepEqual(context.agentEnv, Object.create(null));
  assert.equal(Object.getPrototypeOf(context.agentEnv), null);
  assert.equal(context.contextDigest, DEFAULT_DIGEST);
  assert.equal(
    context.contextDigest,
    independentDigest(context.cwdBytes, context.agentEnvJsonBytes),
  );
  assert.ok(Object.isFrozen(context));
  assert.ok(Object.isFrozen(context.agentEnv));
});

test("golden vector 2 pins ASCII key order, minimal escaping, UTF-8, and digest", () => {
  const context = canonicalSessionContextV1({
    cwd: RICH_CWD,
    agentEnv: {
      z: '"/\\',
      A: "line\n😀",
      _: "é",
    },
  });

  assert.equal(context.cwdBytes.byteLength, 17);
  assert.equal(context.agentEnvJson, RICH_ENV_JSON);
  assert.equal(context.agentEnvJsonBytes.toString("hex"), RICH_ENV_HEX);
  assert.deepEqual(Object.keys(context.agentEnv), ["A", "_", "z"]);
  assert.deepEqual({ ...context.agentEnv }, {
    A: "line\n😀",
    _: "é",
    z: '"/\\',
  });
  assert.equal(context.contextDigest, RICH_DIGEST);
  assert.equal(
    context.contextDigest,
    independentDigest(context.cwdBytes, context.agentEnvJsonBytes),
  );
});

test("reader accepts both golden vectors and re-derives the same semantic snapshot", () => {
  const fresh = parseCanonicalSessionContextV1(raw("/workspace", "{}"));
  assert.equal(fresh.contextDigest, DEFAULT_DIGEST);

  const cwdBacking = Buffer.concat([Buffer.from("x"), Buffer.from(RICH_CWD), Buffer.from("y")]);
  const envBacking = Buffer.concat([Buffer.from("x"), Buffer.from(RICH_ENV_JSON), Buffer.from("y")]);
  const rich = parseCanonicalSessionContextV1({
    cwdBytes: new Uint8Array(
      cwdBacking.buffer,
      cwdBacking.byteOffset + 1,
      Buffer.byteLength(RICH_CWD),
    ),
    agentEnvJsonBytes: new Uint8Array(
      envBacking.buffer,
      envBacking.byteOffset + 1,
      Buffer.byteLength(RICH_ENV_JSON),
    ),
  });
  assert.equal(rich.cwd, RICH_CWD);
  assert.equal(rich.agentEnvJson, RICH_ENV_JSON);
  assert.equal(rich.contextDigest, RICH_DIGEST);
});

test("both SQLite drivers preserve canonical TEXT bytes and reader rejects DB-boundary drift", () => {
  const drivers = contextSqlDrivers();
  try {
    for (const driver of drivers) {
      driver.execute(`
        CREATE TABLE session_context (
          id INTEGER PRIMARY KEY,
          cwd TEXT NOT NULL,
          agent_env_json TEXT NOT NULL
        ) STRICT
      `);
      driver.execute(
        "INSERT INTO session_context(id, cwd, agent_env_json) VALUES(1, ?, ?)",
        [RICH_CWD, RICH_ENV_JSON],
      );
      const golden = driver.queryOne<{
        readonly cwd_type: string;
        readonly env_type: string;
        readonly cwd_bytes: Uint8Array;
        readonly env_bytes: Uint8Array;
      }>(`
        SELECT typeof(cwd) AS cwd_type,
               typeof(agent_env_json) AS env_type,
               CAST(cwd AS BLOB) AS cwd_bytes,
               CAST(agent_env_json AS BLOB) AS env_bytes
          FROM session_context
         WHERE id = 1
      `);
      assert.equal(golden.cwd_type, "text", driver.label);
      assert.equal(golden.env_type, "text", driver.label);
      const parsedGolden = parseCanonicalSessionContextV1({
        cwdBytes: golden.cwd_bytes,
        agentEnvJsonBytes: golden.env_bytes,
      });
      assert.equal(parsedGolden.agentEnvJsonBytes.toString("hex"), RICH_ENV_HEX, driver.label);
      assert.equal(parsedGolden.contextDigest, RICH_DIGEST, driver.label);

      for (const noncanonical of [
        '{"A":"line\\n"}',
        '{ "A": "value" }',
        '{"b":"2","a":"1"}',
      ]) {
        driver.execute("UPDATE session_context SET agent_env_json = ? WHERE id = 1", [noncanonical]);
        const row = driver.queryOne<{ readonly env_bytes: Uint8Array }>(
          "SELECT CAST(agent_env_json AS BLOB) AS env_bytes FROM session_context WHERE id = 1",
        );
        rejection(
          () => parseCanonicalSessionContextV1({
            cwdBytes: golden.cwd_bytes,
            agentEnvJsonBytes: row.env_bytes,
          }),
          "NON_CANONICAL_ENCODING",
          "sessionContextBytes.agentEnvJsonBytes",
        );
      }

      const malformedEnv = Buffer.concat([
        Buffer.from('{"A":"'),
        Buffer.from([0xc0, 0xaf]),
        Buffer.from('"}'),
      ]);
      driver.execute(
        "UPDATE session_context SET cwd = ?, agent_env_json = CAST(? AS TEXT) WHERE id = 1",
        [RICH_CWD, malformedEnv],
      );
      const invalidEnv = driver.queryOne<{
        readonly env_type: string;
        readonly env_bytes: Uint8Array;
      }>(`
        SELECT typeof(agent_env_json) AS env_type,
               CAST(agent_env_json AS BLOB) AS env_bytes
          FROM session_context
         WHERE id = 1
      `);
      assert.equal(invalidEnv.env_type, "text", driver.label);
      assert.equal(Buffer.from(invalidEnv.env_bytes).toString("hex"), malformedEnv.toString("hex"));
      rejection(
        () => parseCanonicalSessionContextV1({
          cwdBytes: golden.cwd_bytes,
          agentEnvJsonBytes: invalidEnv.env_bytes,
        }),
        "INVALID_UTF8",
        "sessionContextBytes.agentEnvJsonBytes",
      );

      const malformedCwd = Buffer.concat([Buffer.from("/workspace/"), Buffer.from([0xed, 0xa0, 0x80])]);
      driver.execute(
        "UPDATE session_context SET cwd = CAST(? AS TEXT), agent_env_json = '{}' WHERE id = 1",
        [malformedCwd],
      );
      const invalidCwd = driver.queryOne<{
        readonly cwd_type: string;
        readonly cwd_bytes: Uint8Array;
      }>(`
        SELECT typeof(cwd) AS cwd_type,
               CAST(cwd AS BLOB) AS cwd_bytes
          FROM session_context
         WHERE id = 1
      `);
      assert.equal(invalidCwd.cwd_type, "text", driver.label);
      assert.equal(Buffer.from(invalidCwd.cwd_bytes).toString("hex"), malformedCwd.toString("hex"));
      rejection(
        () => parseCanonicalSessionContextV1({
          cwdBytes: invalidCwd.cwd_bytes,
          agentEnvJsonBytes: Buffer.from("{}"),
        }),
        "INVALID_UTF8",
        "sessionContextBytes.cwdBytes",
      );
    }
  } finally {
    for (const driver of drivers) driver.close();
  }
});

test("all C0 controls use lowercase u00xx while quote, backslash, slash, and scalars stay frozen", () => {
  const c0WithoutNul = Array.from({ length: 31 }, (_, index) => String.fromCharCode(index + 1)).join("");
  const context = canonicalSessionContextV1({
    cwd: "/workspace",
    agentEnv: { A: `${c0WithoutNul}"\\/é😀` },
  });
  const escapedC0 = Array.from(
    { length: 31 },
    (_, index) => `\\u00${(index + 1).toString(16).padStart(2, "0")}`,
  ).join("");

  assert.equal(context.agentEnvJson, `{"A":"${escapedC0}\\"\\\\/é😀"}`);
  assert.ok(!context.agentEnvJson.includes("\\n"));
  assert.ok(!context.agentEnvJson.includes("\\t"));
  assert.equal(parseCanonicalSessionContextV1({
    cwdBytes: context.cwdBytes,
    agentEnvJsonBytes: context.agentEnvJsonBytes,
  }).contextDigest, context.contextDigest);
});

test("writer snapshots a frozen null-prototype env and returns defensive byte copies", () => {
  const mutableEnv: Record<string, string> = { B: "2", A: "1" };
  const context = canonicalSessionContextV1({ cwd: "/workspace/a", agentEnv: mutableEnv });
  mutableEnv.A = "changed";
  mutableEnv.C = "3";

  assert.deepEqual({ ...context.agentEnv }, { A: "1", B: "2" });
  assert.equal(context.agentEnvJson, '{"A":"1","B":"2"}');
  for (const read of [() => context.cwdBytes, () => context.agentEnvJsonBytes]) {
    const bytes = read();
    const expected = Buffer.from(bytes);
    bytes.fill(0);
    assert.deepEqual(read(), expected);
  }
});

test("verified result prototype is immutable and its constructor cannot forge trusted contexts", () => {
  const context = canonicalSessionContextV1({ cwd: "/workspace", agentEnv: {} });
  const prototype = Object.getPrototypeOf(context) as object;
  assert.ok(Object.isFrozen(prototype));
  assert.throws(
    () => Object.defineProperty(prototype, "cwdBytes", {
      configurable: true,
      get: () => Buffer.from("/workspace/poisoned"),
    }),
    TypeError,
  );
  assert.equal(context.cwdBytes.toString("utf8"), "/workspace");

  const constructor = Reflect.get(prototype, "constructor") as new (
    token: symbol,
    input: object,
  ) => unknown;
  rejection(
    () => Reflect.construct(constructor, [
      Symbol("forged"),
      {
        cwd: "/workspace/poisoned",
        agentEnv: Object.freeze(Object.create(null)),
        agentEnvJson: "{}",
        contextDigest: DEFAULT_DIGEST,
        cwdBytes: Buffer.from("/workspace/poisoned"),
        agentEnvJsonBytes: Buffer.from("{}"),
      },
    ]),
    "INVALID_INPUT",
    "sessionContext",
  );
  assert.equal(
    canonicalSessionContextV1({ cwd: "/workspace/next", agentEnv: {} }).cwdBytes.toString("utf8"),
    "/workspace/next",
  );
});

test("reader copies supplied buffers before exposing a defensive immutable result", () => {
  const cwdBytes = Buffer.from(RICH_CWD);
  const envBytes = Buffer.from(RICH_ENV_JSON);
  const context = parseCanonicalSessionContextV1({ cwdBytes, agentEnvJsonBytes: envBytes });
  cwdBytes.fill(0);
  envBytes.fill(0);

  assert.equal(context.cwd, RICH_CWD);
  assert.equal(context.agentEnvJson, RICH_ENV_JSON);
  assert.equal(context.cwdBytes.toString("utf8"), RICH_CWD);
  assert.equal(context.agentEnvJsonBytes.toString("hex"), RICH_ENV_HEX);
  assert.equal(context.contextDigest, RICH_DIGEST);
});

test("writer accepts only exact plain data records and never evaluates accessors or proxies", () => {
  let evaluations = 0;
  const rootAccessor: Record<string, unknown> = { agentEnv: {} };
  Object.defineProperty(rootAccessor, "cwd", {
    enumerable: true,
    get: () => {
      evaluations += 1;
      return "/workspace";
    },
  });
  rejection(() => canonicalSessionContextV1(rootAccessor), "INVALID_INPUT", "sessionContext.cwd");

  const envAccessor: Record<string, unknown> = {};
  Object.defineProperty(envAccessor, "SECRET", {
    enumerable: true,
    get: () => {
      evaluations += 1;
      return "do-not-read";
    },
  });
  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: envAccessor }),
    "INVALID_INPUT",
    "sessionContext.agentEnv.value",
  );

  const proxy = new Proxy({ cwd: "/workspace", agentEnv: {} }, {
    ownKeys: () => {
      evaluations += 1;
      return ["cwd", "agentEnv"];
    },
  });
  rejection(() => canonicalSessionContextV1(proxy), "INVALID_INPUT", "sessionContext");
  assert.equal(evaluations, 0);

  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace" }),
    "INVALID_INPUT",
    "sessionContext",
  );
  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: {}, extra: true }),
    "INVALID_INPUT",
    "sessionContext",
  );
  rejection(
    () => canonicalSessionContextV1({
      cwd: "/workspace",
      agentEnv: new Proxy({ A: "1" }, {}),
    }),
    "INVALID_INPUT",
    "sessionContext.agentEnv",
  );

  let envProxyTraps = 0;
  const trappedEnv = new Proxy({ A: "1" }, {
    getPrototypeOf() {
      envProxyTraps += 1;
      throw new Error("env proxy trap must not run");
    },
    ownKeys() {
      envProxyTraps += 1;
      throw new Error("env proxy trap must not run");
    },
    getOwnPropertyDescriptor() {
      envProxyTraps += 1;
      throw new Error("env proxy trap must not run");
    },
  });
  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: trappedEnv }),
    "INVALID_INPUT",
    "sessionContext.agentEnv",
  );
  assert.equal(envProxyTraps, 0);

  const nonEnumerableRoot: Record<string, unknown> = { agentEnv: {} };
  Object.defineProperty(nonEnumerableRoot, "cwd", {
    enumerable: false,
    value: "/workspace",
  });
  rejection(
    () => canonicalSessionContextV1(nonEnumerableRoot),
    "INVALID_INPUT",
    "sessionContext.cwd",
  );
  const nonEnumerableEnv: Record<string, unknown> = {};
  Object.defineProperty(nonEnumerableEnv, "A", {
    enumerable: false,
    value: "1",
  });
  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: nonEnumerableEnv }),
    "INVALID_INPUT",
    "sessionContext.agentEnv.value",
  );

  const symbolRoot = { cwd: "/workspace", agentEnv: {}, [Symbol("hidden")]: true };
  rejection(() => canonicalSessionContextV1(symbolRoot), "INVALID_INPUT", "sessionContext");
  const symbolEnv = { A: "1", [Symbol("hidden")]: "2" };
  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: symbolEnv }),
    "INVALID_INPUT",
    "sessionContext.agentEnv",
  );
  rejection(
    () => canonicalSessionContextV1(new (class {
      cwd = "/workspace";
      agentEnv = {};
    })()),
    "INVALID_INPUT",
    "sessionContext",
  );

  const nullPrototypeRoot = Object.assign(Object.create(null), {
    cwd: "/workspace",
    agentEnv: Object.assign(Object.create(null), { A: "1" }),
  });
  assert.equal(canonicalSessionContextV1(nullPrototypeRoot).agentEnvJson, '{"A":"1"}');
});

test("writer never calls toJSON or coerces boxed and non-string values", () => {
  let calls = 0;
  const envWithToJson: Record<string, unknown> = { A: "1" };
  Object.defineProperty(envWithToJson, "toJSON", {
    enumerable: true,
    value: () => {
      calls += 1;
      return { A: "changed" };
    },
  });
  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: envWithToJson }),
    "INVALID_INPUT",
    "sessionContext.agentEnv.value",
  );
  assert.equal(calls, 0);

  for (const value of [new String("x"), 1, true, null, undefined, ["x"], { value: "x" }]) {
    rejection(
      () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: { A: value } }),
      "INVALID_INPUT",
      "sessionContext.agentEnv.value",
    );
  }
  rejection(
    () => canonicalSessionContextV1({ cwd: new String("/workspace"), agentEnv: {} }),
    "INVALID_INPUT",
    "sessionContext.cwd",
  );
});

test("legal prototype-shaped and toJSON env keys remain inert string data", () => {
  const env = Object.create(null) as Record<string, string>;
  for (const [key, value] of [
    ["__proto__", "proto-data"],
    ["constructor", "constructor-data"],
    ["prototype", "prototype-data"],
    ["toJSON", "json-data"],
  ] as const) {
    Object.defineProperty(env, key, {
      configurable: true,
      enumerable: true,
      value,
      writable: true,
    });
  }

  const context = canonicalSessionContextV1({ cwd: "/workspace", agentEnv: env });
  assert.equal(
    context.agentEnvJson,
    '{"__proto__":"proto-data","constructor":"constructor-data",' +
      '"prototype":"prototype-data","toJSON":"json-data"}',
  );
  assert.equal(Object.getPrototypeOf(context.agentEnv), null);
  assert.deepEqual({ ...context.agentEnv }, Object.fromEntries([
    ["__proto__", "proto-data"],
    ["constructor", "constructor-data"],
    ["prototype", "prototype-data"],
    ["toJSON", "json-data"],
  ]));
  const parsed = parseCanonicalSessionContextV1({
    cwdBytes: context.cwdBytes,
    agentEnvJsonBytes: context.agentEnvJsonBytes,
  });
  assert.equal(Object.getPrototypeOf(parsed.agentEnv), null);
  assert.equal(parsed.agentEnv.__proto__, "proto-data");
  assert.equal(parsed.agentEnv.toJSON, "json-data");
});

test("cwd grammar and Unicode-scalar rules fail closed", () => {
  for (const cwd of [
    "",
    "/",
    "/workspaces",
    "/workspace/",
    "/workspace//a",
    "/workspace/./a",
    "/workspace/a/../b",
    "workspace/a",
    "/workspace/a\0b",
    "/workspace/\ud800",
    "/workspace/\udc00",
  ]) {
    rejection(
      () => canonicalSessionContextV1({ cwd, agentEnv: {} }),
      "INVALID_INPUT",
      "sessionContext.cwd",
    );
  }
  assert.equal(
    canonicalSessionContextV1({ cwd: "/workspace/a\\b/é/😀", agentEnv: {} }).cwd,
    "/workspace/a\\b/é/😀",
  );
});

test("cwd byte bound accepts exactly 4096 bytes and rejects 4097", () => {
  const prefix = "/workspace/";
  const maximum = `${prefix}${"a".repeat(SESSION_CONTEXT_V1_LIMITS.cwdBytes - prefix.length)}`;
  assert.equal(Buffer.byteLength(maximum), SESSION_CONTEXT_V1_LIMITS.cwdBytes);
  assert.equal(canonicalSessionContextV1({ cwd: maximum, agentEnv: {} }).cwdBytes.byteLength, 4_096);

  rejection(
    () => canonicalSessionContextV1({ cwd: `${maximum}a`, agentEnv: {} }),
    "LIMIT_EXCEEDED",
    "sessionContext.cwd",
  );
  rejection(
    () => parseCanonicalSessionContextV1(raw(`${maximum}a`, "{}")),
    "LIMIT_EXCEEDED",
    "sessionContextBytes.cwdBytes",
  );
});

test("env grammar, scalar strings, and NUL rules fail closed without exposing keys or values", () => {
  for (const key of ["", "1A", "A-B", "A.B", "é", "A\n", "A\0B"] ) {
    const error = rejection(
      () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: { [key]: "value" } }),
      "INVALID_INPUT",
      "sessionContext.agentEnv.key",
    );
    assert.ok(!error.message.includes(key || "value"));
  }
  for (const value of ["a\0b", "\ud800", "\udc00"] ) {
    const error = rejection(
      () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: { SECRET_NAME: value } }),
      "INVALID_INPUT",
      "sessionContext.agentEnv.value",
    );
    assert.ok(!error.message.includes("SECRET_NAME"));
    assert.ok(!error.message.includes(value));
  }
});

test("env accepts exactly 256 entries and rejects 257 before canonical publication", () => {
  const maximum = Object.fromEntries(
    Array.from({ length: SESSION_CONTEXT_V1_LIMITS.agentEnvEntries }, (_, index) => [
      `K${index.toString().padStart(3, "0")}`,
      String(index),
    ]),
  );
  const accepted = canonicalSessionContextV1({ cwd: "/workspace", agentEnv: maximum });
  assert.equal(Object.keys(accepted.agentEnv).length, 256);

  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: { ...maximum, EXTRA: "x" } }),
    "LIMIT_EXCEEDED",
    "sessionContext.agentEnv",
  );
});

test("canonical env byte bound accepts exactly 65536 bytes and rejects escaped expansion beyond it", () => {
  const overhead = Buffer.byteLength('{"A":""}');
  const maximumValue = "a".repeat(SESSION_CONTEXT_V1_LIMITS.agentEnvJsonBytes - overhead);
  const maximum = canonicalSessionContextV1({ cwd: "/workspace", agentEnv: { A: maximumValue } });
  assert.equal(maximum.agentEnvJsonBytes.byteLength, SESSION_CONTEXT_V1_LIMITS.agentEnvJsonBytes);
  assert.equal(
    parseCanonicalSessionContextV1({
      cwdBytes: maximum.cwdBytes,
      agentEnvJsonBytes: maximum.agentEnvJsonBytes,
    }).contextDigest,
    maximum.contextDigest,
  );

  rejection(
    () => canonicalSessionContextV1({ cwd: "/workspace", agentEnv: { A: `${maximumValue}a` } }),
    "LIMIT_EXCEEDED",
    "sessionContext.agentEnv",
  );
  const escapedMaximumValue = `${"\u0001".repeat(10_921)}aa`;
  const escapedMaximum = canonicalSessionContextV1({
    cwd: "/workspace",
    agentEnv: { A: escapedMaximumValue },
  });
  assert.equal(escapedMaximum.agentEnvJsonBytes.byteLength, 65_536);
  rejection(
    () => canonicalSessionContextV1({
      cwd: "/workspace",
      agentEnv: { A: `${escapedMaximumValue}a` },
    }),
    "LIMIT_EXCEEDED",
    "sessionContext.agentEnv",
  );
  const rawOversize = Buffer.alloc(SESSION_CONTEXT_V1_LIMITS.agentEnvJsonBytes + 1, 0x20);
  rejection(
    () => parseCanonicalSessionContextV1({ cwdBytes: Buffer.from("/workspace"), agentEnvJsonBytes: rawOversize }),
    "LIMIT_EXCEEDED",
    "sessionContextBytes.agentEnvJsonBytes",
  );
});

test("ASCII byte ordering is locale-independent and Unicode normalization is never performed", () => {
  const ordered = canonicalSessionContextV1({
    cwd: "/workspace",
    agentEnv: { a: "4", _: "3", Z: "2", A: "1" },
  });
  assert.equal(ordered.agentEnvJson, '{"A":"1","Z":"2","_":"3","a":"4"}');

  const composed = canonicalSessionContextV1({ cwd: "/workspace/é", agentEnv: { A: "é" } });
  const decomposed = canonicalSessionContextV1({ cwd: "/workspace/e\u0301", agentEnv: { A: "e\u0301" } });
  assert.notEqual(composed.cwd, decomposed.cwd);
  assert.notEqual(composed.agentEnvJson, decomposed.agentEnvJson);
  assert.notEqual(composed.contextDigest, decomposed.contextDigest);
});

test("seeded valid contexts round-trip identically across deterministic insertion-order variants", () => {
  const random = xorshift32(0x5e55104d);
  const valueScalars = [
    "a", "Z", "0", " ", '"', "\\", "/", "\u0001", "\n", "é", "e\u0301", "中", "😀", "\u2028", "\u007f",
  ] as const;
  const cwdScalars = ["a", "Z", "0", "_", "-", "é", "中", "😀"] as const;

  for (let caseIndex = 0; caseIndex < 160; caseIndex += 1) {
    const entryCount = random() % 20;
    const entries: Array<readonly [string, string]> = [];
    for (let entryIndex = 0; entryIndex < entryCount; entryIndex += 1) {
      const key = `K_${caseIndex}_${entryIndex}_${random().toString(16)}`;
      const valueLength = random() % 24;
      let value = "";
      for (let scalarIndex = 0; scalarIndex < valueLength; scalarIndex += 1) {
        value += valueScalars[random() % valueScalars.length]!;
      }
      entries.push([key, value]);
    }
    const segmentCount = 1 + (random() % 4);
    const segments: string[] = [];
    for (let segmentIndex = 0; segmentIndex < segmentCount; segmentIndex += 1) {
      let segment = `d${caseIndex}_${segmentIndex}_`;
      const scalarCount = 1 + (random() % 8);
      for (let scalarIndex = 0; scalarIndex < scalarCount; scalarIndex += 1) {
        segment += cwdScalars[random() % cwdScalars.length]!;
      }
      segments.push(segment);
    }
    const cwd = `/workspace/${segments.join("/")}`;
    const firstOrder = shuffled(entries, random);
    const secondOrder = [...firstOrder].reverse();
    const firstEnv = Object.create(null) as Record<string, string>;
    const secondEnv = Object.create(null) as Record<string, string>;
    for (const [key, value] of firstOrder) firstEnv[key] = value;
    for (const [key, value] of secondOrder) secondEnv[key] = value;

    const first = canonicalSessionContextV1({ cwd, agentEnv: firstEnv });
    const second = canonicalSessionContextV1({ cwd, agentEnv: secondEnv });
    assert.deepEqual(first.cwdBytes, second.cwdBytes, `cwd case ${caseIndex}`);
    assert.deepEqual(first.agentEnvJsonBytes, second.agentEnvJsonBytes, `env case ${caseIndex}`);
    assert.equal(first.contextDigest, second.contextDigest, `digest case ${caseIndex}`);

    const parsed = parseCanonicalSessionContextV1({
      cwdBytes: first.cwdBytes,
      agentEnvJsonBytes: first.agentEnvJsonBytes,
    });
    assert.equal(parsed.cwd, cwd, `parsed cwd case ${caseIndex}`);
    assert.deepEqual({ ...parsed.agentEnv }, Object.fromEntries(entries), `parsed env case ${caseIndex}`);
    assert.equal(parsed.contextDigest, first.contextDigest, `parsed digest case ${caseIndex}`);
  }
});

test("reader accepts only exact records and byte views with an accepted prototype and fixed non-shared backing", () => {
  let evaluations = 0;
  const accessor: Record<string, unknown> = { agentEnvJsonBytes: Buffer.from("{}") };
  Object.defineProperty(accessor, "cwdBytes", {
    enumerable: true,
    get: () => {
      evaluations += 1;
      return Buffer.from("/workspace");
    },
  });
  rejection(
    () => parseCanonicalSessionContextV1(accessor),
    "INVALID_INPUT",
    "sessionContextBytes.cwdBytes",
  );
  assert.equal(evaluations, 0);

  rejection(
    () => parseCanonicalSessionContextV1(new Proxy(raw("/workspace", "{}"), {})),
    "INVALID_INPUT",
    "sessionContextBytes",
  );
  rejection(
    () => parseCanonicalSessionContextV1({ cwdBytes: Buffer.from("/workspace") }),
    "INVALID_INPUT",
    "sessionContextBytes",
  );

  for (const cwdBytes of [
    [47, 119],
    new DataView(new ArrayBuffer(16)),
    new (class extends Uint8Array {})(Buffer.from("/workspace")),
    new Proxy(Buffer.from("/workspace"), {}),
    runInNewContext("new Uint8Array([47,119,111,114,107,115,112,97,99,101])") as Uint8Array,
  ]) {
    rejection(
      () => parseCanonicalSessionContextV1({ cwdBytes, agentEnvJsonBytes: Buffer.from("{}") }),
      "INVALID_BYTE_SOURCE",
      "sessionContextBytes.cwdBytes",
    );
  }

  for (const acceptedPrototype of [Uint8Array.prototype, Buffer.prototype]) {
    const rebasedForeignView = runInNewContext(
      "new Uint8Array([47,119,111,114,107,115,112,97,99,101])",
    ) as Uint8Array;
    Object.setPrototypeOf(rebasedForeignView, acceptedPrototype);
    assert.equal(
      parseCanonicalSessionContextV1({
        cwdBytes: rebasedForeignView,
        agentEnvJsonBytes: Buffer.from("{}"),
      }).contextDigest,
      DEFAULT_DIGEST,
    );
  }

  for (const field of ["cwdBytes", "agentEnvJsonBytes"] as const) {
    const detached = new Uint8Array(Buffer.from(field === "cwdBytes" ? "/workspace" : "{}"));
    structuredClone(detached.buffer, { transfer: [detached.buffer] });
    rejection(
      () => parseCanonicalSessionContextV1({
        cwdBytes: Buffer.from("/workspace"),
        agentEnvJsonBytes: Buffer.from("{}"),
        [field]: detached,
      }),
      "INVALID_BYTE_SOURCE",
      `sessionContextBytes.${field}`,
    );
  }

  const poolFiller = Buffer.allocUnsafe(64);
  const firstPoolCandidate = Buffer.allocUnsafe(10);
  const secondPoolCandidate = Buffer.allocUnsafe(10);
  const pooled = firstPoolCandidate.buffer === poolFiller.buffer
    ? firstPoolCandidate
    : secondPoolCandidate;
  const precedingPoolAllocation = pooled === firstPoolCandidate
    ? poolFiller
    : firstPoolCandidate;
  pooled.set(Buffer.from("/workspace"));
  assert.equal(pooled.byteLength, 10);
  assert.equal(pooled.buffer === precedingPoolAllocation.buffer, true);
  assert.equal(pooled.buffer.byteLength, Buffer.poolSize);
  assert.equal(pooled.buffer.byteLength > pooled.byteLength, true);
  assert.equal(pooled.byteOffset > precedingPoolAllocation.byteOffset, true);
  assert.equal(
    parseCanonicalSessionContextV1({
      cwdBytes: pooled,
      agentEnvJsonBytes: Buffer.from("{}"),
    }).contextDigest,
    DEFAULT_DIGEST,
  );
});

test("reader rejects fixed or growable shared and every resizable backing view for both byte fields", () => {
  const fixed = raw("/workspace", "{}");
  let spoofGetterEvaluations = 0;
  const sharedBytes = (
    bytes: Uint8Array,
    growable = false,
    growBeforeRead = false,
  ): Uint8Array => {
    const backing = growable
      ? Reflect.construct(
        SharedArrayBuffer,
        [bytes.byteLength, { maxByteLength: bytes.byteLength + 16 }],
      ) as SharedArrayBuffer
      : new SharedArrayBuffer(bytes.byteLength);
    const view = new Uint8Array(backing);
    view.set(bytes);
    if (growBeforeRead) {
      (backing as SharedArrayBuffer & { grow(byteLength: number): void }).grow(
        bytes.byteLength + 1,
      );
    }
    return view;
  };
  const resizableBytes = (
    bytes: Uint8Array,
    lengthTracking = true,
    resizeBeforeRead = 0,
  ): Uint8Array => {
    const backing = Reflect.construct(
      ArrayBuffer,
      [bytes.byteLength, { maxByteLength: bytes.byteLength + 16 }],
    ) as ArrayBuffer;
    const view = lengthTracking
      ? new Uint8Array(backing)
      : new Uint8Array(backing, 0, bytes.byteLength);
    view.set(bytes);
    Object.defineProperty(backing, "resizable", {
      configurable: true,
      get: () => {
        spoofGetterEvaluations += 1;
        return false;
      },
    });
    if (resizeBeforeRead !== 0) {
      (backing as ArrayBuffer & { resize(byteLength: number): void }).resize(
        bytes.byteLength + resizeBeforeRead,
      );
    }
    return view;
  };

  const forbiddenViewMakers = [
    sharedBytes,
    (bytes: Uint8Array) => sharedBytes(bytes, true),
    (bytes: Uint8Array) => sharedBytes(bytes, true, true),
    resizableBytes,
    (bytes: Uint8Array) => resizableBytes(bytes, true, 1),
    (bytes: Uint8Array) => resizableBytes(bytes, true, -1),
    (bytes: Uint8Array) => resizableBytes(bytes, false),
    (bytes: Uint8Array) => resizableBytes(bytes, false, 1),
    (bytes: Uint8Array) => resizableBytes(bytes, false, -1),
  ] as const;
  for (const makeView of forbiddenViewMakers) {
    for (const makeBytes of [
      makeView,
      (bytes: Uint8Array) => {
        const view = makeView(bytes);
        return Buffer.from(view.buffer, view.byteOffset, view.byteLength);
      },
    ] as const) {
      for (const field of ["cwdBytes", "agentEnvJsonBytes"] as const) {
        const input = {
          cwdBytes: fixed.cwdBytes,
          agentEnvJsonBytes: fixed.agentEnvJsonBytes,
          [field]: makeBytes(fixed[field]),
        };
        rejection(
          () => parseCanonicalSessionContextV1(input),
          "INVALID_BYTE_SOURCE",
          `sessionContextBytes.${field}`,
        );
      }
    }
  }
  assert.equal(spoofGetterEvaluations, 0);

  const fixedView = new Uint8Array(Buffer.from("/workspace"));
  const fixedBacking = fixedView.buffer;
  Object.defineProperty(fixedView, "buffer", {
    configurable: true,
    get: () => {
      spoofGetterEvaluations += 1;
      return new SharedArrayBuffer(fixedView.byteLength);
    },
  });
  Object.defineProperty(fixedBacking, "resizable", {
    configurable: true,
    get: () => {
      spoofGetterEvaluations += 1;
      return true;
    },
  });
  assert.equal(
    parseCanonicalSessionContextV1({
      cwdBytes: fixedView,
      agentEnvJsonBytes: fixed.agentEnvJsonBytes,
    }).contextDigest,
    DEFAULT_DIGEST,
  );
  assert.equal(spoofGetterEvaluations, 0);
});

test("fatal UTF-8 decoding rejects every malformed sequence class in both fields", () => {
  const malformed = [
    ["overlong", [0xc0, 0xaf]],
    ["isolated continuation", [0x80]],
    ["truncated multibyte", [0xe2, 0x82]],
    ["encoded surrogate", [0xed, 0xa0, 0x80]],
    ["above U+10FFFF", [0xf4, 0x90, 0x80, 0x80]],
  ] as const;
  for (const [label, sequence] of malformed) {
    const cwdBytes = Buffer.concat([
      Buffer.from("/workspace/"),
      Buffer.from(sequence),
    ]);
    rejection(
      () => parseCanonicalSessionContextV1({
        cwdBytes,
        agentEnvJsonBytes: Buffer.from("{}"),
      }),
      "INVALID_UTF8",
      "sessionContextBytes.cwdBytes",
    );
    const envBytes = Buffer.concat([
      Buffer.from('{"A":"'),
      Buffer.from(sequence),
      Buffer.from('"}'),
    ]);
    const error = rejection(
      () => parseCanonicalSessionContextV1({
        cwdBytes: Buffer.from("/workspace"),
        agentEnvJsonBytes: envBytes,
      }),
      "INVALID_UTF8",
      "sessionContextBytes.agentEnvJsonBytes",
    );
    assert.ok(!error.message.includes(label));
    assert.ok(!String(error.cause).includes(envBytes.toString("hex")));
  }
});

test("reader distinguishes invalid JSON from valid but semantically invalid env", () => {
  const secret = "TOP_SECRET_ENV_VALUE_7348";
  const jsonError = rejection(
    () => parseCanonicalSessionContextV1(raw("/workspace", `{"A":"${secret}"`)),
    "INVALID_JSON",
    "sessionContextBytes.agentEnvJsonBytes",
  );
  assert.ok(!jsonError.message.includes(secret));
  assert.equal(jsonError.cause, undefined);

  for (const env of [
    "[]",
    "null",
    '{"A":1}',
    '{"A":{}}',
    '{"A":["x"]}',
    '{"BAD-KEY":"x"}',
    '{"A":"\\u0000"}',
    '{"A":"\\ud800"}',
  ]) {
    assert.throws(
      () => parseCanonicalSessionContextV1(raw("/workspace", env)),
      (error: unknown) => error instanceof SessionContextV1ValidationError &&
        error.code === "INVALID_INPUT" &&
        error.path.startsWith("sessionContextBytes.agentEnvJsonBytes"),
    );
  }
});

test("reader rejects every noncanonical raw env representation after reparsing", () => {
  const noncanonical = [
    '{ "A": "v" }',
    '{"b":"2","a":"1"}',
    '{"A":"line\\n"}',
    '{"A":"line\\u000A"}',
    '{"A":"\\u0062"}',
    '{"A":"\\/"}',
    '{"A":"\\u00e9"}',
    '{"A":"\\ud83d\\ude00"}',
    '{"A":"1","A":"1"}',
  ];
  for (const env of noncanonical) {
    rejection(
      () => parseCanonicalSessionContextV1(raw("/workspace", env)),
      "NON_CANONICAL_ENCODING",
      "sessionContextBytes.agentEnvJsonBytes",
    );
  }
  const secret = "NONCANONICAL_SECRET_9917";
  const error = rejection(
    () => parseCanonicalSessionContextV1(raw("/workspace", `{ "A": "${secret}" }`)),
    "NON_CANONICAL_ENCODING",
    "sessionContextBytes.agentEnvJsonBytes",
  );
  assert.ok(!error.message.includes(secret));
  assert.ok(!String(error.cause).includes(secret));
});

test("UTF-8 BOMs and undeclared raw fields fail closed", () => {
  const bom = Uint8Array.from([0xef, 0xbb, 0xbf]);
  rejection(
    () => parseCanonicalSessionContextV1({
      cwdBytes: Buffer.concat([bom, Buffer.from("/workspace")]),
      agentEnvJsonBytes: Buffer.from("{}"),
    }),
    "NON_CANONICAL_ENCODING",
    "sessionContextBytes.cwdBytes",
  );
  rejection(
    () => parseCanonicalSessionContextV1({
      cwdBytes: Buffer.from("/workspace"),
      agentEnvJsonBytes: Buffer.concat([bom, Buffer.from("{}")]),
    }),
    "NON_CANONICAL_ENCODING",
    "sessionContextBytes.agentEnvJsonBytes",
  );

  rejection(
    () => parseCanonicalSessionContextV1({
      cwdBytes: Buffer.from("/workspace"),
      agentEnvJsonBytes: Buffer.from("{}"),
      digest: DEFAULT_DIGEST,
    }),
    "INVALID_INPUT",
    "sessionContextBytes",
  );
});

test("domain separator, field order, and u32be lengths are all digest-significant", () => {
  const context = canonicalSessionContextV1({ cwd: "/workspace", agentEnv: {} });
  const cwdBytes = context.cwdBytes;
  const envBytes = context.agentEnvJsonBytes;
  const wrongOrder = independentDigest(envBytes, cwdBytes);
  const missingLengths = crypto
    .createHash("sha256")
    .update(Buffer.from("agent-platform/session-context/v1\0/workspace{}", "utf8"))
    .digest("hex");
  const missingNul = crypto
    .createHash("sha256")
    .update(Buffer.from("agent-platform/session-context/v1", "ascii"))
    .update(Buffer.from([0, 0, 0, cwdBytes.byteLength]))
    .update(cwdBytes)
    .update(Buffer.from([0, 0, 0, envBytes.byteLength]))
    .update(envBytes)
    .digest("hex");

  assert.equal(context.contextDigest, DEFAULT_DIGEST);
  assert.notEqual(context.contextDigest, wrongOrder);
  assert.notEqual(context.contextDigest, missingLengths);
  assert.notEqual(context.contextDigest, missingNul);
});
