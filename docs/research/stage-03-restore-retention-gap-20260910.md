# Stage-3 A-local restore and retention — next material boundary

**Date:** 2026-09-10
**Status:** `[V] DIAGNOSED AFTER DECISION-61 COMPLETION / [A] COMPLETE CORRECTION SCOPE PROPOSED /
[U] NO NEW LITERAL OR IMPLEMENTATION AUTHORITY.`

## Completed work is preserved

`[V]` Decision #61's C-projection packet
`c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37` is implemented exactly.
Completion receipt `543e10eda3082005fb68a1451f435073cef19f95d6cefd35acc1e826fc123ba1` and corrected
handoff `4e9cc0c8e5de41bdde8645a4d4ce2851c870bec1602ff90e8330711ba94c1332` are frozen.
The next diagnostics neither invalidate that bounded C result nor expand its implementation authorization.

`[V]` Current source inputs: A-local schema
`fb2dcb9c2d78e0af95b0f125f7a0aa68af4712e40c26623601e221204b5d58f3` (81 LF / 15,745 bytes);
writer `52497eab1646e2de6b5e5063b8ed079e499bb04e8e36db001042c7e271693c6a`;
real-parent test harness `050b8985366e510a98367c164f0b6c0a52dff08b3c761e3a9505493f0dfc9914`.
R/P sources are the unchanged 22-input closure pinned by the confirmed C packet.

## Invariant and verified facts

`[V]` Restore attribution and the deployment epoch are control-plane lineage facts, not sandbox or caller
authority. The accepted spec requires canonical lowercase 8-4-4-4-12 UUID text
(`route-turn-authority.md:2678–2694`), a retained restore-row-owned +1 epoch CAS, no standalone epoch
change and no singleton deletion/reinsertion (`route-turn-authority.md:3962–3998,9286–9297`;
`durable-store.md:260–268`). Decision #45 requires every PK/UNIQUE/rowid replacement domain to close
independently of recursive-trigger connection policy.

`[V]` Starting the next retained-history qualification with full unchanged R/P/A reveals:

| Control | Node SQLite 3.51.3 | Better SQLite 3.53.4 |
|---|---|---|
| Canonical 36-byte UUID restore insert with valid real service parent | CHECK rejection | CHECK rejection |
| Frozen GLOB's exact ASCII width | 149 bytes | 149 bytes |
| Singleton DELETE, recursive_triggers 0 and 1 | Admitted | Admitted |
| Singleton INSERT OR REPLACE changing epoch 1 -> 99, recursion 0 and 1 | Admitted | Admitted |
| Standalone UPDATE epoch 1 -> 17 with zero restore rows, recursion 0 and 1 | Admitted | Admitted |

`[V]` Source `deployment-binding-authority-v4-schema.ts:45` requires byte length 36 and a GLOB whose
character classes/hyphens match exactly 149 ASCII bytes. The generator verifies there is no wildcard left
after replacing each [0-9a-f] class with one ASCII character. The conjunction is therefore empty, not merely
a rejection of one UUID example. The attempted insert fails CHECK with zero row changes and epoch still 1.
Neither FK disabling, CHECK disabling nor a shortened parent was used.

`[V]` Each singleton mutation was executed only in a disposable real-parent test DB under BEGIN and then
ROLLBACK; the snapshot returns to epoch 1 after every control. Both FK enforcement and all original objects
remain installed. The singleton mutation controls intentionally perform temporary DML: this note does NOT
claim the entire diagnostic was zero-DML. No repository runtime source or user database was changed.

`[V]` Physical metadata reports wr=0 for fleet_deployment_bindings, local_workspace_restore_operations
and platform_authority_state. The first two have TEXT PRIMARY KEY and a separate implicit rowid; the
singleton INTEGER PRIMARY KEY is its rowid alias. The next replacement inventory must address rowid/oid/
_rowid_ explicitly, not silently assume the logical PK predicate covers them.

`[U]` The restore-row replacement schedules cannot have a real committed positive control while the
149/36 domain contradiction remains. No restore replacement success is claimed from this probe. Missing
logical no-replace clauses are source facts; their complete runtime attack matrix must follow a separately
confirmed correction. Likewise this note does not claim a committed binding-rowid exploit merely from
the physical metadata; binding-member FKs may independently reject it. The required explicit domain
inventory/guard proof is still missing.

## Why a three-guard-only continuation is insufficient

`[R]` Adding restore no-replace plus singleton no-replace/delete guards alone would still leave all legal
restore insertions impossible and standalone epoch changes admitted. It could produce green “rejection”
tests without one successful restore, violating the real-parent positive-control requirement.

`[U]` Decision #61 deliberately excluded complete restore UUID and deployment-epoch policy correction.
It also did not select a new physical rowid guard strategy/table form. The newly measured conjunction
requires an explicit broader material scope than a three-guard repair; do not choose an unconfirmed table
form, copy a later-stage restore API or change the just-frozen four postimages unilaterally.

`[A]` Recommended next scope is **one complete A-local physical restore/retention correction packet**:

1. Repair the exact canonical lowercase UUID domain; keep the accepted 8-4-4-4-12 format, not a new id
   scheme or version-specific restriction.
2. Inventory every logical PK/UNIQUE and physical rowid conflict domain of the included A-local tables,
   with explicit no-replace/immutable/retained closure and two-driver ON/OFF attack schedules. Preserve
   existing table forms unless a separately surfaced material choice is accepted; no unlisted guard.
3. Close singleton retention and the existing spec-required restore-owned epoch reverse guard together
   with the already present AFTER INSERT exact CAS. Prove a successful fresh restore, exactly one +1,
   stale/reused restore rejection, rollback and no standalone/decrement/jump/delete-reinsert escape.
4. Freeze the complete affected source/test literals and source/object inventory, review the one complete
   packet once with claude-opus-5, repair ordinary findings, then retain Boss's exact whole-SHA gate before
   applying any postimage. Do not repeat the completed C packet review.
5. Keep current-C/status validation and binding pointer publication-mechanism closure as the separately
   retained Stage-6 integration prerequisites. Do not add a backup/restore operation API, file repair
   workflow, opener, publisher, Stage-8/9 behavior, compatibility, alias, migration or fallback here.

`[A]` Boss's next input is authorization for that complete correction preparation scope, including the
newly necessary UUID/epoch and explicit physical conflict-domain disposition. It is not another C-packet
confirmation and not permission to implement. Exact guard bytes/table-form choices remain visible in the
next whole-SHA packet; a genuinely new mechanism still requires Boss's material choice.

## Reproducible diagnostic artifacts

`[V]` Generator `.stage-03-restore-retention-gap-probe.mjs` SHA
`673728145f11818bbba13081b36e1dc98efdb66ec984c55d285ce13cf05a9edb` reads the pinned full real-parent
harness, cuts only before its top-level test registrations and emits diagnostic test source as JSON.
It never writes a runtime/source/database path. The emitted source was applied only to
`/tmp/agent-platform-stage3-c-correction-20260910/compact/src/.restore-retention-gap-probe.test.ts`,
SHA `98b32e78fb159333640576bb3b228e8b418dd9827d4579c5936c5cc43c526ab2`.
All fixture/schema/writer imports there match the frozen Decision-61 bytes. No schema or trigger was altered.

```sh
# Generate JSON-encoded source from repository root; materialize with apply_patch in an isolated runtime.
node docs/research/.stage-03-restore-retention-gap-probe.mjs
# Run only the emitted diagnostic in that isolated runtime, not an earlier-stage inventory gate:
npm exec --yes --package=node@24.15.0 -- node --import tsx --test src/.restore-retention-gap-probe.test.ts
```

`[V]` Diagnostic exit 0, 2/2 reproductions, zero skips/todos. This is evidence that the gaps exist, **not
GREEN retention/restore correctness**. Log
`/tmp/agent-platform-stage3-c-correction-20260910/restore-retention-gap.log` SHA
`ef1b06088f7d5c80d00137d429245262062938d69ee448db3d7cff6e66c98bb1`.
The two exact JSON result records are retained in
[stage-03-restore-retention-gap-evidence-20260910.json](stage-03-restore-retention-gap-evidence-20260910.json).
No new substantive external review was started; a diagnostic is not the complete next packet.

## Adversarial audit and current boundary

`[V]` The diagnosis was checked against false-positive UUID examples (universal width argument),
missing parents (full real R/P plus valid service attribution), disabled constraints (all original DDL,
FK=1 and both recursion modes), rollback contamination (each singleton attack restored its transaction),
and overstated rowid exploitation (metadata and missing proof separated from committed exploit claims).

`[V]` Branch/HEAD/index remain the corrected handoff's identities. Repository runtime still has 261 files
at aggregate `22271a05e9e186b04a650ea042f0c589b6269c05e5212ea5a5d28765482247e0`.
The diagnostic's extra isolated test path is not a repository postimage or proposed Stage-1 inventory
supersession; no Stage-1 claim is made for that temporary test directory after adding it.
Stage-4 complete-annex review remains unused, and no Stage-4 implementation/completion credit is claimed.
