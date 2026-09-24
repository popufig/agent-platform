# Stage 4 — Workspace expiry authority is not selected by the closed Admin package

## Status and invariant

`[U]` GENUINE MATERIAL DESIGN GATE. Not routine digest acceptance, a test-only repair,
permission to change the seven-member ordinary-purpose contract, or a Stage-4 receipt.
The repository runtime remains the preserved 261-file preimplementation baseline.

`[V]` The affected state is control-plane-owned Session execution and its current
Workspace proof/candidate. Neither a sandbox, a caller's label, elapsed wall time alone,
nor a naked PSE UPDATE may authorize expiry. `docs/specs/durable-store.md:231` requires
one exact fenced Admin transaction to detach the current manifest, publish EXPIRED and
orphan the former current READY candidate. `docs/specs/lifecycle.md:111` requires the
30-day expiry disposition while retaining the Session and full Transcript.

## Reproduced current defect

`[R]` `stage-04-ordinary-expiry-scope-probe-20260914-r2.json` reuses the complete real
Fleet DOWN/compute-loss settlement on both native SQLite drivers. After releasing the
actual scope claim, PSE is COLD, has no Admin and retains the original ABSENT Workspace
proof. This succeeds, including COMMIT:

```sql
UPDATE platform_session_execution
SET lifecycle_state='EXPIRED', row_version=row_version+1,
    updated_at_ms=max(updated_at_ms, <authority database clock>)
WHERE org_id=? AND agent_id=? AND session_id=?;
```

`[V]` Both tests fail with the intended missing-exception assertion, not a parent,
loader or SQL setup failure. No candidate source is modified by the probe. The first
probe artifact records a duplicate-variable syntax error and provides NO behavioral
RED credit; only r2 is the reproduced counterexample.

`[R]` The closed lifecycle edge set and the repaired ACTIVE-route reverse key do not
close this route-less edge. Existing aggregate GREEN cannot substitute for this test.

## Why a generic guard or historical import is not the decision

`[V]` Decisions #47–#48 explicitly freeze exactly seven ordinary Admin purposes:
CONFIG_RELOAD, COMPACTION, RESUME_EVENT, HIBERNATE, RESTORE, ROUTE_REPLACE, ROUTE_RETIRE.
The final mutation root and ordinary purpose parent omit WORKSPACE_EXPIRE. The complete
topology table at `docs/specs/route-turn-authority.md:6017` supplies no separate expiry
class, and its exact parent contract at 6076–6116 retains that seven-member enum.

`[V]` The historical implementation does have WORKSPACE_EXPIRE:
`skeleton/runtime/src/workspace-durability-service.ts:292` and
`skeleton/runtime/src/control-plane-authority.ts:92`. Those are historical operational
semantics, not an accepted fresh-v12 discriminator, alias, migration or fallback.

`[U]` No inspected accepted decision explicitly maps expiry to one of the seven final
purposes. Reusing COMPACTION/RESTORE/ROUTE_RETIRE merely because an Admin is present
would silently assign new semantics. Adding WORKSPACE_EXPIRE changes a closed accepted
contract. Neither is an ordinary choice of SQL spelling.

`[V]` Stage 9 consumes frozen Stage-4 Workspace/lifecycle schemas; its later workflow
cannot be used to call the current physical authority cut complete or hide this defect.
The accepted supplemental scope packet §3 explicitly calls missing accepted semantics
or a genuinely new mechanism a material fork. Decision #62 retains those Boss gates.

## Recommended bounded continuation — not yet accepted

`[A]` Prepare one complete Workspace-expiry authority correction, recommending a named
WORKSPACE_EXPIRE ordinary Admin arm rather than overloading an unrelated purpose. The
packet must explicitly supersede the affected #47/#48 enum/physical contracts and cover:

1. Exact purpose/root/parent topology, service attribution, current deployment/lease,
   product/current-C/source proof, quiescent COLD admission and claim exclusion.
2. The precise authority-owned definition of last use and 30-day due-time calculation;
   do not guess it from PSE updated_at_ms or a caller clock. Inventory any necessary
   retained column/index/parent change before selecting it.
3. One atomic EXPIRED proof/PSE-pointer/former-READY-candidate/Admin settlement, including
   reverse directions, every partial COMMIT and retained-history/recursive-OFF attacks.
4. Exact effects on all ordinary lifecycle purposes, especially HIBERNATE, so a partial
   correction does not merely move the next missing authority edge to Stage 9.
5. Complete source/test postimages, one Claude model per review, targeted and aggregate
   evidence, and explicit fresh-generation/plan/handoff consequences. No operational
   expiry/GC scheduler, new opener, compatibility layer, alias or partial publisher.

`[U]` Boss must accept the material correction before its unsettled postimages are
implemented. Routine SHA acceptance remains delegated. Do not label the current repair
isolate READY FOR FORMAL RED/GREEN, write a Stage-4 completion receipt, or advance Stage 5.
The four-hour target does not waive this authority gap.
