/**
 * Health of the platform as an operator needs it (decision #90): a handful of conditions
 * that each need a person, raised once when they start and once when they clear.
 *
 *   disk          free space where the state directory lives
 *   sandboxes     sandboxes failing to start
 *   model         model requests ending in errors
 *   restore       Sessions that could not be restored at startup
 *   backup        the newest backup is older than a day (when BACKUP_DIR is known)
 *   restart       the previous run ended without a clean shutdown
 *
 * Notifications go to one webhook (Feishu, WeCom, Slack or a generic JSON receiver).
 * Without one, issues are still logged and shown to admins in the shell.
 */
import * as fs from "node:fs/promises";

export type Severity = "warn" | "critical";

export interface Issue {
  readonly key: string;
  readonly severity: Severity;
  readonly message: string;
  readonly since: string;
}

export type WebhookKind = "feishu" | "wecom" | "slack" | "generic";

/** The request body each receiver expects for a plain text message. */
export function webhookBody(kind: WebhookKind, text: string): unknown {
  switch (kind) {
    case "feishu":
      return { msg_type: "text", content: { text } };
    case "wecom":
      return { msgtype: "text", text: { content: text } };
    case "slack":
    case "generic":
      return { text };
  }
}

export function webhookNotifier(url: string, kind: WebhookKind, log: (l: string) => void): (text: string) => Promise<void> {
  return async (text) => {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(webhookBody(kind, text)),
        signal: AbortSignal.timeout(10_000),
      });
      if (!r.ok) log(`  alert webhook answered HTTP ${r.status}`);
    } catch (e) {
      log(`  alert webhook failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  };
}

export interface MonitorOptions {
  readonly name: string;
  readonly stateDir: string;
  readonly backupDir?: string;
  readonly notify?: (text: string) => Promise<void>;
  readonly log: (line: string) => void;
  /** Thresholds; tests shrink them. */
  readonly windowMs?: number;
  readonly burst?: number;
  readonly diskWarnFraction?: number;
  readonly diskCriticalFraction?: number;
  readonly backupMaxAgeMs?: number;
  readonly now?: () => number;
  readonly statfs?: (dir: string) => Promise<{ bavail: number; blocks: number; bsize: number }>;
}

export class Monitor {
  readonly #o: MonitorOptions;
  readonly #issues = new Map<string, Issue>();
  readonly #events = new Map<string, number[]>();
  readonly #details = new Map<string, string>();
  #timer: NodeJS.Timeout | null = null;
  /** Conditions owned by the caller (restore failures), merged into each evaluation. */
  readonly #held = new Map<string, { severity: Severity; message: string }>();

  constructor(o: MonitorOptions) {
    this.#o = o;
  }

  #now(): number {
    return this.#o.now?.() ?? Date.now();
  }

  /** Count one occurrence of a burst-type condition (sandboxes, model). */
  record(kind: "sandboxes" | "model", detail: string): void {
    const list = (this.#events.get(kind) ?? []).filter((t) => t > this.#now() - (this.#o.windowMs ?? 15 * 60_000));
    list.push(this.#now());
    this.#events.set(kind, list);
    this.#details.set(kind, detail.slice(0, 300));
  }

  /** Set or clear (message undefined) a condition the caller knows about directly. */
  hold(key: string, severity: Severity, message: string | undefined): void {
    if (message === undefined) this.#held.delete(key);
    else this.#held.set(key, { severity, message });
  }

  issues(): Issue[] {
    return [...this.#issues.values()];
  }

  /** Evaluate every condition, then notify about what started and what cleared. */
  async check(): Promise<Issue[]> {
    const found = new Map<string, { severity: Severity; message: string }>();
    const window = this.#o.windowMs ?? 15 * 60_000;
    const burst = this.#o.burst ?? 3;

    try {
      const st = await (this.#o.statfs ?? ((d) => fs.statfs(d)))(this.#o.stateDir);
      const free = st.bavail / st.blocks;
      const freeGiB = (st.bavail * st.bsize) / 1024 ** 3;
      if (free < (this.#o.diskCriticalFraction ?? 0.05)) found.set("disk", { severity: "critical", message: `only ${(free * 100).toFixed(1)}% (${freeGiB.toFixed(1)} GiB) free for the platform's state` });
      else if (free < (this.#o.diskWarnFraction ?? 0.15)) found.set("disk", { severity: "warn", message: `${(free * 100).toFixed(1)}% (${freeGiB.toFixed(1)} GiB) free for the platform's state` });
    } catch (e) {
      found.set("disk", { severity: "warn", message: `cannot read free space: ${String(e)}` });
    }

    for (const [kind, what] of [["sandboxes", "sandbox starts failed"], ["model", "model requests failed"]] as const) {
      const n = (this.#events.get(kind) ?? []).filter((t) => t > this.#now() - window).length;
      if (n >= burst) found.set(kind, { severity: "warn", message: `${n} ${what} in the last ${Math.round(window / 60_000)} minutes; latest: ${this.#details.get(kind) ?? ""}` });
    }

    if (this.#o.backupDir) {
      const newest = await fs
        .readdir(this.#o.backupDir, { withFileTypes: true })
        .then(async (es) => Math.max(0, ...(await Promise.all(es.filter((e) => e.isDirectory()).map((e) => fs.stat(`${this.#o.backupDir}/${e.name}`).then((s) => s.mtimeMs))))))
        .catch(() => 0);
      const age = this.#now() - newest;
      if (newest === 0) found.set("backup", { severity: "warn", message: `no backup found in ${this.#o.backupDir}` });
      else if (age > (this.#o.backupMaxAgeMs ?? 26 * 3600_000)) found.set("backup", { severity: "warn", message: `the newest backup is ${Math.round(age / 3600_000)} hours old` });
    }

    for (const [k, v] of this.#held) found.set(k, v);

    for (const [key, v] of found) {
      const had = this.#issues.get(key);
      if (had && had.severity === v.severity) continue;
      const issue = { key, ...v, since: had?.since ?? new Date(this.#now()).toISOString() };
      this.#issues.set(key, issue);
      await this.#say(`${v.severity === "critical" ? "🔴" : "🟠"} ${this.#o.name}: ${v.message}`);
    }
    for (const [key, had] of [...this.#issues]) {
      if (found.has(key)) continue;
      this.#issues.delete(key);
      await this.#say(`✅ ${this.#o.name}: resolved -- ${had.message}`);
    }
    return this.issues();
  }

  async #say(text: string): Promise<void> {
    this.#o.log(`  [monitor] ${text}`);
    await this.#o.notify?.(text);
  }

  /** Announce something that is not a standing condition (a restart after a crash). */
  async announce(text: string): Promise<void> {
    await this.#say(`🟠 ${this.#o.name}: ${text}`);
  }

  start(everyMs = 60_000): void {
    this.#timer = setInterval(() => void this.check().catch((e) => this.#o.log(`  [monitor] check failed: ${String(e)}`)), everyMs);
    this.#timer.unref();
  }

  stop(): void {
    if (this.#timer) clearInterval(this.#timer);
  }
}

/**
 * Unclean-exit detection: a marker exists while the platform runs and is removed on a clean
 * close. Found at startup, it means the previous run died (crash, OOM kill, power loss).
 */
export async function markRunning(stateDir: string): Promise<{ uncleanBefore: boolean; clear: () => Promise<void> }> {
  const marker = `${stateDir}/running`;
  const uncleanBefore = await fs.stat(marker).then(() => true, () => false);
  await fs.writeFile(marker, `${process.pid}\n`, { mode: 0o600 });
  return { uncleanBefore, clear: () => fs.rm(marker, { force: true }) };
}
