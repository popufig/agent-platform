/** Isolated B3-private draft. Inputs are complete, owned native projections,
 * after RAW1/codec/Action/proof validation. Not an authority reader or writer. */
interface TranscriptViewV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly selectedVersion: bigint;
  readonly selectedPhysicalHead: string | null;
  readonly pendingOwner: string | null;
}
interface TranscriptTopologyEntryV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly entryId: string;
  readonly ownerMutationId: string;
  readonly mutationSequence: bigint;
  readonly visibility: string;
  readonly publicationVersion: bigint | null;
  readonly parentEntryId: string | null;
  readonly entryType: string;
  readonly leafTargetEntryId: string | null;
  readonly labelTargetEntryId: string | null;
  readonly compactionFirstKeptEntryId: string | null;
}
interface TranscriptReplayV12 {
  readonly committedPhysicalHead: string | null;
  readonly physicalHead: string | null;
  readonly semanticLeaf: string | null;
}

function replayTranscriptViewV12(
  view: TranscriptViewV12,
  entries: readonly TranscriptTopologyEntryV12[],
): TranscriptReplayV12 | null {
  const max = 9223372036854775807n;
  if (view.selectedVersion < 0n || view.selectedVersion > max ||
      (view.selectedVersion === 0n) !== (view.selectedPhysicalHead === null)) return null;
  const committed: TranscriptTopologyEntryV12[] = [];
  const pending: TranscriptTopologyEntryV12[] = [];
  const ids = new Set<string>();
  for (const entry of entries) {
    if (entry.orgId !== view.orgId || entry.agentId !== view.agentId || entry.sessionId !== view.sessionId ||
        ids.has(entry.entryId) || entry.mutationSequence <= 0n || entry.mutationSequence > max) return null;
    ids.add(entry.entryId);
    if (entry.visibility === "COMMITTED") {
      if (entry.publicationVersion === null || entry.publicationVersion <= 0n || entry.publicationVersion > max) return null;
      if (entry.publicationVersion <= view.selectedVersion) committed.push(entry);
    } else if (entry.visibility === "PENDING" || entry.visibility === "ABORTED") {
      if (entry.publicationVersion !== null) return null;
      if (entry.visibility === "PENDING" && view.pendingOwner !== null && entry.ownerMutationId === view.pendingOwner) pending.push(entry);
    } else return null;
  }
  const compare = (a: bigint, b: bigint): number => a < b ? -1 : a > b ? 1 : 0;
  committed.sort((a, b) => compare(a.publicationVersion!, b.publicationVersion!) || compare(a.mutationSequence, b.mutationSequence));
  pending.sort((a, b) => compare(a.mutationSequence, b.mutationSequence));
  for (let i = 1; i < committed.length; i++) {
    if (committed[i].publicationVersion === committed[i - 1].publicationVersion &&
        committed[i].mutationSequence === committed[i - 1].mutationSequence) return null;
  }
  for (let i = 1; i < pending.length; i++) if (pending[i].mutationSequence === pending[i - 1].mutationSequence) return null;
  const last = committed.at(-1);
  if ((last?.entryId ?? null) !== view.selectedPhysicalHead ||
      (last?.publicationVersion ?? 0n) !== view.selectedVersion) return null;

  // Processing order itself establishes strict earlier-visibility. No rowid,
  // timestamp, MAX(version), caller order, or fixed-point scan supplies it.
  const previous = new Map<string, TranscriptTopologyEntryV12>();
  let semanticLeaf: string | null = null;
  let physicalHead: string | null = null;
  const types = new Set(["message", "thinking_level_change", "model_change", "active_tools_change",
    "compaction", "branch_summary", "custom", "custom_message", "label", "session_info", "leaf"]);
  for (const entry of [...committed, ...pending]) {
    if (!types.has(entry.entryType) || entry.parentEntryId !== semanticLeaf) return null;
    for (const reference of [entry.parentEntryId, entry.leafTargetEntryId, entry.labelTargetEntryId, entry.compactionFirstKeptEntryId]) {
      if (reference !== null && !previous.has(reference)) return null;
    }
    if (entry.entryType !== "leaf" && entry.leafTargetEntryId !== null) return null;
    if ((entry.entryType === "label") !== (entry.labelTargetEntryId !== null)) return null;
    if ((entry.entryType === "compaction") !== (entry.compactionFirstKeptEntryId !== null)) return null;
    if (entry.compactionFirstKeptEntryId !== null) {
      let ancestor = entry.parentEntryId;
      while (ancestor !== null && ancestor !== entry.compactionFirstKeptEntryId) {
        // Every parent was proved earlier before insertion, so this descent
        // terminates by strictly decreasing replay position, without a depth cap.
        ancestor = previous.get(ancestor)!.parentEntryId;
      }
      if (ancestor === null) return null;
    }
    previous.set(entry.entryId, entry);
    physicalHead = entry.entryId;
    semanticLeaf = entry.entryType === "leaf" ? entry.leafTargetEntryId : entry.entryId;
  }
  return Object.freeze({ committedPhysicalHead: view.selectedPhysicalHead, physicalHead, semanticLeaf });
}
