# Omarchy preview selector merge — 2026-09-28

## Scope and preservation

[V] Boss approved reusing `/home/simon/Documents/code/agent-platform` without
worktrees, preserving its local changes, and bringing back the reviewed UI-only
improvement. This is not Stage5 implementation or a platform-authority change.
Local baseline: `01cb2ba52e60560c9f1a26ba44241110621f6f00`. Omarchy baseline:
`770cc66c2b52f05ca60e256e60086404b5ce5b28`. Both use
`feat/assistant-ui-agent-messaging`.

[V] All six modified Omarchy files were archived with their original bytes,
then stashed together. Live-file and archive-member SHA-256 values were compared
before stashing. The remote worktree was clean afterward; no reset, clean,
worktree creation, stash pop or stash drop was used.

- Archive: `/home/simon/agent-platform-omarchy-backup-20260928-01.tar.gz`
- Archive SHA-256: `fe639255186dfe38022528341f0c8802295755744444f5312fc9b7d20727b8b2`
- Stash commit: `44bda2fd0cf88c288e91bde4a0d5681a815f851e`

| Preserved path | Original dirty-file SHA-256 |
| --- | --- |
| `docs/decisions.md` | `d51f9f65cb5d08cb3e1f7925b65403c8c02b5131778b573b04b18536753b6386` |
| `skeleton/README.md` | `1215741578bc65fb95e234c2d4c89704ca0f2a102d0777095a6938c40b730edb` |
| `skeleton/runtime/dist/registry-web/app.js` | `19fe446a891469fc680225523801db3db420e8f8e9847e1fd612bbb5228441a6` |
| `skeleton/runtime/src/deployment-model-profile.test.ts` | `d4a817f685029f74c0f8c229deaee1c17c60e08dc1d76dbfdd7b3e4f949bbc04` |
| `skeleton/runtime/src/deployment-model-profile.ts` | `6fb77b48d58f9dec35f28b4903e0072f5c733aa45e00a0dd863e6010b9006078` |
| `skeleton/runtime/src/registry-web-app/src/app.tsx` | `00e329067e792068c6098a167f4deee514a183609af2c8cc3a95555bdaf80eb5` |

[V] The CGNAT/plain-HTTP model-profile opt-in and its tests/documentation were
not merged. `docs/decisions.md`, `skeleton/README.md` and both model-profile
source/test files remain identical to the local baseline. An address inside
100.64/10 is not by itself evidence of an authenticated encrypted transport.
The original generated JS was preserved but not copied into mainline.

## UI result and single-review disposition

[V] Conversation and Session remain editable inputs with scoped suggestions.
The last 64 page-created scope tuples are transient hints. The current complete
tuple is copied to the existing URL query selector fields for reload recovery;
it grants no authority. Parent changes clear dependent selection and pagination,
invalidate older list requests, and retain backend authorization on every API.
Manual Session selection is not overwritten by a list request completing later.

[V] One tool-free `claude-opus-5` / high review completed successfully. Raw
receipt: [review JSON](omarchy-preview-selector-review-20260928.json), SHA-256
`61aca2e0d9141064714a0843827f81f4d633d8df0ed1a02b54aa373bb9cb3089`.
Session: `7d9fe03e-6099-460c-8f44-4dc038d6685a`.
The verdict permitted developer-preview merging with P0=0, P1=0, P2=3, P3=6.
The following are local dispositions after that review, not a second external
review or an external PASS claim over the repaired bytes.

| Finding | Disposition |
| --- | --- |
| P2-1: editing Conversation clears Session | [V] Retained deliberately: the baseline already cleared Session on each Conversation change. Keeping an old dependent Session would misleadingly pair it with a new parent. Select/paste Agent, then Conversation, then Session; URL recovery now preserves the complete tuple. No deferred-clear behavior was introduced. |
| P2-2: new scope lost on reload | [V] Repaired with existing URL query fields, tested for exact tuple round-trip and preservation of unrelated URL parts. No new discovery API or authorization store. |
| P2-3: source regex/SSR are not mounted behavior | [V] Regex dots escaped; direct execution of both input event handlers added, including clearing/manual values and callback separation. [U] React-mounted async race schedules and browser reload are still unverified. Source checks are explicitly labelled, not promoted to behavioral proof. This limits preview qualification, not authority enforcement. |
| P3-1: duplicate scenario resets | [V] Removed redundant list/cursor resets. |
| P3-2: authentication failure leaves loading set | [V] Authentication invalidation explicitly clears list loading before invalidating the client. |
| P3-3: Agent reset undocumented | [V] Integration contract now states Agent clears both Conversation and Session. |
| P3-4: duplicate raw-ID option labels | [V] Remembered hints have no duplicate label; server titles remain escaped. |
| P3-5: missing positive/reset controls | [V] Added two-Conversations/empty-selection controls and scenario/authentication source checks, retaining their stated coverage limit. |
| P3-6: unbounded hints | [V] Exact-tuple deduplication and last-64 bound tested. |

## Verification and limits

[V] Local validation used Node 24.15.0 and project TypeScript 7.0.2:

```sh
cd skeleton/runtime
node --import tsx --test --test-reporter=spec src/registry-web-app/src/*.test.ts src/deployment-model-profile.test.ts
node node_modules/typescript/bin/tsc --noEmit -p src/registry-web-app/tsconfig.json
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.stages-03-04.json
node node_modules/vite/bin/vite.js build --config src/registry-web-app/vite.config.ts
git diff --check
```

[V] 40/40 tests pass, zero skipped/todo: 25 existing frontend tests, 12 new
selector tests and 3 unchanged transport-profile tests. All three typechecks
pass. Two Vite 8.2.2 builds produced identical hashes for all three assets;
only `app.js` differs from baseline. Its SHA-256 is
`11a8d3787ca050a20f7e5359d4409d5314a5328c06964e9cf4421ea20b356979`.

[V] Exact final source hashes:

| Runtime-relative path | SHA-256 |
| --- | --- |
| `src/registry-web-app/src/app.tsx` | `376deeb62a15441276f57e01bf5232b47c14e7c1f1ebca7640c0934a59bff1ec` |
| `src/registry-web-app/src/scope-selector.tsx` | `8a713896113a7ce08b1a401abf4c51414b9478a9f681b42a1dfff37d2ecd9e7d` |
| `src/registry-web-app/src/scope-selector.test.ts` | `7ecf88c27fe9bfa53e1fce0ffec0b3c55ee31c34710803ad86de1a31d60b2202` |
| `src/registry-web-app/BACKEND-INTEGRATION.md` | `2625a89b5b829f8480c2b52dd758fe541a4dba4f61d667c7989cc0f7a87d4365` |

[V] Of the 345 candidate paths in
`docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json`, 343
still match. Exactly `src/registry-web-app/src/app.tsx` and
`src/registry-web-app/BACKEND-INTEGRATION.md` are intentionally superseded by
this UI-only patch. The two selector files are new. The original manifest and
historical receipts remain unchanged; old “all 345 match” checks must not be
reported as passing on this tree. No Stage4 authority implementation changed.

[V] The integrated preview bootstrap has a pre-existing missing export:
`registry-admin-policy-v12-production-assembly.ts` imports
`createRegistryAdminPolicyAuthorityWiringV12`, which its provider does not export.
Configured typechecks exclude this entry graph, so their success is not proof
that the preview starts. No real browser/backend end-to-end, Docker, Firecracker,
Stage5 implementation, production security or product readiness is claimed here.

## Synchronization handoff

[V] Before publication, Omarchy remains clean at `770cc66c2b52f05ca60e256e60086404b5ce5b28`,
with the archive and stash above verified again. The safe next operation is to
publish this commit, fetch the branch in that existing directory, and use
`git merge --ff-only` to the exact published commit. Check both HEADs and clean
status afterward. Keep the archive and stash; never apply the rejected HTTP
exception with a blanket stash pop. Do not create a worktree.

[U] Stage5 sealed-orphan material scope remains open. The original goal remains
BLOCKED; this narrow UI synchronization neither resumes it nor closes that gate.
