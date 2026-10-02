/**
 * Who may use the platform, and as what. This is the interaction application's own
 * access model (core-principles §6): the platform only ever sees an authenticated,
 * authorized actor.
 *
 *   <stateDir>/users.json   0600, rewritten atomically
 *
 * A login is the identity the transport authenticated (a Tailscale login name such as
 * alice@example.com). Being on the tailnet is NOT enough: an unknown login is refused, so
 * membership is an explicit, server-side rule that fails closed.
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";

export type Role = "admin" | "member";

export interface UserRecord {
  readonly login: string;
  readonly role: Role;
  readonly addedAt: string;
  readonly addedBy: string;
}

export class UserError extends Error {}

export const LOGIN_RE = /^[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,190}$/;

function isUser(v: unknown): v is UserRecord {
  const o = v as Record<string, unknown>;
  return typeof o === "object" && o !== null && typeof o.login === "string" && LOGIN_RE.test(o.login) &&
    (o.role === "admin" || o.role === "member") && typeof o.addedAt === "string" && typeof o.addedBy === "string";
}

export class UserStore {
  readonly #file: string;
  #users: UserRecord[];

  private constructor(file: string, users: UserRecord[]) {
    this.#file = file;
    this.#users = users;
  }

  /** `admins` bootstraps an EMPTY store (PLATFORM_ADMINS); it never edits an existing one. */
  static async open(stateDir: string, admins: readonly string[]): Promise<UserStore> {
    const file = nodePath.join(stateDir, "users.json");
    let users: UserRecord[] = [];
    try {
      const parsed = JSON.parse(await fs.readFile(file, "utf8")) as unknown;
      if (!Array.isArray(parsed) || !parsed.every(isUser)) throw new UserError(`${file} is malformed; refusing to guess who may log in`);
      users = parsed;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
    const store = new UserStore(file, users);
    if (users.length === 0 && admins.length > 0) {
      for (const login of admins) await store.add(login, "admin", "bootstrap:PLATFORM_ADMINS");
    }
    return store;
  }

  list(): readonly UserRecord[] {
    return this.#users;
  }

  get(login: string): UserRecord | undefined {
    return this.#users.find((u) => u.login === login.toLowerCase());
  }

  async add(login: string, role: Role, by: string): Promise<UserRecord> {
    const l = login.trim().toLowerCase();
    if (!LOGIN_RE.test(l)) throw new UserError(`not a login name: ${JSON.stringify(login)}`);
    if (role !== "admin" && role !== "member") throw new UserError("role must be admin or member");
    const rec: UserRecord = { login: l, role, addedAt: new Date().toISOString(), addedBy: by };
    await this.#persist([...this.#users.filter((u) => u.login !== l), rec]);
    return rec;
  }

  async remove(login: string): Promise<void> {
    const l = login.toLowerCase();
    if (!this.get(l)) throw new UserError(`no user ${JSON.stringify(login)}`);
    const next = this.#users.filter((u) => u.login !== l);
    if (!next.some((u) => u.role === "admin")) throw new UserError("the last admin cannot be removed");
    await this.#persist(next);
  }

  async #persist(next: UserRecord[]): Promise<void> {
    if (next.length > 0 && !next.some((u) => u.role === "admin")) throw new UserError("at least one admin is required");
    const tmp = `${this.#file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
    await fs.rename(tmp, this.#file);
    this.#users = next;
  }
}
