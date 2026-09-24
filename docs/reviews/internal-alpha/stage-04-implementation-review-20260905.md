# Stage 04 implementation current-byte review

**Date:** 2026-09-05  
**Mode:** read-only Claude Code CLI, one review only  
**Model request / canonical model:** `claude-opus-5` / `claude-opus-5`  
**Effort:** `high`  
**Claude session:** `d85036b5-4e9c-4571-b57a-f9a177b9a8b7`  
**Terminal result UUID:** `b0755669-d6f7-46cd-90e4-9ca884f85eb8`  
**Permission denials:** none  
**Cost / turns:** USD 9.841882 / 56 turns  
**Verdict:** `STAGE_04_IMPLEMENTATION_REVIEW — P0:6 P1:15 P2:10 P3:7`

The review inspected current worktree bytes only. It made no edits and created no file. The attempted ACP
configuration session failed before any review with an adapter `Internal error`; the sole actual review was
therefore run directly by the already-authenticated Claude Code CLI with `--permission-mode plan` and read
tools only. No Fable and no second Claude review was run.

## Findings requiring a material correction

1. The confirmed 15-group/71-slot packet requires B3 schema, codec, Runtime-producer bridge and temporal
   carrier sources, but gives them no position/source-hash slot while simultaneously prohibiting omission of
   a codec or referral. The two B4 positions and `RegistryAssertionActionPartitionV12` also name exports that
   do not exist in their mapped sources.
2. The exact B3 effect transition graph was still explicitly unselected in the confirmed packet, while the
   draft implementation selected one concrete graph.
3. No fresh owner supplies the real `mutations` and interaction-event physical parents used by B2/B3. The
   draft dual-driver tests used two mutually different test-only parent shapes, so they cannot establish the
   no-fixture parent gate.
4. Runtime B2/B3 roles receive the generic `PublicationMutationSql` executor rather than provider-minted
   fixed statement ports.
5. The B1 replay/result and COMMIT interface does not itself force exact stored correlation and a closed
   known/unknown outcome protocol; the temporal carrier does not yet carry sealed position facts.

These findings are a genuine new material fork. They cannot be repaired under the existing SHA without
silently changing the confirmed atomic tuple. The recommended resolution is frozen separately in
`docs/research/stage-04-material-correction-scope-packet-20260905.md`.

## Ordinary findings already repaired before the correction gate

- `npm run typecheck` now also compiles the isolated Stage-3/4 program through
  `tsconfig.stages-03-04.json` while preserving the frozen Stage-1 program boundary.
- Navigation stale-base reads the role-bound current base callback; the caller no longer supplies both
  compared values.
- B2 runtime roles are exact-Session-bound.
- The B3 codec now checks closed types, typed-null fields, exact UTC timestamps and canonical JSON object
  bytes.
- Attempt totality now rejects sparse ordinals; effect idempotency uniqueness is Agent-scoped; Transcript
  transition predicates close SQL NULL; operation code rejects illegal effect transitions before DML; and
  same-plan physical ids are rejected even inside a larger body string.
- The B3 reopen count projection is one SQLite statement and therefore one snapshot.

The repaired bytes were not re-reviewed and are not claimed as reviewed. Source hashes in the draft
position manifest are expected to be stale until the material correction is confirmed and implemented.

## Findings retained for the corrected literal annex

The corrected annex must add executable negative controls for every intended RED family, B2 XOR and unique
domains, B3 H1/totality/anchor violations, exact persistent/TEMP object inventory, producer/action
correlation, unknown-COMMIT schedules, role/referral forgery and replay, and owner/export/source-closure
validation. It must not retroactively claim that the original two file-existence REDs proved these reasons.
