// Draft-only functional/type/surface checks. Not formal Stage5 RED/GREEN.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createRegistryJointDatabaseSessionLifetimePairV12 as create } from './.stage-05-f04-literal-draft-20260920.ts';

const path = 'docs/research/.stage-05-f04-literal-draft-20260920.ts';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const assertActive = pair => {
  assert.equal(pair.lifetime.assertJointSessionActive(), undefined);
  assert.equal(pair.acceptor.assertJointSessionLifetimeActive(pair.lifetime), undefined);
};

test('public declaration shape matches the accepted F04 block, without an ambient implementation', () => {
  const packet = readFileSync('docs/research/final-v12-t1-r-configured-frame-seam-confirmation-packet.md', 'utf8');
  const section = packet.slice(packet.indexOf('## 3. C01-C03:'), packet.indexOf('## 4. C04-C06:'));
  const expected = section.match(/```ts\n([\s\S]*?)\n```/)[1];
  const parse = text => ts.createSourceFile('unit.ts', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const actual = parse(readFileSync(path, 'utf8')), target = parse(expected);
  const printer = ts.createPrinter({ removeComments: true });
  const declarations = file => file.statements.filter(node => node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).map(node => {
    const normalized = ts.isFunctionDeclaration(node) ? ts.factory.updateFunctionDeclaration(node, node.modifiers,
      node.asteriskToken, node.name, node.typeParameters, node.parameters, node.type, undefined) : node;
    return printer.printNode(ts.EmitHint.Unspecified, normalized, file);
  });
  assert.deepEqual(declarations(actual), declarations(target));
  assert.equal(declarations(actual).length, 5);
  const factories = actual.statements.filter(ts.isFunctionDeclaration);
  assert.equal(factories.length, 1); assert.ok(factories[0].body);
  assert.equal(actual.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(actual.statements.filter(ts.isExportDeclaration).length, 0);
  const record = actual.statements.find(n => ts.isInterfaceDeclaration(n) && n.name.text === 'JointSessionLifetimeRecordV12');
  assert.deepEqual(record.members.map(n => n.name.getText(actual)), ['state']);
});

test('the complete isolated draft typechecks without ambient replacements or emit', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.deepEqual(diagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
});

test('exact frozen surfaces, no extra visible state or symbol brand', () => {
  const pair = create();
  assert.deepEqual(Reflect.ownKeys(pair), ['lifetime', 'acceptor', 'invalidator']);
  assert.deepEqual(Reflect.ownKeys(pair.lifetime), ['assertJointSessionActive']);
  assert.deepEqual(Reflect.ownKeys(pair.acceptor), ['assertJointSessionLifetimeActive']);
  assert.deepEqual(Reflect.ownKeys(pair.invalidator), ['invalidateJointSession']);
  for (const value of [pair, pair.lifetime, pair.acceptor, pair.invalidator]) assert.ok(Object.isFrozen(value));
  assertActive(pair);
});

test('active assertions repeat without consuming authority', () => {
  const pair = create();
  for (let i = 0; i < 4; i++) assertActive(pair);
  assert.equal(pair.invalidator.invalidateJointSession(), undefined);
  assert.throws(() => pair.lifetime.assertJointSessionActive(), /invalidated/);
  assert.throws(() => pair.acceptor.assertJointSessionLifetimeActive(pair.lifetime), /invalidated/);
});

test('every half is fresh and the acceptor rejects a genuine different active pair', () => {
  const a = create(), b = create();
  for (const key of ['lifetime', 'acceptor', 'invalidator']) assert.notEqual(a[key], b[key]);
  assert.throws(() => a.acceptor.assertJointSessionLifetimeActive(b.lifetime), /does not belong/);
  assert.throws(() => b.acceptor.assertJointSessionLifetimeActive(a.lifetime), /does not belong/);
  assertActive(a); assertActive(b);
});

test('copied/proxied pair containers retain exact halves but confer no extra authority', () => {
  const pair = create();
  for (const container of [{ ...pair }, new Proxy(pair, {})]) {
    assert.equal(container.lifetime, pair.lifetime);
    assertActive(container);
  }
  const copy = { ...pair };
  pair.invalidator.invalidateJointSession();
  assert.throws(() => copy.lifetime.assertJointSessionActive(), /invalidated/);
  assert.throws(() => copy.invalidator.invalidateJointSession(), /already invalidated/);
});

test('fake, copied and proxied lifetime identities reject before traps or methods', () => {
  const pair = create(); let effects = 0;
  const proxy = new Proxy(pair.lifetime, { get() { effects++; throw new Error('trap'); } });
  const fake = { assertJointSessionActive() { effects++; } };
  for (const value of [fake, { ...pair.lifetime }, Object.freeze({}), proxy, null, undefined]) {
    assert.throws(() => pair.acceptor.assertJointSessionLifetimeActive(value), /does not belong/);
    assert.throws(() => Reflect.apply(pair.lifetime.assertJointSessionActive, value, []), /not genuine/);
  }
  assert.equal(effects, 0); assertActive(pair);
});

test('acceptor receiver forgery, wrong half and detached use reject', () => {
  const pair = create();
  for (const receiver of [{ ...pair.acceptor }, new Proxy(pair.acceptor, {}), pair.lifetime, pair.invalidator, undefined]) {
    assert.throws(() => Reflect.apply(pair.acceptor.assertJointSessionLifetimeActive, receiver, [pair.lifetime]), /not genuine/);
  }
  assertActive(pair);
});

test('invalidator forgery and detached use cannot change the shared state', () => {
  const pair = create(); let traps = 0;
  const proxy = new Proxy(pair.invalidator, { get() { traps++; throw new Error('trap'); } });
  for (const receiver of [{ ...pair.invalidator }, proxy, pair.lifetime, pair.acceptor, undefined]) {
    assert.throws(() => Reflect.apply(pair.invalidator.invalidateJointSession, receiver, []), /not genuine/);
    assertActive(pair);
  }
  assert.equal(traps, 0);
});

test('first valid invalidation is irreversible and repeated use performs no recovery', () => {
  const pair = create();
  pair.invalidator.invalidateJointSession();
  for (let i = 0; i < 3; i++) {
    assert.throws(() => pair.invalidator.invalidateJointSession(), /already invalidated/);
    assert.throws(() => pair.lifetime.assertJointSessionActive(), /invalidated/);
    assert.throws(() => pair.acceptor.assertJointSessionLifetimeActive(pair.lifetime), /invalidated/);
  }
});

test('invalidating one pair leaves a different pair active', () => {
  const a = create(), b = create(); a.invalidator.invalidateJointSession();
  assertActive(b);
  assert.throws(() => b.acceptor.assertJointSessionLifetimeActive(a.lifetime), /does not belong/);
  b.invalidator.invalidateJointSession();
  assert.throws(() => b.lifetime.assertJointSessionActive(), /invalidated/);
});

test('independent evaluation of the exact draft cannot authenticate in the original maps', async () => {
  // The docs tree is outside the runtime ESM package. A query-suffixed tsx import
  // has a different CJS namespace shape, so it is not a reliable reload probe.
  // Evaluate the exact draft's ES module output, without changing its statements.
  const output = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
  } }).outputText;
  const reloaded = await import('data:text/javascript;base64,' + Buffer.from(output).toString('base64'));
  assert.notEqual(reloaded.createRegistryJointDatabaseSessionLifetimePairV12, create);
  const a = create(), b = reloaded.createRegistryJointDatabaseSessionLifetimePairV12();
  assertActive(a); assertActive(b);
  assert.throws(() => a.acceptor.assertJointSessionLifetimeActive(b.lifetime), /does not belong/);
  assert.throws(() => b.acceptor.assertJointSessionLifetimeActive(a.lifetime), /does not belong/);
  assert.throws(() => Reflect.apply(a.invalidator.invalidateJointSession, b.invalidator, []), /not genuine/);
  assertActive(b);
});
