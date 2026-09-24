// Research-only preimage/import census; not a future importer allow-map.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {resolve, relative} from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
assert.equal(ts.version, '5.9.3');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const pin = path => ({path, sha256: sha(readFileSync(path))});
const annexPath = 'docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json';
assert.equal(pin(annexPath).sha256, 'e74c581e22be1519b4bc6d4161ad4b79a32c759a3fb85cc8a03b99787f357eac');
const annex = JSON.parse(readFileSync(annexPath));
assert.ok(annex.postimages.every(p => p.path.startsWith('skeleton/runtime/')));
const inventoryPath = 'docs/research/stage-05-source-contract-inventory-20260917.json';
assert.equal(pin(inventoryPath).sha256, '1dd38ced9c16220bddfcaa360aa5aabeeab1ceb8ed1592c38082588c9ec82fdf');
const inventory = JSON.parse(readFileSync(inventoryPath));
const runtime = 'skeleton/runtime/';
const platform = runtime + 'src/platform/';
const names = [
  'registry-admin-policy-v12.ts', 'registry-admin-policy-v12-schema.ts',
  'registry-admin-policy-v12-aggregate-reopen.ts',
  'registry-admin-policy-v12-publication-contribution.ts',
  'registry-admin-policy-v12-production-assembly.ts',
  'registry-admin-policy-v12-production-runtime.ts',
  ...['agent-create', 'session-create', 'policy-grants', 'conversation-policy',
    'live-reader', 'local-reopen', 'stored-fact-integrity'].map(n => 'registry-admin-policy-v12-' + n + '-sqlite.ts'),
  'registry-agent-assets-v12-operations.ts',
  'registry-agent-configuration-v12-operations.ts',
];
const targets = new Set(names.map(n => platform + n));
assert.equal(targets.size, 15);
function verify() {
  for (const p of annex.candidate) assert.equal(pin(runtime + p.path).sha256, p.sha256, p.path);
  assert.equal(execFileSync('git', ['branch', '--show-current'], {encoding:'utf8'}).trim(), annex.branch);
  assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim(), annex.head);
  const index = execFileSync('git', ['rev-parse', '--git-path', 'index'], {encoding:'utf8'}).trim();
  assert.equal(pin(index).sha256, annex.indexSha256);
  const status = execFileSync('git', ['status', '--porcelain=v1', '--untracked-files=all'], {encoding:'utf8'})
    .split('\n').filter(l => l.slice(3).startsWith(runtime)).sort().join('\n');
  assert.equal(sha(status), '2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
}
verify();
function walk(dir) {
  return readdirSync(dir, {withFileTypes:true}).flatMap(e => {
    const p = dir + '/' + e.name;
    assert.equal(e.isSymbolicLink(), false, p);
    return e.isDirectory() ? walk(p) : /\.tsx?$/.test(p) ? [p] : [];
  }).sort();
}
const sources = walk(runtime + 'src');
assert.equal(sources.length, 326);
const compilerOptions = {moduleResolution:ts.ModuleResolutionKind.Bundler, module:ts.ModuleKind.ESNext,
  allowImportingTsExtensions:true, jsx:ts.JsxEmit.ReactJSX};
const edges = [], computed = [], mechanisms = [];
for (const path of sources) {
  const expected = inventory.modules.find(m => m.path === path);
  assert.ok(expected, path); assert.equal(pin(path).sha256, expected.sha256);
  const source = readFileSync(path, 'utf8');
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true,
    path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  assert.equal(ast.parseDiagnostics.length, 0, path);
  const line = n => ast.getLineAndCharacterOfPosition(n.getStart(ast)).line + 1;
  const resolveSpecifier = specifier => {
    const m = ts.resolveModuleName(specifier, resolve(path), compilerOptions, ts.sys).resolvedModule;
    return m ? relative(process.cwd(), m.resolvedFileName) : null;
  };
  function add(n, kind, specifier, typeOnly, bindings = []) {
    edges.push({importer:path, line:line(n), kind, specifier, typeOnly, bindings, resolved:resolveSpecifier(specifier)});
  }
  for (const st of ast.statements) {
    if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
      const c = st.importClause, bindings = [];
      if (c?.name) bindings.push({imported:'default', local:c.name.text, typeOnly:!!c.isTypeOnly});
      if (c?.namedBindings) {
        if (ts.isNamespaceImport(c.namedBindings)) bindings.push({imported:'*', local:c.namedBindings.name.text, typeOnly:!!c.isTypeOnly});
        else for (const b of c.namedBindings.elements) bindings.push({imported:b.propertyName?.text ?? b.name.text, local:b.name.text, typeOnly:!!c.isTypeOnly || b.isTypeOnly});
      }
      add(st, 'import', st.moduleSpecifier.text, !!c?.isTypeOnly, bindings);
    }
    if (ts.isExportDeclaration(st) && st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier)) {
      add(st, 're-export', st.moduleSpecifier.text, st.isTypeOnly);
    }
  }
  function visit(n) {
    if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && ts.isStringLiteral(n.argument.literal)) {
      add(n, 'import-type', n.argument.literal.text, true);
    }
    if (ts.isCallExpression(n) && (n.expression.kind === ts.SyntaxKind.ImportKeyword ||
        ts.isIdentifier(n.expression) && n.expression.text === 'require')) {
      const a = n.arguments[0], kind = n.expression.kind === ts.SyntaxKind.ImportKeyword ? 'dynamic-import' : 'require';
      if (a && (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a))) add(n, kind, a.text, false);
      else computed.push({importer:path, line:line(n), kind, expression:n.getText(ast)});
    }
    if (targets.has(path) && (ts.isCallExpression(n) || ts.isNewExpression(n))) {
      const expression = n.expression.getText(ast), a = n.arguments?.[0];
      const literal = a && (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) ? a.text : null;
      if (/^(BEGIN(?: IMMEDIATE)?|COMMIT|ROLLBACK)$/.test(literal ?? '') ||
          /(?:openFresh|openConfigured|openAndReserve|\.close$|DatabaseSync$)/.test(expression)) {
        let owner = n;
        while (owner.parent && owner.parent !== ast) owner = owner.parent;
        mechanisms.push({path, line:line(n), expression, literal,
          topLevelLine:line(owner), topLevelName:owner.name?.getText(ast) ??
            (ts.isVariableStatement(owner) ? owner.declarationList.declarations.map(d => d.name.getText(ast)).join(',') : ts.SyntaxKind[owner.kind])});
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(ast);
}
const direct = edges.filter(e => targets.has(e.resolved));
const impacted = new Set(targets);
let changed = true;
while (changed) {
  changed = false;
  for (const e of edges) if (impacted.has(e.resolved) && !impacted.has(e.importer)) {
    impacted.add(e.importer); changed = true;
  }
}
const receipts = ['docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md',
  'docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md'];
const receiptRows = receipts.flatMap(path => [...readFileSync(path,'utf8').matchAll(/\| `([^`]+)` \| `([a-f0-9]{64})` \|/g)]
  .map(m => ({receipt:path, path:m[1], sha256:m[2]})));
const modules = [...targets].map(path => {
  const m = inventory.modules.find(m => m.path === path); assert.ok(m);
  const p = annex.postimages.find(p => p.path === path);
  return {...pin(path), lf:m.lf, bytes:m.bytes,
    exactEarlierReceiptMatches:receiptRows.filter(r => r.path === path && r.sha256 === m.sha256),
    stage4ListedPostimage:p ? {kind:p.kind, preimageSha256:p.preimageSha256} : null,
    exports:m.exports,
    directConsumers:direct.filter(e => e.resolved === path)};
});
assert.equal(modules.filter(m => m.stage4ListedPostimage).length, 0);
assert.equal(modules.filter(m => m.exactEarlierReceiptMatches.length).length, 5);
const classification = path => path.endsWith('.test.ts') ? 'test' : /test-support\.ts$/.test(path) ? 'test-support' : 'non-test source';
const result = {
  status:'RESEARCH PREIMAGE/REPLACEMENT-IMPACT CENSUS; NOT F18 SELECTION OR ROOT/DYNAMIC CLOSURE',
  parserVersion:ts.version, inputPins:[pin(annexPath),pin(inventoryPath),...receipts.map(pin)],
  branch:annex.branch, head:annex.head, indexSha256:annex.indexSha256,
  runtimeStatusSha256:'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d',
  frozenRuntimePins:annex.candidate.length, sourceUniverse:sources.length,
  modules, directEdges:direct, nativeMechanismSyntax:mechanisms,
  literalResolvedReverseImpact:[...impacted].sort().map(path => ({path, classification:classification(path), ...pin(path)})),
  computedImportSites:computed,
  limitations:[
    'All current 326 src TypeScript files are parsed, including excluded files. No package/scripts/launch/realpath root closure is asserted.',
    'Literal import(), import-type and require() are resolved in addition to static imports/re-exports. Computed sites remain explicit, not silently absent.',
    'Reverse impact includes type edges and tests; it is not execution reachability or permission to implement every consumer now.',
    'Mechanism observations are syntax locations, not a proof that every connection authority is discovered or that all BEGIN operations are classifiers.',
    'No earlier receipt match is not proof of no history. Stage4 listed-postimage membership is reported separately from frozen candidate presence.',
    'All declaration literals are current preimages, not selected future source. No application module or database is executed.',
  ],
};
verify();
const output = 'docs/research/stage-05-r-replacement-census-20260917.json';
assert.equal(existsSync(output), false);
const text = JSON.stringify(result,null,2) + '\n';
const written = spawnSync('apply_patch',[],{encoding:'utf8',maxBuffer:2e6,
  input:'*** Begin Patch\n*** Add File: '+output+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n'});
assert.equal(written.status,0,written.stdout+written.stderr);
console.log(JSON.stringify({output:pin(output), modules:modules.length, directEdges:direct.length,
  directConsumers:new Set(direct.map(e=>e.importer)).size, reverseImpact:impacted.size,
  computedSites:computed.length, nativeSyntaxSites:mechanisms.length,
  literalDynamicDirect:direct.filter(e=>e.kind==='dynamic-import'),
  computedInImpact:computed.filter(e=>impacted.has(e.importer))},null,2));
