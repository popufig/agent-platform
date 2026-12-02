# Web startup boundary diagnosis — 2026-09-29

[V] Subsequent scope acceptance: Boss accepted the recommended short-term
product cut in Decision #73. The diagnostic findings below remain valid; the
[personal milestone](../../milestones/personal-model-only.md) owns new work.
This acceptance does not retroactively make the broken preview runnable.

## Outcome

[V] At `edf6e7b0d109e68f00a625c7788f8dc7a077a428`, the retained Web preview
cannot start. This is an intentional Stage1 API cut with deferred consumers,
not a missing environment variable, network permission or single renamed export.
No runtime repair, compatibility shim, stage completion or browser PASS is claimed.

## Reproductions and cause

1. [V] On macOS with pinned Node 24.15.0, importing
   `src/platform/registry-admin-policy-v12-dev-preview.ts` fails during ESM linking:
   `registry-admin-policy-v12-production-assembly.ts:16` imports
   `createRegistryAdminPolicyAuthorityWiringV12`, which R no longer exports.
2. [V] The same import fails with the same missing export on Omarchy at the same
   commit and a clean tree. Its default Node is 22.23.2; this is corroborating
   failure evidence, not qualification against the repository's Node 24 pin.
   No remote files, credentials, service configuration or Git state were changed.
3. [V] Explicit compilation of `src/web.ts` using project TypeScript 7.0.2 reports
   30 missing-export diagnostics: 11 in Agent-create SQLite, 15 in policy-grants
   SQLite and 4 in production assembly (22 TS2305, 8 TS2724). These are diagnostics
   over this entry graph, not a claim that the repository has exactly 30 defects.
4. [V] The normal root `tsconfig.json` check passes because it excludes these
   consumers, the preview and `web.ts`. The unchanged Stage1 boundary suite passes
   2/2 and explicitly forbids the missing wiring factory and six related concrete
   Stage5 markers from the retained implementation. Reintroducing the old factory
   is therefore not an authorized ordinary repair.
5. [V] Git comparison `0d6c56d..7fe5d02` removes 2,069 lines from
   `registry-admin-policy-v12.ts` while leaving the three broken consumer files
   unchanged. The [Stage1 completion receipt](execution-stage-01-completion-20260903.md)
   explicitly records excluded consumers as future fresh replacements. Decision
   #57 assigns concrete R/classifier/assembly to Stage5; #68 retains the explicit
   old-path replacement duty and prohibits a parallel authority or adapter.
6. [V] There is also an earlier command-surface failure: `skeleton/Makefile:243`
   and `:246` still invoke `web` and `registry-web-preview`, but neither script
   exists in the current runtime package. The Stage1 Option-A packet explicitly
   removes them. Restoring script names alone cannot repair the ESM/API failure.

## Reproduction commands

[V] Run from `skeleton/runtime` with pinned Node 24.15.0. The first two commands
fail for the reasons above; the last two pass. None requires a model credential,
listener, external model request or preview database initialization.

```sh
node --import tsx --input-type=module -e 'await import("./src/platform/registry-admin-policy-v12-dev-preview.ts")'
node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --target ES2023 --module NodeNext --moduleResolution NodeNext --strict --noUncheckedIndexedAccess --skipLibCheck --allowImportingTsExtensions src/web.ts
node --import tsx --test --test-reporter=spec src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
```

[V] An initial diagnostic attempt to load a legacy TypeScript compiler API with
`require('./node_modules/typescript')` failed before analysis. The measurements
above use the installed 7.0.2 compiler executable, not that failed attempt.

## Authority boundary and recommendation

[V] Boss authorized diagnosis and ordinary minimum repair, with a stop if frozen
contracts or unfinished-stage dependencies are involved. That condition is now
established. Only this diagnosis and misleading README status are changed; all
runtime sources, tests, package scripts and frozen manifests remain untouched.
No Claude review was launched because no new implementation generation is selected.

[U] Under the existing route, Stage5 must supply the complete concrete generation;
fixing one exported symbol cannot substitute for that exit conjunction. A product
journey additionally depends on later publication, identity and Web composition.
There is no evidence here that completing Stage5 alone would make the app usable.

[A] For Boss's stated priority, recommend an explicit short-term scope decision:
first deliver a single-node, single-operator, model-only self-use journey with
restart-safe conversation history. Keep tools, sandbox execution and multi-user
access closed until their own accepted gates. Preserve Agent isolation, server-side
authorization and denial-before-side-effects; do not revive old APIs, introduce a
second authority, or present a disposable demo as durable product behavior.
This is a proposed product boundary, not a selected storage/authentication design.

[U] This recommendation changes the present delivery order and requires Boss's
direction before choosing revised source boundaries or superseding frozen inputs.
The original roadmap goal remains blocked, not completed or replaced. Its Stage5
orphan-membership question is separate from this preview linkage failure.
If scope is accepted, prepare one concise affected-contract/acceptance list before
implementation; do not generate another broad Stage1–16 packet by default.
