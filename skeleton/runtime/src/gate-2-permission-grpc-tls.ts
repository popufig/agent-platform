import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import OpenAI from "openai";
import {
  createModels,
  fauxAssistantMessage,
  fauxProvider,
  fauxToolCall,
} from "@earendil-works/pi-ai";
import {
  AgentHarness,
  ExecutionError,
  FileError,
  InMemorySessionStorage,
  Session,
  err,
  ok,
  type ExecutionEnv,
  type FileInfo,
  type Result,
  type ShellExecOptions,
} from "@earendil-works/pi-agent-core";
import { createSkeletonTools } from "./tools.ts";

const KNOWN_PERMISSION_SCOPES = new Set(["addon", "child", "worker", "fs.read", "fs.write"]);
const sourcePath = requiredPath("GATE2_SOURCE_PATH");
const protoPath = requiredPath("GATE2_PROTO_PATH");
const piAiPackageJsonPath = requiredPath("GATE2_PI_AI_PACKAGE_JSON");
const certificatePath = requiredPath("GATE2_TLS_CERTIFICATE");
const privateKeyPath = requiredPath("GATE2_TLS_PRIVATE_KEY");
const wrongCertificatePath = requiredPath("GATE2_TLS_WRONG_CERTIFICATE");
const forbiddenReadPath = requiredPath("GATE2_FORBIDDEN_READ_PATH");
const forbiddenWritePath = requiredPath("GATE2_FORBIDDEN_WRITE_PATH");
const certificateToolOpensslVersion = requiredScalar("GATE2_CERT_TOOL_OPENSSL_VERSION");

type HealthResponse = {
  readonly root: string;
  readonly openat2ResolveSupported: boolean;
  readonly kernel: string;
  readonly isolated: boolean;
  readonly networkIsolated: boolean;
  readonly tenantExecHardened: boolean;
};

interface AgentEnvClient extends grpc.Client {
  health(
    request: Record<string, never>,
    metadata: grpc.Metadata,
    options: grpc.CallOptions,
    callback: (error: grpc.ServiceError | null, response?: HealthResponse) => void,
  ): grpc.ClientUnaryCall;
}

type AgentEnvConstructor = {
  readonly service: grpc.ServiceDefinition;
  new (
    target: string,
    credentials: grpc.ChannelCredentials,
    options?: grpc.ClientOptions,
  ): AgentEnvClient;
};

function requiredScalar(name: string): string {
  const value = process.env[name]?.trim();
  assert.ok(value, `${name} is required`);
  return value;
}

function requiredPath(name: string): string {
  return path.resolve(requiredScalar(name));
}

function permissionHas(scope: string, reference?: string): boolean {
  assert.ok(KNOWN_PERMISSION_SCOPES.has(scope), `unknown Node permission scope in gate: ${scope}`);
  const has = process.permission?.has as ((permission: string, resource?: string) => boolean) | undefined;
  if (typeof has !== "function") throw new TypeError("Node Permission Model is not active");
  return has(scope, reference);
}

function isDenied(error: unknown, permission: string): boolean {
  if (typeof error !== "object" || error === null) return false;
  const candidate = error as { code?: unknown; permission?: unknown };
  return candidate.code === "ERR_ACCESS_DENIED" && candidate.permission === permission;
}

function assertPermissionDenied(operation: () => unknown, permission: string, label: string): void {
  assert.throws(operation, (error) => isDenied(error, permission), label);
}

async function assertWorkerDenied(phase: string): Promise<void> {
  let worker: Worker;
  try {
    worker = new Worker("0", { eval: true });
  } catch (error) {
    assert.ok(
      isDenied(error, "WorkerThreads"),
      `${phase}: Worker must fail with ERR_ACCESS_DENIED/WorkerThreads`,
    );
    return;
  }
  await worker.terminate();
  assert.fail(`${phase}: Worker unexpectedly started while worker permission was absent`);
}

function assertNativeAddonDenied(phase: string): void {
  const require = createRequire(import.meta.url);
  const BetterSqlite3 = require("better-sqlite3") as new (path: string) => { close(): void };
  let database: { close(): void };
  try {
    database = new BetterSqlite3(":memory:");
  } catch (error) {
    assert.equal(
      (error as { code?: unknown }).code,
      "ERR_DLOPEN_DISABLED",
      `${phase}: the real native-addon probe must fail because addon loading is denied`,
    );
    return;
  }
  database.close();
  assert.fail(`${phase}: better-sqlite3 native addon loaded while addon permission was absent`);
}

async function loadPiAiDeclaredDirectDependencies(): Promise<readonly string[]> {
  const packageJson = JSON.parse(readFileSync(piAiPackageJsonPath, "utf8")) as {
    dependencies?: Record<string, string>;
  };
  const dependencies = Object.keys(packageJson.dependencies ?? {}).sort();
  assert.ok(dependencies.length > 0, "pi-ai must declare the direct dependencies being tested");
  const requireFromPiAi = createRequire(piAiPackageJsonPath);
  for (const dependency of dependencies) {
    const entry = requireFromPiAi.resolve(dependency);
    await import(pathToFileURL(entry).href);
  }
  return dependencies;
}

function loadAgentEnvConstructor(): AgentEnvConstructor {
  const definition = protoLoader.loadSync(protoPath, {
    keepCase: false,
    longs: Number,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const loaded = grpc.loadPackageDefinition(definition) as unknown as {
    agentenv: { v1: { AgentEnv: AgentEnvConstructor } };
  };
  return loaded.agentenv.v1.AgentEnv;
}

async function bindTlsServer(
  AgentEnv: AgentEnvConstructor,
  certificate: Buffer,
  privateKey: Buffer,
): Promise<{ readonly server: grpc.Server; readonly port: number }> {
  const server = new grpc.Server();
  server.addService(AgentEnv.service, {
    health(_call: grpc.ServerUnaryCall<Record<string, never>, HealthResponse>, callback: grpc.sendUnaryData<HealthResponse>) {
      callback(null, {
        root: "/permission-gate",
        openat2ResolveSupported: true,
        kernel: "gate-2",
        isolated: true,
        networkIsolated: true,
        tenantExecHardened: true,
      });
    },
  });
  const credentials = grpc.ServerCredentials.createSsl(
    null,
    [{ cert_chain: certificate, private_key: privateKey }],
    false,
  );
  try {
    const port = await new Promise<number>((resolve, reject) => {
      server.bindAsync("127.0.0.1:0", credentials, (error, boundPort) => {
        if (error) reject(error);
        else resolve(boundPort);
      });
    });
    return { server, port };
  } catch (error) {
    server.forceShutdown();
    throw error;
  }
}

async function callHealth(
  AgentEnv: AgentEnvConstructor,
  port: number,
  credentials: grpc.ChannelCredentials,
): Promise<HealthResponse> {
  const client = new AgentEnv(`127.0.0.1:${port}`, credentials, {
    "grpc.ssl_target_name_override": "localhost",
    "grpc.default_authority": "localhost",
  });
  try {
    return await new Promise<HealthResponse>((resolve, reject) => {
      client.health(
        {},
        new grpc.Metadata(),
        { deadline: Date.now() + 2_000 },
        (error, response) => {
          if (error) reject(error);
          else if (!response) reject(new Error("gRPC Health returned no response"));
          else resolve(response);
        },
      );
    });
  } finally {
    client.close();
  }
}

function isGrpcUnavailable(error: unknown): error is grpc.ServiceError {
  return error instanceof Error
    && "code" in error
    && (error as grpc.ServiceError).code === grpc.status.UNAVAILABLE;
}

function isCertificateRefusal(error: unknown): boolean {
  return isGrpcUnavailable(error)
    && /certificate|self[ -]signed|unknown ca|verify/iu.test(error.details);
}

function isPlaintextToTlsRefusal(error: unknown): boolean {
  assert.ok(isGrpcUnavailable(error), "plaintext-to-TLS refusal must be gRPC UNAVAILABLE");
  assert.doesNotMatch(error.details, /ECONNREFUSED/iu, "plaintext negative control must reach the live TLS listener");
  return true;
}

async function shutdown(server: grpc.Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      server.forceShutdown();
      reject(new Error("gRPC server did not shut down within 2 seconds; forced shutdown"));
    }, 2_000);
    server.tryShutdown((error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) {
        server.forceShutdown();
        reject(error);
      }
      else resolve();
    });
  });
}

class GateExecutionEnv implements ExecutionEnv {
  readonly cwd = "/workspace";
  readonly execCalls: string[] = [];
  readonly readCalls: string[] = [];
  readonly writeCalls: Array<{ readonly path: string; readonly content: string }> = [];
  private readonly AgentEnv: AgentEnvConstructor;
  private readonly port: number;
  private readonly certificate: Buffer;

  constructor(
    AgentEnv: AgentEnvConstructor,
    port: number,
    certificate: Buffer,
  ) {
    this.AgentEnv = AgentEnv;
    this.port = port;
    this.certificate = certificate;
  }

  private async health(): Promise<HealthResponse> {
    return callHealth(
      this.AgentEnv,
      this.port,
      grpc.credentials.createSsl(this.certificate),
    );
  }

  private unavailable(operation: string, target?: string): FileError {
    return new FileError("not_supported", `${operation} is outside the Gate 2 product-tool probe`, target);
  }

  async absolutePath(target: string): Promise<Result<string, FileError>> {
    if (typeof target !== "string") return err(new FileError("invalid", "path must be a string"));
    return ok(path.posix.resolve(this.cwd, target));
  }

  async joinPath(parts: string[]): Promise<Result<string, FileError>> {
    if (!Array.isArray(parts) || parts.some((part) => typeof part !== "string")) {
      return err(new FileError("invalid", "parts must be strings"));
    }
    return ok(path.posix.join(...parts));
  }

  async readTextFile(target: string, abortSignal?: AbortSignal): Promise<Result<string, FileError>> {
    if (abortSignal?.aborted) return err(new FileError("aborted", "read aborted", target));
    try {
      const health = await this.health();
      this.readCalls.push(target);
      return ok(`health:${health.root}`);
    } catch (error) {
      return err(new FileError("unknown", `TLS gRPC read adapter: ${String(error)}`, target));
    }
  }

  async readTextLines(target: string): Promise<Result<string[], FileError>> {
    return err(this.unavailable("readTextLines", target));
  }

  async readBinaryFile(target: string): Promise<Result<Uint8Array, FileError>> {
    return err(this.unavailable("readBinaryFile", target));
  }

  async writeFile(
    target: string,
    content: string | Uint8Array,
    abortSignal?: AbortSignal,
  ): Promise<Result<void, FileError>> {
    if (abortSignal?.aborted) return err(new FileError("aborted", "write aborted", target));
    try {
      await this.health();
      this.writeCalls.push({
        path: target,
        content: typeof content === "string" ? content : Buffer.from(content).toString("utf8"),
      });
      return ok(undefined);
    } catch (error) {
      return err(new FileError("unknown", `TLS gRPC write adapter: ${String(error)}`, target));
    }
  }

  async appendFile(target: string): Promise<Result<void, FileError>> {
    return err(this.unavailable("appendFile", target));
  }

  async fileInfo(target: string): Promise<Result<FileInfo, FileError>> {
    return err(this.unavailable("fileInfo", target));
  }

  async listDir(target: string): Promise<Result<FileInfo[], FileError>> {
    return err(this.unavailable("listDir", target));
  }

  async canonicalPath(target: string): Promise<Result<string, FileError>> {
    return err(this.unavailable("canonicalPath", target));
  }

  async exists(target: string): Promise<Result<boolean, FileError>> {
    return err(this.unavailable("exists", target));
  }

  async createDir(target: string): Promise<Result<void, FileError>> {
    return err(this.unavailable("createDir", target));
  }

  async remove(target: string): Promise<Result<void, FileError>> {
    return err(this.unavailable("remove", target));
  }

  async createTempDir(): Promise<Result<string, FileError>> {
    return err(this.unavailable("createTempDir"));
  }

  async createTempFile(): Promise<Result<string, FileError>> {
    return err(this.unavailable("createTempFile"));
  }

  async exec(
    command: string,
    options?: ShellExecOptions,
  ): Promise<Result<{ stdout: string; stderr: string; exitCode: number }, ExecutionError>> {
    if (options?.abortSignal?.aborted) return err(new ExecutionError("aborted", "exec aborted"));
    try {
      const health = await this.health();
      this.execCalls.push(command);
      return ok({ stdout: `${command}:${health.root}`, stderr: "", exitCode: 0 });
    } catch (error) {
      return err(new ExecutionError("unknown", `TLS gRPC exec adapter: ${String(error)}`));
    }
  }

  async cleanup(): Promise<void> {}
}

async function runHarnessProductToolTurn(
  AgentEnv: AgentEnvConstructor,
  port: number,
  certificate: Buffer,
): Promise<number> {
  const env = new GateExecutionEnv(AgentEnv, port, certificate);
  const tools = createSkeletonTools(env);
  const models = createModels();
  const faux = fauxProvider({ provider: "permission-gate-faux" });
  models.setProvider(faux.provider);
  faux.setResponses([
    fauxAssistantMessage([
      fauxToolCall("read", { path: "/workspace/input.txt" }),
      fauxToolCall("write", { path: "/workspace/output.txt", content: "gate-2" }),
      fauxToolCall("bash", { command: "health" }),
    ]),
    fauxAssistantMessage("permission gate product-tool turn complete"),
  ]);
  const session = new Session(new InMemorySessionStorage());
  const harness = new AgentHarness({
    models,
    env,
    session,
    model: faux.getModel(),
    tools,
    systemPrompt: "Exercise the real skeleton Tool adapters without external effects.",
  });
  await harness.prompt("call the read, write, and bash tools");
  const entries = await session.getEntries();
  assert.deepEqual(env.readCalls, ["/workspace/input.txt"], "the product read Tool must cross TLS exactly once");
  assert.deepEqual(
    env.writeCalls,
    [{ path: "/workspace/output.txt", content: "gate-2" }],
    "the product write Tool must cross TLS exactly once",
  );
  assert.deepEqual(env.execCalls, ["health"], "the product bash Tool must cross TLS exactly once");
  assert.equal(entries.length, 6, "the real AgentHarness three-Tool turn must persist exactly six entries");
  return entries.length;
}

async function assertPermissionDenials(phase: string): Promise<void> {
  assertPermissionDenied(
    () => readFileSync(forbiddenReadPath),
    "FileSystemRead",
    `${phase}: an existing file outside the exact read allowlist must be denied`,
  );
  assertPermissionDenied(
    () => readFileSync("/etc/hosts"),
    "FileSystemRead",
    `${phase}: an existing operating-system file must be denied`,
  );
  assertPermissionDenied(
    () => writeFileSync(forbiddenWritePath, "forbidden"),
    "FileSystemWrite",
    `${phase}: filesystem writes must be denied`,
  );
  assertPermissionDenied(
    () => spawnSync(process.execPath, ["--version"]),
    "ChildProcess",
    `${phase}: child processes must be denied`,
  );
  await assertWorkerDenied(phase);
  assertNativeAddonDenied(phase);
}

async function main(): Promise<void> {
  assert.equal(permissionHas("fs.read", sourcePath), true, "the exact gate source must be readable");
  assert.equal(permissionHas("fs.write", forbiddenWritePath), false, "filesystem writes must be denied");
  assert.equal(permissionHas("child"), false, "child processes must be denied");
  assert.equal(permissionHas("worker"), false, "Worker threads must be denied");
  assert.equal(permissionHas("addon"), false, "native addons must be denied");

  await assertPermissionDenials("after static Runtime imports, before pi-ai dependency-closure expansion");

  const dependencies = await loadPiAiDeclaredDirectDependencies();
  const openAiClient = new OpenAI({ apiKey: "gate-2-non-secret", baseURL: "https://localhost.invalid" });
  assert.ok(openAiClient, "the configured OpenAI client must construct without a network request");

  const { DatabaseSync } = await import("node:sqlite");
  const operationalDatabase = new DatabaseSync(":memory:");
  operationalDatabase.exec("CREATE TABLE gate2(value TEXT) STRICT");
  operationalDatabase.close();

  await assertPermissionDenials("after pi-ai declared dependency-closure expansion");

  const AgentEnv = loadAgentEnvConstructor();
  const certificate = readFileSync(certificatePath);
  const privateKey = readFileSync(privateKeyPath);
  const wrongCertificate = readFileSync(wrongCertificatePath);
  const { server, port } = await bindTlsServer(AgentEnv, certificate, privateKey);
  let response: HealthResponse;
  let transcriptEntries: number;
  try {
    response = await callHealth(AgentEnv, port, grpc.credentials.createSsl(certificate));
    await assert.rejects(
      callHealth(AgentEnv, port, grpc.credentials.createSsl(wrongCertificate)),
      isCertificateRefusal,
      "a client trusting the wrong CA must not complete the RPC",
    );
    await assert.rejects(
      callHealth(AgentEnv, port, grpc.credentials.createInsecure()),
      isPlaintextToTlsRefusal,
      "a plaintext client must not complete an RPC to the TLS server",
    );
    transcriptEntries = await runHarnessProductToolTurn(AgentEnv, port, certificate);
  } finally {
    await shutdown(server);
  }
  assert.equal(response.root, "/permission-gate");

  console.log(JSON.stringify({
    gate: "walking-skeleton-gate-2",
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    nodeOpenssl: process.versions.openssl,
    nodeSharedOpenssl: process.config.variables.node_shared_openssl,
    certificateToolOpenssl: certificateToolOpensslVersion,
    permissionModel: true,
    permissionDenialsRecheckedAfterDependencyLoad: true,
    denied: ["child", "worker", "addon", "fs.write", "fs.read.outside-exact-allowlist"],
    grpcContract: "agentenv.v1.AgentEnv/Health via checked-in protobuf",
    grpcTls: "server-authenticated loopback; wrong-CA and plaintext clients refused; no mTLS claim",
    piAiDeclaredDirectDependenciesLoaded: dependencies,
    configuredProviderClient: "openai constructed without network",
    operationalSqlite: "node:sqlite; better-sqlite3 is denial sentinel only per Decision #38",
    realPiHarnessTranscriptEntries: transcriptEntries,
    productToolsExercised: ["bash", "read", "write"],
    executionEnvToolPath: "AgentHarness -> skeleton Tool adapter -> total ExecutionEnv -> TLS protobuf RPC",
    permissionModelDoesNotRestrictProcessEnv: typeof process.env.PATH === "string",
    permissionModelStability: "not inferred; requires the supported Node-line decision",
    transportBoundary: "TCP loopback dependency gate only; no AF_VSOCK/O10 credit",
    verdict: "PASS",
  }));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
