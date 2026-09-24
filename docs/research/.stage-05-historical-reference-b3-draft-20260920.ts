/** B3-private research body. Complete native/RAW1/codec/Action validation and
 * exact target discovery precede it. No B2 access or current visibility rewrite. */
interface HistoricalReferenceOwnerV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
}
interface HistoricalReferenceEntryV12 {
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
interface HistoricalReferenceConstraintV12 extends HistoricalReferenceOwnerV12 {
  readonly initialSemanticParent: string | null;
  readonly minimumVisibleVersion: bigint;
}
function historicalReferenceConstraintV12(
  owner: HistoricalReferenceOwnerV12,
  ownEntries: readonly HistoricalReferenceEntryV12[],
  externalEntries: readonly HistoricalReferenceEntryV12[],
): HistoricalReferenceConstraintV12 | null {
  if (ownEntries.length === 0) return null;
  const max = 9223372036854775807n;
  const inScope = (row: HistoricalReferenceEntryV12): boolean => row.orgId === owner.orgId &&
    row.agentId === owner.agentId && row.sessionId === owner.sessionId;
  const rows = [...ownEntries].sort((a, b) => a.mutationSequence < b.mutationSequence ? -1 : a.mutationSequence > b.mutationSequence ? 1 : 0);
  const ownIds = new Set<string>();
  const first = rows[0];
  if (!['PENDING', 'COMMITTED', 'ABORTED'].includes(first.visibility)) return null;
  if (first.visibility === 'COMMITTED' ? first.publicationVersion === null || first.publicationVersion <= 0n || first.publicationVersion > max : first.publicationVersion !== null) return null;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!inScope(row) || row.ownerMutationId !== owner.mutationId || ownIds.has(row.entryId) ||
        row.mutationSequence !== BigInt(i) + 1n || row.visibility !== first.visibility || row.publicationVersion !== first.publicationVersion) return null;
    ownIds.add(row.entryId);
  }
  const external = new Map<string, HistoricalReferenceEntryV12>();
  for (const row of externalEntries) {
    if (!inScope(row) || row.ownerMutationId === owner.mutationId || ownIds.has(row.entryId) || external.has(row.entryId)) return null;
    external.set(row.entryId, row);
  }
  const priorOwn = new Map<string, HistoricalReferenceEntryV12>();
  let minimumVisibleVersion = 0n;
  const resolve = (id: string): HistoricalReferenceEntryV12 | null => {
    const own = priorOwn.get(id);
    if (own) return own;
    if (ownIds.has(id)) return null;
    const row = external.get(id);
    if (!row || row.visibility !== 'COMMITTED' || row.publicationVersion === null ||
        row.publicationVersion <= 0n || row.publicationVersion > max) return null;
    if (row.publicationVersion > minimumVisibleVersion) minimumVisibleVersion = row.publicationVersion;
    return row;
  };
  let leaf = first.parentEntryId;
  const types = new Set(['message', 'thinking_level_change', 'model_change', 'active_tools_change',
    'compaction', 'branch_summary', 'custom', 'custom_message', 'label', 'session_info', 'leaf']);
  for (const row of rows) {
    if (!types.has(row.entryType) || row.parentEntryId !== leaf) return null;
    for (const id of [row.parentEntryId, row.leafTargetEntryId, row.labelTargetEntryId, row.compactionFirstKeptEntryId]) {
      if (id !== null && resolve(id) === null) return null;
    }
    if (row.entryType !== 'leaf' && row.leafTargetEntryId !== null) return null;
    if ((row.entryType === 'label') !== (row.labelTargetEntryId !== null)) return null;
    if ((row.entryType === 'compaction') !== (row.compactionFirstKeptEntryId !== null)) return null;
    if (row.compactionFirstKeptEntryId !== null) {
      let ancestor = row.parentEntryId;
      const visited = new Set<string>();
      while (ancestor !== null && ancestor !== row.compactionFirstKeptEntryId) {
        if (visited.has(ancestor)) return null;
        visited.add(ancestor);
        const parent = resolve(ancestor);
        if (parent === null) return null;
        ancestor = parent.parentEntryId;
      }
      if (ancestor === null) return null;
    }
    priorOwn.set(row.entryId, row);
    leaf = row.entryType === 'leaf' ? row.leafTargetEntryId : row.entryId;
  }
  return Object.freeze({ orgId: owner.orgId, agentId: owner.agentId, sessionId: owner.sessionId,
    mutationId: owner.mutationId, initialSemanticParent: first.parentEntryId, minimumVisibleVersion });
}
