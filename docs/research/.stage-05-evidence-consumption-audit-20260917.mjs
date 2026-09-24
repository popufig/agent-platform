// Static current-source audit with in-memory parser controls. No app execution.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
const require = createRequire(import.meta.url);
const ts = require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
assert.equal(ts.version, '5.9.3');
const sha = x => createHash('sha256').update(x).digest('hex');
const pin = path => ({path, sha256:sha(readFileSync(path))});
const baseline = JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function verify() {
  for (const p of baseline.candidate) assert.equal(pin('skeleton/runtime/' + p.path).sha256,p.sha256,p.path);
  assert.equal(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),baseline.branch);
  assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),baseline.head);
  assert.equal(pin(execFileSync('git',['rev-parse','--git-path','index'],{encoding:'utf8'}).trim()).sha256,baseline.indexSha256);
}
verify();
function inspect(path, source) {
  const ast = ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
  assert.equal(ast.parseDiagnostics.length,0,path);
  const uses = [], calls = [], escapes = [];
  let declarations = 0;
  function visit(n) {
    if (ts.isIdentifier(n) && n.text === 'contributions') {
      const p = n.parent, line = ast.getLineAndCharacterOfPosition(n.getStart(ast)).line + 1;
      uses.push({line,parentKind:ts.SyntaxKind[p.kind],expression:p.getText(ast)});
      if (ts.isVariableDeclaration(p) && p.name === n) {
        declarations++;
        assert.ok(p.initializer && ts.isNewExpression(p.initializer) && p.initializer.expression.getText(ast) === 'WeakMap');
      } else if (ts.isPropertyAccessExpression(p) && p.expression === n &&
          ts.isCallExpression(p.parent) && p.parent.expression === p) {
        calls.push({line,method:p.name.text,arguments:p.parent.arguments.map(a=>a.getText(ast))});
      } else escapes.push({line,expression:p.getText(ast)});
    }
    ts.forEachChild(n,visit);
  }
  visit(ast);
  return {declarations,uses,calls,escapes};
}
const paths = ['session-genesis-v12.ts','assertion-consumption-v12.ts','session-transcript-action-v12-operations.ts']
  .map(n=>'skeleton/runtime/src/platform/'+n);
const owners = [], controls = [];
for (const path of paths) {
  const source = readFileSync(path,'utf8'), observed = inspect(path,source);
  assert.equal(observed.declarations,1); assert.equal(observed.uses.length,3);
  assert.deepEqual(observed.calls.map(c=>c.method),['set','has']); assert.equal(observed.escapes.length,0);
  const needle = 'contributions.set(contribution,observation);';
  assert.equal(source.split(needle).length,2);
  const get = inspect(path,source.replace(needle,needle+' contributions.get(contribution);'));
  const escape = inspect(path,source.replace(needle,needle+' const escapedMap = contributions;'));
  assert.equal(get.calls.filter(c=>c.method==='get').length,1);
  assert.equal(escape.escapes.length,1);
  owners.push({...pin(path),observation:observed});
  controls.push({path,insertedReadDetected:true,insertedMapEscapeDetected:true});
}
const inventoryPath = 'docs/research/stage-05-source-contract-inventory-20260917.json';
assert.equal(pin(inventoryPath).sha256,'1dd38ced9c16220bddfcaa360aa5aabeeab1ceb8ed1592c38082588c9ec82fdf');
const inventory = JSON.parse(readFileSync(inventoryPath));
const carrierPath = 'skeleton/runtime/src/platform/final-v12-unknown-commit-temporal-carrier.ts';
const importers = inventory.modules.flatMap(m=>m.imports.filter(e=>e.resolved===carrierPath).map(e=>({importer:m.path,...e})));
const concrete = importers.filter(e=>e.bindings.some(b=>b.imported==='createFinalV12UnknownCommitTemporalCarrier'&&!b.typeOnly));
assert.equal(concrete.length,2); assert.ok(concrete.every(e=>e.importer.endsWith('.test.ts')));
const result = {status:'BOUNDED CURRENT-SOURCE CONSUMPTION AUDIT; NOT STAGE5 RED/GREEN OR SEMANTIC PROOF',
  parser:ts.version,baseline:{branch:baseline.branch,head:baseline.head,indexSha256:baseline.indexSha256,frozenFiles:baseline.candidate.length},
  inventory:pin(inventoryPath),carrier:pin(carrierPath),owners,controls,importers,
  concreteStaticImporters:concrete.map(e=>e.importer),
  limitations:[
    'Three exact owner-local contribution maps are audited, not every owner-private map or every possible program.',
    'set plus has records/checks identity but does not read the stored observation through these maps. This does not prove all alternative evidence mechanisms impossible.',
    'Concrete static imports are from the pinned src inventory; computed imports and external launch roots are not closed.',
    'In-memory inserted-read/escape controls test the parser census only, not product behavior or intended Stage5 RED.',
    'No application module, database or review process executed; existing Stage4 temporal tests keep only their stated transport/provenance coverage.',
  ]};
verify();
const target='docs/research/stage-05-evidence-consumption-audit-20260917.json';assert.equal(existsSync(target),false);
const output=JSON.stringify(result,null,2)+'\n';
const r=spawnSync('apply_patch',[],{encoding:'utf8',maxBuffer:1e6,input:'*** Begin Patch\n*** Add File: '+target+'\n'+output.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n'});
assert.equal(r.status,0,r.stdout+r.stderr);
console.log(JSON.stringify({output:pin(target),owners:owners.length,parserControls:controls.length*2,
  concreteStaticImporters:result.concreteStaticImporters,status:'PASS — research only'},null,2));
