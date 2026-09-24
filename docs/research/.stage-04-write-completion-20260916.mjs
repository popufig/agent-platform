// Writes receipt and next handoff only after exact formal gates are verified.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const evidencePath='docs/reviews/internal-alpha/stage-04-formal-completion-evidence-20260916.json';
const evidence=JSON.parse(readFileSync(evidencePath));
assert.equal(evidence.status,'FORMAL STAGE-4 POSTIMAGE GATES PASS; RECEIPT/PLAN/HANDOFF STILL REQUIRED');
const index=JSON.parse(readFileSync(evidence.indexPath));
const aggregate=JSON.parse(readFileSync('docs/research/stage-04-formal-aggregate-green-20260916-r2.json'));
assert.match(aggregate.stdout,/# tests 3156\n/);assert.match(aggregate.stdout,/# pass 3156\n/);assert.match(aggregate.stdout,/# fail 0\n/);
const receiptPath='docs/reviews/internal-alpha/execution-stage-04-completion-20260916.md';
const handoffPath='docs/handoffs/stage-04-to-stage-05-20260916.md';
assert.equal(existsSync(receiptPath),false);assert.equal(existsSync(handoffPath),false);
const receipt=`# Corrected Stage 4 completion receipt — physical parents and ACTIVE positions

## Completion decision

[V] COMPLETE for corrected Stage4's selected physical-owner/API generation under
Decisions #57–#58 and #59–#67. This is not completion of Stages5–16, O12, external
lifecycle/restore/GC behavior, the global classifier or production publication.
The original goal 01a062c5-41af-7450-9d72-399d28075ad8 remains ACTIVE.

[V] Branch ${evidence.branch}; HEAD ${evidence.head}; unchanged Git index SHA-256
${evidence.indexSha256}. No reset, clean, staging or commit was performed.
Existing baseline preimages are preserved in exact application receipts.

## Literal selection and sole review

[V] Final annex: ${index.annex.path}; SHA-256 ${index.annex.sha256}
(${index.annex.lf} LF / ${index.annex.bytes} bytes). Index:
${evidence.indexPath}, SHA-256 ${evidence.indexFileSha256}.
It records every literal source/test/configuration/tooling postimage, all 345
candidate file hashes and the obsolete carrier deletion. Repository runtime
equals that complete candidate byte-for-byte; there is no alias/re-export.

[V] The sole native claude-opus-5/high review used the preserved r1 annex
c9675c1a46563d916fa7fe369c4db8f5e3c9a760a7b223a38ab0bdc6daf70285,
session 941a7832-885a-461e-a4c6-417da1c0ab0a. REQUEST CHANGES contained eighteen
ordinary findings (P0:0/P1:2/P2:7/P3:9) with partial read coverage disclosed.
All are locally dispositioned; no Fable, second review or externally re-reviewed
PASS is claimed. Decision #62 authorizes the recorded routine final-byte selection.
Disposition: ${evidence.disposition.path}, SHA-256 ${evidence.disposition.sha256}.

## Formal test-first execution and exact gates

[V] Applied 88 literal test/support postimages first, preserving production
preimages. Formal RED then ran all 28 standalone cases: 28 intended assertions,
zero unexpected errors, loader errors, skip, todo or cancellation. This is
SOURCE-ABSENCE/SOURCE-CONTRACT RED, NOT BEHAVIORAL CREDIT. Separately preserved
real-parent behavioral REDs remain their own evidence, including the dual-driver
backdated recovery-observation counterexample and its six-case correction.

[V] Applied the exact 25 source and three configuration postimages plus the old
carrier deletion only after verified RED. Smallest GREEN passes 36/36. Final
repository aggregate passes 3156/3156 in all 74 standing files, with zero skip,
todo or cancellation. The seven-entry repository audit passes both configured
TypeScript projects, byte-identical manifest regeneration, independent source/
AST exhaustiveness, dual-driver physical inventory/DML preparation, retained
Stage1/2 (225/225), and retained Stage3 (115/115) selections. This is not whole-tree
typechecking: the pre-existing 49 excluded paths remain excluded.

[V] Eighteen complete-current-byte isolated receipts are additionally verified
against the identical repository generation. Sixteen private selections pass
230/230: 192 real-parent and 38 exact scalar/declaration cases. These are not
duplicated aggregate credit. Manifest: 1823 positions, 656 physical objects plus
four metadata objects, 87 tables, 261 prepared DML programs per driver.
Source classification covers 326 TS/TSX paths, 44 selected owners, 282 reasoned
exclusions, with omission/addition controls; direct-import membership is AST-derived.
The complete-layout install/reopen/FK measurement is included in the aggregate,
not a production throughput or SLO result. Git and all eight repair-path diff
checks pass. Exact timings, commands, results and hashes are retained in receipts.

[V] Formal evidence: ${evidencePath}, SHA-256 ${sha(readFileSync(evidencePath))}.
It binds the application preimages, formal RED, all formal GREEN/audit results,
all current-byte isolated evidence, full runtime pins and observed Git status.

## Implemented boundary and adversarial disposition

[V] Dedicated Session startup/retirement and recovery parents remain ordinary
Session authority, never Fleet claim impersonation. Exact source retention,
current owner/lease/epoch/configuration, proof/pointer, nullable tuple, historical
identity and transaction closure constraints are frozen with B1/B2/B3 fixed APIs,
one temporal carrier and the exhaustive ACTIVE physical manifest. Local fragments
do not become a global publisher. No compatibility, migration, fallback, fixture
parent, predecessor digest, second opener or partial publisher was added.

[V] Local review attacked five likely failure points: observation chronology;
generic SQL boundary oracle escapes; forged/replayed carrier and failed frame
opening; omitted owner/import/manifest inputs; standing-command/worker-path drift.
The intended negatives, repaired positives, real-parent adjacent and final full
gates pass. The full finding-by-finding reasoning remains in the disposition.

[V] Qualifications carried forward: observations/effects are synthetic SQL facts,
not authenticated external effects. WARM optimization is omitted under #31, not
removed from the shared label/edge set. Frozen R permits ACTIVE statuses only;
extensions require new negative gates. Current-C tests use real R publication
with a disclosed private-clock rewind, not a 30-day monotonic authenticated session.
Scalar projections do not prove physical NOT NULL/STRICT or maximum-history
reachability. Ordinary OPEN purposes retain their exact matrix; no global
OPEN-implies-no-Admin rule was invented.

[R] Historical same-process mixed-native SQLite writers failed two of four
exclusion cases; cross-process four-pair PASS does not repair that failure.
Configured writers remain node:sqlite, and read-only startup Better snapshots
close before activation. No future mixed-writer composition is authorized by
these results. Two historical intermittent setup failures remain causally
unexplained, retained with diagnostics; no retry or weakened guard hides them.

[R] First formal repository aggregate also failed three normal setup/progression
steps (3153/3156) on these exact bytes. Its receipt and the read-only diagnostic
750/750 are retained in formal completion evidence. A fresh uninstrumented full
aggregate subsequently passed; that PASS is not a causal explanation or repair.
No automatic retries, lease changes or guard relaxations were used. This remains
an explicitly disclosed test reproducibility limitation, not external-effect credit.

## Next handoff

[V] ${handoffPath} freezes this receipt and the exact predecessor generation for
Stage5. Live plans are updated before advancing. Same goal, no ordinary stage
transition pause; genuinely new material choices and external authority remain gated.
`;
function add(path,s){const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stderr);}
add(receiptPath,receipt);
const receiptSha=sha(readFileSync(receiptPath));
const handoff=`# Corrected Stage4 → Stage5 handoff

[V] Stage4 is COMPLETE for the physical-owner/API scope. Receipt:
${receiptPath}, SHA-256 ${receiptSha}.
The original goal 01a062c5-41af-7450-9d72-399d28075ad8 remains ACTIVE.
Branch ${evidence.branch}; HEAD ${evidence.head}; index SHA-256
${evidence.indexSha256}. No ordinary transition pause is required.

## Frozen predecessor generation

[V] Complete 345-file runtime inventory and every source/test/configuration
postimage are indexed at ${evidence.indexPath}, SHA-256
${evidence.indexFileSha256}. Exact annex SHA-256 ${index.annex.sha256}.
Formal completion evidence ${evidencePath} has SHA-256
${sha(readFileSync(evidencePath))}. Repository bytes must match these pins before
Stage5 drafting receives predecessor credit. Stage1–3 retained checks pass in the
same generation, including the accepted C and A-local corrections; do not consume
an older original Stage3 receipt as though its later corrections did not exist.

[V] Formal RED: 28 intended assertions, no unexpected/loader failure. Smallest
GREEN 36/36; repository aggregate 3156/3156, 74 files; all seven audit gates PASS,
retained Stage1/2 225 and Stage3 115. Current-byte private evidence 230/230.
The one Opus review, ordinary local repairs, partial read coverage and every
qualification are recorded in the receipt; there was no second-model vote.

## Next dependency-ordered work

[U] Begin Stage5's complete joint-provider/global-classifier seam by resolving
F01–F18 owner-contract rows against these frozen Stage1–4 sources. Freeze C3 §5.2,
R final-join surface, F18 vector, F15 referral/evidence arity and exact PI-A-R;
render the complete R extension/contribution/assembly/seven-provider generation
and its exact AST/runtime tests before its applicable single Claude review.
Disposition ordinary findings, record final literals under Decision #62, then
prove all twelve D0 intended RED gates before the smallest configured GREEN.
No routine SHA-copy reply is needed; a genuinely new material design fork or
required external authority still stops implementation at that boundary.

[V] Stage4's physical output is not a configured provider, global classifier,
publisher, production opener, product route, O12 closure or external lifecycle
operation. No second configured-role zero-argument mint, second PI-A-R raw-taking
inner, generic dispatcher, compatibility or Stage6 root/shared publication may
be smuggled into Stage5. Stage8/9 behavior stays deferred to its own stage.

[V] Carry forward the exact synthetic-observation, WARM omission, ACTIVE-only R,
configured-project typecheck, private-clock and mixed-writer limitations in the
receipt. The failed same-process mixed-driver counterexample is not erased by
cross-process PASS. Stage5 must preserve a single configured writer driver and
sequential read-only startup handoff; changed composition needs new evidence.

[U] Stage5 has not been implemented or reviewed by this handoff. Advance only
after the Stage4 completion receipt and all live plan updates are written.
`;
add(handoffPath,handoff);
console.log(JSON.stringify({receiptPath,receiptSha256:receiptSha,handoffPath,handoffSha256:sha(readFileSync(handoffPath))}));
