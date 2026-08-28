/**
 * A pi `SessionStorage` adapter whose mutations are fenced by an opaque TURN or
 * ADMIN lease.
 *
 * This class is deliberately not an authority client. Its backend is already bound
 * to exactly one Session and exposes only the three operations needed here. That
 * keeps Session selection, credentials, SQL, and route-generation policy out of the
 * pi adapter and prevents a caller-supplied Session id from becoming authority.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes } from "node:crypto";
import {
  SessionError,
  type SessionMetadata,
  type SessionStorage,
  type SessionTreeEntry,
} from "@earendil-works/pi-agent-core";

/** The only lease property this adapter interprets. The backend interprets the rest. */
export interface StorageMutationContext {
  readonly kind: "TURN" | "ADMIN";
}

/**
 * Session-bound persistence boundary used by {@link FencedSessionStorage}.
 *
 * Implementations MUST be constructed for one immutable Session identity. In
 * particular, none of these methods may select a Session from tenant-controlled
 * input.
 */
export interface FencedSessionBackend<
  TLease extends StorageMutationContext = StorageMutationContext,
> {
  /**
   * Return entries in durable append order.
   *
   * Without a lease, this returns committed rows only. With a lease, it atomically
   * validates that lease and returns committed rows plus only that lease's pending
   * rows. It must never expose another mutation's pending rows.
   */
  listVisibleEntries(lease?: TLease): Promise<readonly SessionTreeEntry[]>;

  /**
   * Atomically validate `lease`, compare the current visible head with
   * `expectedHead`, stage `entry`, and move the pending head to `nextHead`.
   *
   * A separate check followed by an insert is not an implementation of this method:
   * the comparison, append, and head update share one authority transaction.
   */
  stageEntry(
    lease: TLease,
    entry: SessionTreeEntry,
    expectedHead: string | null,
    nextHead: string | null,
  ): Promise<void>;

  /** Reject an invalid, expired, completed, or superseded lease. */
  assertLease(lease: TLease): Promise<void>;
}

export interface FencedSessionStorageOptions<
  TMetadata extends SessionMetadata,
  TLease extends StorageMutationContext,
> {
  /** Stable Session metadata. Route generations do not belong here. */
  readonly metadata: TMetadata;
  /** A backend already bound to the same Session as `metadata`. */
  readonly backend: FencedSessionBackend<TLease>;
}

interface MutationFrame<TLease extends StorageMutationContext> {
  readonly lease: TLease;
  /**
   * Revoked when the trusted callback settles. Detached async children inherit the
   * frame object, so this flag stops them from silently retaining ambient authority.
   */
  active: boolean;
}

type EntryOfType<TType extends SessionTreeEntry["type"]> = Extract<
  SessionTreeEntry,
  { type: TType }
>;

function leafAfterEntry(entry: SessionTreeEntry): string | null {
  return entry.type === "leaf" ? entry.targetId : entry.id;
}

function deriveLeaf(entries: readonly SessionTreeEntry[]): string | null {
  let leaf: string | null = null;
  for (const entry of entries) leaf = leafAfterEntry(entry);
  return leaf;
}

function indexEntries(entries: readonly SessionTreeEntry[]): Map<string, SessionTreeEntry> {
  return new Map(entries.map((entry) => [entry.id, entry]));
}

/**
 * Lease-fenced, non-caching implementation of pi's `SessionStorage` contract.
 *
 * Reads inside {@link runWithMutationContext} see committed entries plus that
 * mutation's own staged entries. Reads outside it see committed entries only. The
 * backend owns that visibility rule; this adapter never caches or merges views.
 */
export class FencedSessionStorage<
  TMetadata extends SessionMetadata = SessionMetadata,
  TLease extends StorageMutationContext = StorageMutationContext,
> implements SessionStorage<TMetadata> {
  readonly #metadata: TMetadata;
  readonly #backend: FencedSessionBackend<TLease>;
  readonly #mutation = new AsyncLocalStorage<MutationFrame<TLease>>();

  constructor(options: FencedSessionStorageOptions<TMetadata, TLease>) {
    this.#metadata = options.metadata;
    this.#backend = options.backend;
  }

  /**
   * Bind one opaque TURN/ADMIN lease to the complete async call chain.
   *
   * Only trusted orchestration code should call this method. Possessing a generated
   * entry id does not enter this context and therefore conveys no write authority.
   */
  async runWithMutationContext<TResult>(
    lease: TLease,
    callback: () => TResult | PromiseLike<TResult>,
  ): Promise<TResult> {
    this.#validateContext(lease);

    const inherited = this.#mutation.getStore();
    if (inherited) {
      if (!inherited.active) {
        throw new SessionError("storage", "Cannot revive an expired Session mutation context");
      }
      if (inherited.lease !== lease) {
        throw new SessionError("storage", "Cannot replace an active Session mutation context");
      }
      await this.#backend.assertLease(lease);
      return await callback();
    }

    await this.#backend.assertLease(lease);
    const frame: MutationFrame<TLease> = { lease, active: true };
    return await this.#mutation.run(frame, async () => {
      try {
        return await callback();
      } finally {
        frame.active = false;
      }
    });
  }

  async getMetadata(): Promise<TMetadata> {
    return this.#metadata;
  }

  /** Revalidate the ambient mutation before a provider request or tool dispatch. */
  async assertCurrentMutation(): Promise<void> {
    const frame = this.#frameForMutation("assertCurrentMutation");
    await this.#backend.assertLease(frame.lease);
    this.#assertFrameActive(frame, "assertCurrentMutation");
  }

  async getLeafId(): Promise<string | null> {
    const entries = await this.#visibleEntries("getLeafId");
    const leaf = deriveLeaf(entries);
    if (leaf !== null && !indexEntries(entries).has(leaf)) {
      throw new SessionError("invalid_session", `Entry ${leaf} not found`);
    }
    return leaf;
  }

  async setLeafId(leafId: string | null): Promise<void> {
    const view = await this.#mutationView("setLeafId");
    if (view.frame.lease.kind !== "ADMIN") {
      throw new SessionError("storage", "setLeafId requires an ADMIN Session mutation context");
    }
    if (leafId !== null && !indexEntries(view.entries).has(leafId)) {
      throw new SessionError("not_found", `Entry ${leafId} not found`);
    }

    const expectedHead = deriveLeaf(view.entries);
    const entry: SessionTreeEntry = {
      type: "leaf",
      id: await this.createEntryId(),
      parentId: expectedHead,
      timestamp: new Date().toISOString(),
      targetId: leafId,
    };
    this.#assertFrameActive(view.frame, "setLeafId");
    await this.#backend.stageEntry(view.frame.lease, entry, expectedHead, leafId);
  }

  /**
   * Generate an unpredictable identifier without consulting or mutating storage.
   * The 256 random bits make collision probing unnecessary; `appendEntry` remains
   * independently lease-gated and the backend still rejects an actual collision.
   */
  async createEntryId(): Promise<string> {
    return randomBytes(32).toString("base64url");
  }

  async appendEntry(entry: SessionTreeEntry): Promise<void> {
    const view = await this.#mutationView("appendEntry");
    const expectedHead = deriveLeaf(view.entries);
    const nextHead = leafAfterEntry(entry);
    this.#assertFrameActive(view.frame, "appendEntry");
    await this.#backend.stageEntry(view.frame.lease, entry, expectedHead, nextHead);
  }

  async getEntry(id: string): Promise<SessionTreeEntry | undefined> {
    return indexEntries(await this.#visibleEntries("getEntry")).get(id);
  }

  async findEntries<TType extends SessionTreeEntry["type"]>(
    type: TType,
  ): Promise<Array<EntryOfType<TType>>> {
    const entries = await this.#visibleEntries("findEntries");
    return entries.filter((entry) => entry.type === type) as Array<EntryOfType<TType>>;
  }

  async getLabel(id: string): Promise<string | undefined> {
    let label: string | undefined;
    for (const entry of await this.#visibleEntries("getLabel")) {
      if (entry.type !== "label" || entry.targetId !== id) continue;
      const next = entry.label?.trim();
      label = next || undefined;
    }
    return label;
  }

  async getPathToRoot(leafId: string | null): Promise<SessionTreeEntry[]> {
    if (leafId === null) return [];

    const byId = indexEntries(await this.#visibleEntries("getPathToRoot"));
    let current = byId.get(leafId);
    if (!current) throw new SessionError("not_found", `Entry ${leafId} not found`);

    const path: SessionTreeEntry[] = [];
    const visited = new Set<string>();
    while (current) {
      if (visited.has(current.id)) {
        throw new SessionError("invalid_session", `Cycle detected at entry ${current.id}`);
      }
      visited.add(current.id);
      path.push(current);

      if (!current.parentId) break;
      const parent = byId.get(current.parentId);
      if (!parent) {
        throw new SessionError("invalid_session", `Entry ${current.parentId} not found`);
      }
      current = parent;
    }

    path.reverse();
    return path;
  }

  async getEntries(): Promise<SessionTreeEntry[]> {
    return await this.#visibleEntries("getEntries");
  }

  #validateContext(lease: TLease): void {
    const kind = (lease as StorageMutationContext | null | undefined)?.kind;
    if (kind !== "TURN" && kind !== "ADMIN") {
      throw new SessionError("storage", "Session mutation context must be TURN or ADMIN");
    }
  }

  #assertFrameActive(frame: MutationFrame<TLease>, operation: string): void {
    if (!frame.active) {
      throw new SessionError("storage", `${operation} used an expired Session mutation context`);
    }
  }

  #frameForRead(operation: string): MutationFrame<TLease> | undefined {
    const frame = this.#mutation.getStore();
    if (frame) this.#assertFrameActive(frame, operation);
    return frame;
  }

  #frameForMutation(operation: string): MutationFrame<TLease> {
    const frame = this.#mutation.getStore();
    if (!frame) {
      throw new SessionError(
        "storage",
        `${operation} requires an active TURN or ADMIN Session mutation context`,
      );
    }
    this.#assertFrameActive(frame, operation);
    return frame;
  }

  async #visibleEntries(operation: string): Promise<SessionTreeEntry[]> {
    const frame = this.#frameForRead(operation);
    if (!frame) return [...(await this.#backend.listVisibleEntries())];

    await this.#backend.assertLease(frame.lease);
    this.#assertFrameActive(frame, operation);
    const entries = await this.#backend.listVisibleEntries(frame.lease);
    this.#assertFrameActive(frame, operation);
    return [...entries];
  }

  async #mutationView(operation: string): Promise<{
    readonly frame: MutationFrame<TLease>;
    readonly entries: SessionTreeEntry[];
  }> {
    const frame = this.#frameForMutation(operation);
    await this.#backend.assertLease(frame.lease);
    this.#assertFrameActive(frame, operation);
    const entries = await this.#backend.listVisibleEntries(frame.lease);
    this.#assertFrameActive(frame, operation);
    return { frame, entries: [...entries] };
  }
}
