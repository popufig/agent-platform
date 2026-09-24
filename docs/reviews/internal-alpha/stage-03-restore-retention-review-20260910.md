# A-local restore/retention — sole Opus review and local dispositions

**Date:** 2026-09-10
**Status:** `[V] ONE REVIEW COMPLETE / ORDINARY REPAIRS IMPLEMENTED / FORMAL GATES CLOSED`

## Exact review identity

`[V]` Reviewed input: `stage-03-restore-retention-reviewed-input-20260910.md` in this directory,
SHA `85774a8f16dd90d4d92f1acb6a30f75066be567a21c0eb3802ad19f07784e382`, 1,756 LF / 126,942 bytes.
Final locally repaired packet: `docs/research/stage-03-restore-retention-literal-packet-20260910.md`,
SHA `28b7a2dc88f4defcd06d12c447139b583dafaac8bcd5d1ef5771b46fa972a58b`, 1,819 LF / 133,029 bytes.
Final bytes were not externally re-reviewed and are not claimed an external PASS.

`[V]` Native Claude CLI 2.1.236, `claude-opus-5`, high effort, safe mode, plan permissions,
Read/Grep/Glob only, strict empty MCP configuration, slash commands disabled, one print invocation.
The exact prompt is `docs/research/.stage-03-restore-retention-review-prompt.md`.
Session `ea2b9e03-35f8-4a9f-bc2d-ce8160f81502`; result `ddc2ea9a-3f05-4fc6-afd3-d4ce5df573a9`;
35 turns, 1,119,368 ms, exit 0, terminal success. The reviewer confirmed reading all four full postimages;
Read offsets 1/260/489/689/969/1268/1567 cover the complete artifact.

`[V]` Verdict: **NOT PASS, P0:0 / P1:2 / P2:4 / P3:5**. The reviewer called these ordinary repairs,
not a new material design fork. The raw delivery is preserved at
`stage-03-restore-retention-raw-review-20260910.md`, SHA
`763e876033760d8401e0c099b98cde2f495049b11055f0993fb5ce32f00a26df`;
transport metadata `stage-03-restore-retention-review-transport-20260910.json`, SHA
`132707aa76963eb0a80d53b3fa325851f5df96f0dad2f6a76902b9c605c6c0a5`.

`[V]` One attempted ExitPlanMode call was rejected because that tool was disabled. Its plan argument
contained the full verdict; it and the final textual summary are both retained, without private reasoning.
No mode switch, file write, implementation or added authority occurred. No second review was launched.
CLI usage also reports auxiliary Haiku 4.5 (1,467 input / 16 output tokens, USD 0.001547), alongside the
requested Opus 5 review (USD 6.4080955). This is disclosed internal CLI usage, not a second requested
substantive reviewer or a claim that every internal model call was Opus.

## All eleven dispositions

| Finding | Disposition and evidence |
|---|---|
| P1-1 singleton physical identity | Reject any INSERT after singleton birth, not only NEW.singleton equality; add explicit rowid-identity UPDATE guard. The old proposed CHECK/IPK protection had already rejected tested alias changes: the reviewer did not reproduce a bypass, so no newly proved exploit is claimed. Omitted PK, other PK and rowid/oid/_rowid_ negatives now require the named guards on both engines/recursion modes. Object count 24. |
| P1-2 UUID positive domain | First canonical UUID now contains all sixteen hex characters and follows successful restore, CAS and rollback/retry controls. No version restriction was added. |
| P2-1 logical replacement coverage | Add recursion-parameterized binding PK, publication-epoch-only and member logical replacement/UPSERT controls alongside physical-rowid attacks. Full old state and FK checks are preserved. |
| P2-2 creator epoch ownership | Explicitly state writer-transaction guarantee, not schema equality. Real restore -> publish at epoch 3 -> restore to 4 -> ALREADY_ACTIVE proves retained creator epoch remains 3. |
| P2-3 BigInt transport | Fault-inject current-epoch SELECT text 9223372036854775806; prove exact text readback after storage, plus zero-persisted-change rejection for invalid range/text. This is a boundary test, not a simulated completed high-epoch restore lineage. |
| P2-4 retained publication limitations | Name fleet_deployment_binding_publish, platform_active_binding_publication_monotonic and fleet_deployment_binding_publication_epoch_exact; document absence of the required raw-pointer monotonic/currentness closure as a Stage-6 prerequisite. |
| P3-1 messages | Align existing restore immutability/retention/CAS and binding immutability/retention diagnostic wording with offline-restore/deployment-binding spec terminology. No error-code or API redesign. |
| P3-2 typeof redundancy | Not added: STRICT TEXT columns guarantee stored SQL type; duplicated typeof adds no rejection boundary. Canonical UUID is separately constrained; filesystem canonical-path validation remains the Stage-9 workflow's responsibility. |
| P3-3 model selector | Explicitly retain missing model_profile_digest selector immutability as a separate Stage-6 predecessor requirement. No unreviewed selector redesign in this packet. |
| P3-4 physical snapshots | Rejection snapshots include actual rowid for all rowid tables; members remain WITHOUT ROWID. |
| P3-5 trigger order | Document undefined relative BEFORE trigger order; tests avoid depending on competing-trigger message order. AFTER nonpositive-rowid ABORT preserves whole-statement atomicity regardless of prior CAS execution. |

`[V]` Additional local adversarial repair: order restore REPLACE/physical-conflict probes before direct
INSERT/PK errors, so ordinary UNIQUE rejection cannot mask the intended retained-row replacement schedule.
The frozen R/P owners, same-Agent/two-Session positive fixture and original C tests are unchanged.

## Evidence and next action

`[V]` Reviewed-input preparation passed 80/80; nine one-defect-at-a-time isolated variants produced
34/34 failures and no skip/todo. Those artifacts are `stage-03-restore-retention-preparation-evidence-20260910.json`
and `stage-03-restore-retention-mutation-evidence-20260910.json`. They are sensitivity/preparation evidence,
not formal repository RED. Final repaired material/typecheck and formal gates are recorded separately.

`[V]` The correctly shaped isolated Stage-4 diagnostic remains 11/13: first A_BINDING_SCHEMA stale pin
and the existing Node B3 row-prototype mismatch. An earlier 10/13 diagnostic used the wrong temporary
directory depth and failed its repository-path assumption; it is not a source regression and receives no
Stage-4 credit. No Stage-4 file was changed to hide these results.

`[V]` Decision #62's delegated acceptance was used: final-byte verification, exact tests first, formal
RED (42 tests, 38 fail, four previously protected controls pass), UUID-only control (42 tests, 34 fail,
eight controls pass), separate identity-guard mutation (4/4 failures), then exact source GREEN 86/86.
All affected regressions/typechecks/diff close; machine evidence and the bounded correction completion
receipt record commands and hashes. No additional Boss SHA reply, Fable or repaired-byte re-review was
requested. Stages 4–16 remain incomplete.
