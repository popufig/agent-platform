# Final-v12 R schema exact-selection receipt

## Status and authority

`ACCEPTED / S0-08 IMPLEMENTED AND REVIEWED / LOCAL SCHEMA CREDIT ONLY`.

On 2026-08-27 Boss instructed the implementation to complete the whole mainline using the recommended
choices without pausing for intermediate review or design selection. For the R local schema slice, that
instruction selects the complete section-12.1 source preimage from
`successor-registry-admin-literal-exact-annex-draft.md` over the incomplete API and aggregate preimages in
that same draft. This receipt records that selection; it does not retroactively describe the source as
accepted before this instruction.

## Original exact selected postimage

| Field | Exact value |
|---|---|
| repository path | `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` |
| source range | annex lines 4497 through 7640 inclusive |
| line endings | LF |
| LF count | `3144` |
| byte count | `177853` |
| terminal LF | present |
| SHA-256 | `d8f8391847996b595eee724b9ca507636da4732460a362a181986882a72c5aba` |
| ordered inventory | `17 tables + 1 index + 71 triggers = 89 objects` |
| source owner id | `owner-249e1c9dabec42d0e232cadb` |

The complete source bytes, including declaration order, are authoritative. Prose ordering does not rewrite
or normalize the source. Any byte change requires a new explicit selection and a new hash. The later S0-08
selection and exact replacement identity are recorded below; they do not erase this historical preimage.

## Boundary

The selected module owns only its markerless local DDL fragment, exact local object inventory, local schema
assertion, and closed action vocabularies. It owns no opener, transaction, seed, marker, migration, repair,
compatibility path, operational R reader/writer, configured role, aggregate reopen, global catalog,
initializer, Runtime route, UI, CLI, or product-completion claim. Dual-driver conformance is test evidence;
it does not create a second production writer.

The incomplete section-12.2 R API and section-12.3 aggregate preimages remain non-authoritative until their
own complete postimages are selected and verified. This receipt grants no credit to either.

## RED/GREEN evidence

The named gate is `registry-admin-policy-v12-schema`. RED failed only with `ERR_MODULE_NOT_FOUND` for the
absent production module. After the exact postimage landed, the eight test-definition sites expanded to
`11/11` runtime tests because three definitions run once per SQLite driver. Those tests covered exact
source and runtime surface checks, exact ordered SQL on both `node:sqlite` and `better-sqlite3`, all 89
injected post-dispatch rollback cuts on each driver, and missing-object rejection. `npm run typecheck`
also passed.

### 2026-08-29 evidence correction

A mandatory current-byte Fable review found that the TEMP-schema scope selected objects only by `name`,
not by the `tbl_name` of a TEMP trigger. A trigger with an arbitrary name attached to the owned main table
`platform_actor_assertions` can therefore change local assertion behavior without being included in the
scope comparison. The dual-driver regression test now reproduces that omission: the gate is intentionally
RED at `9/11`, with the same missing exception on `node:sqlite` and `better-sqlite3`; typecheck remains
green. The original selected source bytes and hash above are unchanged, but local-schema completion credit
is on HOLD until Boss explicitly selects a corrected source postimage and the gate returns to `11/11`.

The decision-ready correction is recorded in
`final-v12-r-schema-temp-trigger-correction-proposal.md`. This correction also replaces the earlier
ambiguous `8/8` wording with the exact distinction between eight definition sites and eleven runtime
tests.

### 2026-09-01 S0-08 selected correction and implementation evidence

Boss confirmed the Stage-0 single-confirmation packet at SHA-256
`2b45bbf3c1c8161d77f15d5e37da7d49e1647c4908142b7c758f4031d2b73331`, selected S0-00 through S0-12 and
authorized section 4 in order. S0-08 therefore selected these exact replacement postimages:

| Path | SHA-256 | LF / bytes | Terminal LF |
|---|---|---:|---:|
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3,147 / 177,925 | yes |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.test.ts` | `11ae32340d8325e6cd12b9b4f2873d0b37ccc372e5fec1dcc429aa11aaab9812` | 760 / 25,149 | yes |

Before the selected transformation, an independently isolated main-trigger ownership test failed on both
SQLite drivers only because the accepted `d8f839...5aba` source did not throw. The transient test was removed,
the exact `024a46...4bb` selected test preimage was restored, and the literal source/test transformations
then produced the two pre-published identities above. At the S0-08 completion checkpoint, before ordered
step 7 implemented Decision #54, the named gate was exactly `11/11`; typecheck and `git diff --check` passed;
the R mainline was `159/159`; and publication foundation was `203/204` with only that then-pre-existing
Decision #54 bare-package-root RED. Step 7 subsequently closes that RED; this paragraph preserves the S0-08
checkpoint count rather than claiming it is the current aggregate.

Current-byte review evidence is recorded in
`docs/reviews/internal-alpha/stage-0-s0-08-r-schema-target-ownership-20260901.md`: Opus 5/high returned
`P0:0 P1:0 P2:2 P3:4 — PASS`, and fresh Fable 5/high returned
`P0:0 P1:0 P2:1 P3:5 — PASS`. Both reviews independently matched the selected hashes and found no P0/P1.
The 2026-08-29 HOLD is therefore closed only for the R local attachment/target-ownership invariant.

The proposal phrase "can alter an owned local object" is not broader implementation authority: this local
assertion owns schema rows attached to an R-owned target, not arbitrary object references parsed from trigger
bodies. It remains local and does not replace the 142-object global contribution assertion or grant S0-09,
publisher, initializer, route or product credit.

## Adversarial selection review

1. Candidate-to-authority laundering is prevented by dating and naming the actual Boss instruction above.
2. The byte hash and independent line/byte counts prevent prose or formatter normalization.
3. Local assertion is not promoted to global catalog closure.
4. Dual-driver tests are not promoted to dual production ownership.
5. Every unimplemented API, publication, startup, and product boundary remains explicitly zero credit.
