// B1-local completed coverage candidate, not a production role or PSE reader.
import { types as nativeTypes } from 'node:util';

// B1 owns Session genesis and the allocator. Structural verification separately
// proves allocator -> PSE -> Session exact FKs in this same snapshot. This query
// supplies the missing Session -> allocator totality, not a second PSE scan.
const B1_SESSION_ALLOCATOR_GAPS_SQL = `SELECT 1 AS missing_allocator
FROM main.platform_sessions AS s
WHERE NOT EXISTS (
  SELECT 1 FROM main.platform_workspace_generation_allocators AS a
  WHERE CAST(a.org_id AS BLOB) = CAST(s.org_id AS BLOB)
    AND CAST(a.agent_id AS BLOB) = CAST(s.agent_id AS BLOB)
    AND CAST(a.session_id AS BLOB) = CAST(s.session_id AS BLOB)
)
ORDER BY CAST(s.org_id AS BLOB), CAST(s.agent_id AS BLOB), CAST(s.session_id AS BLOB)`;

class B1SessionAllocatorGapCandidate extends Error {
  constructor() { super('candidate B1 Session has no exact allocator'); }
}

// The iterable is the private fixed prepared statement's result, not an API
// parameter or callback given to provider/root. Consume it completely: a known
// gap cannot hide a later operational/native contract failure.
function assertB1SessionAllocatorCoverageCandidate(rows: Iterable<unknown>): void {
  let gap = false;
  for (const row of rows) {
    if (typeof row !== 'object' || row === null || nativeTypes.isProxy(row) ||
        ![Object.prototype, null].includes(Object.getPrototypeOf(row))) {
      throw new TypeError('B1 coverage native row contract');
    }
    const keys = Reflect.ownKeys(row);
    const descriptor = Object.getOwnPropertyDescriptor(row, 'missing_allocator');
    if (keys.length !== 1 || keys[0] !== 'missing_allocator' || !descriptor ||
        !('value' in descriptor) || !descriptor.enumerable || descriptor.value !== 1n) {
      throw new TypeError('B1 coverage fixed projection contract');
    }
    gap = true;
  }
  if (gap) throw new B1SessionAllocatorGapCandidate();
}
