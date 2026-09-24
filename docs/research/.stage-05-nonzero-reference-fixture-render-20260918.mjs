// Reproducible research-only copies of complete frozen real-parent helpers.
// --write uses apply_patch and refuses existing output. Default verifies replay.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const root = 'skeleton/runtime/src/platform/';
const sha = s => createHash('sha256').update(s).digest('hex');
const read = (p, pin) => {const s=readFileSync(root+p,'utf8'); assert.equal(sha(s),pin,p);return s;};
let context = read('session-genesis-v12-real-parent-test-support.ts', '2d735e5c171abddfcea850dc29b883148bcb2b10807a45c89eee9d0b95a50a63');
let session = read('session-authority-v12-real-session-test-support.ts', 'c94a267bac6f26d1d687d1cc6849ce11f84c167c17bba2a874eb982339017722');
const assetTest = read('registry-agent-assets-v12-operations.test.ts', '349ec39543148dcc103324e6bc0e28febc6d82779823de28fcfaae48e3a6945a');
function once(source, old, replacement) {
  assert.equal(source.split(old).length,2,old.slice(0,80));return source.replace(old,replacement);
}
// Relocate in one regex pass; two successive relative-prefix passes would
// wrongly rewrite the newly generated ../../ imports a second time.
const relocate = source => source.replace(/from "(\.\.?\/[^"]+|better-sqlite3)"/gu, (_all,p) => {
  if(p==='better-sqlite3')return 'from "../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js"';
  return `from "../../skeleton/runtime/src/${p.startsWith('../') ? p.slice(3) : 'platform/'+p.slice(2)}"`;
});
const start = context.indexOf('  const assetResolverPort = exactRecord<RegistryAgentAssetResolverPortV12>([');
const end = context.indexOf('  const factoryInput: RegistryAgentConfigurationOperationsFactoryInputV12 = {',start);
assert.ok(start>0 && end>start);
context = once(context,context.slice(start,end),`  const retainedAssets = prepareNonzeroReferenceAssets(t, {
    database: fixture.database, databasePath, context: fixture.context, agentId,
    request, service, requestAcceptor, serviceAcceptor, handlePair,
  });
  const assetResolverPort = retainedAssets.resolver;
`);
context = once(context,'["configuration", emptyConfiguration()],',`["configuration", {...emptyConfiguration(),
      tools: {builtins: [], manifests: [retainedAssets.tool.assetVersionId]},
      skills: [retainedAssets.skill.assetVersionId]}],`);
context = once(context,'  const h = createHarness(t);',`  assert.equal(configurationCount, 1, "nonzero fixture has one exact nonempty C");
  assert.equal(retainConfigurationPublisherForTestOnly, false, "no zero-reference later publication");
  const h = createHarness(t);`);
context = '// GENERATED research fixture; source pins and exact edits in fixture-render-20260918.mjs.\n'
  + 'import {prepareNonzeroReferenceAssets} from "./.stage-05-nonzero-reference-assets-20260918.ts";\n'
  + relocate(context);
session = relocate(session);
session = once(session,'from "../../skeleton/runtime/src/platform/session-genesis-v12-real-parent-test-support.ts"',
  'from "./.stage-05-nonzero-reference-context-20260918.ts"');
session = '// GENERATED research fixture; all schema install/genesis bytes retained.\n'+session;
const grantStart=assetTest.indexOf('function seedAssetPublishGrant(');
const grantEnd=assetTest.indexOf('\ninterface FakeAuthority',grantStart);
assert.ok(grantStart>0 && grantEnd>grantStart);
const grant = `// GENERATED exact frozen asset grant setup; not a production identity provider.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
type RegistryAdminPolicyV12MainlineTestContext = any;
const utf8 = (s: string) => new TextEncoder().encode(s);
const sha256 = (b: Uint8Array) => new Uint8Array(createHash('sha256').update(b).digest());
const bigintStatement = (db: DatabaseSync, sql: string) => {const s=db.prepare(sql);s.setReadBigInts(true);return s;};
export ${assetTest.slice(grantStart,grantEnd).trimEnd()}\n`;
const outputs = [
  ['.stage-05-nonzero-reference-context-20260918.ts',context],
  ['.stage-05-nonzero-reference-session-20260918.ts',session],
  ['.stage-05-nonzero-reference-grant-20260918.ts',grant],
].map(([name,text])=>({path:'docs/research/'+name,text}));
if(process.argv.includes('--write')) {
  for(const o of outputs)assert.equal(existsSync(o.path),false,`${o.path} exists`);
  const patch='*** Begin Patch\n'+outputs.map(o=>'*** Add File: '+o.path+'\n'+o.text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n').join('')+'*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:1000000});
  assert.equal(r.status,0,r.stderr+r.stdout);
}
for(const o of outputs)assert.equal(readFileSync(o.path,'utf8'),o.text,o.path);
console.log(JSON.stringify({status:'PASS exact research fixture replay',outputs:outputs.map(o=>({path:o.path,sha256:sha(o.text)}))}));
