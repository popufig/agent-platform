# Corrected Stage 3 completion receipt — P parents and A-local v4 durability

**Date:** 2026-09-04  
**Branch:** `feat/assistant-ui-agent-messaging`  
**HEAD / frozen predecessor commit:** `0d6c56d9bf17a468300880ee98086d32f1b72a3d`  
**Material authority:** `docs/research/stage-03-material-choice-packet-20260904.md`  
**Confirmed packet SHA:** `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` (754 LF / 52,120 bytes)

## Completion decision

`[V] COMPLETE` for the corrected Stage 3 scope. Boss explicitly confirmed the packet whole SHA before any
implementation byte was changed. The packet remains byte-identical after confirmation. Stage 3 added no
Package-B physical parent, configured/global classifier, production opener, publisher, root/shared closure,
compatibility reader, alias, migration, fallback, second opener, fixture parent or partial publisher.

## Intended RED and smallest fresh-only GREEN

`[V]` The pre-implementation RED was run against the predecessor surfaces and failed for the intended reasons:

1. the predecessor model profile exposed selector field `profileId` where the final profile must not expose it;
2. the predecessor V3 binding accepted a valid-looking `document_version = 3` payload where the fresh v4 owner
   must reject it.

`[V]` The fresh-only GREEN was then implemented in `stage-03-intended-red.test.ts`; both assertions pass. The
   final test is intentionally named GREEN because the RED failure reasons are preserved above and the test now
   proves the corrected postimage.

## Implemented postimages

| Owner / artifact | SHA-256 | LF / bytes |
|---|---|---:|
| P sandbox owner `skeleton/runtime/src/platform/sandbox-profile-v1.ts` | `b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a` | 592 / 26,196 |
| P model owner `skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts` | `7b7cbaaf7d5918be7e5e7de39212fef3fbd25b06dc46eab3161f9ff31119fad7` | 239 / 14,927 |
| P/A model and sandbox parent tests | `caf5de3dfc57a39b1ae051b3ab467b40a2e93a0a158af405732c23bfbddfba4a` | 36 / 2,167 |
| A-local pure v4 codec `deployment-binding-v4.ts` | `d07b948885a94585ccf9245ff8d6bb20030ec750e106f9158d052b479fb095dc` | 279 / 18,267 |
| A-local schema `deployment-binding-authority-v4-schema.ts` | `655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f` | 81 / 15,446 |
| A-local DB capability `deployment-binding-v4-authority.ts` | `5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2` | 86 / 8,773 |
| A-local file port `deployment-binding-file-v4.ts` | `c8df7477a40d895c3e6ff040c70021f0684e41f8167d0b2ff313c38f7399510f` | 101 / 5,922 |
| A-local repair port `deployment-binding-repair-v4.ts` | `fdf2c6eb0f7579fb002e5d57a4499987e9073a60bc6aa5f09bc692157e5e6298` | 42 / 2,677 |
| Intended RED/GREEN test | `161d1c60a31ef23f0bfaf2b303b4fab99e5f23edcb305c85f73b790731f268c3` | 44 / 1,766 |
| Owner-boundary test | `e7f223ed77b491103a44997b4f81412b4bb33f73787b086771544a7a8a112c09` | 37 / 1,888 |

`[V]` The codec derives v4 identity and digests from exact canonical bytes, rejects V3/V2 and aliases,
rejects accessors/proxies/sparse arrays/malformed UTF-8/noncanonical base64, and returns defensive byte copies.
The schema has the complete A-owned table/trigger inventory, child-first/member-parent-last publication, exact
foreign keys and retained/immutable/no-replace protection. The file port is an inactive owner-derived cache with
no-follow checks, exclusive temporary creation, file/directory sync and no-replace install. The repair permit is
closure-private, identity-bound and single-use. The DB, file and repair capabilities are non-interchangeable.

`[V]` Fresh Stage-3 owner closure has no direct import edge to `deployment-model-profile.ts`,
`deployment-binding-v3.ts` or the historical V3 authority from any Stage-3 owner. Historical Fleet/Web roots
that still exercise predecessor tests are outside this fresh Stage-3 composition and receive no Stage-3 credit;
the predecessor sandbox test is explicitly excluded as rejected corpus from the compile surface.

## Gate results

| Gate | Result |
|---|---:|
| `npm run stage-03-material` | **21/21**, zero skip/todo |
| Stage-3 intended RED/GREEN | 2/2 |
| P model/sandbox canonical and parent DDL tests | 5/5 |
| v4 codec and strict digest converter tests | 3/3 |
| A-local file/repair tests, including forged binding rejection | 3/3 |
| A-local DB publication/closed/f forged tests | 3/3 |
| A-local schema dual-driver object-set tests | 2/2 |
| owner-boundary and predecessor-edge tests | 3/3 |
| `npm run registry-admin-policy-v12-stage-1` | **29/29**, zero skip/todo |
| `npm run platform-registry` | **94/94** |
| `npm run sqlite-publication-foundation` | **68/68** |
| `npm run typecheck` | pass |
| `git diff --check` | pass |

`[V]` The schema object-set gate ran on both `node:sqlite` and `better-sqlite3`. The adjacent Stage-1,
platform-registry and SQLite publication aggregates were rerun after the final Stage-3 edits. No Fable pass
was run, and no second Claude pass was run, per Boss's standing one-Claude-review policy.

## Adversarial review performed

`[V]` Before closing, the implementation was attacked for forged structural values, retained-byte mutation,
cross-owner capability substitution, stale-pointer publication, duplicate/reordered assets, invalid UUID/ID
constraints, file tampering/races, replayed repair permits, transaction rollback and predecessor import edges.
The added runtime owner-brand checks and the exact schema constraints close the discovered gaps. Remaining
historical predecessor roots are explicitly outside the fresh Stage-3 graph and are not presented as final-v12
product closure.

## Next handoff

The next handoff is [`docs/handoffs/stage-03-to-stage-04-20260904.md`](../../handoffs/stage-03-to-stage-04-20260904.md).
It freezes this receipt and directs Stage 4 to its retained Package-B physical parent-interface whole-SHA gate.
