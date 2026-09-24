// Pure fragment checks only: no native snapshot, recipient auth, or Stage5 gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {
  canonicalToolManifestV2,
  canonicalSkillVersionV2,
} from '../../skeleton/runtime/src/platform/registry-agent-assets-v2.ts';
import {draftToolSummary, draftSkillSummary} from './.stage-05-cfg-summary-candidate-20260918.ts';

const tool = canonicalToolManifestV2({name: 'custom_tool', label: 'Custom Tool',
  description: 'Retained tool', parameters: {type: 'object', properties: {}},
  run: {read: {path: 'README.md'}}});
const skill = (paths: string[], allowed = '') => canonicalSkillVersionV2([
  {path: 'SKILL.md', mode: 0o444, content: new TextEncoder().encode(
    `---\nname: helper\ndescription: Helper skill\n${allowed ? `allowed-tools: ${allowed}\n` : ''}---\nPrivate body\n`)},
  ...paths.map(path => ({path, mode: 0o444 as const,
    content: new TextEncoder().encode('private file content')})),
]);
const cfgPath = 'skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts';
const source = readFileSync(cfgPath, 'utf8');
assert.equal(createHash('sha256').update(source).digest('hex'),
  'c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6');
const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const parsed = ts.createSourceFile(cfgPath, source, ts.ScriptTarget.Latest, true);
const definitions = parsed.statements.filter(n => ts.isFunctionDeclaration(n) && n.name?.text === 'skillDirectoryCount');
assert.equal(definitions.length, 1);
const js = ts.transpileModule(definitions[0].getText(parsed), {
  compilerOptions: {target: ts.ScriptTarget.ES2022},
}).outputText;
// Execute only this pinned pure predecessor function; no owner module or SQL.
const predecessorDirectoryCount = new Function(`${js}\nreturn skillDirectoryCount;`)();

test('Tool summary has exactly three immutable fields, not canonical content', () => {
  const summary = draftToolSummary(tool);
  assert.deepEqual(Reflect.ownKeys(summary), ['assetDigest', 'byteSize', 'name']);
  assert.equal(Object.getPrototypeOf(summary), null);
  assert.ok(Object.isFrozen(summary));
  assert.equal(summary.assetDigest, tool.assetDigest);
  assert.equal(summary.byteSize, BigInt(tool.byteSize));
  assert.equal(summary.name, tool.manifest.name);
});

for (const [name, paths, expected] of [
  ['root', [], 1n],
  ['one parent', ['lib/a.txt', 'lib/b.txt'], 2n],
  ['nested and siblings', ['lib/a.txt', 'lib/nested/b.txt', 'assets/c.txt'], 4n],
  ['case-distinct parents', ['A/a.txt', 'a/b.txt'], 3n],
] as const) {
  test(`Skill summary preserves pinned directory algorithm: ${name}`, () => {
    const asset = skill([...paths], 'read custom_tool');
    const summary = draftSkillSummary(asset);
    assert.deepEqual(Reflect.ownKeys(summary),
      ['assetDigest', 'byteSize', 'fileCount', 'directoryCount', 'name', 'allowedTools']);
    assert.equal(Object.getPrototypeOf(summary), null);
    assert.ok(Object.isFrozen(summary));
    assert.equal(summary.directoryCount, expected);
    assert.equal(summary.directoryCount, predecessorDirectoryCount(asset.files.map(f => f.filePath)));
    assert.equal(summary.assetDigest, asset.assetDigest);
    assert.equal(summary.byteSize, BigInt(asset.byteSize));
    assert.equal(summary.fileCount, BigInt(asset.fileCount));
    assert.equal(summary.name, asset.name);
    assert.deepEqual(summary.allowedTools, asset.allowedTools);
    assert.notEqual(summary.allowedTools, asset.allowedTools);
    assert.ok(Object.isFrozen(summary.allowedTools));
    assert.throws(() => Array.prototype.push.call(summary.allowedTools, 'extra'), TypeError);
    assert.equal(Object.hasOwn(summary, 'files'), false);
    assert.equal(Object.hasOwn(summary, 'content'), false);
  });
}

test('absent allowed-Tools remains an owned immutable empty sequence', () => {
  const asset = skill([]);
  const summary = draftSkillSummary(asset);
  assert.deepEqual(summary.allowedTools, []);
  assert.notEqual(summary.allowedTools, asset.allowedTools);
  assert.ok(Object.isFrozen(summary.allowedTools));
});

for (const [name, summarise, genuine] of [
  ['Tool', draftToolSummary, tool], ['Skill', draftSkillSummary, skill([])],
] as const) {
  test(`${name} fragment rejects forged/accessor/proxy tokens without reading them`, () => {
    let reads = 0;
    const forged = Object.defineProperty({}, 'assetDigest', {get() { reads++; throw new Error('getter'); }});
    const proxy = new Proxy(genuine, {get() { reads++; throw new Error('trap'); }});
    for (const value of [null, {}, forged, proxy, {...genuine}]) {
      assert.throws(() => summarise(value), error => error.code === 'INVALID_ASSET_TOKEN');
    }
    assert.equal(reads, 0);
  });
}

test('opposite asset kind is not accepted by a fixed summary operation', () => {
  assert.throws(() => draftToolSummary(skill([])), e => e.code === 'INVALID_ASSET_TOKEN');
  assert.throws(() => draftSkillSummary(tool), e => e.code === 'INVALID_ASSET_TOKEN');
});
