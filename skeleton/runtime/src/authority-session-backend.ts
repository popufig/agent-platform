/** Session-bound bridge between pi SessionStorage and the O12 transaction authority. */
import type { SessionTreeEntry } from "@earendil-works/pi-agent-core";
import {
  AuthorityError,
  RigControlPlaneAuthority,
  type MutationLease,
  type SessionKey,
} from "./control-plane-authority.ts";
import type { FencedSessionBackend } from "./fenced-session-storage.ts";

function sameSession(left: SessionKey, right: SessionKey): boolean {
  return left.orgId === right.orgId && left.agentId === right.agentId && left.sessionId === right.sessionId;
}

/**
 * The constructor binds this backend to one immutable product Session. No method takes
 * a Session id, so a pi entry or tenant-controlled payload cannot redirect persistence.
 */
export class AuthoritySessionBackend implements FencedSessionBackend<MutationLease> {
  readonly #authority: RigControlPlaneAuthority;
  readonly #key: SessionKey;

  constructor(authority: RigControlPlaneAuthority, key: SessionKey) {
    this.#authority = authority;
    this.#key = Object.freeze({ ...key });
  }

  async listVisibleEntries(lease?: MutationLease): Promise<readonly SessionTreeEntry[]> {
    if (!lease) {
      return this.#authority.readCommittedTranscript(this.#key).map((row) => row.entry as SessionTreeEntry);
    }
    this.#assertSession(lease);
    return this.#authority.readVisibleTranscript(lease).map((row) => row.entry as SessionTreeEntry);
  }

  async stageEntry(
    lease: MutationLease,
    entry: SessionTreeEntry,
    expectedHead: string | null,
    nextHead: string | null,
  ): Promise<void> {
    this.#assertSession(lease);
    this.#authority.appendPendingTranscript(lease, {
      entryId: entry.id,
      parentEntryId: entry.parentId,
      expectedLeafId: expectedHead,
      nextLeafId: nextHead,
      entry,
    });
  }

  async assertLease(lease: MutationLease): Promise<void> {
    this.#assertSession(lease);
    this.#authority.assertMutation(lease);
  }

  #assertSession(lease: MutationLease): void {
    if (!sameSession(this.#key, lease)) {
      throw new AuthorityError("INVALID_LEASE", "mutation lease belongs to another Session");
    }
  }
}
