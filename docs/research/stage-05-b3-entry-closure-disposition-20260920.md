# Stage5 B3-local entry dependency closure candidate

## Exact result and scope

[V] A concrete, closed four-reference entry-selection candidate now replaces
the unspecified ancestry step in the preparation discussion. It selects only
B3's `platform_transcript_entries`, using the already pinned `entryByKey` SQL.
It does not select the complete ACTIVE program, a new recipient, a production
API, a current/foreign/corrupt class, or a semantic pass. All runtime files remain
unchanged. The research callback is a test-native read port, not a proposed
provider/root capability or production import edge.

[V] Literal candidate `.stage-05-b3-entry-closure-20260920.mjs`, SHA-256
`a579ea5b9ea6929ed0be4c93d69f34334d846aad7764abb1c84de407a639d34e`.
Research tests `.stage-05-b3-entry-closure-20260920.test.ts`, SHA-256
`703d7ae42d7730fc34c038e7788cfa26d44e676b443a566a34e89ffc6fe62534`.
The real-writer ancestry variant has SHA-256
`7183f4e67fc5d43ca08c2eedb31a9d28cd6675c68694ca9fddd793e53b690a31`;
`.stage-05-b3-entry-closure-valid-render-20260920.mjs --check` reproduces it
byte-for-byte from the pinned, complete earlier 12-record real-writer test.

[V] Receipt `stage-05-b3-entry-closure-20260920.json`, SHA-256
`8dfddcd8020c9f49bb56d8d154d9caefe1aeaac61cb06d917bcf791e164779a2`,
records 399/399 research checks: nine new records, twelve inherited real-writer
records with two added read-only closure hooks, and 378 adjacent records.
Zero fail/cancelled/skipped/todo. The prior twelve-record ancestry file is
replaced by its generated variant in this command, not counted twice. All
131 input pins and 345 frozen runtime files were verified. This is not a
formal Stage5 aggregate, RED/GREEN, typecheck or review result.

## Closed local program

[V] Roots are finite exact `(org_id, agent_id, session_id, entry_id)` byte
tuples supplied by already selected source observations. This candidate does
not establish how the complete route program authorizes or obtains those roots.
No ID grammar, UTF-8 normalization, inferred Session, rowid, visibility/state
filter, JOIN or maximum ancestry depth is added.

1. [V] Copy and schedule each distinct full root key. Key identity uses framed
   base64 byte strings; it never concatenates unframed IDs or drops scope.
2. [V] For each scheduled key, execute the one fixed exact B3 SELECT once in
   first-discovery order. Preserve its zero/one/multiple-row observation.
3. [V] Retain required-field native representation failures as source facts.
   For a representationally usable row, retain its exact Action and owner-M
   keys separately, without calling either another owner or an Action reader.
4. [V] In fixed order inspect `parent_entry_id`, `leaf_target_entry_id`,
   `label_target_entry_id`, `compaction_first_kept_entry_id`. Every non-null
   TEXT reference schedules an exact same-scope target. Preserve every source,
   row-index and field edge, even if another edge already scheduled that target.
5. [V] Stop after the finite scheduled entry keys have been read. Return only
   the private research observation graph and pending Action/owner-M keys.
   Repetition is not itself a cycle verdict; a shared target is not corruption.

[V] A fully observed non-TEXT field is not silently treated as an absent valid
reference: its malformed-field observation remains. A missing target is an
explicit zero-row lookup with its incoming edge retained. Invalid UTF-8 byte
keys remain distinct; later owner semantics, not the scheduler, decide their
validity. Unexpected read errors propagate by exact identity; no partial result
is returned. Wrong projection shape, Proxy/accessor coordinates, non-native
byte representation or a returned usable key different from the SQL binding
raise a protocol error rather than producing a database class.

## Termination and selection proof, not semantic totality

[V] Inspection establishes the following conditional algorithm property. For
a fixed admitted finite snapshot and the exact SELECT contract, let N be the
number of reachable native entry rows and R the number of distinct supplied
root keys. Each row has only four fixed reference positions. The scheduled-key
set therefore contains at most R + 4N keys, including missing targets. A key
is added before its read and never added twice, so self-cycles and longer cycles
cannot cause unbounded reads. The iterative cursor does not consume one stack
frame per ancestor. No assertion relies on valid acyclic stored semantics.

[V] By induction on path length, every reachable representationally usable
same-scope TEXT reference is scheduled: roots are scheduled first; every
scheduled source's four fields are visited; scheduling an already-seen target
does not delete its incoming edge. Malformed source positions remain explicit
observations rather than evidence of successful closure. Finishing this local
selection proves neither the target's canonical body nor its Action/attempt/
proof/mutation relationship, authorized recipient or route relevance.

[A] This is a candidate for the fixed B3-local ancestry step, not a generic
cross-owner graph engine or an "invoke owners until stable" repair. The full
annex must bind it to B3-private native statements and source-authenticated
roots, with the admitted snapshot/F04 lifetime and failure order. It must not
export this test callback or observation result as a production interface.
No cross-owner cycle is closed by applying the local termination argument.

## Executed controls and limits

- [V] Seven pure/protocol records cover a 10,000-entry chain; all four edge kinds;
  duplicate roots/shared targets/self-cycle/two-node cycle; missing targets;
  exact scope/byte framing including BOM and invalid UTF-8; non-TEXT/null-required
  fields; multiple rows; exact injected read-error identity; and rejection of
  Proxy/accessor/sparse/extra-field/key-mismatch protocol inputs without traps.
  [U] These are synthetic native projections, not valid persisted histories or
  proof of production callback/provenance authentication.
- [V] Two native-driver records use the complete frozen published-proof graph,
  observe the actual committed entry and its owner, and reject cross-Session
  lookup widening. Three disposable restored-schema schedules per driver retain
  a parent self-cycle plus the appropriate leaf/label/compaction reference.
  Exact schema, FK, quick_check and read-only `total_changes()` controls pass.
  [U] Stored mutants retain stale body/plan/digest bytes; they are not legal
  foreign positives, new Action kinds or independently proved semantic reasons.
- [V] The complete frozen writer stages a legal two-entry navigation plan on
  the real committed T1 parent. The added hook reads summary -> leaf -> retained
  head, preserves both parent and leaf-target edges to the shared head, and
  obtains the two exact owner-M/Action keys. All twelve inherited controls pass
  on both native drivers. This does not claim a 10,000-entry legal publication.
- [V] Initial targeted run was 7/9: the diagnostic attempted incompatible
  leaf/label/compaction fields in one row and hit the existing entry-type CHECK.
  The fix separates typed mutant schedules and restores each savepoint; no
  guard or production schema changed. The corrected targeted run passed 9/9,
  the real-writer variant 12/12, then the combined run 399/399. This is ordinary
  preparation repair, not Stage5 intended RED or independent review approval.

## Remaining composition work

[U] The prior K01–K07 source/recipient distinction remains. In particular,
emitting an owner-M key here does not authorize B2 consumption; emitting an
Action key does not prove all attempts or its event/Request parent complete.
Their seed/parent relevance, fixed query stages, negative/malformed paths and
cross-owner handoffs remain in the complete F15/F16/F18 material recommendation.
Do not replace those obligations with another ancestry length benchmark.

[A] Next close the B3 Action/attempt -> B2 mutation/Request dependency schedule
and prove why its stages do not require a guessed global pass count. Include
all source-selected and parent-only keys without silently promoting parent rows
to attempted-ID collision seeds. Incorporate K01/K04–K07, Fleet/domain/protocol
questions and the exact source/import/authentication vector in one full packet;
do not implement an unselected peer reader. Keep the original semantic order.

[V] Original goal returned ACTIVE on this continuation; the previous
`usageLimited` observation remains history. No new goal, new accepted decision,
runtime postimage, second opener, compatibility path, later-stage behavior,
Stage5 completion receipt or Stage5→6 handoff is claimed. The complete literal
annex and its single applicable Opus review still precede formal implementation.
