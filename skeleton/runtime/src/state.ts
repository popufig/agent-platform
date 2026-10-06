/**
 * Control-plane state on the host: the Session registry, the per-install secrets and the
 * transcript directory. None of it is ever mounted into a sandbox (core-principles §8).
 *
 *   <stateDir>/                 0700
 *     sessions.json             0600  Session records, rewritten atomically
 *     access-token              0600  the web UI's shared access token
 *     token-seed                0600  HMAC seed for per-Session daemon tokens
 *     transcripts/<id>/         0700  pi-durable JSONL storage, one directory per Session
 *
 * Attribution (`templateId`, `sessionId`, `actorId`) is on the record before the Session's
 * first transcript entry can exist (core-principles §9).
 */
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import * as os from "node:os";

export interface SessionRecord {
  readonly id: string;
  readonly templateId: string;
  readonly title: string;
  readonly actorId: string;
  readonly daemonPort: number;
  readonly webPort: number;
  readonly createdAt: string;
}

export interface PortRanges {
  readonly daemon: readonly [number, number];
  readonly web: readonly [number, number];
}

/**
 * One browser origin per Session means one port per Session, so the web range IS the
 * platform's Session capacity. SESSION_PORTS / DAEMON_PORTS ("lo-hi") override; the daemon
 * range is used by the Docker engine only (Firecracker talks vsock).
 */
export const DEFAULT_PORT_RANGES: PortRanges = { daemon: [21000, 21999], web: [20000, 20999] };

export function portRangesFromEnv(env = process.env): PortRanges {
  const parse = (name: string, fallback: readonly [number, number]): readonly [number, number] => {
    const raw = env[name];
    if (!raw) return fallback;
    const m = /^(\d{4,5})-(\d{4,5})$/.exec(raw);
    const lo = Number(m?.[1]);
    const hi = Number(m?.[2]);
    if (!m || lo < 1024 || hi > 65535 || lo > hi) throw new Error(`${name} must look like 20000-20999`);
    return [lo, hi];
  };
  const r = { daemon: parse("DAEMON_PORTS", DEFAULT_PORT_RANGES.daemon), web: parse("SESSION_PORTS", DEFAULT_PORT_RANGES.web) };
  if (r.web[0] <= r.daemon[1] && r.daemon[0] <= r.web[1]) throw new Error("SESSION_PORTS and DAEMON_PORTS overlap");
  return r;
}

export const SESSION_ID_RE = /^s-[0-9a-f]{8}$/;

export const defaultStateDir = (): string =>
  process.env.AGENT_PLATFORM_STATE_DIR ?? nodePath.join(os.homedir(), ".agent-platform-mvp");

async function readOrCreateSecret(file: string): Promise<string> {
  try {
    const v = (await fs.readFile(file, "utf8")).trim();
    if (/^[0-9a-f]{64}$/.test(v)) return v;
    throw new Error(`${file} is malformed; delete it to regenerate`);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
  const v = crypto.randomBytes(32).toString("hex");
  // `wx`: never overwrite a secret another process just created.
  await fs.writeFile(file, `${v}\n`, { mode: 0o600, flag: "wx" });
  return v;
}

function isRecord(v: unknown): v is SessionRecord {
  const o = v as Record<string, unknown>;
  return typeof o === "object" && o !== null &&
    typeof o.id === "string" && SESSION_ID_RE.test(o.id) &&
    typeof o.templateId === "string" && typeof o.title === "string" && typeof o.actorId === "string" &&
    Number.isInteger(o.daemonPort) && Number.isInteger(o.webPort) && typeof o.createdAt === "string";
}

export class StateStore {
  readonly dir: string;
  readonly accessToken: string;
  readonly tokenSeed: string;
  readonly ports: PortRanges;
  #records: SessionRecord[];

  private constructor(dir: string, accessToken: string, tokenSeed: string, ports: PortRanges, records: SessionRecord[]) {
    this.dir = dir;
    this.accessToken = accessToken;
    this.tokenSeed = tokenSeed;
    this.ports = ports;
    this.#records = records;
  }

  static async open(dir: string, ports: PortRanges = DEFAULT_PORT_RANGES): Promise<StateStore> {
    await fs.mkdir(nodePath.join(dir, "transcripts"), { recursive: true, mode: 0o700 });
    await fs.chmod(dir, 0o700);
    await fs.chmod(nodePath.join(dir, "transcripts"), 0o700);
    const accessToken = await readOrCreateSecret(nodePath.join(dir, "access-token"));
    const tokenSeed = await readOrCreateSecret(nodePath.join(dir, "token-seed"));

    let records: SessionRecord[] = [];
    try {
      const parsed = JSON.parse(await fs.readFile(nodePath.join(dir, "sessions.json"), "utf8")) as unknown;
      if (!Array.isArray(parsed) || !parsed.every(isRecord)) {
        throw new Error(`${dir}/sessions.json is malformed; refusing to guess which Sessions exist`);
      }
      records = parsed;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
    return new StateStore(dir, accessToken, tokenSeed, ports, records);
  }

  sessions(): readonly SessionRecord[] {
    return this.#records;
  }

  get(id: string): SessionRecord | undefined {
    return this.#records.find((r) => r.id === id);
  }

  transcriptDir(): string {
    return nodePath.join(this.dir, "transcripts");
  }

  /** The Session's conversation store: a pi-durable JSONL directory (decision #87). */
  conversationDir(id: string): string {
    if (!SESSION_ID_RE.test(id)) throw new Error(`invalid session id ${JSON.stringify(id)}`);
    return nodePath.join(this.transcriptDir(), id);
  }

  /** The lowest free port pair. Callers serialize create/delete, so no two allocations race. */
  allocatePorts(): { daemonPort: number; webPort: number } {
    const pick = ([lo, hi]: readonly [number, number], used: Set<number>): number => {
      for (let p = lo; p <= hi; p++) if (!used.has(p)) return p;
      throw new Error(`no free port in [${lo}, ${hi}]; delete a Session first`);
    };
    return {
      daemonPort: pick(this.ports.daemon, new Set(this.#records.map((r) => r.daemonPort))),
      webPort: pick(this.ports.web, new Set(this.#records.map((r) => r.webPort))),
    };
  }

  newSessionId(): string {
    for (;;) {
      const id = `s-${crypto.randomBytes(4).toString("hex")}`;
      if (!this.get(id)) return id;
    }
  }

  async add(record: SessionRecord): Promise<void> {
    if (this.get(record.id)) throw new Error(`session ${record.id} already exists`);
    await this.#persist([...this.#records, record]);
  }

  async retitle(id: string, title: string): Promise<void> {
    if (!this.get(id)) throw new Error(`no session ${id}`);
    await this.#persist(this.#records.map((r) => (r.id === id ? { ...r, title } : r)));
  }

  async remove(id: string): Promise<void> {
    await this.#persist(this.#records.filter((r) => r.id !== id));
    await fs.rm(this.conversationDir(id), { recursive: true, force: true });
  }

  async #persist(next: SessionRecord[]): Promise<void> {
    const file = nodePath.join(this.dir, "sessions.json");
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
    await fs.rename(tmp, file);
    this.#records = next;
  }
}
