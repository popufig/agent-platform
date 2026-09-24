# Stage 04 material-choice review receipt

**Subject:** `docs/research/stage-04-material-choice-packet-20260904.md`  
**Reviewed pre-repair SHA-256:** `926d30c0450a7ebd4200c47ebb0a8f5e65e431de844fc9adfd65fccdfd46b23d`  
**Reviewed pre-repair size:** 206 LF / 13,687 bytes  
**Reviewer:** `claude-opus-5`  
**Effort:** high  
**Mode:** read-only plan  
**CLI:** `/opt/homebrew/bin/claude -p ... --model claude-opus-5 --effort high --permission-mode plan`  
**Process/session:** 63023 / 88982  
**Review policy:** one Claude review only; no Fable and no second model/review.

## Initial verdict

`NOT PASS` — six P0 and nine P1 findings blocked Boss whole-SHA confirmation. The review verified that the
Stage-3 packet pin and predecessor commit were correct, but found the Stage-4 candidate's physical manifest
and authority claims incomplete or contradictory.

## Findings reproduced

| Class | Findings |
|---|---:|
| P0 | 6 |
| P1 | 9 |
| P2 | 7 |
| P3 | 1 |

The P0 findings were: no literal position enumeration; manifest order presented as ACTIVE execution order;
invented owner-group vocabulary and borrowed `15/74` lower-bound cardinality; stale-base disposition claimed
as already accepted; an unauthorised extra B1 genesis-receipt relation; and a wrong SHA/path pin for the B3
physical-direction packet. P1 findings covered omitted authority pins, narrowed decision precedence, an
unowned carrier, reverse guards incorrectly promoted to tables, missing layout fail-closed language, reserved
effect-transition closure, omitted imported/A-local groups, collapsed P_MODEL ownership, and absent index/
post-D/importer declarations. P2/P3 findings covered accepted B1 names, `IDLE`, H1 ordering, relation-name
wording, classifier-boundary wording and evidence markers.

## Packet repairs applied before confirmation

The packet was repaired before confirmation. The isolation-first direction was retained, while the manifest,
owner vocabulary and candidate stale-base declaration were corrected to the accepted upstream semantics:

1. corrected the B3 packet pin to `9ee10f115cf409a2806dd928d9a3556234e62db59547ae6baf234bad60df111e`
   (280 LF / 15,956 bytes), and added the accepted B3 prerequisite, carrier-order and entry-plan pins;
2. added exact SHA/LF/byte pins for Stage-1, Stage-2, Stage-3 receipts and the Stage-3→4 handoff;
3. restored authority precedence to all latest accepted Decisions, not only #57–#58;
4. replaced the invented 15-group/74 lower-bound manifest with the accepted 15-group/71-slot vocabulary and
   enumerated all 71 slot ids and operations in exact order;
5. removed the unauthorised `platform_session_genesis_receipts` relation and the four reverse pseudo-tables;
   reverse positions remain guards on B2-owned consumer rows;
6. split `P_MODEL` from `P_PROFILE`, added `IMPORTED_PSE`, `IMPORTED_PROOF`, `IMPORTED_ORDINARY`, `A_LOCAL`
   and `B4` groups, and assigned the temporal carrier source path;
7. changed the stale-base statement to a `[C]` candidate (`STALE_BASE`) explicitly awaiting Boss choice;
8. carried the lazy-scope `IDLE` birth, B3 H1 seal order, B3 layout benchmark/fail-closed rule, reserved
   effect-transition wording, explicit index/post-D/importer declarations, and evidence markers.

## Post-repair disposition

The repaired packet is now `755ebf7b3df64c5e89f29f3fcf14835972d06b5459d1956da6a03877af3ec862`
(309 LF / 25,311 bytes). This SHA was **not** re-reviewed, per Boss's standing one-Claude-review policy.
The repaired bytes are therefore a new retained material gate: Boss must explicitly confirm this exact whole
SHA before Stage-4 intended RED, smallest fresh-only GREEN, or implementation may begin. No Stage-4 source or
test implementation byte has been written under the repaired packet.
