# Stage 04 — frozen A-local / configuration-C digest-domain contradiction

**Status:** `[V] REPRODUCED ON BOTH DRIVERS / [U] FROZEN STAGE-3 SUPERSESSION AUTHORITY REQUIRED.`

## 1. Current permission and invariant

`[V]` Boss confirmed the Stage-4 supplemental scope at SHA-256
`61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd` (573 LF / 51,870 bytes).
Decision #60 is accepted and authorizes its isolated complete-annex work. That confirmation is fulfilled;
it must not be requested again. It explicitly preserves frozen Stage-1–3 bytes and does not authorize
predecessor repair. No Stage-4 annex review or postimage application has occurred under that permission.

`[V]` The invariant is one byte-exact configuration-C identity shared by the Registry and the binding-member
projection. Canonical payload spelling and relational projection spelling may differ only through the
selected exact codec conversion; neither may become an alternate database identity or compatibility reader.
The control plane, not a sandbox, model or caller, owns that projection.

## 2. Exact contradictory frozen inputs

| Frozen input | SHA-256 | Verified fact |
|---|---|---|
| `skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts` | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | Line 100 requires `resolved_bundle_digest` as non-null BINARY bare SHA-256: exactly 64 UTF-8 bytes, lowercase hex. Lines 107–110 expose it in the five-column C parent key. |
| `skeleton/runtime/src/deployment-binding-authority-v4-schema.ts` | `655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f` | Line 16 requires the member's non-null BINARY `resolved_bundle_digest` to be exactly 71 bytes, beginning `sha256:`; line 24 directly references the five-column C parent with the same column. |
| `skeleton/runtime/src/deployment-binding-v4-authority.ts` | `5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2` | Line 60 converts `configuration_digest` with `fullToBareSha256V4`, but passes `member.resolved_bundle_digest` unchanged to the member INSERT. |
| Stage-3 completion receipt | `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` | It freezes both A-local production paths. |

`[V]` The exact Stage-3 receipt SHA-256 is
`ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6`; its handoff remains
`246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d`. Neither file is edited.
The v4 payload codec's `resolved_bundle_digest` is a full digest
(`deployment-binding-v4.ts:40,160–172`); changing only a caller string cannot satisfy both database CHECKs.

`[R]` These domains have no intersection: the same non-null byte string cannot have both length 64 and
length 71. The FK uses the real BINARY parent key, so stripping a prefix is not an FK comparison operation.
Changing other tuple fields, installing the remaining 25 relation families, or setting an optional selector
to NULL cannot repair this mandatory member field. Empty-table `foreign_key_check` and successful schema
installation do not prove any valid member row can exist. The parent binding requires positive membership;
a permanently empty Fleet branch cannot satisfy the complete real-parent positive-control gate.

## 3. Independent, zero-row-change reproduction

`[V]` The durable diagnostic is `.stage-04-frozen-a-local-c-domain-probe.mjs`, SHA-256
`0f52524fe45148786a47167b7d6d4bab5909985fcd2d66aba40b530fc9b71f1c` (107 LF / 6,293 bytes).
It checks the frozen A-local source and supplemental packet hashes, installs the complete unchanged seven
R fragments plus complete P and A-local schema contributions into disposable in-memory databases, and
byte-compares both actual installed table declarations with their source SQL. It inspects the actual ordered
five-column FK and evaluates the two CHECK expressions extracted from those exact declarations.

```sh
cd skeleton/runtime
npm exec --yes --package=node@24.15.0 -- node --import tsx ../../docs/research/.stage-04-frozen-a-local-c-domain-probe.mjs
```

| Driver / SQLite | Proposed value | R CHECK | A-local member CHECK | Row changes |
|---|---|---:|---:|---:|
| `node:sqlite` / 3.51.3 | 64 lowercase hex bytes | 1 | 0 | 0 |
| `node:sqlite` / 3.51.3 | `sha256:` + 64 lowercase hex bytes | 0 | 1 | 0 |
| `better-sqlite3` / 3.53.4 | 64 lowercase hex bytes | 1 | 0 | 0 |
| `better-sqlite3` / 3.53.4 | `sha256:` + 64 lowercase hex bytes | 0 | 1 | 0 |

`[V]` Both runs retain `foreign_keys=1`, recursive triggers enabled, CHECK enforcement enabled, immediate-FK
timing, `trusted_schema=0` and writer query-only state. No source, database file, row, parent constraint or
trigger is changed. This is an executable domain contradiction plus the universal disjoint-length argument,
not a claim to have run full binding publication or all Stage-4 real-parent transactions. No reduced parent
table, disabled FK, fabricated registry row or repaired schema is used.

## 4. Recommended bounded resolution, not yet accepted

`[A]` Prepare one explicit Stage-3 predecessor-correction packet. Preserve frozen R and the v4 canonical
payload/digest domains. Select only the member's relational `resolved_bundle_digest` as bare 64-hex, matching
the existing exact C parent, and make the A-local writer apply the already existing `fullToBareSha256V4`
conversion to that member value just as it already does for `configuration_digest`. Freeze the complete
affected source/test postimages, exact raw read/projection comparisons, real-parent two-driver positives,
wrong-domain/foreign-C/no-replace negatives and all affected Stage-3/descendant reruns. No alias, migration,
fallback, dual format, relaxed parent CHECK/FK or replacement of the R schema is selected.

`[U]` This would change at least the two SHA-frozen A-local source paths above and the corresponding tests;
the complete affected surface must be inventoried before literal freeze. Decision #57 requires explicit
whole-SHA predecessor supersession and affected-gate reruns before descendant change. Decision #60 expressly
grants no such predecessor supersession. The older immutable Stage-3 receipt remains historical evidence;
its claim of complete exact relational integration cannot be extended across this reproduced mismatch.
Do not silently edit that receipt or fabricate retrospective RED.

`[U]` Boss must authorize preparation of this bounded predecessor correction. Its eventual reviewed literal
whole SHA must be confirmed before applying corrected test/source postimages. Until then, do not apply this
recommendation, alter Stage-3 bytes or spend the Stage-4 annex's single substantive review on an impossible
parent contract. Stage-4 supplemental scope stays accepted; Stage-8/9 behavior stays in place.

## 5. Adversarial checks and current drafting state

`[V]` The diagnosis was attacked for five likely false positives: a driver-decoding artifact (raw byte
length predicates evaluated by both engines); a NULL-FK escape (both declarations are explicitly NOT NULL);
a NOCASE or different target key (actual BINARY declaration and exact ordered FK checked); a reduced fixture
(full frozen R/P/A SQL installed); and a permitted Stage-4-only repair (impossible without altering the
frozen A-local contract or weakening the required real-parent gate).

`[V]` Before discovering this boundary, isolated drafting updated only the three schema installer/assertion
owners at `/tmp/agent-platform-stage4-annex-20260908-01/runtime-full/src/` to use a driver-neutral schema
facade, frozen v4 SQL assertion and complete PRAGMA/TEMP/attached checks. Their new inline two-driver test,
`platform/session-authority-schema-facade-v12.test.ts`, passes 60/60 with zero skips/todos and zero row DML.
The safe connection positive control reaches the genuinely missing parent; it does not claim a successful
final-parent install. A standalone strict TypeScript check over that test and its imported owners passes:

```sh
npm exec --yes --package=node@24.15.0 -- node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --strict --target ES2023 --module NodeNext --moduleResolution NodeNext --allowImportingTsExtensions --skipLibCheck src/platform/session-authority-schema-facade-v12.test.ts
```

`[V]` The initial invocation without `--ignoreConfig` exited with TS5112 before checking code; the corrected
invocation above passed. These are isolated drafting checks, not implementation RED/GREEN, a complete annex,
an external-review verdict or a Stage completion. The prior 24-file annex remains unchanged at
`07b7b2b254649652c6abf5471d1e40f95a7ca182505e168d8ddba732c4316d1c`. No new complete annex was rendered,
no external Claude request was made, and no runtime postimage was applied to the repository.

`[V]` Exact preimage/postimage hashes and recoverable isolated deltas for these four drafting files are
preserved in [the drafting recovery archive](stage-04-schema-facade-drafting-recovery-20260909.md).
That archive is not a replacement complete annex and is not authorized for runtime application.
