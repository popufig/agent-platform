# Stage5 discovery failure separation and A decoder r2

## Current evidence and correction

[V] Decision #71 inserts discovery but does not change accepted durable/outward
failure rules. Reviewing those rules exposed an overly broad research catch in
A decoder r1: any exception became `UNREADABLE`, losing whether complete bytes
were malformed or an execution/protocol step failed. R1 remains byte-frozen;
its useful independent-position evidence is retained, not reclassified as a
production bug or formal RED.

[V] Candidate successor `.stage-05-a-serialized-locators-20260919-r2.mjs`, SHA-256
`0dcabebb59be9e1048372ee079a609916c97dbfaf0debc5400eceb7f4ac041d4`,
uses a private sentinel for expected source-malformation observations. It checks
native byte-input shape, UTF-8 and bounded exact JSON; the JSON parser is captured
at module initialization. Only the expected private sentinel is caught by the
observation wrapper. Other exceptions propagate unchanged. `MALFORMED_SOURCE`
remains an A-local observation, not a durable class or a provider-readable result.

[V] The successor retains all real-parent/disagreement/semantic-separation
controls and adds two nested checks per driver: injected execution error keeps
its exact identity (while r1 demonstrably swallows it), and non-native/Proxy byte
inputs reject without triggering caller traps. Targeted 30/30 plus adjacent B1/A
18/18 pass, 48/48 records, zero failed/cancelled/skipped/todo. Receipt:
`stage-05-a-serialized-discovery-20260919-r2.json`, SHA-256
`34ddcf597b7d7199b49d57e797eaa7e6047d161c74fc0a0f0b1afa2e0b05a691`.
56 input pins and 345 runtime pins match. No runtime file or old input changed.

## Existing authority, not a new failure taxonomy

[V] Accepted carrier/order packet
`final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md`,
SHA-256 `99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e`,
section 7 distinguishes complete stored wrong-correlation/malformation from
incomplete read or protocol evidence. Sections 9–10 preserve the original
UNKNOWN primary before verdict, then separate durable state from cleanup faults.

[V] The ACTIVE lower-bound audit section 7 expressly forbids converting a
complete malformed observation into availability failure; incomplete reads
cannot establish corruption. Frame packet C08 (section 6), SHA-256
`948e467c554540a09e62da81a563cb002f5dda171db3a7da742d0d45286bf08d`,
requires no writer call on no-class paths and requires the exact prebuilt
semantic primary after a successful failure-class command. These constraints
already govern #71; no new Boss selection is inferred or requested.

## Full-packet failure matrix

| Observation / cut | Required distinction and final consequence |
|---|---|
| Required prepare/bind/step/I/O/snapshot observation fails | [V] No complete owner evidence, no database-class command; stop the failed dispatch path. Preserve original UNKNOWN and exact operational error as subordinate. Never retry/reopen or synthesize corruption. |
| Native representation cannot be authenticated, referral is wrong factory/phase/F04, or decoder has an unexpected execution fault | [V] Protocol/evidence failure, not proof of stored bad data. Exact error identity survives. Provider/root do not inspect it to choose a class. |
| Complete authenticated native read proves wrong storage class or impossible stored count | [V] Distinguish that stored observation from failure to observe storage/count. [A] Keep it owner-private for the selected-position semantic predicate; do not blindly call the byte decoder on a non-BLOB and treat its protocol exception as a stored verdict. |
| Complete required encoded bytes fail JSON/locator representation | [A] Preserve exact source/position identity with `MALFORMED_SOURCE` in A, never NO_MATCH or a forged empty locator set. Print route relevance and later A proof in the full program. [V] Complete required malformed state cannot be relabeled availability merely to bypass its corruption branch. |
| Readable payload/envelope/member positions disagree | [A] Preserve all selected relations and minimum dependencies independently; do not pick one representation as authoritative during discovery. [V] Later complete owner evidence determines stored-state failure; discovery publishes no class. |
| Selected child exists but its required parent is absent | [V] A complete separate parent read observing absence is not the same as a parent query failing. Missing-parent evidence remains with its owner; a JOIN cannot erase the child. |
| Earlier malformed observation, then a later required read/referral fails before R completes | [V] Earlier suspicion/owner-local knowledge is not an atomic durable verdict. No writer command; original UNKNOWN remains. Do not smuggle a partial corruption result through cleanup. |
| All required evidence completes and final R joins corrupt stored state | [V] Preconstruct exact corrupt semantic primary, issue `writeCorruptStoredState()` once through the bound writer, perform the specified nonthrowing transition, then throw the same primary. No disclosure, repair or generic wrapper. |
| Cleanup after any pre-verdict fault | [V] Invalidate first, conditional one-shot ROLLBACK, one-shot close. Errors remain ordered subordinates of original UNKNOWN; no extra end/close/retry. |
| Cleanup after a completed semantic-failure verdict | [V] Durable class and exact semantic primary remain; cleanup errors are subordinate. Exact-current cleanup rules remain separately unchanged. |

[A] The matrix governs the complete source proposal; it does not implement a
new shared observation DTO, generic fault dispatcher, early R join or provider
classification branch. Each owner keeps its own required read/observation
boundaries. The fixed cross-owner sequence and all new early-fault cuts must be
printed with F15/F16/F18 and tested through the real temporal/frame/provider
composition, not merely the pure helper.

## What changed in the live plan

[V] Preparation section 5.1 now distinguishes decoder execution/protocol faults
from completely observed malformed source bytes or impossible cardinality.
Its old broad phrase “storage decoding … failure” was not authority to erase
the complete-malformed branch. R2 is the current literal candidate; r1's
`UNREADABLE` label and the earlier open-disposition note are historical inputs.

[U] Still unproved: exact per-route source relevance, malformed-A exclusion
policy for every candidate, recipient authentication, native-row provenance,
failure injection at every actual prepare/read/referral/write/cleanup cut,
pairwise fault precedence and final F18 source/import vector. The passing local
tests do not establish a completed Stage5 fault matrix or production isolation.

## Adversarial handoff

- [V] Unexpected errors are not converted into stored-data observations; their
  original object survives the candidate decoder.
- [V] Malformed bytes do not become clean negative matches or discovery verdicts.
- [V] Proxy rejection occurs without trap execution in the tested input corpus;
  this is not full production receiver/factory authentication.
- [V] All prior three-representation disagreement controls remain exercised.
- [U] A-local observations cannot write a durable class before complete R join;
  real composed fault schedules remain mandatory, not inferred from helper tests.

[A] Continue remaining B1 lifecycle/Fleet and B3 proof/reference source paths,
then finish the finite eleven-route sequence and full F15/F16/F18 annex. Do not
repeat the local catch/Proxy test as a substitute for those remaining sources.
Original goal remains ACTIVE; no external review or later Stage work is started.
