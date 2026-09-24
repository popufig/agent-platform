# Stage5 B3 parent obligations: complete graphs are not entry-reference closure

## Status and evidence changing the next action

[V] Source audit `stage-05-b3-parent-obligation-audit-20260920.json`, SHA-256
`fcd1fc3ddd2a94cd6db2e4cd1fa2a9a18d7d93c8d7d823582b39f410aedb35e0`,
captures six frozen runtime functions, two test-facade methods, eleven discovery
query projections and four relevant spec paragraphs. It verifies all 345 runtime
pins through the preceding parent-frontier audit. This is source-only evidence,
not another native test execution or a full finite-program proof.

[V] The previous turn made progress by separating singleton addressability
from new recipient grants. This continuation identifies two additional B3-local
dependency families that cannot be supplied by the four-reference entry walker:
Runtime contributor Actions and canonical message/tool-call history. It also
records why the frozen PENDING staging/replay path cannot be used as a completed
or ACTIVE stored-history validator. These are required semantic distinctions,
not new Action kinds, Stage8/9 behavior or additional peer-reading authority.

[V] The invariant remains exact Session/Agent attribution before persistence,
retained Transcript/proof authority independent of disposable compute, and
complete current/foreign graph evidence before R's final join. Source SQL,
native observations, canonical bodies and local validation stay with their
accepted owner. Discovery cannot manufacture a semantic verdict.

## Verified source cuts

| Cut | Inspected source | Consequence |
|---|---|---|
| BC01 local reference limit | `.stage-05-b3-entry-closure-20260920.mjs` and `entryByKey` | [V] The walker follows parent, leaf target, label target and compaction first-kept keys. The query does not project canonical body, visibility, publication version or mutation sequence. Its original selection-only limitation remains correct. |
| BC02 contributor source | `session-transcript-action-v12-operations.ts:712` | [V] `assertContributors` reads preceding ACTOR candidates by mutation/round/sequence, their retained Action graphs and exact complete attempts, then computes the sorted actor union. This is not derivable from entry ancestry alone. |
| BC03 complete retained plan | `session-transcript-action-v12-operations.ts:625` | [V] `resolveRetainedAttempt` inspects all attempts, reconstructs each complete plan and compares complete invariant bytes with the first-owner plan. A header/digest or one referenced entry is insufficient. |
| BC04 staging is not historical reopen | Same function plus `writeActionAttemptV12` | [V] The staging path requires a current live owner and PENDING current attempt; terminal attempts produce `WRONG_OWNER`. Calling it on a valid retained COMMITTED parent would reject for a staging condition, not prove stored-history validity. |
| BC05 external-reference fixture limit | `session-transcript-action-v12-cross-driver.test.ts:205` | [V] The test facade counts a scoped reference or accepts supplied base pointers. Its method contains no canonical-body, tool-call, visibility or publication-version checks. This is a test-facade limitation, not proof of a production exploitable path. |
| BC06 canonical body versus history | `session-transcript-action-v12-codec.ts:233` and route spec §2.5.4 | [V] Tool-result shape requires `toolCallId`/`toolName`; accepted semantics additionally require the retained earlier assistant tool call. Shape/JCS/digest checks cannot establish that historical relation. |

[V] `actionByKey` is a locator projection, not a complete Action semantic
projection: it omits author, round, contributor bytes and origin actor. The
audited query literals must not be relabeled complete source postimages. Full
owner-private observations need their exact additional fields in the annex;
those bodies do not become AST/CFG/PSE/R locator fields.

[V] The closed v1 matrix still allows only ingress/steering user messages,
Runtime assistant/toolResult messages and navigation leaf/optional branch summary.
Generic codec support for label, compaction or message branchSummary does not
admit those Actions. The four-reference corruption diagnostics do not grant
new writer behavior or make such mutants valid retained positives.

## Parent obligation program for integration

[A] The table specifies required inputs/observations and their dependencies.
It is a complete accounting of the B3 parent families identified here, NOT a
claim that the table is already an executable topological schedule. PA10–PA13
expose re-entry edges which the full finite program still has to resolve.
S always means exact `(org_id,agent_id,session_id)`; every requirement retains
its originating source and whether that source was an operation hit or a parent.

| Step | Entry condition and fixed owner work | What must remain independently visible |
|---|---|---|
| PA00 source roots | [A] Use the eleven route-fixed common/reverse source selections already frozen; preserve direct Action, first-plan, attempt, entry, producer, effect and audit hits independently. | [A] An absent Action-origin match cannot erase an entry/proof/effect selected through another source. Do not replace roots with a caller-supplied Session set. |
| PA01 exact Action | [A] For every required S+Action, B3 observes Action, first-plan, all attempts, entries and producers separately using the fixed by-Action selectors. | [A] Missing Action versus orphan children, missing first plan, missing first-owner attempt and multiple native rows remain distinct. No JOIN or first-row pick. |
| PA02 complete attempt plans | [A] B3 reconstructs every attempt's full ordinal set, sequence interval, native bytes and visibility, and compares all invariant plan bytes with the independently observed first-owner plan. | [A] All attempt owners, every entry owner and the header's first owner become explicit B2 requirements even when they disagree. No "latest owner only" or digest-only success. |
| PA03 source arm | [A] Interaction Actions require the exact S+four-field event; navigation requires S+Request and the complete retained source-star schedule; Runtime requires its exact B3 producer. | [A] Source type/attribution/canonical bytes are checked by their owning predicates. Preserve malformed mixed arms instead of taking whichever source lookup succeeds. B3-to-B2 locators remain proposed K03, not granted rights. |
| PA04 navigation attempts | [A] Apply NS00–NS05: read Request/base/targets/all bindings and Request-to-Action independently of the current owner's attempt. Compare first origin and every later binding/owner relation. | [A] A wrong Request remains a correlation witness; do not silently promote it to a fresh operation root or repeatedly restart NS00. Older referenced navigation Actions still require their own complete source proof. No Result table/writer is invented. |
| PA05 actor contributors | [A] For a selected Runtime Action's S+owner M, B3 independently retains attempt-by-M and entry-by-M candidates, then exact Action/attempt graphs. Local round/sequence/ACTOR eligibility and complete-attempt requirements decide the contributor union. | [A] The alternative to the fixture's filtered EXISTS is a proposal: entry-only or attempt-only malformed candidates must not disappear. Existing private B3 keys suffice to address these candidates; no new peer rights follow. No semantic verdict is made by discovery. |
| PA06 four typed references | [A] Keep the existing local four-reference selection candidate as one input, with missing targets, cycles, exact bytes and all shared edges preserved. | [A] A visited key only deduplicates reads; it is not evidence that the target is valid, earlier-visible, in the same semantic path or a complete Action. Add PA01/PA02/PA07 obligations as required. |
| PA07 body/history relations | [A] B3 validates exact canonical bodies plus role-specific historical relations. ToolResult resolves the earlier visible assistant call's ID/name; semantic parent/replay determines visibility and navigation leaf context. | [A] Do not equate a string inside canonical bytes with a valid typed parent. No JSON substring search, same-Session existence count or caller-supplied tool name is authority. Body bytes remain B3-private. |
| PA08 mutation parents | [A] B2 observes each required owner M independently, its kind/purpose, retained actor/service source, exact C, base T/W versions and pointers, typed purpose parent and terminal state. | [A] Never call the current-owner writer admission path as the historical validator. Every original/replacement/first-owner relation remains separate. Selected TURN requirements participate in the unresolved conditional-PM activation proof. |
| PA09 proof parents | [A] B3 observes exact selected T/W proofs and their independent publisher, head/manifest and membership. Genesis null arms are explicit; no MAX/version-latest shortcut. | [A] T membership includes every entry in that publication, hence its complete Action/attempt/owner requirements; W references its exact candidate where non-null. A head alone does not prove publication totality. |
| PA10 candidate/operation | [A] B3 observes candidate generation/manifest, publisher M, capture operation and base W; the operation retains its own nullable C, exact candidate-generation and expected-proof arm. | [A] Manifest ID, candidate generation and proof version are different keys. Candidate C, publisher C and operation C are separate requirements. Their parent references may return to PA08/PA09. |
| PA11 historical Action closure | [A] A referenced entry's Action requires PA01–PA03 even when it belongs to an older Request or mutation. | [U] Completing that Action can expose additional attempts/owners/references. NS's one-Request uniqueness does not bound the entire historical graph. No two-global-pass claim is valid from the existing evidence. |
| PA12 historical proof closure | [A] A required proof's publisher M and that M's base proofs must satisfy their exact selected contracts, independently of whether the proof is current PSE. | [U] Version ordering and corrupt cycles must be literalized across T/W, not guessed from a single decreasing integer. No generic fixed-point scanner, global all-store cache or duplicate semantic pass is authorized. |
| PA13 effect/producer authority | [A] Selected effects, their audits and Runtime producers keep exact owner/source/sequence/canonical-message or request/result obligations with B3 and their declared foreign parents. | [U] The retained Stage12 pure-protocol material questions are not solved by Action plan validation. No external provider call, actual effect dispatch or new producer authority is introduced. |
| PA14 closing owner evidence | [A] After fixed discovery and the unchanged semantic sequence, each owner seals only its own proven facts; authenticated PSE/R consume their exact necessary minimum. | [A] Parent-only observations cannot create operation occupancy. Unchecked cross-owner equality cannot be compressed away into a success scalar. No evidence on required read/protocol failure; retain the exact primary. |

[A] PA05 is not permission to expand a parent mutation into every unrelated
operation under its Session. Its specific necessity is the Runtime Action's
accepted complete preceding-ACTOR contributor definition. Similarly PA09's
publication membership is an exact version set, not permission to use all
Session history as an unconditional classification or success cache.

## What can and cannot be concluded about termination

[V] Three existing finite statements remain valid at their actual scope:

1. One exact Action read returns a finite native row set in a pinned snapshot;
   its retained attempt/entry sets can be fully enumerated and compared.
2. One Request star has the frozen unique scoped-Admin binding and scoped-
   Request Action keys. This does not make all history a single Request star.
3. The research entry-only traversal has an explicit finite-snapshot argument
   for its four typed edges, including cycles and missing targets. It does not
   execute PA05, PA07, PA08–PA13 or peer recipient authentication.

[R] These bounds cannot be added together to prove a fixed global pass count.
Reading an ancestor can require a different complete Action, which can expose
another owner, base proof or source Request. A repeated-loop algorithm hidden
inside a helper would still need to satisfy #71's explicit prohibition on a
generic resolver/fixed-point scanner. Do not rename such a mechanism to evade
that restriction or assume a finite database makes every scanner authorized.

[A] The full proposal must now choose and prove a concrete finite typed
selection strategy that closes PA00–PA14 together with A/B1 and AST/CFG inputs.
It must state the actual read domain, corruption stop rules, source reasons,
source/recipient boundaries and all required native fault cuts. A cap on ancestry,
global two-pass assumption, unconditional whole-Session semantic success, or
using a staging `WRONG_OWNER` error for retained history is not a solution.
Any genuinely necessary new traversal/recipient scope must be an explicit
material recommendation, never an implementation implied by this document.

## Source/import and failure disposition

[A] Full F18 has a concrete reuse boundary: preserve the frozen pure canonical
plan codec where its exact input contract applies, but do not adapt the public
write/replay role into a historical read-only classifier. Its current-owner and
PENDING requirements are intentional. New owner-private stored-history bodies
must cover COMMITTED/ABORTED/PENDING arms without invoking writer admission,
advancing an allocator, reading current lease authority as historical proof or
adding backward-compatible alternate behavior.

[A] Full B3 semantic statements must retain the exact native fields needed for
plan/body/contributor/visibility checks, separately from minimum discovery keys.
Keep SQL/decoders in B3; B2 mutations/events/Requests remain B2, even where the
old staging facade or research fixture groups them. No provider/root reader,
cross-owner raw graph, generic callback dispatcher or public body lookup follows.

[A] Required negatives include: a missing contributor attempt with a retained
entry; a present contributor Action with wrong round/owner/range; a valid shape
toolResult with absent/wrong-name/future/wrong-Session tool call; a valid retained
COMMITTED Action; divergent first-owner/later-owner plan bytes; wrong Request
under an otherwise valid owner; wrong proof head/membership/publisher; and
unreadable source/parent after earlier discovery succeeded. The full packet must
separate stored corruption from protocol/read failure and prove the unchanged
invalidation/conditional-rollback/close primary/subordinate error ordering.
These are required future cases, not tests executed by this source audit.

## Verification, limits and continuation

[V] The initial audit renderer stopped because an unscoped AST search found two
`readContributorActions` methods: the real test facade and a fault-injection
override. It produced no JSON artifact. The repair scopes extraction to the
`actionStatements` function and still requires exactly one match, rather than
taking the first method. This was a preparation-script repair, not RED/GREEN.

[V] Reproduction:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node docs/research/.stage-05-b3-parent-obligation-audit-20260920.mjs --check
git diff --check
```

[V] The source replay passes: six runtime function extracts, two fixture
methods, eleven locator projections, four spec paragraphs, 345 unchanged
runtime files and unchanged branch/HEAD/index/runtime-status pins. No new
database run, test count, current-byte external review or formal Stage5 gate is
claimed. The old navigation399/399 receipt remains historical input only.

[A] Next integrate PA00–PA14 and the reduced singleton frontier into the full
F01–F18 source/recipient/import/failure recommendation. The key unresolved work
is the composed historical selection/termination proof, not another bounded
positive entry fixture or repeated DDL census. Retain single complete-annex Opus
review, material/delegated-byte selection and intended RED before runtime GREEN.
Stage5 is incomplete; the original goal remains ACTIVE. No review is running.
