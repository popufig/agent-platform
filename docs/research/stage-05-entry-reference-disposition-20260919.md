# Stage5 stored typed-entry references — preparation evidence

## Result and scope

[V] The original goal remains ACTIVE under Decision #71. The fixed locator
from the pinned B3 candidate retains all four typed entry-reference fields.
New complete-parent restored-schema tests execute eight schedules per native
driver: four non-null targets, three missing non-FK targets, and a parent
self-cycle. They preserve source observations even when the selected target is
missing, and never broaden lookup to another Session. No new runtime file or
production reader is added.

[V] `.stage-05-entry-reference-checks-20260919.ts` has SHA-256
`194af4be08f7697332e183019b67ec78a190e554290958bb8c23b98063580f30`;
the reproducible full-suite successor
`.stage-05-entry-reference-20260919.test.ts` has SHA-256
`1bfc948e3fe7e5202e6efea5d86874d179bddfbf916d2cd3a2d83ff2499b84d3`.
Its renderer verifies the frozen B3 discovery source before injecting the hook.
The earlier source/receipt are unchanged.

[V] Targeted 114/114 includes 98 inherited records and 16 new nested checks.
With 65 adjacent records, the combined run passes 179/179 with zero failed,
cancelled, skipped or todo records. Raw output, exact command, 68 input pins,
fixture replay and preservation are in `stage-05-entry-reference-20260919.json`,
SHA-256 `be170921b6288e2b97518c273e7bf34cbfc511f315a54c7ddf92f9c4526946db`.
This is preparation evidence, not a formal aggregate or Stage5 completion.

## Source ownership and measured distinction

[V] Frozen `session-transcript-action-v12-schema.ts:157–219` retains
`parent_entry_id`, `leaf_target_entry_id`, `label_target_entry_id` and
`compaction_first_kept_entry_id`. Only parent has the scoped entry FK. Local
static CHECKs constrain leaf/label/compaction shape but do not prove the full
Action plan or canonical entry bytes. The current first-day Action matrix in
`docs/specs/route-turn-authority.md` section 2.5.2 does not authorize arbitrary
label/compaction publication merely because storage/codec supports their kinds.

[V] The tests change the existing navigation entry in disposable savepoints,
temporarily remove its table triggers, restore their exact definitions before
observation, and retain all static CHECKs. Schema equality, foreign-key check
and quick_check pass before every observation. The target `entry-user` is an
actual retained scoped row, not a fixture-parent shortcut. Missing-target probes
cover only the three non-FK fields; they do not claim an absent parent FK passes.
Every savepoint restores the exact original rows/schema afterward.

[V] `session-transcript-action-v12-operations.ts:966–985` names an existing
count-classification operation. Its frozen implementation checks count shape
and Action/first-plan count equality, not all stored Action bytes. In every
mutant it returns the original count tuple. The actual retained navigation
Action replay independently rejects `STORED_CORRUPTION`, while valid replay
works again after rollback. Both observation and rejection perform zero DML.

[R] Therefore existing count classification cannot be presented as Stage5's
full B3 semantic pass. [A] Preserve it as a narrowly named predecessor behavior
in the F18 consumer disposition; the full Stage5 generation still owes its
fixed B3 predicates and complete PSE/R evidence. Do not copy or call the whole
replay writer from discovery, infer a new general classifier ABI, or grant
provider/root an owner reader to work around this gap.

## Adversarial limitations and repair history

- [V] Source filtering: even a disallowed label/compaction Action state retains
  its typed location. This prevents an early kind filter from manufacturing
  absence; discovery itself still issues no current/foreign/corrupt verdict.
- [V] Missing relation: source selection succeeds separately from the empty
  exact target lookup. A parent JOIN could erase this distinction and is absent.
- [V] Cycles: a scoped self-parent remains visible with clean FKs. [U] This does
  not select or prove a recursive traversal, cycle termination or valid-chain
  totality. Full source/test integration must handle those explicitly.
- [V] Early-rejection honesty: mutants intentionally leave original entry digest
  and sealed plan bytes unchanged. The replay rejection may be a prior byte/plan
  predicate, so it is not proof of a dedicated missing-target or cycle reason.
  These are corrupt-history locator controls, not valid publication controls or
  a demonstrated externally reachable write path.
- [V] Initial draft reached 92 passed and two failed outer records before any
  new mutant: its count-projection baseline lacked the required transaction.
  Repair uses an outer savepoint and actual retained replay for byte/semantic
  rejection, while testing the count projection separately. No runtime change,
  authority change or formal intended-RED credit is attributed to that failure.

## Integrated next work

[V] The companion committed-proof receipt remains independently frozen at
`stage-05-proof-discovery-20260919.json`. Together these inputs cover concrete
version/publisher/candidate paths and corrupt typed-reference observability,
not the entire finite route program. Runtime preservation still verifies all
345 files, the original branch/HEAD/index and the 140-record runtime status hash;
`git diff --check` passes.

[A] Continue valid non-null ancestry and multi-owner navigation retry closure,
the remaining B1 lifecycle/Fleet source paths and their exact discovery schedule.
Finish F15/F16/F18 declarations, source/import ownership, recipient bindings and
composed failure tests together before the one applicable Claude review. Keep
the accepted semantic order and provider/root opacity. There is no new Boss
scope question, routine SHA gate, runtime implementation or external review wait.
