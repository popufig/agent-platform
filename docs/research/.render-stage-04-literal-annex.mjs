import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const repositoryRoot = resolve(process.cwd());
const stagingRoot = "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full";
const outputPath = resolve(
  repositoryRoot,
  "docs/research/stage-04-package-b-source-and-test-literal-annex-20260905.md",
);

const testPhasePaths = [
  "package.json",
  "tsconfig.json",
  "tsconfig.stages-03-04.json",
  "src/stage-04-intended-red.test.ts",
  "src/stage-04-owner-boundary.test.ts",
  "src/platform/session-source-parents-v12-cross-driver.test.ts",
  "src/platform/session-genesis-v12.test.ts",
  "src/platform/assertion-consumption-v12-cross-driver.test.ts",
  "src/platform/session-transcript-action-v12.test.ts",
  "src/platform/session-transcript-action-v12-cross-driver.test.ts",
  "src/platform/final-v12-unknown-commit-temporal-carrier.test.ts",
  "src/platform/final-v12-active-position-manifest.test.ts",
];

const sourcePhasePaths = [
  "src/platform/session-mutation-v12-schema.ts",
  "src/platform/session-interaction-event-v12-schema.ts",
  "src/platform/session-tree-navigation-v12-schema.ts",
  "src/platform/session-genesis-v12.ts",
  "src/platform/assertion-consumption-v12.ts",
  "src/platform/session-transcript-action-v12-schema.ts",
  "src/platform/session-transcript-action-v12-codec.ts",
  "src/platform/session-transcript-action-v12-operations.ts",
  "src/platform/session-effect-outbox-v12-operations.ts",
  "src/platform/session-runtime-producer-v12-bridge.ts",
  "src/platform/final-v12-unknown-commit-temporal-carrier.ts",
  "src/platform/final-v12-active-position-manifest.ts",
];

const authorityPaths = [
  "docs/core-principles.md",
  "docs/decisions.md",
  "docs/research/stage-01-r-schema-api-literal-postimage-20260903.md",
  "docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md",
  "docs/handoffs/stage-01-to-stage-02-20260903.md",
  "docs/research/stage-02-operations-configuration-assets-literal-postimage-20260903.md",
  "docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md",
  "docs/handoffs/stage-02-to-stage-03-20260904.md",
  "docs/research/stage-03-material-choice-packet-20260904.md",
  "docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md",
  "docs/handoffs/stage-03-to-stage-04-20260904.md",
  "docs/research/stage-04-material-choice-packet-20260904.md",
  "docs/reviews/internal-alpha/stage-04-material-choice-review-20260904.md",
  "docs/reviews/internal-alpha/stage-04-implementation-review-20260905.md",
  "docs/research/stage-04-material-correction-scope-packet-20260905.md",
  "docs/reviews/internal-alpha/stage-04-material-correction-scope-review-20260905.md",
];

function bytesAt(root, path) {
  return readFileSync(resolve(root, path));
}

function facts(bytes) {
  return {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    lines: bytes.toString("utf8").split("\n").length - 1,
    bytes: bytes.byteLength,
  };
}

function language(path) {
  if (path.endsWith(".json")) return "json";
  if (path.endsWith(".ts")) return "typescript";
  return "text";
}

function metricRow(path, phase) {
  const metric = facts(bytesAt(stagingRoot, path));
  return `| \`${path}\` | ${phase} | \`${metric.sha256}\` | ${metric.lines} / ${metric.bytes.toLocaleString("en-US")} |`;
}

function literal(path, ordinal, total) {
  const bytes = bytesAt(stagingRoot, path);
  const metric = facts(bytes);
  const body = bytes.toString("utf8");
  if (!body.endsWith("\n")) throw new Error(`${path} lacks a final LF`);
  if (body.includes("```")) throw new Error(`${path} contains the annex fence token`);
  return [
    `### ${ordinal}/${total} \`${path}\``,
    "",
    `SHA-256 \`${metric.sha256}\`; ${metric.lines} LF / ${metric.bytes.toLocaleString("en-US")} bytes.`,
    "",
    `\`\`\`${language(path)}`,
    body.slice(0, -1),
    "```",
    "",
  ].join("\n");
}

const authorityRows = authorityPaths.map((path) => {
  const metric = facts(bytesAt(repositoryRoot, path));
  return `| \`${path}\` | \`${metric.sha256}\` | ${metric.lines} / ${metric.bytes.toLocaleString("en-US")} |`;
});

const allPaths = [...testPhasePaths, ...sourcePhasePaths];
const metrics = [
  ...testPhasePaths.map((path) => metricRow(path, "TEST-FIRST")),
  ...sourcePhasePaths.map((path) => metricRow(path, "SOURCE-SECOND")),
];

const diagnosticCarrier = "skeleton/runtime/src/platform/registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts";
const diagnosticCarrierMetric = facts(bytesAt(repositoryRoot, diagnosticCarrier));

const header = `# Stage 04 Package-B complete source-and-test literal annex

**Status:** \`[U] WORKING CANDIDATE / NEW TRANSITIVE-PARENT MATERIAL SCOPE GATE / ANNEX REVIEW NOT READY / WHOLE-SHA BOSS CONFIRMATION STILL REQUIRED.\`

## 1. Authority, scope and non-implementation boundary

This annex retains complete file blocks while the semantic and test closure required by accepted Decision
#59 remains under repair. It was rendered from the isolated staging tree
\`${stagingRoot}\`; rendering these fenced bytes gives them **no implementation credit** and changes none of
the repository implementation paths named below.

\`[V]\` The repository branch is \`feat/assistant-ui-agent-messaging\`; repository HEAD and the frozen handoff
commit are both \`0d6c56d9bf17a468300880ee98086d32f1b72a3d\`. The repository worktree is intentionally dirty with
tracked and untracked Stage-1–4 bytes. Application of this annex, if later authorized, uses only path-local
\`apply_patch\` edits; it never resets, cleans, checks out, overwrites unrelated bytes or treats the diagnostic
Stage-4 draft as credited implementation.

The complete review authority snapshot is:

| Authority | SHA-256 | LF / bytes |
|---|---|---:|
${authorityRows.join("\n")}

\`[V]\` The correction packet is exactly
\`7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac\` (312 LF / 20,229 bytes).
Decision #59 is accepted in the decisions postimage above. The immutable Stage-2 receipt erratum remains
exactly the current Asset test SHA-256
\`349ec39543148dcc103324e6bc0e28febc6d82779823de28fcfaae48e3a6945a\` (1,369 LF / 54,917 bytes).

## 2. Exact path disposition and application order

The annex freezes ${allPaths.length} complete file postimages. There are ${testPhasePaths.length} TEST-FIRST
postimages (tests plus their exact package/TypeScript gate wiring) and ${sourcePhasePaths.length} SOURCE-SECOND
postimages. The SOURCE-SECOND phase also removes exactly one superseded diagnostic path:

\`\`\`text
DELETE ${diagnosticCarrier}
PREIMAGE_SHA256 ${diagnosticCarrierMetric.sha256}
PREIMAGE_LF_BYTES ${diagnosticCarrierMetric.lines} / ${diagnosticCarrierMetric.bytes}
NO_ALIAS NO_REEXPORT NO_COMPATIBILITY NO_MIGRATION NO_FALLBACK
\`\`\`

No other path is deleted or renamed. Navigation Result remains Stage 8. Stage 4 adds no production provider,
database opener, port minter, classifier, publisher, root/shared digest, second opener or partial publisher.

After this annex receives its one review and Boss confirms its final whole SHA, implementation order is exact:

1. Apply all TEST-FIRST postimages and no source postimage.
2. Run only \`node --import tsx --test src/stage-04-intended-red.test.ts\` first. Its nine independent static
   families must fail for their own named intended reasons; a missing module import is not this proof.
3. Run the additional isolated negative commands recorded by the tests wherever their current source imports
   are resolvable, retaining every independent failure transcript.
4. Apply all SOURCE-SECOND postimages and delete only the diagnostic carrier path above.
5. Run \`npm run stage-04-material\` and \`npm run typecheck\` as the smallest fresh-only GREEN before any
   adjacent or aggregate gate.

The final Stage-4 completion sequence then reruns both SQLite drivers, exact persistent/TEMP/index inventory,
negative and fault schedules, retained Stage-1/Stage-3 gates, all Stage-2 targeted/aggregate gates including
\`npm run registry-admin-policy-v12-publication-contribution\` at 16/16, adjacent/aggregate suites, typecheck,
diff review and one current-byte \`claude-opus-5\` implementation review. Boss's single-model policy forbids
Fable or a second Claude review.

## 3. Frozen per-file measurements

| Path | Phase | SHA-256 | LF / bytes |
|---|---|---|---:|
${metrics.join("\n")}

The working ACTIVE position manifest below contains 16 groups and 100 positions. The 100-position vector
is not exhaustive and must be replaced before review: every owned export, fixed-port method, schema guard,
constraint, codec and carrier position requires its own verified mapping. Every manifest
source-closure hash is a postimage hash from this annex or a frozen predecessor input; array-valued
inapplicable fields use \`["NOT_APPLICABLE"]\`, scalar-valued inapplicable fields use \`"NOT_APPLICABLE"\`,
and only \`root_sha256\` remains empty for Stage 6.

### Verified new material boundary (2026-09-08)

\`[V]\` Complete frozen PSE/proof/ordinary fragments plus all current candidate owners still lack
\`route_generations\`, \`platform_workspace_manifest_candidates\` and
\`platform_session_lifecycle_reconciliations\`. Both SQLite drivers reject preparation of actual fresh PSE
and version-zero Workspace INSERT statements even with every optional reference NULL. The measured
five-edge gap, zero-DML reproduction and unchanged predecessor hashes are recorded in
[stage-04-transitive-parent-gap-evidence-20260908.md](stage-04-transitive-parent-gap-evidence-20260908.md).
\`[U]\` Decision #59's exact parent cut does not authorize these additional parents or their transitive
closure. Obtain Boss direction for a supplemental material-scope packet before widening this annex.
Do not submit this incomplete annex for its sole review. Existing drafting green is not real-parent closure.

### Open self-review repairs (2026-09-08)

\`[V]\` The current isolated revision rejects Proxy/data-getter inputs, lone-surrogate references,
non-ASCII custom discriminators and shared/resizable byte backing. Seven plan goldens remain unchanged.
The mutation tuple CHECKs now reject partial NULL combinations; deadline regression and terminal-time
rewrites reject, and RUNNING-to-COMMITTING retains a null terminal timestamp.
The entry guards reject appends to sealed attempts and publication-slot conflict replacement before
deletion, including with recursive triggers disabled. Each missing guard has an independent failing
dual-driver control. B1 rejects malformed COMMIT responses and thrown transport errors as unknown,
without returning success or requesting rollback after dispatch. The source-parent inventory test now
imports and byte-compares the frozen R/proof/model schemas instead of defining shortened ancestors;
this structural test alone does not close real-parent row-level composition.
The B3 staging writer now fully steps RAW1 entry projections before either seal, validates every native
field/class and physical interval, reconstructs and byte-compares the whole requested plan, and recomputes
physical entry-content digests. Ten independent injected raw-row faults per driver fail without that check
and pass with it; failed validation creates no seal and advances no sequence. H1 now places the first-plan
header before the root advance, and private entry permits expire even when an entry write throws.
The candidate now reads retained Action/header/all-seal/source RAW1 graphs, reconstructs their anchored
first-attempt and per-attempt plan bytes and physical digests, and returns PENDING same-owner replay with
zero DML. Missing/duplicated/malformed graph parts, source mismatches and Action/plan/physical-id conflicts
reject; original ranges remain unchanged even when later Actions have advanced the mutation counter.
Staging rereads the exact root and full sealed graph before returning success. Suppressed root advance or
missing post-seal header must fail, with the outer transaction rolling back Action/entries/seals/source state.
The AGENT contributor check now derives a byte-sorted unique union from fully reconstructed preceding ACTOR
attempts in the same mutation and eligible round. It reads retained Actions, not queued event membership.
Fresh caller mismatches reject before DML; a retained output's inconsistent union is stored corruption.
Replays use their original sequence boundary, so later persisted steering contributes to later output but
does not retroactively change an earlier output. Independent omission controls fail for both fresh-write
and replay validation on both drivers. These diagnostic checks do not establish the pending real-parent
composition or complete actor-grammar/overflow matrix.
The B1 candidate no longer seals ten caller booleans. It validates complete RAW1 ten-node rows, every
native column and direct request correlation, reconstructs the frozen R request/fact encodings, and seals
a stored-derived result with request identity. The independent result-return port has been removed.
All 1,022 two-graph splices and 1,024 presence masks are checked; paired executor/policy substitutions
must fail even when their internal edges agree. Raw-byte mutation after sealing cannot change the result.
These are semantic/native-fixture tests, not the required real-parent SQL or complete collision proof.

\`[U]\` B1 still needs locked current-authority revalidation, complete foreign-collision resolution,
provider/snapshot-private observation provenance, real-parent dual-driver SQL and complete statement-fault evidence.
B3 still needs eligible cross-owner navigation retry, complete current-owner/PSE/route/claim fencing,
complete normalized source validation and contributor boundary coverage, physical-id ownership,
completed/ACTIVE reopen and allocator/visibility closure.
The first-plan header must retain its anchor, count and digest without duplicating entry/template bytes:
the selected physical preparation section 5.2 explicitly keeps those bytes in the first attempt rows.
The manifest and behavioral RED families remain incomplete. Existing narrow green tests do not close these
requirements or authorize implementation. Finish these ordinary repairs before submitting the one review.

## 4. Complete TEST-FIRST postimages

`;

const testLiterals = testPhasePaths.map((path, index) =>
  literal(path, index + 1, allPaths.length)).join("\n");
const sourceHeader = `## 5. Complete SOURCE-SECOND postimages

These source blocks are not implementation authority until Boss confirms this annex's final whole SHA.

`;
const sourceLiterals = sourcePhasePaths.map((path, index) =>
  literal(path, testPhasePaths.length + index + 1, allPaths.length)).join("\n");
const footer = `## 6. Mechanical extraction and equality rule

For each heading in sections 4–5, the fenced block is the entire target-file postimage with one final LF.
Extraction must append that one LF, then reproduce the path's table SHA-256, LF count and byte count exactly.
Any mismatch in a block, table row, path order, deletion marker or authority snapshot invalidates the whole
annex. No partial application is authorized.

The annex itself must receive exactly one independent, read-only \`claude-opus-5\` review. Ordinary review
repairs are incorporated into a newly rendered annex without a second model pass and recorded in a review
receipt. A repair that changes a Decision-#59 selected path, relation spelling, effect edge, fixed-port
boundary, carrier topology, sixteen-group manifest rule, navigation Result boundary or Stage-2 erratum is a
new material fork and stops for Boss rather than being silently repaired.
`;

const annex = `${header}${testLiterals}${sourceHeader}${sourceLiterals}${footer}`;
writeFileSync(outputPath, annex, "utf8");

for (const [index, path] of allPaths.entries()) {
  const heading = `### ${index + 1}/${allPaths.length} \`${path}\``;
  const headingAt = annex.indexOf(heading);
  if (headingAt < 0) throw new Error(`missing literal heading for ${path}`);
  const fenceAt = annex.indexOf("\n```", headingAt);
  const bodyAt = annex.indexOf("\n", fenceAt + 4) + 1;
  const closeAt = annex.indexOf("\n```\n", bodyAt);
  if (fenceAt < 0 || bodyAt <= 0 || closeAt < 0) throw new Error(`broken literal fence for ${path}`);
  const extracted = Buffer.from(`${annex.slice(bodyAt, closeAt)}\n`, "utf8");
  const expected = bytesAt(stagingRoot, path);
  if (!extracted.equals(expected)) throw new Error(`literal extraction differs for ${path}`);
  const expectedFacts = facts(expected);
  const extractedFacts = facts(extracted);
  if (JSON.stringify(expectedFacts) !== JSON.stringify(extractedFacts)) {
    throw new Error(`literal metrics differ for ${path}`);
  }
}
