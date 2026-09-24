# Stage 3 material-choice review receipt — 2026-09-04

Status: `[U] REVIEWED ONCE; FINDINGS REPAIRED IN PACKET; WHOLE-SHA BOSS CONFIRMATION PENDING`

The reviewed artifact was `docs/research/stage-03-material-choice-packet-20260904.md` at pre-repair
SHA-256 `5efad7323aa52138ad4727420b39b0d90d116b6d461b6fd55e45ddbff18432e1`.

Exactly one independent read-only Claude Code review was run:

```text
CLI: /opt/homebrew/bin/claude -p ... --model claude-opus-5 --effort high --permission-mode plan
Canonical model: claude-opus-5
Session/process: 71333 / 50411
Review mode: read-only; no file write or implementation command
Secondary model: none (no Fable review, no second review pass)
```

Initial verdict was `FINDINGS — P0:1 P1:6 P2:5 P3:4`. The reviewer found no retained-gate conflict, no
new material design fork, and no reason to stop once ordinary packet defects were repaired. The findings
and repairs are:

1. Rendered the complete A-local payload JSON, bounds, member rules, strict digest converter, concrete
   member/parent/restore/state DDL, trigger inventory and literal fail-closed trigger bodies.
2. Aligned the sandbox image bound to the carried-forward 327-byte grammar and removed an unjustified
   three-column profile UNIQUE.
3. Restricted seed construction to the trusted deployment composition and made profile/model provenance
   module-private branded values; package-visible parsing accepts retained bytes only.
4. Added the single full↔bare digest converter required at the v4/R boundary.
5. Declared the fresh-only predecessor replacement/source-closure obligation for model and V3 binding paths.
6. Moved the sandbox selector trigger to A's singleton owner and rendered the complete
   `platform_authority_state` table rather than unspecified “additions”.
7. Strengthened model attribution checks/triggers and model fixed capability projections.
8. Named the durable-store V3 wording drift and its separate repair obligation.
9. Corrected the Stage-2→3 handoff SHA in the retained Stage-3 checkpoint.
10. Clarified URL label/host bounds, exact URL round-trip behavior, and the production-only HTTPS choice.

The repaired packet now has SHA-256 `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff`
(`754` LF / `52,120` bytes). This SHA has not been passed to an external reviewer a second time, by Boss's
standing single-review instruction. Boss must explicitly confirm this post-repair whole SHA before intended
RED, smallest fresh-only GREEN, or implementation. The receipt intentionally does not claim a clean review
of the post-repair bytes.

No code, test, package, marker, manifest, root/shared digest, initializer, opener, provider registry,
compatibility path, migration or fallback was implemented by this review/repair.
