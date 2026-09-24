# Stage 04 transitive-parent supplemental scope — single-review receipt

**Date:** 2026-09-09 (Asia/Shanghai)
**Status:** `[V] ONE OPUS REVIEW COMPLETED / DOCUMENTED REPAIRS APPLIED / [U] BOSS WHOLE-SHA GATE.`

## Review identity and limits

`[V]` Requested and verdict-producing model: `claude-opus-5`, effort `high`.
Claude session: `3fe287c6-951e-40b4-83bc-7b79170af8d0`.
Terminal result: `a6a3e7fc-6623-4a44-a9b3-9859c5165215`.
The CLI returned success after 72 turns / 804,377 ms with no permission denials and USD 6.2816415 total cost.
It had only `Read`, `Grep`, `Glob`; no write, shell, agent or MCP tool was available. Native invocation used
`--model claude-opus-5 --effort high --safe-mode --permission-mode plan`, explicit read-tool allowlisting,
empty strict MCP configuration and disabled slash commands. The acpx skill's read-only boundary informed
the invocation; the documented exact-model ACP limitation was not retried, and the native CLI was used.

`[V]` This was one substantive independent review. No Fable, second reviewer, second pass or repaired-byte
review was requested or run by the execution agent. Transparency exception to any stronger "all calls were
Opus" claim: CLI `modelUsage` also reports `claude-haiku-4-5-20251001`, 1,650 input / 20 output tokens,
USD 0.00175, in addition to Opus USD 6.2798915. The CLI does not identify that auxiliary call's purpose in
the terminal result. It is not a second supplied review verdict; do not conceal it or falsely attribute it
to an Opus-only transport. The sole returned review and its substantive model identity are Opus.

`[V]` Reviewed input: SHA-256
`9cde0fe9d4e12783570d0b40cbbbdcc4b3151f68fbdc0c9108639c14e4f40d6a`, 356 LF / 31,282 bytes.
The exact original bytes are preserved in
[reviewed input](stage-04-transitive-parent-scope-reviewed-input-20260909.md), recovered from the review's
Read-tool result and checked against that SHA before writing the archive with apply_patch. No thinking
content was extracted. [Original response](stage-04-transitive-parent-scope-raw-review-20260909.md) preserves
the complete returned review verbatim, separate from the repaired packet.

`[V]` Original verdict: `STAGE_04_TRANSITIVE_PARENT_SCOPE_REVIEW — P0:2 P1:5 P2:8 P3:4`.
The raw response's later phrase "thirteen P0/P1 items" is an arithmetic error; there are seven P0/P1 and
nineteen total findings. It is retained in the verbatim archive, not adopted as a receipt count.
The reviewer confirmed the five missing edges, the 25/17/8 inventory, nine reconciliation arms, eleven
rotate kinds, shared trigger counts and recovery dependencies, and found no hidden Stage-8/9 operation.
It conditioned scope presentability on the repairs below, without requiring a second review.

## Repaired artifact

`[V]` [Supplemental scope packet](../../research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md):
SHA-256 `61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd`,
573 LF / 51,870 bytes. This is the repaired artifact presented for Boss confirmation, **not** the bytes
that received the original verdict. No zero-finding PASS or second review is claimed.

## Complete finding disposition

`[V]` All repairs below are documentation-only recommendations within the scope proposal. They implement
no runtime table, trigger, API, test postimage, allocator, recovery or external effect.

| Finding | Repair in the supplemental packet |
|---|---|
| P0-1 — unselected complete base shapes hidden | §3.0 lists all seventeen relations, logical coverage, historical baseline and proposed form. It distinguishes eleven exact-name historical baselines, the differently named candidate precursor, and five logical-only lifecycle relations; final SQL remains an explicit annex selection. A substantial logical projection is not mislabelled absent merely because literal DDL is unfrozen. |
| P0-2 — unenumerated DML triggers | §4.4 names all six additional data-changing schema paths, their subjects/targets/effects, including the Admin terminalizer, both claim recovery CAS paths, dual-owner rotate CAS, terminal claim release and candidate-counter advance. The reject-only current-proof reverse guard is separately named. Export reachability and no-operation gates are explicit. |
| P1-1 — claim counter omitted | §§3.1/5.2 require NOT NULL positive `next_command_claim_epoch`; B1 writes literal one without default, alongside epoch zero/current-batch NULL. Counter guards and later Fleet allocation behavior remain distinct. |
| P1-2 — partial and duplicate ownership | §§3/5.4 distinguish standalone owners from eight partially owned shared tables; the per-table matrix assigns full DDL, sixteen X guards and four scope-command guards exactly once. Duplicate guard names and emission fail the inventory. |
| P1-3 — installation/driver model | §4.2 records shared-parent assertion -> rotate tables -> nested scope-command -> view/guards -> scope recovery. §5.3 selects complete driver-neutral replacement postimages at the four existing paths with inline dual-driver adapters and retained-suite reruns. Historical v3 binding assertion must be replaced with exact frozen v4, never bypassed. |
| P1-4 — unnamed B1 completeness guard | §5.4 adds proposed `web_session_bindings_b1_genesis_authority_complete` as an independently named BEFORE INSERT trigger. Frozen R object 089 is unchanged, and no firing-order dependency is allowed. Replacing R instead is explicitly outside this selection and needs predecessor supersession. |
| P1-5 — duplicate Stage-8/9 ownership | §2 names the existing Stage-8 line-385 and Stage-9 line-409 clauses and their proposed physical/operation split. §7 moves actual boundary edits after Boss scope confirmation. |
| P2-1 — ambiguous pin paths | All TS pin-table paths are repository-relative and resolve to their actual root/platform directories. |
| P2-2 — candidate key/reverse guard | §3.2 names the full BINARY Session/manifest-id UNIQUE separately from generation PK and cites spec 1447–1469; §4.4 names the reject-only selected-READY reverse guard. |
| P2-3 — table forms/scope parents | §3.0 gives a proposed form for all seventeen missing complete owners and preserves the eight existing STRICT rowid forms. §5.1 lists the three scope parent keys and differentiates a valid scope-id claim parent from an invalid shortened Session key. Benchmark failure cannot silently change forms. |
| P2-4 — incomplete PRAGMAs | §7 enumerates foreign_keys=1, recursive_triggers=1, ignore_check_constraints=0, defer_foreign_keys=0, trusted_schema=0 and role query-only checks; unsafe deferred-mode control gets no pass credit. |
| P2-5 — mutable scope guard ownership | §5.1 removes transfer of the old blanket UPDATE prohibition and assigns state/epoch/current-batch/counter guards to the route schema owner; the recovery fixed read is enumerated. |
| P2-6 — preconfirmation plan loophole | §7 step 1 is status-only; decision and live boundary changes occur only at step 2 after whole-SHA acceptance. |
| P2-7 — fixture suite disposition | §5.3 explicitly marks reduced-parent suites as local historical/regression evidence only unless their full test postimages move to real owners. A separate full-real-parent dual-driver gate remains mandatory. |
| P2-8 — changes to accepted M omitted | §5.5 enumerates claim fields/FK, complete route FK, reconciliation FK, lifecycle publisher key, six claim-link guards, and B1/B2/B3/manifest consequences. The original draft is not retroactively credited. |
| P3-1 — overlapping source ranges | §3.3 names operation/recovery objects individually instead of attributing interleaved guard ranges to the wrong owner. |
| P3-2 — allocator citation | §5.2 cites the confirmed correction packet §3.5 lines 180–182 explicitly. |
| P3-3 — foundation pins | §1 adds core principles, falsified and the exact review-time execution-plan snapshot, marked historical when later status updates change its hash. |
| P3-4 — two proof owners ambiguity | §3.4 states two proof relations in one pinned owner. |

`[V]` During repair verification the main agent also checked the actual installer bodies and found the
current blanket NOT NULL Fleet-claim assertion on `route_batches` conflicts with complete Session-local
branches. §5.3 explicitly requires branch-aware exact replacement assertions; it neither fabricates a
Fleet claim nor relaxes the FLEET branch. This is preservation of accepted branch semantics, not a new
operational mechanism. No extra model review was used.

## Verification and remaining authority

`[V]` The 13 current source/spec/foundation pins match raw SHA/LF/byte counts; the additional execution-plan
pin matches the separately identified review-time status snapshot. The inventory has exactly 25 distinct
relation rows and 17 form rows; the packet has no trailing whitespace. The historical gap probe was rerun
under Node 24.15.0 on both SQLite drivers: same five missing edges, same two prepare-time failures per
driver, foreign_keys=1 and total_changes=0. This is failure reproduction, not RED/GREEN or repaired-schema
evidence. Git diff check passes. Final preservation checks are recorded in the Stage-4 checkpoint.

`[U]` Boss must confirm the repaired supplemental scope SHA before the next accepted material decision,
boundary edits or new literal annex generation. Only after that decision may the complete isolated annex
be generated/reviewed; its separate whole-SHA confirmation must precede every implementation/test
postimage. Stage 4 remains incomplete, Stages 5–16 unstarted. The existing roadmap goal is not completed or
replaced, and no completion receipt or Stage-5 handoff is issued by this scope checkpoint.
