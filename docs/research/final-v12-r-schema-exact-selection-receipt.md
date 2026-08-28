# Final-v12 R schema exact-selection receipt

## Status and authority

`ACCEPTED / IMPLEMENTATION AUTHORIZED / LOCAL SCHEMA CREDIT ONLY`.

On 2026-08-27 Boss instructed the implementation to complete the whole mainline using the recommended
choices without pausing for intermediate review or design selection. For the R local schema slice, that
instruction selects the complete section-12.1 source preimage from
`successor-registry-admin-literal-exact-annex-draft.md` over the incomplete API and aggregate preimages in
that same draft. This receipt records that selection; it does not retroactively describe the source as
accepted before this instruction.

## Exact selected postimage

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
or normalize the source. Any byte change requires a new explicit selection and a new hash.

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
absent production module. After the exact postimage landed, the gate passed `8/8`, including exact source
and runtime surface checks, exact ordered SQL on both `node:sqlite` and `better-sqlite3`, all 89 injected
post-dispatch rollback cuts on each driver, and missing-object rejection. `npm run typecheck` also passed.

## Adversarial selection review

1. Candidate-to-authority laundering is prevented by dating and naming the actual Boss instruction above.
2. The byte hash and independent line/byte counts prevent prose or formatter normalization.
3. Local assertion is not promoted to global catalog closure.
4. Dual-driver tests are not promoted to dual production ownership.
5. Every unimplemented API, publication, startup, and product boundary remains explicitly zero credit.

