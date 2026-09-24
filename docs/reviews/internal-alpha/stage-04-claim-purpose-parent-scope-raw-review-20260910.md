Boss,我已按单一评审人身份完成这份 Stage-4 claim-owned purpose-parent 范围包的对抗性评审(只读,无工具,未执行任何 SQL,未改动任何文件)。结论:**不通过原样实施**——P0:4,P1:6,P2:6,P3:4。六表切分、typed-parent 最小性、header/键契约、source C 与快照相等、以及那两条"binding→W"延迟边(对 Decision #47 的显式有界超越)我都认可;但 §6 的 XOR 只按"原始行数"计数而不按 arm 归属,导致 `ROUTE_RETIRE` 可以用**既有 ordinary 表**绕过整套提案(可执行反例见下),这是最严重的一条。另有三条 P0 涉及 COMPUTE_LOST 的生命周期终态、CAPTURE 中止后的不可重试死锁、以及 STARTUP 终态 `ACTIVE` 分支的跨 Session 事务未建模。其中 3 条需要您做材料决策,其余属可在附录中直接修复的起草缺陷。以下为英文评审正文。

---

# Independent scope review — `stage-04-claim-purpose-parent-scope-packet-20260910.md`

Reviewer: `claude-opus-5`, high effort, read-only, single substantive review. No tools were used and no SQL was executed; every schedule below is analytic against the sealed sources.

**Verdict: REQUEST CHANGES — the recommendation is not yet one complete material choice.** `P0:4 P1:6 P2:6 P3:4`.

Three of the four P0s and one P1 require a Boss-level material decision before literal work; the rest are ordinary drafting/contract repairs the annex may make under Decision #62 without a new decision.

---

## 1. What I affirmatively endorse

Stated so the corrections below are not read as a rejection of the whole cut:

- **Six-way split is justified on the stated grounds and I could not break it.** The secondary keys genuinely differ (`retirement_id` / `route_id` / `workspace_operation_id` / `restore_operation_id` / `cleanup_operation_id+route_id`), and each merge candidate would require a stored discriminator, which is exactly the "nullable polymorphic mega-table" that route-turn-authority.md:5940–6010 and Decision #47 forbid. Typed-parent minimality holds: no root selector, no target C, no claim-link copy, no second lifecycle state machine.
- **Parent-key executability is real, not asserted.** Every referenced parent candidate key appears in `stage-04-claim-purpose-parent-scope-inputs-20260910.json` `keyProofs` on **both** engines (node:sqlite 3.51.3, better-sqlite3 3.53.4): `mutations…turn_id` (autoindex_2), `route_retirements…retirement_id` (2), `prepared_route_startups…route_id` (2), `workspace_operations…operation_id` (3) and `…operation_id, mutation_id` (4), `prepared_route_startup_cleanup_routes…recovery_operation_id, route_id` (2), the 10-column `route_generations` key (5), and both proof ledgers. §3's claim that no new parent candidate key is needed is **verified against the ledger**.
- **The two deferred binding→W edges are the correct supersession of Decision #47**, and are the cheaper of the two available ones. The alternative — deferring `workspace_operations.mutation_id → mutations` so W could precede M — is worse, because SQLite deferrability is a per-FK schema property, so it would leak to the ordinary, lazy and FAILED-recovery Workspace arms and destroy the accepted W-last ordering. The packet reaches the right answer; §2 just never says why (P3-2).
- **"CAPTURE candidate absence also fails COMMIT through the existing W edge" is true.** `workspace_operations.candidate_generation` is NOT NULL on the CAPTURE branch and its FK to `platform_workspace_manifest_candidates` is `DEFERRABLE INITIALLY DEFERRED`, so an omitted candidate is a commit-time FK violation. No new edge is needed for that obligation.
- **Inventory arithmetic checks out.** 17 existing draft declarations + 6 typed bindings = 23 fresh-owned, + 8 retained structural owners = 31, against #60's 17 + 8 = 25. `docs/decisions.md:6295`-selected owner paths are unchanged, the sixteen #59 manifest groups are preserved in order, and no seventh authority-DML path is proposed: the six new tables are ordinary writer INSERTs and every added guard is reject-only.
- **Stage 8/9 exclusions hold.** I found no smuggled operational writer, timer, opener, port minter, external adapter or lifecycle export.

---

## 2. P0 findings

### P0-1 — The XOR counts raw rows but not *arm membership*, so a claim-owned `ROUTE_RETIRE` can be admitted through the frozen **ordinary** relation with no retirement binding at all

**Location:** packet §6 ¶1 ("require exactly one raw row for ADMIN, zero for TURN, and exact Session/purpose/common-header equality for that one row"); interacts with `ordinary-admin-mutation-purposes-v12-schema.ts` `…_birth_exact`, and `session-mutation-v12-schema.ts` `mutations_claim_owned_parent_running`.

`ROUTE_RETIRE` and `RESTORE` each appear in **both** the ordinary seven-purpose enum (Decision #48, `purpose IN (… 'ROUTE_RETIRE')`) and the six claim-owned purposes. The ordinary birth guard admits `ROUTE_RETIRE` under `admission_state = 'DRAINING'` and requires `session.current_route_id IS NEW.route_id AND session.current_generation IS NEW.generation` — which a claim-owned retirement admission satisfies exactly, because its route tuple *is* the current DRAINING route.

**Executable counterexample schedule** (all guards as currently drafted plus the packet's §6 rule):

```
-- prestate: DOWN/ROTATE claim RUNNING, DRAIN common child committed,
-- route R current+DRAINING, drain DRAINING, retirement RET CAPTURED, PSE CAPTURING/OPEN
BEGIN IMMEDIATE;
  UPDATE platform_session_execution
     SET current_admin_operation_id = :M, admission_state='DRAINING', row_version = v+1, ...;
  INSERT INTO platform_ordinary_admin_mutation_purposes
    (..., admin_operation_id=:M, purpose='ROUTE_RETIRE',
     admission_deployment_epoch=<current>, expected_lifecycle_state='CAPTURING',
     expected_row_version=v+1, expected_previous_reconciliation_id=<PSE value>,
     <source C>, route_id=R, generation=g, sandbox_instance_id=s, route_deployment_epoch=e,
     target_* = NULL);
     -- birth_exact PASSES: owner byte-equal, DRAINING is in its ROUTE_RETIRE matrix,
     -- lifecycle/row_version/prev-reconciliation equal, epoch current, M globally absent.
  INSERT INTO mutations (..., kind='ADMIN', purpose='ROUTE_RETIRE', phase='EXCLUSIVE',
     scope_claim_* = <the committed DRAIN child>, route tuple = R/g/s/e, ...);
     -- mutations_claim_owned_parent_running PASSES (drain graph intact)
     -- proposed §6 XOR: exactly one raw ADMIN parent row, purpose equal, header equal -> PASSES
COMMIT;   -- succeeds
```

Result: a claim-owned `ROUTE_RETIRE` Admin holding the scope claim, admitted with **zero** retirement binding and **zero** retirement substate proof — precisely the failure the entire packet exists to prevent. `platform_claim_route_retire_mutation_purposes` is never touched, so none of its `_birth_exact` substate predicates run.

**Minimal correction (drafting, no new decision):**

1. Make the XOR **arm-typed**, not merely count-exact. Required arm is a function of `(kind, purpose, scope_claim_id IS NULL)`:
   - `M.scope_claim_id IS NOT NULL` ⟺ the single row is in the claim-owned table whose implicit constant purpose equals `M.purpose`;
   - `M.scope_claim_id IS NULL` ⟹ the single row is in **none** of the six new tables.
   Note the raw-count rule remains sufficient to disambiguate ordinary-`RESTORE` from FAILED-recovery-`RESTORE` (both claim-null), so this correction is narrow.
2. Add the cheap structural half on the root: `CHECK (purpose NOT IN ('SCOPE_DRAIN','WORKSPACE_CAPTURE','STARTUP','CLEANUP') OR scope_claim_id IS NOT NULL)`. Today `session-mutation-v12-schema.ts` ties the claim link to `kind='ADMIN' AND phase='EXCLUSIVE'` and a non-null route, but never to purpose, so a claim-null `SCOPE_DRAIN` root is currently expressible at table level.

This is an ordinary repair, but the packet cannot be implemented without it, and §9's own question list does not contain it.

---

### P0-2 — A `COMPUTE_LOST` retirement leaves `ROUTE_RETIRE` with **no legal PSE lifecycle/pointer post-state**; closing it is a new material choice

**Location:** packet §4 ROUTE_RETIRE row ("the old route is detached before its terminal state"), §4 SCOPE_DRAIN row ("its exact attributed COMPUTE_LOST result"), §6 ¶3; against `session-execution-v12-schema.ts` pointer CHECK, `session-lifecycle-v12-schema.ts` reconciliation CHECK, `docs/specs/lifecycle.md:65–130`.

`ROUTE_RETIRE`'s terminal transaction must detach the current route. The PSE CHECK permits `current_route_id IS NULL` only for `NEW | WARM | COLD | EXPIRED | FAILED`. Enumerate the three candidates on the COMPUTE_LOST path:

- `WARM`/`COLD`: `CAPTURING → WARM|COLD` is defined in lifecycle.md as "durable bundle publication succeeds". On the COMPUTE_LOST arm no capture ever succeeded; writing COLD asserts a checkpoint that does not exist, which §4 explicitly forbids ("no capture success or compute removal is inferred").
- `HOT` (the accepted honest-failure return): impossible — the compute is provably gone.
- `FAILED`: PSE requires `last_lifecycle_reconciliation_id IS NOT NULL`, `platform_session_execution_update_shape` requires that selector to change on the FAILED edge, and the reconciliation table's CHECK admits only `source='RESTORING' → target='FAILED'` with `reason_code='SESSION_LAZY_NO_HONEST_SOURCE'`. A `HOT|CAPTURING → FAILED` boundary is structurally unrepresentable.

**Schedule:**

```
T1 SCOPE_DRAIN M1 : PSE HOT/OPEN -> HOT/DRAINING owner=M1 ; binding ; M1 ; COMMIT
                    RET: DRAINING -> BOUND -> COMPUTE_LOST (attributed) ; M1 COMMITTED
T2 ROUTE_RETIRE M2: binding requires RET in (CAPTURED, COMPUTE_LOST, REMOVED)  -- passes
                    RET: COMPUTE_LOST -> REMOVED -> CLEANED
                    terminal write: PSE.current_route_id := NULL
                      -> PSE CHECK forces lifecycle out of HOT/CAPTURING
                      -> WARM/COLD: dishonest;  HOT: impossible;  FAILED: CHECK-unreachable
                    => the terminal transaction has no committable post-state
```

**This is a material decision, not a drafting repair.** Options, in my order of preference:
1. Restrict claim-owned `ROUTE_RETIRE`'s terminal predicate to the `CAPTURED` arm and route the `COMPUTE_LOST` arm to a separately accepted lifecycle boundary (new `reason_code`, e.g. a `CAPTURE_COMPUTE_LOST` entry aggregate) — a bounded supersession of the lifecycle reason matrix, recorded in `docs/decisions.md` **and** `docs/specs/lifecycle.md` in the same change per AGENTS.md.
2. Add an accepted `HOT|CAPTURING → COLD` "compute lost, workspace unchanged" edge with its own reason code and an explicit statement that the durable Workspace version does not advance.
3. Declare that COMPUTE_LOST retirement leaves the Session in a typed blocker (retained retirement `CLEANED`, PSE retained `CAPTURING` with its route) and that the exit is Stage-9-owned — honest, but then §4's "the old route is detached before its terminal state" must be deleted, because it is currently unimplementable.

Until one is selected, the ROUTE_RETIRE family cannot be drafted.

---

### P0-3 — Aborted `WORKSPACE_CAPTURE` is permanently unretryable: §4 names an "existing dedicated reconciliation" for a nonterminal CAPTURE `workspace_operations` row that does not exist in the accepted inventory

**Location:** packet §4 last paragraph ("A nonterminal Workspace operation remains a blocker requiring its existing dedicated reconciliation; no new same-M takeover is added").

The only accepted Workspace-operation reconciliation relation in the sealed sources is `prepared_restore_crash_recoveries`, which is RESTORE-only by construction: `expected_restore_state TEXT NOT NULL CHECK (expected_restore_state IN ('RUNNING'))`, `UNIQUE (restore_operation_id)`, spec §2.2.2, and the cleanup-entry APIs in route-turn-authority.md:7490 refuse only while "any exact **restore** is `RUNNING`". Nothing in Decision #60's 25-relation cut, the nine reconciliation arms (§4.1 of the 2026-09-09 packet), or the eleven rotate child kinds terminalizes a nonterminal CAPTURE operation.

**Schedule:**

```
T1: PSE CAS HOT->CAPTURING, owner=Mc ; binding Bc(workspace_operation_id=X) ;
    Mc ; W X (CAPTURE, RUNNING, candidate_generation=g) ; candidate g BUILDING ;
    workspace_candidate_generation_advance: allocator g -> g+1 ; COMMIT
T2: capture host dies. Writer terminalizes Mc RUNNING -> ABORTED
    (mutations_status_monotonic permits it; §4 retains Bc, X and candidate g).
T3: retry. §4 requires "the existing attempt is terminal" AND "the complete current typed
    graph again satisfies the admission matrix", and declares nonterminal W a blocker.
    X can leave RUNNING only through workspace_operation_state_monotonic, but no accepted
    owner may perform that UPDATE: Stage 4 exposes no writer, and the accepted Stage-9
    recovery inventory contains no CAPTURE arm.
    => WORKSPACE_CAPTURE is unretryable for the lifetime of the Session; the retirement
       stays FROZEN, which in turn blocks ROUTE_RETIRE (§4 requires CAPTURED/COMPUTE_LOST/REMOVED).
```

Note the deadlock propagates: FROZEN blocks retire, retire blocks drain closure, drain closure blocks `fleet_scope_claim_child_terminal_release`, and `fleet_scope_one_running_claim` then blocks every later claim on that scope.

**Material decision required.** Either (a) name the exact retained CAPTURE-recovery relation and add it to the cut (which changes 31 → 32 and reopens the #60 inventory), or (b) explicitly disclose that capture-abort reconciliation is a Stage-9 prerequisite, that claim-owned capture retry is therefore *unavailable* in Stage 4, and that §8 item 6's "unresolved W blocking retry" family can only be closed as a **negative** control. Option (b) is honest and cheap; it is not something the annex may decide silently.

---

### P0-4 — The `STARTUP` terminal predicate admits an `ACTIVE` branch that is cross-Session and multi-mutation, which §6's single-M terminal order does not model

**Location:** packet §4 STARTUP terminal cell ("Same startup HEALTHY or ACTIVE … ACTIVE requires the existing complete-batch publication conjunction"); §6 `[U]` terminal order; against route-turn-authority.md:7457–7475 (`activatePreparedBatch`) and Decision #45's binding-member projection.

A FLEET batch's members are **different Sessions** (`fleet_deployment_binding_members` "each names one exact Session and C"; `route_generations.binding_member_ordinal = batch_member_ordinal`). `activatePreparedBatch` is one transaction that "rechecks every member and changes every route/startup, Session pointer, batch, and scope to ACTIVE"; "No single-route activation surface exists."

Under the packet, each member Session has its own claim-owned `STARTUP` Admin holding `admission_state='DRAINING'` and owning PSE. So the `ACTIVE` branch means one transaction must simultaneously terminalize **N** claim-owned Admin roots, clear N Admin owners, prove N bindings' terminal predicates, and advance N PSE row versions. §6 specifies exactly one terminal sequence, single-M ("secondary evidence → pointer detach/publication CAS → root terminalization and owner clear"), and §5 explicitly frames everything else as per-Session. Nothing in §4–§7 states the N-Session atomicity, the lock order across N Sessions, or how the per-Session `_retained`/reverse guards behave under a batch-wide CAS.

**Two genuinely different designs are left open**, which is the definition of an undisposed material fork:

- **Terminate at `HEALTHY`.** Each per-Session `STARTUP` M commits at its own HEALTHY receipt, PSE returns to `OPEN`, and the later whole-batch activation is an **unowned** PSE write executed while the scope claim is still RUNNING. This is consistent with the packet's own CLEANUP treatment ("This is not by itself whole-batch cleanup or scope release") and with `prepared_route_startups_active_route` / `route_generations_activation_startup`, neither of which requires an Admin owner. **This is my recommendation.**
- **Terminate at `ACTIVE`.** Then §6 must specify a multi-Session terminal transaction, and §8 must add a fault family for partial N-Session terminalization.

**Minimal correction:** delete `ACTIVE` from the claim-owned STARTUP terminal cell, add "whole-batch activation is a separate transaction that owns no claim-owned mutation and is not proof of this mutation's result", and add a negative control in §8 item 7 rejecting a STARTUP M that claims ACTIVE. If Boss prefers the `ACTIVE` branch instead, §5/§6 must be rewritten for N Sessions before any drafting.

---

## 3. P1 findings

### P1-1 — §4's "Common conditions at **both** binding birth and M birth" is unevaluable at binding birth
§4 ¶1 lists "exact service-only ADMIN/EXCLUSIVE/RUNNING M; all four M claim fields non-null" as conditions at *binding* birth, while §5's order and §4's own last sentence require M to be **globally absent** at that moment. An implementer generating `<table>_birth_exact` from §4 as written emits an unsatisfiable predicate. §4 partially repairs this two sentences later, but the normative list is contradictory.
**Correction:** split §4 ¶1 into two explicit columns — *binding-birth* (product ACTIVE, current deployment, no TURN owner, PSE owner byte-equal to the pre-minted id, post-CAS row version/lifecycle/prev-reconciliation, base pair, DRAINING admission, current unexpired RUNNING claim reached through the typed secondary graph, M globally absent) and *M-birth* (kind/phase/status/service-only, four claim fields, exact equality with the one visible binding and its resolved child).

### P1-2 — §6's "Existing parent birth guards also reject a pending new claim binding for that id" silently supersedes Decision #48's frozen five-object inventory — **and is unnecessary**
Decision #48 (`docs/decisions.md:4700+`) freezes `platform_ordinary_admin_mutation_purposes` at exactly five objects and states that any future conflict domain "invalidates this inventory until an explicit decision extends the no-replace guard and global manifest". §6's sentence requires either editing `…_birth_exact` bytes or adding a sixth object on that table. The packet discloses the Workspace-edge supersession but not this one, which is exactly the asymmetry Decision #62 forbids ("Explicitly supersede affected frozen predecessors and rerun their gates").

It is also **redundant**: a binding committed in an earlier transaction without its M is impossible, because the binding→M edge is `DEFERRABLE INITIALLY DEFERRED` and fails that COMMIT; and two arms inserted in the *same* transaction are caught by the M-birth XOR. There is no reachable state in which "a pending new claim binding" exists for a later ordinary insert to observe.
**Correction:** delete the sentence; keep cross-arm occupancy solely in the six new `_birth_exact` guards (which need only reject *their own* table plus a global `mutations.turn_id` absence check) and in the arm-typed M-birth XOR. Frozen predecessors then stay frozen and no second supersession is needed.

### P1-3 — "Frozen R/P/A predecessor bytes do not change" contradicts Decision #60's still-open C-digest domain `[U]`
`docs/decisions.md:6265+`, "Subsequent verification boundary (2026-09-09)": the unchanged R/A-local declarations expose "a mandatory C-parent digest-domain contradiction (bare 64 bytes versus prefixed 71 bytes), reproduced by both SQLite drivers with zero row changes… the complete annex cannot close against that contradictory frozen parent." The packet §3 selects "exact bare 64 lowercase hex" and §7 asserts the frozen predecessor bytes are unchanged, without disposition. If that `[U]` is unresolved, **every one of the six tables' immediate C FK to `platform_agent_config_versions` is unsatisfiable at the first INSERT** and all six admissions are unexecutable — which a successful `CREATE TABLE` and a 503-object/76-table inventory will not reveal (the inputs ledger itself records "revalidates bytes, not a fresh database execution").
**Correction:** add an explicit disposition to §1/§3 stating either (a) the C-domain correction was accepted under its own #57/#62 authority (cite the decision), or (b) it is still open and this packet's executability is conditional on it. See the evidence limit in §6 below — I cannot resolve this from the sealed input.

### P1-4 — The bounded UNION ALL "common-header equality" presumes a header the other arms do not have
§6 requires "exact Session/purpose/common-header equality for that one row". The six new tables carry four base-proof columns (`base_transcript_version/head`, `base_workspace_version/manifest`) that Decision #48's frozen nineteen-column ordinary relation does **not** have, while the ordinary relation carries three target-C columns the six do not. route-turn-authority.md:5995 fixes the accepted common interface as "exact Session, mutation id, purpose, immutable snapshot, and source C" — no base pair.
**Correction:** define the projection over exactly that five-element interface (Session, mutation id, purpose-literal, `expected_lifecycle_state` + `expected_row_version` + `expected_previous_reconciliation_id`, source C, route tuple), and check base-Transcript/Workspace equality **per typed arm** in each `_birth_exact` and in the M-birth guard, not in the shared projection.

### P1-5 — §6's terminal statement order is `[U]`, so the package is not one complete material choice
§9 presents the recommendation "as one package", but the terminal half is explicitly unselected while §4 asserts six terminal predicates and §6 asserts that root terminalization must prove them. Combined with P0-2 and P0-4, the terminal contract is the part most likely to contain the remaining forks, and §9's own question 3 ("Do proposed birth/terminal substates accidentally forbid a necessary genuine retry or cleanup path?") is answered only for birth.
**Correction:** either close the terminal matrix in this packet (recommended, since P0-2/P0-4 must be decided anyway), or restate §9 honestly as "birth-side material selection; terminal-side selection deferred to a named second decision" so nobody reads the annex authorization as covering it.

### P1-6 — The six terminal proofs never reach `scope_drains.state='RETIRED'`, so the DOWN/ROTATE claim cannot be released
`fleet_scope_claim_child_terminal_release` (scope-command owner) permits `RUNNING → RELEASED / CHILD_TERMINAL` only when the linked drain is `RETIRED` (or the batch is ACTIVE/ABORTED). None of §4's six terminal predicates advances the drain, and `fleet_scope_one_running_claim` then blocks every later claim on the scope. The packet gives the "not by itself whole-batch cleanup or scope release" disclaimer for CLEANUP only.
**Correction:** add the same disclaimer to SCOPE_DRAIN and ROUTE_RETIRE, and state explicitly that the scope-level `drain → RETIRED` and claim release are Stage-9-owned, cross-Session, and own no claim-owned mutation. (This is a disclosure repair, not a new relation.)

---

## 4. P2 findings (ordinary drafting repairs with executable consequences)

**P2-1 — `WITHOUT ROWID` versus rowid-referencing `_no_replace` helpers.** §3 declares all six tables `STRICT, WITHOUT ROWID` with "no hidden rowid", while §6 requires the no-replace guards to cover "rowid pseudo-column access attempts". Every existing `_no_replace` guard in the isolated draft (`scope_drains_no_replace`, `workspace_operation_no_replace`, `prepared_route_startups_no_replace`, `route_scopes_no_replace`, …) is written as `occupied.rowid IS NEW.rowid` because those are rowid tables. §2 invites a shared source-generation helper. A helper that copies that shape onto a `WITHOUT ROWID` table **fails at trigger-prepare time**, and the six `_storage_positive` AFTER-INSERT guards must not exist at all. *Correction:* state that the six `_no_replace` guards reference only the sole PK, that no `_storage_positive` object exists for these tables, and that rowid rejection is proven by a prepare-time negative control in §8 item 8.

**P2-2 — The W-birth guard must be an IFF on `kind`, keyed by `(Session, M)`.** The deferred composite FK `(Session, workspace_operation_id, admin_operation_id) → workspace_operations(Session, operation_id, mutation_id)` does not carry `kind`. A `RESTORE`-kind W inserted under the id minted for a capture satisfies the capture binding's edge and COMMITs. §5 mentions "kind" in prose. *Correction:* require the guard to be `exists exactly one claim binding for (Session, M) AND that arm's constant kind = NEW.kind`, and add a §8 item 4 substitution control that swaps only `kind`.

**P2-3 — §4's "same-route" joins are prose, not checked equalities.** Make explicit, per arm: `retirement.route_id = header.route_id` and its C/scope/epoch/batch equality; `startup.route_id = header.route_id`; `cleanup_route.route_id = header.route_id` and `cleanup_route.recovery_operation_id = header.cleanup_operation_id`. Without these, the binding's secondary FK is satisfied by any same-Session row of the right type. (The existing `UNIQUE (route_id)` on `route_retirements` makes the retire arm safe today, but that is an accident of a *different* owner's key and must not be relied on.)

**P2-4 — RESTORE freezes no `expected_startup_phase` while STARTUP and CLEANUP freeze one.** §3 says "the expected-startup/cleanup fields are immutable birth snapshots", but the RESTORE table has only `workspace_operation_id`. State the rule (the restore step does not advance the startup phase) and require `INTENDED` at both birth and terminal for that arm, otherwise §6's "legal step" check has no baseline for RESTORE.

**P2-5 — `admission_deployment_epoch` versus `route_deployment_epoch` relation unstated.** Decision #46 makes the admission epoch "a separate first-admission fence, never inferred from the route deployment epoch", and the drafted guards check them against different sources (`platform_authority_state.deployment_epoch` versus `route_generations.deployment_epoch`). §4's "current A deployment" is ambiguous. State that they may legitimately differ and that only the admission epoch is fenced to the current singleton.

**P2-6 — The implicit constant purpose must still be *compared*.** §2's "No stored generic purpose selector" is correct, but §6 must say that the UNION ALL projection injects a per-arm literal and that M birth compares `mutations.purpose` to it. Otherwise "no stored purpose" is easily misread as "no purpose comparison", and the arm-typing correction in P0-1 has nothing to compare against.

---

## 5. P3 findings

- **P3-1** — State the Transcript/Workspace proof FK arity explicitly (the 4-column `(Session, version)` parent is declared; the 5-column `(version, head/manifest)` composite is deliberately **not**, because `MATCH SIMPLE` skips it on NULL, and equality is enforced by trigger with `IS`). §3 implies this but never says which FK exists.
- **P3-2** — §2's rejection of W-as-parent should record the discarded alternative and its reason: deferring `workspace_operations.mutation_id` is a per-FK schema property and would leak to the ordinary, lazy and FAILED-recovery arms.
- **P3-3** — §7's "zero additional production owner paths" should name the tables that are *touched but not owned* by the new cut (cross-guards on `route_retirements`, `prepared_route_startups`, `prepared_route_startup_cleanup_routes`, `workspace_operations`) so the global inventory reviewer does not read "zero" as "no new objects on existing tables".
- **P3-4** — Repeat §1's disclaimer at §7: 76 tables / 503 objects / 15 M-FK tables describe the unchanged isolated draft and are not a target for the recomputed manifest. §7 already says "no constant 71/100/503 target", but the §1 numbers are close enough to be mistaken for one.

---

## 6. Evidence limits (sources this sealed input did not contain)

I report these rather than inferring their contents:

1. `docs/decisions.md` is excerpted (lines 4076–4801, 6265–6401, 6501–6529). **Decisions #36, #41–#43, #49–#59 and #61 are absent**, as is any decision closing #60's C-digest-domain `[U]`. P1-3 therefore cannot be resolved here; if that contradiction is still open, P1-3 escalates to P0.
2. DDL for `platform_tree_navigation_attempt_bindings`, `platform_workspace_generation_allocators`, `platform_sessions`, `platform_agents`, `platform_agent_config_versions`, `platform_actor_assertions`, `platform_service_principals`, `platform_sandbox_profiles`, `fleet_deployment_bindings/_members`, `fleet_rotate_*`, `fleet_scope_claim_recovery` is not included. I could not verify the navigation arm's column set for P1-4, nor the C-parent digest CHECK for P1-3, directly.
3. `.stage-04-purpose-parent-gap.mjs` and `stage-04-purpose-parent-gap-evidence-20260910.json` bodies are not included; their SHAs are accepted as claims, not verified content.
4. `docs/falsified.md` is pinned but not included; I could not check the six-purpose proposal against previously falsified mechanisms.
5. The inputs ledger states its own limit — "no executable proof of proposed tables, substates, XOR, terminal ordering or safety" and "revalidates bytes, not a fresh database execution". Every schedule above is analytic. I did not execute anything and claim no execution.

---

## 7. Complete material-choice disposition

| # | `[A]` selection (packet §) | Disposition |
|---|---|---|
| 1 | Six narrow immutable per-mutation bindings, three existing owners (§2) | **ENDORSE** |
| 2 | Six-way split rather than merged/nullable shared table (§2) | **ENDORSE** — could not break it; add P3-2 note |
| 3 | Reject reusing `scope_drains` / `route_retirements` / `prepared_route_startups` / cleanup rows as the purpose row (§2 `[R]`) | **ENDORSE** |
| 4 | Reject Workspace W as the typed parent (§2) | **ENDORSE** |
| 5 | Exact common header, column order, sole PK, no secondary index, STRICT WITHOUT ROWID (§3) | **ENDORSE with corrections** — P1-3 (digest domain), P2-1 (rowid guards), P3-1 (proof-FK arity) |
| 6 | Immediate common FK set + sole deferred M edge (§3) | **ENDORSE** — parent keys verified on both drivers |
| 7 | The four specific secondary edges (§3, items 1–4) | **ENDORSE with corrections** — P2-3 (checked route equalities) |
| 8 | Six admission families, **birth** side (§4) | **CONDITIONAL** — P1-1 must split the matrix; P0-1 must arm-type the XOR |
| 9 | Six admission families, **terminal** side (§4) | **NOT ACCEPTABLE AS WRITTEN** — P0-2 (COMPUTE_LOST), P0-4 (STARTUP `ACTIVE`), P1-6 (scope release) |
| 10 | Two deferred binding→W edges; explicit bounded supersession of Decision #47 (§5) | **ENDORSE** — the correct and cheaper supersession; disclosure is adequate and must stay `[A]`, not "accepted" |
| 11 | Preserve `W → M` IMMEDIATE and every existing non-claim W order (§5) | **ENDORSE** |
| 12 | Required **birth** statement order (§5) | **ENDORSE** |
| 13 | Required **terminal** statement order (§6 `[U]`) | **UNRESOLVED** — P1-5; the package is not one complete choice until this is closed or explicitly deferred |
| 14 | Bounded UNION ALL, raw counting, zero-for-TURN (§6) | **CONDITIONAL** — raw counting endorsed; arm typing required (P0-1); uniform-header claim corrected (P1-4) |
| 15 | Cross-arm occupancy at binding birth + "existing parent birth guards also reject" (§6) | **REJECT** — P1-2: undisclosed #48 supersession and provably redundant; delete |
| 16 | Four local guards per table; cross guards in `session-authority-v12-cross-guards.ts` (§6) | **ENDORSE** |
| 17 | Birth snapshots immutable while legitimate secondary progress occurs (§6) | **ENDORSE** — strongest paragraph in the packet |
| 18 | Retry/retention: ABORTED/EXPIRED retains binding; fresh id after terminal; two takeover topologies only (§4) | **CONDITIONAL** — P0-3: the capture arm deadlocks |
| 19 | #60 inventory 25 → 31; 23 fresh-owned / 8 retained; owner paths unchanged (§7) | **ENDORSE** — arithmetic and owner paths check out |
| 20 | Sixteen #59 manifest groups retained, B0 expanded, positions recomputed, no 71/100/503 target (§7) | **ENDORSE** |
| 21 | No seventh authority-DML path; guards are reject-only (§7) | **ENDORSE** — verified against #60's six paths |
| 22 | Stage 8/9 exclusions; Stage 4 tests private structural SQL only (§7) | **ENDORSE** |
| 23 | §8 literal-annex and verification work programme | **ENDORSE with additions** — add the negative controls named in P0-1, P0-4, P2-1, P2-2 |

---

## 8. What I recommend Boss decide before any literal work

**Material decisions (cannot be made in the annex):**
1. **P0-2** — the lifecycle post-state for a `COMPUTE_LOST` retirement. My recommendation: option 3 (typed blocker, delete the unconditional detach claim) for Internal Alpha; option 1 if you want retirement to close end-to-end now.
2. **P0-4** — `STARTUP` terminal boundary. My recommendation: terminate at `HEALTHY`; whole-batch activation stays a separate, unowned, cross-Session transaction, matching the CLEANUP treatment already in the packet.
3. **P0-3** — capture-abort ownership. My recommendation: disclose it as a Stage-9 prerequisite and close §8 item 6's capture retry as a negative control, rather than adding a 32nd relation now.
4. **P1-3** — confirm whether #60's C-digest-domain `[U]` has been closed under its own #57/#62 authority; if not, this packet's executability is conditional and must say so.
5. **P1-5** — close the terminal statement order in this packet, or restate §9 as birth-side-only.

**Drafting repairs the annex may make directly under Decision #62** (no new decision, no second review): P0-1, P1-1, P1-2, P1-4, P1-6, and all P2/P3 items.

Everything else in the recommendation — the six-way split, typed-parent minimality, the header/key contract, source C and snapshot equality, the absence of a duplicated root claim selector, the two explicitly bounded binding→W edges, the birth statement order, full reverse/retention closure, and the 25 → 31 inventory — I endorse as written.

**Final: `P0:4 P1:6 P2:6 P3:4`. Material choice unresolved; do not begin the literal annex until items 1–5 above are dispositioned.** These are my findings on these exact bytes; corrected bytes are locally repaired, never an externally re-reviewed PASS, and I am not requesting a second reviewer or another review pass.
