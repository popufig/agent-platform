// Preserve reviewed r1; create the complete locally repaired proposal with apply_patch.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const r1='docs/research/stage-05-d0-replacement-topology-packet-20260916-r1.md';
const r2='docs/research/stage-05-d0-replacement-topology-packet-20260916-r2.md';
assert.equal(sha(readFileSync(r1)),'f8795c2c5713d9119c2889051a08a197a01ae2be8e90e1ccf942858cea6672c7');
assert.equal(existsSync(r2),false);
let s=readFileSync(r1,'utf8');
const changes=[];
function replace(a,b,id){assert.equal(s.split(a).length,2,id);s=s.replace(a,b);changes.push(id);}
replace('Status: [A] PROPOSED / PREPARATION AUTHORIZED / ONE OPUS REVIEW REQUIRED.\nNot accepted; no implementation or historical acceptance receipt.',
 'Status: [A] LOCALLY REPAIRED r2 PROPOSAL / MATERIAL ACCEPTANCE PENDING.\n[V] One Opus review of r1 returned REQUEST CHANGES (P0:0/P1:3/P2:5/P3:6).\nThis r2 is locally dispositioned, NOT externally re-reviewed PASS.\nNot accepted; no implementation or historical acceptance receipt.','status');
replace('Sources: `docs/decisions.md` §§57,58,62; execution plan, Stage5.',
 'Sources: `docs/decisions.md` §§57,58,62; execution plan, Stage5. The narrow\nprospective exception to #57\'s unavailable-D0 preservation is proposed in §8;\n#57 is not claimed wholly unchanged.','P1-3-intro');
replace('[V] The surviving plan requires method-specific configured-to-R static dispatch,\na configured zero-argument role mint and the sole ACTIVE-R PI-A-R raw ingress.',
 '[V] Surviving accepted SO02/SO05 in the stage-order correction packet (§5,\nlines 267/270) require method-specific static dispatch and the twelve-gate\nAST/runtime lower bound. Its Stage5 row and following paragraph (lines 375/387)\npreserve the configured zero-argument mint and sole ACTIVE-R PI-A-R raw ingress;\nDecision #57 lines 6079–6080 assigns the concrete generation to Stage5. These\nare independently available accepted texts, not reconstructed D0 wording.','P1-1-authority');
replace('All selections below are NEW `RD01–RD12`, not recovered old `S01–S12`.','All selections below are NEW proposed acceptance identities `RD01–RD12`,\nnot newly invented mechanisms and not recovered old accepted `S01–S12`.','P1-1-label');
replace('[V] The companion `stage-05-d0-replacement-review-index-20260916-r1.json`',
 '[V] The companion `stage-05-d0-replacement-review-index-20260916-r1.json`\nis the immutable reviewed-r1 index, not an r2 review receipt. It','index-scope');
replace('It\nrecords exact SHA-256/LF/byte identities of this packet, the following inputs,',
 'It\nrecords exact SHA-256/LF/byte identities of r1, the following inputs,','index-packet');
replace('The review runner verifies them before and after review.\nThe index is evidence, not a replacement for any input\'s literal contents.',
 'The review runner verified them before and after the sole r1 review.\nThe final r2 evidence index adds explicit input-use qualifiers and final identities.\nAn index is evidence, not a replacement for any input\'s literal contents.','index-verification');
replace('| RD01 | Preserve the plan\'s method-specific static configured→R execution edge; no generic runtime dispatcher. |',
 '| RD01 | Select the method-specific static configured→R edge evidenced by surviving accepted SO02/SO05, with the explicit narrow parent-text supersessions in §8.1; no generic runtime dispatcher. |','RD01');
replace('| RD04 | R binds invocation/route/F04 before any preparation or other fallible role construction; R alone prepares and retains the later-frozen fixed statements, not raw. |',
 '| RD04 | Complete all runtime-checkable route/invocation/F04/raw-construction preconditions before the atomic bind, then bind before preparation or other fallible role construction; R alone owns fixed statements/decoding/semantics, not retained raw. |','RD04');
replace('| RD08 | Static seam direction is configured sibling→R API; no reverse static configured import, second production importer of the dispatch family, barrel, alias or dynamic import. Complete F18 still freezes the entire graph atomically. |',
 '| RD08 | Static seam direction is configured sibling→R-owned dispatch value owner; exact file/export/import coordinates are chosen only by complete F18. No reverse import (type-only included), second production importer of the family, barrel, alias or dynamic import. |','P2-6-RD08');
replace('| RD10 | Preserve accepted F04/F11/F12/A0/B0 owner/lifetime/frame contracts and accepted terminal/error order; no new token or copied active/class state. |',
 '| RD10 | Preserve accepted F04/F11/F12/A0/B0 owner/lifetime/frame/terminal contracts except the explicit forwarding/import-only text deltas in §8.1; no new token or copied active/class state. |','P1-2-RD10');
replace('| RD12 | Preserve complete F01–F18/C3 declarations, full literals, one-review policy, intended-reason RED before fresh-only GREEN, exact receipts/plans/handoff and all later material gates; no compatibility or partial publisher. |',
 '| RD12 | Require complete F01–F18/C3 declaration closure, full literals, one-review policy, intended RED before fresh-only GREEN and receipts/plans/handoff. Replace conflicting retained legacy bytes only through §6.1\'s full-generation supersession/reruns, never a dual path; retain later material gates. |','P2-7-RD12');
replace('1. Validate/atomically bind exact route, issued invocation and genuine unbound\n   ACTIVE F04 using the existing orthogonal R-private association machinery.',
 '1. Complete every throwing validation required by A0 §5/B0 §4: genuine route\n   and exact bridge/assigned same-F11 invocation at ISSUED, genuine same-pair\n   unbound ACTIVE F04, no prior invocation binding, and every later-frozen\n   runtime-checkable raw/owner-construction precondition. Only then atomically\n   bind with the existing orthogonal R-private machinery. Wrong-driver/raw\n   surface and any detectable closed/policy-invalid native state must be rejected\n   before the bind, not discovered as a prepare failure after binding. Exact\n   checks and admitted native-policy evidence remain the complete F07/F08/F18\n   choice; no invented cross-owner or fresh-first expected-raw comparison.','P2-5');
replace('   distinct inner accept/assert before acquisition-ledger recording or dispatch.',
 '   distinct inner accept/assert before acquisition-ledger recording or dispatch.\n\n[A] B0 B07/F08 remains explicit: PI-A-R is raw-taking/fallible owner-construction\nindex 1; every later owner role authenticates before any structural/semantic\ndispatch. F07 may place the whole acquisition vector at its accepted cut, not\nsplit it without a new material supersession.','B0-order');
replace('publishes none. Failure at accept/assert after association neither unbinds nor',
 'publishes none; any already-minted unassociated role and prepared statements\nbecome unreachable after stack unwind. Reusing an already-associated returned\nrole rejects before overwriting any association or publication. Failure at\naccept/assert after association neither unbinds nor','P2-4-and-P3-11');
replace('escapes only after fault-free required teardown/retirement. F04 invalidation is',
 'escapes only after fault-free required teardown, fault-free retirement,\nnonthrowing target terminalization and the configured-private exact-current\nconsume. Before any complete verdict, the unchanged original UNKNOWN remains\nprimary and later operation/cleanup faults are subordinate. After a failure\nclass its prebuilt semantic error is primary. After exact-current, the first\nteardown fault suppresses success; if teardown succeeds but retirement reports\na post-RETIRED fault, that fault becomes primary and prevents consume. Nothing\nrewrites the durable class. F04 invalidation is','P3-10');
replace('Configured imports R\'s existing\nframe/bridge creators plus the future fixed dispatch family and required types.',
 'Configured imports the existing R-owned frame/bridge creators plus the future\nfixed R-owned dispatch family and required types. This specifies the owner,\nnot the dispatch body file or import spelling: those remain one atomic F18\nchoice. Role and dispatch parameter contracts are R-declared; R cannot import\nconfigured types or bodies in reverse, including erased type-only imports.','P2-6-P3-12');
replace('The complete Stage5 matrix must map every applicable row to source checks and\nexecutable schedules; “source-only” limits below prohibit invented runtime credit.',
 'The complete Stage5 matrix must bind EVERY DR01–DR12 row to BOTH an AST/source\noracle and executed runtime evidence. For a source-only exclusion, runtime\nevidence is the permitted production trace plus executed source-mutant\nschedules/observations; it never invents runtime rejection of indistinguishable\ncallers or first associations. Pure AST assertions cannot alone close a row.','P2-4-evidence');
replace('| DR01 | Add a second raw ingress or retain raw/generic methods. AST/dataflow must reject every owning source path; runtime instrumentation observes only the permitted construction/native sequence, not absence across unread code. |',
 '| DR01 | Add a second raw ingress, retained raw/generic methods or configured-owned SQL/prepare/row decoder. AST/dataflow enforces R-only classifier SQL/statement/decoder/final-join ownership. Execute the correct trace and source mutants that cross this boundary; observations do not prove absence across unread code. |','DR01');
replace('| DR02 | Mint on fake/proxy/copied/wrong-provider receiver. Configured runtime gate rejects before role allocation/dispatch; source gate excludes arguments, callbacks and extra per-session mint calls, without a global one-shot claim. |',
 '| DR02 | Mint on fake/proxy/shallow-copy/wrong-wrapper receiver or terminal/shut-down provider. Configured runtime gate rejects before allocation/dispatch. Source gates and executed mutants cover argument/callback/duplicate-mint bypasses; no global one-shot claim. Copying the same genuine reference does not create a fake. |','DR02');
replace('| DR03 | Use an unissued/reused invocation, alien route, invalid or already-bound F04. Binding rejects before prepare/mint; test actual neutral halves and orthogonal maps, not a test boolean. |',
 '| DR03 | Use an unissued/reused invocation, alien route, invalid/already-bound F04 or provably invalid raw/owner-construction input. Reject before binding/prepare/mint; AST enforces validation-before-commit and runtime tests actual halves/maps. First otherwise genuine F04/raw pairing is source-gated, not an invented runtime comparison. |','DR03');
replace('| DR04 | Return a genuine but unassociated role, swap a role from another established session, or reuse stale association. R rejects wrong association/state before SQL/writer/target work. First-origin substitution is separately source-gated, not credited to this runtime oracle. |',
 '| DR04 | Attempt dispatch with an unassociated role, swap an established-session role, or return an already-associated role during new construction. Runtime rejects before association overwrite or SQL/writer/target work; AST proves exact-key lookup/commit order. First-origin substitution remains separately source-gated. |','DR04');
replace('| DR07 | Pass fake/proxy/copied/other-wrapper receiver or stale configured state to every role method. Configured rejects before entering R. A genuine other-provider wrapper is not falsely expected to reject its own receiver. |',
 '| DR07 | Pass fake/proxy/shallow-copy/other-wrapper receiver or stale configured state to every role method; configured rejects before R. AST checks each fixed wrapper; runtime covers every method. A genuine other-provider wrapper is not expected to reject its own receiver. |','DR07');
replace('| DR10 | Attempt double class writes, reentrant command/retire, throwing target validation/release, or success escape before cleanup. Preserve configured-only class and accepted F11/F12 stages; primary semantic error remains primary and cleanup suppresses unqualified success. |',
 '| DR10 | Attempt double class writes, reentrant command/retire, throwing target validation/release, premature success, or escaping rows/class/target/writer/invocation/result DTO. AST proves owner/private-flow boundaries; runtime checks non-escape and all §5 primary-error/terminalize/private-consume branches, including no-class UNKNOWN and post-RETIRED fault primary. |','DR10');
replace('| DR11 | Driver interleavings change owner rows/schema between construction, first read and final join; native/structural/semantic/evidence order and unknown-COMMIT schedules remain exact on both applicable drivers. No credit from failed same-process mixed-writer exclusion or synthetic mock indices. |',
 '| DR11 | AST freezes Node ACTIVE-R versus Better completed-phase paths; runtime rejects Better/cross-phase factory/role/raw substitutions before binding/dispatch at provable gates, with source-mutant evidence for first-origin limits. Also execute both-driver interleavings, final join and unknown-COMMIT schedules; no mixed-writer/mock-index credit. |','DR11');
replace('| DR12 | Inject each acquisition/teardown failure: invalidation precedes end/close, rollback only if required, never read-session COMMIT/retry; terminal temporal one-shot behavior and U13 final-file ordering remain. Test absence/foreign/corrupt/unknown outcomes without collapsing them. |',
 '| DR12 | AST fixes acquisition/teardown and temporal order; runtime injects every failure: invalidate before end/close, conditional one ROLLBACK, never read-session COMMIT/retry. U13 joint-provider evidence covers only Jdb; its B1/A file conjunct F belongs to the outer coordinator, runs only after fully successful Jdb teardown, and never enters the database provider. Keep absence/foreign/corrupt/unknown distinct. |','DR12');
replace('the reviewed new tuple, append the next sequential',
 'the final r2 material tuple as defined in §8.2, append the next sequential','P1-3-event');
replace('It would preserve Decisions #57–#58/#62, the actual surviving accepted parent\npackets, all frozen Stage1–4 contracts, all material F01–F18 gates and full-literal\nrequirements.',
 'It would preserve #57\'s dependency/generation order, #58/#62\'s goal/review\nmechanics, non-conflicting surviving parent contracts, and all material\nF01–F18/full-literal gates. The exact prospective exceptions are §8.1; conflicting\nlegacy source has the mandatory replacement and predecessor-rerun duty in §6.1.','P1-2-P1-3-preservation');
replace('[A] Freeze r1 and the index before invocation. Use one native `claude-opus-5`',
 '[V] r1 and its index were frozen before the sole invocation of native `claude-opus-5`','review-completed');
replace('high-effort reviewer with Read/Glob/Grep only; no Bash/write/subagent/MCP/fallback.\nPin exact CLI/model, input, raw output and final result. Verify branch, HEAD,\nindex, runtime and frozen context before/after.',
 'at high effort, with Read/Glob/Grep only and no Bash/write/subagent/MCP/fallback.\nCLI/model, input, raw output and final result are preserved. Branch, HEAD,\nindex, all 345 runtime files and 27 context pins matched before/after. The result\nreports auxiliary Claude CLI Haiku usage (18 output tokens), not a second\nrequested substantive review; the initialized reviewer and verdict are Opus.','review-facts');
replace('[U] Independent review is pending. No claim of zero findings or implementation\ncompletion is made. The product goal was last observed BLOCKED; this authorized\npreparation proceeds in-turn without claiming the unavailable resume operation.',
 '[V] The sole r1 review ended 2026-09-16 at 15:41:13 UTC, session\n`e592af48-fced-4656-bca3-7315b9e5ba6a`, REQUEST CHANGES P0:0/P1:3/P2:5/P3:6.\nThe raw/result and local 14-finding disposition are preserved under\n`docs/reviews/internal-alpha/stage-05-d0-replacement-*20260916*`. Its coverage\nlimits remain: partial C3/native/order/physical inputs, truncated index, no\nfalsified/spec read and no independent hash execution by the reviewer. The main\nagent verified pinned bytes; that is not independent reviewer hash verification.\n[U] r2 has not been externally re-reviewed. No zero-finding or implementation\ncompletion claim. Product goal remains last-observed BLOCKED; authorized\npreparation did not invoke an unavailable resume operation.','review-ending');
const derivation=`
### 3.1 Derivation disclosure, not stale-draft acceptance

[V] r1 reused/paraphrased the excluded undated draft's proposed topology,
including its S01–S12 organization and construction/forwarding prose. Calling
those mechanisms simply NEW without this derivation was incomplete. r2 retains
the design ancestry openly. The stale file remains unedited and unaccepted;
neither its suggestions nor a similar byte count grants authority. The stale
file is 33302 bytes versus the missing accepted file's cited 33307 bytes; a
five-byte difference proves neither content nor semantic equivalence.

| New proposed row | Stale diagnostic ancestry only | Surviving accepted constraint / new proposal boundary |
|---|---|---|
| RD01 | S01 | SO02/SO05 static-dispatch direction; new §8.1 authority delta |
| RD02 | S02 | B0 B07/B08 and native §4 fixed direct raw/non-retention |
| RD03 | S03 | accepted stage-order §7 zero-argument mint; exact cardinality held |
| RD04 | S04 | A0 §5 bind validation, B0 §4 and native §4 statement ownership |
| RD05 | S05 | B0 §4 role association; explicit atomic private record commit proposal |
| RD06 | S06 | SO02 execution direction plus new wrapper/dispatch proposal and §8.1 |
| RD07 | S07 | A0 §5/B0 §4 genuine bound ACTIVE records; per-method check proposal |
| RD08 | S08 | SO02 one-way edge, C3 ownership; exact F18 coordinate remains held |
| RD09 | S09 | A0 §7/B0 §7 first-association source limits; caller limit is an explicit design assumption to test, not recovered D0 text |
| RD10 | S10 | surviving frame/A0/B0 semantics except enumerated §8.1 deltas |
| RD11 | S11 | SO05 mandatory AST AND runtime; DR rows newly specified, old rows unavailable |
| RD12 | S12 | #57/#58/#62 timing/evidence rules, with §8.1 exceptions and no routine reapproval |

[A] Reachability rationale: configured must execute R-owned fixed statements,
but cannot receive raw, statements or an injected callback/registrar. A direct
fixed static edge is the proposed minimal remaining connection between these
owners, consistent with SO02. Rejected alternatives are explicit: second raw
opener violates sole ingress; a statement capsule transfers owner authority;
runtime callback/registrar adds forbidden injection; R-minted configured role
changes mint ownership; no edge leaves no executable statement path. These are
newly presented reasons, not claimed quotations from the missing accepted D0.

[V] r1 dropped the stale rejected-alternative/reachability explanation, exact
supersession ledger and specific phase-substitution test. Those omissions were
not justified; r2 repairs them in this section, §8.1 and DR11. Stale acceptance
language and old continuation timing are deliberately not adopted: current #62
and corrected #57/#58 govern. DR11/12 add integration categories rather than
pretending to recover the stale/accepted row numbering. Source coordinate
selection remains held instead of copying stale “R API” as an accepted path.

### 3.2 Stage0 exit conjuncts and residual historical risk

[V] The surviving execution plan lines 541–545 records the following exit
conjunction. This inventory distinguishes extant historical assertions from
recovered raw test/review records; no gate was rerun in this documentation task.

| Conjunct | Surviving record | Current evidence limit |
|---|---|---|
| Tool owner 6/6 | [V] Decision #56 lines 5927–5932 records results and source gate | [U] not a fresh run or recovery of the assembled receipt |
| codec owner 19/19 | [V] Decision #52 at 5466 and execution plan 541 record it | [U] old review/run bytes not re-established here |
| S0-08 11/11 | [V] Decision #56 lines 5998–6001 gives historical dual-driver result and hashes | [U] no re-executed historical run |
| S0-09 mainline 160/160 + adjacents | [V] Decision #56 lines 6002–6011 records exact hashes/counts/review dispositions | [U] historical raw run/review not recovered here |
| selected Node host/Linux Gate-2 | [V] Decision #56 lines 5941–5951 and local commit claim in plan 539 survive | [U] the cited step-7 receipt file is ALSO absent in this worktree; no fresh Linux claim |
| applicable current-byte Opus/Fable results | [V] historical result assertions survive in #56 | [U] assertions are not the missing complete bound review set; this task does not reconstruct it |
| D0 receipt and assembled Stage0 completion receipt | [U] only cited identities, originals absent | [U] exit conjunction cannot currently be independently verified |

[R] Therefore “Stage0 COMPLETE” in historical #57/plan and the Stage1
prerequisite remains a recorded historical status, NOT a currently verified
assembled evidence conjunction. It is neither silently erased nor inherited as
a fresh PASS. Surviving individual decision assertions must not be erased merely
because the assembled receipt is absent. Fresh gates at their owning future
boundary can establish new evidence only, not restore the old run.

[U] Residual risk: Stages1–4 may have been shaped by lost S01–S12 text; present
hashes/tests cannot prove equivalence with that missing design. Accepting this
replacement accepts that bounded historical uncertainty for prospective Stage5
topology preparation, not a blanket security waiver or automatic Stage6 release.
Every implicated predecessor contract must be inventoried and, if changed,
superseded/rerun in the full Stage5 generation before descendant credit.
`;
replace('## 4. New recommended topology tuple',derivation+'\n## 4. New recommended topology tuple','derivation-and-stage0');
const conflicts=`
### 6.1 Preserved-runtime conflicts and mandatory fresh replacement

[V] The 345 frozen paths include retained legacy implementations, not 345 claims
that every source already implements corrected Stage5. The following spot
inventory reproduces the review's concrete conflicts (paths under
\`skeleton/runtime/src/platform/\`); the full F18/consumer census remains mandatory.

| Existing bytes | Conflict and prospective disposition |
|---|---|
| production assembly \`registry-admin-policy-v12-production-assembly.ts\`:82 | [V] empty classifier factory interface; [A] replace with the complete R-declared contract, never keep a placeholder/alias |
| same file :189,689–703,747–748,882–886 | [V] shared module-private configured maps, R-module configured role mint and foreign-map comparison; [A] supersede with configured-owned actual role mint and R-only association; no dual old/new provenance path |
| \`registry-admin-policy-v12-agent-create-sqlite.ts\`:1153–1168 | [V] classifier open adopts native connection, begins and prepares; [A] replace that independent ACTIVE classifier acquisition with the single joint-session/fixed-owner construction path |
| \`registry-admin-policy-v12-policy-grants-sqlite.ts\`:1701–1718 | [V] same private classifier-connection/BEGIN pattern; [A] same mandatory replacement |
| \`registry-admin-policy-v12-production-runtime.ts\`:821–876 | [V] separate Registry/Session/Asset/Configuration classifier openers; [A] classify and replace/remove incompatible wiring at the #57-assigned owning Stage, never retain it as a reachable alternate or implement a Stage6 production opener in Stage5 |
| configured/joint/temporal future sibling paths in accepted physical packet | [V] not present as those implemented sources; [U] F18/source annex must supply complete new files; similarly named existing temporal carriers are not aliases |

[A] Material acceptance commits Stage5 to eliminating these conflicting paths
from its selected execution graph, with one complete retain/change/delete and
consumer/import ledger. It does not apply their postimages now. All seven R
SQLite providers, assembly, publication contribution, full API extensions and
cross-owner consumers remain the complete generation, not these spot fixes.
Unchanged Stage1/2/4 contracts stay frozen; a changed contract or published file
must have exact explicit supersession and all affected predecessor gates rerun
under #57 SO03 before descendants. Whether a source is legacy retained or a
selected previous-stage output must be recorded individually; the review's
collective “Stage1/2/4 bytes” wording does not make every legacy path a newly
implemented Stage4 feature. No compatibility adapter, dual opener or rollback to
an old digest is permitted. Filesystem production wiring remains Stage6.
`;
replace('## 7. New RED/source proof obligations — not recovered historical gates',conflicts+'\n## 7. New RED/source proof obligations — not recovered historical gates','runtime-conflicts');
const supersession=`
### 8.1 Exact prospective material exceptions — not selected by preparation

[A] Boss's eventual selection must include ALL of the following as one bounded
replacement choice. Until then the current accepted documents are not changed:

| Surviving parent text | Proposed narrow future supersession |
|---|---|
| frame \`948e...\` §7 C09.1, §8 configured→R import list/sole-importer statements | add the complete method-specific R-owned static-dispatch value family; exact F18 file/import vector still held |
| frame §7 “only permitted” two forwarding cuts; §§8/9/10 runtime/source RED references to only those cuts | preserve the pair→target-acceptor and four writer→target cuts, AND allow exactly the configured-role-method→fixed-R-dispatch family; no generic callback/registrar |
| frame §8 “R never calls back into a configured source identity” and seam-delta prose | no reverse static import, including type-only; narrowly recognize B0's one captured configured-opener runtime call and the new fixed method forwarding, not configured code injection |
| A0 §6 and B0 §6 configured→R seam lists and per-value sole-importer rule | add that same dispatch family; preserve bridge/pair delivery, first association limits, B01–B09 including F08 index 1, and whole-vector F18 atomicity |
| #57 retained D0 S01–S12 and accepted SO02/SO05, §7 Stage5 row and §8 old D0-RED references; matching execution/remaining-plan references | prospectively replace the unavailable original D0 topology/RED dependency with final RD01–RD12/DR01–DR12, with AST AND executed runtime evidence for every category; preserve #57's actual stage order and three complete R generations |
| #57 historical Stage0 COMPLETE and Stage1 prerequisite relying on the old receipt | retain as historical reported status; annotate current aggregate verification as [U] using §3.2, not a fresh historical PASS and not blanket rejection of surviving individual records |
| frozen retained runtime sites in §6.1 | commit to complete later same-generation replacement/supersession and affected predecessor reruns; no immediate source change and no new F18 coordinate choice |

[A] These are affirmative material exceptions to conflicting text, not a claim
that all parent words remain unchanged. The next decision would append this
ledger and link exact final identities; historical accepted files remain intact.
The stale undated D0 itself is NEVER accepted, renamed into authority or edited.
No other frame state, class ownership, terminal/error rule, A0 binding or B0
factory ownership is superseded. C3's exact main-seven identity/order and role
meanings persist; any required API/file/import extension still belongs to the
complete Stage5 C3/F18 literal supersession, never this topology subset.

### 8.2 Material acceptance event and exact final-byte binding

[A] After this local disposition, present the FINAL r2 identity (full SHA-256,
LF and bytes) together with r1's review identity and the disposition to Boss.
Boss must explicitly accept this new prospective replacement and §8.1's material
exceptions, §6.1's replacement duty and §3.2's historical uncertainty. A clear
affirmative reply to that identified proposal binds those final bytes; Boss need
not manually copy a digest. Silence, the earlier preparation permission, a
review PASS, or ordinary #62 delegated byte administration is NOT that selection.
#62 does not select these material exceptions; its no-routine-digest-copy and
one-review rules continue to apply. No second review is requested to manufacture
a PASS: r2 remains locally repaired after one r1 REQUEST CHANGES review.

[A] Only after that event may the next decision record the final packet,
review/disposition and exact user selection, update the prospective live
dependencies, and continue the full Stage5 declaration/literal preparation.
This is NOT the separate full-generation F01–F18 material selection or source
implementation. Any byte change before acceptance gets a new final identity
and disposition; any new uncertain material content still goes to Boss.
`;
replace('## 9. Single-review protocol and adversarial questions',supersession+'\n## 9. Single-review protocol and adversarial questions','narrow-supersession-event');
const result=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+r2+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});
assert.equal(result.status,0,result.stdout+result.stderr);
const b=readFileSync(r2);console.log(JSON.stringify({path:r2,sha256:sha(b),lf:b.filter(x=>x===10).length,bytes:b.length,changes}));
