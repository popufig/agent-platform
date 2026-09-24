// Deterministic isolated source assembly; NEVER writes a runtime file.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts';
const source = readFileSync(path, 'utf8'), ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
const names = ['B3ActionTranscriptErrorV12', 'B3ActionIdentityV12', 'ENTRY_DOMAIN', 'ENTRY_COLUMNS', 'ACTION_COLUMNS',
  'FIRST_PLAN_COLUMNS', 'ATTEMPT_COLUMNS', 'DecodedRow', 'typedArrayPrototype', 'rawBufferGetter', 'rawOffsetGetter',
  'rawLengthGetter', 'rawResizableGetter', 'fail', 'u64', 'frame', 'text', 'materialize', 'digestEntry', 'rawBytes',
  'exactRawRecord', 'decodeRawRow', 'decodeRawRows', 'exactScope', 'positiveExactInteger', 'exactStoredBytes',
  'authorityTime', 'exactAction', 'reconstructEntryRows', 'validateActionShape', 'validateDerivedBodyFields'];
const pieces = names.map(name => {
  const nodes = ast.statements.filter(n => n.name?.text === name ||
    (ts.isVariableStatement(n) && n.declarationList.declarations.some(d => d.name.getText(ast) === name)));
  assert.equal(nodes.length, 1, name);
  let text = nodes[0].getText(ast).replace(/^export /, '');
  if (name === 'reconstructEntryRows') {
    for (const [old, replacement] of [
      ['statements: B3ActionTranscriptFixedStatementsV12,', 'rows: unknown,'],
      ['firstSequence: number,', 'firstSequence: bigint,'],
      ['  const rows = statements.readAttemptEntryRows(action.actionId, ownerMutationId);\n', ''],
      ['BigInt(firstSequence + index)', 'firstSequence + BigInt(index)'],
    ]) { assert.equal(text.split(old).length, 2, old); text = text.replace(old, replacement); }
  }
  return text;
});
const preface = `// Research-only B3 historical raw-plan unit. Frozen operations helpers are
// mechanically retained here, not a new production owner or a second codec.
// The four enumerated adaptations remove the query callback and retain bigint
// sequence arithmetic; the new body is isolated from current-owner staging.
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import { canonicalEntryPlanV12, entryPlanDigestBytesV12,
  type CanonicalEntryPlanV12, type EntryPlanItemInputV12, type EntryPlanReferenceV12
} from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
export {};
\n`;
const output = preface + pieces.join('\n\n') + '\n\n' + readFileSync('docs/research/.stage-05-historical-action-body-20260920.txt', 'utf8');
const target = 'docs/research/.stage-05-historical-action-literal-draft-20260920.ts';
if (process.argv.includes('--check')) { assert.equal(readFileSync(target, 'utf8'), output); console.log('PASS exact helper extraction and four adaptations'); }
else { assert.equal(existsSync(target), false); execFileSync('apply_patch', ['*** Begin Patch\n*** Add File: ' + target + '\n' + output.trimEnd().split('\n').map(s => '+' + s).join('\n') + '\n*** End Patch']); }
