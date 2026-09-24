# Stage5 fixed B3-local discovery — literal preparation

## Current status and boundary

[V] Decision #71 authorizes the fixed discovery phase, not these final production
declarations. This adds 28 literal B3-local SELECTs, explicit bind/projection
coordinates and executed paths to the complete Stage5 package. No runtime file
was changed. Provider/root receive no decoded keys or new reader. Original
ACTIVE semantic order and same-admitted-snapshot requirements remain unchanged.

[V] Exact fixed literals: `.stage-05-b3-discovery-literals-20260918.mjs`, SHA-256
`53d3ab187fd2bd75670ce652228ec64e456ebc259c3f1287c38037c2b10cc378`.
The generator `.stage-05-b3-discovery-render-20260918.mjs` is research-only and
replays the exact bytes; it is not a runtime SQL builder. Every SELECT has a
nonempty positive control on each final graph driver, NULL-bind negative
control, explicit native storage/value pairs and no JOIN/LIMIT/storage rowid.

[V] Test `.stage-05-b3-discovery-chain-20260918.test.ts`, SHA-256
`4b4a145a72c5c2f3cbcf4745948d156e7239e02467f8b28111f0d73da7ca8f0e`,
is reproducibly derived from the complete frozen B3 cross-driver suite
(`session-transcript-action-v12-cross-driver.test.ts`, SHA-256
`73ef5cb9a77531120008917ac1119bea2da6d5063181a00172958ddb70677521`).
Only relative imports, the nonzero-C fixture import and one read-only check hook
change. All original negative/replay/closed-role checks remain. The 98 passing
checks include eight new nested checks, not 98 new discovery tests. Together
with prior B2/A research checks, 124/124 pass, zero fail/cancelled/skipped/todo.
Commands, output, 33 input pins and preservation are recorded in
`stage-05-b3-discovery-chain-20260918.json`, SHA-256
`11e3e1cc941a5eb3f7b7da6be2d996e91521addeca13a1db87bf2c9501d51da1`.
This is not a formal Stage5 aggregate.

## Source-owned observations and complete printed query families

[V] Frozen source: `session-transcript-action-v12-schema.ts:33–297`; current
Action/entry semantics: `docs/specs/route-turn-authority.md` sections 2.5.2–2.5.3.
The Action has no owner mutation or C; its retained attempts supply those edges.

| Family | Minimum private fields after org/Agent/Session | Fixed selections |
|---|---|---|
| Action | action ID, kind, four event-source keys, navigation Request ID | assertion/trace, Agent, Session, exact Action |
| Attempt | action ID, owner mutation ID | Agent, Session, Action, mutation |
| First plan | action ID, first owner mutation ID | Agent, Session, Action, first mutation |
| Entry | entry ID, Action, owner mutation, parent/leaf/label/compaction entry references | Agent, Session, Action, mutation, exact entry |
| Runtime producer | producer evidence ID, Action, owner mutation | Agent, Session, Action, mutation |
| Effect | effect ID, owner mutation | Agent, Session, exact effect, mutation |
| Effect audit | effect ID, audit sequence, audit event ID | Agent, Session, effect |

[A] These fields remain private B3 observations. Null branch keys are retained
without filtering unknown kinds or malformed arms out. Required parent reads
remain separate, so the final program can distinguish a retained source with
missing parent from an absent source. No current/foreign/corrupt class is issued
by discovery. The test helper's metadata-driven decoder is not a selected
production API or provider capability. Formal malformed/native/failure policy
and minimum AST/CFG recipient bindings remain part of F15/F16/F18.

## Printed local program and measured cross-owner paths

[A] For every route select Action assertion/trace occupants; route01 additionally
selects all seven families by Agent, route0b by Session. Retain local source
relations independently of de-duplication for scheduling. For each selected
mutation (from the complete fixed source-owner program), select all B3 attempts,
first plans, entries, producers and effects using the scoped mutation key.

[A] Each selected child identifies its exact Action or effect. For each Action,
read the first plan, ALL retained attempts, entries and Runtime producers. Each
owner/first-owner mutation key separately enters the B2-owned exact mutation/C
path. Read all audits of each selected effect, and separately its mutation/C.
For interaction Actions use the full seven-coordinate event key; for navigation
use the full Request key and B2's all-attempts path. This prints local steps,
not a generic fixed-point scanner or a claim of full cross-owner totality.

[V] Measured final graph has three Actions (ingress, Runtime output, navigation),
three first plans/attempts/entries, one producer, five effects and seven audits.
Action-origin selection finds two ingress-attributed Actions and one navigation
Action. Their explicit owner relations reach real C with both Tool and Skill
siblings. Agent/Session selection retains all seven families; another real
Session and an absent Agent select none. Every coordinate of Action, mutation
and effect composite lookup keys has an independent wrong-key negative.
Discovery hook leaves `total_changes()` unchanged and FKs clean on both drivers.

[U] This fixture does not newly prove multi-owner B3 navigation replay, persisted
steering discovery, committed Transcript proof/ancestry closure, non-NULL entry
reference traversal, B1/A imported closure or all-route totality. B2's separate
two-attempt evidence is not silently credited as a B3 retry test. Entry reference
keys are printed but nullable in this measured final graph; their full traversal
and missing/corrupt parent behavior remain mandatory full-packet work.

## Domain and authority limits

[V] Audit lookup is by its parent effect or accepted Agent/Session scope only.
This does not decide whether an arbitrary B3 audit ID belongs to the Registry
audit random domain. Likewise provider conversation bytes are not used as a
Registry conversation seed. Earlier overlap/separation evidence remains intact;
route07 reverse/source authorization and the complete semantic domain proposal
are still open. No new domain exclusion, alias or fallback is selected.

[V] Real Tool/Skill publication uses the earlier Node-only fixture setup before
the final graph driver opens; final graph checks run on both native drivers.
Inherited identity/bootstrap and statement-port test doubles remain. This is
not production authorization, full R canonical proof or a mixed-writer claim.

[V] Preparation errors corrected before this receipt: generator expected 29
instead of 28 literals; a Unicode-regex escape prevented fixture generation;
the new test decoder omitted navigation's integer `attempt_ordinal`. Initial
executed run was 94/98 with the latter failure on both drivers. No guard or
runtime owner changed; none of these errors is formal intended RED/GREEN.

## Next exact work and adversarial check

[A] Incorporate these source-owned paths with remaining B1/A source selection,
proof/reference closure and the finite eleven-route sequence. Complete recipient
authentication, failure precedence, atomic F18 and full source/test postimages
before the single applicable Claude review and delegated byte selection. Do not
replace those missing artifacts with another count/replay of these 28 queries.

- [V] No source-parent JOIN erases an unmatched local source; no first-attempt cap.
- [V] Origin attribution and current attempt ownership use separate relations.
- [V] All key coordinates and both native drivers have executed controls.
- [V] Inherited controls and test doubles are labeled; no inflated gate credit.
- [U] Missing non-NULL ancestry/proof and authenticated recipient evidence remains
  explicit, not inferred from FK cleanliness or the passing query count.

[V] Frozen runtime preservation remains 345 matching files, 140 runtime status
records, unchanged branch/HEAD/index. Original goal continues ACTIVE. No new
authority question, external review, runtime implementation or later-stage work.
