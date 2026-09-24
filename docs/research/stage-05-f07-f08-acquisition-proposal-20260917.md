# Stage5 F07/F08 — native admission and complete acquisition-order proposal

[A] **PROPOSED, NOT SELECTED OR IMPLEMENTED.** This resolves the recommended
F07 cut and logical F08 vectors for inclusion in the complete F01–F18/C3 packet.
It does not independently select any method signature, F18 import, native opener,
new capability, error spelling or source postimage. Decisions #57–#58/#62/#68
and the accepted carrier/order D tuple remain governing authority. D0 is not
reopened; unavailable historical D0 evidence is not reconstructed.

## 1. Invariant and measured inputs

[V] The accepted carrier/order packet §§6/9/10 requires one provider-owned native
connection and deferred read transaction; zero-wait acquisition; a native gate
with no owner table/marker/payload semantics; all roles authenticated before any
structural or semantic dispatch; invalidate before conditional one-shot ROLLBACK
and one-shot close. Completed semantics have eight contributions; ACTIVE has ten.
Construction order is a separate failure-precedence decision.

[V] Existing snapshot diagnostic
`stage-05-prepare-snapshot-diagnostic-20260916-r1.json` records 58 bounded cases:
four prepare-only, 36 external-writer interleavings and 18 three-index preparation
faults. Those are not complete owner acquisition, role provenance or cleanup-fault
coverage. The prior receiver diagnostic records that transparent Better proxies
pass captured getters; getter success alone is not receiver provenance.

[V] New result `stage-05-native-admission-cut-probe-20260917.json`, SHA-256
`448c514d30d15e14720ad5ce54c108430947dd2dca7b61bda3e0af932c4a254e`,
records 14 native diagnostic cases under Node 24.15.0 / Better 13.0.3. Temporary
sentinel databases are retained; they are not platform authority fixture parents.
No runtime/provider implementation is changed or tested by this diagnostic.

| Observation | Evidence and exact limitation |
|---|---|
| Six policy combinations | [V] Per driver, read-only+query-only, writable+query-only and read-only+query-off all reject attempted business writes. A write rejection does not distinguish native open mode from query-only policy. |
| Four metadata-cut interleavings | [V] After BEGIN and either the four connection flags or full ten-PRAGMA metadata set, an external process commits value2. First business read sees 2. A second external commit writes 3; second read remains 2, and after ROLLBACK a new read sees 3. None of these metadata sets pinned the old business snapshot in these builds. |
| Two attachment observations | [V] Read-only+query-only connections admit `ATTACH ':memory:'` and expose the extra attachment in `database_list`. Query-only is not attachment closure. |
| Two missing-file controls | [V] Read-only existing-only opens reject a missing file and do not create it. This does not prove production path ownership, race freedom, VFS or symlink policy. |

[V] Full metadata set: `database_list`, `query_only`, `busy_timeout`,
`foreign_keys`, `recursive_triggers`, `ignore_check_constraints`,
`defer_foreign_keys`, `trusted_schema`, `journal_mode`, `synchronous`.
The smaller set is query-only, timeout, foreign keys and trusted schema. The
probe also records that `sqlite_db_readonly('main')` is unavailable as a SQL
function in both builds. This is not proof that every conceivable native API
is unavailable. Better's observed `readonly` distinguishes the three constructed
modes, but its getter does not by itself reject a transparent proxy.

## 2. F07 recommendation: one unsplit ACQUIRE-AFTER-GATE cut

[A] Recommend the following exact logical cut for standard completed, U13 Jdb
and ACTIVE, preserving their separate nominal operation identities:

```text
operation/phase entry checks
  -> captured opener normal return transfers ownership
  -> incoming native-state check + pre-start connection policy
  -> mark startDispatched, plain BEGIN, require native state true
  -> provider-native admission gate (no owner table/marker/payload read)
  -> entire phase-specific acquisition vector below
       each create -> immediate own accept/assert -> acquisition-ledger entry
  -> global structural role
  -> accepted phase semantic order
  -> irreversible shared invalidation
  -> state-authorized, at most one ROLLBACK
  -> at most one native close
  -> terminal outcome under accepted phase-specific F0
```

[A] Reason: an invalid native target/policy cannot reach any owner construction;
all fallible owner preparation is inside the same admitted transaction lifetime;
the whole vector has one uniform cleanup rule. This does NOT assert the gate
pins a material snapshot. The first material/schema read establishes the native
snapshot; all ensuing owner reads stay on that same connection and transaction.
Owner constructors may prepare only their own fixed statements, never dispatch
structural/semantic validation. Preparing SQL is not proof of reading no schema;
the source/driver proof must distinguish compilation from semantic dispatch.

[A] Reject a split vector: no measured requirement justifies extra pre/post-BEGIN
failure states. Before-BEGIN acquisition is feasible for some preparations but
unnecessarily admits owner constructors before the complete native gate. The
after-BEGIN/before-gate variant has the same cleanup cost while allowing owner
construction on a target not yet admitted. This recommendation is a deliberate
material choice, not a claim the measured results mathematically force it.

### Native gate proof responsibilities

[A] Keep these distinct in the full declaration/literal proposal:

1. Native identity/open-state/transaction-state: exact phase driver, no Proxy or
   shape impostor, open handle, provider-owned start, true transaction state.
   Do not equate `instanceof` or copied flags with proof.
2. Native read-only **construction**: source/dataflow from the sole captured
   opener with exact selected read-only, existing-only and timeout-zero options.
   Native read-only and `query_only=1` are separate requirements. Do not invent
   `sqlite_db_readonly` SQL or a harmless-write probe as production admission.
3. Query-only and connection policy: exact native observations, not caller
   booleans. Verify timeout zero and selected per-connection settings; no repair
   of database contents or busy retry.
4. Target/attachment/VFS-locking provenance: exactly the intended main target and
   no extra authority attachment; one selected lock-compatible opening domain.
   Metadata/path spelling alone does not prove OS file identity or VFS compatibility.
5. Ownership separation: provider owns native metadata/policy; global structural
   owner owns schema, markers, integrity and FK checks; each semantic owner owns
   its rows. Do not insert an owner-row read into the native gate to pin early.

[U] Exact opener/admission declarations and literal metadata projections must be
printed in atomic F18 together with R's pre-bind raw checks. A new admission token,
generic metadata callback or public raw accessor is NOT selected here. The
provider gate does not excuse D0's requirement that all runtime-checkable R raw/
construction preconditions reject before atomic binding. Any source-only fact
must be labeled and tested as source/dataflow, never a fictitious runtime check.

[V] Current legacy `registry-admin-policy-v12-production-runtime.ts:451` and
`:478` use timeout 5000 for their Node and Better openers. They are not conforming
implementations of the selected zero-wait joint cut. Exact F18 must record their
consumer/replacement ownership; Stage6 production filesystem composition remains
deferred. Do not silently reuse the old opener and call the joint seam zero-wait.

## 3. F08 completed construction vector

[A] Use first-semantic-use ordering, with the complete R* construction at the
end. This is deterministic failure precedence, not an import/DAG inference.
The **same 12 positions** apply separately to standard completed and U13 Jdb:

| Index | Fixed construction input | Role / boundary |
|---:|---|---|
| C01 | PI-STRUCT completed phase | global structural session role |
| C02 | PI-C-PS | P_SERVICE completed role |
| C03 | PI-C-PP | P_PROFILE completed role |
| C04 | PI-C-A | A completed role including model DB parent; U13 additionally consumes its exact A-sealed PI-U13-A-DB construction identity here |
| C05 | PI-C-B1 | B1 completed role |
| C06 | PI-C-B2 | B2 completed role |
| C07 | PI-C-B3 | B3 completed role |
| C08 | PI-C-PSE | PSE completed residual role |
| C09 | PI-C-AST | asset completed role for R* |
| C10 | PI-C-CFG | configuration completed role for R* |
| C11 | PI-C-R | R-common completed role for R* |
| C12 | PI-C-R-AGG | distinct R-owned aggregate constructed from the exact authenticated C09/C10/C11 role identities; no raw argument |

[A] C12 preserves the accepted aggregate factory's exact three-role input; no
provider substitute executes its sequence. All C01–C12 must authenticate before
C01's structural method runs. R* later invokes its three inner semantic methods
once in AST→CFG→R-common order. C09–C11 are not separate outer contributions.

[A] U13's operation-bound A database construction identity is validated by A at
C04, not inspected by the provider and not a ninth contribution. It carries no
file validator, path or file bytes into the joint provider. Exact standard/U13
declarations must remain non-optional and non-substitutable in the full packet;
this table does not authorize a nullable generic A context or dynamic mode flag.

## 4. F08 ACTIVE construction vector and R suborder

[V] Accepted D0/B0 fixes ACTIVE R raw-taking construction at index1. [A] Follow
it with structural construction, then the fixed semantic first-use sequence:

| Index | Fixed construction input | Role / boundary |
|---:|---|---|
| A01 | PI-A-R route-bound inner | same-configured-provider R scan/final-join role |
| A02 | PI-STRUCT ACTIVE phase | global structural session role |
| A03 | PI-A-PS | P_SERVICE ACTIVE role |
| A04 | PI-A-PP | P_PROFILE ACTIVE role |
| A05 | PI-A-A | A ACTIVE role, including conditional P_MODEL closure |
| A06 | PI-A-AST | asset ACTIVE role |
| A07 | PI-A-CFG | configuration ACTIVE role |
| A08 | PI-A-B1 | B1 ACTIVE role/referral producer |
| A09 | PI-A-B2 | B2 ACTIVE role/referral producer |
| A10 | PI-A-B3 | B3 ACTIVE role/referral producer |
| A11 | PI-A-PSE | PSE ACTIVE role/referral consumer |

[A] Role acquisition does not produce semantic referrals. B1/B2/B3 later produce
them only during their fixed semantic calls; PSE then consumes the selected fixed
opaque identities and returns its own evidence. Acquiring R first does not move
its local scan/final join before other semantics. P_MODEL remains inside A; no
twelfth ACTIVE contribution or separately dispatched PM role is introduced.

[A] Recommend A01 suborder: all throwing A0/B0/F04/invocation/native construction
checks → atomic bind → prepare all R-owned statements → configured zero-argument
mint once → remaining provisional-surface/record allocations → nonthrowing
association commit → return → immediate inner accept/assert → ledger entry.
Preparing before mint avoids minting a configured role if statement preparation
already fails. This selects a recommendation for the ordering held by D0 §5;
it does not authorize implementation or rebinding/retry after either failure.
The mint performs no SQL, native call, R dispatch, target write or temporal work.

[A] First failure is the first reached substep/index; no later owner is called.
Before complete verdict, ACTIVE keeps the inherited UNKNOWN primary and adds
operational/cleanup errors only as ordered private subordinates. No completed
branch invents an inherited UNKNOWN. After a complete verdict the accepted
durable-vs-outward separation remains unchanged.

## 5. Complete future fault allocation, not an executed gate

[A] Each of standard C01–C12, U13 C01–C12 and ACTIVE A01–A11 needs these eight
separate real-owner/source-mutant controls: construction throw; wrong-owner
return; stale/invalid role; wrong-session return; cross-factory return; Proxy;
copied role; invalidation after authentication. That is 35 acquisition positions
and 280 primary fault allocations before cleanup cross-products. They are NOT
280 executed tests. No generic fake role substitutes for the genuine-owner
positive control or source-only authority proof.

[A] For every allocation prove zero structural/semantic dispatch, no later
constructor, shared irreversible invalidation of earlier roles, exact attempted
ledger prefix, no raw/statement/role escape, and correct one-shot end/close.
R A01 also needs each pre-bind and post-bind substep, preparation index and mint/
association/acceptance failure; these are additional controls, not hidden in one
generic factory-throw case. C12 needs wrong/missing/substituted nested role inputs.

[A] Cleanup cross-products retain the full accepted D matrix:

- no ownership: no invalidation/end/close;
- adopted but provider start not dispatched: invalidate then close, no end even
  if incoming state is true or unavailable;
- provider start dispatched and final state false: invalidate then close, no end;
- provider start dispatched and state true/unavailable: invalidate, mark end
  attempted, one ROLLBACK, require false on normal return, then close once;
- end throw or normal return with true/unavailable: still close once, no second
  end; close throw never retries; original primary and subordinate identities
  remain in exact attempt order;
- completed success plus cleanup failure suppresses success; ACTIVE success
  verdict plus cleanup failure retains durable success but throws the cleanup
  primary; semantic failure verdict retains its own primary; U13 Jdb failure
  of any kind suppresses final file F.

[A] Add opener/adoption/pre-start-policy, BEGIN dispatch and return/state cuts,
native gate, every structural/semantic contribution, BUSY/lookalike, reentry,
shutdown-drain and post-terminal controls independently. An unavailable state is
not false. No COMMIT, second opener, retry, role-disposal callback or implicit
teardown repair is added.

## 6. Adversarial assessment and completion boundary

[R] Four shortcuts are now explicitly ruled out: gate metadata as snapshot pin;
query-only as native read-only proof; query-only as attachment closure; and
legacy 5000ms openers as zero-wait joint inputs. The new native cases falsify the
first three; current-source options establish the fourth. None is repaired by
adding a provider business-row query, write probe or second connection.

[U] This is a concrete F07/F08 recommendation, not a complete F01–F18 choice
packet. F05/F06 result/input shape, exact F18 opener/provenance/import bytes,
F15 semantic and payload prerequisites, C3 and all literal source/test bodies
remain to integrate and review. The 14 diagnostic cases and the proposed 280
fault allocations do not fulfill the real-provider all-index fault gate.

[A] Next print the coherent F05/F06 provider input/result and F09/F10 structural
factory choice alongside these vectors; then finish the remaining F18/C3 and
semantic dependencies. Do not rerun completed native diagnostics as a substitute
for declaring the complete proposal. No ordinary stage/phase stop or new D0 review.
