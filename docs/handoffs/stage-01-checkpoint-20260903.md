# Corrected Stage 1 checkpoint — Boss material gate

- Date: 2026-09-03 (Asia/Shanghai)
- Branch: `feat/assistant-ui-agent-messaging`
- HEAD: `0d6c56d9bf17a468300880ee98086d32f1b72a3d`
- Status: `[U] CHECKPOINT / NOT IMPLEMENTED / BOSS WHOLE-SHA GATE OPEN`
- Persistent goal: `01a062c5-41af-7450-9d72-399d28075ad8`

This checkpoint continues the one persistent Decisions-#58 roadmap goal. It records a reviewed corrected
Stage-1 literal-postimage candidate and stops only at the retained Boss material/design gate. No production
source, test, package, plan or decision file has been changed. The candidate remains an untracked research
document; this handoff is also newly untracked and must not be staged, cleaned or used to overwrite any
pre-existing path.

## Exact candidate identities

Candidate document: `docs/research/stage-01-r-schema-api-literal-postimage-20260903.md`, SHA-256
`4a5592813ebcb8fa5ee5ba08317ff4f04fab918ac97c75028e44475b548c05d7`, 7,353 LF / 351,713 bytes.

The candidate document independently records and rehashes these complete raw postimages:

| Postimage | SHA-256 | LF / bytes |
|---|---|---:|
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3,147 / 177,925 |
| `skeleton/runtime/src/platform/registry-admin-policy-v12.ts` candidate prefix through tag-0b | `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8` | 3,478 / 120,410 |
| `registry-admin-policy-v12-stage-1-boundary.test.ts` | `26e4c5a9c525dae52a8649287111f1e9f15266bd0a5319f37b81b47b5e9767c6` | 47 / 2,412 |
| `registry-admin-policy-v12-stage-1-canonical.test.ts` | `b9e411c0f06813cc9b89a75feca64e7d663bdc4368aa66756c3267c83269490e` | 86 / 3,316 |
| `registry-admin-policy-v12-stage-1-session-authority.test.ts` | `041ca798e62a5a4329e82a81404834bd34c48fd341ef8e857cda309ebf39a615` | 196 / 9,626 |
| retained `registry-admin-policy-v12-random-id.test.ts` input | `ca5c92cc4b6ceb3aab21700085194fcc037e5628d0baa285693020b7d2a3a32c` | 123 / 3,954 |
| retained `tsconfig.json` compile-surface input | `7045ac17a216adced79351104b2554a7362a257627da0cfb7e0b58ba4ed8c894` | 15 / 326 |
| package.json candidate annex (unselected) | `bcec1d1985cba840a6390260589b3c87e38af2611d5889162df0cff0050b39b6` | 97 / 11,822 |

The candidate API is the exact first 120,410 bytes of the current 5,547-line API source. The first deferred
declaration is line 3,480 (`RegistryAgentCreateAdmissionV12`); line 3,479 is the separator blank line and is
Stage-5-owned. The package annex is explicitly neither an Option-A nor Option-B frozen package identity.

## Verification and independent review

- Pre-GREEN boundary mirror: 1 failing assertion (the first forbidden-marker assertion) and 1 passing assertion;
  the canonical and tag-0b characterization suites pass 7/7 against the current full API source.
- Candidate post-cut mirror through the `tsx --test` loader: 9/9 passing (boundary 2/2, canonical 3/3,
  tag-0b authority 4/4). The separate `--experimental-strip-types` load and the package-style `tsx` load are
  recorded as distinct evidence; no repository dependency tree was changed.
- Current worktree: branch and HEAD above; index empty; tracked files clean; only
  `docs/research/stage-01-r-schema-api-literal-postimage-20260903.md` and this checkpoint are untracked.
  No reset, clean, checkout, overwrite or bulk stage was used.
- Final Opus 5/high read-only review: CLEAN, no P0/P1/P2 and no required cheap P3 (final session `68949`).
- Final independent Fable 5/high read-only review: CLEAN, no P0/P1/P2/P3 (final session `9927`). Both reviews
  structurally checked the candidate sections, consumer closure and gate wording; local `sha256sum`/`wc` and
  isolated tests provide the byte/runtime evidence because the review sessions' don't-ask Bash mode denied
  their own hash commands.

## Retained Boss material/design gate

The API cut removes concrete Agent-create/Policy-grant providers, writers and assembly bytes that are still
consumed by the complete direct/transitive importer and script closure listed in the candidate §4.1. Before any
Stage-1 RED/GREEN implementation, Boss must explicitly select one complete disposition:

1. **Option A — fresh-only (documented recommendation):** remove or exclude the deferred importer/test set from
   the Stage-1 compile/test surface, render exact later-Stage-5 replacements, render the matching
   `tsconfig.json`/package postimage bundle, issue the required Decision-#57 SO03 supersession for the affected
   Stage-0 evidence, and re-run every affected gate before continuing; or
2. **Option B — retain current API bytes:** accept a new decision that supersedes the Stage-1 must-not boundary,
   and re-render the boundary/package tests accordingly. This abandons the fresh-only Stage-1 cut and is not the
   candidate's recommendation.

The current package annex cannot serve as a whole-SHA receipt until A or B is selected and its complete bundle is
rendered and independently reviewed. No ordinary implementation issue remains; this is the explicit retained
Boss material/design fork. On resumption, record Boss's exact choice and complete SHA confirmation here or in a
successor checkpoint, then perform the mandated RED-before-GREEN implementation and Stage-1 completion receipt
before advancing to Stage 2.

## Resumption request

Boss, please provide the explicit whole-SHA disposition for **Option A** or **Option B** above. Until that
confirmation, the persistent goal remains active at this checkpoint and no Stage-1 production implementation is
authorized.
