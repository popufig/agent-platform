# Corrected Stage 1 completion receipt — 2026-09-03

Status: `[V] COMPLETE`

Current high-effort review target packet predecessor: `1d7ec445a9ee1e1121e406b7c408d2a6ecb4b7c0a041c727dc1f9a8467fa95c5`.
This historical pointer is not an implementation predecessor digest; it records the exact packet reviewed
before this ordinary-evidence repair. The final status-only rebinding packet supersedes it without changing
implementation bytes.

This receipt records the corrected Stage-1 R schema/canonical-pure-API implementation after Boss selected
fresh-only Option A. It consumes only the frozen Stage-0/Decision-#57 predecessor outputs and does not grant
authority to any later provider, opener, classifier, publisher, or product route.

## Boundary and exact postimages

| Path | SHA-256 | LF / bytes | Disposition |
|---|---|---:|---|
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3,147 / 177,925 | retained exact Stage-0 schema input; unchanged in this stage |
| `skeleton/runtime/src/platform/registry-admin-policy-v12.ts` | `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8` | 3,478 / 120,410 | exact terminal pure/canonical API postimage |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts` | `331cf3af962c57dc9d47fe98ad85bf1aceba378bb0d2ca8083245d48445a6ba8` | 88 / 4,762 | new boundary RED/GREEN oracle |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts` | `b5a417b8b599631da60358e86bd5fa95e938bb7fd01e1be86051bc19b54b34f7` | 99 / 3,941 | fresh-only typecheck/aliasing/export-identity repair of candidate test |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts` | `041ca798e62a5a4329e82a81404834bd34c48fd341ef8e857cda309ebf39a615` | 196 / 9,626 | new tag-0b authority oracle |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-surface.test.ts` | `cece0b97ad055f56963f9defde0251c5cf47c6d692f5912121f4972b200ea6a4` | 249 / 12,882 | executable exclusion/import/program/glob/export guard |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.test.ts` | `11ae32340d8325e6cd12b9b4f2873d0b37ccc372e5fec1dcc429aa11aaab9812` | 760 / 25,149 | retained exact Stage-0 test |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-random-id.test.ts` | `ca5c92cc4b6ceb3aab21700085194fcc037e5628d0baa285693020b7d2a3a32c` | 123 / 3,954 | retained exact Stage-0 test |
| `skeleton/runtime/package.json` | `716713d47f611df6717fe3c132d5f2991f56c4e3288918f2040f29841bf4dc72` | 76 / 7,271 | Option-A package surface; six-test Stage-1 script |
| `skeleton/runtime/tsconfig.json` | `239fec9bc4b8b26063eb9da659abd51634035f4a5fc9c445765a47dc6a75e9fd` | 69 / 3,400 | Option-A 48-file exclusion surface |

The frozen Option-A packet is `docs/research/stage-01-option-a-implementation-postimages-20260903.md`. Its complete package/tsconfig
blocks rehash to the identities above and its 48-path list equals the
tsconfig exclusion list. Excluded files remain tracked and are explicitly Stage-5 (or owning later-stage)
re-render inputs; they are not compatibility aliases, fallbacks, or silent repairs. They may be known to
reference deferred API symbols and therefore are intentionally outside this Stage-1 compile/test surface;
their Stage-5 receipt MUST replace them with fresh postimages before re-inclusion. The shared
`src/registry-web-wire-limits.ts` remains in the compile surface because the retained Web app imports it.
The pre-GREEN complete-API input is the exact HEAD preimage `skeleton/runtime/src/platform/registry-admin-policy-v12.ts`,
SHA-256 `b02d168e2eb28355532cf8a2d606d12e46599ac5543c174c05461eccb7741902`, 5,547 LF / 209,995 bytes;
the fresh-only implementation replaces that marker-bearing full candidate with the terminal API postimage above.
No symbol was migrated, aliased or re-exported: the finite named Stage-5 sentinels remain only in tracked
excluded provider inputs, which stay untouched for their owning fresh replacements.

## RED before GREEN and gate evidence

- Pre-GREEN characterization against the complete current API: boundary suite exactly 1 intended marker
  failure (`Stage 1 API contains deferred Stage-5 marker: RegistryAgentCreateConfiguredWriteRoleV12`)
  and 1 passing terminal-boundary test; the same boundary oracle also scans the retained schema; canonical
  3/3 and tag-0b authority 4/4 passed.
- The complete five-file pre-GREEN characterization (schema, random-id, boundary, canonical, session)
  passed 24/25: schema 11/11, random-id 5/5, canonical 3/3 and session 4/4 passed; only the first
  boundary marker assertion failed for the intended reason.
- Pre-GREEN file state was explicit: the API alone was the exact HEAD preimage; the retained schema, package,
  tsconfig (including the 48-entry exclusion), and the five characterization tests were already at their
  postimages; the four fresh Stage-1 tests were supplied from the frozen packet. This is why the boundary
  witness leg had its complete excluded set while only the API-marker assertion was RED.
- RED-source accounting is explicit:

  | Test file | Intended RED source |
  |---|---|
  | retained schema test | named retained predecessor gate (11/11 on the frozen schema) |
  | retained random-id test | isolated TRACE/error-name mutation probes |
  | Stage-1 boundary test | complete pre-GREEN API preimage marker failure, plus isolated schema/retained-source probes |
  | Stage-1 canonical test | isolated route-tag and returned-byte mutation probes |
  | Stage-1 Session-authority test | isolated configVersion and receiver/rebinding mutation probes |
  | Stage-1 surface guard | isolated manifest, closure, glob, package, alias, export, and Web-anchor probes; intentionally not run in the five-file pre-GREEN characterization because its target-surface assertions would add multiple expected failures and obscure the single API-marker RED |

  Thus the 24/25 statement is deliberately scoped to five files; the surface guard's four post-GREEN tests
  are independently covered by named isolated RED probes.
- An additional isolated run of the surface guard against the exact HEAD preimage failed all 4/4 tests for the
  intended target-state reasons: missing `tsconfig.exclude`; the complete program differed from the frozen
  retained set; missing Stage-1 script entries; and the preimage's extra API exports. This run is supplemental
  evidence and does not alter the five-file 24/25 characterization.
- Surface exact-preimage accounting is therefore: manifest test = fail (`exclude` absent), complete-program test
  = fail (preimage includes excluded files), package/runner test = fail (Stage-1 entries absent), export-order
  test = fail (preimage has extra exports). The postimage's independent mutation probes provide each named
  negative reason even where the preimage lacks the target surface.
- Post-cut `npm run registry-admin-policy-v12-stage-1`: 29 tests, 29 passed, zero skipped/todo. Per-file counts
  are schema 11, random-id 5, boundary 2, canonical 3, session authority 4, and surface guard 4. This includes
  schema installation/assertion on both `node:sqlite` and `better-sqlite3`, all nine random-id domains and
  negatives, boundary 2/2, canonical 3/3, session authority 4/4, and the exclusion/import/program/glob/export
  guard 4/4.
- `npm run platform-registry`: 94 tests, 94 passed after removing only the deferred tool-surface audit from
  the retained script.
- `npm run sqlite-publication-foundation`: 68 tests, 68 passed after removing only deferred source-shape
  audits from the retained script.
- `npm run registry-operations-cross-guards-v12-schema`: 9/9 passed.
- `npm run registry-admin-policy-v12-publication-contribution`: 16/16 passed.
- `npm run typecheck`: passed with strict `noUncheckedIndexedAccess` and the exact 48-path exclusion.
- `npm run registry-web-build`: passed (704 modules transformed; production assets emitted).
- Full retained-side importer/closure scan: 214 TypeScript files inventoried, 48 excluded, 166 retained;
  no retained file contributes a relative-import edge into an excluded path; both actual-program root entries are
  asserted present; TypeScript actual-program closure for
  both `src/platform/registry-admin-policy-v12.ts` and `src/registry-web-app/src/main.tsx` contains zero excluded
  paths, and the runtime closure retains
  `src/platform/registry-admin-policy-v12-schema.ts`; the Stage-1 script names all six expected test paths and
  each exists on disk; retained platform and
  sqlite scripts reference no excluded test path.
- Package/CI glob audit: no Makefile or `.github` test glob is present; the only package wildcard is
  `registry-web-app-test` scoped to `src/registry-web-app/src/*.test.ts`, which cannot match any excluded
  root-level Stage-5 path.
- Test-runner configuration audit: no `vitest`, `jest`, `playwright`, or `mocha` config exists under the runtime
  root outside `node_modules`; an isolated `vitest.config.js` include of an excluded test failed the named
  `test runner config must be absent or explicitly audited` assertion.
- The executable surface guard asserts the exact ordered 48-path exclusion list, that `compilerOptions` has no
  `paths` or `baseUrl` keys; the actual
  TypeScript-program check therefore covers
  aliases, package self-references, `/// <reference>` edges and `import type` edges resolved by the compiler.
- Surface-guard mutation RED evidence (all run in isolated `/tmp` copies, without touching the worktree):
  removing one exclusion entry failed `47 !== 48`; importing an excluded provider from the retained API
  failed with `runtime: src/platform/registry-admin-policy-v12-agent-create-sqlite.ts`; removing the
  Session-authority entry failed `missing Stage-1 test: src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts`;
  adding `src/platform/*.ts` failed `registry-web-app-test wildcard reaches excluded path`; importing an
  excluded provider from the Web `main.tsx` failed with `web: src/platform/registry-admin-policy-v12-agent-create-sqlite.ts`;
  changing an excluded path to a missing path failed `missing excluded path: src/platform/registry-admin-policy-v12-does-not-exist.ts`;
  and adding an extra retained TypeScript file failed `215 !== 214`; replacing an excluded entry with retained
  `src/agent.ts` failed exact ordered exclusion-set equality; adding `paths` failed `compilerOptions paths must be absent`,
  adding `baseUrl` failed `compilerOptions baseUrl must be absent`; removing all Web wire-limits imports failed `false !== true`;
  replacing the runtime actual-program root with a missing path failed `missing TypeScript entry: src/platform/registry-admin-policy-v12-does-not-exist.ts`;
  and adding an excluded relative import from a retained non-entry file failed the named `relative import closure`
  assertion. These are the intended manifest,
  runtime-program, package-membership, wildcard, Web-program, path-presence, inventory-partition, alias, Web-witness
  and relative-closure negative reasons. The wildcard check uses Node's actual `fs.globSync` expansion from the
  runtime root, not a hand-rolled matcher.
- Additional repair probes failed as named: a tenth schema export failed the exact nine-name schema-export
  assertion; disconnecting the API schema type import failed `runtime API must import registry-admin-policy-v12-schema.ts`;
  replacing a finite sentinel with `Stage5WitnessMissingProbeV12` failed the excluded-provider witness assertion;
  and removing one frozen exclusion while running only the program subtest failed the full-program retained-set
  assertion. These close the schema-export, API-schema-link, witness-leg, and complete-program coverage gaps.
- Fresh behavior mutation RED evidence (all run in isolated `/tmp` copies): changing the canonical inspector
  route tag to `parsed.tag + 1` failed `8 !== 7` and `5 !== 4`; changing the Session-create accepted
  `configVersion` to `2n` failed `2n !== 1n`. These prove the canonical and tag-0b behavior assertions are
  not vacuous. The finite named Stage-5 marker sentinel scan covers both retained API and retained schema;
  the receipt claims zero named sentinels, not an unbounded lexical ban. The finite seven-name sentinel list is
  absent from all retained TypeScript sources (the oracle definition itself is excluded from its self-scan), and
  every name is witnessed in at least one tracked excluded Stage-5 provider input. The names are not migrated,
  aliased or re-exported, and remain intentionally outside this Stage-1 program.
- Preimage accounting is explicit: the retained schema was already the exact Stage-0 input (SHA-256
  `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f`, unchanged); the API preimage is
  `b02d168e2eb28355532cf8a2d606d12e46599ac5543c174c05461eccb7741902`; package preimage at commit HEAD is
  `121cc450350706363a0ec7d0150619cc494e360c05f7aca63f21e6437dc1257b` (96 LF / 11,440 bytes); tsconfig
  preimage at commit HEAD is `7045ac17a216adced79351104b2554a7362a257627da0cfb7e0b58ba4ed8c894` (15 LF /
  326 bytes); and the four Stage-1 test files were absent at commit HEAD and are fresh-only postimages.
- The random-id/error behavior mutation probes also RED: changing the TRACE prefix to `bad_` failed the
  expected `trc_AAECAwQFBgcICQoLDA0ODw` vector, and changing the error name to `WrongWriterErrorV12` failed
  the exact closed-name assertions. Adding a fifth runtime export in an isolated API copy failed the exact
  four-name export guard.
- A terminal-export-order mutation that moved the API binding to an early `export { ... }` declaration failed
  the terminal declaration/order guard. The schema-marker mutation failed
  `Stage 1 schema contains deferred Stage-5 marker: RegistryAgentCreateConfiguredWriteRoleV12`.
- Independent witness/export RED probes added in the repair pass: adding a tenth schema export failed the exact
  nine-name schema export guard; disconnecting the API's schema type import failed
  `runtime API must import registry-admin-policy-v12-schema.ts`; and replacing one finite sentinel with an
  unwitnessed name failed `excluded Stage-5 marker witness: Stage5WitnessMissingProbeV12`.
- All isolated mutation probes were completed in `/tmp` copies outside the repository before the final
  measurement pass. After the probes, the exact postimage `sha256sum`, `wc -l -c`, and `git status --short`
  commands were rerun; the repository status contains only the planned Stage-1 modified/untracked paths
  listed below and no probe copy or probe artifact. The worktree is intentionally not clean because Boss required all existing modifications
  and untracked files to be preserved.
- The exact current `git status --short` path set is:
  `docs/implementation-stage-execution-plan.md`, `docs/remaining-implementation-plan.md`,
  `docs/remaining-plan-handoff.md`, `skeleton/runtime/package.json`,
  `skeleton/runtime/src/platform/registry-admin-policy-v12.ts`, `skeleton/runtime/tsconfig.json`,
  `docs/handoffs/stage-01-checkpoint-20260903.md`, `docs/handoffs/stage-01-to-stage-02-20260903.md`,
  `docs/research/stage-01-option-a-implementation-postimages-20260903.md`,
  `docs/research/stage-01-r-schema-api-literal-postimage-20260903.md`,
  `docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md`,
  `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts`,
  `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts`,
  `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts`, and
  `skeleton/runtime/src/platform/registry-admin-policy-v12-stage-1-surface.test.ts`.
- Final-probe baseline audit copied the exact postimages before mutation and matched these SHA-256 values:
  API `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8`, boundary
  `331cf3af962c57dc9d47fe98ad85bf1aceba378bb0d2ca8083245d48445a6ba8`, canonical
  `b5a417b8b599631da60358e86bd5fa95e938bb7fd01e1be86051bc19b54b34f7`, session
  `041ca798e62a5a4329e82a81404834bd34c48fd341ef8e857cda309ebf39a615`, surface
  `cece0b97ad055f56963f9defde0251c5cf47c6d692f5912121f4972b200ea6a4`, package
  `716713d47f611df6717fe3c132d5f2991f56c4e3288918f2040f29841bf4dc72`, and tsconfig
  `239fec9bc4b8b26063eb9da659abd51634035f4a5fc9c445765a47dc6a75e9fd`.
- The package/CI wildcard audit scans every key in `skeleton/runtime/package.json` (not only the three named
  adjacent scripts); the only matching wildcard is `registry-web-app-test`'s
  `src/registry-web-app/src/*.test.ts`, which cannot match any excluded root-level Stage-5 path.
- The runtime package has no `imports` or `exports` mapping; the surface oracle asserts both properties are
  absent, so package self-references cannot bypass the literal exclusion boundary.
- The boundary oracle uses this exact seven-name Stage-5 sentinel list:
  `RegistryAgentCreateConfiguredWriteRoleV12`, `RegistryPolicyGrantConfiguredWriteRoleV12`,
  `RegistryAgentCreateWriterV12`, `RegistryPolicyGrantWriterV12`,
  `createRegistryAgentCreateVerticalV12`, `createRegistryPolicyGrantVerticalV12`, and
  `createRegistryAdminPolicyAuthorityWiringV12`. It scans every retained TypeScript source except its own
  oracle definition and requires an excluded Stage-5 provider witness for each name.
- The Stage-1 runtime API export assertion is scoped to `registry-admin-policy-v12.ts`; the retained schema's
  own exact runtime export set is independently fixed to the nine names in `EXPECTED_SCHEMA_EXPORTS`, while
  its schema value/type shape remains covered by the retained 11-test schema gate.
- Export names shown in sorted summaries are ASCII-sorted sets, not source declaration order; the API source
  order is independently guarded with `createRegistrySessionCreateHandleAuthorityV12` as the final export.
- `git diff --check`: passed.
- The no-argument `git diff --check` covers only the six modified tracked paths because the nine new files are
  untracked; each untracked Stage-1/receipt/handoff/packet file was separately inspected for trailing whitespace
  with `git diff --no-index --check /dev/null <path>` (all nine returned only the expected diff exit 1 and no
  whitespace diagnostics), without adding them to the index.

All hashes in this receipt are SHA-256 values collected with `sha256sum`; line/byte counts use `wc -l -c`
over LF-terminated UTF-8 files. The RED/GREEN commands are recorded verbatim in the next-stage handoff.

Decision-#57 SO03 supersession: the historical Stage-0 evidence `registry-admin-policy-v12-mainline` 159/159,
production-runtime 15/15, and typecheck PASS was tied to the former compile/test surface. This receipt
supersedes that surface with the exact Option-A package/tsconfig bundle and the fresh gates above. The
historical 160/160 source/test bytes (`a38a4380…c5ffd9` / `c32242ee…0b64c2`) are not present at HEAD and
their complete SHA-256 values are unavailable locally; no 160/160 claim is made here.

## Reviews and state

- Candidate packet independent reviews: prior Opus/Fable candidate sessions `68949` / `9927` reported no
  P0/P1/P2 or required cheap P3 before Boss's Option-A selection.
- Current-byte review commands use the confirmed Claude CLI identifiers `--model claude-opus-5` and
  `--model claude-fable-5` with `--effort high`. Opus's non-relative-program-closure, export-identity,
  Web-closure, mutation-evidence, and count-label findings, plus Fable's inventory/alias/mutation findings,
  were repaired by the executable surface guard, exact four-name export assertion, explicit 214/48/166
  partition, both TypeScript actual-program closures, shell-glob audit, full SHA-256/wc commands, and the
  isolated mutation RED evidence recorded above. Final current-byte verdicts are CLEAN: Opus session `17727`
  and Fable session `41399`, both invoked with `--effort high` and the exact packet/current-byte prompt. No
  production design fork remains.

- Verdict receipt:

  | Reviewer | CLI model | Effort | Verdict |
  |---|---|---|---|
  | Opus | `claude-opus-5` | `high` | `CLEAN` |
  | Fable | `claude-fable-5` | `high` | `CLEAN` |

Branch is `feat/assistant-ui-agent-messaging`, HEAD is
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, with no local commit created by this stage. Existing untracked
candidate/checkpoint files and the new postimage/test/plan files are preserved; no reset, clean, checkout,
or overwrite operation was used.

## Exit condition

Stage 1 is `[V] COMPLETE`: both current-byte high-effort CLEAN verdicts are appended above, the final packet
rebind is recorded at `docs/research/stage-01-option-a-implementation-postimages-20260903.md`, and Stage 2 may
consume only the frozen outputs listed above. The persistent goal continues directly with Stage 2; ordinary stage
transition is not a stop condition.
