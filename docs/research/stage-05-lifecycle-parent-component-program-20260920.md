# Stage5 RESTORE, expiry and retained lifecycle parent components

## Evidence and scope

[V] Receipt `stage-05-lifecycle-parent-evidence-20260920.json`, SHA-256
`712c972e746e7d9d481ec6626608e6d346d2e469ea3dd20279db62fac44e362b`,
records two native research tests (one per driver), thirteen source cuts and
seventeen input pins. All 345 frozen runtime files and branch/HEAD/index/runtime
status remain unchanged. The test graph uses real physical parents and private
SQL observations; it is not product authentication, external lifecycle behavior,
a full semantic classifier or formal Stage5 gate evidence.

[V] The previous Action/publication program left independent RESTORE, expiry and
B1 parent edges open. This continuation distinguishes their concrete source
relations, supplies recovery/reconciliation ordering premises, and adds the
previously unrepresented ordinary-purpose last-use parent to the research
locator vocabulary. No generic scanner, peer reader or new accepted decision
is installed. #67 supplies the existing physical lifecycle/expiry scope;
#68–#71 and full F01–F18/source/review gates remain unchanged.

## 1. New concrete selection evidence

[V] `.stage-05-ordinary-purpose-discovery-literals-20260920.mjs` contains one
fixed `ordinaryPurposeParentsByKey` query. Its key is exact S plus Admin ID.
It projects seven fields: S, Admin ID, purpose, previous reconciliation ID and
last-use mutation ID, preserving SQLite storage classes and raw text bytes.
It contains no JOIN, current-Session substitution, semantic verdict or writer.

[V] The two-driver positive creates a complete COLD Session with retained T1/W1,
advances only the explicit test child's realtime by the existing 30-day retention
period, and commits a real WORKSPACE_EXPIRE admission. Direct mutation trace
selection finds the expiry mutation, not its retained last-use owner. The new
purpose query observes that exact parent ID; the existing scoped mutation/base
queries then observe its real parent. Wrong-org and absent-Admin controls return
no row. Every discovery snapshot performs zero DML, with clean FK and quick
checks. No formal intended RED is claimed.

[V] The positive alone does not establish that all earlier discovery paths
miss that owner: in this fixture it can also be reached as a proof publisher.
A separate restored-schema corrupt-source control demonstrates why that path
cannot substitute for the purpose's independently stored coordinate. Normal
UPDATE first rejects at the immutable guard. In the private test database only,
the guard is temporarily removed, the purpose's last-use pointer is changed to
another existing same-Session mutation, and the exact guard/schema is restored
before the read snapshot. The fixed query retains that new pointer, which differs
from the Workspace proof publisher and PSE last-use pointer. FK/quick checks
still pass. This is corrupt retained data, not a valid foreign expiry history;
the future semantic validator must adjudicate the mismatch. No existing
classifier rejection or new corruption class is asserted by this experiment.

[V] The old `mutationPurposeByKey` and `mutationBasesByKey` projections do not
include `expected_workspace_last_use_mutation_id`. That bounded projection fact
is checked in the receipt; it is not a claim that a broad search proved the
absence of every possible reader throughout the repository.

## 2. RESTORE is not a Workspace publication

[V] Source cuts `platform_session_route_startups_birth_exact` and
`workspace_operations_session_startup_birth_exact` independently correlate:

```text
ordinary purpose + startup + startup Admin
    exact source T/head, W/manifest, context and previous reconciliation
    exact route/batch/prepared/startup identity
RESTORE operation
    mutation = startup Admin
    expected W/manifest = startup source W/manifest
    target route = startup route
```

[A] Treat this as a finite exact startup component, including the independent
reverse rows and complete member/correlation checks. Following the RESTORE
operation back to its startup is a local identity relation, not a reason to
restart all Session route discovery. Its source proof is an existing selected
version. Do not add one to W, invent a new candidate, or reinterpret RESTORE as
CAPTURE. Successful restore/activation has separate Workspace-use accounting.

[V] Ordinary RESTORE and ROUTE_REPLACE remain different purposes. For replacement,
the startup birth guard additionally names a COMPLETED ROUTE_REPLACE retirement,
exact target C, source Transcript/context and the actual resulting Workspace:
captured version/manifest when present, otherwise the unchanged base pair.
The frozen source uses a CASE for nullable manifest selection rather than
coalescing the manifest independently. `docs/falsified.md:70–90` preserves the
real stale-Workspace ancestry counterexample; Session/C/Transcript equality alone
does not close replacement history.

[A] Keep all the independent source pairs before checking those equalities.
No reconstruction from replacement C, original current Agent C, latest candidate
or current PSE replaces a retained source. Existing historical startup rows are
not required to still have an INTENDED/RUNNING owner, current lease or current
source pointer; those are birth/transition predicates. Validate retained
terminal/current arms at their own owner instead of replaying birth admission.

## 3. Expiry is an exact next-proof component

[V] `expiryOwnerSql` and its proof/terminal guards in
`session-authority-v12-cross-guards.ts:90–208` require a dedicated ordinary
WORKSPACE_EXPIRE Admin, source COLD/PRESENT base, exact retained last-use pair,
due database time, no attached/prepared route and the exact owner/authority.
Successful expiry creates W=baseW+1 with EXPIRED/null manifest, detaches the
pointer, orphans the former candidate and commits/clears the exact owner.
Abort/expiry of the Admin without publication keeps the source W/manifest and
candidate READY at that transition and leaves no proof published by that owner.
The source guards do not treat an EXPIRED lifecycle label as authority.

[A] For the historical proof component, the new EXPIRED proof descends to its
publisher's smaller base W under the earlier contextual proof rule. Its null
manifest is not an absent dependency: the publisher's non-null PRESENT base
still requires its exact retained candidate/capture history. Do not query a
candidate with a synthetic null key or skip the base proof.

[V] The ordinary purpose's last-use mutation is a separate source edge. Its
exact purpose snapshot and the PSE residual's current last-use pair have different
lifetimes. Once later legitimate work changes the current Session use pair,
historical expiry cannot require equality with that new current pair. It must
retain the original purpose snapshot and complete source relations, while a
currently running expiry still has the exact current-owner snapshot obligation.
Likewise old expiry does not permanently pin PSE to EXPIRED or its candidate
to ORPHANED (#67 explicitly retains that limitation).

[A] The accepted closed use-event definitions, not a convenient ordering guess,
decide whether the retained last-use owner is a valid parent. The current source
has HOT Turn admission/terminal, PRESENT publication and successful restore
activation arms. An arbitrary existing mutation or the latest proof publisher
does not prove the use relation. Do not reconstruct a lost historical use event
merely from today's lifecycle or lease clock. Any required but non-retained
historical evidence must be explicitly handled in the complete predicate ledger,
not invented as a successful boolean.

## 4. Recovery chains have their own scoped order

| Retained relation | Proposed component and decreasing relation | Source obligation retained |
|---|---|---|
| Session-local startup recovery | [A] Observe all recoveries by exact S/startup; check positive contiguous recovery epochs, epoch-one null predecessor, and exact same-parent predecessor epoch e-1. | [V] Birth uses startup.recovery_epoch+1 and selected_recovery_id, and selector closes the chosen recovery. Each original/abandoned/replacement owner remains independently observed. |
| Session-local retirement recovery | [A] Observe all recoveries by exact S/retirement; check the corresponding e-1 chain and exact parent/owner state relations. | [V] Birth and selection require the parent's next epoch, selected previous recovery and exact abandoned owner. Source Workspace is captured pair if present, otherwise base pair. |
| Lifecycle reconciliation | [A] For a previous reconciliation, prove its target row version is no greater than the new source row version; new target=source+1 yields strict decrease when following history backwards. | [V] Frozen table fixes target=source+1; FAILED recovery birth has the stricter previous.target<expected source comparison. The generic FK/self-inequality alone is not an acyclicity proof. |

[A] These are scoped orders, not interchangeable integers: recovery epoch is
relative to one startup/retirement; PSE row version is relative to one S; route
generation and Workspace/Transcript versions retain their own domains. Never
compare two recovery epochs from different parents or use a lexical UUID/time
sort as missing authority. No new physical ordinal is required by these local
arguments, and none is introduced.

[A] A complete finite recovery-set observation can validate predecessor links
within that named component, preserving missing, cross-parent, duplicate and
noncontiguous observations. That avoids repeatedly entering the same parent
through each back-reference. It does not make a visited component semantically
valid or authorize an unrestricted cross-owner resolver. Original capture,
terminal, abandoned and replacement mutation/proof requirements still leave
the component as individually typed edges.

[U] These local strict orders do not prove the combined B1/B2/B3/A graph finite.
In particular, replacement route ancestry, Fleet scopes/claims, startup proof
sources and mutable A/member/PSE obligations still need their concrete composed
edge rules. An integer somewhere in each table is not a global rank.

## 5. Proposed fixed responsibility sequence

| Step | Source and exact observation | Required continuation |
|---|---|---|
| LP00 | Existing route-fixed operation/reverse roots and independently encoded occupants. | Preserve root reason separately from parent reason. |
| LP01 | Exact ordinary-purpose row for an independently required Admin. | Preserve both nullable previous-reconciliation and last-use mutation positions, even if other paths happen to reach the same IDs. |
| LP02 | Exact scoped last-use mutation and complete owned source/base facts. | B2-local observation; exact C reaches only the already authorized AST/CFG locator cut. No new blanket PSE reader. |
| LP03 | Exact previous reconciliation and its complete retained reference component. | Its B1 recipient crossing from B2 needs an explicit minimum-field proposal; K01–K07 were not an exhaustive ABI. Do not silently add a reader. |
| LP04 | Exact ordinary startup, purpose/Admin, RESTORE, route/batch/prepared and recovery rows. | Validate named component correspondence; carry original source T/W/C independently. No new publication on restore. |
| LP05 | Startup recovery and retirement recovery predecessor components. | Use only the matching parent's epoch chain; keep every owner and source pair. |
| LP06 | Replacement startup's exact retirement outcome. | Follow the retained captured-or-base Workspace pair and exact target C, not merely Session/C/Transcript equality. |
| LP07 | Positive EXPIRED proof's exact expiry Admin/purpose/base/use parents. | Apply the smaller base-W proof edge; distinguish positive EXPIRED from W0 ABSENT and from an unpublished aborted expiry owner. |
| LP08 | Complete owner-local semantic predicates and authenticated recipient evidence. | Preserve fixed semantic order and R-last; no discovery verdict, partial evidence success or provider/root reader. |

[A] LP00–LP08 add responsibilities to the full proposal, not exported generic
step/handler objects. Every actual method/source/import and minimum recipient
field still belongs in atomic F15/F16/F18. Source selection cannot issue a
durable classification; failed native/protocol/authentication reads retain the
exact operational primary and no evidence, with the existing cleanup policy.

## 6. Verification and continuation

[V] The original Stage4 clock dylib was missing under /tmp. The first attempt
failed while hashing that absent file, before starting native tests. The same
pinned C source was rebuilt with clang into a fresh private temporary directory;
the new binary hash and exact build command are recorded. This is fresh test
infrastructure, not a recovered old binary or new historical receipt. Only the
explicit child receives DYLD interposition; no production clock adapter, schema
clock rewrite or host-clock change is made. Child SQL assertions verify both
the initial and advanced database times.

[V] Research verification:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node docs/research/.stage-05-lifecycle-parent-evidence-20260920.mjs --check
git diff --check
```

[V] The receipt checker verifies source/input hashes and frozen preservation;
`--check` does not rerun the two native tests. Interactive runs are not added to
the recorded count. Template source fragments retain their interpolation code;
they are not claimed to be independently expanded installed SQL.

[V] Adversarial review retained four explicit limits: the positive's last-use
owner is also a proof publisher; the independent-pointer probe is corrupt data,
not a valid foreign history; historical birth/lease conditions cannot be replayed
as perpetual current-state requirements; and scoped epoch/proof orders do not
prove the combined graph finite. The evidence and recommendations above preserve
these distinctions rather than treating selection, semantic validation and
recipient authority as interchangeable. No missing predicate receives PASS.

[A] Next integrate LP00–LP08 with CP-T/W/A/R/M, PA00–PA14 and AB00–AB07, finish
the remaining concrete Fleet/replacement/mutable-parent and recipient vector,
and assemble the F01–F18 material recommendation. No more abstract-only rank
tests are required for the local epoch arithmetic shown here. Full literal
source/test annex, its single applicable Opus review and delegated exact
selection still precede runtime RED/GREEN. Same goal ACTIVE; Stage5 incomplete.
