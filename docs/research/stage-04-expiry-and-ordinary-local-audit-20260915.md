# Stage 4 — local expiry/proof and ordinary-lifecycle audit

## Evidence boundary

`[V]` This audit is against the immutable 338-file r2 repair candidate, not repository
runtime implementation. The new probe verifies every candidate file against the frozen
index before and after execution. It writes only its append-only research artifact.
The concurrent native Opus scope input remains unchanged; this subsequently produced
artifact is not automatically part of that review's read coverage.

## Reproduced proof forgery

`[R]` stage-04-expiry-proof-scope-probe-20260915.json has two intended assertion failures,
one on each actual SQLite driver, zero setup/import failures, zero skips. After complete
real DOWN/COMPUTE_LOST/cleanup/claim-release history, an existing COMMITTED ROUTE_RETIRE
Admin can be named as publisher of a new version-1 EXPIRED proof. A PSE UPDATE then selects
that proof and changes COLD to EXPIRED with no current owner. Actual COMMIT succeeds.

`[V]` The exact injected source and stack/output are retained in the JSON. Both drivers
reach `non-expiry historical Admin must not publish an EXPIRED proof and lifecycle` with
actual true versus expected false. This is distinct from the earlier proof-less label
counterexample: merely requiring an EXPIRED proof would still admit the forged publisher.
It supplies additional intended-reason RED, not implementation or completion evidence.

`[A]` The correction must constrain EXPIRED proof birth to the exact fresh expiry root,
require current base PSE/PRESENT/READY and due-time authority, and require that root's
terminal settlement at COMMIT. Historical same-Session parent existence is insufficient.
The recommendation already requires these directions; literal enforcement is unbuilt.

## Ordinary lifecycle source audit

`[V]` Exact inspected candidate owners and frozen hashes:

| Owner | SHA-256 |
|---|---|
| session-retirement-v12-schema.ts | e1513d2d65c8e3f0bc2032dc18ecad5da7d0ea12d9f02391f6bcf9dd2c297555 |
| session-route-v12-schema.ts | 4aa56ad7d1dec8b246fcaee2c9adda4f8b2e330a2eef7392a4bfdec5fd590803 |
| session-workspace-v12-schema.ts | 1cdb93a084e468d9ef796c4b33f4d63d0f9fe783a1a39754e45b4495633a5c3c |
| session-authority-v12-cross-guards.ts | f5c80f80a20fbcdfb7684c60d4cffc803b9c5d0e1178ca4e13f195ee0dad17b1 |
| ordinary-admin-mutation-purposes-v12-schema.ts | f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab |
| session-proof-ledger-v12-schema.ts | 52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc |

`[V]` scope_drains (retirement owner:18–105) has non-null Fleet claim fields and only
scope_kind FLEET. route_retirements (same owner:149–153) requires a non-null drain_id.
Ordinary HIBERNATE/ROUTE_RETIRE are claim-null by Decision #46's classification and #47.
The current physical drain parent is therefore not an ordinary-retirement positive path.
An ordinary purpose name cannot manufacture the missing claim or redefine its ownership.

`[V]` scope_kind is FLEET or SESSION_LAZY (route owner:62). The existing SESSION_LAZY
namespace also hosts the separately selected FAILED_RECOVERY batch; that explicitly
accepted reuse does not grant a new ordinary RESTORE/ROUTE_REPLACE batch arm. Workspace
RESTORE shape has only Fleet, lazy and FAILED-recovery branches (workspace owner:134–141).
No ordinary stable-source restore graph can be inferred merely from the RESTORE string.

`[V]` lifecycle.md:189–194, referring to Decision #31, already permits Alpha to omit
the WARM optimization. This is NOT permission to skip HOT capture/COLD durability,
expiry or recovery. A WARM production cache path is not automatically a new Stage-4
material requirement; first distinguish optional cache behavior from required stable-
state refusal/restore invariants. The initial scope §7 deliberately requested this audit.

`[U]` The complete ordinary operation/recovery topology remains to be consolidated in
the locally repaired recommendation after the sole scope review. A generic new owner,
Session-to-Fleet alias, unreviewed table or future Stage-9 schema patch is not accepted.
No Decision #67, source application, Stage-4 receipt or Stage-5 advance is recorded.
