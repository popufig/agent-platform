# Stage-3 sandbox-profile parent-key gap — 2026-09-10

**Status:** [V] REAL FROZEN-PARENT KEY MISMATCH / [U] BOUNDED PREDECESSOR CORRECTION

## Invariant and current evidence

[V] The control plane freezes the selected sandbox profile and base-image identity. Lazy startup and
trusted FAILED recovery reference the exact profile id/digest/base-image triple, not a caller-selected image.
The accepted target explicitly declares its BINARY composite UNIQUE:
docs/specs/route-turn-authority.md:1254. Both child FKs are normative at :974 and :1809.
Decision #60 retains these real parents; no two-column weakening, application-only base-image comparison,
synthetic profile table, alias or secondary owner is an equivalent correction.

[V] The repository and isolated successor both contain the exact frozen Stage-3
src/platform/sandbox-profile-v1.ts SHA
b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a,
592 LF / 26,196 bytes, as recorded in execution-stage-03-completion-20260904.md.
At lines 564–581 it creates only the single-column PK and the two-column UNIQUE at :578; it does not
declare UNIQUE(sandbox_profile_id, sandbox_profile_digest, base_image_digest).

[V] Complete new lifecycle declarations (not miniature test parents) expose the mandatory triple FKs from
platform_session_lazy_startups and platform_session_lifecycle_recovery_operations. The discovery script
imports the whole frozen R contribution, P/A, proof/PSE and current B drafts plus the route/lifecycle owners.
Both native engines independently report those two missing parent-key interfaces. With all 330 declarations
installed, compiling EXPLAIN DELETE FROM main.platform_sandbox_profiles WHERE 0 fails:

| Driver | SQLite | Native code | Actual message |
|---|---|---|---|
| node:sqlite | 3.51.3 | ERR_SQLITE_ERROR | foreign key mismatch - "platform_session_lifecycle_recovery_operations" referencing "platform_sandbox_profiles" |
| better-sqlite3 | 3.53.4 | SQLITE_ERROR | foreign key mismatch - "platform_session_lifecycle_recovery_operations" referencing "platform_sandbox_profiles" |

[V] EXPLAIN only prepares bytecode; no DELETE or trigger body is executed. total_changes() remains zero
before and after the probe. This is a statement-preparation failure due to the actual parent key, not a
missing-table or invented fixture failure. Discovery still has fourteen FKs to nine other approved absent
parents; those are separate incomplete Stage-4 work, not the cause named by this diagnostic.

[V] Reproducer:
```sh
# From the isolated runtime:
npm exec --yes --package=node@24.15.0 -- node --import tsx /Users/simon/Documents/code/agent-platform/docs/research/.stage-04-successor-inventory.mjs /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime --lifecycle-draft
```

[V] Helper SHA 579c3b0687deeda3f771cc1e73956259330995d2bdf1e6d4de4173262414eddd, 9475 bytes.
Raw output /tmp/agent-platform-stage4-successor-20260910.RO2F50/inventory-lifecycle-profile-gap.json:
SHA 5c214d18c2709b624053c1318322e22b7121244fd6baa9cb58107fbba73fdbc7, 1822812 bytes.
Full child/source drafts are preserved in stage-04-lifecycle-declaration-drafting-archive-20260910.md.
The 46/46 declaration/expression green is deliberately not claimed to prove parent compatibility.

## Recommended bounded correction, not yet applied

[U] Restore the exact already-required three-column BINARY UNIQUE in the sole P owner. Preserve canonical
profile bytes, digest domains, public API, deployment-owned selector, one-profile birth, immutable/retained
guards and all unrelated Stage-3/A outputs. The new key includes the existing unique profile identity, so it
does not introduce a new independently conflicting row; nonetheless exercise every logical/physical
replacement form and both recursive-trigger settings against the unchanged singleton and immutable guards.

[U] Freeze a complete literal source-and-test correction packet with exact pre/postimage/input identities;
replace misleading fixture-only P test evidence with real complete frozen parent installation and both
native-driver key/prepare/positive/negative controls. Do not import the Stage-4 draft as a Stage-3 authority
dependency: isolated integration probes can reproduce the child mismatch, but the frozen P owner must retain
its own earlier-stage import boundary. Run one read-only high claude-opus-5 review of the complete packet,
repair ordinary findings locally, then exact tests-first intended RED and smallest fresh-only GREEN.
Rerun affected Stage-1/2/3, profile, A-local, publication, adjacent/aggregate and both typecheck/diff gates.
Write a bounded predecessor supersession decision, completion receipt, all live-plan updates and corrected
Stage-3-to-4 handoff before descendant integration credit.

[V] Decision #62 delegates ordinary byte acceptance and requires explicit predecessor supersession/evidence.
Adding the already normative key is a documented correction, not a new material design alternative or a
request for another SHA copy reply. No new scope, compatibility mechanism or workflow is selected here.
Any genuinely new material issue discovered while preparing that correction still goes to Boss.

[V] No P or repository runtime byte was modified for this finding. Do not silently add the key to the
Stage-4 annex, weaken the child FK, relabel old Stage-3 tests as proof, or spend the unused Stage-4 annex review
on this bounded predecessor problem. The Stages 1–16 goal remains active; next work is the correction packet.
